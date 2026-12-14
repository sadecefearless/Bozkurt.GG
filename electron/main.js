import { app, BrowserWindow, ipcMain, shell, Menu, Notification, globalShortcut } from 'electron';
import path from 'path';
import fs from 'fs';
import https from 'https';
import { fileURLToPath } from 'url';
import { pollLolClientStatus, applyRunesToLolClient, sendLolChampSelectChat, getLcuOwnSummonerProfile } from './lcuService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow = null;
let overlayWindow = null;
let lastOverlayPayload = { name: 'BOZKURT.GG', tag: 'TR1', rank: 'Alt+B Canlı Overlay', rr: 0, wins: 0, losses: 0, kd: '—' };

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1080,
    minHeight: 700,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#07090e',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      devTools: process.env.NODE_ENV === 'development',
    },
    icon: path.join(__dirname, 'icon.png')
  });

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  Menu.setApplicationMenu(null);

  if (isDev) {
    mainWindow.loadURL('http://127.0.0.1:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));

    mainWindow.webContents.on('devtools-opened', () => {
      mainWindow.webContents.closeDevTools();
    });

    mainWindow.webContents.on('context-menu', (e) => {
      e.preventDefault();
    });

    mainWindow.webContents.on('before-input-event', (event, input) => {
      if (input.key === 'F12' ||
          (input.control && input.shift && (input.key.toLowerCase() === 'i' || input.key.toLowerCase() === 'j')) ||
          (input.control && input.key.toLowerCase() === 'u')) {
        event.preventDefault();
      }
    });
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    if (overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.close();
    }
    mainWindow = null;
  });
}

// =========================================================================
// FEATURE 5: ALWAYS-ON-TOP TRANSPARENT MINI OVERLAY WINDOW
// =========================================================================
function buildOverlayHtml(data = {}) {
  const name = (data.name || 'BOZKURT.GG').replace(/</g, '&lt;');
  const tag = (data.tag || 'TR1').replace(/</g, '&lt;');
  const rank = (data.rank || 'Canlı Oturum').replace(/</g, '&lt;');
  const rr = data.rr ?? 0;
  const wins = data.wins ?? 0;
  const losses = data.losses ?? 0;
  const kd = data.kd ?? '0.00';
  const lastDelta = data.lastDelta;
  const rankIcon = data.rankIcon || '';
  const deltaHtml =
    lastDelta !== undefined && lastDelta !== null
      ? `<span style="padding:2px 6px;border-radius:6px;font-size:11px;font-weight:900;background:${lastDelta >= 0 ? 'rgba(16,185,129,0.2)' : 'rgba(255,70,85,0.2)'};color:${lastDelta >= 0 ? '#34d399' : '#ff4655'}">${lastDelta >= 0 ? '+' + lastDelta : lastDelta} KP</span>`
      : '';

  return `<!DOCTYPE html>
  <html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', system-ui, sans-serif; user-select: none; }
    body { background: transparent; overflow: hidden; }
    .bar {
      -webkit-app-region: drag;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 10px 14px; border-radius: 16px;
      background: rgba(9, 13, 22, 0.88);
      border: 1px solid rgba(255, 70, 85, 0.45);
      box-shadow: 0 8px 28px rgba(0,0,0,0.65);
      color: #f8fafc;
      height: 78px;
    }
    .left { display: flex; align-items: center; gap: 10px; }
    .icon { width: 42px; height: 42px; object-fit: contain; }
    .brand { font-size: 9px; font-weight: 900; color: #ff4655; letter-spacing: 1px; text-transform: uppercase; }
    .title { font-size: 13px; font-weight: 900; display: flex; align-items: center; gap: 6px; }
    .sub { font-size: 11px; color: #94a3b8; margin-top: 2px; }
    .sub strong { color: #fff; }
    .close-btn {
      -webkit-app-region: no-drag;
      background: rgba(255,255,255,0.08); border: none; color: #cbd5e1;
      width: 24px; height: 24px; border-radius: 8px; cursor: pointer; font-weight: 900;
    }
    .close-btn:hover { background: #ff4655; color: #fff; }
  </style></head>
  <body>
    <div class="bar">
      <div class="left">
        ${rankIcon ? `<img class="icon" src="${rankIcon}" />` : ''}
        <div>
          <div class="brand">🐺 BOZKURT.GG • ${name}#${tag}</div>
          <div class="title"><span>${rank}</span> <span style="color:#38bdf8">${rr} KP</span> ${deltaHtml}</div>
          <div class="sub">
            <strong style="color:#34d399">${wins}W</strong> - <strong style="color:#ff4655">${losses}L</strong> • K/D <strong>${kd}</strong>
          </div>
        </div>
      </div>
      <button class="close-btn" onclick="window.close()">×</button>
    </div>
  </body></html>`;
}

