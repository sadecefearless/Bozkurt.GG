import crypto from 'crypto';

export function getRedisConfig(env = process.env) {
  const directPairs = [
    ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
    ['KV_REST_API_URL', 'KV_REST_API_TOKEN']
  ];
  for (const [uKey, tKey] of directPairs) {
    const url = (env[uKey] || '').trim().replace(/\/+$/, '');
    const token = (env[tKey] || '').trim();
    if (url && token) return { url, token };
  }

  // Fallback for custom-prefixed Vercel Marketplace integrations (e.g. SKY_KV_REST_API_URL)
  for (const key of Object.keys(env)) {
    if (key.endsWith('_REST_API_URL') || key.endsWith('_REDIS_REST_URL')) {
      const tokenKey = key.replace(/_URL$/, '_TOKEN');
      const url = (env[key] || '').trim().replace(/\/+$/, '');
      const token = (env[tokenKey] || '').trim();
      if (url && token) return { url, token };
    }
  }
  return { url: '', token: '' };
}

export function resolveVipPlan(rawPlanInput = 'MONTHLY') {
  const rawPlan = String(rawPlanInput || 'MONTHLY').toUpperCase();
  if (rawPlan.includes('DUO') || rawPlan.includes('ARKADAŞ') || rawPlan.includes('ARKADAS') || rawPlan.includes('2 KİŞİ')) {
    return { tierChar: 'D', tierLabel: 'Duo / 2 Arkadaş VIP (30 Gün)', days: 30 };
  }
  if (rawPlan.includes('QUARTER') || rawPlan.includes('3 AY') || rawPlan.includes('90 GÜN') || rawPlan.includes('90 GUN') || rawPlan.includes('SEZON')) {
    return { tierChar: 'Q', tierLabel: '3 Aylık Sezonluk VIP (90 Gün)', days: 90 };
  }
  if (rawPlan.includes('SEMI') || rawPlan.includes('6 AY') || rawPlan.includes('180 GÜN') || rawPlan.includes('180 GUN')) {
    return { tierChar: 'S', tierLabel: '6 Aylık VIP (180 Gün)', days: 180 };
  }
  if (rawPlan.includes('ANNUAL') || rawPlan.includes('YILLIK') || rawPlan.includes('YEAR') || rawPlan.includes('365')) {
    return { tierChar: 'Y', tierLabel: 'Yıllık Pro (365 Gün)', days: 365 };
  }
  if (rawPlan.includes('LIFETIME') || rawPlan.includes('SINIRSIZ') || rawPlan === 'VIP' || rawPlan.includes('ÖMÜR')) {
    return { tierChar: 'V', tierLabel: 'VIP Sınırsız (Ömür Boyu)', days: 3650 };
  }
  if (rawPlan.includes('WEEK') || rawPlan.includes('HAFTALIK')) {
    return { tierChar: 'W', tierLabel: 'Haftalık VIP (7 Gün)', days: 7 };
  }
  return { tierChar: 'M', tierLabel: 'Aylık VIP (30 Gün)', days: 30 };
}

export function generateBzkKey(tierChar = 'M') {
  const secret = (process.env.LICENSE_SECRET || 'BOZKURT_GG_MASTER_HMAC_2026').trim();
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

  return `BZK-${part1}-${part2}-${sig4}`;
}

export async function sendVipLicenseEmail({ customerEmail, key, tierLabel }) {
  const cleanEmail = String(customerEmail || '').trim().toLowerCase();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const mailFrom = (process.env.MAIL_FROM || 'WINGMAN.GG VIP <onboarding@resend.dev>').trim();

  if (!resendKey || !cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return false;
  }

  try {
    const mailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: mailFrom,
        to: [cleanEmail],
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
    return mailRes.ok;
  } catch {
    return false;
  }
}

const memVipVault = globalThis.__wingmanVipVault || (globalThis.__wingmanVipVault = new Map());

