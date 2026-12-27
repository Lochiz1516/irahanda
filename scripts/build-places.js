/**
 * Build data/places.json, the list of birth places, from GeoNames data.
 *
 *   node scripts/build-places.js <folder>
 *
 * The folder needs these files from https://download.geonames.org/export/dump/ :
 *   cities15000.txt         towns of the world (from cities15000.zip)
 *   LK.txt                  every place in Sri Lanka (from LK.zip)
 *   LK-names.txt            names in other languages (LK.txt from alternatenames/LK.zip)
 *   admin1CodesASCII.txt, admin2Codes.txt, countryInfo.txt
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const folder = process.argv[2];
if (!folder) {
  console.error('Usage: node scripts/build-places.js <folder with the GeoNames files>');
  process.exit(1);
}

const rows = (name) => readFileSync(join(folder, name), 'utf8')
  .split('\n')
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => line.split('\t'));

const provinces = new Map(rows('admin1CodesASCII.txt').map((row) => [row[0], row[1]]));
const districts = new Map(rows('admin2Codes.txt').map((row) => [row[0], row[1]]));
const countries = new Map(rows('countryInfo.txt').map((row) => [row[0], row[4]]));

// Sinhala names. A few in the source are misspelt or describe something else.
const corrections = {
  Colombo: 'කොළඹ',
  Anuradhapura: 'අනුරාධපුරය',
  Kurunegala: 'කුරුණෑගල',
  Polonnaruwa: 'පොළොන්නරුව',
  Batticaloa: 'මඩකලපුව',
  Bentota: 'බෙන්තොට',
  'Hanwella Ihala': 'හංවැල්ල',
};
const sinhala = new Map();
for (const [, id, language, name] of rows('LK-names.txt')) {
  if (language === 'si' && /[\u0d80-\u0dff]/.test(name)) sinhala.set(id, name);
}

function readPlace(row) {
  const [id, name, , , latitude, longitude, , , country, , admin1, admin2] = row;
  const area = (country === 'LK' && districts.get(`LK.${admin1}.${admin2}`))
    || provinces.get(`${country}.${admin1}`);
  return {
    name,
    sinhala: country === 'LK' ? corrections[name] ?? sinhala.get(id) ?? '' : '',
    region: [area, countries.get(country)].filter(Boolean).join(', '),
    latitude: Number(Number(latitude).toFixed(4)),
    longitude: Number(Number(longitude).toFixed(4)),
    population: Number(row[14]),
    zone: row[17],
  };
}

// PPLQ, PPLH and PPLW are abandoned places. One name in the source says it is a duplicate.
const isWanted = (row) => row[6] === 'P' && !['PPLQ', 'PPLH', 'PPLW'].includes(row[7])
  && !row[1].includes('DUPLICATE');
// For Sri Lanka use every town and village, not just the larger ones.
const all = [
  ...rows('cities15000.txt').filter((row) => row[8] !== 'LK' && isWanted(row)),
  ...rows('LK.txt').filter(isWanted),
]
  .map(readPlace)
  .sort((a, b) => b.population - a.population || (a.name < b.name ? -1 : 1));

// Keep one place for each name and region: the larger one, because of the order above.
const unique = [...new Map(all.reverse().map((p) => [`${p.name}|${p.region}`, p])).values()]
  .reverse();

// Regions and time zones repeat thousands of times, so store them once and refer to them by number.
const zones = [...new Set(unique.map((place) => place.zone))];
const regions = [...new Set(unique.map((place) => place.region))];
const zoneNumber = new Map(zones.map((zone, i) => [zone, i]));
const regionNumber = new Map(regions.map((region, i) => [region, i]));

const lines = unique.map((p) => JSON.stringify([
  p.name, p.sinhala, regionNumber.get(p.region), p.latitude, p.longitude, zoneNumber.get(p.zone),
]));
writeFileSync(
  new URL('../data/places.json', import.meta.url),
  `{"source":"GeoNames (geonames.org), CC BY 4.0",\n"zones":${JSON.stringify(zones)},\n`
    + `"regions":${JSON.stringify(regions)},\n"places":[\n${lines.join(',\n')}\n]}\n`,
);
console.log(`Saved ${unique.length} places in ${zones.length} time zones.`);
