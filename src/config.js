// Public non-secret configuration for WINGMAN.GG (Web, Windows .exe & Mobile)
// Zero API keys here — all secret keys live safely on Vercel Environment Variables.

function resolveBackendUrl() {
  const envUrl = (import.meta.env.VITE_BACKEND_URL || '').trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;
  if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
    const host = window.location.hostname || '';
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return window.location.origin;
    }
  }
  return 'https://wingman-gg.vercel.app';
}

export const APP_CONFIG = {
  // Canlı Vercel adresi (Web + Live Desktop otomatik olarak aktif domaini kullanır; offline/mobil fallback: wingman-gg.vercel.app)
  BACKEND_URL: resolveBackendUrl(),

  // Windows .exe doğrudan indirme linki (Vercel Blob CDN — ek sekme açmaz)
  DOWNLOAD_URL:
    (import.meta.env.VITE_DOWNLOAD_URL || '').trim() ||
    'https://lpuq6zaujr3r5ivd.public.blob.vercel-storage.com/WINGMAN.GG%20Setup%201.0.0.exe?download=1',

  // İsteğe bağlı mağaza & ödeme linkleri
  PLAYSTORE_URL: (import.meta.env.VITE_PLAYSTORE_URL || '').trim(),
  APPSTORE_URL: (import.meta.env.VITE_APPSTORE_URL || '').trim(),
  CHECKOUT_URL: (import.meta.env.VITE_CHECKOUT_URL || '').trim(),
  SHOPIER_URL: (import.meta.env.VITE_SHOPIER_URL || '').trim(),
  ITEMSATS_URL: (import.meta.env.VITE_ITEMSATS_URL || '').trim(),
  PAYTR_ENABLED: false
};
