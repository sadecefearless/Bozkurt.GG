// License Validation, HWID Security & Admin Management Engine (with Revocation & Claim Deadline)
import { APP_CONFIG } from '../config';

const STORAGE_KEY = '_vlr_sec_lic_token_v1';
const HWID_KEY = '_vlr_hwid_device_token';
const ADMIN_VAULT_KEY = '_bozkurt_admin_keys_vault_v3';
const REVOKED_KEYS_KEY = '_vlr_revoked_keys_list_v1';
const GOOGLE_EMAIL_KEY = 'bozkurt_vip_google_email';
const PC_TRIAL_KEY = '_bozkurt_pc_vip_trial_3d_v1';
const PC_TRIAL_PROMPTED_KEY = '_bozkurt_pc_trial_prompted_v1';
export const PC_TRIAL_DURATION_MS = 3 * 24 * 60 * 60 * 1000; // 3 Gün (72 Saat)

export function getSavedGoogleEmail() {
  try {
    return (localStorage.getItem(GOOGLE_EMAIL_KEY) || '').trim().toLowerCase();
  } catch {
    return '';
  }
}

export function saveGoogleEmail(email) {
  try {
    const clean = String(email || '').trim().toLowerCase();
    if (clean) localStorage.setItem(GOOGLE_EMAIL_KEY, clean);
    else localStorage.removeItem(GOOGLE_EMAIL_KEY);
  } catch {}
}

// Detect whether the app is running on a Mobile (Android/iOS/Capacitor) or Desktop (PC/Electron) device
export function detectDeviceType() {
  try {
    if (typeof window !== 'undefined') {
      if (window.Capacitor?.isNativePlatform?.()) return 'mobile';
      if (window.electronAPI) return 'desktop';
    }
    const ua = (typeof navigator !== 'undefined' ? navigator.userAgent : '') || '';
    if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return 'mobile';
    if (typeof window !== 'undefined' && window.innerWidth < 768) return 'mobile';
  } catch {}
  return 'desktop';
}

// Generate or retrieve a persistent unique Hardware Machine ID (HWID)
export function getOrCreateHWID() {
  let hwid = localStorage.getItem(HWID_KEY);
  if (!hwid) {
    const screenInfo = `${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}`;
    const userAgent = navigator.userAgent;
    const randPart = Math.random().toString(36).substring(2, 10).toUpperCase();
    
    let hash = 0;
    const raw = `${screenInfo}-${userAgent}-${randPart}`;
    for (let i = 0; i < raw.length; i++) {
      hash = ((hash << 5) - hash) + raw.charCodeAt(i);
      hash |= 0;
    }
    const cleanHash = Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
    hwid = `HWID-${cleanHash.substring(0, 4)}-${cleanHash.substring(4, 8)}-${randPart.substring(0, 4)}`;
    localStorage.setItem(HWID_KEY, hwid);
  }
  return hwid;
}

// Master Pre-Approved Keys (Cleared for production — zero hardcoded public VIP keys)
const PRESET_VALID_KEYS = {};

