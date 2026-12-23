import { rangeSeconds, type Range } from './range';

/** The dial position under a point relative to the centre, as a fraction of a turn from north. */
export function turnAt(x: number, y: number): number {
  return (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
}

/**
 * Follows the pointer by its movement, not its position: that tells an empty from a full circle
 * at north, and keeps the handle from jumping when it is grabbed off-centre.
 */
export class Drag {
  private travelledTurns = 0;

  constructor(
    private readonly range: Range,
    private readonly startSeconds: number,
    private lastPointer: number,
  ) {}

  moveTo(pointer: number): void {
    const step = pointer - this.lastPointer;
    this.travelledTurns += step - Math.round(step);
    this.lastPointer = pointer;
  }

  /** The seconds to set on release, or null if the timer should stay as it is. */
  get target(): number | null {
    const { stepSeconds } = this.range;
    const full = rangeSeconds(this.range);
    // Rounded to milliseconds, because fractions of a turn are not exact.
    const travelled = Math.round(this.travelledTurns * full * 1000) / 1000;
    if (Math.abs(travelled) < stepSeconds / 2) return null;
    const snapped = Math.round((this.startSeconds + travelled) / stepSeconds) * stepSeconds;
    return Math.min(full, Math.max(0, snapped));
  }
}
