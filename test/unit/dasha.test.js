import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RULERS, vimshottari } from '../../src/core/dasha.js';

const YEAR = 365.25 * 86_400_000;
const birth = new Date('2000-01-01T00:00:00Z');
const years = (period) => (period.end - period.start) / YEAR;
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} is not ${expected}`);

test('the full cycle is 120 years', () => {
  assert.equal(RULERS.reduce((total, [, length]) => total + length, 0), 120);
});

test('the Moon at the very start of Ashwini gives a full Ketu period', () => {
  const periods = vimshottari(0, birth);
  assert.equal(periods[0].ruler, 'ketu');
  near(years(periods[0]), 7);
  assert.equal(periods[0].parts.length, 9);
});

test('the Moon halfway through Rohini leaves half of the Moon period', () => {
  const rohiniMiddle = 3.5 * (360 / 27);
  const [first, second] = vimshottari(rohiniMiddle, birth);
  assert.equal(first.ruler, 'moon');
  near(years(first), 5);
  assert.equal(second.ruler, 'mars');
});

test('periods follow each other without gaps, and so do their parts', () => {
  const periods = vimshottari(77.8366, birth);
  assert.equal(periods[0].start, birth.getTime());
  periods.forEach((period, i) => {
    if (i > 0) assert.equal(period.start, periods[i - 1].end);
    near(period.parts[0].start / YEAR, period.start / YEAR);
    near(period.parts.at(-1).end / YEAR, period.end / YEAR);
    period.parts.slice(1).forEach((part, j) => assert.equal(part.start, period.parts[j].end));
    if (i > 0) assert.equal(period.parts[0].ruler, period.ruler);
  });
});
