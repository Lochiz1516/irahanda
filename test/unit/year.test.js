import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createChart } from '../../src/core/chart.js';
import { languages } from '../../src/ui/text.js';
import { readYear } from '../../src/ui/year.js';

const colombo = { latitude: 6.9355, longitude: 79.8487, timeZone: 'Asia/Colombo' };
const sample = { date: '1998-04-03', time: '22:15', ...colombo }; // the Moon is in Gemini
const day = (time) => new Date(time).toISOString().slice(0, 10);
const chartOn = (date, birth = sample) => createChart(birth, Date.parse(date));

test('the turning points are the changes of sign and the new dasha periods', () => {
  const { year } = chartOn('2026-12-28');
  assert.deepEqual([day(year.start), day(year.end)], ['2026-12-28', '2027-12-28']);
  const points = year.points.map(({ time, kind, planet, house, back }) => (
    [day(time), kind, planet, ...(kind === 'sign' ? [house, back] : [])]));
  assert.deepEqual(points, [
    ['2027-01-24', 'sign', 'jupiter', 2, true], // back into Cancer
    ['2027-02-24', 'sub', 'sun'],
    ['2027-06-03', 'sign', 'saturn', 11, false],
    ['2027-06-25', 'sign', 'jupiter', 3, false],
    ['2027-10-20', 'sign', 'saturn', 10, true],
    ['2027-11-26', 'sign', 'jupiter', 4, false],
  ]);
});

test('the sub-periods are the same ones as in the list of dashas', () => {
  const { year, dashas } = chartOn('2026-12-28');
  const starts = dashas.flatMap((dasha) => dasha.parts.map((part) => part.start));
  for (const point of year.points.filter(({ kind }) => kind !== 'sign')) assert.ok(starts.includes(point.time));
});

test('a new main period is one turning point, not two', () => {
  const { dashas } = chartOn('2026-12-28');
  const mercury = dashas.find(({ ruler }) => ruler === 'mercury').start;
  const { points } = createChart(sample, mercury - 1000).year;
  assert.deepEqual(points.filter(({ time }) => time === mercury), [{ time: mercury, kind: 'main', planet: 'mercury' }]);
});

test('work, money and family follow Jupiter and Saturn, counted from the Moon sign', () => {
  const { areas, themes } = chartOn('2026-12-28').year;
  // Jupiter in Cancer (2) looks at sign 10. In Leo (3) it looks at 11, and in Virgo (4) it is in 4.
  const best = Object.fromEntries(areas.map((item) => [item.area, item.best && [item.best.start, item.best.end].map(day)]));
  assert.deepEqual(best, {
    work: ['2027-01-24', '2027-06-25'], money: ['2026-12-28', '2027-11-26'], family: ['2027-11-26', '2027-12-28'],
  });
  assert.deepEqual(themes.map(({ planet, places }) => [planet, places.map(({ house }) => house)]), [
    ['jupiter', [3, 2, 4]], ['saturn', [10, 11]], ['rahu', [8]],
  ]);
});

test('there is no year ahead before birth or after the full cycle of 120 years', () => {
  assert.equal(chartOn('1990-01-01').year, null);
  assert.equal(chartOn('2026-12-28', { ...sample, date: '1800-01-01' }).year, null);
});

test('29 February is a possible start', () => {
  assert.equal(day(chartOn('2028-02-29').year.end), '2029-03-01');
});

test('every year gets complete sentences, in both languages', () => {
  const states = new Set();
  for (let i = 0; i < 500; i += 1) {
    const date = day(Date.UTC(1930, 0, 1) + i * 71.3 * 86400000);
    const chart = createChart({ ...sample, date }, Date.UTC(2026, 0, 1) + i * 11.7 * 86400000);
    if (!chart.year) continue;
    for (const { area, jupiter, saturn } of chart.year.areas) states.add(`${area} ${jupiter} ${saturn}`);
    for (const [code, text] of Object.entries(languages)) {
      const { themes, points, areas } = readYear(chart, text);
      assert.deepEqual([themes.length, areas.length], [3, 3]);
      for (const item of [...themes, ...points, ...areas]) {
        for (const part of Object.values(item)) {
          assert.ok(part && !/undefined|null|NaN|\[object|function| {2}/.test(part), `${date} ${code}: ${part}`);
        }
        assert.match(item.reading, /\.$/);
      }
    }
  }
  assert.ok(states.size >= 9, `only ${states.size} kinds of year were tried`);
});
