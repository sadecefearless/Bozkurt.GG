import crypto from 'crypto';

// Vercel Serverless Function: PayTR iFrame Payment Token (Standby / Ready for Production)
// Required Vercel Env Vars when activating PayTR:
//   - PAYTR_MERCHANT_ID
//   - PAYTR_MERCHANT_KEY
//   - PAYTR_MERCHANT_SALT
//   - PAYTR_TEST_MODE (optional: '1' for test, '0' for live)

const PLAN_PRICES_KURUS = {
  weekly: { amount: 4900, label: 'WINGMAN.GG Haftalık VIP (7 Gün)' },
  monthly: { amount: 14900, label: 'WINGMAN.GG Aylık VIP (30 Gün)' },
  annual: { amount: 99900, label: 'WINGMAN.GG Yıllık Pro (365 Gün)' },
  lifetime: { amount: 199900, label: 'WINGMAN.GG VIP Sınırsız' }
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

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
    const body = req.body || {};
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
