const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  extractPageContent: (url) => ipcRenderer.invoke('extract-page-content', url),
  navigate: (url) => ipcRenderer.send('navigate', url),
  platform: process.platform
});