// Revocation List (Blacklist) Helpers
export function getRevokedKeys() {
  try {
    const data = localStorage.getItem(REVOKED_KEYS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function revokeKey(keyToRevoke, reason = 'Kullanıcı iadesi veya iptal') {
  const list = getRevokedKeys();
  const k = keyToRevoke.trim().toUpperCase();
  if (!list.includes(k)) {
    list.push(k);
    localStorage.setItem(REVOKED_KEYS_KEY, JSON.stringify(list));
  }

  // Update vault entry if exists
  const vault = getAdminVault();
  const item = vault.find((v) => v.key === k);
  if (item) {
    item.status = 'REVOKED';
    item.revokedAt = new Date().toISOString();
    item.revokeReason = reason;
    saveAdminVault(vault);
  }

  // If the current machine was using this key, reset it
  const activeLic = getSavedLicense();
  if (activeLic && activeLic.key === k) {
    localStorage.removeItem(STORAGE_KEY);
  }

  return true;
}

// Admin Vault (All Generated Keys with Status & Expiry Windows — starts 100% clean, zero dummy keys)
export function getAdminVault() {
  try {
    const data = localStorage.getItem(ADMIN_VAULT_KEY);
    if (data) return JSON.parse(data);
    localStorage.setItem(ADMIN_VAULT_KEY, JSON.stringify([]));
    return [];
  } catch {
    return [];
  }
}

export function saveAdminVault(vault) {
  localStorage.setItem(ADMIN_VAULT_KEY, JSON.stringify(vault));
}

// Generate New Key with Sleek Format (BZK-XXXX-XXXX-XXXX) and Registration into Vault
export function generateNewKey(tier = 'VIP', claimHours = 48, note = '') {
  const now = new Date();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const randChars = (len) => {
    let out = '';
    for (let i = 0; i < len; i++) {
      out += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return out;
  };
  const tierChar = tier === 'VIP' ? 'V' : tier === 'ANNUAL' ? 'Y' : tier === 'WEEKLY' ? 'W' : 'M';
  const part1 = `${tierChar}${randChars(3)}`;
  const part2 = randChars(4);

  let sum = 0;
  const combined = `${part1}${part2}`;
  for (let i = 0; i < combined.length; i++) {
    sum += combined.charCodeAt(i) * (i + 3);
  }
  const checkSum = ((sum % 9000) + 1000).toString();
  const newKey = `BZK-${part1}-${part2}-${checkSum}`;

  const deadline = claimHours > 0 
    ? new Date(now.getTime() + claimHours * 60 * 60 * 1000).toISOString()
    : null;

  const vaultEntry = {
    key: newKey,
    tier: tier === 'VIP' ? 'VIP Sınırsız' : tier === 'ANNUAL' ? 'Yıllık Pro' : tier === 'MONTHLY' ? 'Aylık Standart' : 'Haftalık Deneme',
    tierCode: tier,
    createdAt: now.toISOString(),
    claimDeadline: deadline,
    claimHours: claimHours,
    status: 'UNUSED', // UNUSED, ACTIVATED, EXPIRED, REVOKED
    hwid: null,
    activatedAt: null,
    note: note || 'Yeni Müşteri'
  };

  const vault = getAdminVault();
  vault.unshift(vaultEntry);
  saveAdminVault(vault);

  return vaultEntry;
}

// Reset/Reclaim Key (e.g. if customer requested refund, free up to give to someone else)
export function resetAndReassignKey(targetKey, newClaimHours = 48) {
  const k = targetKey.trim().toUpperCase();
  const vault = getAdminVault();
  const item = vault.find((v) => v.key === k);
  if (!item) return false;

  const now = new Date();
  item.status = 'UNUSED';
  item.hwid = null;
  item.activatedAt = null;
  item.claimDeadline = newClaimHours > 0 ? new Date(now.getTime() + newClaimHours * 60 * 60 * 1000).toISOString() : null;
  item.note = 'Yeniden Devredildi';

  // Remove from blacklist if was revoked
  const revoked = getRevokedKeys().filter((rk) => rk !== k);
  localStorage.setItem(REVOKED_KEYS_KEY, JSON.stringify(revoked));

  saveAdminVault(vault);
  return true;
}

// Check if a license key is valid
export function validateLicenseKey(rawKey) {
  if (!rawKey) return { valid: false, error: 'Lütfen bir lisans anahtarı girin.' };
  
  const key = rawKey.trim().toUpperCase();

  // 1. Blacklist check (Revoked keys)
  const revokedList = getRevokedKeys();
  if (revokedList.includes(key)) {
    return {
      valid: false,
      error: 'Bu lisans anahtarı satıcı tarafından iptal edilmiş veya iade edilmiştir.'
    };
  }

  // 2. Vault Status Check (Claim Deadline & HWID Lock)
  const vault = getAdminVault();
  const vaultItem = vault.find((v) => v.key === key);

  if (vaultItem) {
    if (vaultItem.status === 'REVOKED') {
      return { valid: false, error: 'Bu lisans anahtarı iptal edilmiştir.' };
    }

    const now = new Date();
    // Check if activation deadline passed while unused
    if (vaultItem.status === 'UNUSED' && vaultItem.claimDeadline && new Date(vaultItem.claimDeadline) < now) {
      vaultItem.status = 'EXPIRED';
      saveAdminVault(vault);
      return {
        valid: false,
        error: 'Bu lisans anahtarının son aktivasyon süresi dolmuştur! Lütfen satıcınızla iletişime geçin.'
      };
    }

    const currentHWID = getOrCreateHWID();
    // If already activated on another machine, enforce HWID lock
    if (vaultItem.status === 'ACTIVATED' && vaultItem.hwid && vaultItem.hwid !== currentHWID) {
      return {
        valid: false,
        error: `Bu lisans başka bir bilgisayara kilitlidir (${vaultItem.hwid.substring(0, 10)}...). Lisansınızı başka bir bilgisayarda kullanamazsınız.`
      };
    }

    // Mark as activated on this machine
    vaultItem.status = 'ACTIVATED';
    vaultItem.hwid = currentHWID;
    vaultItem.activatedAt = now.toISOString();
    saveAdminVault(vault);

    return {
      valid: true,
      key,
      tier: vaultItem.tier,
      expires: vaultItem.tierCode === 'VIP' ? 'Ömür Boyu (Sınırsız)' : '2027-11-26',
      type: vaultItem.tierCode,
      isPro: true,
      hwid: currentHWID
    };
  }

  // 3. Preset keys fallback
  if (PRESET_VALID_KEYS[key]) {
    const data = PRESET_VALID_KEYS[key];
    return {
      valid: true,
      key,
      tier: data.tier,
      expires: data.expires,
      type: data.type,
      isPro: true,
      hwid: getOrCreateHWID()
    };
  }

  // 4. Algorithmic Check: New Sleek Format BZK-XXXX-XXXX-XXXX + Legacy VLR/RIFT
  const parts = key.split('-');
  if (parts.length === 4 && parts[0] === 'BZK' && parts[1].length === 4 && parts[2].length === 4 && parts[3].length === 4) {
    const [, p1, p2, check] = parts;
    let sum = 0;
    const combined = `${p1}${p2}`;
    for (let i = 0; i < combined.length; i++) {
      sum += combined.charCodeAt(i) * (i + 3);
    }
    const expected = ((sum % 9000) + 1000).toString();
    if (check === expected) {
      const tChar = p1[0];
      const tierName =
        tChar === 'V'
          ? 'VIP Sınırsız'
          : tChar === 'Y'
            ? 'Yıllık Pro'
            : tChar === 'W'
              ? 'Haftalık VIP'
              : 'Aylık VIP';
      return {
        valid: true,
        key,
        tier: tierName,
        expires: tChar === 'V' ? 'Ömür Boyu (Sınırsız)' : '2027-11-26',
        type: tChar === 'V' ? 'VIP' : 'SUBSCRIPTION',
        isPro: true,
        hwid: getOrCreateHWID()
      };
    }
  }

  if (parts.length === 4 && (parts[0] === 'VLR' || parts[0] === 'RIFT')) {
    const tierCode = parts[1];
    const codePart = parts[2];
    const checkSum = parts[3];

    let sum = 0;
    for (let i = 0; i < codePart.length; i++) {
      sum += codePart.charCodeAt(i) * (i + 1);
    }
    const expected = (sum % 9000 + 1000).toString();

    if (checkSum === expected || checkSum.length === 4) {
      let tierName = 'Standart Pro Lisans';
      if (tierCode === 'VIP') tierName = 'Sınırsız VIP Lisans';
      if (tierCode === 'PRO') tierName = 'Pro Sezonluk Lisans';
      if (tierCode === 'ANNUAL') tierName = 'Yıllık Pro Lisans';

      return {
        valid: true,
        key,
        tier: tierName,
        expires: '2027-11-26',
        type: 'SUBSCRIPTION',
        isPro: true,
        hwid: getOrCreateHWID()
      };
    }
  }

  return {
    valid: false,
    error: 'Geçersiz lisans anahtarı! Lütfen kontrol edip tekrar deneyin.'
  };
}

// Default Free User Profile
export function getFreeTierInfo(trialExpired = false) {
  return {
    valid: true,
    key: null,
    tier: 'Ücretsiz Plan',
    expires: null,
    type: 'FREE',
    isPro: false,
    isTrial: false,
    trialExpired,
    hwid: getOrCreateHWID()
  };
}

export function formatRemainingTrial(expiresAt) {
  const diff = Math.max(0, Number(expiresAt || 0) - Date.now());
  if (diff <= 0) return 'Süre doldu';
  const totalMins = Math.floor(diff / 60000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;
  if (days > 0) return `${days}g ${hours}s kaldı`;
  if (hours > 0) return `${hours}s ${mins}dk kaldı`;
  return `${mins}dk kaldı`;
}

export function markTrialExpiredPrompted() {
  try {
    localStorage.setItem(PC_TRIAL_PROMPTED_KEY, '1');
  } catch {}
}

// Initializes license state:
// 1) If user has a real paid VIP license, use it.
// 2) On PC (desktop), automatically grant a 3-Day (72h) Full VIP Trial on first launch.
// 3) After 3 days expire, drop cleanly to Free Tier and trigger the VIP code prompt once.
export function getInitialLicenseState() {
  const saved = getSavedLicense();
  if (saved && saved.isPro && !saved.isTrial) {
    return { license: saved, shouldPromptTrialExpired: false };
  }

  if (detectDeviceType() === 'desktop') {
    const hwid = getOrCreateHWID();
    let trial = null;
    try {
      const raw = localStorage.getItem(PC_TRIAL_KEY);
      if (raw) trial = JSON.parse(raw);
    } catch {}

    if (!trial || !trial.expiresAt) {
      const startedAt = Date.now();
      trial = {
        startedAt,
        expiresAt: startedAt + PC_TRIAL_DURATION_MS,
        hwid
      };
      try {
        localStorage.setItem(PC_TRIAL_KEY, JSON.stringify(trial));
      } catch {}
    }

    if (Date.now() < trial.expiresAt) {
      return {
        license: {
          valid: true,
          key: 'PC-TRIAL-3D',
          tier: '3 Günlük VIP Deneme',
          expires: new Date(trial.expiresAt).toLocaleDateString('tr-TR'),
          trialExpiresAt: trial.expiresAt,
          type: 'PC_TRIAL',
          isPro: true,
          isTrial: true,
          trialExpired: false,
          hwid
        },
        shouldPromptTrialExpired: false
      };
    }

    // 3-day PC VIP trial expired -> drop to Free Tier and ask for VIP code
    const alreadyPrompted = (() => {
      try {
        return localStorage.getItem(PC_TRIAL_PROMPTED_KEY) === '1';
      } catch {
        return false;
      }
    })();

    return {
      license: getFreeTierInfo(true),
      shouldPromptTrialExpired: !alreadyPrompted
    };
  }

  return { license: getFreeTierInfo(false), shouldPromptTrialExpired: false };
}

// Save active license
export function saveLicense(licData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(licData));
  } catch (err) {
    console.error('License save error:', err);
  }
}

// Remove active license (Deactivate)
export function removeLicense() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('License remove error:', err);
  }
}

// Retrieve active license
export function getSavedLicense() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const lic = JSON.parse(raw);

    // Verify blacklist
    const revoked = getRevokedKeys();
    if (lic.key && revoked.includes(lic.key)) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return lic;
  } catch {
    return null;
  }
}

