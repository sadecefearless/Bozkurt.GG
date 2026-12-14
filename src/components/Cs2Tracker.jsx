import React, { useState } from 'react';
import {
  Search,
  Crosshair,
  Flame,
  Award,
  TrendingUp,
  Target,
  Zap,
  Shield,
  Layers,
  History
} from 'lucide-react';
import { MOCK_CS2_PLAYERS } from '../services/multiGameData';
import { fetchGameTrackerProfile } from '../services/api';

export default function Cs2Tracker() {
  const [query, setQuery] = useState('s1mple#navi');
  const [player, setPlayer] = useState({ ...MOCK_CS2_PLAYERS['s1mple#navi'], isRealLive: false });
  const [apiNotice, setApiNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsLoading(true);
    setApiNotice('');
    const live = await fetchGameTrackerProfile('cs2', query.trim(), 'FACEIT');
    if (live?.isRealLive) {
      setPlayer({ ...live, isRealLive: true });
      setIsLoading(false);
      return;
    }
    const q = query.trim().toLowerCase();
    if (MOCK_CS2_PLAYERS[q]) {
      setPlayer({ ...MOCK_CS2_PLAYERS[q], isRealLive: false });
      setApiNotice(live?.error || 'Canlı Faceit CS2 API için Vercel sunucusunda FACEIT_API_KEY tanımlı olmalıdır (örnek pro vitrini gösteriliyor).');
    } else {
      setPlayer(null);
      setApiNotice(live?.error || `${query.trim()} için canlı Faceit CS2 verisi alınamadı. Gerçek veri için FACEIT_API_KEY gereklidir.`);
    }
    setIsLoading(false);
  };

  const quickPicks = ['s1mple#navi', 'm0NESY#g2', 'NiKo#falcons', 'ZywOo#vitality'];

  return (
    <div className="space-y-6 select-none font-sans">
      {/* Search Bar */}
      <div className="glass-card p-4 rounded-2xl border border-white/5 space-y-3">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Steam ID, Özel URL veya Oyuncu Adı ara (örn: s1mple)..."
              className="w-full bg-black/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-black font-extrabold text-sm rounded-xl transition shadow-[0_0_15px_rgba(245,158,11,0.4)] disabled:opacity-50"
          >
            {isLoading ? <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> : <Crosshair className="w-4 h-4" />}
            <span>CS2 Profilini İncele</span>
          </button>
        </form>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-300">Örnek Esporcular:</span>
          <div className="flex flex-wrap gap-1.5">
            {quickPicks.map((p) => (
              <button
                key={p}
                onClick={() => {
                  setQuery(p);
                  setApiNotice('');
                  setPlayer({ ...MOCK_CS2_PLAYERS[p], isRealLive: false });
                }}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/5 transition text-[11px]"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {apiNotice && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
          <strong className="text-amber-300">Bilgi:</strong> {apiNotice}
        </div>
      )}

      {player && (
        <div className="space-y-6">
          {/* CS2 Player Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-amber-500/20 bg-gradient-to-r from-[#17130e] via-[#1c1810] to-[#0c0d12] p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl border-2 border-amber-500 object-cover shadow-[0_0_20px_rgba(245,158,11,0.3)] bg-slate-800 flex items-center justify-center text-3xl font-black text-amber-400">
                  CS2
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-2xl font-black text-white">{player.name}</h2>
                    <span className="text-slate-400 text-sm font-semibold">#{player.tag}</span>
                    <span className="text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-md font-bold uppercase">
                      {player.platform}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                      player.isRealLive
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                    }`}>
                      {player.isRealLive ? '● Canlı Faceit CS2 Verisi' : '● Beta / Örnek Vitrin Verisi'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Faceit: <strong className="text-white">Seviye {player.faceitLevel}</strong> ({player.faceitElo} ELO) • Toplam {player.stats.matches} Maç
                  </p>
                </div>
              </div>

              {/* CS2 Premier Rating Card */}
              <div className="flex items-center gap-4 bg-black/40 border border-amber-500/30 px-6 py-3 rounded-2xl backdrop-blur-md">
                <Award className="w-10 h-10 text-amber-400" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    CS2 Premier Derecesi
                  </div>
                  <div className="text-2xl font-black text-amber-400 font-mono">
                    {player.premierRating}
                  </div>
                  <div className="text-xs text-emerald-400 font-bold">
                    %{player.stats.winRate} Kazanma
                  </div>
                </div>
              </div>
            </div>

            {/* Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
              <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                <div className="text-slate-400 text-[11px] font-medium flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-amber-400" />
                  <span>K/D Oranı</span>
                </div>
                <div className="text-xl font-black text-white mt-1">{player.stats.kd}</div>
              </div>
              <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                <div className="text-slate-400 text-[11px] font-medium flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-orange-400" />
                  <span>Ortalama Hasar (ADR)</span>
                </div>
                <div className="text-xl font-black text-white mt-1">{player.stats.adr}</div>
              </div>
              <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                <div className="text-slate-400 text-[11px] font-medium flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-red-400" />
                  <span>Kafa Vuruşu % (HS)</span>
                </div>
                <div className="text-xl font-black text-white mt-1">%{player.stats.hsPct}</div>
              </div>
              <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                <div className="text-slate-400 text-[11px] font-medium flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Galibiyet Sayısı</span>
                </div>
                <div className="text-xl font-black text-emerald-400 mt-1">{player.stats.wins} G</div>
              </div>
            </div>
          </div>

          {/* Top Weapons & Recent Premier Matches */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="glass-card p-5 rounded-2xl border border-white/5">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                <span>En Çok Kullanılan Silahlar</span>
              </h3>
              <div className="space-y-3">
                {player.topWeapons.map((w) => (
                  <div key={w.name} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
                    <div>
                      <div className="text-sm font-bold text-white">{w.name}</div>
                      <div className="text-[10px] text-slate-400">{w.kills} Leş</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-amber-400">%{w.hs} HS</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 glass-card p-5 rounded-2xl border border-white/5">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <History className="w-4 h-4 text-amber-400" />
                <span>Son Premier / Faceit Karşılaşmaları</span>
              </h3>
              <div className="space-y-2.5">
                {player.recentMatches.map((m) => {
                  const isWin = m.result === 'VICTORY';
                  return (
                    <div
                      key={m.id}
                      className={`p-3 rounded-xl border flex items-center justify-between ${
                        isWin ? 'bg-emerald-500/[0.04] border-emerald-500/20' : 'bg-red-500/[0.04] border-red-500/20'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-black ${isWin ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isWin ? 'GALİBİYET' : 'MAĞLUBİYET'}
                          </span>
                          <span className="text-xs font-bold text-white">{m.score}</span>
                          <span className="text-xs text-slate-400">• {m.map}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">Rating: {m.rating} • {m.adr} ADR</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold text-white">{m.kills} / {m.deaths}</div>
                        <div className="text-[10px] text-slate-400">K / D</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
