import { expect, it } from 'vitest';
import { describeMinutes, messagesFor, resolveLanguage } from './i18n';

it.each([
  ['de-AT', 'de'],
  ['fr', 'fr'],
  ['es-MX', 'es'],
  ['en-GB', 'en'],
  ['nl-NL', 'en'],
])('resolves %s to %s', (device, expected) => {
  expect(resolveLanguage(device)).toBe(expected);
});

it('uses the singular for one minute', () => {
  expect(describeMinutes(messagesFor('de'), 1)).toBe('Noch 1 Minute');
  expect(describeMinutes(messagesFor('de'), 5)).toBe('Noch 5 Minuten');
});
