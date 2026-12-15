import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  Crown,
  MonitorDown,
  Swords,
  Crosshair,
  Flame,
  Bomb,
  Gamepad2,
  Gauge,
  ArrowRight,
  Clock,
  Star,
  Activity,
  Bot
} from 'lucide-react';

const ALL_GAMES = [
  {
    id: 'valorant',
    name: 'VALORANT',
    subtitle: 'Canlı Maç, 2D Isı Haritası, AI Koç',
    badge: 'CANLI API',
    badgeColor: 'bg-emerald-500 text-black',
    gradient: 'from-[#ff4655] via-[#8b1725] to-[#0d111a]',
    accent: 'border-[#ff4655]/60',
    icon: Crosshair,
    art: 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/fullportrait.png'
  },
  {
    id: 'lol',
    name: 'LEAGUE OF LEGENDS',
    subtitle: 'Otomatik Rün, Eşya Dizilimi & Sohbet',
    badge: 'BLITZ MODU',
    badgeColor: 'bg-amber-400 text-black',
    gradient: 'from-[#c89b3c] via-[#3c2d12] to-[#0b101a]',
    accent: 'border-amber-400/60',
    icon: Swords,
    art: 'https://ddragon.leagueoflegends.com/cdn/img/champion/loading/Quinn_0.jpg'
  },
  {
    id: 'apex',
    name: 'APEX LEGENDS',
    subtitle: 'Yakında • Canlı API Hazırlanıyor',
    badge: 'BETA • YAKINDA',
    badgeColor: 'bg-amber-500/20 text-amber-300 border border-amber-500/35',
    gradient: 'from-[#dc2626] via-[#5c1118] to-[#0c1018]',
    accent: 'border-red-500/25',
    icon: Flame,
    art: null,
    comingSoon: true
  },
  {
    id: 'cs2',
    name: 'COUNTER-STRIKE 2',
    subtitle: 'Yakında • Faceit & Premier API',
    badge: 'BETA • YAKINDA',
    badgeColor: 'bg-amber-500/20 text-amber-300 border border-amber-500/35',
    gradient: 'from-[#f59e0b] via-[#5b3808] to-[#0c1018]',
    accent: 'border-amber-500/25',
    icon: Bomb,
    art: null,
    comingSoon: true
  },
  {
    id: 'fortnite',
    name: 'FORTNITE',
    subtitle: 'Yakında • Battle Royale API',
    badge: 'BETA • YAKINDA',
    badgeColor: 'bg-amber-500/20 text-amber-300 border border-amber-500/35',
    gradient: 'from-[#8b5cf6] via-[#3b1c7a] to-[#0c1018]',
    accent: 'border-violet-500/25',
    icon: Gamepad2,
    art: null,
    comingSoon: true
  },
  {
    id: 'rocketleague',
    name: 'ROCKET LEAGUE',
    subtitle: 'Yakında • MMR & Rank Takibi',
    badge: 'BETA • YAKINDA',
    badgeColor: 'bg-amber-500/20 text-amber-300 border border-amber-500/35',
    gradient: 'from-[#0ea5e9] via-[#0c3b5e] to-[#0c1018]',
    accent: 'border-sky-500/25',
    icon: Gauge,
    art: null,
    comingSoon: true
  }
];

