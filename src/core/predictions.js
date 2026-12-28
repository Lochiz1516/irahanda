/**
 * The facts behind the 15 predictions.
 *
 * Traditional astrology gives each part of life to a house of the chart. A house is
 * ruled by the planet that rules its sign, and the place of that planet says how this
 * part of life goes. The rules follow the Brihat Parashara Hora Shastra.
 *
 * This file knows no words. They are in src/ui/predictions-en.js and predictions-si.js.
 */

/** The planet that rules each sign, from Aries to Pisces. */
const SIGN_RULERS = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury',
  'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];

/** The sign that makes each planet strongest. The opposite sign makes it weakest. */
const BEST_SIGN = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6 };

/** The house that stands for each topic, and the planets that stand for it as well. */
const HOUSE_TOPICS = {
  education: { house: 5, helpers: ['mercury'] },
  career: { house: 10, helpers: [] },
  money: { house: 2, helpers: [] },
  marriage: { house: 7, helpers: ['venus'] },
  children: { house: 5, helpers: ['jupiter'] },
  siblings: { house: 3, helpers: ['mars'] },
  friends: { house: 11, helpers: [] },
  property: { house: 4, helpers: ['mars', 'venus'] },
  travel: { house: 12, helpers: [] },
  challenges: { house: 6, helpers: ['saturn'] },
};

/** A planet is strong in its own sign and in its best sign, and weak opposite its best sign. */
export function strengthOf(planet, sign) {
  if (!(planet in BEST_SIGN)) return null; // Rahu and Ketu have no signs of their own
  if (SIGN_RULERS[sign] === planet || BEST_SIGN[planet] === sign) return 'strong';
  return (BEST_SIGN[planet] + 6) % 12 === sign ? 'weak' : null;
}

/**
 * @param rising   the lagna, from locate() in chart.js
 * @param planets  the nine planets of the chart
 * @returns one entry for each topic, in the order in which they are shown
 */
export function predict(rising, planets) {
  const find = (id) => planets.find((planet) => planet.id === id);
  const signOf = (house) => (rising.sign + house - 1) % 12;

  const houseFacts = (house) => {
    const ruler = find(SIGN_RULERS[signOf(house)]);
    return { house, sign: signOf(house), ruler: ruler.id, rulerHouse: ruler.house };
  };

  const houseTopic = (topic) => {
    const { house, helpers } = HOUSE_TOPICS[topic];
    return {
      topic,
      ...houseFacts(house),
      planets: planets.filter((planet) => planet.house === house).map((planet) => planet.id),
      helpers: helpers
        .map((id) => ({ id, sign: find(id).sign, strength: strengthOf(id, find(id).sign) }))
        // A weak sign is not mentioned for children, because it could be read as bad news.
        .filter(({ strength }) => strength && !(topic === 'children' && strength === 'weak')),
    };
  };

  /** What a planet's period is about: the house it is in and the houses it rules. */
  const periodFacts = ({ id, house }) => ({
    house,
    rules: Array.from({ length: 12 }, (_, i) => i + 1).filter((h) => SIGN_RULERS[signOf(h)] === id),
  });

  const moon = find('moon');
  return [
    { topic: 'character', ...houseFacts(1) },
    { topic: 'mind', sign: moon.sign },
    { topic: 'talents', nakshatra: moon.nakshatra },
    ...['education', 'career', 'money', 'marriage', 'children'].map(houseTopic),
    { topic: 'parents', mother: houseFacts(4), father: houseFacts(9) },
    ...['siblings', 'friends', 'property', 'travel', 'challenges'].map(houseTopic),
    // The current period depends on today's date, so the window looks it up in the dashas.
    { topic: 'period', periods: Object.fromEntries(planets.map((p) => [p.id, periodFacts(p)])) },
  ];
}
