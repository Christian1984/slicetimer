import { RANGES, rangeSeconds, type Range } from './range';

const SCREEN_ON_AFTER_EXPIRY_MS = 60_000;

interface SetTimer {
  endsAt: number;
  setSeconds: number;
  range: Range;
}

export type Timer =
  | { status: 'idle' }
  | ({ status: 'running' } & SetTimer)
  | ({ status: 'expired' } & SetTimer);

export const IDLE: Timer = { status: 'idle' };

/** Setting zero cancels, so it yields an idle timer rather than an expired one. */
export function setTimer(seconds: number, range: Range, now: number): Timer {
  if (seconds <= 0) return IDLE;
  return { status: 'running', endsAt: now + seconds * 1000, setSeconds: seconds, range };
}

export function advance(timer: Timer, now: number): Timer {
  return timer.status === 'running' && now >= timer.endsAt ? { ...timer, status: 'expired' } : timer;
}

export function remainingSeconds(timer: Timer, now: number): number {
  return timer.status === 'running' ? Math.max(0, (timer.endsAt - now) / 1000) : 0;
}

/** The screen stays on a little longer after expiry, so the pulse gets noticed. */
export function needsScreen(timer: Timer, now: number): boolean {
  if (timer.status === 'running') return true;
  return timer.status === 'expired' && now < timer.endsAt + SCREEN_ON_AFTER_EXPIRY_MS;
}

/** A chime for a timer that expired while the app was hidden would come misleadingly late. */
export function expiredInView(endsAt: number, visibleSince: number | null): boolean {
  return visibleSince !== null && endsAt >= visibleSince;
}

export function serializeTimer(timer: Timer): string | null {
  if (timer.status === 'idle') return null;
  const { endsAt, setSeconds, range } = timer;
  return JSON.stringify({ endsAt, setSeconds, rangeMinutes: range.minutes });
}

export function restoreTimer(stored: string | null, now: number): Timer {
  try {
    const { endsAt, setSeconds, rangeMinutes } = JSON.parse(stored ?? '{}');
    const range = RANGES.find(({ minutes }) => minutes === rangeMinutes);
    if (!range || !(setSeconds > 0) || !(endsAt > 0)) return IDLE;
    if (endsAt > now + rangeSeconds(range) * 1000) return IDLE;
    return advance({ status: 'running', endsAt, setSeconds, range }, now);
  } catch {
    return IDLE;
  }
}
