import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createChart, houseOf, locate } from '../../src/core/chart.js';
import { wrap } from '../../src/core/sky.js';

const reference = JSON.parse(
  readFileSync(new URL('../reference/swiss-ephemeris.json', import.meta.url), 'utf8'),
);
const arcseconds = (a, b) => Math.abs(wrap(a - b + 180) - 180) * 3600;

const colombo = { latitude: 6.9355, longitude: 79.8487, timeZone: 'Asia/Colombo' };
const birth = { date: '1998-04-03', time: '22:15', ...colombo };
const problemWith = (changes) => {
  try {
    createChart({ ...birth, ...changes });
  } catch (error) {
    return error.code;
  }
  return 'none';
};

test('24 random charts agree with Swiss Ephemeris', () => {
  for (const row of reference.rows) {
    const chart = createChart({ ...row, timeZone: 'UTC' });
    const name = `${row.date} ${row.time}`;
    assert.ok(arcseconds(chart.rising.longitude, row.rising) < 2, `lagna on ${name}`);
    for (const planet of chart.planets) {
      if (planet.id === 'ketu') continue;
      const expected = row.planets[planet.id];
      assert.ok(arcseconds(planet.longitude, expected) < 25, `${planet.id} on ${name}`);
      assert.equal(planet.navamsaSign, locate(expected).navamsaSign, `${planet.id} on ${name}`);
      assert.equal(planet.retrograde, row.retrograde.includes(planet.id), `${planet.id} on ${name}`);
    }
  }
});

test('Ketu is always opposite Rahu', () => {
  const { planets } = createChart(birth);
  const [rahu, ketu] = planets.slice(-2);
  assert.ok(Math.abs(wrap(ketu.longitude - rahu.longitude) - 180) < 1e-9);
});

test('eight planets met in Capricorn on 4 February 1962, as the newspapers reported', () => {
  const chart = createChart({ ...birth, date: '1962-02-04', time: '06:20' });
  const elsewhere = chart.planets.filter((planet) => planet.sign !== 9).map((planet) => planet.id);
  assert.deepEqual(elsewhere, ['rahu']);
});

test('each sign starts its navamsas where tradition says', () => {
  // Fire signs start from Aries, earth from Capricorn, air from Libra, water from Cancer.
  const start = [0, 9, 6, 3];
  for (let sign = 0; sign < 12; sign += 1) {
    assert.equal(locate(sign * 30 + 0.01).navamsaSign, start[sign % 4]);
  }
});

test('nakshatras and quarters are counted correctly', () => {
  assert.deepEqual([locate(0).nakshatra, locate(0).pada], [0, 1]);
  assert.deepEqual([locate(13.34).nakshatra, locate(13.34).pada], [1, 1]);
  assert.deepEqual([locate(77.8366).nakshatra, locate(77.8366).pada], [5, 4]);
  assert.deepEqual([locate(359.99).nakshatra, locate(359.99).pada], [26, 4]);
});

test('houses are counted from the rising sign', () => {
  assert.equal(houseOf(7, 7), 1);
  assert.equal(houseOf(6, 7), 12);
  assert.equal(houseOf(0, 7), 6);
});

test('ignoring the old Sri Lankan clocks would move the lagna by about 7 degrees', () => {
  const right = createChart(birth);
  const wrong = createChart({ ...birth, timeZone: 'Asia/Kolkata' }); // always 5½ hours
  assert.equal(right.offsetMinutes, 360);
  const degrees = arcseconds(right.rising.longitude, wrong.rising.longitude) / 3600;
  assert.ok(degrees > 6 && degrees < 8);
});

test('mistakes in the birth details are explained', () => {
  assert.equal(problemWith({}), 'none');
  assert.equal(problemWith({ date: '' }), 'bad-date');
  assert.equal(problemWith({ date: '1999-02-29' }), 'bad-date');
  assert.equal(problemWith({ time: '24:10' }), 'bad-date');
  assert.equal(problemWith({ date: '1700-01-01' }), 'year-range');
  assert.equal(problemWith({ timeZone: undefined }), 'no-place');
  assert.equal(problemWith({ latitude: 69.6 }), 'near-pole');
  assert.equal(
    problemWith({ date: '2024-03-31', time: '01:30', timeZone: 'Europe/London' }),
    'skipped-time',
  );
});
