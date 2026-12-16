import crypto from 'crypto';
import { getRedisConfig, resolveVipPlan, generateBzkKey, sendVipLicenseEmail } from './_vipHelper.js';

// Vercel Serverless Function: Unified Payment & VIP Delivery Handler
// Supports via rewrite / ?provider=...:
//   - /api/order-webhook     : Generic JSON webhook (Zapier, Make, custom)
//   - /api/shopier-callback  : Shopier OSB callback (provider=shopier-callback)
//   - /api/paytr-token       : PayTR iFrame token generator (provider=paytr-token, standby until env set)
//   - /api/paytr-callback    : PayTR payment callback (provider=paytr-callback)

const PLAN_PRICES_KURUS = {
  monthly: { amount: 7000, label: 'WINGMAN.GG Aylık VIP (30 Gün)' },
  duo: { amount: 11000, label: 'WINGMAN.GG Duo / 2 Arkadaş VIP (30 Gün)' },
  quarterly: { amount: 17000, label: 'WINGMAN.GG 3 Aylık Sezonluk VIP (90 Gün)' },
  semiannual: { amount: 21000, label: 'WINGMAN.GG 6 Aylık VIP (180 Gün)' },
  annual: { amount: 29000, label: 'WINGMAN.GG Yıllık Pro (365 Gün)' },
  lifetime: { amount: 49000, label: 'WINGMAN.GG VIP Sınırsız' }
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
    if (amountNum >= 40000) planHint = 'LIFETIME';
    else if (amountNum >= 25000) planHint = 'ANNUAL';
    else if (amountNum >= 19500) planHint = 'SEMIANNUAL';
    else if (amountNum >= 14500) planHint = 'QUARTERLY';
    else if (amountNum >= 9500) planHint = 'DUO';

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
    const firstListProduct = Array.isArray(decodedJson?.productlist) ? decodedJson.productlist[0] : null;
    const rawName = String(
      firstListProduct?.name ||
      firstListProduct?.title ||
      decodedJson?.productname ||
      decodedJson?.product_name ||
      ''
    ).trim();
    const priceVal = parseFloat(decodedJson?.price || decodedJson?.total_order_value || '0') || 0;

    let planHint = rawName;
    if (!planHint || (!/duo|arkadaş|arkadas|quarter|3\s*ay|semi|6\s*ay|month|ayl|annual|yıl|year|lifetime|sınırsız|week|hafta/i.test(planHint) && priceVal > 0)) {
      if (priceVal <= 90) planHint = 'MONTHLY';
      else if (priceVal <= 140) planHint = 'DUO';
      else if (priceVal <= 190) planHint = 'QUARTERLY';
      else if (priceVal <= 250) planHint = 'SEMIANNUAL';
      else if (priceVal <= 390) planHint = 'ANNUAL';
      else planHint = 'LIFETIME';
    }

    const { tierChar, tierLabel } = resolveVipPlan(planHint);
    const tierCfg = STOCK_POOL_TIERS.find((t) => t.tierChar === tierChar) || STOCK_POOL_TIERS[1];

    // Pull key from auto-replenishing Redis pool (alerts & refills at <25)
    const { keys } = await ensureAndReplenishTier(tierCfg, 1, TARGET_POOL_SIZE, false);
    const key = keys.shift() || generateBzkKey(tierChar);
    await savePoolKeys(tierCfg.id, keys);
    const afterPool = await ensureAndReplenishTier(tierCfg, MIN_POOL_THRESHOLD, TARGET_POOL_SIZE, true);

    const emailSent = await sendVipLicenseEmail({ customerEmail, key, tierLabel });

    // Notify admin via Discord + Telegram immediately on sale
    const saleText = `🎉 YENİ SHOPİER VIP SATIŞI!\n• Paket: ${tierLabel}\n• Alıcı: ${customerEmail || 'Belirtilmedi'}\n• Teslim Edilen Kod: ${key}\n• Otomatik Mail: ${emailSent ? '✅ Gönderildi' : '❌ RESEND_API_KEY yok (elle gönder)'}\n• Kalan Havuz Stoğu: ${afterPool.keys.length}`;
    await sendLowStockAlert({
      tierCfg,
      countBefore: afterPool.keys.length,
      countAfter: afterPool.keys.length,
      added: 0,
      customText: saleText,
      customTitle: '🎉 Yeni Shopier VIP Satışı!'
    });

    res.setHeader('Content-Type', 'text/plain');
    return res.status(200).send('success');
  } catch {
    return res.status(400).send('invalid payload');
  }
}