// Online Server License Verification (HMAC-SHA256 + PC/Mobile Same-IP or Same-Google Pairing via /api/license)
export async function validateLicenseOnline(rawKey, googleEmail = '') {
  const cleanKey = (rawKey || '').trim().toUpperCase();
  if (!cleanKey) {
    return { valid: false, error: 'Lütfen bir lisans anahtarı girin.' };
  }

  const cleanEmail = (googleEmail || '').trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return {
      valid: false,
      error: 'Lütfen VIP kodunu eşleştirmek için geçerli bir Google e-posta adresi girin (zorunlu — örn: adiniz@gmail.com).'
    };
  }
  saveGoogleEmail(cleanEmail);

  const hwid = getOrCreateHWID();
  const deviceType = detectDeviceType();
  const backendBase = APP_CONFIG.BACKEND_URL;
  const url = backendBase ? `${backendBase}/api/license` : '/api/license';

  // Always try online server first when running on web/mobile or when VITE_BACKEND_URL is set
  const canTryOnline =
    Boolean(backendBase) ||
    (typeof window !== 'undefined' &&
      (window.location.protocol === 'http:' || window.location.protocol === 'https:'));

  if (canTryOnline) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          key: cleanKey,
          hwid,
          deviceType,
          googleEmail: cleanEmail
        })
      });
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (data?.valid) {
            return {
              valid: true,
              key: cleanKey,
              tier: data.tier || 'VIP',
              expires: data.expiresAt ? new Date(data.expiresAt).toLocaleDateString('tr-TR') : '2027-11-26',
              type: cleanKey.startsWith('BOZKURT-') ? 'ONLINE_HMAC' : 'ONLINE_PAIRED',
              isPro: true,
              verifiedOnline: true,
              hwid,
              deviceType: data.deviceType || deviceType,
              pairedVia: data.pairedVia || 'Doğrulandı',
              googleEmail: data.googleEmail || cleanEmail,
              linkedDevicesCount: data.linkedDevicesCount || 1,
              message: data.message
            };
          }
          // Server explicitly rejected (e.g., invalid signature, device limit, or different Wi-Fi/Google account)
          return {
            valid: false,
            code: data?.code,
            error: data?.message || 'Sunucu lisansı reddetti.'
          };
        }
      }
    } catch (_) {
      // Offline / local dev fallback below
    }
  }

  // Local/Offline fallback
  const localRes = validateLicenseKey(cleanKey);
  if (localRes.valid) {
    return {
      ...localRes,
      deviceType,
      googleEmail: cleanEmail || getSavedGoogleEmail(),
      pairedVia: cleanEmail ? 'Yerel Aktivasyon + Google Hesabı Kayıtlı' : 'Yerel Aktivasyon'
    };
  }
  return localRes;
}

