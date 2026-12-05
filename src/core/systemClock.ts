// The Clock implementation (DD-05): the one file in `src/` that reads device time. `npm run check`
// exempts this file, and only this file, from the ban on ambient time (Conventions).

import { instantFromMs } from './time';
import type { Clock } from './types';

interface PerformanceLike {
  now(): number;
}

export function systemClock(): Clock {
  const performance = (globalThis as { performance?: PerformanceLike }).performance;
  const start = Date.now();
  return Object.freeze({
    now: (): string => instantFromMs(Date.now()),
    monotonicMs: (): number => (performance !== undefined ? performance.now() : Date.now() - start),
  });
}
