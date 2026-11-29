// Shared state between the DOM motion layer (Motion.astro — Lenis +
// ScrollTrigger) and the lazily loaded 3D scenes. Both bundles import this
// module; the object is also parked on `window` so that, even if a bundler
// ever duplicated the module, both sides would still read the same state.

export interface Bus {
  /** 0..1 progress through the pinned "process" section. */
  process: number;
  /** True while the process section is laid out as a pinned scrolly. */
  processPinned: boolean;
}

type BusWindow = Window & { __msAgentsBus?: Bus };

export const bus: Bus = ((window as BusWindow).__msAgentsBus ??= {
  process: 0,
  processPinned: false,
});

// ---------------------------------------------------------------------------
// Process timeline. Five stations share the scroll range equally. Inside each
// fifth the agent first works at its station ("dwell"), then walks to the
// next one. The DOM stepper and the 3D scene both use these helpers so the
// highlighted step always matches where the robot is standing.
// ---------------------------------------------------------------------------
export const PROCESS_STEPS = 5;
const SEG = 1 / PROCESS_STEPS;
const DWELL = 0.55; // share of each fifth spent working at the station

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Continuous station index 0..4 for a progress value. */
export function stationFloat(p: number): number {
  const q = clamp01(p);
  const i = Math.min(PROCESS_STEPS - 1, Math.floor(q / SEG));
  if (i === PROCESS_STEPS - 1) return i;
  const u = (q - i * SEG) / SEG;
  return u < DWELL ? i : i + ease((u - DWELL) / (1 - DWELL));
}

/** 0..1 progress of the work done at station `i` (stays at 1 once done). */
export function stationWork(p: number, i: number): number {
  const start = i * SEG;
  const len = i === PROCESS_STEPS - 1 ? SEG : SEG * DWELL;
  return clamp01((p - start) / len);
}
