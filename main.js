/* Alawa Audio — © Alawasoft. Logiciel libre sous licence GNU GPL version 2 ou ultérieure (voir LICENSE). Aucune garantie. */
const { app, BrowserWindow, Menu, session } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 900,
    minWidth: 420,
    minHeight: 600,
    title: 'Alawa Audio',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      sandbox: false,
      autoplayPolicy: 'no-user-gesture-required',
      backgroundThrottling: false
    }
  });
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}

Menu.setApplicationMenu(null);
app.whenReady().then(() => {
  // le micro sert à l'accordeur et à l'enregistrement
  session.defaultSession.setPermissionRequestHandler((wc, permission, callback) => callback(permission === 'media'));
  session.defaultSession.setPermissionCheckHandler((wc, permission) => permission === 'media');
  createWindow();
});
app.on('window-all-closed', () => app.quit());
