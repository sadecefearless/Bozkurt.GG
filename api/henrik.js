// Vercel Serverless Function: Secure HenrikDev API Proxy for BOZKURT.GG (Web + Desktop)
// Keeps HENRIK_API_KEY secret on server so it is NEVER exposed in client bundles!
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const apiKey = (process.env.HENRIK_API_KEY || process.env.VITE_HENRIK_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'HENRIK_API_KEY environment variable is not set on server.' });
  }

  const rawPath = req.query?.path;
  if (!rawPath || typeof rawPath !== 'string' || !rawPath.startsWith('/valorant/')) {
    return res.status(400).json({ error: 'Invalid API path.' });
  }

  try {
    const upstream = await fetch(`https://api.henrikdev.xyz${rawPath}`, {
      headers: { Authorization: apiKey }
    });
    const text = await upstream.text();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    return res.status(upstream.status).send(text);
  } catch (err) {
    return res.status(502).json({ error: 'Upstream HenrikDev API request failed.' });
  }
}