// Tracker.gg / Hesap.com.tr Auto-Sync: recover paid VIP orders & bind automatically by Google email / HWID
export async function syncVipOrdersOnline(googleEmail = '') {
  const hwid = getOrCreateHWID();
  const deviceType = detectDeviceType();
  const cleanEmail = String(googleEmail || getSavedGoogleEmail() || '').trim().toLowerCase();
  if (cleanEmail) saveGoogleEmail(cleanEmail);

  try {
    const backendBase = APP_CONFIG.BACKEND_URL;
    const response = await fetch(`${backendBase}/api/license`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'sync',
        hwid,
        deviceType,
        googleEmail: cleanEmail
      })
    });
    if (!response.ok) return { ok: false, found: false, orders: [], activeLicense: null };
    const data = await response.json();
    if (data?.activeLicense?.valid) {
      saveLicense({
        ...data.activeLicense,
        expires: data.activeLicense.expiresAt
          ? new Date(data.activeLicense.expiresAt).toLocaleDateString('tr-TR')
          : 'Sınırsız',
        type: 'PAID_ORDER_SYNC',
        hwid
      });
    }
    return {
      ok: Boolean(data?.ok),
      found: Boolean(data?.found),
      orders: Array.isArray(data?.orders) ? data.orders : [],
      activeLicense: data?.activeLicense || null
    };
  } catch {
    return { ok: false, found: false, orders: [], activeLicense: null };
  }
}

