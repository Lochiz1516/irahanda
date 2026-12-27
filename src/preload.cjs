/** The only link between the window and the main process. */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  searchPlaces: (text) => ipcRenderer.invoke('search-places', text),
  createChart: (birth) => ipcRenderer.invoke('create-chart', birth),
  savePdf: (name) => ipcRenderer.invoke('save-pdf', name),
});
