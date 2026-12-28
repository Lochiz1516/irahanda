/**
 * Tests of the phone version, on this computer, in a window the size of a phone.
 * They use the files that go into the Android app, but not Android itself.
 */

import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, beforeEach, test } from 'node:test';
import { _electron } from 'playwright-core';
import '../../scripts/copy-to-android.js';
import { drawSample, startAgain } from './steps.js';

let folder;
let app;
let page;
let screen;

const useScreen = async (width, height) => {
  await screen.send('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 2, mobile: true,
  });
  await screen.send('Emulation.setTouchEmulationEnabled', { enabled: true });
};

before(async () => {
  folder = await mkdtemp(path.join(os.tmpdir(), 'irahanda-phone-'));
  app = await _electron.launch({
    args: [path.join(import.meta.dirname, 'phone-window.cjs'), `--user-data-dir=${folder}`],
  });
  page = await app.firstWindow();
  screen = await app.context().newCDPSession(page);
  // Stands in for the functions that MainActivity.java adds on a phone.
  await page.addInitScript(() => {
    window.android = {
      textSize: () => Number(localStorage.getItem('test-text-size') ?? 1),
      print: (name) => {
        window.printed = name;
        return true;
      },
    };
  });
});

after(async () => {
  await app?.close();
  await rm(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
});

beforeEach(async () => {
  await useScreen(360, 740);
  await startAgain(page);
});

/** How far the top of an element is from the top of the screen. */
const top = (selector) => page.locator(selector).first().evaluate((node) => (
  Math.round(node.getBoundingClientRect().top)));

test('draws the same chart as on a computer, and moves to it', async () => {
  await drawSample(page);
  assert.match(await page.innerText('.when'), /3 April 1998, 10:15 pm \(UTC\+6:00\)\s+Colombo/);
  assert.match(await page.innerText('.facts'), /Scorpio[\s\S]+Gemini[\s\S]+Ardra\s+Pada 4/);
  assert.equal(await page.locator('.prediction').count(), 15);
  assert.equal(await top('#result h2'), 24);
  const facts = await page.locator('.facts div').evaluateAll((all) => all.map((one) => one.offsetTop));
  assert.equal(new Set(facts).size, 2); // four facts in two rows
});

test('the buttons at the top move to each part, and the last button back to the form', async () => {
  await drawSample(page);
  const headings = ['figcaption', '.predictions h3', '.planets h3', '.dashas h3'];
  for (const [i, heading] of headings.entries()) {
    await page.locator('.sections button').nth(i).click();
    assert.equal(await top(heading), 66, heading); // just below the buttons, which stay visible
    assert.equal(await top('.sections'), 0);
  }
  await page.click('.change');
  assert.ok(await page.locator('#date').isVisible());
  assert.ok(await top('h1') >= 0);
  assert.equal(await page.inputValue('#date'), '1998-04-03');
});

test('nothing is wider than the screen or too small to tap', async () => {
  await drawSample(page);
  const problems = [];
  for (const language of ['en', 'si']) {
    await page.click(`[data-language=${language}]`);
    for (const [width, height] of [[320, 568], [360, 740], [412, 915], [740, 360], [800, 1280]]) {
      await useScreen(width, height);
      for (const textSize of [1, 1.3, 2]) {
        problems.push(...await page.evaluate(({ name, size }) => {
          document.documentElement.style.setProperty('--text-size', size);
          const edge = document.documentElement.clientWidth + 0.5;
          // With very large text, these may move sideways on their own.
          const parts = [...document.querySelectorAll('body *')].filter((node) => (
            node.checkVisibility() && !node.closest('.sections, .planets, .dashas')));
          const wide = parts.filter((node) => node.getBoundingClientRect().right > edge);
          const small = [...document.querySelectorAll('button, input, summary')].filter((node) => (
            node.checkVisibility() && node.getBoundingClientRect().height < 47.5));
          return [...wide, ...small].map((node) => `${name}, text ${size}: ${node.outerHTML.slice(0, 60)}`);
        }, { name: `${language} ${width}`, size: textSize }));
      }
    }
  }
  assert.deepEqual(problems, []);
});

test('at the normal text size, no table has to be moved sideways', async () => {
  await drawSample(page);
  for (const language of ['en', 'si']) {
    await page.click(`[data-language=${language}]`);
    for (const part of ['.sections', '.planets', '.dashas']) {
      const [content, space] = await page.locator(part)
        .evaluate((node) => [node.scrollWidth, node.clientWidth]);
      assert.ok(content <= space, `${language} ${part}: ${content} > ${space}`);
    }
  }
});

test('the chart is still there after Android starts the page again', async () => {
  await page.fill('#name', 'Nimal');
  await drawSample(page);
  await page.reload();
  await page.waitForSelector('.charts');
  assert.equal(await page.innerText('#result h2'), 'Nimal');
  assert.equal(await page.inputValue('#time'), '22:15');
  await page.click('.primary'); // the place is still chosen
  assert.equal(await page.innerText('#problem'), '');
});

async function saveReport() {
  await drawSample(page);
  await page.click('.save');
  await page.waitForFunction(() => window.printed);
}

test('gives Android a finished five-page report to print', async () => {
  await page.fill('#name', 'Nimal');
  await saveReport();
  assert.equal(await page.evaluate(() => window.printed), 'Nimal');
  await page.waitForTimeout(100); // Android reads the page a little later

  const pdf = await app.evaluate(async ({ BrowserWindow }) => {
    const { webContents } = BrowserWindow.getAllWindows()[0];
    return (await webContents.printToPDF({ pageSize: 'A4', printBackground: true })).toString('latin1');
  });
  assert.equal(pdf.match(/\/Type\s*\/Page\b/g).length, 5);
});

test('follows the text size of the phone, but not in the report', async () => {
  const look = async (textSize) => {
    await page.evaluate((size) => localStorage.setItem('test-text-size', size), textSize);
    await page.reload();
    await saveReport();
    const size = (selector) => page.locator(selector).first()
      .evaluate((node) => Number.parseFloat(getComputedStyle(node).fontSize));
    const onScreen = [await size('body'), await size('#result .planet')];
    await page.emulateMedia({ media: 'print' });
    const inReport = [await size('body'), await size('#report .prediction p'), await size('#report th')];
    await page.emulateMedia({ media: null });
    return { onScreen, inReport };
  };
  const normal = await look(1);
  const large = await look(2);
  assert.equal(large.onScreen[0], normal.onScreen[0] * 2);
  assert.equal(large.onScreen[1], normal.onScreen[1]); // the words in the charts have no room to grow
  assert.deepEqual(large.inReport, normal.inReport);
});