export default function HomeHubView({
  onSelectGame,
  onSearchPlayer,
  onOpenDownload,
  onOpenPremium,
  onOpenMaps
}) {
  const [searchGame, setSearchGame] = useState('valorant');
  const [searchInput, setSearchInput] = useState('');
  const [pinnedIds, setPinnedIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('bozkurt_my_games_v1') || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {}
    return ['valorant', 'lol'];
  });

  const recentPlayers = (() => {
    try {
      return JSON.parse(localStorage.getItem('bozkurt_recent_players_v1') || '[]').slice(0, 6);
    } catch {
      return [];
    }
  })();

  const togglePinGame = (e, gameId) => {
    e.stopPropagation();
    const next = pinnedIds.includes(gameId)
      ? pinnedIds.filter((id) => id !== gameId)
      : [...pinnedIds, gameId];
    const finalList = next.length > 0 ? next : ['valorant'];
    setPinnedIds(finalList);
    try {
      localStorage.setItem('bozkurt_my_games_v1', JSON.stringify(finalList));
    } catch {}
  };

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) {
      onSelectGame(searchGame);
      return;
    }
    onSearchPlayer(searchGame, q);
  };

  const myGames = ALL_GAMES.filter((g) => !g.comingSoon && pinnedIds.includes(g.id));

  return (
    <div className="min-h-full bg-[#07090e] text-white font-sans">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-110px)]">
        {/* LEFT HERO COLUMN (Tracker.gg Iconic Dark Panel) */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-gradient-to-b from-[#101520] via-[#0c1018] to-[#080b11] border-b lg:border-b-0 lg:border-r border-white/10 p-6 sm:p-8 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-xs font-black tracking-widest uppercase">
              <img src="./icon.png" alt="WINGMAN.GG" className="w-5 h-5 rounded object-cover" />
              <span className="text-val-red">WINGMAN</span>
              <span className="text-slate-400">NETWORK</span>
            </div>

            <div className="space-y-1 font-['Teko'] uppercase tracking-wide leading-[0.95]">
              <div className="text-4xl sm:text-5xl font-black text-slate-200">OYUNUNU</div>
              <div className="inline-block bg-val-red text-white px-3 py-1 text-4xl sm:text-5xl font-black -ml-1 shadow-[0_8px_28px_rgba(255,70,85,0.4)]">
                GELİŞTİRMEK İÇİN
              </div>
              <div className="text-4xl sm:text-5xl font-black text-white pt-1">
                CANLI İSTATİSTİK
              </div>
              <div className="text-3xl sm:text-4xl font-black text-slate-400">
                VE DAHA FAZLASI.
              </div>
            </div>

            {/* Universal Quick Search Box */}
            <form onSubmit={handleQuickSubmit} className="space-y-2.5 pt-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'valorant', label: 'Valorant (Canlı)' },
                  { id: 'lol', label: 'League of Legends (Canlı)' }
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSearchGame(g.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      searchGame === g.id
                        ? 'bg-val-red text-white'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={
                    searchGame === 'valorant' || searchGame === 'lol'
                      ? 'Riot ID ara (örn: Lovesick#1999)...'
                      : 'Oyuncu adı ara...'
                  }
                  className="w-full bg-black/60 border border-white/15 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-val-red transition"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-val-red hover:bg-red-500 text-white font-extrabold text-xs transition flex items-center justify-center gap-2 shadow-[0_6px_20px_rgba(255,70,85,0.35)]"
              >
                <span>Profili &amp; Son Maçları Gör</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/10">
              <div>
                <div className="text-2xl font-black text-white font-['Teko'] tracking-wider">6 OYUN</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">Canlı Riot &amp; Espor</div>
              </div>
              <div>
                <div className="text-2xl font-black text-emerald-400 font-['Teko'] tracking-wider">3 GÜN VIP</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">PC Ücretsiz Deneme</div>
              </div>
            </div>
          </div>

          {/* Left Bottom Quick Action Buttons */}
          <div className="space-y-2 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onOpenDownload}
              className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
            >
              <MonitorDown className="w-4 h-4 text-cyan-400" />
              <span>PC, Android &amp; iOS Uygulamasını İndir</span>
            </button>
            <button
              type="button"
              onClick={onOpenPremium}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-yellow-500/20 to-amber-500/20 hover:from-yellow-500/30 hover:to-amber-500/30 border border-yellow-500/35 text-yellow-300 font-bold text-xs flex items-center justify-center gap-2 transition"
            >
              <Crown className="w-4 h-4 text-yellow-400" />
              <span>WINGMAN VIP &amp; +7 Gün Davet Ödülü</span>
            </button>
          </div>
        </aside>

        {/* RIGHT CONTENT HUB (Tracker.gg Style Games Grid + Recent Matches/Players) */}
        <div className="lg:col-span-8 xl:col-span-9 p-5 sm:p-8 space-y-8 overflow-y-auto">
          {/* Live Status Ticker Bar */}
          <div className="p-3 rounded-2xl bg-[#0e131e] border border-white/10 flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 font-black text-val-red uppercase tracking-wider text-[11px]">
              <Activity className="w-3.5 h-3.5" />
              <span>CANLI SERVİSLER</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <strong>Valorant</strong> <span className="text-emerald-400">Canlı API</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <strong>LoL</strong> <span className="text-amber-300">Otomatik Rün &amp; Eşya</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <strong>Gemini AI Koç</strong> <span className="text-cyan-300">Türkçe Sesli</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                <strong>Alt + B</strong> <span className="text-purple-300">Oyun İçi Overlay</span>
              </span>
            </div>
          </div>

          {/* MY GAMES + RECENT SEARCHED PLAYERS */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-black tracking-wide uppercase font-['Teko'] text-white">
                OYUNLARIM (MY GAMES)
              </h2>
              <span className="text-[11px] text-slate-400">Yıldız simgesiyle favori oyunlarını sabitle</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {myGames.map((g) => {
                const Icon = g.icon;
                return (
                  <div
                    key={g.id}
                    onClick={() => onSelectGame(g.id)}
                    className={`group relative h-52 rounded-2xl overflow-hidden border ${g.accent} bg-gradient-to-b ${g.gradient} cursor-pointer transition-all hover:scale-[1.02] hover:shadow-2xl`}
                  >
                    {g.art && (
                      <img
                        src={g.art}
                        alt={g.name}
                        className="absolute inset-0 w-full h-full object-cover object-top opacity-75 group-hover:opacity-90 group-hover:scale-105 transition duration-500"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent" />
                    <button
                      type="button"
                      onClick={(e) => togglePinGame(e, g.id)}
                      className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/60 text-yellow-400 hover:bg-black/80 transition"
                      title="Favorilerden çıkar"
                    >
                      <Star className="w-3.5 h-3.5 fill-yellow-400" />
                    </button>
                    <span className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[9px] font-black uppercase ${g.badgeColor}`}>
                      {g.badge}
                    </span>
                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="flex items-center gap-1.5">
                        <Icon className="w-4 h-4 text-white" />
                        <span className="font-['Teko'] text-xl font-black tracking-wide text-white leading-none">
                          {g.name}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-300 line-clamp-1 mt-0.5">{g.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* RECENT PLAYERS / QUICK JUMP TO LAST MATCHES */}
          {recentPlayers.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-val-red" />
                <h2 className="text-lg sm:text-xl font-black tracking-wide uppercase font-['Teko'] text-white">
                  SON ARATILAN OYUNCULAR &amp; MAÇLAR
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {recentPlayers.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSearchPlayer('valorant', `${p.name}#${p.tag}`)}
                    className="p-3 rounded-2xl bg-[#0e131e] hover:bg-white/5 border border-white/10 hover:border-val-red/40 flex items-center justify-between gap-3 text-left transition group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={p.avatar}
                        alt=""
                        className="w-10 h-10 rounded-xl object-cover bg-slate-900 border border-white/10 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-black text-white truncate">
                          {p.name}
                          <span className="text-slate-500 font-mono"> #{p.tag}</span>
                        </div>
                        <div className="text-[11px] font-bold text-val-red">{p.rank || 'Valorant'}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white flex-shrink-0 transition" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* ALL GAMES GRID (Tracker.gg Style Tall Poster Row) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-black tracking-wide uppercase font-['Teko'] text-white">
                TÜM OYUNLAR (ALL GAMES)
              </h2>
              <button
                type="button"
                onClick={onOpenMaps}
                className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>2D Taktik Haritalar &rarr;</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
              {ALL_GAMES.map((g) => {
                const Icon = g.icon;
                const isPinned = pinnedIds.includes(g.id);
                return (
                  <div
                    key={g.id}
                    onClick={() => {
                      if (!g.comingSoon) onSelectGame(g.id);
                    }}
                    title={g.comingSoon ? `${g.name} — Yakında (Beta)` : g.name}
                    className={`group relative h-56 rounded-2xl overflow-hidden border ${g.accent} bg-gradient-to-b ${g.gradient} transition-all ${
                      g.comingSoon
                        ? 'opacity-65 cursor-not-allowed'
                        : 'cursor-pointer hover:-translate-y-1 hover:shadow-2xl'
                    }`}
                  >
                    {g.art ? (
                      <img
                        src={g.art}
                        alt={g.name}
                        className="absolute inset-0 w-full h-full object-cover object-top opacity-70 group-hover:opacity-90 group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center opacity-20">
                        <Icon className="w-20 h-20 text-white" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent" />
                    {!g.comingSoon && (
                      <button
                        type="button"
                        onClick={(e) => togglePinGame(e, g.id)}
                        className={`absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 transition ${
                          isPinned ? 'text-yellow-400' : 'text-slate-400 hover:text-white'
                        }`}
                        title={isPinned ? 'Favorilerden çıkar' : 'Oyunlarıma ekle'}
                      >
                        <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-yellow-400' : ''}`} />
                      </button>
                    )}
                    <span className={`absolute top-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${g.badgeColor}`}>
                      {g.badge}
                    </span>
                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="font-['Teko'] text-xl font-black tracking-wide text-white leading-tight">
                        {g.name}
                      </div>
                      <p className="text-[10px] text-slate-300 line-clamp-2 mt-0.5">{g.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Bottom Promo Strip (like Tracker.gg banner) */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-[#0e1b33] via-[#132240] to-[#1a132c] border border-cyan-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 flex-shrink-0">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  WINGMAN.GG Masaüstü + Mobil — Tek VIP Kodu, 3 Gün Ücretsiz PC Deneme!
                </h3>
                <p className="text-xs text-slate-300">
                  LoL otomatik rün &amp; mağaza eşya aktarımı, Alt+B oyun içi overlay ve Türkçe Gemini sesli koç.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenDownload}
              className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-xs transition whitespace-nowrap flex-shrink-0"
            >
              Uygulamayı İndir &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
