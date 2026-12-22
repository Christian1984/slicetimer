export const MINUTE_MS = 60_000;
export const MAX_MINUTES = 60;

export type Timer =
  | { status: 'idle' }
  | { status: 'running'; endsAt: number }
  | { status: 'expired'; endsAt: number };

export const IDLE: Timer = { status: 'idle' };

/** Setting zero minutes cancels, so it yields an idle timer rather than an expired one. */
export function setTimer(minutes: number, now: number): Timer {
  return minutes > 0 ? { status: 'running', endsAt: now + minutes * MINUTE_MS } : IDLE;
}

export function advance(timer: Timer, now: number): Timer {
  return timer.status === 'running' && now >= timer.endsAt
    ? { status: 'expired', endsAt: timer.endsAt }
    : timer;
}

export function remainingMinutes(timer: Timer, now: number): number {
  return timer.status === 'running' ? Math.max(0, (timer.endsAt - now) / MINUTE_MS) : 0;
}

/** The screen stays on for one more minute after expiry, so the pulse gets noticed. */
export function needsScreen(timer: Timer, now: number): boolean {
  if (timer.status === 'running') return true;
  return timer.status === 'expired' && now < timer.endsAt + MINUTE_MS;
}

/** A chime for a timer that expired while the app was hidden would come misleadingly late. */
export function expiredInView(endsAt: number, visibleSince: number | null): boolean {
  return visibleSince !== null && endsAt >= visibleSince;
}

export function restoreTimer(stored: string | null, now: number): Timer {
  const endsAt = stored === null ? NaN : Number(stored);
  const plausible = endsAt > 0 && endsAt <= now + MAX_MINUTES * MINUTE_MS;
  return plausible ? advance({ status: 'running', endsAt }, now) : IDLE;
}
