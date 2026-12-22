import '@fontsource/familjen-grotesk/latin-600.css';
import { registerSW } from 'virtual:pwa-register';
import './style.css';
import { playChime, unlockChime } from './chime';
import { Dial } from './dial';
import { HandleDrag } from './handle';
import { describeMinutes, messagesFor, resolveLanguage } from './i18n';
import { MutedToast } from './mutedToast';
import { load, save } from './storage';
import {
  IDLE,
  advance,
  expiredInView,
  needsScreen,
  remainingMinutes,
  restoreTimer,
  setTimer,
  type Timer,
} from './timer';
import { ScreenWakeLock } from './wakeLock';

const STORAGE_KEY = 'slicetimer.endsAt';
const TICK_MS = 250;
const VIBRATION_PATTERN = [300, 150, 300];

const language = resolveLanguage(navigator.language);
const messages = messagesFor(language);
document.documentElement.lang = language;

const minutesInput = document.querySelector<HTMLInputElement>('#minutes')!;
const announcement = document.querySelector<HTMLElement>('#announcement')!;
const screenWarning = document.querySelector<SVGElement>('#screen-warning')!;
minutesInput.setAttribute('aria-label', messages.timerLabel);
screenWarning.querySelector('title')!.textContent = messages.screenMayTurnOff;

const dial = new Dial(document.querySelector<SVGSVGElement>('#dial')!);
const mutedToast = new MutedToast(document.querySelector<HTMLElement>('#muted-toast')!, messages);
const wakeLock = new ScreenWakeLock((blocked) => screenWarning.toggleAttribute('hidden', !blocked));

let timer: Timer = restoreTimer(load(STORAGE_KEY), Date.now());
let visibleSince = document.visibilityState === 'visible' ? Date.now() : null;
let ticking: number | undefined;

function changeTimer(next: Timer): void {
  timer = next;
  save(STORAGE_KEY, timer.status === 'idle' ? null : String(timer.endsAt));
  update();
}

function set(minutes: number): void {
  changeTimer(setTimer(minutes, Date.now()));
  if (timer.status === 'running') mutedToast.show();
}

function dismissExpiry(): void {
  if (timer.status === 'expired') changeTimer(IDLE);
}

function signalExpiry(endsAt: number): void {
  if (!expiredInView(endsAt, visibleSince)) return;
  void playChime();
  navigator.vibrate?.(VIBRATION_PATTERN);
}

function update(): void {
  const now = Date.now();
  const previous = timer;
  timer = advance(timer, now);
  if (timer.status === 'expired' && previous.status === 'running') signalExpiry(timer.endsAt);

  const screenNeeded = needsScreen(timer, now);
  wakeLock.setWanted(screenNeeded);
  if (screenNeeded) {
    ticking ??= window.setInterval(update, TICK_MS);
  } else {
    clearInterval(ticking);
    ticking = undefined;
  }
  render(now);
}

function render(now: number): void {
  const remaining = remainingMinutes(timer, now);
  const wholeMinutes = Math.ceil(remaining);
  dial.render({
    minutes: handle.target ?? remaining,
    selectedMinutes: handle.active ? (handle.target ?? wholeMinutes) : null,
    expired: timer.status === 'expired',
  });

  minutesInput.value = String(wholeMinutes);
  setAttributeIfChanged(
    minutesInput,
    'aria-valuetext',
    timer.status === 'running' ? describeMinutes(messages, wholeMinutes) : messages.notRunning,
  );
  const announced = timer.status === 'expired' ? messages.timeIsUp : '';
  if (announcement.textContent !== announced) announcement.textContent = announced;
}

/** Screen readers may re-read an attribute on every write, even if it stays the same. */
function setAttributeIfChanged(element: Element, name: string, value: string): void {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

// Capture phase: the pulse must end before the handle reacts to the same touch.
document.addEventListener('pointerdown', dismissExpiry, { capture: true });
document.addEventListener('keydown', dismissExpiry, { capture: true });

const handle = new HandleDrag({
  dial,
  currentMinutes: () => remainingMinutes(timer, Date.now()),
  onChange: () => render(Date.now()),
  onSet: set,
});

minutesInput.addEventListener('input', () => set(minutesInput.valueAsNumber));

for (const gesture of ['pointerup', 'touchend', 'keydown']) {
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
