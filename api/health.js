// Vercel Serverless Function: Production Health & Environment Diagnostics for WINGMAN.GG
// Never exposes secret values — only reports boolean configuration state.

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-cache, no-store, max-age=0, must-revalidate');

  const env = process.env;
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
    version: (env.APP_LATEST_VERSION || '1.0.0').trim(),
    host: req.headers.host || null,
    timestamp: new Date().toISOString(),
    checks
  });
}
