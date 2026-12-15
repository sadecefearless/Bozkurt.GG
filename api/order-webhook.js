import { resolveVipPlan, generateBzkKey, sendVipLicenseEmail } from './_vipHelper.js';

// Vercel Serverless Function: Instant Automated VIP Key Delivery Webhook
// Compatible with Shopier, PayTR, Iyzico, LemonSqueezy, Zapier, Make.com or custom checkout callbacks.
// Env vars on Vercel:
//   - LICENSE_SECRET   : Same secret used by api/license.js
//   - WEBHOOK_SECRET   : Secret token checked via header `X-Webhook-Secret` or query `?secret=...`
//   - RESEND_API_KEY   : Optional (free 3,000 emails/mo at resend.com) for automatic email delivery
//   - MAIL_FROM        : Optional sender (default: 'WINGMAN.GG VIP <onboarding@resend.dev>')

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

  const body = req.body || {};
  const customerEmail = String(
    body.email || body.buyer_email || body.customer_email || body.data?.attributes?.user_email || ''
  )
    .trim()
    .toLowerCase();
  const rawPlan = String(
    body.tier || body.plan || body.product_name || body.data?.attributes?.first_order_item?.product_name || 'MONTHLY'
  ).toUpperCase();

  const { tierChar, tierLabel, days } = resolveVipPlan(rawPlan);
  const key = generateBzkKey(tierChar);
  const emailSent = await sendVipLicenseEmail({ customerEmail, key, tierLabel });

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
