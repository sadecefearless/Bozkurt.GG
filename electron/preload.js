const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  isDesktop: true,
  scanRiotLive: () => ipcRenderer.invoke('riot-scan-live'),
  toggleOverlay: (data) => ipcRenderer.invoke('overlay-toggle', data),
  updateOverlay: (data) => ipcRenderer.invoke('overlay-update', data),
  notifyDesktop: (payload) => ipcRenderer.invoke('notify-desktop', payload),
  ttsGoogle: (text) => ipcRenderer.invoke('tts-google', text),
  lolLcuPoll: (options) => ipcRenderer.invoke('lol-lcu-poll', options),
  lolLcuApplyRunes: (payload) => ipcRenderer.invoke('lol-lcu-apply-runes', payload),
  lolLcuSendChat: (message) => ipcRenderer.invoke('lol-lcu-send-chat', message),
  lolLcuGetProfile: () => ipcRenderer.invoke('lol-lcu-profile'),
  checkForUpdates: (repoSlug) => ipcRenderer.invoke('check-for-updates', repoSlug),
  installUpdate: (downloadUrl) => ipcRenderer.invoke('download-and-install-update', downloadUrl)
});
