const PARTIALS = [
  { ratio: 1, gain: 0.5, decay: 2.8 },
  { ratio: 2.76, gain: 0.16, decay: 1.5 },
  { ratio: 5.4, gain: 0.06, decay: 0.7 },
];
const FUNDAMENTAL_HZ = 587;
const TOO_LATE_MS = 2000;

let context: AudioContext | null = null;

/** Browsers only allow sound after a user gesture, so this must run inside one. */
export function unlockChime(): void {
  if (!context) {
    // "ambient" is what makes iOS respect silent mode; only Safari has audioSession.
    const session = (navigator as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'ambient';
    context = new AudioContext();
  }
  if (context.state !== 'running') void context.resume().catch(() => {});
}

export async function playChime(): Promise<void> {
  if (!context) return;
  const requestedAt = Date.now();
  if (context.state !== 'running') await context.resume().catch(() => {});
  // A blocked resume can settle at the next touch, long after the timer expired.
  if (context.state !== 'running' || Date.now() - requestedAt > TOO_LATE_MS) return;

  const start = context.currentTime + 0.02;
  for (const { ratio, gain, decay } of PARTIALS) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.frequency.value = FUNDAMENTAL_HZ * ratio;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(gain, start + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + decay);
    oscillator.connect(envelope).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + decay);
  }
}
