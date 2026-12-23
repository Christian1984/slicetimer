import type { Messages } from './i18n';

/** Shorter timers are probably the break itself, so a break suggestion would make no sense. */
const BREAK_AFTER_SECONDS = 15 * 60;

/** The texts chosen for one expiry, by index so they survive a language change. */
export interface Pick {
  endsAt: number;
  praise: number;
  suggestion: number;
}

export function deservesBreak(setSeconds: number): boolean {
  return setSeconds >= BREAK_AFTER_SECONDS;
}

function randomIndexExcept(excluded: number | undefined, count: number, random: () => number): number {
  if (excluded === undefined || excluded >= count) return Math.floor(random() * count);
  const index = Math.floor(random() * (count - 1));
  return index >= excluded ? index + 1 : index;
}

/** Keeps the previous pick for the same expiry, otherwise repeats neither of its texts. */
export function pickFor(
  endsAt: number,
  previous: Pick | null,
  { praises, suggestions }: Messages,
  random = Math.random,
): Pick {
  if (previous?.endsAt === endsAt) return previous;
  return {
    endsAt,
    praise: randomIndexExcept(previous?.praise, praises.length, random),
    suggestion: randomIndexExcept(previous?.suggestion, suggestions.length, random),
  };
}

export function parsePick(stored: string | null, { praises, suggestions }: Messages): Pick | null {
  try {
    const pick = JSON.parse(stored ?? 'null') as Pick | null;
    return pick && pick.praise in praises && pick.suggestion in suggestions ? pick : null;
  } catch {
    return null;
  }
}

export function breakMessage(pick: Pick, { praises, suggestions }: Messages): string {
  return `${praises[pick.praise]} ${suggestions[pick.suggestion]}`;
}
