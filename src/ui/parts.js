/** Pieces of a chart that appear both in the window and in the PDF report. */

import { drawChart } from './chart-drawing.js';
import { angle, utcOffset } from './text.js';

/** Create an element. Text is always added as text, never as HTML. */
export function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

export const isNow = (period) => period.start <= Date.now() && Date.now() < period.end;

function dateParts(milliseconds) {
  const date = new Date(milliseconds);
  return [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()];
}
export const shortDate = (milliseconds, text) => text.shortDate(...dateParts(milliseconds));
export const longDate = (milliseconds, text) => text.longDate(...dateParts(milliseconds));

export function birthDetails({ birth, chart }, text) {
  const [year, month, day] = birth.date.split('-').map(Number);
  const [hour, minute] = birth.time.split(':');
  return {
    date: text.longDate(year, month, day),
    time: `${text.clock(Number(hour), minute)} (${utcOffset(chart.offsetMinutes)})`,
    place: `${birth.place.name}, ${birth.place.region}`,
  };
}

/** The most important facts. There is no current dasha once the full cycle is over. */
export function highlights(chart, text) {
  const moon = chart.planets.find((planet) => planet.id === 'moon');
  const facts = [
    [text.lagna, text.signs[chart.rising.sign], angle(chart.rising.degrees), text.help.lagna],
    [text.moonSign, text.signs[moon.sign], angle(moon.degrees), text.help.moonSign],
    [text.nakshatra, text.nakshatras[moon.nakshatra], `${text.pada} ${moon.pada}`, text.help.nakshatra],
  ];
  const period = chart.dashas.find(isNow);
  const part = period?.parts.find(isNow);
  if (part) {
    const rulers = `${text.planets[period.ruler][0]} – ${text.planets[part.ruler][0]}`;
    facts.push([text.currentDasha, rulers, text.until(shortDate(part.end, text)), text.help.currentDasha]);
  }
  return facts.map(([label, value, detail, help]) => ({ label, value, detail, help }));
}

/** Both charts are drawn the same way. Only the sign used for each planet differs. */
function chartFigure(title, help, chart, signOf, text) {
  const lagnaSign = signOf(chart.rising);
  const houses = Array.from({ length: 12 }, (_, i) => (
    chart.planets
      .filter((planet) => signOf(planet) === (lagnaSign + i) % 12)
      .map((planet) => text.planets[planet.id][1])
  ));
  const centre = [text.signs[lagnaSign], text.lagna];
  const description = `${title}. ${text.lagna}: ${text.signs[lagnaSign]}`;
  return el('figure', '',
    el('figcaption', '', title, el('small', 'help', help)),
    drawChart(houses, centre, description));
}

export const bothCharts = (chart, text) => [
  chartFigure(text.rashiChart, text.help.rashi, chart, (item) => item.sign, text),
  chartFigure(text.navamsaChart, text.help.navamsa, chart, (item) => item.navamsaSign, text),
];

/** A table whose first column names the row. A name can have a note after it. */
export function table(headings, rows) {
  const heading = (scope, ...content) => {
    const cell = el('th', '', ...content);
    cell.scope = scope;
    return cell;
  };
  return el('table', '',
    el('thead', '', el('tr', '', ...headings.map((words) => heading('col', words)))),
    el('tbody', '', ...rows.map(([name, note, ...cells]) => el('tr', '',
      heading('row', name, ...(note ? [' ', note] : [])),
      ...cells.map((cell) => el('td', '', String(cell)))))));
}

export function planetTable({ rising, planets }, text) {
  const headings = [text.planet, text.sign, text.position, text.nakshatra, text.pada, text.house];
  return table(headings, [{ ...rising, house: 1 }, ...planets].map((item) => [
    item.id ? text.planets[item.id][0] : text.lagna,
    item.retrograde && el('small', '', text.retrograde),
    text.signs[item.sign], angle(item.degrees), text.nakshatras[item.nakshatra], item.pada, item.house,
  ]));
}