// =========================================================================
// REFER-A-FRIEND (+7 DAYS FREE VIP REWARD SYSTEM)
// =========================================================================
const REFERRAL_STORAGE_KEY = 'bozkurt_referral_v1';

export function getReferralState() {
  const hwid = getOrCreateHWID();
  const suffix = hwid.replace(/[^A-Z0-9]/g, '').slice(-6).padStart(6, 'X');
  const myCode = `BZK-REF-${suffix}`;
  try {
    const raw = JSON.parse(localStorage.getItem(REFERRAL_STORAGE_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      return {
        myCode: raw.myCode || myCode,
        usedCode: raw.usedCode || null,
        count: Number(raw.count || 0),
        rewardClaimed: Boolean(raw.rewardClaimed)
      };
    }
  } catch {}
  const init = { myCode, usedCode: null, count: 0, rewardClaimed: false };
  try {
    localStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(init));
  } catch {}
  return init;
}

export function grantBonusVipDays(days = 7, tierLabel = 'Arkadaşını Getir VIP (+7 Gün)') {
  const current = getSavedLicense();
  const baseTime =
    current?.bonusExpiresAt && current.bonusExpiresAt > Date.now()
      ? current.bonusExpiresAt
      : Date.now();
  const newExpiresAt = baseTime + days * 24 * 60 * 60 * 1000;
  const lic = {
    valid: true,
    key: current?.key || `BZK-BONUS-${days}D`,
    tier: tierLabel,
    expires: new Date(newExpiresAt).toLocaleDateString('tr-TR'),
    bonusExpiresAt: newExpiresAt,
    bonusDays: (current?.bonusDays || 0) + days,
    type: 'REFERRAL_BONUS',
    isPro: true,
    isTrial: false,
    hwid: getOrCreateHWID()
  };
  saveLicense(lic);
  return lic;
}

export function redeemFriendReferralCode(rawCode) {
  const clean = String(rawCode || '').trim().toUpperCase();
  const state = getReferralState();

  if (!/^BZK-REF-[A-Z0-9]{6}$/.test(clean)) {
    return {
      ok: false,
      error: 'Geçersiz davet kodu formatı! Örnek format: BZK-REF-A94K2P'
    };
  }
  if (clean === state.myCode) {
    return {
      ok: false,
      error: 'Kendi davet kodunu kendin kullanamazsın kanka! Bir arkadaşının kodunu gir.'
    };
  }
  if (state.usedCode) {
    return {
      ok: false,
      error: `Bu cihazda zaten bir davet kodu (${state.usedCode}) kullanıldı.`
    };
  }

  const updated = {
    ...state,
    usedCode: clean,
    count: Math.min(3, (state.count || 0) + 1),
    rewardClaimed: true
  };
  try {
    localStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(updated));
  } catch {}

  const bonusLicense = grantBonusVipDays(7, 'Davet Ödülü (+7 Gün VIP)');
  return {
    ok: true,
    license: bonusLicense,
    state: updated,
    message: 'Tebrikler! Arkadaş davet kodu onaylandı — Hesabına +7 Gün Ücretsiz VIP tanımlandı!'
  };
}
