const { app, BrowserWindow } = require('electron');
const path = require('node:path');

// This app used to be Snail and Strawberry. Its id and data folder keep that name so an update finds the hours already saved.
app.setPath('userData', path.join(app.getPath('appData'), 'Snail and Strawberry'));
app.setAppUserModelId('app.snail-and-strawberry');
if (!app.requestSingleInstanceLock()) app.quit();

function open() {
  const win = new BrowserWindow({ width: 1000, height: 660, useContentSize: true, minWidth: 500, minHeight: 330, autoHideMenuBar: true, backgroundColor: '#97b698', title: 'Popcorn', webPreferences: { sandbox: true, contextIsolation: true, backgroundThrottling: false } });
  win.setAspectRatio(1000 / 660);
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}
app.whenReady().then(open);
app.on('second-instance', () => { const [w] = BrowserWindow.getAllWindows(); if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) open(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
