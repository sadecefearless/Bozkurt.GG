// Public non-secret configuration for BOZKURT.GG (Web, Windows .exe & Mobile)
// Zero API keys here — all secret keys live safely on Vercel Environment Variables.

export const APP_CONFIG = {
  // Vercel siten yayınlandıktan sonra buraya adresini yaz (örn: 'https://bozkurt-gg.vercel.app')
  // Web sürümünde boş kalsa da otomatik olarak mevcut sitenin /api/... ucunu kullanır.
  BACKEND_URL: (import.meta.env.VITE_BACKEND_URL || '').trim().replace(/\/+$/, ''),

  // Windows .exe indirme linki (GitHub Releases)
  DOWNLOAD_URL:
    (import.meta.env.VITE_DOWNLOAD_URL || '').trim() ||
    'https://github.com/bozkurtgg/bozkurt-gg/releases/latest',

  // İsteğe bağlı mağaza & ödeme linkleri
  PLAYSTORE_URL: (import.meta.env.VITE_PLAYSTORE_URL || '').trim(),
  APPSTORE_URL: (import.meta.env.VITE_APPSTORE_URL || '').trim(),
  CHECKOUT_URL: (import.meta.env.VITE_CHECKOUT_URL || '').trim()
};
