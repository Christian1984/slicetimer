const en = {
  timerLabel: 'Timer',
  notRunning: 'Not running',
  timeIsUp: "Time's up!",
  praises: [
    'Good job!',
    'Well done!',
    'Nice work!',
    'You did it!',
    'Great focus!',
  ],
  suggestions: [
    'Get some water.',
    'Get yourself a coffee.',
    'Take a walk.',
    'Go meditate.',
    'Stretch a little.',
    'Get some fresh air.',
    'Rest your eyes.',
    'Have a healthy snack.',
  ],
  dials: 'Dial',
  continue: 'Continue',
  timeLeft: '{time} left',
  mutedWarning: 'If your device is muted, SliceTimer will not ring when time is up!',
  dontShowAgain: "Don't show again",
  screenMayTurnOff: 'The screen may turn off while the timer is running',
};

export type Messages = typeof en;

const de: Messages = {
  timerLabel: 'Timer',
  notRunning: 'Läuft nicht',
  timeIsUp: 'Die Zeit ist um!',
  praises: [
    'Gut gemacht!',
    'Starke Leistung!',
    'Klasse Arbeit!',
    'Geschafft!',
    'Voll fokussiert!',
  ],
  suggestions: [
    'Trink ein Glas Wasser.',
    "Wie wär's jetzt mit 'nem Kaffee?",
    'Geh eine Runde spazieren.',
    'Meditiere ein wenig.',
    'Streck dich ein bisschen.',
    'Schnapp etwas frische Luft.',
    'Gönn deinen Augen eine Pause.',
    'Iss einen gesunden Snack.',
  ],
  dials: 'Ziffernblatt',
  continue: 'Fortsetzen',
  timeLeft: 'Noch {time}',
  mutedWarning: 'Wenn dein Gerät stummgeschaltet ist, klingelt SliceTimer nicht, wenn die Zeit um ist!',
  dontShowAgain: 'Nicht mehr anzeigen',
  screenMayTurnOff: 'Der Bildschirm kann sich ausschalten, während der Timer läuft',
};

const fr: Messages = {
  timerLabel: 'Minuteur',
  notRunning: 'Arrêté',
  timeIsUp: 'Le temps est écoulé !',
  praises: [
    'Bravo !',
    'Bien joué !',
    'Beau travail !',
    'Tu as réussi !',
    'Belle concentration !',
  ],
  suggestions: [
    "Bois un verre d'eau.",
    'Prends-toi un café.',
    'Va faire un tour.',
    'Médite un peu.',
    'Étire-toi un peu.',
    "Va prendre l'air.",
    'Repose tes yeux.',
    'Mange un en-cas sain.',
  ],
  dials: 'Cadran',
  continue: 'Continuer',
  timeLeft: 'Temps restant : {time}',
  mutedWarning: 'Si ton appareil est en mode silencieux, SliceTimer ne sonnera pas à la fin du temps !',
  dontShowAgain: 'Ne plus afficher',
  screenMayTurnOff: "L'écran peut s'éteindre pendant le minuteur",
};

const es: Messages = {
  timerLabel: 'Temporizador',
  notRunning: 'Detenido',
  timeIsUp: '¡Se acabó el tiempo!',
  praises: [
    '¡Buen trabajo!',
    '¡Bien hecho!',
    '¡Genial!',
    '¡Lo lograste!',
    '¡Qué concentración!',
  ],
  suggestions: [
    'Bebe un poco de agua.',
    'Tómate un café.',
    'Da un paseo.',
    'Medita un poco.',
    'Estírate un poco.',
    'Toma un poco de aire fresco.',
    'Descansa la vista.',
    'Come algo sano.',
  ],
  dials: 'Esfera',
  continue: 'Continuar',
  timeLeft: 'Tiempo restante: {time}',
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

export function describeDuration(language: string, seconds: number): string {
  const format = (value: number, unit: string) =>
    new Intl.NumberFormat(language, { style: 'unit', unit, unitDisplay: 'long' }).format(value);
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return [minutes && format(minutes, 'minute'), rest && format(rest, 'second')].filter(Boolean).join(' ');
}

export function describeTimeLeft(language: string, seconds: number): string {
  return messagesFor(language).timeLeft.replace('{time}', describeDuration(language, seconds));
}
