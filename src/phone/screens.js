/**
 * On a phone, the form and the chart are two screens, and the chart has four tabs.
 *
 * The browser history remembers which screen is open. So the Back button of the phone
 * returns to the form, and Android can bring everything back after it stopped the app.
 */

import { el } from '../ui/parts.js';

const root = document.documentElement;
const result = document.getElementById('result');

const ICONS = {
  back: 'M15 5l-7 7 7 7',
  save: 'M12 4v11M7 10.5l5 5 5-5M5 20h14',
  tabs: [
    'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18M3 3l6 6M21 3l-6 6M3 21l6-6M21 21l-6-6', // a chart
    'M12 2.5c1 6 3.5 8.5 9.5 9.5-6 1-8.5 3.5-9.5 9.5-1-6-3.5-8.5-9.5-9.5 6-1 8.5-3.5 9.5-9.5z', // a star
    'M12 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM6.8 14c-3 2.3-4.7 4.2-4.2 5 .8 1.2 6-1 11.3-4.5s8.9-7.3 8.1-8.5c-.5-.8-3-.1-6 1.3', // a planet
    'M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9', // an hourglass
  ],
};

function icon(shape) {
  const drawing = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  drawing.setAttribute('viewBox', '0 0 24 24');
  drawing.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', shape);
  drawing.append(path);
  return drawing;
}

/** Show the screen and the tab that belong to a history entry. Without a tab, it is the form. */
function show(entry) {
  const tab = entry?.tab;
  root.dataset.screen = tab === undefined ? 'form' : 'chart';
  if (tab !== undefined) result.dataset.tab = tab;
  for (const [i, button] of [...result.querySelectorAll('.tabs button')].entries()) {
    button.setAttribute('aria-current', i === tab ? 'page' : 'false');
  }
  scrollTo(0, 0);
}

function openTab(tab) {
  history.replaceState({ ...history.state, tab }, '');
  show(history.state);
}

/** Go from the form to a new chart. */
export function openChart(birth) {
  history.replaceState({ birth }, ''); // for the form, when someone comes back to it
  history.pushState({ birth, tab: 0 }, '');
  show(history.state);
}

/** Add what only a phone needs to a chart that was just drawn. */
export function addPhoneButtons(text) {
  const back = el('button', 'back', icon(ICONS.back));
  back.type = 'button';
  back.setAttribute('aria-label', text.change);
  back.addEventListener('click', () => history.back());
  result.querySelector('.title').prepend(back);

  const save = result.querySelector('.save');
  save.replaceChildren(icon(ICONS.save), 'PDF');
  save.setAttribute('aria-label', text.savePdf);

  result.append(el('nav', 'tabs', ...text.tabs.map((label, i) => {
    const button = el('button', '', icon(ICONS.tabs[i]), el('span', '', label));
    button.type = 'button';
    button.addEventListener('click', () => openTab(i));
    return button;
  })));
  show(history.state);
}

addEventListener('popstate', (event) => show(event.state));
show(history.state);
