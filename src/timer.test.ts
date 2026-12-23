import { describe, expect, it } from 'vitest';
import { RANGES } from './range';
import {
  IDLE,
  advance,
  expiredInView,
  needsScreen,
  remainingSeconds,
  restoreTimer,
  serializeTimer,
  setTimer,
} from './timer';

const NOW = 1_800_000_000_000;
const [five, , sixty, twoHours] = RANGES;

describe('timer', () => {
  it('counts down from the end time', () => {
    expect(remainingSeconds(setTimer(1500, sixty, NOW), NOW + 30_000)).toBe(1470);
  });

  it('is cancelled, not expired, when set to zero', () => {
    expect(setTimer(0, sixty, NOW)).toEqual(IDLE);
  });

  it('expires exactly at its end time', () => {
    const timer = setTimer(60, five, NOW);
    expect(advance(timer, NOW + 59_999).status).toBe('running');
    expect(advance(timer, NOW + 60_000).status).toBe('expired');
  });

  it('needs the screen until one minute after expiry', () => {
    const expired = advance(setTimer(60, five, NOW), NOW + 60_000);
    expect(needsScreen(setTimer(60, five, NOW), NOW)).toBe(true);
    expect(needsScreen(expired, NOW + 119_999)).toBe(true);
    expect(needsScreen(expired, NOW + 120_000)).toBe(false);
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
  const timer = setTimer(7200, twoHours, NOW);
  const stored = serializeTimer(timer);

  it('resumes a running timer with its range', () => {
    expect(restoreTimer(stored, NOW + 60_000)).toEqual(timer);
  });

  it('shows a timer that ran out in the meantime as expired', () => {
    expect(restoreTimer(stored, NOW + 7_200_000)).toMatchObject({ status: 'expired', setSeconds: 7200 });
  });

  it('ignores an end time further away than the range allows', () => {
    expect(restoreTimer(stored, NOW - 60_000)).toEqual(IDLE);
  });

  it.each([null, '', 'garbage', 'null', '{}', `{"endsAt":${NOW},"setMinutes":25}`])('ignores %j', (invalid) => {
    expect(restoreTimer(invalid, NOW)).toEqual(IDLE);
  });
});