function toggleOverlayWindow(data) {
  if (data) lastOverlayPayload = { ...lastOverlayPayload, ...data };
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.close();
    overlayWindow = null;
    return { open: false };
  }

  overlayWindow = new BrowserWindow({
    width: 370,
    height: 82,
    x: 24,
    y: 24,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    focusable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  overlayWindow.setAlwaysOnTop(true, 'screen-saver');
  overlayWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(buildOverlayHtml(data))}`);
  overlayWindow.on('closed', () => {
    overlayWindow = null;
  });

  return { open: true };
}

// =========================================================================
// FEATURE 2: LOCAL RIOT CLIENT LOCKFILE LIVE VALORANT DETECTOR
// =========================================================================
function localRiotGet(port, password, apiPath) {
  return new Promise((resolve) => {
    const auth = Buffer.from(`riot:${password}`).toString('base64');
    const req = https.request(
      {
        hostname: '127.0.0.1',
        port: Number(port),
        path: apiPath,
        method: 'GET',
        rejectUnauthorized: false,
        timeout: 2500,
        headers: { Authorization: `Basic ${auth}` }
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(body));
          } catch {
            resolve(null);
          }
        });
      }
    );
    req.on('error', () => resolve(null));
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
    req.end();
  });
}

async function scanLocalRiotClient() {
  const localAppData = process.env.LOCALAPPDATA;
  if (!localAppData) return { running: false, state: 'OFFLINE', message: 'LOCALAPPDATA bulunamadı.' };

  const lockfilePath = path.join(localAppData, 'Riot Games', 'Riot Client', 'Config', 'lockfile');
  if (!fs.existsSync(lockfilePath)) {
    return {
      running: false,
      state: 'OFFLINE',
      message: 'Valorant / Riot Client şu an açık değil. Oyunu açtığınızda otomatik algılanacaktır.'
    };
  }

  try {
    const raw = fs.readFileSync(lockfilePath, 'utf8').trim();
    const [, pid, port, password] = raw.split(':');
    if (!port || !password) {
      return { running: false, state: 'OFFLINE', message: 'Riot Client lockfile okunamadı.' };
    }

    const [presencesData, sessionData] = await Promise.all([
      localRiotGet(port, password, '/chat/v4/presences'),
      localRiotGet(port, password, '/chat/v1/session')
    ]);

    const myPuuid = sessionData?.puuid || null;
    const myName = sessionData?.game_name || null;
    const myTag = sessionData?.game_tag || null;

    const presences = Array.isArray(presencesData?.presences) ? presencesData.presences : [];
    const myPresence =
      (myPuuid && presences.find((p) => p.puuid === myPuuid && p.product === 'valorant')) ||
      presences.find((p) => p.product === 'valorant');

    if (!myPresence) {
      return {
        running: true,
        state: 'CLIENT_ONLY',
        playerName: myName,
        playerTag: myTag,
        message: 'Riot Client açık ama Valorant henüz başlatılmamış.'
      };
    }

    let priv = {};
    if (myPresence.private) {
      try {
        priv = JSON.parse(Buffer.from(myPresence.private, 'base64').toString('utf8'));
      } catch (_) {}
    }

    const loopState = priv.sessionLoopState || 'MENUS'; // MENUS | PREGAME | INGAME
    const matchMap = (priv.matchMap || '').split('/').pop() || '';
    const queueId = priv.queueId || '';
    const allyScore = priv.partyOwnerMatchScoreAllyTeam ?? 0;
    const enemyScore = priv.partyOwnerMatchScoreEnemyTeam ?? 0;

    return {
      running: true,
      pid,
      state: loopState,
      playerName: myPresence.game_name || myName,
      playerTag: myPresence.game_tag || myTag,
      map: matchMap,
      queue: queueId,
      score: loopState === 'INGAME' ? `${allyScore} : ${enemyScore}` : null,
      partySize: priv.partySize || 1,
      maxPartySize: priv.maxPartySize || 5,
      message:
        loopState === 'INGAME'
          ? `Canlı Maç Algılandı! (${queueId || 'Valorant'})`
          : loopState === 'PREGAME'
          ? 'Ajan Seçim Ekranı Algılandı!'
          : 'Valorant Menüde — Maça girdiğinizde otomatik güncellenir.'
    };
  } catch (err) {
    return {
      running: false,
      state: 'OFFLINE',
      message: 'Riot Client bağlantısı kurulamadı. Valorant açıkken tekrar deneyin.'
    };
  }
}

app.whenReady().then(() => {
  createWindow();

  // Global In-Game Shortcut: Alt+B toggles the transparent always-on-top overlay without Alt-Tabbing!
  try {
    globalShortcut.register('Alt+B', () => {
      toggleOverlayWindow(lastOverlayPayload);
    });
  } catch (_) {}

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', () => {
  try {
    globalShortcut.unregisterAll();
  } catch (_) {}
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC handlers
ipcMain.on('window-minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('window-maximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  }
});

ipcMain.on('window-close', () => {
  if (mainWindow) mainWindow.close();
});

ipcMain.handle('riot-scan-live', async () => {
  return await scanLocalRiotClient();
});

// REAL Blitz.gg-style League of Legends LCU Companion IPC
ipcMain.handle('lol-lcu-poll', async (_event, options) => {
  return await pollLolClientStatus(options || {});
});

ipcMain.handle('lol-lcu-apply-runes', async (_event, { championId, role, applySpells }) => {
  return await applyRunesToLolClient(championId, role, applySpells);
});

ipcMain.handle('lol-lcu-send-chat', async (_event, message) => {
  return await sendLolChampSelectChat(message);
});

ipcMain.handle('lol-lcu-profile', async () => {
  return await getLcuOwnSummonerProfile();
});

// Built-in Auto-Updater: Checks GitHub Releases (or custom update manifest) against app.getVersion()
ipcMain.handle('check-for-updates', async (_event, repoSlug) => {
  const currentVersion = app.getVersion() || '1.0.0';
  const compareSemver = (a, b) => {
    const pa = String(a).replace(/^v/i, '').split('.').map(Number);
    const pb = String(b).replace(/^v/i, '').split('.').map(Number);
    for (let i = 0; i < 3; i++) {
      if ((pa[i] || 0) > (pb[i] || 0)) return 1;
      if ((pa[i] || 0) < (pb[i] || 0)) return -1;
    }
    return 0;
  };

  // Primary: Check live BOZKURT.GG Vercel update feed
  try {
    const res = await fetch('https://bozkurt-gg.vercel.app/api/version', {
      headers: { 'User-Agent': 'BOZKURT-GG-Updater' }
    });
    if (res.ok) {
      const data = await res.json();
      const latest = String(data?.version || currentVersion).replace(/^v/i, '');
      const hasUpdate = compareSemver(latest, currentVersion) > 0;
      return {
        checked: true,
        hasUpdate,
        currentVersion,
        latestVersion: latest,
        downloadUrl: data?.downloadUrl || '',
        releaseNotes: data?.releaseNotes || '',
        message: hasUpdate ? `Yeni sürüm bulundu: v${latest}` : `Uygulamanız güncel (v${currentVersion})!`
      };
    }
  } catch (_) {}

  // Secondary: Optional GitHub Releases fallback
  const repo = (repoSlug || process.env.BOZKURT_UPDATE_REPO || '').trim();
  if (!repo) {
    return { checked: true, hasUpdate: false, currentVersion, message: `Güncelsiniz (v${currentVersion})` };
  }
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      headers: { 'User-Agent': 'BOZKURT-GG-Updater' }
    });
    if (!res.ok) return { checked: true, hasUpdate: false, currentVersion };
    const data = await res.json();
    const latest = String(data.tag_name || '').replace(/^v/i, '');
    const hasUpdate = compareSemver(latest, currentVersion) > 0;
    const exeAsset = (data.assets || []).find((a) => String(a.name || '').endsWith('.exe'));
    return {
      checked: true,
      hasUpdate,
      currentVersion,
      latestVersion: latest || currentVersion,
      downloadUrl: exeAsset?.browser_download_url || data.html_url || '',
      releaseNotes: data.body || ''
    };
  } catch {
    return { checked: false, hasUpdate: false, currentVersion };
  }
});

ipcMain.handle('overlay-toggle', (_event, data) => {
  return toggleOverlayWindow(data);
});

ipcMain.handle('overlay-update', (_event, data) => {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(buildOverlayHtml(data))}`);
    return { updated: true };
  }
  return { updated: false };
});

