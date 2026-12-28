/**
 * The facts behind "The next 12 months".
 *
 * Two traditional methods are used together:
 *  - the dasha periods that begin during the year, and
 *  - gochara: the signs that the slow planets move through, counted from the Moon sign.
 *
 * Like predictions.js, this file knows no words.
 */

import { signAt } from './sky.js';

const DAY = 24 * 60 * 60 * 1000;

/** The slow planets. The others change sign so often that they say little about a whole year. */
const SLOW = ['jupiter', 'saturn', 'rahu'];

/** The signs that stand for each part of life, counted from the Moon sign. */
const AREAS = { work: [10], money: [2, 11], family: [4] };

/** A planet influences its own sign and the signs it "looks at", counted from where it is. */
const LOOKS_AT = { jupiter: [1, 5, 7, 9], saturn: [1, 3, 7, 10] };

/** Shorter influences are too weak to call a year good or hard. */
const LONG_ENOUGH = 30 * DAY;

/** Count signs the traditional way: the sign you start from is number 1. */
const count = (from, to) => ((to - from + 12) % 12) + 1;

/** The moment between two times, to the minute, at which a planet leaves its sign. */
function changeOfSign(planet, before, after) {
  const sign = signAt(planet, before);
  let [early, late] = [before, after];
  while (late - early > 60 * 1000) {
    const middle = (early + late) / 2;
    if (signAt(planet, middle) === sign) early = middle;
    else late = middle;
  }
  return late;
}

/** The signs a planet moves through, with the time it enters and leaves each one. */
function stays(planet, start, end) {
  const list = [{ sign: signAt(planet, start), start, end }];
  for (let time = start; time < end; time += DAY) {
    const next = Math.min(time + DAY, end);
    const sign = signAt(planet, next);
    if (sign !== list.at(-1).sign) {
      const change = changeOfSign(planet, time, next);
      list.at(-1).end = change;
      list.push({ sign, start: change, end });
    }
  }
  return list;
}

const length = ({ start, end }) => end - start;
const total = (periods) => periods.reduce((sum, period) => sum + length(period), 0);

/** Join periods that follow each other without a gap. */
function join(periods) {
  const joined = [];
  for (const { start, end } of periods) {
    if (joined.at(-1)?.end === start) joined.at(-1).end = end;
    else joined.push({ start, end });
  }
  return joined;
}

/**
 * @param moonSign  the sign of the Moon at birth, 0 to 11
 * @param dashas    from vimshottari()
 * @param start     the first moment of the year, in milliseconds
 * @returns the themes, turning points and areas, or null outside the 120 years of the dashas
 */
export function yearAhead(moonSign, dashas, start) {
  if (start < dashas[0].start || start >= dashas.at(-1).end) return null;
  const nextYear = new Date(start);
  nextYear.setUTCFullYear(nextYear.getUTCFullYear() + 1);
  const end = nextYear.getTime();
  const inYear = (time) => time > start && time < end;

  const paths = Object.fromEntries(SLOW.map((planet) => [planet, (
    stays(planet, start, end).map((stay) => ({ ...stay, house: count(moonSign, stay.sign) }))
  )]));

  /** Where each planet spends the year. The place with the most time comes first. */
  const themes = SLOW.map((planet) => {
    const places = [...new Set(paths[planet].map((stay) => stay.sign))].map((sign) => ({
      sign, house: count(moonSign, sign), time: total(paths[planet].filter((stay) => stay.sign === sign)),
    }));
    return {
      planet,
      places: places.sort((a, b) => b.time - a.time)
        .filter(({ time }, i) => i === 0 || time >= LONG_ENOUGH)
        .map(({ sign, house }) => ({ sign, house })),
    };
  });

  const moves = SLOW.flatMap((planet) => paths[planet].slice(1).map(({ sign, house, start: time }, i) => ({
    time,
    kind: 'sign',
    planet,
    sign,
    house,
    // Jupiter and Saturn sometimes go back for a few months. Rahu always moves this way.
    back: planet !== 'rahu' && (sign + 1) % 12 === paths[planet][i].sign,
  })));
  const periods = dashas.flatMap((dasha) => dasha.parts.map((part, i) => ({
    time: part.start, kind: i === 0 ? 'main' : 'sub', planet: part.ruler,
  }))).filter(({ time }) => inYear(time));

  const areas = Object.entries(AREAS).map(([area, houses]) => {
    const influence = (planet) => join(paths[planet].filter(({ house }) => (
      LOOKS_AT[planet].some((step) => houses.includes(((house + step - 2) % 12) + 1)))));
    const [support, patience] = [influence('jupiter'), influence('saturn')]
      .map((found) => (total(found) >= LONG_ENOUGH ? found : []));
    return {
      area,
      houses,
      jupiter: support.length > 0,
      saturn: patience.length > 0,
      best: support.toSorted((a, b) => length(b) - length(a))[0] ?? null,
    };
  });

  return { start, end, themes, points: [...moves, ...periods].sort((a, b) => a.time - b.time), areas };
}
