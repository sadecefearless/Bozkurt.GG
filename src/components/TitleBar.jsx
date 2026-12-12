import React, { useState, useEffect } from 'react';
import { Minus, Square, X, Wifi, Sparkles, Crown } from 'lucide-react';

export default function TitleBar({ activeGame, license, onOpenUpgrade }) {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (window.electronAPI && window.electronAPI.isDesktop) {
      setIsDesktop(true);
    }
  }, []);

  const handleMinimize = () => {
    if (window.electronAPI) window.electronAPI.minimize();
  };

  const handleMaximize = () => {
    if (window.electronAPI) window.electronAPI.maximize();
  };

  const handleClose = () => {
    if (window.electronAPI) window.electronAPI.close();
  };

  const isValorant = activeGame === 'valorant';
  const isPro = license?.isPro;

  return (
    <header className="h-10 bg-[#080b11] border-b border-white/5 flex items-center justify-between px-3 text-xs select-none titlebar-drag-region z-50">
      {/* Left: App Brand & Status */}
      <div className="flex items-center gap-3 titlebar-no-drag">
        <div className={`flex items-center gap-2 font-bold tracking-wider text-sm ${isValorant ? 'text-val-red' : 'text-lol-gold'}`}>
          <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${isValorant ? 'bg-val-red shadow-[0_0_8px_#ff4655]' : 'bg-lol-blue shadow-[0_0_8px_#0ac8b9]'}`} />
          <span className="font-extrabold uppercase font-['Teko'] text-lg tracking-widest leading-none">
            {isValorant ? 'VLR // TRACKER' : 'RIFT // TRACKER'}
          </span>
          <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-slate-300 font-normal">
            COMPANION
          </span>
        </div>

        {/* License Badge / Upgrade Button */}
        <div className="pl-2 border-l border-white/10">
          {isPro ? (
            <span className="flex items-center gap-1 text-[10px] font-black bg-yellow-500/15 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded-full">
              <Crown className="w-3 h-3 text-yellow-400" />
              <span>{license.tier}</span>
            </span>
          ) : (
            <button
              onClick={onOpenUpgrade}
              className="flex items-center gap-1 text-[10px] font-extrabold bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black px-2.5 py-0.5 rounded-full shadow-[0_0_12px_rgba(234,179,8,0.4)] transition animate-pulse"
            >
              <Sparkles className="w-3 h-3" />
              <span>PRO'ya Yükselt</span>
            </button>
          )}
        </div>
      </div>

      {/* Center: Riot Services Online */}
      <div className="hidden md:flex items-center gap-2 text-slate-400 text-[11px]">
        <Wifi className="w-3.5 h-3.5 text-emerald-400" />
        <span>Riot API & Tracker Ağları: Çevrimiçi</span>
      </div>

      {/* Right: Window Controls */}
      <div className="flex items-center gap-1 titlebar-no-drag">
        {isDesktop ? (
          <>
            <button
              onClick={handleMinimize}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded transition"
              title="Simge Durumuna Küçült"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleMaximize}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded transition"
              title="Tam Ekran / Normal Boyut"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-red-600 rounded transition"
              title="Kapat"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </>
        ) : (
          <div className="text-[10px] text-slate-500 bg-slate-900/80 px-2 py-0.5 rounded border border-white/5">
            Web & Desktop Ready
          </div>
        )}
      </div>
    </header>
  );
}
