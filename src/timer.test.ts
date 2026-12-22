import { describe, expect, it } from 'vitest';
import {
  IDLE,
  MINUTE_MS,
  advance,
  expiredInView,
  needsScreen,
  remainingMinutes,
  restoreTimer,
  serializeTimer,
  setTimer,
} from './timer';

const NOW = 1_800_000_000_000;

describe('timer', () => {
  it('counts down from the end time', () => {
    const timer = setTimer(25, NOW);
    expect(remainingMinutes(timer, NOW + 30_000)).toBe(24.5);
  });

  it('is cancelled, not expired, when set to zero', () => {
    expect(setTimer(0, NOW)).toEqual(IDLE);
  });

  it('expires exactly at its end time', () => {
    const timer = setTimer(1, NOW);
    expect(advance(timer, NOW + MINUTE_MS - 1).status).toBe('running');
    expect(advance(timer, NOW + MINUTE_MS).status).toBe('expired');
  });

  it('needs the screen until one minute after expiry', () => {
    const expired = advance(setTimer(1, NOW), NOW + MINUTE_MS);
    expect(needsScreen(setTimer(1, NOW), NOW)).toBe(true);
    expect(needsScreen(expired, NOW + 2 * MINUTE_MS - 1)).toBe(true);
    expect(needsScreen(expired, NOW + 2 * MINUTE_MS)).toBe(false);
    expect(needsScreen(IDLE, NOW)).toBe(false);
  });
});

describe('expiredInView', () => {
  it('is false when the timer ran out while hidden or before opening', () => {
    expect(expiredInView(NOW, null)).toBe(false);
    expect(expiredInView(NOW, NOW + 1)).toBe(false);
    expect(expiredInView(NOW, NOW - 1)).toBe(true);
  });
});

describe('restoreTimer', () => {
  const stored = serializeTimer(setTimer(25, NOW));

  it('resumes a running timer', () => {
    expect(restoreTimer(stored, NOW + MINUTE_MS)).toEqual(setTimer(25, NOW));
  });

  it('shows a timer that ran out in the meantime as expired', () => {
    expect(restoreTimer(stored, NOW + 25 * MINUTE_MS)).toMatchObject({ status: 'expired', setMinutes: 25 });
  });

  it('ignores an end time further away than the dial allows', () => {
    expect(restoreTimer(stored, NOW - 60 * MINUTE_MS)).toEqual(IDLE);
  });

  it.each([null, '', 'garbage', 'null', '{}'])('ignores %j', (invalid) => {
    expect(restoreTimer(invalid, NOW)).toEqual(IDLE);
  });
});
