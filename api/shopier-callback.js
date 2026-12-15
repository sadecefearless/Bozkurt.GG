import crypto from 'crypto';
import { resolveVipPlan, generateBzkKey, sendVipLicenseEmail } from './_vipHelper.js';

// Vercel Serverless Function: Shopier OSB (Otomatik Sipariş Bildirimi) Callback
// Set Shopier OSB Callback URL to: https://wingman-gg.vercel.app/api/shopier-callback
// Vercel Env Vars:
//   - SHOPIER_API_SECRET : Shopier OSB gizli anahtarı
//   - LICENSE_SECRET     : api/license.js ile aynı gizli anahtar
//   - RESEND_API_KEY     : Alıcıya otomatik e-posta ile kod göndermek için (opsiyonel)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');

  const shopierSecret = (process.env.SHOPIER_API_SECRET || '').trim();
  const body = typeof req.body === 'string'
    ? Object.fromEntries(new URLSearchParams(req.body))
    : (req.body || {});

  const encodedRes = String(body.res || '').trim();
  const signature = String(body.signature || '').trim();

  if (!encodedRes || !signature) {
    return res.status(400).send('missing parameters');
  }

  if (shopierSecret) {
    const expectedSig = crypto
      .createHmac('sha256', shopierSecret)
      .update(encodedRes)
      .digest('hex');
    if (expectedSig.toLowerCase() !== signature.toLowerCase()) {
      return res.status(403).send('invalid signature');
    }
  }

  try {
    const decodedJson = JSON.parse(Buffer.from(encodedRes, 'base64').toString('utf8'));
    const status = String(decodedJson?.status || '').toLowerCase();
    if (status && status !== 'success') {
      return res.status(200).send('success');
    }

    const customerEmail = String(decodedJson?.email || '').trim().toLowerCase();
    const productName = String(decodedJson?.productname || decodedJson?.product_name || 'MONTHLY');
    const { tierChar, tierLabel } = resolveVipPlan(productName);
    const key = generateBzkKey(tierChar);

    await sendVipLicenseEmail({ customerEmail, key, tierLabel });

    res.setHeader('Content-Type', 'text/plain');
    return res.status(200).send('success');
  } catch {
    return res.status(400).send('invalid payload');
  }
}
