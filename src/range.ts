/** What a full circle of the dial stands for, and how it is divided. */
export interface Range {
  minutes: number;
  /** Between small notches, which are also the steps the handle snaps to. */
  stepSeconds: number;
  /** Between large, numbered notches. */
  numberedSeconds: number;
}

export const RANGES: readonly Range[] = [
  { minutes: 5, stepSeconds: 10, numberedSeconds: 60 },
  { minutes: 30, stepSeconds: 30, numberedSeconds: 300 },
  { minutes: 60, stepSeconds: 60, numberedSeconds: 300 },
  { minutes: 120, stepSeconds: 300, numberedSeconds: 600 },
];

export function rangeSeconds(range: Range): number {
  return range.minutes * 60;
}

export function hasSubMinuteSteps(range: Range): boolean {
  return range.stepSeconds < 60;
}

/** Rounds up to a step, so the last step stays visible until the timer expires. */
export function ceilToStep(seconds: number, range: Range): number {
  return Math.ceil(seconds / range.stepSeconds) * range.stepSeconds;
}

export function formatSelection(seconds: number, range: Range): string {
  const minutes = Math.floor(seconds / 60);
  if (!hasSubMinuteSteps(range)) return String(minutes);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}