export async function redisGetJson(storageKey, fallbackMap = memVipVault) {
  const { url, token } = getRedisConfig();
  if (url && token) {
    try {
      const resp = await fetch(`${url}/get/${encodeURIComponent(storageKey)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resp.ok) {
        const json = await resp.json();
        if (json?.result) {
          return typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
        }
        return null;
      }
    } catch (_) {}
  }
  return fallbackMap?.get ? fallbackMap.get(storageKey) || null : null;
}

export async function redisSetJson(storageKey, value, fallbackMap = memVipVault, ttlSeconds = 0) {
  if (fallbackMap?.set) fallbackMap.set(storageKey, value);
  const { url, token } = getRedisConfig();
  if (url && token) {
    try {
      const suffix = ttlSeconds > 0 ? `?EX=${Math.floor(ttlSeconds)}` : '';
      await fetch(`${url}/set/${encodeURIComponent(storageKey)}${suffix}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(value)
      });
    } catch (_) {}
  }
}

export async function recordPaidVipOrder({
  orderId = '',
  paymentId = '',
  planId = 'monthly',
  tierLabel = 'Aylık VIP (30 Gün)',
  days = 30,
  key = '',
  email = '',
  hwid = '',
  ip = '',
  priceText = '',
  source = 'shopier'
}) {
  const cleanKey = String(key || '').trim().toUpperCase();
  if (!cleanKey) return null;
  const cleanEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim().toLowerCase())
    ? String(email).trim().toLowerCase()
    : '';
  const cleanHwid = String(hwid || '').trim().slice(0, 64);
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const expiresAt = now + (Number(days) || 30) * 24 * 60 * 60 * 1000;

  // 1) Pre-bind license record (same key format as api/license.js)
  const licKey = `bozkurt:lic:${cleanKey}`;
  const existingLic = await redisGetJson(licKey);
  if (!existingLic) {
    const devices = cleanHwid
      ? [{ hwid: cleanHwid, deviceType: 'desktop', ip: ip || '', googleEmail: cleanEmail, linkedAt: nowIso }]
      : [];
    await redisSetJson(licKey, {
      key: cleanKey,
      primaryHwid: cleanHwid || '',
      primaryIp: ip || '',
      primaryGoogleEmail: cleanEmail,
      devices,
      orderId,
      autoBound: true,
      updatedAt: nowIso
    });
  }

  // 2) Append to Order History (by email & by HWID) for Tracker.gg-style auto-sync & Siparişlerim
  const orderEntry = {
    orderId: orderId || `ORD-${now}`,
    paymentId: paymentId || '',
    planId: String(planId || 'monthly').toLowerCase(),
    tierLabel,
    days: Number(days) || 30,
    key: cleanKey,
    email: cleanEmail,
    hwid: cleanHwid,
    priceText: priceText || '',
    source,
    createdAt: now,
    expiresAt
  };

  const targets = [];
  if (cleanEmail) targets.push(`wingman:orders:email:${cleanEmail}`);
  if (cleanHwid) targets.push(`wingman:orders:hwid:${cleanHwid}`);

  for (const listKey of targets) {
    const prev = await redisGetJson(listKey);
    const list = Array.isArray(prev) ? prev : [];
    const filtered = list.filter((item) => item?.key !== cleanKey);
    const next = [orderEntry, ...filtered].slice(0, 25);
    await redisSetJson(listKey, next);
  }

  return orderEntry;
}

export async function getVipOrdersForUser({ email = '', hwid = '' }) {
  const cleanEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim().toLowerCase())
    ? String(email).trim().toLowerCase()
    : '';
  const cleanHwid = String(hwid || '').trim().slice(0, 64);

  const byKey = new Map();
  const keysToRead = [];
  if (cleanEmail) keysToRead.push(`wingman:orders:email:${cleanEmail}`);
  if (cleanHwid) keysToRead.push(`wingman:orders:hwid:${cleanHwid}`);

  for (const storageKey of keysToRead) {
    const list = await redisGetJson(storageKey);
    if (Array.isArray(list)) {
      for (const item of list) {
        if (item?.key && !byKey.has(item.key)) {
          byKey.set(item.key, item);
        }
      }
    }
  }

  return Array.from(byKey.values()).sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
}
