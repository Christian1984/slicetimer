import type { Messages } from './i18n';
import { load, save } from './storage';

const DISMISSED_KEY = 'slicetimer.mutedToastDismissed';
const VISIBLE_MS = 10_000;

function isAppleTouchDevice(): boolean {
  // iPads identify as Macs, but no Mac has a touchscreen.
  return (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  );
}

export class MutedToast {
  private hideTimer: number | undefined;

  constructor(
    private readonly element: HTMLElement,
    messages: Messages,
  ) {
    element.querySelector('p')!.textContent = messages.mutedWarning;
    const button = element.querySelector('button')!;
    button.textContent = messages.dontShowAgain;
    button.addEventListener('click', () => {
      save(DISMISSED_KEY, 'true');
      this.hide();
    });
  }

  show(): void {
    if (!isAppleTouchDevice() || load(DISMISSED_KEY)) return;
    this.element.showPopover();
    clearTimeout(this.hideTimer);
    this.hideTimer = window.setTimeout(() => this.hide(), VISIBLE_MS);
  }

  private hide(): void {
    clearTimeout(this.hideTimer);
    this.element.hidePopover();
  }
}
