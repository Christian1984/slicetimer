import { describe, expect, it } from 'vitest';
import { RANGES, ceilToStep, formatSelection, rangeSeconds } from './range';

const [five, thirty, sixty, twoHours] = RANGES;

it.each(RANGES)('divides $minutes minutes evenly', (range) => {
  expect(rangeSeconds(range) % range.numberedSeconds).toBe(0);
  expect(range.numberedSeconds % range.stepSeconds).toBe(0);
});

it('rounds up to the next step', () => {
  expect(ceilToStep(0, five)).toBe(0);
  expect(ceilToStep(0.1, five)).toBe(10);
  expect(ceilToStep(301, twoHours)).toBe(600);
});

describe('formatSelection', () => {
  it('shows seconds only where the steps need them', () => {
    expect(formatSelection(150, five)).toBe('2:30');
    expect(formatSelection(1200, thirty)).toBe('20:00');
    expect(formatSelection(1500, sixty)).toBe('25');
    expect(formatSelection(7200, twoHours)).toBe('120');
  });
});
