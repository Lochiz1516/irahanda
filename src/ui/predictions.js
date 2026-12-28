/**
 * Turns the facts from src/core/predictions.js into sentences, for the window and the PDF.
 *
 * The sentences are in predictions-en.js and predictions-si.js. This file only picks them.
 */

import { el, isNow, longDate } from './parts.js';

/** @returns the title, the reading, and why the chart says so, for each prediction */
export function readPredictions({ predictions, dashas }, text) {
  const words = text.predictions;
  const { why } = words;
  const name = (planet) => text.planets[planet][0];
  const theme = (house) => words.themes[house - 1];
  const until = (period) => longDate(period.end, text);

  /** Most topics: a text for the place of the ruler, and what other planets add to it. */
  const houseTopic = ({ topic, house, sign, ruler, rulerHouse, planets, helpers }) => ({
    reading: [
      words[topic][rulerHouse - 1],
      planets.length && (topic === 'children'
        ? words.childrenLearn(planets.map((id) => words.gifts[id]))
        : words.adds(planets.map((id) => [name(id), words.gifts[id]]))),
      ...helpers.map(({ id, strength }) => words.helper(name(id), strength, words.helpers[topic][id])),
    ],
    why: [
      why.house(house, text.signs[sign], planets.map(name)),
      why.ruler(name(ruler), rulerHouse),
      ...helpers.map((helper) => why.helper(name(helper.id), text.signs[helper.sign])),
    ],
  });

  const otherTopics = {
    character: ({ sign, ruler, rulerHouse }) => ({
      reading: [words.character[sign], words.energy(theme(rulerHouse))],
      why: [why.lagna(text.signs[sign]), why.ruler(name(ruler), rulerHouse)],
    }),
    mind: ({ sign }) => ({ reading: [words.mind[sign]], why: [why.moonSign(text.signs[sign])] }),
    talents: ({ nakshatra }) => ({
      reading: [words.talents[nakshatra]], why: [why.nakshatra(text.nakshatras[nakshatra])],
    }),
    parents: ({ mother, father }) => {
      const gifts = [mother, father].map((parent) => words.parents.gifts[parent.rulerHouse - 1]);
      return {
        reading: [gifts[0] === gifts[1] ? words.parents.both(gifts[0]) : words.parents.each(...gifts)],
        why: [why.parents(mother.rulerHouse, father.rulerHouse)],
      };
    },
    period: ({ periods }) => {
      const period = dashas.find(isNow);
      const part = period?.parts.find(isNow);
      if (!part) return null; // the full cycle of 120 years is over
      const { house, rules } = periods[period.ruler];
      return {
        reading: [
          words.period(name(period.ruler), words.periods[period.ruler]),
          part.ruler === period.ruler
            ? words.firstSubPeriod(until(part))
            : words.subPeriod(name(part.ruler), words.subPeriods[part.ruler], until(part)),
          words.mainThemes([...new Set([house, ...rules])].map(theme)),
        ],
        why: [why.period(name(period.ruler), until(period)), why.themes(name(period.ruler), house, rules)],
      };
    },
  };

  return predictions.flatMap((prediction) => {
    const parts = (otherTopics[prediction.topic] ?? houseTopic)(prediction);
    if (!parts) return [];
    const join = (sentences) => sentences.filter(Boolean).join(' ');
    return { title: words.topics[prediction.topic], reading: join(parts.reading), why: join(parts.why) };
  });
}

/** @param heading  the tag for the titles, one level below the heading of the section */
export const predictionList = (chart, text, heading) => (
  readPredictions(chart, text).map(({ title, reading, why }) => el('section', 'prediction',
    el(heading, '', title), el('p', '', reading), el('p', 'why', why)))
);