const STOCK_POOL_TIERS = [
  { id: 'monthly', tierChar: 'M', label: 'Aylık VIP (30 Gün)' },
  { id: 'duo', tierChar: 'D', label: 'Duo / 2 Arkadaş VIP (30 Gün)' },
  { id: 'quarterly', tierChar: 'Q', label: '3 Aylık Sezonluk VIP (90 Gün)' },
  { id: 'semiannual', tierChar: 'S', label: '6 Aylık VIP (180 Gün)' },
  { id: 'annual', tierChar: 'Y', label: 'Yıllık Pro (365 Gün)' },
  { id: 'lifetime', tierChar: 'V', label: 'VIP Sınırsız (Ömür Boyu)' }
];
const MIN_POOL_THRESHOLD = 25;
const TARGET_POOL_SIZE = 100;
const memStockPool = globalThis.__wingmanStockPool || (globalThis.__wingmanStockPool = {});

async function readPoolKeys(tierId) {
  const { url, token } = getRedisConfig();
  const storageKey = `wingman:pool:${tierId}`;
  if (url && token) {
    try {
      const resp = await fetch(`${url}/get/${encodeURIComponent(storageKey)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resp.ok) {
        const json = await resp.json();
        if (json?.result) {
          const parsed = typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
          if (Array.isArray(parsed)) return parsed;
        }
        return [];
      }
    } catch (_) {}
  }
  return Array.isArray(memStockPool[storageKey]) ? memStockPool[storageKey] : [];
}

async function savePoolKeys(tierId, list) {
  const { url, token } = getRedisConfig();
  const storageKey = `wingman:pool:${tierId}`;
  memStockPool[storageKey] = list;
  if (url && token) {
    try {
      await fetch(`${url}/set/${encodeURIComponent(storageKey)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(list)
      });
    } catch (_) {}
  }
}

