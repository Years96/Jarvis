const { app, BrowserWindow, ipcMain, session } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true,
      // Allow navigating to any website
      allowRunningInsecureContent: false,
    },
    title: 'Jarvis Browser',
    icon: path.join(__dirname, 'assets/icon.png')
  });

  mainWindow.loadFile('index.html');

  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Set up session permissions for webviews
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    // Allow specific permissions
    const allowedPermissions = ['notifications', 'media'];
    if (allowedPermissions.includes(permission)) {
      callback(true);
    } else {
      callback(false);
    }
  });
}

// Handle page content extraction
ipcMain.handle('extract-page-content', async (event, url) => {
  try {
    // This will be called from renderer when user wants to send page to Claude
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Handle navigation requests
ipcMain.on('navigate', (event, url) => {
  // Handle navigation events
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Handle external links
app.on('web-contents-created', (event, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    // Open external links in the browser webview
    return { action: 'deny' };
  });
});
