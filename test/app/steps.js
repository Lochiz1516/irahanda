/** What a person does in the app. Shared by the tests of the computer and the phone version. */

export async function typePlace(page, name) {
  await page.locator('#place').pressSequentially(name);
  await page.waitForSelector('#place-list li');
}

export async function drawSample(page) {
  await page.fill('#date', '1998-04-03');
  await page.fill('#time', '22:15');
  await typePlace(page, 'Colombo');
  await page.keyboard.press('Enter');
  await page.click('.primary');
  await page.waitForSelector('.charts');
}

/** Start again, as if the app had never been used. */
export async function startAgain(page) {
  await page.evaluate(() => {
    localStorage.clear();
    history.replaceState(null, '');
  });
  await page.reload();
  await page.waitForFunction(() => document.querySelector('h1').textContent);
}