async function sendTelegramWithAutoDiscovery(tgToken, configuredChatId, textMsg) {
  const sendTo = async (chatId) => {
    const r = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: textMsg })
    });
    return { ok: r.ok, status: r.status, detail: r.ok ? 'sent' : await r.text() };
  };

  // Try configured chat ID first (cleaned of stray whitespace/quotes)
  const cleanConfigured = String(configuredChatId || '').replace(/["'\s]/g, '');
  if (cleanConfigured) {
    const firstTry = await sendTo(cleanConfigured);
    if (firstTry.ok) return { channel: 'telegram', ...firstTry };
  }

  // Fallback 1: check cached discovered chat_id in Redis
  const { url: redisUrl, token: redisToken } = getRedisConfig();
  if (redisUrl && redisToken) {
    try {
      const cacheRes = await fetch(`${redisUrl}/get/${encodeURIComponent('wingman:tg:chat_id')}`, {
        headers: { Authorization: `Bearer ${redisToken}` }
      });
      if (cacheRes.ok) {
        const cacheJson = await cacheRes.json();
        const cachedId = String(cacheJson?.result || '').trim();
        if (cachedId && cachedId !== cleanConfigured) {
          const cachedTry = await sendTo(cachedId);
          if (cachedTry.ok) return { channel: 'telegram', ...cachedTry, autoDiscoveredChatId: cachedId };
        }
      }
    } catch (_) {}
  }

  // Fallback 2: call Telegram getUpdates to find whoever recently pressed /start on this bot
  let updatesFound = 0;
  try {
    const updRes = await fetch(`https://api.telegram.org/bot${tgToken}/getUpdates?limit=20`);
    if (updRes.ok) {
      const updJson = await updRes.json();
      const updates = Array.isArray(updJson?.result) ? updJson.result : [];
      updatesFound = updates.length;
      const candidateChats = updates
        .map((u) => u?.message?.chat?.id ?? u?.edited_message?.chat?.id ?? u?.my_chat_member?.chat?.id)
        .filter((id) => id !== undefined && id !== null)
        .reverse();

      for (const cid of candidateChats) {
        const retry = await sendTo(String(cid));
        if (retry.ok) {
          if (redisUrl && redisToken) {
            try {
              await fetch(`${redisUrl}/set/${encodeURIComponent('wingman:tg:chat_id')}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${redisToken}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(String(cid))
              });
            } catch (_) {}
          }
          return { channel: 'telegram', ...retry, autoDiscoveredChatId: String(cid) };
        }
      }
    }
  } catch (_) {}

  // Still failing: fetch getMe to identify which @bot_username this token belongs to
  let botUsername = null;
  try {
    const meRes = await fetch(`https://api.telegram.org/bot${tgToken}/getMe`);
    if (meRes.ok) {
      const meJson = await meRes.json();
      botUsername = meJson?.result?.username ? `@${meJson.result.username}` : null;
    }
  } catch (_) {}

  return {
    channel: 'telegram',
    ok: false,
    status: 400,
    botUsername,
    updatesFound,
    configuredChatIdLen: cleanConfigured.length,
    detail: botUsername
      ? `${botUsername} botuna henüz /start atılmamış veya TELEGRAM_CHAT_ID hatalı. Telegram'da ${botUsername} botunu açıp /start yaz.`
      : 'TELEGRAM_BOT_TOKEN geçersiz görünüyor (@BotFather tokenını kontrol et).'
  };
}

async function sendLowStockAlert({
  tierCfg,
  countBefore,
  countAfter,
  added,
  isTest = false,
  includeDetails = false,
  customText = '',
  customTitle = ''
}) {
  const discordUrl = (process.env.ADMIN_DISCORD_WEBHOOK || '').trim();
  const discordUserId = (process.env.ADMIN_DISCORD_USER_ID || '').replace(/[<@!>\s]/g, '');
  const tgToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const tgChatId = (process.env.TELEGRAM_CHAT_ID || '').trim();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const adminEmail = (process.env.ADMIN_NOTIFY_EMAIL || '').trim();
  const mailFrom = (process.env.MAIL_FROM || 'WINGMAN.GG Stok <onboarding@resend.dev>').trim();

  const textMsg = customText
    ? customText
    : isTest
    ? `✅ WINGMAN.GG Stok Bildirim Testi: Bildirim kanalınız aktif! Havuz 25 kodun altına düştüğünde otomatik +100 kod üretilip size buradan haber verilecek.`
    : `⚠️ WINGMAN.GG Stok Uyarısı: "${tierCfg.label}" paketinde kalan VIP kodu ${countBefore} adede düştü! Sistem otomatik olarak +${added} yeni kod üretip stoğu ${countAfter} adede çıkardı — bilginiz olsun.`;

  const jobs = [];
  if (discordUrl.startsWith('https://discord.com/api/webhooks/')) {
    const mentionPrefix = /^\d{15,22}$/.test(discordUserId) ? `<@${discordUserId}> ` : '';
    const embedTitle = customTitle || (isTest ? '✅ Stok Bildirim Testi' : '⚠️ VIP Stok Azaldı — Otomatik Yenilendi!');
    jobs.push(
      fetch(discordUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'WINGMAN.GG Stok Botu',
          content: mentionPrefix ? `${mentionPrefix}${customTitle || (isTest ? 'Bildirim testi başarılı!' : 'VIP stok azaldı, otomatik yenilendi!')}` : undefined,
          allowed_mentions: /^\d{15,22}$/.test(discordUserId) ? { users: [discordUserId] } : undefined,
          embeds: [
            {
              title: embedTitle,
              description: textMsg,
              color: customTitle ? 3066993 : isTest ? 3447003 : 15844367,
              fields: isTest || customText
                ? []
                : [
                    { name: 'Paket', value: tierCfg.label, inline: true },
                    { name: 'Kalan', value: `${countBefore} kod`, inline: true },
                    { name: 'Yeni Stok', value: `${countAfter} kod (+${added})`, inline: true }
                  ],
              timestamp: new Date().toISOString()
            }
          ]
        })
      }).then(async (r) => ({ channel: 'discord', ok: r.ok, status: r.status, detail: r.ok ? 'sent' : await r.text() }))
    );
  }

  if (tgToken) {
    jobs.push(sendTelegramWithAutoDiscovery(tgToken, tgChatId, textMsg));
  }

  if (resendKey && adminEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    jobs.push(
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: mailFrom,
          to: [adminEmail],
          subject: isTest ? '✅ WINGMAN.GG Stok Bildirim Testi' : `⚠️ ${tierCfg.label} Stok Yenilendi (${countBefore} → ${countAfter})`,
          html: `<p style="font-family:Segoe UI,sans-serif;font-size:15px;">${textMsg}</p>`
        })
      }).then(async (r) => ({ channel: 'email', ok: r.ok, status: r.status, detail: r.ok ? 'sent' : await r.text() }))
    );
  }

  const settled = jobs.length > 0 ? await Promise.allSettled(jobs) : [];
  const results = settled.map((s) => (s.status === 'fulfilled' ? s.value : { ok: false, detail: String(s.reason) }));
  return includeDetails ? results : results.filter((r) => r.ok).length;
}

