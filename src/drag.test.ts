import { describe, expect, it } from 'vitest';
import { Drag, minutesAt } from './drag';

function dragThrough(start: number, ...pointers: number[]): number | null {
  const drag = new Drag(start, start % 60);
  pointers.forEach((pointer) => drag.moveTo(pointer));
  return drag.target;
}

describe('minutesAt', () => {
  it.each([
    [0, -1, 0],
    [1, 0, 15],
    [0, 1, 30],
    [-1, 0, 45],
  ])('maps (%d, %d) to %d minutes', (x, y, minutes) => {
    expect(minutesAt(x, y)).toBeCloseTo(minutes);
  });
});

describe('Drag', () => {
  it('snaps to whole minutes', () => {
    expect(dragThrough(0, 10, 24.6)).toBe(25);
  });

  it('holds at 60 when dragged clockwise past north', () => {
    expect(dragThrough(50, 59, 5)).toBe(60);
  });

  it('holds at 0 when dragged counter-clockwise past north', () => {
    expect(dragThrough(10, 1, 55)).toBe(0);
  });

  it('follows the pointer again once it returns from past north', () => {
    expect(dragThrough(50, 59, 5, 58)).toBe(58);
  });

  it('does not jump when the handle is grabbed off-centre', () => {
    const drag = new Drag(20, 22);
    drag.moveTo(27);
    expect(drag.target).toBe(25);
  });

  it('leaves the timer unchanged within half a minute of the start', () => {
    expect(dragThrough(24.5, 30, 24.9)).toBeNull();
    expect(dragThrough(24.5, 25)).toBe(25);
  });

  it('can cancel a timer with only seconds left', () => {
    expect(dragThrough(0.3, 59.5)).toBe(0);
  });

  it('can top a nearly full timer up to 60', () => {
    expect(dragThrough(59.8, 0.4)).toBe(60);
  });
});
