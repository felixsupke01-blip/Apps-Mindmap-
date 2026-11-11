// Gedankenwerk – Desktop-Hauptprozess
const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

app.setName('Gedankenwerk');
if (process.platform === 'win32') app.setAppUserModelId('de.gedankenwerk.app');

const dataDir = () => path.join(app.getPath('userData'), 'Daten');
const stateFile = () => path.join(app.getPath('userData'), 'fenster.json');
// Jeder Speicher-Schlüssel wird eine eigene Datei im Datenordner
const keyFile = k => path.join(dataDir(), encodeURIComponent(String(k)).replace(/\*/g, '%2A') + '.json');
const EXTERNAL = /^(https?|mailto|tel):/i;
let win = null;

function loadState() {
  try { return JSON.parse(fs.readFileSync(stateFile(), 'utf8')); } catch { return { width: 1400, height: 900 }; }
}
function saveState() {
  if (!win) return;
  try {
    const b = win.getNormalBounds();
    fs.mkdirSync(app.getPath('userData'), { recursive: true });
    fs.writeFileSync(stateFile(), JSON.stringify({ ...b, max: win.isMaximized() }));
  } catch { }
}

function createWindow() {
  const st = loadState();
  win = new BrowserWindow({
    width: st.width || 1400, height: st.height || 900, x: st.x, y: st.y,
    minWidth: 760, minHeight: 520,
    title: 'Gedankenwerk',
    icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: '#eef1f4',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: true,
    },
  });
  if (st.max) win.maximize();
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.once('ready-to-show', () => win.show());
  // Links immer im Standardbrowser öffnen, nie im Programmfenster
  win.webContents.setWindowOpenHandler(({ url }) => { if (EXTERNAL.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith('file:')) return;
    e.preventDefault();
    if (EXTERNAL.test(url)) shell.openExternal(url);
  });
  win.on('close', saveState);
  win.on('closed', () => { win = null; });
}

// ---------- Speicher (synchron, damit die App unverändert arbeiten kann) ----------
ipcMain.on('gw:get', (e, k) => { try { e.returnValue = fs.readFileSync(keyFile(k), 'utf8'); } catch { e.returnValue = null; } });
ipcMain.on('gw:set', (e, k, v) => {
  try {
    fs.mkdirSync(dataDir(), { recursive: true });
    const f = keyFile(k), tmp = f + '.tmp';
    fs.writeFileSync(tmp, String(v));
    fs.renameSync(tmp, f);
    e.returnValue = true;
  } catch { e.returnValue = false; }
});
ipcMain.on('gw:del', (e, k) => { try { fs.unlinkSync(keyFile(k)); } catch { } e.returnValue = true; });
ipcMain.on('gw:info', e => { e.returnValue = { version: app.getVersion(), dataDir: dataDir(), platform: process.platform }; });

// ---------- Dateien speichern ----------
const FILTERS = {
  png: 'PNG-Bild', jpg: 'JPEG-Bild', svg: 'SVG-Grafik', pdf: 'PDF-Dokument', json: 'Gedankenwerk-Datei', md: 'Markdown', txt: 'Textdatei',
  opml: 'OPML', mm: 'FreeMind', csv: 'CSV-Tabelle', html: 'HTML-Seite',
};
ipcMain.handle('gw:save', async (e, name, data) => {
  const ext = path.extname(String(name)).slice(1).toLowerCase();
  const safe = String(name).replace(/[\\/:*?"<>|]+/g, '_');
  const r = await dialog.showSaveDialog(win, {
    title: 'Speichern unter',
    defaultPath: path.join(app.getPath('documents'), safe),
    filters: [{ name: FILTERS[ext] || ext.toUpperCase(), extensions: [ext || '*'] }, { name: 'Alle Dateien', extensions: ['*'] }],
  });
  if (r.canceled || !r.filePath) return null;
  fs.writeFileSync(r.filePath, typeof data === 'string' ? data : Buffer.from(data));
  return r.filePath;
});
ipcMain.handle('gw:open-data', async () => { fs.mkdirSync(dataDir(), { recursive: true }); return shell.openPath(dataDir()); });

// ---------- Start ----------
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    createWindow();
    app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
  });
  app.on('window-all-closed', () => app.quit());
}
