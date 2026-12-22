import { MAX_MINUTES } from './timer';

const UNCHANGED_WITHIN_MINUTES = 0.5;
const MINUTES_PER_TURN = 60;

/** The dial position under a point relative to the centre, 0 to 60 clockwise from north. */
export function minutesAt(x: number, y: number): number {
  const turns = Math.atan2(x, -y) / (2 * Math.PI);
  return ((turns + 1) % 1) * MINUTES_PER_TURN;
}

/**
 * Follows the pointer by its movement, not its position: that tells 0 from 60 at north,
 * and keeps the handle from jumping when it is grabbed off-centre.
 */
export class Drag {
  private travelled = 0;

  constructor(
    private readonly startMinutes: number,
    private lastPointer: number,
  ) {}

  moveTo(pointer: number): void {
    const step = pointer - this.lastPointer;
    this.travelled += step - MINUTES_PER_TURN * Math.round(step / MINUTES_PER_TURN);
    this.lastPointer = pointer;
  }

  /** The whole minute to set on release, or null if the timer should stay as it is. */
  get target(): number | null {
    if (Math.abs(this.travelled) < UNCHANGED_WITHIN_MINUTES) return null;
    const minutes = Math.round(this.startMinutes + this.travelled);
    return Math.min(MAX_MINUTES, Math.max(0, minutes));
  }
}
