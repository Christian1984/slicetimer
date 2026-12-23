import { describe, expect, it } from 'vitest';
import { breakMessage, deservesBreak, parsePick, pickFor } from './breakMessage';
import { messagesFor } from './i18n';

const en = messagesFor('en');

describe('deservesBreak', () => {
  it('starts at 15 minutes', () => {
    expect(deservesBreak(15 * 60 - 1)).toBe(false);
    expect(deservesBreak(15 * 60)).toBe(true);
  });
});

describe('pickFor', () => {
  it('keeps the texts for the same expiry', () => {
    const pick = { endsAt: 1, praise: 2, suggestion: 3 };
    expect(pickFor(1, pick, en)).toBe(pick);
  });

  it('never repeats a text, and can reach all others', () => {
    const previous = { endsAt: 1, praise: 2, suggestion: 3 };
    const steps = Array.from({ length: 100 }, (_, i) => i / 100);
    const picks = steps.map((step) => pickFor(2, previous, en, () => step));
    expect(new Set(picks.map((pick) => pick.praise))).toEqual(new Set([0, 1, 3, 4]));
    expect(new Set(picks.map((pick) => pick.suggestion))).toEqual(new Set([0, 1, 2, 4, 5, 6, 7]));
  });
});

describe('parsePick', () => {
  it('restores a stored pick', () => {
    const pick = { endsAt: 1, praise: 2, suggestion: 3 };
    expect(parsePick(JSON.stringify(pick), en)).toEqual(pick);
  });

  it.each([null, '', 'garbage', '5', '{}', '{"endsAt":1,"praise":99,"suggestion":0}'])('ignores %j', (stored) => {
    expect(parsePick(stored, en)).toBeNull();
  });
});

describe.each(['en', 'de', 'fr', 'es'])('texts in %s', (language) => {
  const messages = messagesFor(language);

  it('match the English list in number', () => {
    expect(messages.praises).toHaveLength(en.praises.length);
    expect(messages.suggestions).toHaveLength(en.suggestions.length);
  });

  it('fit the circle in every combination', () => {
    messages.praises.forEach((_, praise) =>
      messages.suggestions.forEach((_, suggestion) =>
        expect(breakMessage({ endsAt: 0, praise, suggestion }, messages).length).toBeLessThanOrEqual(55),
      ),
    );
  });
});
