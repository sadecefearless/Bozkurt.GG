// Vercel Serverless Function: Desktop App Version & Direct Update Feed for WINGMAN.GG
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const latestVersion = (process.env.APP_LATEST_VERSION || '1.0.0').trim();
  const downloadUrl = (
    process.env.VITE_DOWNLOAD_URL ||
    'https://jlvn7acudzyvhkuu.public.blob.vercel-storage.com/BOZKURT.GG%20Setup%201.0.0.exe?download=1'
  ).trim();

  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  return res.status(200).json({
    ok: true,
    version: latestVersion,
    downloadUrl,
    releaseNotes: 'WINGMAN.GG v1.0.0 — Global Esports Analytics, LoL LCU Companion, Alt+B Overlay ve Sesli AI Koç.'
  });
}
