import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MakeTime, e_tilt } from 'astronomy-engine';
import { lahiriAyanamsa, longitudeFromEquinox, wrap } from '../../src/core/sky.js';

const reference = JSON.parse(
  readFileSync(new URL('../reference/jpl-horizons.json', import.meta.url), 'utf8'),
);

/** The distance between two angles, in arcseconds (1/3600 of a degree). */
const difference = (a, b) => Math.abs(wrap(a - b + 180) - 180) * 3600;

test('planet positions agree with NASA JPL Horizons', () => {
  for (const { utc, longitudes } of reference.rows) {
    const time = MakeTime(new Date(utc));
    for (const [planet, expected] of Object.entries(longitudes)) {
      const gap = difference(longitudeFromEquinox(planet, time), expected);
      assert.ok(gap < 15, `${planet} on ${utc} differs by ${gap.toFixed(1)} arcseconds`);
    }
  }
});

test('the ayanamsa has its official value on 21 March 1956', () => {
  const time = MakeTime(new Date('1956-03-21T00:00:00Z'));
  const withNutation = lahiriAyanamsa(time) + e_tilt(time).dpsi / 3600;
  const official = 23 + 15 / 60 + 0.658 / 3600;
  assert.ok(difference(withNutation, official) < 0.5);
});
