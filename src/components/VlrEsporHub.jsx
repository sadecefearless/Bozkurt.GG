import React from 'react';
import {
  Trophy,
  Tv,
  Calendar,
  Flame,
  ExternalLink,
  ShieldAlert,
  ChevronRight,
  TrendingUp,
  Activity
} from 'lucide-react';
import { VLR_ESPORTS_MATCHES } from '../services/multiGameData';

export default function VlrEsporHub() {
  return (
    <div className="space-y-6 select-none">
      {/* VLR.gg / SkyDev Header Banner */}
      <div className="glass-card p-6 rounded-2xl border border-red-500/20 bg-gradient-to-r from-red-950/30 via-slate-900 to-black relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <h2 className="text-2xl font-black text-white font-['Teko'] text-3xl tracking-wide uppercase">
                VLR // SKYDEV ESPOR CANLI MERKEZİ
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              VCT Champions, Masters ve EMEA turnuvalarındaki anlık maç skorları, fikstür ve takım istatistikleri.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs bg-red-500/10 text-red-400 border border-red-500/30 px-3 py-1.5 rounded-xl font-bold">
            <Activity className="w-4 h-4 animate-spin" />
            <span>Canlı VCT Ticker Aktif</span>
          </div>
        </div>
      </div>

      {/* Live Matches List */}
      <div className="space-y-4">
        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
          <Tv className="w-4 h-4 text-red-500" />
          <span>Günün Canlı ve Tamamlanan Espor Maçları</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {VLR_ESPORTS_MATCHES.map((m) => {
            const isLive = m.status === 'CANLI';
            return (
              <div
                key={m.id}
                className={`glass-card p-5 rounded-2xl border transition space-y-4 ${
                  isLive
                    ? 'border-red-500/30 bg-red-950/10 shadow-[0_0_20px_rgba(255,70,85,0.15)]'
                    : 'border-white/5 bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[11px] font-bold text-slate-300 truncate max-w-[180px]">
                    {m.event}
                  </span>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      isLive
                        ? 'bg-red-500 text-white animate-pulse'
                        : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>

                {/* Team 1 vs Team 2 */}
                <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{m.team1.logo}</span>
                      <span className="text-sm font-black text-white">{m.team1.name}</span>
                    </div>
                    <span className="text-base font-black text-white">{m.team1.score}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{m.team2.logo}</span>
                      <span className="text-sm font-black text-white">{m.team2.name}</span>
                    </div>
                    <span className="text-base font-black text-white">{m.team2.score}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-white/5">
                  <span className="text-slate-400 text-[11px] font-medium">{m.time}</span>
                  <span className="text-red-400 font-bold text-[11px]">{m.currentScore}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* VCT Rankings / Standings */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
          <Trophy className="w-4 h-4 text-yellow-400" />
          <span>VCT EMEA 2026 Sezon Puan Durumu</span>
        </h3>

        <div className="space-y-2">
          {[
            { rank: 1, team: 'FUT Esports', flag: '🇹🇷', record: '8G - 1M', points: 24, diff: '+48' },
            { rank: 2, team: 'Fnatic', flag: '🇪🇺', record: '7G - 2M', points: 21, diff: '+39' },
            { rank: 3, team: 'BBL Esports', flag: '🇹🇷', record: '6G - 3M', points: 18, diff: '+22' },
            { rank: 4, team: 'Natus Vincere', flag: '🇺🇦', record: '5G - 4M', points: 15, diff: '+12' },
            { rank: 5, team: 'Team Liquid', flag: '🇳🇱', record: '4G - 5M', points: 12, diff: '-8' }
          ].map((t) => (
            <div
              key={t.rank}
              className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-6 text-center font-black text-sm ${
                    t.rank === 1 ? 'text-yellow-400' : t.rank === 2 ? 'text-slate-300' : 'text-amber-600'
                  }`}
                >
                  #{t.rank}
                </span>
                <span className="text-lg">{t.flag}</span>
                <span className="text-xs font-bold text-white">{t.team}</span>
              </div>

              <div className="flex items-center gap-6">
                <span className="text-xs font-bold text-slate-400">{t.record}</span>
                <span className="text-xs font-bold text-emerald-400">{t.diff} Averaj</span>
                <span className="text-xs font-black text-yellow-400">{t.points} Puan</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
