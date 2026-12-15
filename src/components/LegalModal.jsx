import React, { useState } from 'react';
import { X, Shield, FileText, Scale } from 'lucide-react';

export default function LegalModal({ isOpen, initialTab = 'privacy', onClose }) {
  const [tab, setTab] = useState(initialTab);

  React.useEffect(() => {
    if (isOpen) setTab(initialTab || 'privacy');
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-sans"
      onClick={onClose}
    >
      <div
        className="max-w-2xl w-full max-h-[85vh] flex flex-col rounded-3xl bg-[#0c1018] border border-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-black text-white tracking-wide font-['Teko'] uppercase text-2xl">
              WINGMAN.GG • YASAL &amp; GİZLİLİK MERKEZİ
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {[
            { id: 'privacy', label: 'Gizlilik Politikası', icon: Shield },
            { id: 'terms', label: 'Kullanım Koşulları', icon: FileText },
            { id: 'riot', label: 'Riot Games Yasal Uyarısı', icon: Scale }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                  tab === item.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-white/5 text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto text-xs text-slate-300 leading-relaxed space-y-4">
          {tab === 'privacy' && (
            <>
              <p className="text-slate-400">Son güncelleme: 2026</p>
              <h3 className="text-sm font-black text-white">1. Toplanan Veriler</h3>
              <p>
                WINGMAN.GG uygulaması; oyun istatistiklerinizi görüntülemek için yalnızca sizin arattığınız herkese açık
                oyuncu adlarını (Riot ID, Steam, EA), VIP lisans doğrulaması için anonim cihaz kimliğini (HWID), bağlantı
                IP adresini ve isteğe bağlı olarak cihazlar arası eşleştirme için girdiğiniz Google e-posta adresini işler.
              </p>
              <h3 className="text-sm font-black text-white">2. Yerel İstemci (LCU / Riot Lockfile) Verileri</h3>
              <p>
                Masaüstü uygulamasında League of Legends otomatik rün aktarımı ve Valorant canlı maç radarı yalnızca
                bilgisayarınızdaki resmi yerel istemci arayüzünden (127.0.0.1) okunur. Oyun içi şifreleriniz, Riot hesap
                parolanız veya özel sohbet geçmişiniz kesinlikle toplanmaz ve sunuculara gönderilmez.
              </p>
              <h3 className="text-sm font-black text-white">3. Üçüncü Taraf Servisler</h3>
              <p>
                Canlı istatistikler ve sesli/yazılı AI Koç özellikleri için HenrikDev/Riot oyun veri arayüzleri ve Google
                Gemini API kullanılır. Kişisel verileriniz üçüncü taraflara satılmaz veya reklam amaçlı paylaşılmaz.
              </p>
              <h3 className="text-sm font-black text-white">4. Veri Silme &amp; İletişim</h3>
              <p>
                Yerel verilerinizi dilediğiniz zaman Ayarlar ekranından sıfırlayabilir, lisans veya gizlilik talepleriniz
                için destek kanallarımız üzerinden bizimle iletişime geçebilirsiniz.
              </p>
            </>
          )}

          {tab === 'terms' && (
            <>
              <h3 className="text-sm font-black text-white">1. Hizmet Kapsamı</h3>
              <p>
                WINGMAN.GG, oyunculara maç istatistikleri, harita planlama, crosshair araçları, kullanıcı onaylı rün
                aktarımı ve yapay zeka destekli koçluk sağlayan bağımsız bir yardımcı uygulamadır. Otomatik maç kabulü,
                otomatik yetenek kullanımı, oyun dosyalarına müdahale veya hile (cheat/exploit) kesinlikle içermez ve
                Riot Games Geliştirici Politikalarına (%100 adil oyun) tam uyumludur.
              </p>
              <h3 className="text-sm font-black text-white">2. VIP Lisans &amp; Kişisel Kullanım</h3>
              <p>
                Satın alınan VIP lisans kodları tek bir kullanıcıya özeldir ve en fazla 2 kişisel cihazda (aynı Wi-Fi ağı
                veya aynı Google hesabı doğrulaması ile) kullanılabilir. Lisans anahtarının üçüncü kişilerle paylaşılması,
                satılması veya kötüye kullanılması halinde lisans iptal edilebilir.
              </p>
              <h3 className="text-sm font-black text-white">3. Sorumluluk Sınırı</h3>
              <p>
                Üçüncü taraf oyun API&apos;lerindeki bakım veya kesintilerden kaynaklanan geçici veri erişim sorunlarından
                WINGMAN.GG sorumlu tutulamaz.
              </p>
            </>
          )}

          {tab === 'riot' && (
            <>
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 space-y-2">
                <p className="font-bold text-amber-300">Resmi Riot Games Yasal Bildirimi</p>
                <p>
                  WINGMAN.GG isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of Riot
                  Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all
                  associated properties are trademarks or registered trademarks of Riot Games, Inc.
                </p>
              </div>
              <p>
                WINGMAN.GG; Riot Games, Valve Corporation (CS2), Electronic Arts / Respawn Entertainment (Apex Legends),
                Epic Games (Fortnite) veya Psyonix (Rocket League) tarafından desteklenmemekte olup bu şirketlerle resmi
                bir ortaklığı bulunmamaktadır. Tüm oyun içi görseller, şampiyon/ajan isimleri ve ticari markalar ilgili
                hak sahiplerine aittir.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
