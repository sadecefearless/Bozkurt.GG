// Vercel Serverless Function: Secure Google Gemini Chat & Live Voice (TTS) Proxy
// Keeps GEMINI_API_KEY secret on server for public Web & Desktop releases!
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on server.' });
  }

  try {
    const { mode = 'chat', text = '', voiceName = 'Puck', statsSummary = '' } = req.body || {};
    const cleanText = String(text || '').trim().slice(0, 600);
    if (!cleanText) return res.status(400).json({ error: 'Text is required.' });

    if (mode === 'tts') {
      const upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Enerjik, samimi ve canlı bir Türk e-spor koçu gibi doğal tonlamayla oku: ${cleanText}` }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName } }
              }
            }
          })
        }
      );
      const data = await upstream.json();
      return res.status(upstream.status).json(data);
    }

    // Default: Gemini 2.5 Flash Esports Coach Chat
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Sen BOZKURT.GG'nin samimi, enerjik Türk e-spor koçusun ("kanka" diye hitap et, kısa ve net 2-3 cümle taktik ver). Oyuncu verisi: [${String(statsSummary).slice(0, 400)}]. Oyuncunun sorusu: ${cleanText}`
                }
              ]
            }
          ]
        })
      }
    );
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({ error: 'Gemini proxy request failed.' });
  }
}
