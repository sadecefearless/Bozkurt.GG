// Public non-secret configuration for BOZKURT.GG (Web, Windows .exe & Mobile)
// Zero API keys here — all secret keys live safely on Vercel Environment Variables.

export const APP_CONFIG = {
  // Vercel canlı backend adresi (Web + Masaüstü .exe + Mobil buradan çalışır)
  BACKEND_URL: (import.meta.env.VITE_BACKEND_URL || 'https://bozkurt-gg.vercel.app').trim().replace(/\/+$/, ''),

  // Windows .exe doğrudan indirme linki (GitHub sayfası açmadan direkt indirmeyi başlatır)
  DOWNLOAD_URL:
    (import.meta.env.VITE_DOWNLOAD_URL || '').trim() ||
    'https://github.com/sadecefearless/Bozkurt.GG/releases/latest/download/BOZKURT.GG.Setup.1.0.0.exe',

  // İsteğe bağlı mağaza & ödeme linkleri
  PLAYSTORE_URL: (import.meta.env.VITE_PLAYSTORE_URL || '').trim(),
  APPSTORE_URL: (import.meta.env.VITE_APPSTORE_URL || '').trim(),
  CHECKOUT_URL: (import.meta.env.VITE_CHECKOUT_URL || '').trim()
};
