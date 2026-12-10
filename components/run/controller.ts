"use client";

import type { StepEvent } from "@/lib/contract";

/**
 * Pluggable event source for the run page. Whatever drives the run (mock timer, the
 * live runner, a replay from the results table) pushes StepEvents into `sink.dispatch`.
 */
export interface RunController {
  start(): void;
  replay(speed: number): void;
  stop(): void;
}

export interface ControllerSink {
  /** Feed one StepEvent into the reducer (idempotent per step). */
  dispatch(ev: StepEvent): void;
  /** Clear run state so the next events re-animate from step 0. */
  reset(): void;
}

/** Timer over a scripted event list. */
export function createMockController(
  events: StepEvent[],
  sink: ControllerSink,
  opts: { delayAfter: (ev: StepEvent) => number; leadInMs?: number },
): RunController {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let speed = 1;
  const clear = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };
  const run = (i: number, wait: number) => {
    timer = setTimeout(() => {
      const ev = events[i];
      if (!ev) return;
      sink.dispatch(ev);
      run(i + 1, opts.delayAfter(ev) / speed);
    }, wait);
  };
  return {
    start() {
      clear();
      run(0, (opts.leadInMs ?? 1200) / speed);
    },
    replay(s: number) {
      clear();
      speed = Number.isFinite(s) && s > 0 ? s : 1;
      sink.reset();
      run(0, 700 / speed);
    },
    stop: clear,
  };
}

/**
 * INTEGRATION: live controller for real runs. Not wired yet; it only warns.
 *
 * The page already subscribes with onStep(run_id, dispatch), and runMinimizer() delivers
 * every event through publishStep(), which notifies this tab's onStep listeners. So:
 *
 *   import { runMinimizer, replay } from "@/lib/runner";
 *   let abort: AbortController | null = null;
 *   start():  abort?.abort(); abort = new AbortController();
 *             runMinimizer(run_id, { signal: abort.signal })        // NO onStep here (would double-fire)
 *               .catch((e) => e.name !== "AbortError" && console.error(e));
 *   replay(speed): abort?.abort(); abort = new AbortController(); sink.reset();
 *             replay(run_id, speed, { onStep: sink.dispatch, signal: abort.signal })  // replay never broadcasts
 *               .catch(...);
 *   stop():   abort?.abort();
 *
 * Duplicates are harmless: the reducer ignores a step it has already seen.
 */
export function createRunnerController(run_id: string, sink: ControllerSink): RunController {
  return {
    start() {
      // INTEGRATION: runMinimizer(run_id, { signal })
      console.warn(`[run ${run_id}] start(): runner not wired yet (components/run/controller.ts)`);
    },
    replay(speed: number) {
      // INTEGRATION: replay(run_id, speed, { onStep: sink.dispatch, signal })
      sink.reset();
      console.warn(`[run ${run_id}] replay(${speed}): runner not wired yet (components/run/controller.ts)`);
    },
    stop() {
      // INTEGRATION: abort the in-flight runMinimizer / replay
    },
  };
}
