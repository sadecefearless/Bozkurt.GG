import crypto from 'crypto';

// Vercel Serverless Function: Instant Automated VIP Key Delivery Webhook
// Compatible with Shopier, PayTR, Iyzico, LemonSqueezy, Zapier, Make.com or custom checkout callbacks.
// Env vars on Vercel:
//   - LICENSE_SECRET   : Same secret used by api/license.js
//   - WEBHOOK_SECRET   : Secret token checked via header `X-Webhook-Secret` or query `?secret=...`
//   - RESEND_API_KEY   : Optional (free 3,000 emails/mo at resend.com) for automatic email delivery
//   - MAIL_FROM        : Optional sender (default: 'BOZKURT.GG VIP <onboarding@resend.dev>')

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Webhook-Secret');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const webhookSecret = (process.env.WEBHOOK_SECRET || process.env.ADMIN_SECRET || '').trim();
  const providedSecret = String(
    req.headers['x-webhook-secret'] || req.query?.secret || req.body?.secret || ''
  ).trim();

  if (webhookSecret && providedSecret !== webhookSecret) {
    return res.status(403).json({ ok: false, error: 'Unauthorized webhook request.' });
  }

  const secret = (process.env.LICENSE_SECRET || 'BOZKURT_GG_MASTER_HMAC_2026').trim();
  const body = req.body || {};

  // Extract customer email & purchased plan from flexible webhook payloads
  const customerEmail = String(
    body.email || body.buyer_email || body.customer_email || body.data?.attributes?.user_email || ''
  )
    .trim()
    .toLowerCase();
  const rawPlan = String(
    body.tier || body.plan || body.product_name || body.data?.attributes?.first_order_item?.product_name || 'MONTHLY'
  ).toUpperCase();

  let tierChar = 'M';
  let tierLabel = 'Aylık VIP (30 Gün)';
  let days = 30;
  if (rawPlan.includes('WEEK') || rawPlan.includes('HAFTALIK')) {
    tierChar = 'W';
    tierLabel = 'Haftalık VIP (7 Gün)';
    days = 7;
  } else if (rawPlan.includes('MONTH') || rawPlan.includes('AYLIK')) {
    tierChar = 'M';
    tierLabel = 'Aylık VIP (30 Gün)';
    days = 30;
  } else if (rawPlan.includes('ANNUAL') || rawPlan.includes('YILLIK') || rawPlan.includes('YEAR')) {
    tierChar = 'Y';
    tierLabel = 'Yıllık Pro (365 Gün)';
    days = 365;
  } else if (rawPlan.includes('LIFETIME') || rawPlan.includes('SINIRSIZ') || rawPlan === 'VIP') {
    tierChar = 'V';
    tierLabel = 'VIP Sınırsız (Ömür Boyu)';
    days = 3650;
  }

  // Generate sleek cryptographic BZK-XXXX-XXXX-XXXX key
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const randChars = (len) =>
    Array.from(crypto.randomBytes(len), (b) => alphabet[b % alphabet.length]).join('');
  const part1 = `${tierChar}${randChars(3)}`;
  const part2 = randChars(4);
  const sig4 = crypto
    .createHmac('sha256', secret)
    .update(`BZK-${part1}-${part2}`)
    .digest('hex')
    .slice(0, 4)
    .toUpperCase();
  const key = `BZK-${part1}-${part2}-${sig4}`;

  // Optional automatic instant email delivery via Resend API
  let emailSent = false;
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const mailFrom = (process.env.MAIL_FROM || 'WINGMAN.GG VIP <onboarding@resend.dev>').trim();

  if (resendKey && customerEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    try {
      const mailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: mailFrom,
          to: [customerEmail],
          subject: `🦅 WINGMAN.GG ${tierLabel} Kodunuz Hazır!`,
          html: `
            <div style="font-family:Segoe UI,sans-serif;background:#07090e;color:#f8fafc;padding:32px;border-radius:16px;max-width:520px;margin:auto;">
              <h2 style="color:#facc15;margin:0 0 12px;">🦅 WINGMAN.GG VIP Siparişiniz Onaylandı!</h2>
              <p style="color:#cbd5e1;font-size:14px;">Satın aldığınız <strong>${tierLabel}</strong> lisans kodunuz aşağıdadır:</p>
              <div style="background:#0e131e;border:1px solid #facc15;border-radius:12px;padding:18px;text-align:center;font-family:Consolas,monospace;font-size:24px;font-weight:900;color:#facc15;letter-spacing:2px;margin:20px 0;">
                ${key}
              </div>
              <p style="color:#94a3b8;font-size:13px;line-height:1.6;">
                WINGMAN.GG uygulamasında <strong>Premium / VIP</strong> sekmesine girip bu kodu etkinleştirebilirsiniz.
                Aynı Wi-Fi ağı veya aynı Google hesabıyla hem bilgisayarınızda hem telefonunuzda kullanabilirsiniz.
              </p>
            </div>
          `
        })
      });
      emailSent = mailRes.ok;
    } catch (_) {}
  }

  return res.status(200).json({
    ok: true,
    key,
    tier: tierLabel,
    days,
    customerEmail: customerEmail || null,
    emailSent,
    message: `WINGMAN.GG ${tierLabel} kodu otomatik olarak üretildi!`
  });
}
