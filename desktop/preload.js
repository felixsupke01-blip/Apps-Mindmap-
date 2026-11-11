// Gedankenwerk – Brücke zwischen Oberfläche und PC (nur ausgewählte Funktionen)
const { contextBridge, ipcRenderer } = require('electron');

const info = ipcRenderer.sendSync('gw:info');
contextBridge.exposeInMainWorld('gwDesktop', {
  version: info.version,
  dataDir: info.dataDir,
  platform: info.platform,
  storage: {
    get: k => ipcRenderer.sendSync('gw:get', String(k)),
    set: (k, v) => ipcRenderer.sendSync('gw:set', String(k), String(v)),
    del: k => ipcRenderer.sendSync('gw:del', String(k)),
  },
  saveFile: (name, data) => ipcRenderer.invoke('gw:save', String(name), data),
  openDataFolder: () => ipcRenderer.invoke('gw:open-data'),
});
