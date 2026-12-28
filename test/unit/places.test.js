import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createPlaceSearch } from '../../src/core/places.js';

const file = new URL('../../data/places.json', import.meta.url);
const searchPlaces = createPlaceSearch(JSON.parse(readFileSync(file, 'utf8')));
const first = (text) => searchPlaces(text)[0];

test('a place can be found in English or Sinhala', () => {
  assert.equal(first('kandy').name, 'Kandy');
  assert.equal(first('මහනුවර').name, 'Kandy');
  assert.equal(first('කොළඹ').timeZone, 'Asia/Colombo');
});

test('accents and capitals do not matter', () => {
  assert.equal(first('ZURICH').name, 'Zürich');
});

test('the largest town comes first', () => {
  assert.equal(first('London').region, 'England, United Kingdom');
});

test('a region after a comma narrows the search', () => {
  assert.match(first('London, Canada').region, /Ontario, Canada/);
  assert.ok(searchPlaces('Galle, Sri Lanka').every((place) => place.region.endsWith('Sri Lanka')));
});

test('small Sri Lankan villages are included, with their district', () => {
  assert.equal(first('Unawatuna').region, 'Galle District, Sri Lanka');
});

test('short, empty and unknown text finds nothing', () => {
  for (const text of ['', 'k', ' ', 'zzzzqq', undefined]) assert.deepEqual(searchPlaces(text), []);
});
