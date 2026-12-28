/**
 * The phone version of the three functions that preload.cjs offers on a computer.
 * A phone has no main process, so the page does the work itself.
 */

import { chartOrProblem } from '../core/chart.js';
import { createPlaceSearch } from '../core/places.js';

const placeSearch = fetch('../../data/places.json')
  .then((file) => file.json())
  .then(createPlaceSearch);

// Android's own way to enlarge text would also enlarge the words in the charts and in the PDF,
// where they have to fit. So the app turns it off, and the page enlarges the rest itself.
const textSize = window.android?.textSize() ?? 1; // see MainActivity.java
document.documentElement.style.setProperty('--text-size', textSize);

export const api = {
  searchPlaces: async (text) => (await placeSearch)(text),
  createChart: async (birth) => chartOrProblem(birth),
  /** Android's print screen can save as PDF. It does not tell the page how that went. */
  savePdf: async (name) => {
    if (window.android) return { failed: !window.android.print(name) };
    window.print(); // in a normal browser, for trying the phone version on a computer
    return {};
  },
};
