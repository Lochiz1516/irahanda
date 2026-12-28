/**
 * Copy the pages, the calculations and the list of places into the Android project.
 *
 *   npm run android:files
 */

import { cp, readFile, rm, writeFile } from 'node:fs/promises';

const project = new URL('../', import.meta.url);
const assets = new URL('android/app/src/main/assets/', project);
const copy = (from, to) => cp(from, new URL(to, assets), { recursive: true });

await rm(assets, { recursive: true, force: true });
for (const item of ['src/core', 'src/phone', 'src/ui', 'data/places.json']) {
  await copy(new URL(item, project), item);
}
await copy(new URL(import.meta.resolve('astronomy-engine')), 'src/core/astronomy-engine.js');

// On a phone, the page has its own look and its own screens.
const pageFile = new URL('src/ui/index.html', assets);
const html = await readFile(pageFile, 'utf8');
await writeFile(pageFile, html
  .replace('<html lang="en">', '<html lang="en" class="phone" data-screen="form">')
  .replace('</head>', '<link rel="stylesheet" href="../phone/phone.css" media="screen">\n</head>'));

// Node.js finds a package by its name. A web page needs the path of a file.
for (const name of ['chart.js', 'sky.js']) {
  const file = new URL(`src/core/${name}`, assets);
  const code = await readFile(file, 'utf8');
  await writeFile(file, code.replace("from 'astronomy-engine'", "from './astronomy-engine.js'"));
}