ipcMain.handle('notify-desktop', (_event, { title, body }) => {
  try {
    if (Notification.isSupported()) {
      const n = new Notification({
        title: title || 'BOZKURT.GG',
        body: body || 'Yeni maç verisi güncellendi!',
        icon: path.join(__dirname, 'icon.png')
      });
      n.show();
      return { sent: true };
    }
  } catch (_) {}
  return { sent: false };
});

// Real Google Natural Turkish TTS (zero API key, zero robotic SAPI5!)
ipcMain.handle('tts-google', async (_event, text) => {
  try {
    const clean = String(text || '').trim();
    if (!clean) return { chunks: [], error: 'Boş metin' };
    const words = clean.split(/\s+/);
    const parts = [];
    let buf = '';
    for (const w of words) {
      if ((buf + ' ' + w).trim().length > 160) {
        if (buf) parts.push(buf.trim());
        buf = w;
      } else {
        buf = (buf + ' ' + w).trim();
      }
    }
    if (buf) parts.push(buf.trim());

    const fetchMp3Buffer = (part) =>
      new Promise((resolve) => {
        const req = https.get(
          `https://translate.google.com/translate_tts?ie=UTF-8&tl=tr&client=tw-ob&q=${encodeURIComponent(part)}`,
          {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
              Referer: 'https://translate.google.com/'
            }
          },
          (res) => {
            if (res.statusCode !== 200) {
              resolve(null);
              return;
            }
            const bufs = [];
            res.on('data', (d) => bufs.push(d));
            res.on('end', () => resolve(Buffer.concat(bufs).toString('base64')));
          }
        );
        req.on('error', () => resolve(null));
        req.setTimeout(6000, () => {
          req.destroy();
          resolve(null);
        });
      });

    const chunks = [];
    for (const part of parts.slice(0, 6)) {
      const b64 = await fetchMp3Buffer(part);
      if (b64 && b64.length > 100) {
        chunks.push(b64);
      }
    }
    return { chunks };
  } catch (err) {
    return { chunks: [], error: String(err) };
  }
});
