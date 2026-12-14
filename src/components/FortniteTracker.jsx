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
  Users
} from 'lucide-react';
import { MOCK_FORTNITE_PLAYERS } from '../services/multiGameData';
import { fetchGameTrackerProfile } from '../services/api';

export default function FortniteTracker() {
  const [query, setQuery] = useState('ninja');
  const [player, setPlayer] = useState({ ...MOCK_FORTNITE_PLAYERS['ninja'], isRealLive: false });
  const [apiNotice, setApiNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsLoading(true);
    setApiNotice('');
    const live = await fetchGameTrackerProfile('fortnite', query.trim(), 'EPIC');
    if (live?.isRealLive) {
      setPlayer({ ...live, isRealLive: true });
      setIsLoading(false);
      return;
    }
    const q = query.trim().toLowerCase();
    if (MOCK_FORTNITE_PLAYERS[q]) {
      setPlayer({ ...MOCK_FORTNITE_PLAYERS[q], isRealLive: false });
      setApiNotice(live?.error || 'Canlı Fortnite verisi için Vercel sunucusunda FORTNITE_API_KEY tanımlı olmalıdır (örnek pro vitrini gösteriliyor).');
    } else {
      setPlayer(null);
      setApiNotice(live?.error || `${query.trim()} için canlı Fortnite verisi alınamadı. Gerçek veri için FORTNITE_API_KEY gereklidir.`);
    }
    setIsLoading(false);
  };

  const quickPicks = ['ninja', 'mongraal', 'bugha', 'clix'];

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
              placeholder="Epic Games kullanıcı adı ara (örn: Ninja, Bugha)..."
              className="w-full bg-black/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm rounded-xl transition shadow-[0_0_15px_rgba(168,85,247,0.4)] disabled:opacity-50"
          >
            {isLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Crosshair className="w-4 h-4" />}
            <span>Fortnite Profilini İncele</span>
          </button>
        </form>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-300">Popüler Oyuncular:</span>
          <div className="flex flex-wrap gap-1.5">
            {quickPicks.map((p) => (
              <button
                key={p}
                onClick={() => {
                  setQuery(p);
                  setApiNotice('');
                  setPlayer({ ...MOCK_FORTNITE_PLAYERS[p], isRealLive: false });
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
          {/* Fortnite Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-purple-500/20 bg-gradient-to-r from-[#170e24] via-[#120c1c] to-[#0a0812] p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl border-2 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.3)] bg-slate-800 flex items-center justify-center text-3xl font-black text-purple-400">
                  FN
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-2xl font-black text-white">{player.name}</h2>
                    <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-md font-bold uppercase">
                      {player.platform}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                      player.isRealLive
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                    }`}>
                      {player.isRealLive ? '● Canlı Fortnite API' : '● Beta / Örnek Vitrin Verisi'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Seviye: <strong className="text-white">{player.level}</strong> • Toplam {player.stats.matches} Maç
                  </p>
                </div>
              </div>

              {/* Unreal Rank Badge */}
              <div className="flex items-center gap-4 bg-black/40 border border-purple-500/30 px-6 py-3 rounded-2xl backdrop-blur-md">
                <Trophy className="w-10 h-10 text-purple-400" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Dereceli Battle Royale
                  </div>
                  <div className="text-xl font-black text-purple-400">
                    {player.rank}
                  </div>
                  <div className="text-xs text-emerald-400 font-bold">
                    %{player.stats.winRate} Kazanma Oranı
                  </div>
                </div>
              </div>
            </div>

            {/* Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
              <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                <div className="text-slate-400 text-[11px] font-medium flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-yellow-400" />
                  <span>Toplam Galibiyet</span>
                </div>
                <div className="text-xl font-black text-yellow-400 mt-1">{player.stats.wins} Win</div>
              </div>
              <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                <div className="text-slate-400 text-[11px] font-medium flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-purple-400" />
                  <span>K/D Oranı</span>
                </div>
                <div className="text-xl font-black text-white mt-1">{player.stats.kd}</div>
              </div>
              <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                <div className="text-slate-400 text-[11px] font-medium flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-red-400" />
                  <span>Toplam Avlama</span>
                </div>
                <div className="text-xl font-black text-white mt-1">{player.stats.kills}</div>
              </div>
              <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                <div className="text-slate-400 text-[11px] font-medium flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Kazanma %</span>
                </div>
                <div className="text-xl font-black text-emerald-400 mt-1">%{player.stats.winRate}</div>
              </div>
            </div>
          </div>

          {/* Mode Breakdown (Solo, Duo, Squad) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-2">
              <h3 className="text-xs font-bold text-slate-300 uppercase">Tekli (Solo)</h3>
              <div className="text-2xl font-black text-white">{player.modes.solo.wins} Galibiyet</div>
              <div className="text-xs text-slate-400">K/D: {player.modes.solo.kd} • %{player.modes.solo.winRate} WR</div>
            </div>
            <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-2">
              <h3 className="text-xs font-bold text-slate-300 uppercase">İkili (Duo)</h3>
              <div className="text-2xl font-black text-white">{player.modes.duo.wins} Galibiyet</div>
              <div className="text-xs text-slate-400">K/D: {player.modes.duo.kd} • %{player.modes.duo.winRate} WR</div>
            </div>
            <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-2">
              <h3 className="text-xs font-bold text-slate-300 uppercase">Ekipli (Squad)</h3>
              <div className="text-2xl font-black text-white">{player.modes.squad.wins} Galibiyet</div>
              <div className="text-xs text-slate-400">K/D: {player.modes.squad.kd} • %{player.modes.squad.winRate} WR</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
