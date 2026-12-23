import { expect, it } from 'vitest';
import { describeDuration, describeTimeLeft, resolveLanguage } from './i18n';

it.each([
  ['de-AT', 'de'],
  ['fr', 'fr'],
  ['es-MX', 'es'],
  ['en-GB', 'en'],
  ['nl-NL', 'en'],
])('resolves %s to %s', (device, expected) => {
  expect(resolveLanguage(device)).toBe(expected);
});

it('describes minutes and seconds', () => {
  expect(describeDuration('de', 1800)).toBe('30 Minuten');
  expect(describeDuration('de', 60)).toBe('1 Minute');
  expect(describeDuration('en', 150)).toBe('2 minutes 30 seconds');
  expect(describeTimeLeft('de', 50)).toBe('Noch 50 Sekunden');
});
