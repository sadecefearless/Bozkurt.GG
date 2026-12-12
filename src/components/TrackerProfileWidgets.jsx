import React, { useState } from 'react';
import { Shield, Trophy, Users, Crosshair, Map, ChevronRight, MoreVertical } from 'lucide-react';

// 1. ACCURACY WIDGET (Exact Screenshot 4: Body Silhouette + AVG HS% Sparkline Chart)
export function TrackerAccuracyCard({ accuracy }) {
  if (!accuracy) return null;
  const data = accuracy;

  // Build SVG polyline path for AVG HS% chart
  const width = 220;
  const height = 56;
  const maxVal = 45;
  const points = data.hsHistory.map((val, i) => {
    const x = (i / Math.max(data.hsHistory.length - 1, 1)) * width;
    const y = height - (Math.min(val, maxVal) / maxVal) * height;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const linePoints = points.join(' ');
  const areaPoints = `0,${height} ${linePoints} ${width},${height}`;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-black text-white uppercase tracking-wider font-['Teko'] text-lg leading-none">
          ACCURACY
        </h3>
        <span className="text-[11px] text-slate-400 font-medium">Last 20 Matches</span>
      </div>
      <div className="rounded-2xl bg-[#0d121c] border border-white/10 p-4 space-y-4">
        {/* Silhouette + Percentages */}
        <div className="flex items-center justify-between gap-4">
          {/* Human Body SVG Silhouette */}
          <svg viewBox="0 0 60 115" className="w-14 h-24 flex-shrink-0">
            {/* Head */}
            <circle cx="30" cy="14" r="8" fill="#64748b" />
            {/* Body / Torso (Highlighted Emerald) */}
            <path
              d="M17 26 C17 24 22 23 30 23 C38 23 43 24 43 26 L46 60 L40 60 L38 38 L37 64 L23 64 L22 38 L20 60 L14 60 Z"
              fill="#10b981"
            />
            {/* Legs */}
            <path
              d="M23 66 L29 66 L27 110 L21 110 Z M31 66 L37 66 L39 110 L33 110 Z"
              fill="#64748b"
            />
          </svg>

          {/* Breakdown Rows */}
          <div className="flex-1 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-medium">Head</span>
              <span className="font-black text-white">{data.headPct}%</span>
              <span className="text-slate-300 font-semibold w-16 text-right">
                <strong className="text-white">{data.headHits}</strong> Hits
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-medium">Body</span>
              <span className="font-black text-emerald-400">{data.bodyPct}%</span>
              <span className="text-slate-300 font-semibold w-16 text-right">
                <strong className="text-white">{data.bodyHits}</strong> Hits
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-medium">Legs</span>
              <span className="font-black text-white">{data.legsPct}%</span>
              <span className="text-slate-300 font-semibold w-16 text-right">
                <strong className="text-white">{data.legsHits}</strong> Hits
              </span>
            </div>
          </div>
        </div>

        {/* AVG HS% Area Sparkline */}
        <div className="pt-2 border-t border-white/5">
          <div className="text-xs font-black text-white uppercase tracking-wider mb-2">AVG HS%</div>
          <div className="flex items-end gap-2">
            <div className="flex flex-col justify-between h-14 text-[9px] text-slate-500 font-mono leading-none">
              <span>45</span>
              <span>30</span>
              <span>15</span>
              <span>0</span>
            </div>
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-14 overflow-visible">
              <defs>
                <linearGradient id="hsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff4655" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#ff4655" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <polygon points={areaPoints} fill="url(#hsAreaGrad)" />
              <polyline
                points={linePoints}
                fill="none"
                stroke="#ff4655"
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

// 2. ROLES WIDGET (Exact Screenshot 3: Circular Progress Ring + Role Icon + WR & KDA)
export function TrackerRolesCard({ roles }) {
  if (!roles || roles.length === 0) return null;
  const roleList = roles;

  const roleSymbol = (name) => {
    if (name === 'Duelist') return '✦';
    if (name === 'Initiator') return '⚡';
    if (name === 'Sentinel') return '⛨';
    return '▲';
  };

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-black text-white uppercase tracking-wider font-['Teko'] text-lg leading-none px-1">
        ROLES
      </h3>
      <div className="rounded-2xl bg-[#0d121c] border border-white/10 p-4 space-y-3.5">
        {roleList.map((r) => (
          <div key={r.name} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* Circular Ring */}
              <div className="relative w-11 h-11 flex items-center justify-center flex-shrink-0">
                <svg className="w-11 h-11 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-white/10"
                    strokeWidth="3"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-val-red"
                    strokeDasharray={`${Math.min(Math.round(r.pct), 100)}, 100`}
                    strokeWidth="3"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-sm text-white font-black">{roleSymbol(r.name)}</span>
              </div>

              <div>
                <div className="text-xs text-slate-400 font-semibold">{r.name}</div>
                <div className={`text-sm font-black leading-tight ${r.wr >= 55 ? 'text-emerald-400' : 'text-white'}`}>
                  WR {r.wr.toFixed(1)}%
                </div>
                <div className="text-[10px] text-slate-400">{r.wins}W - {r.losses}L</div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-sm font-black text-white">KDA {r.kda.toFixed(2)}</div>
              <div className="text-[10px] text-slate-400 font-mono">{r.stats}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 3. TOP WEAPONS WIDGET (Exact Screenshot 2: Weapon Silhouette + Body Hit % + Kills)
export function TrackerTopWeaponsCard({ weapons, onViewAll }) {
  if (!weapons || weapons.length === 0) return null;
  const list = weapons;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-black text-white uppercase tracking-wider font-['Teko'] text-lg leading-none px-1">
        TOP WEAPONS
      </h3>
      <div className="rounded-2xl bg-[#0d121c] border border-white/10 overflow-hidden">
        <div className="divide-y divide-white/5">
          {list.map((w) => (
            <div key={w.name} className="p-3.5 flex items-center justify-between gap-2 hover:bg-white/[0.02] transition">
              {/* Weapon silhouette + Name */}
              <div className="w-28 flex-shrink-0">
                <img
                  src={w.icon}
                  alt={w.name}
                  className="h-7 w-auto object-contain opacity-90 brightness-125 mb-1.5"
                />
                <div className="text-xs font-black text-white leading-tight">{w.name}</div>
                <div className="text-[10px] text-slate-400">{w.type}</div>
              </div>

              {/* Mini Body Silhouette + Head/Body/Legs % */}
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 60 115" className="w-7 h-12 flex-shrink-0">
                  <circle cx="30" cy="14" r="8" fill="#94a3b8" />
                  <path d="M17 26 C17 24 22 23 30 23 C38 23 43 24 43 26 L46 60 L40 60 L38 38 L37 64 L23 64 L22 38 L20 60 L14 60 Z" fill="#ffffff" />
                  <path d="M23 66 L29 66 L27 110 L21 110 Z M31 66 L37 66 L39 110 L33 110 Z" fill="#64748b" />
                </svg>
                <div className="text-[11px] font-bold leading-snug">
                  <div className="text-white">{w.head}%</div>
                  <div className="text-slate-300">{w.body}%</div>
                  <div className="text-slate-500">{w.legs}%</div>
                </div>
              </div>

              {/* Kills */}
              <div className="text-right w-14">
                <div className="text-[10px] text-slate-400">Kills</div>
                <div className="text-base font-black text-white">{w.kills}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 bg-white/[0.02] border-t border-white/5">
          <button
            type="button"
            onClick={onViewAll}
            className="w-full py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition"
          >
            View All Weapons
          </button>
        </div>
      </div>
    </div>
  );
}

// 4. TOP MAPS WIDGET (Exact Screenshot 1: Map Splash Banner + Win % + Record)
export function TrackerTopMapsCard({ maps, onViewAll }) {
  if (!maps || maps.length === 0) return null;
  const list = maps;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-black text-white uppercase tracking-wider font-['Teko'] text-lg leading-none px-1">
        TOP MAPS
      </h3>
      <div className="rounded-2xl bg-[#0d121c] border border-white/10 overflow-hidden">
        <div className="px-3.5 py-2 bg-white/[0.02] border-b border-white/5 flex items-center justify-between text-[11px] text-slate-400 font-semibold">
          <span>Map</span>
          <span>Win %</span>
        </div>

        <div className="divide-y divide-white/5">
          {list.map((m) => (
            <div
              key={m.name}
              className="relative px-3.5 py-3 flex items-center justify-between overflow-hidden group"
            >
              {m.img && (
                <div
                  className="absolute inset-0 bg-cover bg-center opacity-20 group-hover:opacity-30 transition"
                  style={{ backgroundImage: `url(${m.img})` }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0d121c]/90 via-[#0d121c]/50 to-[#0d121c]/90" />

              <span className="relative z-10 text-sm font-bold text-white">{m.name}</span>
              <div className="relative z-10 text-right">
                <div
                  className={`text-sm font-black ${
                    m.highlight || m.wr >= 80
                      ? 'text-yellow-400'
                      : m.wr >= 60
                      ? 'text-white'
                      : 'text-slate-300'
                  }`}
                >
                  {m.wr.toFixed(1)}%
                </div>
                <div className="text-[10px] text-slate-400 font-semibold">{m.record}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 bg-white/[0.02] border-t border-white/5">
          <button
            type="button"
            onClick={onViewAll}
            className="w-full py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition"
          >
            View All Maps
          </button>
        </div>
      </div>
    </div>
  );
}

// 5. PREMIER ROSTER WIDGET (Tracker.gg Premier Team Members)
export function TrackerPremierRosterCard({ premierTeam }) {
  const team = premierTeam;
  if (!team || !team.roster || team.roster.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-black text-white uppercase tracking-wider font-['Teko'] text-lg leading-none">
          PREMIER ROSTER
        </h3>
        <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold">
          {team.division}
        </span>
      </div>

      <div className="rounded-2xl bg-[#0d121c] border border-white/10 overflow-hidden">
        {/* Team Header */}
        <div className="p-3.5 bg-gradient-to-r from-purple-950/40 to-[#0d121c] border-b border-white/5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-purple-400">[{team.tag}]</span>
              <span className="text-sm font-black text-white">{team.name}</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              {team.zone} • {team.record}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-black text-emerald-400">{team.score} Puan</div>
            <div className="text-[9px] text-slate-400 uppercase font-bold">Playoff Hazır</div>
          </div>
        </div>

        {/* Members */}
        <div className="divide-y divide-white/5">
          {team.roster.map((member) => (
            <div
              key={`${member.name}#${member.tag}`}
              className="px-3.5 py-2.5 flex items-center justify-between hover:bg-white/[0.02] transition"
            >
              <div className="flex items-center gap-2.5">
                <img
                  src={member.avatar}
                  alt={member.name}
                  className="w-8 h-8 rounded-full border border-white/15 bg-slate-900 object-cover"
                />
                <div>
                  <div className="text-xs font-bold text-white leading-tight">
                    {member.name}
                    <span className="text-slate-500 font-normal"> #{member.tag}</span>
                  </div>
                  <div className="text-[10px] text-slate-400">{member.role}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-slate-300">{member.rank}</span>
                {member.rankIcon && (
                  <img src={member.rankIcon} alt={member.rank} className="w-5 h-5 object-contain" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 6. LAST 20 MATCHES + 8-MATCH SCORE STRIP (Exact Screenshot 5 Top Area)
export function TrackerRecentStripCard({ last20Summary, recentStrip }) {
  if (!last20Summary && (!recentStrip || recentStrip.length === 0)) return null;
  const summary = last20Summary || {
    wins: 0,
    losses: 0,
    winRate: 0,
    kd: '0.00',
    adr: '0',
    topAgents: []
  };

  const strip = recentStrip || [];

  return (
    <div className="space-y-2.5">
      {/* Top Bar: 14W - 6L (70%) + Top 3 Agents */}
      <div className="rounded-xl bg-[#0d121c] border border-white/10 p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/5">
          <div className="text-xs font-black">
            <span className="text-emerald-400">{summary.wins}W</span>
            <span className="text-slate-500 mx-1">-</span>
            <span className="text-red-400">{summary.losses}L</span>
            <span className="text-slate-300 ml-1.5">({summary.winRate}%)</span>
          </div>
          <div className="text-[10px] text-cyan-400 font-bold mt-0.5">
            {summary.kd} K/D <span className="text-slate-600 mx-1">|</span> {summary.adr} ADR
          </div>
        </div>

        {/* Top 3 Agents Mini Bars */}
        <div className="flex flex-wrap items-center gap-4">
          {summary.topAgents.map((a) => (
            <div key={a.name} className="flex items-center gap-2 min-w-[115px]">
              <img
                src={a.icon}
                alt={a.name}
                className="w-8 h-8 rounded-lg bg-slate-900 border border-white/10 object-cover"
              />
              <div className="flex-1">
                <div className="text-[11px] font-bold text-white leading-tight">{a.record}</div>
                <div className="text-[10px] text-slate-400">K/D {a.kd}</div>
                <div className="w-full h-1 rounded-full bg-white/10 mt-1 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${a.pct}%`, backgroundColor: a.color }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 8 Horizontal Score Boxes */}
      {strip.length > 0 && (
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
          {strip.map((item, idx) => (
            <div
              key={idx}
              className={`rounded-lg p-2 text-center border border-white/5 border-b-2 transition hover:brightness-110 ${
                item.won
                  ? 'bg-emerald-950/30 border-b-emerald-400'
                  : 'bg-slate-900/80 border-b-indigo-400/70'
              }`}
            >
              <div className="text-[9px] text-slate-400 font-medium">{item.ago}</div>
              <div className="text-xs font-black my-1">
                <span className="text-white">{item.score.split(':')[0]}</span>
                <span className="text-slate-500">:</span>
                <span className="text-red-400">{item.score.split(':')[1]}</span>
              </div>
              <div className="text-[10px] font-bold text-slate-300">K/D {item.kd}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 7. BEST MATCHES WIDGET (Exact Screenshot: Red "Kills ⋮" selector + Omen/Jett/Raze/Chamber records)
export function TrackerBestMatchesCard({ bestMatches, onSelectMatch }) {
  const [metric, setMetric] = useState('kills');
  const [menuOpen, setMenuOpen] = useState(false);

  const metricOptions = [
    { id: 'kills', label: 'Kills' },
    { id: 'acs', label: 'ACS' },
    { id: 'kd', label: 'K/D' },
    { id: 'hs', label: 'HS%' }
  ];

  const list = bestMatches || [];
  if (list.length === 0) return null;

  const currentMetricLabel = metricOptions.find((m) => m.id === metric)?.label || 'Kills';

  return (
    <div className="space-y-2.5">
      <div className="px-1 space-y-2">
        <h3 className="text-sm font-black text-white uppercase tracking-wider font-['Teko'] text-lg leading-none">
          BEST MATCHES
        </h3>

        {/* Red "Kills ⋮" Metric Selector Pill */}
        <div className="relative inline-block">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#ff4655] hover:bg-red-500 text-white text-xs font-extrabold shadow-[0_0_12px_rgba(255,70,85,0.4)] transition"
          >
            <span>{currentMetricLabel}</span>
            <MoreVertical className="w-3.5 h-3.5" />
          </button>

          {menuOpen && (
            <div className="absolute left-0 mt-1 w-28 rounded-xl bg-[#131926] border border-white/15 shadow-2xl py-1 z-30">
              {metricOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setMetric(opt.id);
                    setMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs font-bold transition ${
                    metric === opt.id
                      ? 'bg-val-red/20 text-val-red'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Matches List Container */}
      <div className="rounded-2xl bg-[#0d121c] border border-white/10 p-2.5 space-y-1.5">
        {list.map((m, idx) => {
          const isTop = idx === 0 || m.isTop;
          const [myScore, enemyScore] = m.score.split(':');
          return (
            <div
              key={idx}
              onClick={() => onSelectMatch && onSelectMatch(m)}
              className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.04] hover:border-val-red/40 transition cursor-pointer"
            >
              {/* Agent Icon + Ago + Score */}
              <div className="flex items-center gap-2.5 min-w-[105px]">
                <img
                  src={m.icon}
                  alt={m.agent}
                  className="w-9 h-9 rounded-lg bg-slate-900 border border-white/10 object-cover flex-shrink-0"
                />
                <div>
                  <div className="text-[10px] text-slate-400 font-medium leading-tight">{m.ago}</div>
                  <div className="text-xs font-black mt-0.5 whitespace-nowrap">
                    <span className="text-emerald-400">{myScore}</span>
                    <span className="text-slate-500 mx-0.5">:</span>
                    <span className="text-val-red">{enemyScore}</span>
                  </div>
                </div>
              </div>

              {/* Metric (Kills / ACS / KD / HS) */}
              <div className="text-left min-w-[44px]">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">
                  {currentMetricLabel}
                </div>
                <div
                  className={`text-xs font-black mt-0.5 ${
                    isTop ? 'text-yellow-400' : 'text-white'
                  }`}
                >
                  {m[metric]}
                </div>
              </div>

              {/* Act */}
              <div className="text-left min-w-[52px]">
                <div className="text-[10px] text-slate-400 font-medium leading-tight">Act</div>
                <div
                  className={`text-xs font-black mt-0.5 whitespace-nowrap ${
                    isTop ? 'text-yellow-400' : 'text-white'
                  }`}
                >
                  {m.act}
                </div>
              </div>

              {/* Red 3 Vertical Dots */}
              <button
                type="button"
                className="text-val-red hover:text-red-400 transition p-0.5"
                title={`${m.agent} • ${m.score} (${m.act})`}
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
