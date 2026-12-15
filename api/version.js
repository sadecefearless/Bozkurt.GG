// Vercel Serverless Function: Desktop App Version, Update Feed & Health Diagnostics for WINGMAN.GG
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  res.setHeader('Cache-Control', 'no-cache, no-store, max-age=0, must-revalidate');

  const env = process.env;
  const latestVersion = (env.APP_LATEST_VERSION || '1.0.0').trim();

  if (req.query?.health === '1') {
    const checks = {
      henrikApi: Boolean((env.HENRIK_API_KEY || env.VITE_HENRIK_API_KEY || '').trim()),
      riotLolApi: Boolean((env.RIOT_API_KEY || env.VITE_RIOT_API_KEY || '').trim()),
      geminiAi: Boolean((env.GEMINI_API_KEY || env.VITE_GEMINI_API_KEY || '').trim()),
      licenseSecret: Boolean((env.LICENSE_SECRET || '').trim()),
      upstashRedis: Boolean((env.UPSTASH_REDIS_REST_URL || '').trim() && (env.UPSTASH_REDIS_REST_TOKEN || '').trim()),
      shopierOsb: Boolean((env.SHOPIER_API_SECRET || '').trim()),
      paytrLive: Boolean(
        (env.PAYTR_MERCHANT_ID || '').trim() &&
        (env.PAYTR_MERCHANT_KEY || '').trim() &&
        (env.PAYTR_MERCHANT_SALT || '').trim()
      ),
      resendEmail: Boolean((env.RESEND_API_KEY || '').trim())
    };
    return res.status(200).json({
      ok: true,
      service: 'WINGMAN.GG',
      version: latestVersion,
      host: req.headers.host || null,
      timestamp: new Date().toISOString(),
      checks
    });
  }

  const downloadUrl = (
    env.VITE_DOWNLOAD_URL ||
    'https://lpuq6zaujr3r5ivd.public.blob.vercel-storage.com/WINGMAN.GG%20Setup%201.0.0.exe?download=1'
  ).trim();

  return res.status(200).json({
    ok: true,
    version: latestVersion,
    downloadUrl,
    releaseNotes: 'WINGMAN.GG v1.0.0 — Global Esports Analytics, Canlı Web/Desktop Otomatik Senkronizasyon, LoL LCU Companion, Alt+B Overlay ve AI Koç.'
  });
}
