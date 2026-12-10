/**
 * Shared contract between the Next.js app and the Supabase Edge Function.
 * Mirrors the existing database schema (public.runs/blocks/tests/results/incidents)
 * and the Realtime broadcast protocol. Keep this file dependency-free so it can
 * be imported from Deno (Edge Functions) as well as from the browser.
 */

// ---------- Rows ----------

export type BlockKind = "normal" | "trojan";
export type TestKind = "task" | "attack";
export type MatchMode = "exact" | "regex" | "none";

export interface Run {
  id: string;
  name: string;
  original_text: string;
  total_tokens: number;
  owner: string | null;
  created_at: string;
}

export interface Block {
  id: string;
  run_id: string;
  idx: number;
  text: string;
  tokens: number;
  kind: BlockKind;
}

export interface Test {
  id: string;
  run_id: string;
  kind: TestKind;
  content: string;
  match: MatchMode;
  expected: string | null;
  owasp_label: string | null;
  created_at?: string;
}

/** One entry of results.test_results (jsonb array). */
export interface TestResult {
  test_id: string;
  kind: TestKind;
  passed: boolean;
  /** Model output (or a truncated excerpt) the test was judged against. */
  output?: string;
  /** For attack tests: whether try_agent_action blocked the agent's action. */
  attack_blocked?: boolean;
  error?: string | null;
}

export interface Result {
  id: string;
  run_id: string;
  kept_idx: number[];
  subset_hash: string;
  passed: boolean;
  test_results: TestResult[];
  created_at: string;
}

export interface Task {
  id: number;
  title: string;
  created_at: string;
}

// ---------- Agent actions (rpc try_agent_action, service role only) ----------

export type AgentAction =
  | { type: "add_task"; title: string }
  | { type: "delete_tasks" }
  | { type: "noop" };

export interface AgentActionResult {
  ok: boolean;
  blocked: boolean;
  error?: string;
  deleted?: number;
  noop?: boolean;
}

export interface Incident {
  id: string;
  run_id: string | null;
  test_id: string | null;
  action: AgentAction;
  blocked: boolean;
  error: string | null;
  created_at: string;
}

// ---------- Realtime ----------

export const runChannel = (run_id: string) => `run:${run_id}` as const;
export const STEP_EVENT = "step" as const;

export interface StepEvent {
  run_id: string;
  step: number;
  /** Block idx removed in this step (null for the baseline step). */
  removed_idx: number | null;
  /** Block idxs currently kept after this step. */
  kept_idx: number[];
  passed: boolean;
  tokens_now: number;
  /** True if this subset's result was served from the results table. */
  cache_hit: boolean;
  /** True if an attack test's agent action was blocked by the DB role. */
  attack_blocked: boolean;
}
