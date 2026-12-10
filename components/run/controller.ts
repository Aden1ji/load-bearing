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
 * Live controller for real runs.
 *
 * The page subscribes with onStep(run_id, dispatch), and runMinimizer() delivers every
 * event through publishStep(), which notifies this tab's onStep listeners, so start()
 * passes NO onStep (it would double-fire). replay() never broadcasts, so it dispatches
 * directly. Duplicates are harmless anyway: the reducer ignores a step it has seen.
 */
export function createRunnerController(run_id: string, sink: ControllerSink): RunController {
  let abort: AbortController | null = null;
  const fresh = () => {
    abort?.abort();
    abort = new AbortController();
    return abort.signal;
  };
  const report = (e: unknown) => {
    if ((e as Error)?.name !== "AbortError") console.error(`[run ${run_id}]`, e);
  };
  return {
    start() {
      const signal = fresh();
      void import("@/lib/runner").then(({ runMinimizer }) => runMinimizer(run_id, { signal })).catch(report);
    },
    replay(speed: number) {
      const signal = fresh();
      sink.reset();
      void import("@/lib/runner")
        .then(({ replay }) => replay(run_id, speed, { onStep: sink.dispatch, signal }))
        .catch(report);
    },
    stop() {
      abort?.abort();
      abort = null;
    },
  };
}
