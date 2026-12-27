/**
 * Vimshottari dasha: life divided into periods, each ruled by one planet.
 *
 * The full cycle is 120 years. The Moon's position at birth decides which
 * planet's period you are born into and how much of it is already over.
 */

const YEAR = 365.25 * 24 * 60 * 60 * 1000;
const CYCLE = 120;

/** Each ruler and the length of its period in years, in order. */
export const RULERS = [
  ['ketu', 7], ['venus', 20], ['sun', 6], ['moon', 10], ['mars', 7],
  ['rahu', 18], ['jupiter', 16], ['saturn', 19], ['mercury', 17],
];

/** The rulers in order, starting from the given one. */
const startingFrom = (index) => [...RULERS.slice(index), ...RULERS.slice(0, index)];

/** Split a period into nine smaller ones, in the same proportions as the full cycle. */
function subPeriods(rulerIndex, start, years) {
  let time = start;
  return startingFrom(rulerIndex).map(([ruler, share]) => {
    const period = { ruler, start: time, end: time + ((years * share) / CYCLE) * YEAR };
    time = period.end;
    return period;
  });
}

/**
 * @param {number} moonLongitude  0 to 360 degrees
 * @param {Date} birth
 * @returns nine periods, each with its sub-periods. Times are in milliseconds.
 */
export function vimshottari(moonLongitude, birth) {
  const position = (moonLongitude * 27) / 360; // for example 3.25: a quarter through nakshatra 4
  const firstRuler = Math.floor(position) % 9;
  const elapsed = position % 1;

  // The first period began before birth, unless the Moon had only just entered the nakshatra.
  let time = birth.getTime() - elapsed * RULERS[firstRuler][1] * YEAR;

  return startingFrom(firstRuler).map(([ruler, years], i) => {
    const start = time;
    time += years * YEAR;
    const parts = subPeriods((firstRuler + i) % 9, start, years)
      .filter((part) => part.end > birth.getTime())
      .map((part) => ({ ...part, start: Math.max(part.start, birth.getTime()) }));
    return { ruler, start: Math.max(start, birth.getTime()), end: time, parts };
  });
}
