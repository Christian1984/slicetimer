import { describe, expect, it } from 'vitest';
import { Drag, turnAt } from './drag';
import { RANGES, type Range } from './range';

const [five, thirty, sixty, twoHours] = RANGES;

/** Drags the handle through the given minutes and returns the target in minutes. */
function dragThrough(range: Range, start: number, ...pointers: number[]): number | null {
  const drag = new Drag(range, start * 60, (start / range.minutes) % 1);
  pointers.forEach((pointer) => drag.moveTo(pointer / range.minutes));
  return drag.target === null ? null : drag.target / 60;
}

describe('turnAt', () => {
  it.each([
    [0, -1, 0],
    [1, 0, 0.25],
    [0, 1, 0.5],
    [-1, 0, 0.75],
  ])('maps (%d, %d) to %d turns', (x, y, turn) => {
    expect(turnAt(x, y)).toBeCloseTo(turn);
  });
});

describe('Drag', () => {
  it('snaps to the small notches of the range', () => {
    expect(dragThrough(five, 0, 1, 2.55) as number * 60).toBe(150);
    expect(dragThrough(thirty, 0, 6, 12.4)).toBe(12.5);
    expect(dragThrough(sixty, 0, 10, 24.6)).toBe(25);
    expect(dragThrough(twoHours, 0, 40, 72)).toBe(70);
  });

  it.each(RANGES)('holds at the full $minutes minutes when dragged past north', (range) => {
    const m = range.minutes;
    expect(dragThrough(range, 0, m * 0.4, m * 0.8, m * 0.98, m * 0.1)).toBe(m);
  });

  it('holds at 0 when dragged counter-clockwise past north', () => {
    expect(dragThrough(sixty, 10, 1, 55)).toBe(0);
  });

  it('follows the pointer again once it returns from past north', () => {
    expect(dragThrough(sixty, 50, 59, 5, 58)).toBe(58);
  });

  it('does not jump when the handle is grabbed off-centre', () => {
    const drag = new Drag(sixty, 20 * 60, 22 / 60);
    drag.moveTo(27 / 60);
    expect(drag.target).toBe(25 * 60);
  });

  it('leaves the timer unchanged within half a step of the start', () => {
    expect(dragThrough(sixty, 24.5, 30, 24.9)).toBeNull();
    expect(dragThrough(sixty, 24.5, 25)).toBe(25);
    expect(dragThrough(twoHours, 60, 62)).toBeNull();
  });

  it('can cancel a timer with only seconds left', () => {
    expect(dragThrough(sixty, 0.3, 59.5)).toBe(0);
  });

  it('can top a nearly full timer up to the full range', () => {
    expect(dragThrough(sixty, 59.8, 0.4)).toBe(60);
  });
});
