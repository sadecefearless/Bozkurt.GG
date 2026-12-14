import React, { useState } from 'react';
import {
  Search,
  Crosshair,
  Trophy,
  Flame,
  Award,
  TrendingUp,
  Target,
  Zap,
  Shield,
  Gauge
} from 'lucide-react';
import { MOCK_ROCKET_PLAYERS } from '../services/multiGameData';

export default function RocketLeagueTracker() {
  const [query, setQuery] = useState('squishymuffinz');
  const [player, setPlayer] = useState(MOCK_ROCKET_PLAYERS['squishymuffinz']);
  const [apiNotice, setApiNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsLoading(true);
    setApiNotice('');
    setTimeout(() => {
      const q = query.trim().toLowerCase();
      if (MOCK_ROCKET_PLAYERS[q]) {
        setPlayer(MOCK_ROCKET_PLAYERS[q]);
      } else {
        setPlayer(null);
        setApiNotice('Rocket League (Psyonix/Epic) için herkese açık resmi API sağlanmadığından kişisel hesap verisi çekilemiyor. Yalnızca örnek pro vitrini görüntülenebilir.');
      }
      setIsLoading(false);
    }, 250);
  };

  const quickPicks = ['squishymuffinz', 'zen', 'daniel', 'vatira'];

  return (
    <div className="space-y-6 select-none font-sans">
      {/* Search Header */}
      <div className="glass-card p-4 rounded-2xl border border-white/5 space-y-3">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Epic Games / Steam oyuncu adı ara (örn: Zen, SquishyMuffinz)..."
              className="w-full bg-black/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-extrabold text-sm rounded-xl transition shadow-[0_0_15px_rgba(6,182,212,0.4)] disabled:opacity-50"
          >
            {isLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Crosshair className="w-4 h-4" />}
            <span>RL Profilini Getir</span>
          </button>
        </form>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-300">Öne Çıkan Pro Oyuncular:</span>
          <div className="flex flex-wrap gap-1.5">
            {quickPicks.map((p) => (
              <button
                key={p}
                onClick={() => {
                  setQuery(p);
                  setApiNotice('');
                  setPlayer(MOCK_ROCKET_PLAYERS[p]);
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
        <>
          {/* Main Hero Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-[#071324] via-[#0d2238] to-[#091522] border border-cyan-500/20 relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial-gradient from-cyan-500/10 to-transparent pointer-events-none" />

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/30 border border-cyan-500/40 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                  <Gauge className="w-10 h-10 text-cyan-400 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <h2 className="text-2xl font-black text-white">{player.name}</h2>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold">
                      {player.platform}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/10 text-amber-300 border border-amber-500/25">
                      ● Beta / Örnek Vitrin Verisi
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <span className="font-bold text-cyan-400">{player.rank}</span>
                    <span>•</span>
                    <span className="text-slate-400 font-mono">{player.mmr}</span>
                  </div>
                </div>
              </div>

              {/* Quick Summary Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
                <div className="p-3 bg-black/40 border border-white/5 rounded-xl text-center">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Toplam Gol</p>
                  <p className="text-lg font-black text-white">{player.stats.goals.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-black/40 border border-white/5 rounded-xl text-center">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Kurtarış</p>
                  <p className="text-lg font-black text-cyan-400">{player.stats.saves.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-black/40 border border-white/5 rounded-xl text-center">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Asist</p>
                  <p className="text-lg font-black text-blue-400">{player.stats.assists.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-black/40 border border-white/5 rounded-xl text-center">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Kazanma %</p>
                  <p className="text-lg font-black text-emerald-400">%{player.stats.winRate}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Playlist Ranks Breakdown */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Trophy className="w-4 h-4 text-cyan-400" />
              <span>Rekabetçi Mod Dereceleri (Playlists)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {player.playlists.map((pl, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-black/40 border border-white/5 hover:border-cyan-500/30 transition group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-300">{pl.mode}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      Aktif
                    </span>
                  </div>
                  <p className="text-base font-black text-white mb-2">{pl.rank}</p>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Kazanma Oranı:</span>
                    <span className="font-bold text-emerald-400">%{pl.winRate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
