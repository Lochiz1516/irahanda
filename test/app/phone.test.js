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

test('draws the same chart as on a computer, on a screen of its own', async () => {
  await drawSample(page);
  assert.match(await page.innerText('.when'), /3 April 1998, 10:15 pm \(UTC\+6:00\)\s+Colombo/);
  assert.match(await page.innerText('.facts'), /Scorpio[\s\S]+Gemini[\s\S]+Ardra\s+Pada 4/);
  assert.equal(await page.locator('.prediction').count(), 15);
  assert.equal(await page.locator('#birth').isVisible(), false);
  assert.equal(await page.locator('.charts').isVisible(), true);
  const facts = await page.locator('.facts div').evaluateAll((all) => all.map((one) => one.offsetTop));
  assert.equal(new Set(facts).size, 2); // four facts in two rows
});

test('each tab shows its own part, below the name and above the tabs', async () => {
  await drawSample(page);
  assert.equal(await page.locator('.year').isVisible(), false);
  const parts = ['.charts', '.year', '.planets', '.dashas'];
  for (const [i, part] of parts.entries()) {
    await page.locator('.tabs button').nth(i).click();
    const visible = await page.locator(parts.join()).evaluateAll((all) => (
      all.filter((one) => one.checkVisibility()).map((one) => `.${one.className}`)));
    assert.deepEqual(visible, [part]);
    assert.ok(await top(part) >= await page.locator('.title').evaluate((node) => node.offsetHeight));
    assert.equal(await page.locator('.tabs [aria-current=page]').count(), 1);
    await page.evaluate(() => scrollTo(0, 300));
    assert.equal(await top('.title'), 0); // it stays
  }
});

test('the Back button of the phone returns to the form, with everything still filled in', async () => {
  await drawSample(page);
  await page.locator('.tabs button').nth(2).click();
  await page.goBack(); // one step, also after changing tabs
  assert.ok(await page.locator('#birth').isVisible());
  assert.equal(await page.locator('#result').isVisible(), false);
  assert.equal(await page.inputValue('#date'), '1998-04-03');
  await page.fill('#date', '2001-01-01');
  await page.click('.primary');
  assert.match(await page.innerText('.when'), /2001/);
  await page.click('.back');
  assert.ok(await page.locator('#birth').isVisible());
});

/** Draw the sample in a language. The languages can be chosen above the form. */
async function inLanguage(language) {
  await startAgain(page);
  await page.click(`[data-language=${language}]`);
  await drawSample(page);
}

test('nothing is wider than the screen or too small to tap', async () => {
  const problems = [];
  for (const language of ['en', 'si']) {
    await inLanguage(language);
    for (const [width, height] of [[320, 568], [360, 740], [412, 915], [740, 360], [800, 1280]]) {
      await useScreen(width, height);
      for (const textSize of [1, 1.3, 2]) {
        for (const tab of ['form', 0, 1, 2, 3]) problems.push(...await page.evaluate(({ name, size, tab }) => {
          document.documentElement.style.setProperty('--text-size', size);
          document.documentElement.dataset.screen = tab === 'form' ? 'form' : 'chart';
          document.getElementById('result').dataset.tab = tab;
          const edge = document.documentElement.clientWidth + 0.5;
          // With very large text, these may move sideways on their own.
          const parts = [...document.querySelectorAll('body *')].filter((node) => (
            node.checkVisibility() && !node.closest('.planets, .dashas')));
          const wide = parts.filter((node) => node.getBoundingClientRect().right > edge);
          const small = [...document.querySelectorAll('button, input, summary')].filter((node) => (
            node.checkVisibility() && node.getBoundingClientRect().height < 47.5));
          return [...wide, ...small].map((node) => `${name}, text ${size}, ${tab}: ${node.outerHTML.slice(0, 60)}`);
        }, { name: `${language} ${width}`, size: textSize, tab }));
      }
    }
  }
  assert.deepEqual(problems, []);
});

test('at the normal text size, no table has to be moved sideways', async () => {
  for (const language of ['en', 'si']) {
    await inLanguage(language);
    for (const [tab, part] of [[2, '.planets'], [3, '.dashas']]) {
      await page.locator('.tabs button').nth(tab).click();
      const [content, space] = await page.locator(part)
        .evaluate((node) => [node.scrollWidth, node.clientWidth]);
      assert.ok(content <= space, `${language} ${part}: ${content} > ${space}`);
    }
  }
});

test('the chart is still there after Android starts the page again', async () => {
  await page.fill('#name', 'Nimal');
  await drawSample(page);
  await page.locator('.tabs button').nth(1).click();
  await page.reload();
  await page.waitForSelector('.predictions'); // the same tab
  assert.equal(await page.innerText('#result h2'), 'Nimal');
  assert.equal(await page.inputValue('#time'), '22:15');
  await page.goBack();
  await page.click('.primary'); // the place is still chosen
  assert.equal(await page.innerText('#problem'), '');
});

async function saveReport() {
  await drawSample(page);
  await page.click('.save');
  await page.waitForFunction(() => window.printed);
}

test('gives Android a finished six-page report to print', async () => {
  await page.fill('#name', 'Nimal');
  await saveReport();
  assert.equal(await page.evaluate(() => window.printed), 'Nimal');
  await page.waitForTimeout(100); // Android reads the page a little later

  const pdf = await app.evaluate(async ({ BrowserWindow }) => {
    const { webContents } = BrowserWindow.getAllWindows()[0];
    return (await webContents.printToPDF({ pageSize: 'A4', printBackground: true })).toString('latin1');
  });
  assert.equal(pdf.match(/\/Type\s*\/Page\b/g).length, 6);
});

test('the next 12 months fit their page in the report, also in later years', async () => {
  await page.emulateMedia({ media: 'print' });
  const problems = await page.evaluate(async () => {
    const { createChart } = await import('../core/chart.js');
    const { createReport } = await import('./report.js');
    const { languages } = await import('./text.js');
    const DAY = 24 * 60 * 60 * 1000;
    const place = { name: '', region: '', latitude: 6.9355, longitude: 79.8487, timeZone: 'Asia/Colombo' };
    const report = document.querySelector('#report');
    const found = [];
    for (let i = 0; i < 300; i += 1) {
      const birth = { name: '', date: new Date(Date.UTC(1940, 0, 1) + i * 61.7 * DAY).toISOString().slice(0, 10), time: '10:30' };
      const chart = createChart({ ...birth, ...place }, Date.UTC(2027, 0, 1) + i * 13.7 * DAY);
      for (const [code, text] of Object.entries(languages)) {
        const part = createReport({ birth: { ...birth, place }, chart }, text)[3];
        report.replaceChildren(part);
        await document.fonts.load('16px Yaldevi', report.textContent);
        if (part.scrollHeight > part.clientHeight) found.push(`${birth.date} ${code}, year ${i}`);
      }
    }
    report.replaceChildren();
    return found;
  });
  await page.emulateMedia({ media: null });
  assert.deepEqual(problems, []);
});

test('follows the text size of the phone, but not in the report', async () => {
  const look = async (textSize) => {
    await startAgain(page);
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
