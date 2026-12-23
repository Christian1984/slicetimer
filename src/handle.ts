import type { Dial } from './dial';
import { Drag } from './drag';
import type { Range } from './range';

interface HandleOptions {
  dial: Dial;
  range: () => Range;
  currentSeconds: () => number;
  onChange: () => void;
  onSet: (seconds: number) => void;
}

/** Turns pointer input on the handle into a selected value, which is only set on release. */
export class HandleDrag {
  private drag: Drag | null = null;
  private pointerId: number | null = null;

  constructor(private readonly options: HandleOptions) {
    const { handle } = options.dial;
    handle.addEventListener('pointerdown', (event) => this.grab(event));
    handle.addEventListener('pointermove', (event) => this.move(event));
    handle.addEventListener('pointerup', (event) => this.release(event));
    handle.addEventListener('pointercancel', () => this.abort());
    handle.addEventListener('lostpointercapture', () => this.abort());
    document.addEventListener('visibilitychange', () => this.abort());
  }

  get active(): boolean {
    return this.drag !== null;
  }

  get target(): number | null {
    return this.drag?.target ?? null;
  }

  private grab(event: PointerEvent): void {
    if (this.drag || event.button !== 0) return;
    const pointer = this.options.dial.pointerTurn(event);
    if (pointer === null) return;
    this.options.dial.handle.setPointerCapture(event.pointerId);
    this.pointerId = event.pointerId;
    this.drag = new Drag(this.options.range(), this.options.currentSeconds(), pointer);
    this.options.onChange();
  }

  private move(event: PointerEvent): void {
    if (!this.drag || event.pointerId !== this.pointerId) return;
    const pointer = this.options.dial.pointerTurn(event);
    if (pointer === null) return;
    this.drag.moveTo(pointer);
    this.options.onChange();
  }

  private release(event: PointerEvent): void {
    if (!this.drag || event.pointerId !== this.pointerId) return;
    this.move(event);
    const { target } = this;
    this.abort();
    if (target !== null) this.options.onSet(target);
  }

  private abort(): void {
    if (!this.drag) return;
    this.drag = null;
    this.pointerId = null;
    this.options.onChange();
  }
}
