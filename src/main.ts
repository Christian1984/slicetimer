import '@fontsource/familjen-grotesk/latin-600.css';
import { registerSW } from 'virtual:pwa-register';
import './style.css';
import { breakMessage, deservesBreak, parsePick, pickFor } from './breakMessage';
import { playChime, unlockChime } from './chime';
import { Dial, dialPreview } from './dial';
import { HandleDrag } from './handle';
import { describeDuration, describeTimeLeft, messagesFor, resolveLanguage } from './i18n';
import { MutedToast } from './mutedToast';
import { RANGES, ceilToStep, rangeSeconds, type Range } from './range';
import { load, save } from './storage';
import {
  IDLE,
  advance,
  expiredInView,
  needsScreen,
  remainingSeconds,
  restoreTimer,
  serializeTimer,
  setTimer,
  type Timer,
} from './timer';
import { ScreenWakeLock } from './wakeLock';

const TIMER_KEY = 'slicetimer.timer';
const PICK_KEY = 'slicetimer.breakMessage';
const TICK_MS = 250;
const VIBRATION_PATTERN = [300, 150, 300];

const language = resolveLanguage(navigator.language);
const messages = messagesFor(language);
document.documentElement.lang = language;

function element<T extends Element>(selector: string): T {
  return document.querySelector<T>(selector)!;
}

const startScreen = element<HTMLElement>('#start');
const continueButton = element<HTMLButtonElement>('#continue');
const dialView = element<HTMLElement>('#dial-view');
const timeInput = element<HTMLInputElement>('#time');
const changeDialButton = element<HTMLButtonElement>('#change-dial');
const dismissButton = element<HTMLButtonElement>('#dismiss');
const announcement = element<HTMLElement>('#announcement');
const screenWarning = element<SVGElement>('#screen-warning');

startScreen.querySelector('h2')!.textContent = messages.dials;
continueButton.textContent = messages.continue;
timeInput.setAttribute('aria-label', messages.timerLabel);
changeDialButton.textContent = messages.dials;
dismissButton.setAttribute('aria-label', messages.continue);
screenWarning.querySelector('title')!.textContent = messages.screenMayTurnOff;

const dial = new Dial(element<SVGSVGElement>('#dial'));
const mutedToast = new MutedToast(element<HTMLElement>('#muted-toast'), messages);
const wakeLock = new ScreenWakeLock((blocked) => screenWarning.toggleAttribute('hidden', !blocked));

let timer: Timer = restoreTimer(load(TIMER_KEY), Date.now());
/** The dial opened by a tap. Null on the start screen, and until the first tap after opening the app. */
let openedRange: Range | null = null;
let visibleSince = document.visibilityState === 'visible' ? Date.now() : null;
let pick = parsePick(load(PICK_KEY), messages);
let ticking: number | undefined;

function currentRange(): Range {
  if (openedRange) return openedRange;
  return timer.status === 'idle' ? RANGES[0] : timer.range;
}

/** Only call this from a tap: it is what makes iOS allow the chime and the wake lock. */
function openDial(range: Range): void {
  openedRange = range;
  wakeLock.authorize();
  update();
  timeInput.focus({ preventScroll: true });
}

function changeTimer(next: Timer): void {
  timer = next;
  save(TIMER_KEY, serializeTimer(timer));
  update();
}

function set(seconds: number): void {
  changeTimer(setTimer(seconds, currentRange(), Date.now()));
  if (timer.status === 'running') mutedToast.show();
}

/** Before the first tap, the dismiss button takes over, because this also reacts to drags. */
function dismissExpiry(): void {
  if (timer.status === 'expired' && openedRange) changeTimer(IDLE);
}

/** The break message for the expired timer, or null if it was too short for one. */
function currentBreakMessage(): string | null {
  if (timer.status !== 'expired' || !deservesBreak(timer.setSeconds)) return null;
  if (pick?.endsAt !== timer.endsAt) {
    pick = pickFor(timer.endsAt, pick, messages);
    save(PICK_KEY, JSON.stringify(pick));
  }
  return breakMessage(pick, messages);
}

function signalExpiry(endsAt: number): void {
  if (!openedRange || !expiredInView(endsAt, visibleSince)) return;
  void playChime();
  navigator.vibrate?.(VIBRATION_PATTERN);
}

function update(): void {
  const now = Date.now();
  const previous = timer;
  timer = advance(timer, now);
  if (timer.status === 'expired' && previous.status === 'running') signalExpiry(timer.endsAt);

  const active = needsScreen(timer, now);
  wakeLock.setWanted(active && openedRange !== null);
  if (active) {
    ticking ??= window.setInterval(update, TICK_MS);
  } else {
    clearInterval(ticking);
    ticking = undefined;
  }
  render(now);
}

function render(now: number): void {
  const expired = timer.status === 'expired';
  startScreen.hidden = openedRange !== null || timer.status !== 'idle';
  continueButton.hidden = openedRange !== null || timer.status !== 'running';
  dialView.hidden = openedRange === null && !expired;
  changeDialButton.hidden = timer.status !== 'idle';
  dismissButton.hidden = openedRange !== null || !expired;

  const range = currentRange();
  const remaining = remainingSeconds(timer, now);
  const remainingStep = ceilToStep(remaining, range);
  const suggestion = currentBreakMessage();
  dial.render({
    range,
    seconds: handle.target ?? remaining,
    selectedSeconds: handle.active ? (handle.target ?? remainingStep) : null,
    expiryMessage: expired ? (suggestion ?? messages.timeIsUp) : null,
  });

  timeInput.max = String(rangeSeconds(range));
  timeInput.step = String(range.stepSeconds);
  timeInput.value = String(remainingStep);
  setAttributeIfChanged(
    timeInput,
    'aria-valuetext',
    timer.status === 'running' ? describeTimeLeft(language, remainingStep) : messages.notRunning,
  );
  const announced = expired ? [messages.timeIsUp, suggestion].filter(Boolean).join(' ') : '';
  if (announcement.textContent !== announced) announcement.textContent = announced;
}

/** Screen readers may re-read an attribute on every write, even if it stays the same. */
function setAttributeIfChanged(target: Element, name: string, value: string): void {
  if (target.getAttribute(name) !== value) target.setAttribute(name, value);
}

for (const range of RANGES) {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = `${dialPreview(range)}<span>${describeDuration(language, rangeSeconds(range))}</span>`;
  button.addEventListener('click', () => openDial(range));
  startScreen.querySelector('.choices')!.append(button);
}

continueButton.addEventListener('click', () => openDial(currentRange()));
dismissButton.addEventListener('click', () => {
  wakeLock.authorize();
  changeTimer(IDLE);
});
changeDialButton.addEventListener('click', () => {
  openedRange = null;
  update();
});

// Capture phase: the pulse must end before the handle reacts to the same touch.
document.addEventListener('pointerdown', dismissExpiry, { capture: true });
document.addEventListener('keydown', dismissExpiry, { capture: true });

const handle = new HandleDrag({
  dial,
  range: currentRange,
  currentSeconds: () => remainingSeconds(timer, Date.now()),
  onChange: () => render(Date.now()),
  onSet: set,
});

timeInput.addEventListener('input', () => set(timeInput.valueAsNumber));

for (const gesture of ['pointerup', 'touchend', 'click', 'keydown']) {
  document.addEventListener(gesture, () => {
    unlockChime();
    wakeLock.refresh();
  });
}

document.addEventListener('visibilitychange', () => {
  visibleSince = document.visibilityState === 'visible' ? Date.now() : null;
  update();
});

registerSW();
update();