async function ensureAndReplenishTier(
  tierCfg,
  minCount = MIN_POOL_THRESHOLD,
  targetCount = TARGET_POOL_SIZE,
  notifyOnReplenish = true
) {
  const current = await readPoolKeys(tierCfg.id);
  const countBefore = current.length;
  const existingSet = new Set(current);
  let replenished = 0;
  let notifiedChannels = 0;
  if (countBefore < minCount) {
    while (current.length < targetCount) {
      const candidate = generateBzkKey(tierCfg.tierChar);
      if (!existingSet.has(candidate)) {
        existingSet.add(candidate);
        current.push(candidate);
        replenished++;
      }
    }
    await savePoolKeys(tierCfg.id, current);
    if (notifyOnReplenish && countBefore > 0 && replenished > 0) {
      notifiedChannels = await sendLowStockAlert({
        tierCfg,
        countBefore,
        countAfter: current.length,
        added: replenished
      });
    }
  }
  return { keys: current, replenished, notifiedChannels };
}

async function handleStockPool(req, res) {
  const expectedSecret = (process.env.WEBHOOK_SECRET || process.env.ADMIN_SECRET || '').trim();
  const providedSecret = String(
    req.headers['x-webhook-secret'] || req.query?.secret || req.body?.secret || ''
  ).trim();
  if (!expectedSecret || providedSecret !== expectedSecret) {
    return res.status(403).json({ ok: false, error: 'Yetkisiz istek (WEBHOOK_SECRET / ADMIN_SECRET gerekli).' });
  }

  if (req.query?.testAlert === '1') {
    const results = await sendLowStockAlert({ tierCfg: STOCK_POOL_TIERS[1], isTest: true, includeDetails: true });
    const okCount = results.filter((r) => r.ok).length;
    return res.status(200).json({
      ok: true,
      tested: true,
      channelsTriggered: okCount,
      results,
      message: results.length > 0
        ? `${okCount}/${results.length} bildirim kanalına test mesajı gönderildi!`
        : 'Vercel env içinde ADMIN_DISCORD_WEBHOOK, TELEGRAM_BOT_TOKEN+TELEGRAM_CHAT_ID veya ADMIN_NOTIFY_EMAIL henüz tanımlı değil.'
    });
  }

  // Plain-text batch export for pasting into Itemsatis / Shopier stock
  const downloadTier = String(req.query?.download || '').toLowerCase();
  if (req.method === 'GET' && downloadTier) {
    const cfg = STOCK_POOL_TIERS.find((t) => t.id === downloadTier) || STOCK_POOL_TIERS[1];
    const takeCount = Math.max(1, Math.min(500, parseInt(req.query?.count, 10) || 100));
    const { keys } = await ensureAndReplenishTier(cfg, takeCount, takeCount + TARGET_POOL_SIZE, false);
    const exported = keys.splice(0, takeCount);
    await savePoolKeys(cfg.id, keys);
    await ensureAndReplenishTier(cfg, MIN_POOL_THRESHOLD, TARGET_POOL_SIZE, false);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${cfg.id}-vip-stok.txt"`);
    return res.status(200).send(exported.join('\n') + '\n');
  }

  // Pop 1 unused key for external webhook / partner automation and auto-refill pool
  const body = parseBody(req);
  const action = String(req.query?.action || body?.action || '').toLowerCase();
  if (req.method === 'POST' || action === 'pop') {
    const tierHint = String(req.query?.tier || body?.tier || 'monthly').toLowerCase();
    const cfg = STOCK_POOL_TIERS.find((t) => t.id === tierHint) || STOCK_POOL_TIERS[1];
    const { keys } = await ensureAndReplenishTier(cfg, 1, TARGET_POOL_SIZE, false);
    const key = keys.shift();
    await savePoolKeys(cfg.id, keys);
    const after = await ensureAndReplenishTier(cfg, MIN_POOL_THRESHOLD, TARGET_POOL_SIZE, true);
    return res.status(200).json({
      ok: true,
      tier: cfg.id,
      label: cfg.label,
      key,
      remainingInPool: after.keys.length,
      autoReplenished: after.replenished,
      notifiedChannels: after.notifiedChannels
    });
  }

  // Status & auto-replenish check across all 4 tiers
  const pools = {};
  for (const cfg of STOCK_POOL_TIERS) {
    const { keys, replenished, notifiedChannels } = await ensureAndReplenishTier(
      cfg,
      MIN_POOL_THRESHOLD,
      TARGET_POOL_SIZE,
      true
    );
    pools[cfg.id] = { label: cfg.label, available: keys.length, autoReplenished: replenished, notifiedChannels };
  }
  return res.status(200).json({
    ok: true,
    storage: getRedisConfig().url ? 'upstash-redis' : 'memory',
    minThreshold: MIN_POOL_THRESHOLD,
    targetPoolSize: TARGET_POOL_SIZE,
    pools
  });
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
  if (provider === 'stock-pool') return handleStockPool(req, res);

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
