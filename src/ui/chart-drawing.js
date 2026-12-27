/**
 * Draw a chart in the Sri Lankan style.
 *
 * The square is divided into a 3 × 3 grid and the corners are cut in half, which
 * gives 12 houses around a centre. The rising sign is always house 1, at the top,
 * and the houses run anticlockwise. The centre names the rising sign.
 */

const SVG = 'http://www.w3.org/2000/svg';

export function svg(tag, attributes = {}, ...children) {
  const node = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

/**
 * The 12 houses on a 300 × 300 square, starting with house 1.
 *   square: a whole cell, with the middle of its free space
 *   wide:   half a corner, widest along the top or bottom edge of the chart
 *   tall:   half a corner, widest next to the middle row
 * For halves, `left` and `top` say which corner they belong to.
 * `number` is where the house number goes: in a ring around the centre.
 */
export const HOUSES = [
  { shape: 'square', middle: [150, 45], number: [150, 91] },
  { shape: 'wide', left: true, top: true, number: [94, 83] },
  { shape: 'tall', left: true, top: true, number: [83, 94] },
  { shape: 'square', middle: [45, 150], number: [92, 150] },
  { shape: 'tall', left: true, top: false, number: [83, 206] },
  { shape: 'wide', left: true, top: false, number: [94, 217] },
  { shape: 'square', middle: [150, 255], number: [150, 209] },
  { shape: 'wide', left: false, top: false, number: [206, 217] },
  { shape: 'tall', left: false, top: false, number: [217, 206] },
  { shape: 'square', middle: [255, 150], number: [208, 150] },
  { shape: 'tall', left: false, top: true, number: [217, 94] },
  { shape: 'wide', left: false, top: true, number: [206, 83] },
];

/** How to share labels between rows: 5 labels become a row of 3 and a row of 2. */
const ROWS = [
  [], [1], [2], [2, 1], [2, 2], [3, 2], [3, 2, 1], [4, 3], [4, 3, 1], [4, 3, 2],
];

/** Find a position for each of `count` labels, so that they stay inside the house. */
function labelPositions(house, count) {
  const rows = ROWS[count];
  const crowded = count > 6;
  const size = crowded ? 11.5 : count > 4 ? 15 : 16;
  const line = crowded ? 14 : 20; // from one row to the next

  const points = rows.flatMap((labels, i) => {
    let x;
    let y;
    if (house.shape === 'square') {
      x = house.middle[0];
      y = house.middle[1] + (i - (rows.length - 1) / 2) * line;
    } else {
      // Work in the top left corner, then mirror. `depth` is the distance from the
      // widest side. The first row is the longest, so it goes nearest to that side.
      const depth = (rows.length === 1 ? 32 : 16) + i * line;
      const wide = house.shape === 'wide';
      x = wide ? (depth + 105) / 2 : (95 - depth) / 2;
      y = wide ? depth : 100 - depth;
      if (!house.left) x = 300 - x;
      if (!house.top) y = 300 - y;
    }
    const step = crowded ? 18.5 : labels === 3 ? 24.5 : 27; // from one label to the next
    return Array.from({ length: labels }, (_, j) => [x + (j - (labels - 1) / 2) * step, y]);
  });
  return { size, points };
}

/**
 * @param {string[][]} houses  the labels in each of the 12 houses, starting with house 1
 * @param {string[]} centre    one or two lines of text for the middle
 * @param {string} description for screen readers, or empty if the drawing is only decoration
 */
export function drawChart(houses, centre, description) {
  const drawing = svg('svg', {
    viewBox: '-2 -2 304 304',
    class: 'chart',
    ...(description ? { role: 'img', 'aria-label': description } : { 'aria-hidden': 'true' }),
  });
  drawing.append(
    svg('rect', { class: 'lagna-house', x: 100, y: 0, width: 100, height: 100 }),
    svg('path', {
      class: 'lines',
      d: 'M0 0H300V300H0ZM100 0V300M200 0V300M0 100H300M0 200H300'
        + 'M0 0L100 100M300 0L200 100M0 300L100 200M300 300L200 200',
    }),
    // The rising sun on the horizon.
    svg('path', { class: 'sun', d: 'M138 137a12 12 0 0 1 24 0z' }),
    svg('path', { class: 'horizon', d: 'M126 137H174' }),
  );

  HOUSES.forEach((house, i) => {
    const [x, y] = house.number;
    drawing.append(svg('text', { class: 'house-number', x, y }, String(i + 1)));
    const { size, points } = labelPositions(house, houses[i].length);
    houses[i].forEach((label, j) => {
      const [labelX, labelY] = points[j];
      drawing.append(svg('text', {
        class: 'planet', x: labelX, y: labelY, 'font-size': size,
      }, label));
    });
  });

  centre.forEach((text, i) => {
    drawing.append(svg('text', {
      class: i === 0 ? 'centre-title' : 'centre-note', x: 150, y: 157 + i * 19,
    }, text));
  });
  return drawing;
}
