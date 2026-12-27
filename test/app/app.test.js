/**
 * Tests that open the real app and use it like a person would.
 *
 * They normally run the source code. To test a finished build instead, set
 * IRAHANDA_APP to its program file.
 */

import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, beforeEach, test } from 'node:test';
import { _electron } from 'playwright-core';

const project = path.resolve(import.meta.dirname, '../..');
const program = process.env.IRAHANDA_APP && path.resolve(process.env.IRAHANDA_APP);

let folder;
let app;
let page;

before(async () => {
  folder = await mkdtemp(path.join(os.tmpdir(), 'irahanda-test-')); // keeps the tests' settings apart
  app = await _electron.launch({
    ...(program && { executablePath: program }),
    args: [...(program ? [] : [project]), `--user-data-dir=${folder}`],
  });
  page = await app.firstWindow();
});

after(async () => {
  await app?.close();
  await rm(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
});

beforeEach(async () => {
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('#result svg');
});

const words = (selector) => page.locator(selector).innerText();

async function typePlace(name) {
  await page.locator('#place').pressSequentially(name);
  await page.waitForSelector('#place-list li');
}

async function drawSample() {
  await page.fill('#date', '1998-04-03');
  await page.fill('#time', '22:15');
  await typePlace('Colombo');
  await page.keyboard.press('Enter');
  await page.click('.primary');
  await page.waitForSelector('.charts');
}

test('draws a chart, using the clock time Sri Lanka had in 1998', async () => {
  await drawSample();
  assert.match(await words('.when'), /3 April 1998, 10:15 pm \(UTC\+6:00\)\s+Colombo/);
  assert.match(await words('.facts'), /Lagna\s+Scorpio[\s\S]+Moon sign\s+Gemini[\s\S]+Ardra\s+Pada 4/);
  assert.equal(await page.locator('.charts svg').count(), 2);
  assert.equal(await page.locator('tbody tr').count(), 10); // the lagna and nine planets
  assert.equal(await page.locator('details').count(), 9);
  assert.ok(await page.locator('.brand img').evaluate((image) => image.naturalWidth > 0)); // the logo
});

test('works in Sinhala and remembers the choice', async () => {
  await drawSample();
  await page.click('[data-language=si]');
  assert.equal(await words('h1'), 'උපන් විස්තර');
  assert.match(await words('.facts'), /වෘශ්චික/);
  await page.reload();
  assert.equal(await words('h1'), 'උපන් විස්තර');
});

test('says what is missing', async () => {
  await page.click('.primary');
  await page.waitForFunction(() => document.querySelector('#problem').textContent.includes('date'));
  await page.fill('#date', '1998-04-03');
  await page.fill('#time', '22:15');
  await page.click('.primary');
  await page.waitForFunction(() => document.querySelector('#problem').textContent.includes('place'));
  assert.equal(await page.locator('.charts').count(), 0);
});

test('a place can be chosen with the mouse', async () => {
  await typePlace('Galle');
  const last = page.locator('#place-list li').last();
  const name = await last.locator('strong').innerText();
  await last.click();
  assert.ok((await page.inputValue('#place')).startsWith(name.split('  ')[0]));
  assert.equal(await page.locator('#place-list').isVisible(), false);
});

test('a place can be chosen with the keyboard, in either language', async () => {
  await typePlace('London');
  await page.keyboard.press('ArrowDown');
  const second = await words('#place-list [aria-selected=true] strong');
  await page.keyboard.press('Tab');
  assert.ok((await page.inputValue('#place')).startsWith(second));
  assert.equal(await page.locator('#place-list').isVisible(), false);

  await page.fill('#place', '');
  await typePlace('මහනුවර');
  await page.keyboard.press('Enter');
  assert.match(await page.inputValue('#place'), /^Kandy, /);
});

test('saves a three-page report, in the language of the app', async () => {
  await drawSample();
  for (const language of ['en', 'si']) {
    const file = path.join(folder, `report-${language}.pdf`);
    // Answer the "save" dialog without showing it.
    await app.evaluate(({ dialog }, filePath) => {
      dialog.showSaveDialog = async () => ({ canceled: false, filePath });
    }, file);
    await page.click(`[data-language=${language}]`);
    await page.click('.save');
    await page.waitForFunction((name) => (
      document.querySelector('.status').textContent.includes(name)
    ), path.basename(file));
    const pdf = (await readFile(file)).toString('latin1');
    assert.ok(pdf.startsWith('%PDF'));
    assert.equal(pdf.match(/\/Type\s*\/Page\b/g).length, 3);
    assert.ok(pdf.includes(`/Lang (${language})`));
    assert.ok(pdf.includes('/DCTDecode')); // the logo, the only photo-like picture
  }
});

test('the report fits its pages, whatever is in it', async () => {
  await page.emulateMedia({ media: 'print' });
  const problems = await page.evaluate(async () => {
    const { createReport } = await import('./report.js');
    const { languages } = await import('./text.js');
    const place = {
      name: 'Karachi University Employees Co-operative Housing Society',
      region: 'Sindh, Pakistan',
      latitude: 24.93,
      longitude: 67.12,
      timeZone: 'Asia/Karachi',
    };
    const names = ['', 'Wijesundara Mudiyanselage Ranasinghe Bandara Wickramasinghe Karunaratne Perera',
      'විජේසුන්දර මුදියන්සේලාගේ රණසිංහ බණ්ඩාර වික්‍රමසිංහ කරුණාරත්න පෙරේරා', 'W'.repeat(80)];
    // The first birth has the longest possible list of periods. The second has no current one.
    const births = [['2020-02-17', '06:00'], ['1800-01-01', '12:00']];

    const found = [];
    const report = document.querySelector('#report');
    for (const [code, text] of Object.entries(languages)) {
      for (const [date, time] of births) {
        for (const name of names) {
          const { chart } = await window.api.createChart({ date, time, ...place });
          chart.repeatedTime = true; // adds one more line
          report.replaceChildren(...createReport({ birth: { name, date, time, place }, chart }, text));
          await document.fonts.load('16px Yaldevi', report.textContent);
          report.querySelectorAll('.page, .timeline span, .cards li').forEach((part) => {
            if (part.scrollHeight > part.clientHeight || part.scrollWidth > part.clientWidth) {
              const size = `${part.scrollWidth - part.clientWidth} × ${part.scrollHeight - part.clientHeight} px`;
              found.push(`${code} ${date} "${name.slice(0, 12)}" ${part.className || part.textContent}: ${size}`);
            }
          });
        }
      }
    }
    report.replaceChildren();
    return found;
  });
  await page.emulateMedia({ media: null });
  assert.deepEqual(problems, []);
});

test('the page has no access to the computer and cannot leave the app', async () => {
  assert.deepEqual(await page.evaluate(() => [typeof require, typeof process]), ['undefined', 'undefined']);
  assert.equal(await page.evaluate(() => window.open('https://example.com')), null);
  await page.evaluate(() => { window.location.href = 'https://example.com'; });
  await page.waitForTimeout(300);
  assert.match(page.url(), /^file:.*index\.html$/);
});

test('planet names stay inside their house, however many there are', async () => {
  const problems = await page.evaluate(async () => {
    const { HOUSES, drawChart } = await import('./chart-drawing.js');
    const { languages } = await import('./text.js');
    await document.fonts.ready;

    /** Is a point inside a house? Corners are checked in the top left, like the drawing code. */
    const inside = (house, x, y) => {
      if (house.shape === 'square') {
        const cell = (n) => Math.floor(n / 100);
        return cell(x) === cell(house.middle[0]) && cell(y) === cell(house.middle[1]);
      }
      const across = house.left ? x : 300 - x;
      const down = house.top ? y : 300 - y;
      if (across < 0 || down < 0 || across > 100 || down > 100) return false;
      return house.shape === 'wide' ? across > down : down > across;
    };

    const found = [];
    for (const [code, { planets }] of Object.entries(languages)) {
      const names = Object.values(planets).map((name) => name[1]);
      for (let count = 1; count <= 9; count += 1) {
        const chart = drawChart(Array(12).fill(names.slice(0, count)), [], '');
        document.querySelector('#result').replaceChildren(chart);
        chart.querySelectorAll('.planet').forEach((label, i) => {
          const { x, width } = label.getBBox();
          const middle = Number(label.getAttribute('y'));
          const half = Number(label.getAttribute('font-size')) * (code === 'si' ? 0.46 : 0.36);
          const house = HOUSES[Math.floor(i / count)];
          const corners = [x, x + width].flatMap((h) => [[h, middle - half], [h, middle + half]]);
          if (!corners.every(([h, v]) => inside(house, h, v))) {
            found.push(`${label.textContent} (${code}, ${count} planets)`);
          }
        });
      }
    }
    return found;
  });
  assert.deepEqual(problems, []);
});
