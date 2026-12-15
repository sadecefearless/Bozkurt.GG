import React, { useState } from 'react';
import {
  Map,
  Compass,
  Sparkles,
  Lock,
  Layers,
  ChevronRight,
  Target,
  Copy,
  Check,
  Zap,
  Crosshair,
  Eye
} from 'lucide-react';

export default function LineupVaultView({ isPro, onOpenUpgrade, initialMap = '' }) {
  const maps = ['Abyss', 'Ascent', 'Bind', 'Haven', 'Lotus', 'Sunset'];
  const agents = ['Sova', 'Viper', 'Killjoy', 'Cypher', 'Fade'];
  const [selectedMap, setSelectedMap] = useState(() => (initialMap && maps.includes(initialMap) ? initialMap : 'Abyss'));
  const [selectedAgent, setSelectedAgent] = useState('Sova');
  const [copiedId, setCopiedId] = useState(null);

  React.useEffect(() => {
    if (initialMap && maps.includes(initialMap)) {
      setSelectedMap(initialMap);
    }
  }, [initialMap]);

  const lineups = [
    // 1. ABYSS HARİTASI (YENİ VE ÖZEL)
    {
      id: 'abyss-1',
      map: 'Abyss',
      agent: 'Sova',
      site: 'A Site (Default Spike Çözüm İptali)',
      type: 'Çifte Şok Oku (Double Shock Dart)',
      difficulty: 'Kolay / Etkili',
      stand: 'A-Lobi ana köprü arkasındaki çift kutunun sol köşesinde sabit durun.',
      aim: 'Şarj barının sağ elmas ucunu gökyüzündeki sivri bulutun ucuna getirin.',
      charge: '1. Ok: 2 Bar Sekmesiz -> 2. Ok: 1 Bar Sekmesiz',
      desc: 'Düşman spike çözmeye başladığı anda atılırsa havada birleşip spike üzerine tam 155 HP vurur ve çözeni anında eler.'
    },
    {
      id: 'abyss-2',
      map: 'Abyss',
      agent: 'Sova',
      site: 'Mid & Kütüphane Erken Bilgi Oku',
      type: 'Recon Bolt (Keşif Oku)',
      difficulty: 'Orta',
      stand: 'Savunma başlangıç çizgisi, B rotasyon kapısının sol direği.',
      aim: 'Abyss haritasındaki asılı dev kütüğün ortasındaki sarı yaprağa nişan alın.',
      charge: 'Full Bar (3 Bar), 1 Sekme',
      desc: 'Raunt başlangıcında Mid kütüphanesinden hücum eden 5 düşmanı da anında tarayarak takımınıza duvar arkası görüşü verir.'
    },
    {
      id: 'abyss-3',
      map: 'Abyss',
      agent: 'Viper',
      site: 'B Site Dipsiz Kanyon',
      type: 'Tek Yönlü Zehir Bulutu (One-Way Poison Cloud)',
      difficulty: 'Pro',
      stand: 'B-Main giriş rampasındaki kırık korkuluğun ucu.',
      aim: 'Köprünün metal halat bağlantısındaki vidaya crosshairi koyup zıplayarak sağ tık atın.',
      charge: 'Zıplayarak Sağ Tık',
      desc: 'Düşman köprüden geçerken ayakları net görünür, siz onlara kafadan sıkarken onlar duman yüzünden sizi göremez ve uçuruma düşer.'
    },
    {
      id: 'abyss-4',
      map: 'Abyss',
      agent: 'Killjoy',
      site: 'B Site Gizli Spike Tuzağı',
      type: 'Nanoswarm (Çift Çözüm Önleyici Sürü Bombası)',
      difficulty: 'Kolay',
      stand: 'B Site köprü üstü tahta platform.',
      aim: 'Default plant alanındaki iki tahta çıtanın birleştiği çatlağa bırakın.',
      charge: 'Sol Tık Bırakma',
      desc: 'Spike sesini duyduğunuz an etkinleştirin; dipsiz kanyon kenarında kaçacak yer olmadığı için çözen oyuncu 1.2 saniyede ölür.'
    },

    // 2. ASCENT HARİTASI
    {
      id: 'ascent-1',
      map: 'Ascent',
      agent: 'Sova',
      site: 'A Site (Default Plant)',
      type: 'Shock Dart (Şok Oku)',
      difficulty: 'Kolay',
      stand: 'A Lobby köşesinde kutunun yanında durun.',
      aim: 'Kulenin sağ anten ucunu şarj barının sol çizgisiyle hizalayın.',
      charge: '1 Bar, 0 Sekme',
      desc: 'Default kurulan spike çözülmesini engellemek için anında 150 HP hasar verir.'
    },
    {
      id: 'ascent-2',
      map: 'Ascent',
      agent: 'Viper',
      site: 'A Main Giriş',
      type: 'One-Way Smoke',
      difficulty: 'Pro',
      stand: 'A Short giriş basamağı.',
      aim: 'Tabela çerçevesinin üst sol vidasına zıplayarak sağ tık.',
      charge: 'Zıplayarak Fırlat',
      desc: 'Düşmanlar ayaklarınızı göremezken siz onların bacaklarını net görürsünüz.'
    },

    // 3. BIND HARİTASI
    {
      id: 'bind-1',
      map: 'Bind',
      agent: 'Killjoy',
      site: 'B Site (Hookah & Long)',
      type: 'Swarm Grenade Trap',
      difficulty: 'Kolay',
      stand: 'B Site tüp arkası.',
      aim: 'Default plant alanındaki halının ortası.',
      charge: 'Sol Tık',
      desc: 'Spike kurma sesini duyduğunuz an etkinleştirin, kurucuyu saniyede eler.'
    },
    {
      id: 'bind-2',
      map: 'Bind',
      agent: 'Viper',
      site: 'A Site & U-Hall',
      type: 'Toxic Screen (Zehir Perdesi)',
      difficulty: 'Kolay',
      stand: 'A Short kutu kenarı.',
      aim: 'U-Hall kapısı ile Lambaları ikiye bölecek hatta ateşleyin.',
      charge: 'Sol Tık Ateş',
      desc: 'Savunmanın tüm A görüşünü keserek takımın rahatça Spike kurmasını sağlar.'
    }
  ];

  const filtered = lineups.filter(
    (item) => item.map === selectedMap && item.agent === selectedAgent
  );

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!isPro) {
    return (
      <div className="glass-card p-12 rounded-3xl border border-yellow-500/20 text-center space-y-5 max-w-2xl mx-auto my-8">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-yellow-500/20 via-blue-500/20 to-val-red/20 border border-yellow-500/40 mx-auto flex items-center justify-center shadow-[0_0_40px_rgba(234,179,8,0.3)]">
          <Map className="w-10 h-10 text-yellow-400 animate-pulse" />
        </div>
        <div className="space-y-2">
          <span className="text-[11px] font-black uppercase tracking-widest text-yellow-400 bg-yellow-500/10 px-3 py-1 rounded-full border border-yellow-500/20 flex items-center gap-1.5 w-max mx-auto">
            <Sparkles className="w-3.5 h-3.5" />
            <span>VIP ÖZEL // LINEUP VAULT</span>
          </span>
          <h2 className="text-2xl font-black text-white">VIP Ajan Lineup & Taktik Rehberi</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Abyss, Ascent, Bind ve tüm haritalarda Sova çifte şok okları, Viper one-way dumanları ve Killjoy tuzaklarını açmak için VIP anahtarınızı girin.
          </p>
        </div>

        <button
          onClick={onOpenUpgrade}
          className="px-8 py-3.5 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-black text-sm rounded-xl transition shadow-[0_0_20px_rgba(234,179,8,0.4)] flex items-center justify-center gap-2 mx-auto"
        >
          <Lock className="w-4 h-4" />
          <span>VIP Anahtarını Gir & Lineup Kütüphanesini Aç</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.4)] flex-shrink-0">
              <Compass className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">VIP Nokta Atışı Lineup Kütüphanesi</h3>
              <p className="text-xs text-slate-400">
                Harita ve ajanını seç; spike çözme iptalleri, one-way sisler ve tarama noktalarını gör.
              </p>
            </div>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold">
            Abyss & 2026 Sezonu Güncel
          </span>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-1.5 block">
              Harita Seçimi:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {maps.map((m) => (
                <button
                  key={m}
                  onClick={() => setSelectedMap(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    selectedMap === m
                      ? 'bg-val-red text-white shadow-[0_0_12px_rgba(255,70,85,0.4)]'
                      : 'bg-black/40 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  {m === 'Abyss' ? '🕳️ Abyss (Yeni)' : m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-1.5 block">
              Ajan Seçimi:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {agents.map((ag) => (
                <button
                  key={ag}
                  onClick={() => setSelectedAgent(ag)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    selectedAgent === ag
                      ? 'bg-cyan-600 text-white shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                      : 'bg-black/40 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  {ag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lineup Cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="glass-card p-12 text-center text-slate-400 rounded-2xl border border-white/5 space-y-2">
            <Target className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-sm font-bold text-white">Bu Harita ve Ajan Kombinasyonu İçin Lineup Aranıyor</p>
            <p className="text-xs text-slate-500">
              Lütfen yukarıdan <strong>Abyss</strong> veya <strong>Ascent</strong> haritasında <strong>Sova</strong> veya <strong>Viper</strong> seçin.
            </p>
          </div>
        ) : (
          filtered.map((lineup) => (
            <div
              key={lineup.id}
              className="glass-card p-6 rounded-2xl border border-white/5 hover:border-cyan-500/40 transition space-y-4 relative overflow-hidden group"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded-lg bg-val-red/20 text-val-red border border-val-red/30 text-xs font-black">
                    {lineup.site}
                  </span>
                  <span className="text-base font-black text-white">{lineup.type}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-slate-300 font-semibold">
                    Zorluk: {lineup.difficulty}
                  </span>
                  <button
                    onClick={() => handleCopy(lineup.id, `${lineup.map} - ${lineup.site} (${lineup.type}): Durulacak yer: ${lineup.stand} | Nişan: ${lineup.aim} | Atış: ${lineup.charge}`)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition flex items-center gap-1 text-[11px]"
                    title="Taktiği Kopyala"
                  >
                    {copiedId === lineup.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === lineup.id ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                </div>
              </div>

              {/* Step by Step HUD Alignment */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-black/50 border border-white/5 space-y-1">
                  <span className="text-cyan-400 font-bold flex items-center gap-1.5 text-[11px]">
                    <Target className="w-3.5 h-3.5" />
                    <span>1. Durulacak Nokta:</span>
                  </span>
                  <p className="text-slate-300 text-[11px] leading-relaxed">{lineup.stand}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-black/50 border border-white/5 space-y-1">
                  <span className="text-amber-400 font-bold flex items-center gap-1.5 text-[11px]">
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>2. Nişan & HUD Hizalama:</span>
                  </span>
                  <p className="text-slate-300 text-[11px] leading-relaxed">{lineup.aim}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-black/50 border border-white/5 space-y-1">
                  <span className="text-emerald-400 font-bold flex items-center gap-1.5 text-[11px]">
                    <Zap className="w-3.5 h-3.5" />
                    <span>3. Şarj & Fırlatma:</span>
                  </span>
                  <p className="text-emerald-300 font-bold text-[11px] leading-relaxed">{lineup.charge}</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-[11px] text-slate-400">
                <strong className="text-white">Taktiksel Sonuç: </strong>
                {lineup.desc}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
