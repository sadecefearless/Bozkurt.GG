# 🦅 WINGMAN.GG — Esports Analytics & Live Companion (Desktop, Web & Mobile)

Tracker.gg, VLR.gg ve Blitz tarzında geliştirilmiş, hem **masaüstü programı (Electron)** olarak pencere içinde çalışan hem de istenildiğinde **web tarayıcısı (React/Vite)** üzerinden kullanılabilen hibrit espor ve istatistik takip uygulaması.

---

## 🚀 Nasıl Başlatılır?

### 1. Masaüstü Programı Olarak Çalıştırma:
Klasördeki **`Masaustu-Baslat.bat`** dosyasına çift tıklayın veya terminalde:
```bash
npm run electron:dev
```
*Bu komut uygulamayı Discord / Blitz gibi özel başlıklı modern bir masaüstü penceresinde başlatır.*

### 2. Web Sitesi (Tarayıcı) Olarak Çalıştırma:
Klasördeki **`Web-Baslat.bat`** dosyasına çift tıklayın veya terminalde:
```bash
npm run dev
```
Ardından tarayıcınızdan `http://localhost:5173` adresine girin.

---

## 🌟 Öne Çıkan Özellikler

### 🎯 Valorant Tracker:
* **Riot ID Oyuncu Arama:** `KullanıcıAdı#TAG` (Örn: `TenZ#SEN`, `cNed#FUT`, `Asuna#1111`) aratarak anlık istatistik çekme.
* **Derece & İlerleme Kartı:** Radiant, Immortal, Diamond vb. lig rozetleri, güncel RR puanı ve zirve rank geçmişi.
* **Detaylı Metrikler:** K/D oranı, Kazanma Yüzdesi (%WR), Headshot Yüzdesi (%HS), Ortalama Raunt Başı Hasar (ADR).
* **En Çok Oynanan Ajanlar:** Her ajanın maç sayısı, kazanma oranı ve KD performansı.
* **Son Karşılaşmalar:** Ascent, Lotus, Sunset, Haven haritalarında Zafer/Bozgun detayları, ACS ve skorlar.
* **Canlı Maç & Lobi Radarı:** Aktif maçtaki 5v5 takımları, oyuncu ranklarını ve tehlike/smurf uyarılarını gösterir.
* **Silah ve Cephanelik Rehberi:** Vandal, Phantom, Operator hasar tablosu (kafa, gövde, bacak) ve maliyetler.
* **Lider Tablosu:** Bölgesel Radiant sıralaması.

### ⚔️ League of Legends Tracker:
* **Sihirdar Arama:** `Faker#T1`, `Caps#G2`, `Chovy#GEN` vb. sihirdar analizi.
* **Lig & KDA Kartı:** Challenger/Master lig kademesi, LP durumu, KDA ve Minyon (CS/dk) değerleri.
* **Şampiyon İstatistikleri:** En çok tercih edilen şampiyonlar ve kazanma oranları.
* **Şampiyon Tier List:** Mevcut yamada öne çıkan S+ ve S sınıfı şampiyonlar.

### ⚙️ API ve Güvenlik:
* **Hibrit Veri Motoru:** Kullanıcı Riot Games veya HenrikDev API anahtarı girdiğinde doğrudan canlı Riot verilerini çeker; anahtar girilmediğinde akıllı dinamik istatistik motoru devreye girer.
* **Vanguard Güvenli:** Oyun belleklerine veya sistem dosyalarına müdahale etmez, ban riski barındırmaz.
