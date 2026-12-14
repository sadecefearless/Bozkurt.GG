// Public non-secret configuration for WINGMAN.GG (Web, Windows .exe & Mobile)
// Zero API keys here — all secret keys live safely on Vercel Environment Variables.

export const APP_CONFIG = {
  // Vercel canlı backend adresi (Web + Masaüstü .exe + Mobil buradan çalışır)
  BACKEND_URL: (import.meta.env.VITE_BACKEND_URL || 'https://bozkurt-gg.vercel.app').trim().replace(/\/+$/, ''),

  // Windows .exe doğrudan indirme linki (Vercel Blob CDN — GitHub sayfası ve ek sekme açmaz)
  DOWNLOAD_URL:
    (import.meta.env.VITE_DOWNLOAD_URL || '').trim() ||
    'https://jlvn7acudzyvhkuu.public.blob.vercel-storage.com/BOZKURT.GG%20Setup%201.0.0.exe?download=1',

  // İsteğe bağlı mağaza & ödeme linkleri
  PLAYSTORE_URL: (import.meta.env.VITE_PLAYSTORE_URL || '').trim(),
  APPSTORE_URL: (import.meta.env.VITE_APPSTORE_URL || '').trim(),
  CHECKOUT_URL: (import.meta.env.VITE_CHECKOUT_URL || '').trim()
};
