# BOZKURT.GG — Google Play Store & Apple App Store Yayın Rehberi

**BOZKURT.GG** artık tek kod tabanından hem **Android (Google Play Store)** hem **iOS (Apple App Store)** hem de **Windows (.exe) & Web** olarak derlenebilir!

---

## 1. Google Play Store'a Yükleme (Android — `.AAB` / `.APK`)
1. Bilgisayarına ücretsiz **Android Studio** kur ([developer.android.com/studio](https://developer.android.com/studio)).
2. Proje klasöründe şu komutu çalıştır:
   ```powershell
   npm run mobile:android
   ```
   Bu komut React uygulamasını derleyip `android/` klasörüne aktarır ve Android Studio'yu otomatik açar.
3. Android Studio'da:
   - Telefonunda denemek / `.APK` çıkarmak için: **Build → Build Bundle(s) / APK(s) → Build APK(s)**
   - **Google Play Store'a yüklemek için:** **Build → Generate Signed Bundle / APK → Android App Bundle (.aab)**
4. [play.google.com/console](https://play.google.com/console) hesabına ($25 tek seferlik ücret) girip `.aab` dosyasını yükle!

---

## 2. Apple App Store'a Yükleme (iPhone / iPad — iOS)
- `ios/` klasörü projende hazır.
- Apple, iOS `.ipa` derlemesi için macOS + Xcode ister:
  - **Mac'in varsa:** `npm run mobile:ios` çalıştır → Xcode'da **Product → Archive → Distribute App → App Store Connect**.
  - **Sadece Windows kullanıyorsan:** Ücretsiz/uygun bulut Mac servisi **Codemagic** ([codemagic.io](https://codemagic.io)) veya **GitHub Actions (macos-latest)** üzerinden bu repodaki `ios/` klasörünü doğrudan Apple App Store Connect'e ($99/yıl) gönderebilirsin!

---

## 3. Mağaza Ücreti Ödemeden Anında Telefona Kurma (PWA)
- Projeyi Vercel'de yayınladığında (`https://bozkurt-gg.vercel.app`) hem Android Chrome hem iPhone Safari'de **"Ana Ekrana Ekle"** diyerek tam ekran BOZKURT.GG mobil uygulamasını anında kullanabilirsin!
