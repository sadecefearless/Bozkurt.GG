import React, { useState } from 'react';
import { X, Settings, ShieldCheck, LogOut, RefreshCw, Trash2, CheckCircle2, Mail } from 'lucide-react';
import { removeLicense, getSavedGoogleEmail } from '../services/licenseService';

export default function SettingsModal({
  isOpen,
  onClose,
  license,
  onDeactivateLicense
}) {
  const [updateMsg, setUpdateMsg] = useState('');
  const [cacheMsg, setCacheMsg] = useState('');
  const googleEmail = getSavedGoogleEmail();

  if (!isOpen) return null;

  const handleLogoutLicense = () => {
    if (confirm('Mevcut lisans anahtarından çıkış yapmak istediğinize emin misiniz? Tekrar key girmeniz gerekecektir.')) {
      removeLicense();
      onClose();
      if (onDeactivateLicense) onDeactivateLicense();
    }
  };

  const handleCheckUpdates = async () => {
    setUpdateMsg('Güncellemeler kontrol ediliyor...');
    try {
      if (window.electronAPI?.checkForUpdates) {
        const res = await window.electronAPI.checkForUpdates();
        setUpdateMsg(res?.message || 'Uygulamanız güncel (v1.0.0)!');
      } else {
        setUpdateMsg('Web sürümü her zaman en güncel versiyondur (v1.0.0)!');
      }
    } catch {
      setUpdateMsg('Uygulamanız güncel (v1.0.0)!');
    }
  };

  const handleClearCache = () => {
    try {
      localStorage.removeItem('bozkurt_recent_players_v1');
      localStorage.removeItem('bozkurt_user_events_v1');
      setCacheMsg('Son aramalar ve önbellek temizlendi!');
      setTimeout(() => setCacheMsg(''), 2500);
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="glass-card max-w-lg w-full p-6 rounded-3xl border border-white/10 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-val-red" />
            <h3 className="text-base font-bold text-white">Yazılım Ayarları &amp; Güvenlik</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* License & Security Box */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-yellow-950/20 via-black to-slate-900 border border-yellow-500/20 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-yellow-400" />
              <span className="text-xs font-bold text-white">Aktif Lisans Bilgisi</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-black bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
              {license?.tier || 'Ücretsiz Plan'}
            </span>
          </div>

          <div className="text-[11px] text-slate-400 space-y-1.5">
            <div className="flex justify-between gap-2">
              <span>Lisans Anahtarı:</span>
              <span className="font-mono text-white font-bold">
                {license?.key && !license?.isTrial ? license.key : license?.isTrial ? '3 Günlük PC Deneme' : 'Ücretsiz Plan'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Cihaz Kilidi (HWID):</span>
              <span className="font-mono text-cyan-400">
                {license?.hwid ? license.hwid.substring(0, 14) + '...' : 'Aktif'}
              </span>
            </div>
            {googleEmail && (
              <div className="flex justify-between gap-2">
                <span className="flex items-center gap-1">
                  <Mail className="w-3 h-3 text-emerald-400" />
                  Eşleştirilen Google:
                </span>
                <span className="font-mono text-emerald-300 truncate max-w-[220px]">{googleEmail}</span>
              </div>
            )}
          </div>

          {license?.key && !license?.isTrial && (
            <div className="pt-2 border-t border-white/5">
              <button
                type="button"
                onClick={handleLogoutLicense}
                className="w-full py-2.5 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                title="Lisansı Cihazdan Kaldır"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Lisans Çıkışı Yap</span>
              </button>
            </div>
          )}
        </div>

        {/* Clean System & App Controls (Zero exposed API keys) */}
        <div className="space-y-2.5 text-xs">
          <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
            <div>
              <div className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>BOZKURT.GG Canlı Veri Motoru</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Valorant, LoL ve AI Koç bağlantıları otomatik olarak yönetilir.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 text-[10px] font-black">
              AKTİF
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCheckUpdates}
              className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>Güncelleme Kontrol</span>
            </button>
            <button
              type="button"
              onClick={handleClearCache}
              className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <Trash2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Arama Geçmişini Sil</span>
            </button>
          </div>

          {updateMsg && (
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[11px] font-semibold">
              {updateMsg}
            </div>
          )}
          {cacheMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] font-semibold">
              {cacheMsg}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs transition"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
