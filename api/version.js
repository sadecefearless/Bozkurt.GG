// Vercel Serverless Function: Desktop App Version & Direct Update Feed for WINGMAN.GG
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const latestVersion = (process.env.APP_LATEST_VERSION || '1.0.0').trim();
  const downloadUrl = (
    process.env.VITE_DOWNLOAD_URL ||
    'https://lpuq6zaujr3r5ivd.public.blob.vercel-storage.com/WINGMAN.GG%20Setup%201.0.0.exe?download=1'
  ).trim();

  res.setHeader('Cache-Control', 'no-cache, no-store, max-age=0, must-revalidate');
  return res.status(200).json({
    ok: true,
    version: latestVersion,
    downloadUrl,
    releaseNotes: 'WINGMAN.GG v1.0.0 — Global Esports Analytics, Canlı Web/Desktop Otomatik Senkronizasyon, LoL LCU Companion, Alt+B Overlay ve AI Koç.'
  });
}
