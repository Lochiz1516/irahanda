/**
 * Turns the facts from src/core/year.js into "The next 12 months", for the window and the PDF.
 *
 * The sentences are in predictions-en.js and predictions-si.js, under `year`.
 */

import { el, longDate, shortDate } from './parts.js';

/** Invisible characters keep the parts of a date together: 3 Jun 2027 or 2027-06-03. */
const dateOnOneLine = (time, text) => (
  shortDate(time, text).replaceAll(' ', '\u00a0').replaceAll('-', '\u2060-\u2060')
);

/** @returns the words of the three parts: themes, turning points, and work, money and family */
export function readYear({ year }, text) {
  const { year: words, themes, periods, subPeriods } = text.predictions;
  const name = (planet) => text.planets[planet][0];
  const theme = (house) => themes[house - 1];

  const readTheme = ({ planet, places: [first, ...others] }) => ({
    title: words.planets[planet],
    reading: [
      planet === 'rahu' ? words.rahu(theme(first.house)) : words[planet][first.house - 1],
      ...(others.length ? [words.also(others.map(({ house }) => theme(house)))] : []),
    ].join(' '),
    why: words.why.place(
      name(planet),
      [first, ...others].map(({ sign }) => text.signs[sign]),
      [first, ...others].map(({ house }) => house),
    ),
  });

  const readPoint = ({ kind, planet, sign, house, back }) => {
    if (kind === 'main') return { title: words.main(name(planet)), reading: periods[planet] };
    if (kind === 'sub') return { title: words.sub(name(planet)), reading: words.brings(subPeriods[planet]) };
    const title = back ? words.returns : words.enters;
    return { title: title(name(planet), text.signs[sign]), reading: words.turns[planet](theme(house)) };
  };

  /** When Jupiter supports an area. Nothing if it is all year or never. */
  const readBest = (best) => {
    const [from, to] = [best?.start, best?.end].map((time) => time && dateOnOneLine(time, text));
    const [early, late] = [best?.start === year.start, best?.end === year.end];
    if (!best || (early && late)) return [];
    if (early) return [words.best.until(to)];
    return [late ? words.best.from(from) : words.best.between(from, to)];
  };

  const readArea = ({ area, houses, jupiter, saturn, best }) => {
    const helped = jupiter ? 'support' : 'quiet';
    const state = saturn ? (jupiter && 'both') || 'patience' : helped;
    return {
      title: words.areaNames[area],
      reading: [words[area][state], ...readBest(best)].join(' '),
      why: words.why.area(houses, [jupiter && 'jupiter', saturn && 'saturn'].filter(Boolean).map(name)),
    };
  };

  return {
    themes: year.themes.map(readTheme),
    points: year.points.map((point) => ({ date: shortDate(point.time, text), ...readPoint(point) })),
    areas: year.areas.map(readArea),
  };
}

/**
 * @param level  the level of the main heading, for example 3 for h3
 * @returns the heading and everything below it, or nothing if the chart has no year ahead
 */
export function yearParts(chart, text, level) {
  if (!chart.year) return [];
  const { year: words } = text.predictions;
  const { themes, points, areas } = readYear(chart, text);
  const heading = (step, title) => el(`h${level + step}`, '', title);
  const reading = (item) => el('section', '',
    heading(2, item.title), el('p', '', item.reading), el('p', 'why', item.why));
  const point = (item) => el('li', '',
    el('span', 'day', item.date), el('div', '', el('strong', '', item.title), el('p', '', item.reading)));
  const { start, end } = chart.year;
  return [
    heading(0, words.title),
    el('p', 'note help', words.note(longDate(start, text), longDate(end, text))),
    heading(1, words.themes), el('div', 'readings', ...themes.map(reading)),
    heading(1, words.points),
    points.length ? el('ol', 'points', ...points.map(point)) : el('p', '', words.noPoints),
    heading(1, words.areas), el('div', 'readings', ...areas.map(reading)),
  ];
}
