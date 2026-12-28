/**
 * Opens the phone version in a window, for the tests.
 *
 * It gets its files from the same address as on a phone, and nothing from preload.cjs.
 */

const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { BrowserWindow, app, net, protocol } = require('electron');

const android = path.join(__dirname, '../../android/app/src/main');

app.whenReady().then(() => {
  protocol.handle('https', ({ url }) => (
    net.fetch(pathToFileURL(path.join(android, new URL(url).pathname)).href)
  ));
  new BrowserWindow().loadURL('https://appassets.androidplatform.net/assets/src/ui/index.html');
});
