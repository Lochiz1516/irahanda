/** The main process: opens the window and does the work the window asks for. */

import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BrowserWindow, Menu, app, dialog, ipcMain } from 'electron';
import { chartOrProblem } from './core/chart.js';
import { createPlaceSearch } from './core/places.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const places = JSON.parse(readFileSync(path.join(here, '../data/places.json'), 'utf8'));
const searchPlaces = createPlaceSearch(places);

function openWindow() {
  const window = new BrowserWindow({
    width: 1200,
    height: 860,
    minWidth: 760,
    minHeight: 560,
    title: 'Irahanda',
    autoHideMenuBar: true,
    // Electron's safe defaults stay on: the page cannot use Node.js or read files.
    // It can only call the three functions listed in preload.cjs.
    webPreferences: {
      preload: path.join(here, 'preload.cjs'),
      spellcheck: false, // it would underline the names of people and places
    },
  });

  // The app is a single page and never needs to open or go anywhere else.
  window.on('page-title-updated', (event) => event.preventDefault()); // it changes for each PDF
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => event.preventDefault());

  window.loadFile(path.join(here, 'ui', 'index.html'));
}

ipcMain.handle('search-places', (_event, text) => searchPlaces(text));
ipcMain.handle('create-chart', (_event, birth) => chartOrProblem(birth));

ipcMain.handle('save-pdf', async (event, name) => {
  const window = BrowserWindow.fromWebContents(event.sender);
  // These characters are not allowed in Windows file names.
  const safeName = String(name).replace(/[\\/:*?"<>|]/g, ' ').trim() || 'Birth chart';
  const { canceled, filePath } = await dialog.showSaveDialog(window, {
    defaultPath: path.join(app.getPath('documents'), `${safeName}.pdf`),
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  });
  if (canceled) return { canceled };
  try {
    const pdf = await event.sender.printToPDF({
      pageSize: 'A4', printBackground: true, generateTaggedPDF: true, generateDocumentOutline: true,
    });
    await writeFile(filePath, pdf);
    return { fileName: path.basename(filePath) };
  } catch {
    return { failed: true };
  }
});

app.setAboutPanelOptions({
  applicationName: 'Irahanda',
  applicationVersion: app.getVersion(),
  copyright: '© 2026 Rajith Lochana (ShiftKey)',
  credits: 'Places: GeoNames, CC BY 4.0. Planet positions: Astronomy Engine by Don Cross. '
    + 'Font: Yaldevi by The Yaldevi Project Authors.',
});

const onMac = process.platform === 'darwin';
Menu.setApplicationMenu(Menu.buildFromTemplate([
  ...(onMac ? [{ role: 'appMenu' }] : []),
  { role: 'editMenu' },
  {
    label: 'View',
    submenu: [
      { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' },
      { type: 'separator' }, { role: 'togglefullscreen' },
    ],
  },
  { role: 'windowMenu' },
  ...(onMac ? [] : [{ label: 'Help', submenu: [{ role: 'about' }] }]),
]));

app.whenReady().then(openWindow);
app.on('window-all-closed', () => app.quit());
