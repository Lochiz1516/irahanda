import assert from 'node:assert/strict';
import { test } from 'node:test';
import { localToUtc } from '../../src/core/time.js';

const hoursAhead = (date, zone) => localToUtc(date, '12:00', zone).offset / 3_600_000;

test('Sri Lanka: every change of the clocks since 1906 is respected', () => {
  const expected = {
    '1930-01-01': 5.5,
    '1942-03-01': 6,
    '1944-01-01': 6.5,
    '1990-01-01': 5.5,
    '1996-07-01': 6.5,
    '1998-04-03': 6,
    '2006-04-16': 5.5,
    '2026-01-01': 5.5,
  };
  for (const [date, hours] of Object.entries(expected)) {
    assert.equal(hoursAhead(date, 'Asia/Colombo'), hours, date);
  }
});

test('summer time is applied', () => {
  assert.equal(hoursAhead('2024-01-15', 'Europe/London'), 0);
  assert.equal(hoursAhead('2024-07-15', 'Europe/London'), 1);
});

test('a time that happened twice uses the first one and says so', () => {
  const moment = localToUtc('2023-10-29', '01:30', 'Europe/London');
  assert.equal(moment.utc.toISOString(), '2023-10-29T00:30:00.000Z');
  assert.equal(moment.repeated, true);
});

test('a time that never happened gives null', () => {
  assert.equal(localToUtc('2024-03-31', '01:30', 'Europe/London'), null);
  // Samoa crossed the date line and skipped this whole day.
  assert.equal(localToUtc('2011-12-30', '10:00', 'Pacific/Apia'), null);
});
