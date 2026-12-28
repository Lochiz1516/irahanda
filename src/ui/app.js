/** The window: reads the form, asks the main process for a chart, and shows it. */

import { drawChart } from './chart-drawing.js';
import {
  birthDetails, bothCharts, el, highlights, isNow, planetTable, shortDate,
} from './parts.js';
import { createPlacePicker } from './place-picker.js';
import { predictionList } from './predictions.js';
import { createReport } from './report.js';
import { angle, languages } from './text.js';

const $ = (id) => document.getElementById(id);
const form = $('birth');
const result = $('result');

let language = localStorage.getItem('language') === 'si' ? 'si' : 'en';
let text = languages[language];
let shown = null; // the birth details and chart on screen, so they can be redrawn
let problem = null;

// ---------------------------------------------------------------- the result

async function savePdf(birth, chart) {
  const name = birth.name || text.untitled;
  const report = $('report');
  report.replaceChildren(...createReport({ birth, chart }, text));
  // Wait for letters that are not used on screen yet, and for the logo.
  await document.fonts.load('16px Yaldevi', report.textContent);
  await report.querySelector('.logo').decode();
  document.title = birth.name ? `${name} – ${text.untitled}` : name; // PDF readers show this
  const answer = await window.api.savePdf(name);
  document.title = 'Irahanda';
  report.replaceChildren();
  return answer;
}

function summary({ birth, chart }) {
  const { date, time, place } = birthDetails({ birth, chart }, text);
  const heading = el('h2', '', birth.name || text.untitled);
  heading.tabIndex = -1;

  const save = el('button', 'save', text.savePdf);
  save.type = 'button';
  const status = el('p', 'status');
  status.role = 'status';
  save.addEventListener('click', async () => {
    status.textContent = '';
    const answer = await savePdf(birth, chart);
    if (answer.failed) status.textContent = text.saveFailed;
    if (answer.fileName) status.textContent = `${text.saved}: ${answer.fileName}`;
  });

  return el('header', 'summary',
    el('div', 'title',
      el('div', '', heading, el('p', 'when', `${date}, ${time}`, el('br'), place)),
      el('div', 'actions', save, status)),
    ...(chart.repeatedTime ? [el('p', 'notice', text.repeatedTime)] : []),
    el('dl', 'facts', ...highlights(chart, text).map(({ label, value, detail }) => (
      el('div', '', el('dt', '', label), el('dd', '', value, el('small', '', detail)))
    ))));
}

function predictions(chart) {
  const { title, note } = text.predictions;
  return el('section', 'predictions',
    el('h3', '', title),
    el('p', 'note', note),
    el('div', 'prediction-list', ...predictionList(chart, text, 'h4')));
}

function periodRow(tag, period) {
  const name = el('span', 'ruler', text.planets[period.ruler][0]);
  if (isNow(period)) name.append(' ', el('small', 'now', text.now));
  return el(tag, 'period', name,
    el('span', '', shortDate(period.start, text)), el('span', '', shortDate(period.end, text)));
}

function dashaList({ dashas }) {
  return el('section', 'dashas',
    el('h3', '', text.dashaPeriods),
    el('p', 'period heading', el('span', '', text.planet), el('span', '', text.from), el('span', '', text.to)),
    ...dashas.map((dasha) => {
      const details = el('details', '',
        periodRow('summary', dasha),
        el('ol', '', ...dasha.parts.map((part) => periodRow('li', part))));
      details.open = isNow(dasha);
      return details;
    }));
}

function showResult() {
  if (!shown) {
    const empty = Array.from({ length: 12 }, () => []);
    result.className = 'empty';
    result.replaceChildren(drawChart(empty, [], ''), el('p', '', text.welcome));
    return;
  }
  const { chart } = shown;
  result.className = '';
  result.replaceChildren(
    summary(shown),
    el('div', 'charts', ...bothCharts(chart, text)),
    predictions(chart),
    el('div', 'tables',
      el('section', 'planets', el('h3', '', text.planetPositions), planetTable(chart, text)),
      dashaList(chart)),
    el('p', 'settings', text.settings(angle(chart.ayanamsa))),
  );
}

// ------------------------------------------------------- the form and language

function showProblem(code) {
  problem = code;
  $('problem').textContent = code ? text.problems[code] : '';
}

const picker = createPlacePicker($('place'), $('place-list'), {
  search: (words) => window.api.searchPlaces(words),
  emptyMessage: () => text.noPlaces,
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const { place } = picker;
  const birth = { name: $('name').value.trim(), date: $('date').value, time: $('time').value, place };
  const answer = await window.api.createChart({
    date: birth.date,
    time: birth.time,
    latitude: place?.latitude,
    longitude: place?.longitude,
    timeZone: place?.timeZone,
  });
  showProblem(answer.problem);
  if (answer.problem) return;
  shown = { birth, chart: answer.chart };
  showResult();
  result.querySelector('h2').focus(); // so that screen readers continue from the result
});

function useLanguage(code) {
  language = code;
  text = languages[code];
  localStorage.setItem('language', code);
  document.documentElement.lang = code;
  for (const node of document.querySelectorAll('[data-text]')) {
    node.textContent = text[node.dataset.text];
  }
  for (const button of document.querySelectorAll('[data-language]')) {
    button.setAttribute('aria-pressed', String(button.dataset.language === code));
  }
  showProblem(problem);
  showResult();
}

for (const button of document.querySelectorAll('[data-language]')) {
  button.addEventListener('click', () => useLanguage(button.dataset.language));
}
useLanguage(language);
