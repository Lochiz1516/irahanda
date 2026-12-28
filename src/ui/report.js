/**
 * The PDF report: six A4 pages, in the language of the app.
 *
 * The report is part of the page but only visible when printing. See report.css.
 */

import {
  birthDetails, bothCharts, el, highlights, isNow, planetTable, shortDate, table,
} from './parts.js';
import { predictionList } from './predictions.js';
import { angle } from './text.js';
import { yearParts } from './year.js';

const YEAR = 365.25 * 24 * 60 * 60 * 1000;
const LINE_WIDTH = 174; // mm between the left and right margins, as in report.css

function logo() {
  const image = el('img', 'logo');
  image.src = 'images/logo.jpg';
  image.alt = 'Irahanda';
  return image;
}

function overview(shown, text) {
  const { name } = shown.birth;
  const { date, time, place } = birthDetails(shown, text);
  const pair = ([label, ...value]) => el('div', '', el('dt', '', label), el('dd', '', ...value));
  return [
    el('header', 'cover',
      el('h1', name.length > 28 ? 'long' : '', name || text.untitled),
      ...(name ? [el('p', 'kind', text.untitled)] : []),
      el('dl', '', ...[[text.date, date], [text.time, time], [text.place, place]].map(pair)),
      logo()),
    ...(shown.chart.repeatedTime ? [el('p', 'help', text.repeatedTime)] : []),
    el('dl', 'highlights', ...highlights(shown.chart, text).map(({ label, value, detail, help }) => (
      pair([label, value, el('small', '', detail), el('small', 'help', help)])))),
    el('div', 'both', ...bothCharts(shown.chart, text)),
    el('p', 'help', text.help.houses),
    el('ul', 'key', ...Object.values(text.planets).map(([full, short]) => (
      el('li', '', el('b', '', short), ' ', full)))),
    el('h2', '', text.dashaPeriods),
    el('p', 'help', text.help.dashas),
    ...timeline(shown.chart.dashas, text),
  ];
}

/** Width of a label in mm, to leave out labels that are wider than their part of the timeline. */
function labelWidth(words) {
  const ruler = document.createElement('canvas').getContext('2d');
  ruler.font = '600 9.5pt Yaldevi';
  return (ruler.measureText(words).width / 96) * 25.4;
}

/** The main periods as one line from birth to the end, with a mark for today. */
function timeline(dashas, text) {
  const { start } = dashas[0];
  const position = (time) => (time - start) / (dashas.at(-1).end - start);
  const line = el('ol', 'timeline', ...dashas.map((dasha) => {
    const width = (position(dasha.end) - position(dasha.start)) * LINE_WIDTH;
    const label = (words) => el('span', '', labelWidth(words) + 1.5 < width ? words : '');
    const part = el('li', isNow(dasha) ? 'current' : '',
      label(text.planets[dasha.ruler][0]),
      label(String(new Date(dasha.start).getUTCFullYear())));
    part.style.width = `${width}mm`;
    return part;
  }));
  line.ariaHidden = 'true'; // the table of dates says the same
  const today = position(Date.now());
  if (today < 0 || today >= 1) return [line];
  const mark = el('p', 'today', text.today);
  mark.ariaHidden = 'true';
  mark.style.marginLeft = `${today * LINE_WIDTH}mm`;
  return [line, mark];
}

/** The 15 predictions, on two pages. */
function predictionPages(chart, text) {
  const { title, note } = text.predictions;
  const list = predictionList(chart, text, 'h3');
  const heading = () => el('h2', '', title);
  return [
    [heading(), el('p', 'help', note), ...list.slice(0, 8)],
    [heading(), ...list.slice(8)],
  ];
}

const nowMark = (text) => el('small', 'now', text.now);

function planetsAndDates(chart, text, ages) {
  return [
    el('h2', '', text.planetPositions),
    planetTable(chart, text),
    ...(chart.planets.some((planet) => planet.retrograde) ? [el('p', 'help', text.help.retrograde)] : []),
    el('h2', '', text.dashaDates),
    table([text.planet, text.from, text.to, text.age], chart.dashas.map((dasha) => [
      text.planets[dasha.ruler][0], isNow(dasha) && nowMark(text),
      shortDate(dasha.start, text), shortDate(dasha.end, text), ages(dasha),
    ])),
    el('p', 'help', text.help.firstDasha),
    el('h2', '', text.calculation),
    el('p', 'help', text.settings(angle(chart.ayanamsa)), ' ', text.help.birthTime),
  ];
}

function subPeriods(chart, text, ages) {
  const line = (part) => el('li', isNow(part) ? 'current' : '',
    el('span', '', text.planets[part.ruler][0], ...(isNow(part) ? [' ', nowMark(text)] : [])),
    el('span', '', shortDate(part.start, text)));
  const card = (dasha) => el('section', isNow(dasha) ? 'current' : '',
    el('h3', '', text.planets[dasha.ruler][0]),
    el('p', 'help', `${text.age} ${ages(dasha)}`),
    el('ol', '', ...dasha.parts.map(line)));
  return [
    el('h2', '', text.subPeriods),
    el('p', 'help', text.help.subPeriods),
    el('div', 'cards', ...chart.dashas.map(card)),
  ];
}

/** @returns the pages of the report */
export function createReport(shown, text) {
  const { birth, chart } = shown;
  const age = (time) => Math.floor((time - chart.utc) / YEAR);
  const ages = (period) => `${age(period.start)}–${age(period.end)}`;
  const pages = [
    overview(shown, text), ...predictionPages(chart, text),
    ...(chart.year ? [yearParts(chart, text, 2)] : []),
    planetsAndDates(chart, text, ages), subPeriods(chart, text, ages),
  ];
  const now = new Date();
  const today = text.longDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
  return pages.map((content, i) => el('section', 'page', ...content, el('footer', '',
    el('span', '', birth.name || text.untitled),
    el('span', '', text.madeWith(today)),
    el('span', '', `${i + 1} / ${pages.length}`))));
}
