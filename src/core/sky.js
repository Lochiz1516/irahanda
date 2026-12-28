/**
 * Where the planets are, measured the way Vedic astrology measures them.
 *
 * Astronomers measure positions from the spring equinox. The equinox drifts
 * slowly against the stars, by about 1 degree every 72 years. Vedic astrology
 * measures from the stars instead, so the drift has to be subtracted. The size
 * of the drift is called the ayanamsa.
 *
 * All angles in this file are in degrees.
 */

import {
  Ecliptic, EclipticGeoMoon, GeoVector, MakeTime, SiderealTime, SunPosition, e_tilt,
} from 'astronomy-engine';

/** The nine "grahas", in their traditional order. */
export const PLANETS = [
  'sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu',
];

const BODY_NAMES = {
  mars: 'Mars', mercury: 'Mercury', jupiter: 'Jupiter', venus: 'Venus', saturn: 'Saturn',
};

const radians = (degrees) => (degrees * Math.PI) / 180;

/** Bring any angle into the range 0 to 360. */
export const wrap = (angle) => ((angle % 360) + 360) % 360;

/** Centuries since noon on 1 January 2000, the starting point of most formulas here. */
const centuries = (time) => time.tt / 36525;

/** How far the equinox drifts in `t` centuries (IAU 2006 precession formula). */
const drift = (t) => (5028.796195 * t + 1.1054348 * t * t) / 3600;

/**
 * The Lahiri ayanamsa, the official standard in India.
 *
 * India's Calendar Reform Committee set it to 23°15'00.658" on 21 March 1956.
 * That value included a small wobble of the Earth's axis (nutation) of 16.77",
 * which is taken out here because the wobble is handled separately below.
 */
const LAHIRI_1956 = 23.250182778 - 0.004658035;
const YEAR_1956 = (2435553.5 - 2451545) / 36525;

export function lahiriAyanamsa(time) {
  return LAHIRI_1956 + drift(centuries(time)) - drift(YEAR_1956);
}

/** The wobble of the Earth's axis at this moment. */
const nutation = (time) => e_tilt(time).dpsi / 3600;

/**
 * Rahu and Ketu are the two points where the Moon's path crosses the Sun's.
 * This is the "mean node", which ignores small wobbles.
 * Formula 47.7 in Jean Meeus, Astronomical Algorithms, 2nd edition.
 */
function meanNode(time) {
  const t = centuries(time);
  return 125.0445479 - 1934.1362891 * t + 0.0020754 * t ** 2 + t ** 3 / 467441 - t ** 4 / 60616000;
}

/** Position measured from the equinox, as astronomers do. */
export function longitudeFromEquinox(planet, time) {
  if (planet === 'sun') return SunPosition(time).elon;
  if (planet === 'moon') return EclipticGeoMoon(time).lon;
  return Ecliptic(GeoVector(BODY_NAMES[planet], time, true)).elon;
}

/** Position measured from the stars: 0 is the start of Mesha (Aries). */
export function planetLongitude(planet, time) {
  const ayanamsa = lahiriAyanamsa(time);
  if (planet === 'rahu') return wrap(meanNode(time) - ayanamsa);
  if (planet === 'ketu') return wrap(meanNode(time) + 180 - ayanamsa);
  return wrap(longitudeFromEquinox(planet, time) - nutation(time) - ayanamsa);
}

/** The sign a planet is in at a time in milliseconds: 0 is Aries, 11 is Pisces. */
export const signAt = (planet, milliseconds) => (
  Math.floor(planetLongitude(planet, MakeTime(new Date(milliseconds))) / 30)
);

/** True if the planet appears to move backwards against the stars. */
export function isRetrograde(planet, time) {
  // The Sun and Moon never do. Rahu and Ketu always do, so it is not worth saying.
  if (!(planet in BODY_NAMES)) return false;
  const before = planetLongitude(planet, time.AddDays(-0.5));
  const after = planetLongitude(planet, time.AddDays(0.5));
  return wrap(after - before) > 180;
}

/** The point of the zodiac rising on the eastern horizon: the lagna, or ascendant. */
export function risingLongitude(time, latitude, longitude) {
  const sky = radians(SiderealTime(time) * 15 + longitude); // how far the sky has turned here
  const tilt = radians(e_tilt(time).tobl);
  const rising = Math.atan2(
    Math.cos(sky),
    -Math.sin(sky) * Math.cos(tilt) - Math.tan(radians(latitude)) * Math.sin(tilt),
  );
  return wrap((rising * 180) / Math.PI - nutation(time) - lahiriAyanamsa(time));
}
