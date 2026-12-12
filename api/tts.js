// Vercel Serverless Function: Real Google Natural Turkish TTS proxy for Web
export default async function handler(req, res) {
  const q = String(req.query?.q || '').trim().slice(0, 180);
  if (!q) return res.status(400).json({ error: 'Missing text query' });
  try {
    const upstream = await fetch(
      `https://translate.google.com/translate_tts?ie=UTF-8&tl=tr&client=tw-ob&q=${encodeURIComponent(q)}`,
      { headers: { 'User-Agent': 'Mozilla/5.0' } }
    );
    if (!upstream.ok) return res.status(upstream.status).end();
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 's-maxage=3600');
    return res.status(200).send(buf);
  } catch {
    return res.status(502).end();
  }
}
