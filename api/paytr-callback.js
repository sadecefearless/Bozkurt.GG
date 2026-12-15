import crypto from 'crypto';
import { resolveVipPlan, generateBzkKey, sendVipLicenseEmail } from './_vipHelper.js';

// Vercel Serverless Function: PayTR Notification Callback (Standby / Ready)
// Set PayTR "Bildirim URL": https://wingman-gg.vercel.app/api/paytr-callback

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');

  const merchantKey = (process.env.PAYTR_MERCHANT_KEY || '').trim();
  const merchantSalt = (process.env.PAYTR_MERCHANT_SALT || '').trim();

  if (!merchantKey || !merchantSalt) {
    return res.status(503).send('PayTR standby - credentials not configured');
  }

  const body = typeof req.body === 'string'
    ? Object.fromEntries(new URLSearchParams(req.body))
    : (req.body || {});

  const merchantOid = String(body.merchant_oid || '');
  const status = String(body.status || '');
  const totalAmount = String(body.total_amount || '');
  const receivedHash = String(body.hash || '');

  const expectedHash = crypto
    .createHmac('sha256', merchantKey)
    .update(`${merchantOid}${merchantSalt}${status}${totalAmount}`)
    .digest('base64');

  if (!receivedHash || receivedHash !== expectedHash) {
    return res.status(403).send('PAYTR notification failed: bad hash');
  }

  if (status === 'success') {
    const amountNum = parseInt(totalAmount, 10) || 0;
    let planHint = 'MONTHLY';
    if (amountNum >= 180000) planHint = 'LIFETIME';
    else if (amountNum >= 85000) planHint = 'ANNUAL';
    else if (amountNum <= 7000) planHint = 'WEEKLY';

    const { tierChar, tierLabel } = resolveVipPlan(planHint);
    const key = generateBzkKey(tierChar);
    const customerEmail = String(body.email || '').trim().toLowerCase();
    if (customerEmail) {
      await sendVipLicenseEmail({ customerEmail, key, tierLabel });
    }
  }

  res.setHeader('Content-Type', 'text/plain');
  return res.status(200).send('OK');
}
