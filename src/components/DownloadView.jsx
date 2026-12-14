import React, { useState } from 'react';
import {
  MonitorDown,
  Smartphone,
  ShieldCheck,
  Zap,
  Swords,
  Bot,
  CheckCircle2,
  ExternalLink,
  Crown,
  X
} from 'lucide-react';

import { APP_CONFIG } from '../config';

export default function DownloadView({ onBackHome, onOpenPremium }) {
  const [mobileModal, setMobileModal] = useState(null); // 'android' | 'ios' | null
  const releaseUrl = APP_CONFIG.DOWNLOAD_URL;
  const playStoreUrl = APP_CONFIG.PLAYSTORE_URL;
  const appStoreUrl = APP_CONFIG.APPSTORE_URL;

  const openExternal = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleWindowsDownload = () => {
    if (window.electronAPI?.isDesktop) {
      openExternal(releaseUrl);
      return;
    }
    const link = document.createElement('a');
    link.href = releaseUrl;
    link.setAttribute('download', 'BOZKURT.GG Setup 1.0.0.exe');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleAndroidClick = () => {
    if (playStoreUrl) openExternal(playStoreUrl);
    else setMobileModal('android');
  };

  const handleIosClick = () => {
    if (appStoreUrl) openExternal(appStoreUrl);
    else setMobileModal('ios');
  };

  return (
    <div className="max-w-5xl mx-auto py-4 sm:py-8 space-y-8 font-sans text-white">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 text-xs font-black uppercase tracking-wider">
          <MonitorDown className="w-3.5 h-3.5" />
          <span>BOZKURT.GG RESMİ İNDİRME MERKEZİ</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black font-['Teko'] uppercase tracking-wide">
          PC, ANDROID VE IOS İÇİN BOZKURT.GG&apos;Yİ İNDİR
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto">
          Bilgisayarında <strong>3 Günlük Komple Ücretsiz VIP Deneme</strong> ile başla! Aldığın tek bir VIP kodunu
          aynı Wi-Fi ağı veya aynı Google hesabıyla hem PC&apos;nde hem telefonunda kullan.
        </p>
      </div>

      {/* 3 Platform Download Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Windows PC */}
        <div className="p-6 rounded-3xl bg-gradient-to-b from-val-red/15 via-[#0e131e] to-[#0a0e16] border border-val-red/45 shadow-2xl flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg bg-val-red text-white text-[10px] font-black uppercase">
                ÖNERİLEN • PC
              </span>
              <span className="text-[11px] text-emerald-400 font-bold">v1.0.0 • Win 10/11</span>
            </div>
            <h2 className="text-2xl font-black font-['Teko'] tracking-wide">WINDOWS MASAÜSTÜ (.EXE)</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Oyunları otomatik algılayan tam özellikli masaüstü uygulaması.
            </p>
            <ul className="space-y-2 text-xs text-slate-300 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>LoL Otomatik Rün + Mağaza Eşya Dizilimi</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Valorant Riot Lockfile Canlı Maç Radarı</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Alt + B Oyun İçi Şeffaf Overlay</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>3 Günlük Komple Ücretsiz VIP Deneme</span>
              </li>
            </ul>
          </div>
          <button
            type="button"
            onClick={handleWindowsDownload}
            className="w-full py-3 rounded-xl bg-val-red hover:bg-red-500 text-white font-extrabold text-xs transition flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(255,70,85,0.4)]"
          >
            <MonitorDown className="w-4 h-4" />
            <span>Windows Kurulum (.exe) İndir</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Android */}
        <div className="p-6 rounded-3xl bg-[#0d121c] border border-white/10 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase">
                ANDROID
              </span>
              <span className="text-[11px] text-slate-400 font-mono">com.bozkurtgg.app</span>
            </div>
            <h2 className="text-2xl font-black font-['Teko'] tracking-wide">GOOGLE PLAY (ANDROID)</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tracker.gg tarzı mobil alt menü ile cebinden maç geçmişi, rank ve AI Koç takibi.
            </p>
            <ul className="space-y-2 text-xs text-slate-300 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>PC VIP kodunla aynı Wi-Fi/Google eşleştirme</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Valorant, LoL &amp; Apex Canlı Profil Arama</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Türkçe Sesli Gemini AI Espor Koçu</span>
              </li>
            </ul>
          </div>
          <button
            type="button"
            onClick={handleAndroidClick}
            className="w-full py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/35 text-emerald-300 font-extrabold text-xs transition flex items-center justify-center gap-2"
          >
            <Smartphone className="w-4 h-4" />
            <span>{playStoreUrl ? 'Google Play\'den İndir' : 'Android Kurulum & İndir'}</span>
          </button>
        </div>

        {/* iOS */}
        <div className="p-6 rounded-3xl bg-[#0d121c] border border-white/10 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 text-[10px] font-black uppercase">
                iPHONE &amp; iPAD
              </span>
              <span className="text-[11px] text-slate-400 font-mono">iOS 15+</span>
            </div>
            <h2 className="text-2xl font-black font-['Teko'] tracking-wide">APP STORE (iOS)</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              iPhone ve iPad için optimize edilmiş tam ekran çentik uyumlu (Safe Area) native deneyim.
            </p>
            <ul className="space-y-2 text-xs text-slate-300 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-400 flex-shrink-0" />
                <span>PC VIP kodunla tek tıkla eşleştirme</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-400 flex-shrink-0" />
                <span>2D Taktik Harita &amp; Crosshair Stüdyosu</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-400 flex-shrink-0" />
                <span>Safari &quot;Ana Ekrana Ekle&quot; ile anında kurulum</span>
              </li>
            </ul>
          </div>
          <button
            type="button"
            onClick={handleIosClick}
            className="w-full py-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/35 text-sky-300 font-extrabold text-xs transition flex items-center justify-center gap-2"
          >
            <Smartphone className="w-4 h-4" />
            <span>{appStoreUrl ? 'App Store\'dan İndir' : 'iOS Kurulum & İndir'}</span>
          </button>
        </div>
      </div>

      {/* Bottom Highlights */}
      <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-300">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Riot Vanguard %100 Uyumlu
          </span>
          <span className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-400" />
            Otomatik Güncelleme
          </span>
          <span className="flex items-center gap-1.5">
            <Swords className="w-4 h-4 text-cyan-400" />
            LoL + Valorant Tek Programda
          </span>
          <span className="flex items-center gap-1.5">
            <Bot className="w-4 h-4 text-purple-400" />
            Gemini 2.5 Sesli AI Koç
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPremium}
            className="px-4 py-2 rounded-xl bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/35 text-yellow-300 font-bold text-xs flex items-center gap-1.5 transition"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>VIP Paketler</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs transition"
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>

      {/* In-App Android / iOS Install Modal */}
      {mobileModal && (
        <div
          className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setMobileModal(null)}
        >
          <div
            className="max-w-md w-full rounded-3xl bg-[#0d121c] border border-white/15 p-6 space-y-4 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <Smartphone className={`w-6 h-6 ${mobileModal === 'android' ? 'text-emerald-400' : 'text-sky-400'}`} />
              <h3 className="text-xl font-black font-['Teko'] uppercase tracking-wide text-white">
                {mobileModal === 'android' ? 'ANDROID KURULUMU (GOOGLE PLAY)' : 'iOS KURULUMU (APP STORE)'}
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {mobileModal === 'android'
                ? 'Google Play Store mağaza yayını hazırlanıyor! Şimdiden telefonunda uygulama gibi kullanmak için:'
                : 'Apple App Store mağaza yayını hazırlanıyor! Şimdiden iPhone / iPad cihazında uygulama gibi kullanmak için:'}
            </p>
            <ol className="space-y-2 text-xs text-slate-200 list-decimal list-inside bg-black/40 border border-white/10 rounded-2xl p-4">
              {mobileModal === 'android' ? (
                <>
                  <li>Android telefonundan Chrome ile <strong>BOZKURT.GG</strong> adresini aç.</li>
                  <li>Sağ üstteki <strong>⋮ (Üç Nokta)</strong> menüsüne dokun.</li>
                  <li><strong>&quot;Ana Ekrana Ekle / Uygulamayı Yükle&quot;</strong> seçeneğine bas — ana ekranına tam ekran uygulama olarak kurulur!</li>
                </>
              ) : (
                <>
                  <li>iPhone veya iPad&apos;inden Safari ile <strong>BOZKURT.GG</strong> adresini aç.</li>
                  <li>Alttaki <strong>Paylaş (↑)</strong> butonuna dokun.</li>
                  <li><strong>&quot;Ana Ekrana Ekle&quot;</strong> seçeneğine bas — ana ekranına tam ekran uygulama olarak kurulur!</li>
                </>
              )}
            </ol>
            <p className="text-[11px] text-cyan-300">
              💡 PC&apos;deki VIP kodunu aynı Wi-Fi veya aynı Google hesabıyla telefonunda da ücretsiz eşleştirebilirsin.
            </p>
            <button
              type="button"
              onClick={() => setMobileModal(null)}
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs transition"
            >
              Tamam, Anladım
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
