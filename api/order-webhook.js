import crypto from 'crypto';
import { resolveVipPlan, generateBzkKey, sendVipLicenseEmail } from './_vipHelper.js';

// Vercel Serverless Function: Unified Payment & VIP Delivery Handler
// Supports via rewrite / ?provider=...:
//   - /api/order-webhook     : Generic JSON webhook (Zapier, Make, custom)
//   - /api/shopier-callback  : Shopier OSB callback (provider=shopier-callback)
//   - /api/paytr-token       : PayTR iFrame token generator (provider=paytr-token, standby until env set)
//   - /api/paytr-callback    : PayTR payment callback (provider=paytr-callback)

const PLAN_PRICES_KURUS = {
  weekly: { amount: 4900, label: 'WINGMAN.GG Haftalık VIP (7 Gün)' },
  monthly: { amount: 14900, label: 'WINGMAN.GG Aylık VIP (30 Gün)' },
  annual: { amount: 99900, label: 'WINGMAN.GG Yıllık Pro (365 Gün)' },
  lifetime: { amount: 199900, label: 'WINGMAN.GG VIP Sınırsız' }
};

function parseBody(req) {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return Object.fromEntries(new URLSearchParams(req.body));
    }
  }
  return req.body || {};
}

async function handlePaytrToken(req, res) {
  const merchantId = (process.env.PAYTR_MERCHANT_ID || '').trim();
  const merchantKey = (process.env.PAYTR_MERCHANT_KEY || '').trim();
  const merchantSalt = (process.env.PAYTR_MERCHANT_SALT || '').trim();

  if (!merchantId || !merchantKey || !merchantSalt) {
    return res.status(200).json({
      ok: false,
      standby: true,
      message: 'PayTR entegrasyonu kurulu ancak şimdilik askıda (Shopier veya İtemSatış ile ödeme aktif).'
    });
  }

  if (req.method !== 'POST') {
    return res.status(200).json({ ok: true, standby: false, configured: true });
  }

  try {
    const body = parseBody(req);
    const planId = String(body.planId || 'monthly').toLowerCase();
    const plan = PLAN_PRICES_KURUS[planId] || PLAN_PRICES_KURUS.monthly;
    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ ok: false, error: 'Geçerli bir e-posta adresi gerekli.' });
    }

    const userIp = String(req.headers['x-forwarded-for'] || '127.0.0.1').split(',')[0].trim();
    const merchantOid = `WGM${Date.now()}${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const paymentAmount = plan.amount;
    const userBasket = Buffer.from(
      JSON.stringify([[`${plan.label}|${planId}`, (paymentAmount / 100).toFixed(2), 1]])
    ).toString('base64');
    const noInstallment = '0';
    const maxInstallment = '0';
    const currency = 'TL';
    const testMode = (process.env.PAYTR_TEST_MODE || '0').trim();

    const hashStr = `${merchantId}${userIp}${merchantOid}${email}${paymentAmount}${userBasket}${noInstallment}${maxInstallment}${currency}${testMode}`;
    const paytrToken = crypto
      .createHmac('sha256', merchantKey)
      .update(`${hashStr}${merchantSalt}`)
      .digest('base64');

    const hostOrigin = `https://${req.headers.host || 'wingman-gg.vercel.app'}`;
    const form = new URLSearchParams({
      merchant_id: merchantId,
      user_ip: userIp,
      merchant_oid: merchantOid,
      email,
      payment_amount: String(paymentAmount),
      paytr_token: paytrToken,
      user_basket: userBasket,
      debug_on: testMode === '1' ? '1' : '0',
      no_installment: noInstallment,
      max_installment: maxInstallment,
      user_name: String(body.userName || 'WINGMAN Oyuncusu'),
      user_address: 'Dijital Teslimat',
      user_phone: String(body.phone || '05000000000'),
      merchant_ok_url: `${hostOrigin}/?view=premium&payment=success&oid=${encodeURIComponent(merchantOid)}`,
      merchant_fail_url: `${hostOrigin}/?view=premium&payment=failed`,
      timeout_limit: '30',
      currency,
      test_mode: testMode
    });

    const resp = await fetch('https://www.paytr.com/odeme/api/get-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString()
    });
    const data = await resp.json();

    if (data?.status === 'success' && data?.token) {
      return res.status(200).json({
        ok: true,
        token: data.token,
        iframeUrl: `https://www.paytr.com/odeme/guvenli/${data.token}`,
        merchantOid
      });
    }
    return res.status(400).json({ ok: false, error: data?.reason || 'PayTR token alınamadı.' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'PayTR bağlantı hatası.' });
  }
}

async function handlePaytrCallback(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');

  const merchantKey = (process.env.PAYTR_MERCHANT_KEY || '').trim();
  const merchantSalt = (process.env.PAYTR_MERCHANT_SALT || '').trim();
  if (!merchantKey || !merchantSalt) {
    return res.status(503).send('PayTR standby - credentials not configured');
  }

  const body = parseBody(req);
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
    if (customerEmail) await sendVipLicenseEmail({ customerEmail, key, tierLabel });
  }

  res.setHeader('Content-Type', 'text/plain');
  return res.status(200).send('OK');
}

async function handleShopierCallback(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');

  const shopierSecret = (process.env.SHOPIER_API_SECRET || '').trim();
  const body = parseBody(req);
  const encodedRes = String(body.res || '').trim();
  const signature = String(body.signature || '').trim();

  if (!encodedRes || !signature) return res.status(400).send('missing parameters');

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
    if (status && status !== 'success') return res.status(200).send('success');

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

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Webhook-Secret');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const provider = String(req.query?.provider || '').toLowerCase();
  if (provider === 'paytr-token') return handlePaytrToken(req, res);
  if (provider === 'paytr-callback') return handlePaytrCallback(req, res);
  if (provider === 'shopier-callback') return handleShopierCallback(req, res);

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const webhookSecret = (process.env.WEBHOOK_SECRET || process.env.ADMIN_SECRET || '').trim();
  const providedSecret = String(
    req.headers['x-webhook-secret'] || req.query?.secret || req.body?.secret || ''
  ).trim();

  if (webhookSecret && providedSecret !== webhookSecret) {
    return res.status(403).json({ ok: false, error: 'Unauthorized webhook request.' });
  }

  const body = parseBody(req);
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
