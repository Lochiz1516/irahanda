/** The page: reads the form, asks for a chart, and shows it. */

import { drawChart } from './chart-drawing.js';
import {
  birthDetails, bothCharts, el, highlights, isNow, planetTable, shortDate,
} from './parts.js';
import { createPlacePicker } from './place-picker.js';
import { predictionList } from './predictions.js';
import { createReport } from './report.js';
import { angle, languages } from './text.js';

// On a computer, preload.cjs has already added these functions to the page.
const api = window.api ?? (await import('../phone/api.js')).api;

const $ = (id) => document.getElementById(id);
const form = $('birth');
const result = $('result');

const firstLanguage = navigator.language.startsWith('si') ? 'si' : 'en';
let language = localStorage.getItem('language') ?? firstLanguage;
let text = languages[language];
let shown = null; // the birth details and chart on screen, so they can be redrawn
let problem = null;

/** Show a part of the page, and let screen readers continue from its heading. */
function goTo(heading) {
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  heading.scrollIntoView();
}

function button(className, label, onClick) {
  const node = el('button', className, label);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

// ---------------------------------------------------------------- the result

async function savePdf(birth, chart) {
  const name = birth.name || text.untitled;
  const report = $('report');
  report.replaceChildren(...createReport({ birth, chart }, text));
  // Wait for letters that are not used on screen yet, and for the logo.
  await document.fonts.load('16px Yaldevi', report.textContent);
  await report.querySelector('.logo').decode();
  document.title = birth.name ? `${name} – ${text.untitled}` : name; // PDF readers show this
  const answer = await api.savePdf(name);
  document.title = 'Irahanda';
  return answer; // the report stays in the page, hidden, because Android prints it a little later
}

function summary({ birth, chart }) {
  const { date, time, place } = birthDetails({ birth, chart }, text);
  const status = el('p', 'status');
  status.role = 'status';
  const save = button('save', text.savePdf, async () => {
    status.textContent = '';
    const answer = await savePdf(birth, chart);
    if (answer.failed) status.textContent = text.saveFailed;
    if (answer.fileName) status.textContent = `${text.saved}: ${answer.fileName}`;
  });

  return el('header', 'summary',
    el('div', 'title',
      el('div', '', el('h2', '', birth.name || text.untitled), el('p', 'when', `${date}, ${time}`, el('br'), place)),
      el('div', 'actions', save, status)),
    ...(chart.repeatedTime ? [el('p', 'notice', text.repeatedTime)] : []),
    el('dl', 'facts', ...highlights(chart, text).map(({ label, value, detail }) => (
      el('div', '', el('dt', '', label), el('dd', '', value, el('small', '', detail)))
    ))));
}

/** Only shown on phones, where the result is several screens long. */
function sectionButtons() {
  const headings = ['figcaption', '.predictions h3', '.planets h3', '.dashas h3'];
  return el('nav', 'sections', ...text.sections.map((label, i) => (
    button('', label, () => goTo(result.querySelector(headings[i]))))));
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
    sectionButtons(),
    el('div', 'charts', ...bothCharts(chart, text)),
    predictions(chart),
    el('div', 'tables',
      el('section', 'planets', el('h3', '', text.planetPositions), planetTable(chart, text)),
      dashaList(chart)),
    el('p', 'settings', text.settings(angle(chart.ayanamsa))),
    button('change', text.change, () => goTo($('form-title'))), // only shown on phones
  );
}

// ------------------------------------------------------- the form and language

function showProblem(code) {
  problem = code;
  $('problem').textContent = code ? text.problems[code] : '';
}

const picker = createPlacePicker($('place'), $('place-list'), {
  search: (words) => api.searchPlaces(words),
  emptyMessage: () => text.noPlaces,
});

/** @returns true if there is a chart to show, false if there is a problem */
async function draw(birth) {
  const { place } = birth;
  const answer = await api.createChart({
    date: birth.date,
    time: birth.time,
    latitude: place?.latitude,
    longitude: place?.longitude,
    timeZone: place?.timeZone,
  });
  showProblem(answer.problem);
  if (answer.problem) return false;
  shown = { birth, chart: answer.chart };
  showResult();
  return true;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const birth = {
    name: $('name').value.trim(), date: $('date').value, time: $('time').value, place: picker.place,
  };
  if (!await draw(birth)) return;
  history.replaceState(birth, ''); // see the end of this file
  goTo(result.querySelector('h2'));
});

function useLanguage(code) {
  language = code;
  text = languages[code];
  localStorage.setItem('language', code);
  document.documentElement.lang = code;
  for (const node of document.querySelectorAll('[data-text]')) {
    node.textContent = text[node.dataset.text];
  }
  for (const choice of document.querySelectorAll('[data-language]')) {
    choice.setAttribute('aria-pressed', String(choice.dataset.language === code));
  }
  showProblem(problem);
  showResult();
}

for (const choice of document.querySelectorAll('[data-language]')) {
  choice.addEventListener('click', () => useLanguage(choice.dataset.language));
}
useLanguage(language);

// Android can start the page again at any time, to free memory or to change to dark mode.
// It brings back the page's history state, so the last birth details are kept there.
if (history.state) {
  for (const field of ['name', 'date', 'time']) $(field).value = history.state[field];
  picker.choose(history.state.place);
  await draw(history.state);
}
