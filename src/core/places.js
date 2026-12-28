/** Search the built-in list of birth places. See scripts/build-places.js for its source. */

/** Make spelling easier to match: no capitals, and no accents on Latin letters. */
const simplify = (text) => text
  .normalize('NFD')
  .replace(/[\u0300-\u036f\u200d]/g, '')
  .toLowerCase()
  .trim();

/** @param list  the contents of data/places.json */
export function createPlaceSearch({ zones, regions, places }) {
  const names = places.map(([english, sinhala]) => [simplify(english), simplify(sinhala)]);
  const regionNames = regions.map(simplify);

  /**
   * Find places by the start of their English or Sinhala name. "Matara, Sri Lanka"
   * also works: anything after a comma has to be part of the region.
   */
  return function searchPlaces(text, limit = 8) {
    const [name, region = ''] = String(text).split(/,(.*)/s).map(simplify);
    if (name.length < 2) return [];

    const exact = [];
    const partial = [];
    // The list is sorted by population, so larger towns come first within each group.
    for (let i = 0; i < places.length && exact.length < limit; i += 1) {
      if (region && !regionNames[places[i][2]].includes(region)) continue;
      if (names[i].includes(name)) exact.push(i);
      else if (partial.length < limit && names[i].some((n) => n.startsWith(name))) partial.push(i);
    }

    return [...exact, ...partial].slice(0, limit).map((i) => {
      const [english, sinhala, regionNumber, latitude, longitude, zone] = places[i];
      return {
        name: english, sinhala, region: regions[regionNumber],
        latitude, longitude, timeZone: zones[zone],
      };
    });
  };
}
