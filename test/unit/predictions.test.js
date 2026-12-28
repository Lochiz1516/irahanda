import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createChart } from '../../src/core/chart.js';
import { strengthOf } from '../../src/core/predictions.js';
import { readPredictions } from '../../src/ui/predictions.js';
import { languages } from '../../src/ui/text.js';

const colombo = { latitude: 6.9355, longitude: 79.8487, timeZone: 'Asia/Colombo' };
const { predictions, planets } = createChart({ date: '1998-04-03', time: '22:15', ...colombo });
const topic = (name) => predictions.find((item) => item.topic === name);

test('there are 15 predictions, always in the same order', () => {
  assert.deepEqual(predictions.map((item) => item.topic), [
    'character', 'mind', 'talents', 'education', 'career', 'money', 'marriage', 'children',
    'parents', 'siblings', 'friends', 'property', 'travel', 'challenges', 'period',
  ]);
});

test('a topic is read from its house, the ruler of that house, and the planets in it', () => {
  // Scorpio rises, so Leo is house 10. The Sun rules Leo and is in house 5. Rahu is in house 10.
  assert.deepEqual(topic('career'), {
    topic: 'career', house: 10, sign: 4, ruler: 'sun', rulerHouse: 5, planets: ['rahu'], helpers: [],
  });
  assert.equal(topic('marriage').ruler, 'venus');
  assert.equal(topic('marriage').rulerHouse, 4);
  assert.deepEqual(topic('education').planets, ['sun', 'mars', 'mercury', 'saturn']);
  assert.deepEqual(
    [topic('parents').mother.rulerHouse, topic('parents').father.rulerHouse], [5, 8],
  );
});

test('the ruler of a house is always one of the planets, in the house it really is in', () => {
  const house = Object.fromEntries(planets.map((planet) => [planet.id, planet.house]));
  for (const item of predictions.filter((each) => each.ruler)) {
    assert.equal(item.rulerHouse, house[item.ruler], item.topic);
  }
});

test('planets are strong or weak in the signs that tradition says', () => {
  const tradition = {
    sun: { strong: ['Aries', 'Leo'], weak: 'Libra' },
    moon: { strong: ['Taurus', 'Cancer'], weak: 'Scorpio' },
    mars: { strong: ['Aries', 'Scorpio', 'Capricorn'], weak: 'Cancer' },
    mercury: { strong: ['Gemini', 'Virgo'], weak: 'Pisces' },
    jupiter: { strong: ['Cancer', 'Sagittarius', 'Pisces'], weak: 'Capricorn' },
    venus: { strong: ['Taurus', 'Libra', 'Pisces'], weak: 'Virgo' },
    saturn: { strong: ['Libra', 'Capricorn', 'Aquarius'], weak: 'Aries' },
    rahu: { strong: [] },
    ketu: { strong: [] },
  };
  for (const [planet, { strong, weak }] of Object.entries(tradition)) {
    languages.en.signs.forEach((sign, number) => {
      const expected = (strong.includes(sign) && 'strong') || (sign === weak && 'weak') || null;
      assert.equal(strengthOf(planet, number), expected, `${planet} in ${sign}`);
    });
  }
});

test('a planet that stands for a topic is only mentioned when it is strong or weak', () => {
  // Mercury was in Pisces at this birth, where it is weak. Mars and Saturn were in Pisces too.
  assert.deepEqual(topic('education').helpers, [{ id: 'mercury', sign: 11, strength: 'weak' }]);
  assert.deepEqual(topic('siblings').helpers, []);
  assert.deepEqual(topic('challenges').helpers, []);
  // Jupiter was in Capricorn in February 2021. For children a weak planet is not mentioned.
  const later = createChart({ date: '2021-02-01', time: '12:00', ...colombo });
  assert.equal(strengthOf('jupiter', later.planets.find(({ id }) => id === 'jupiter').sign), 'weak');
  assert.deepEqual(later.predictions.find((item) => item.topic === 'children').helpers, []);
});

test('a period is about the house its planet is in and the houses it rules', () => {
  const { periods } = topic('period');
  assert.deepEqual(periods.venus, { house: 4, rules: [7, 12] });
  assert.deepEqual(periods.sun, { house: 5, rules: [10] });
  assert.deepEqual(periods.rahu, { house: 10, rules: [] }); // Rahu and Ketu rule nothing
});

/** Every text in the words of a language, with the path to it. Functions get example words. */
function allTexts(words, path = '') {
  if (typeof words === 'string') return [[path, words]];
  if (typeof words === 'function') return [[path, 'function']];
  return Object.entries(words).flatMap(([key, value]) => allTexts(value, `${path}/${key}`));
}

test('both languages have exactly the same texts, and none is empty', () => {
  const [en, si] = ['en', 'si'].map((code) => allTexts(languages[code].predictions));
  assert.deepEqual(si.map(([path]) => path), en.map(([path]) => path));
  for (const [path, words] of en) assert.ok(words.trim(), path);
  for (const [path, words] of si) assert.ok(words === 'function' || /[\u0D80-\u0DFF]/.test(words), path);
});

test('the texts never speak of death, illness or divorce', () => {
  const frightening = /\b(death|die[sd]?|dying|dead|fatal|disease|illness|sick|cancer|accident|divorce|widow|infertil|barren|curse)|මරණ|මියය|මිය යා|රෝග|ලෙඩ|අසනීප|අනතුර|දික්කසාද|වැන්දඹු|වඳ|ශාප/i;
  for (const { predictions: words } of Object.values(languages)) {
    for (const [path, sentence] of allTexts(words)) assert.doesNotMatch(sentence, frightening, path);
  }
});

test('every birth gets complete sentences, in both languages', () => {
  const day = 24 * 60 * 60 * 1000;
  for (let i = 0; i < 400; i += 1) {
    const [date, time] = new Date(Date.UTC(1930, 0, 1) + i * 86.37 * day).toISOString().split('T');
    const chart = createChart({ date, time: time.slice(0, 5), ...colombo, timeZone: 'Etc/UTC' });
    for (const [code, text] of Object.entries(languages)) {
      const read = readPredictions(chart, text);
      assert.equal(read.length, 15, `${date} ${code}`);
      for (const { title, reading, why } of read) {
        for (const part of [title, reading, why]) {
          assert.ok(part && !/undefined|null|NaN|\[object| {2}/.test(part), `${date} ${code}: ${part}`);
        }
        assert.match(reading, /\.$/);
      }
    }
  }
});

test('the period is left out when the full cycle of 120 years is over', () => {
  const read = readPredictions(createChart({ date: '1800-01-01', time: '12:00', ...colombo }), languages.en);
  assert.equal(read.length, 14);
  assert.equal(read.at(-1).title, 'Challenges');
});
