/** Turn birth details into a chart. */

import { MakeTime } from 'astronomy-engine';
import { vimshottari } from './dasha.js';
import { predict } from './predictions.js';
import {
  PLANETS, isRetrograde, lahiriAyanamsa, planetLongitude, risingLongitude,
} from './sky.js';
import { localToUtc } from './time.js';
import { yearAhead } from './year.js';

export const FIRST_YEAR = 1800;
export const LAST_YEAR = 2100;
/** Closer to the poles the rising sign can jump or be undefined, so charts are not reliable. */
export const MAX_LATITUDE = 66;

/** A problem with the birth details. `code` tells the window which message to show. */
export class BirthError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

/**
 * Name the parts of the zodiac that a position falls in.
 *
 * The zodiac has 12 signs of 30°, and 27 nakshatras of 13°20'. Each nakshatra has
 * 4 quarters (padas) of 3°20', which makes 108 quarters. The navamsa chart simply
 * gives those 108 quarters to the 12 signs in turn, so one number answers all three.
 */
export function locate(longitude) {
  const quarter = Math.floor((longitude * 108) / 360);
  return {
    longitude,
    sign: Math.floor(longitude / 30), // 0 is Aries, 11 is Pisces
    degrees: longitude % 30,
    nakshatra: Math.floor(quarter / 4), // 0 is Ashwini, 26 is Revati
    pada: (quarter % 4) + 1,
    navamsaSign: quarter % 12,
  };
}

/** Houses are whole signs, counted from the rising sign, which is house 1. */
export const houseOf = (sign, risingSign) => ((sign - risingSign + 12) % 12) + 1;

function checkInput({ date, time, latitude, longitude, timeZone }) {
  const day = Date.parse(`${date}T00:00Z`);
  const realDay = !Number.isNaN(day) && new Date(day).toISOString().startsWith(`${date}T`);
  if (!realDay || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new BirthError('bad-date');
  const year = Number(date.slice(0, 4));
  if (year < FIRST_YEAR || year > LAST_YEAR) throw new BirthError('year-range');
  const realPlace = Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180 && timeZone;
  if (!realPlace) throw new BirthError('no-place');
  if (Math.abs(latitude) > MAX_LATITUDE) throw new BirthError('near-pole');
}

/**
 * @param birth  { date: "1998-04-03", time: "22:15", latitude, longitude, timeZone }
 * @param now    where "The next 12 months" begins, in milliseconds
 */
export function createChart(birth, now = Date.now()) {
  checkInput(birth);
  const moment = localToUtc(birth.date, birth.time, birth.timeZone);
  if (!moment) throw new BirthError('skipped-time');

  const time = MakeTime(moment.utc);
  const rising = locate(risingLongitude(time, birth.latitude, birth.longitude));
  const planets = PLANETS.map((id) => {
    const position = locate(planetLongitude(id, time));
    return {
      id,
      ...position,
      house: houseOf(position.sign, rising.sign),
      retrograde: isRetrograde(id, time),
    };
  });
  const moon = planets.find((planet) => planet.id === 'moon');
  const dashas = vimshottari(moon.longitude, moment.utc);

  return {
    utc: moment.utc.getTime(),
    offsetMinutes: moment.offset / 60000,
    repeatedTime: moment.repeated,
    ayanamsa: lahiriAyanamsa(time),
    rising,
    planets,
    dashas,
    predictions: predict(rising, planets),
    year: yearAhead(moon.sign, dashas, now),
  };
}

/** What the window needs: a chart, or the code of a problem with the birth details. */
export function chartOrProblem(birth) {
  try {
    return { chart: createChart(birth) };
  } catch (error) {
    if (error instanceof BirthError) return { problem: error.code };
    throw error;
  }
}
