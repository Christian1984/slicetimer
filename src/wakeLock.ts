const FIRST_RETRY_MS = 1000;
const RETRY_MS = 10_000;

/** Keeps the screen on while wanted, and reports when the browser refuses. */
export class ScreenWakeLock {
  private wanted = false;
  private sentinel: WakeLockSentinel | null = null;
  private requesting = false;
  private failures = 0;
  private retryTimer: number | undefined;

  constructor(private readonly onBlockedChange: (blocked: boolean) => void) {
    document.addEventListener('visibilitychange', () => this.refresh());
  }

  setWanted(wanted: boolean): void {
    if (wanted === this.wanted) return;
    this.wanted = wanted;
    if (wanted) {
      this.refresh();
    } else {
      this.reportSuccess();
      void this.sentinel?.release();
      this.sentinel = null;
    }
  }

  /**
   * Must be called from a tap. iOS only remembers its permission if a wake lock is requested
   * right then, and starting a timer by dragging does not count as a tap.
   */
  authorize(): void {
    if (!this.sentinel && !this.requesting) void this.request();
  }

  refresh(): void {
    if (this.wanted && !this.sentinel && !this.requesting && document.visibilityState === 'visible') {
      void this.request();
    }
  }

  private async request(): Promise<void> {
    clearTimeout(this.retryTimer);
    this.requesting = true;
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      if (!this.wanted) {
        void sentinel.release();
        return;
      }
      this.sentinel = sentinel;
      sentinel.addEventListener('release', () => {
        if (this.sentinel !== sentinel) return;
        this.sentinel = null;
        this.refresh();
      });
      this.reportSuccess();
    } catch {
      this.reportFailure();
    } finally {
      this.requesting = false;
    }
  }

  private reportSuccess(): void {
    clearTimeout(this.retryTimer);
    this.failures = 0;
    this.onBlockedChange(false);
  }

  /** iOS can refuse right after returning to the app, so only a repeated refusal counts. */
  private reportFailure(): void {
    if (!this.wanted) return;
    this.failures += 1;
    if (this.failures > 1) this.onBlockedChange(true);
    this.retryTimer = window.setTimeout(
      () => this.refresh(),
      this.failures > 1 ? RETRY_MS : FIRST_RETRY_MS,
    );
  }
}
