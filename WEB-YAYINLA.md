# BOZKURT.GG — Ücretsiz Web Yayını (Vercel) Rehberi

Arkadaşlarına `.exe` dosyası göndermeden tarayıcıdan direkt **link** atmak istersen 2 dakikada ücretsiz yayınlayabilirsin:

1. Bu proje klasörünü GitHub'a yükle (veya bilgisayarında `npx vercel` komutunu çalıştır).
2. [vercel.com](https://vercel.com) panelinde projeyi seç → **Settings → Environment Variables** kısmına gir.
3. Yeni değişken ekle:
   - **Name:** `HENRIK_API_KEY`
   - **Value:** Kendi `HDEV-...` anahtarın
4. **Deploy** butonuna bas.

Artık BOZKURT.GG web sürümü `api/henrik.js` sunucu proxy'si üzerinden güvenli şekilde çalışır, API anahtarın tarayıcıda görünmez ve arkadaşların hiçbir ayar yapmadan kendi Riot ID'lerini aratabilir!
