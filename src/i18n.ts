const en = {
  timerLabel: 'Timer',
  notRunning: 'Not running',
  timeIsUp: 'Time is up',
  minutesLeft: { one: '1 minute left', other: '{n} minutes left' },
  mutedWarning: 'If your device is muted, SliceTimer will not ring when time is up!',
  dontShowAgain: "Don't show again",
  screenMayTurnOff: 'The screen may turn off while the timer is running',
};

export type Messages = typeof en;

const de: Messages = {
  timerLabel: 'Timer',
  notRunning: 'Läuft nicht',
  timeIsUp: 'Die Zeit ist um',
  minutesLeft: { one: 'Noch 1 Minute', other: 'Noch {n} Minuten' },
  mutedWarning: 'Wenn dein Gerät stummgeschaltet ist, klingelt SliceTimer nicht, wenn die Zeit um ist!',
  dontShowAgain: 'Nicht mehr anzeigen',
  screenMayTurnOff: 'Der Bildschirm kann sich ausschalten, während der Timer läuft',
};

const fr: Messages = {
  timerLabel: 'Minuteur',
  notRunning: 'Arrêté',
  timeIsUp: 'Le temps est écoulé',
  minutesLeft: { one: '1 minute restante', other: '{n} minutes restantes' },
  mutedWarning: 'Si votre appareil est en mode silencieux, SliceTimer ne sonnera pas à la fin du temps !',
  dontShowAgain: 'Ne plus afficher',
  screenMayTurnOff: "L'écran peut s'éteindre pendant le minuteur",
};

const es: Messages = {
  timerLabel: 'Temporizador',
  notRunning: 'Detenido',
  timeIsUp: 'Se acabó el tiempo',
  minutesLeft: { one: 'Queda 1 minuto', other: 'Quedan {n} minutos' },
  mutedWarning: 'Si tu dispositivo está en silencio, SliceTimer no sonará cuando se acabe el tiempo.',
  dontShowAgain: 'No volver a mostrar',
  screenMayTurnOff: 'La pantalla puede apagarse mientras el temporizador está en marcha',
};

const translations: Record<string, Messages> = { en, de, fr, es };

export function resolveLanguage(deviceLanguage: string): string {
  const language = deviceLanguage.toLowerCase().split('-')[0];
  return Object.hasOwn(translations, language) ? language : 'en';
}

export function messagesFor(language: string): Messages {
  return translations[language] ?? en;
}

export function describeMinutes(messages: Messages, minutes: number): string {
  if (minutes === 1) return messages.minutesLeft.one;
  return messages.minutesLeft.other.replace('{n}', String(minutes));
}
