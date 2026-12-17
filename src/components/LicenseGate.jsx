import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Key,
  Cpu,
  AlertCircle,
  CheckCircle2,
  Copy,
  Sparkles,
  Zap,
  X,
  Radar,
  ArrowRight,
  Bot,
  Compass,
  Crosshair,
  Crown,
  Check,
  Wifi,
  Smartphone,
  Monitor,
  Mail
} from 'lucide-react';
import {
  getOrCreateHWID,
  validateLicenseOnline,
  detectDeviceType,
  getSavedGoogleEmail,
  saveLicense
} from '../services/licenseService';
import { resolveCheckoutUrl } from '../config';

export default function LicenseGate({ onActivate, onSkipToFree, isModal = false, onClose, trialExpiredNotice = false, lang = 'tr' }) {
  const isEn = lang === 'en';
  const [keyInput, setKeyInput] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');
  const [hwid, setHwid] = useState('');
  const [deviceType, setDeviceType] = useState('desktop');
  const [status, setStatus] = useState({ type: null, message: '' });
  const [isValidating, setIsValidating] = useState(false);
  const [copiedHwid, setCopiedHwid] = useState(false);

  useEffect(() => {
    setHwid(getOrCreateHWID());
    setDeviceType(detectDeviceType());
    setGoogleEmail(getSavedGoogleEmail());
  }, []);

  const handleCopyHWID = () => {
    navigator.clipboard.writeText(hwid);
    setCopiedHwid(true);
    setTimeout(() => setCopiedHwid(false), 2000);
  };

  const [selectedPlanName, setSelectedPlanName] = useState(null);

  const handleQuickPlan = (planId, planName, price, days) => {
    setSelectedPlanName(`${planName} (${price} • ${days})`);
    const targetUrl = resolveCheckoutUrl(planId, lang, googleEmail, hwid);
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
    setStatus({
      type: 'info',
      message: targetUrl
        ? isEn
          ? `${planName} (${price}) checkout opened. After payment, enter your BZK-... VIP key below.`
          : `${planName} (${price}) için Shopier ödeme sayfası açıldı. Ödeme sonrası size verilen BZK-... VIP kodunu aşağıya girin.`
        : isEn
          ? `${planName} (${price} / ${days}) selected. Enter your BZK-... key below to activate.`
          : `${planName} (${price} / ${days}) seçildi. Satın alma sonrası size verilen BZK-... VIP kodunu aşağıya girip etkinleştirin.`
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!keyInput.trim()) {
      setStatus({ type: 'error', message: 'Lütfen lisans anahtarınızı girin.' });
      return;
    }
    if (!googleEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(googleEmail.trim())) {
      setStatus({ type: 'error', message: 'Lütfen geçerli Google e-posta adresinizi girin (zorunlu).' });
      return;
    }

    setIsValidating(true);
    setStatus({ type: null, message: '' });

    try {
      const result = await validateLicenseOnline(keyInput.trim(), googleEmail.trim());
      if (result.valid) {
        saveLicense(result);
        setStatus({
          type: 'success',
          message:
            result.message ||
            `Tebrikler! ${result.tier} başarıyla aktif edildi (${result.pairedVia || 'Doğrulandı'}).`
        });
        setTimeout(() => {
          onActivate(result);
          if (onClose) onClose();
        }, 1000);
      } else {
        setStatus({ type: 'error', message: result.error });
        setIsValidating(false);
      }
    } catch {
      setStatus({ type: 'error', message: 'Lisans doğrulanırken bir bağlantı hatası oluştu.' });
      setIsValidating(false);
    }
  };

  const miniPlans = isEn
    ? [
        { id: 'monthly', name: 'Monthly', price: '$4.99', period: '/mo', days: '30 Days' },
        { id: 'duo', name: 'Duo (2 Players)', price: '$7.99', period: '/mo', days: '2 Friends', save: 'Shared' },
        { id: 'quarterly', name: '3 Months', price: '$11.99', period: '/3 mo', days: '90 Days', save: '20% Off' },
        { id: 'semiannual', name: '6 Months', price: '$17.99', period: '/6 mo', days: '180 Days', save: '40% Off' },
        { id: 'annual', name: 'Annual', price: '$24.99', period: '/yr', days: '365 Days', save: '58% Off', popular: true },
        { id: 'lifetime', name: 'Lifetime', price: '$49.99', period: 'one-time', days: 'Forever', save: 'King' },
      ]
    : [
        { id: 'monthly', name: 'Aylık', price: '₺70', period: '/ay', days: '30 Gün' },
        { id: 'duo', name: 'Duo (2 Kişi)', price: '₺110', period: '/ay', days: '2 Arkadaş', save: 'Ortak' },
        { id: 'quarterly', name: '3 Aylık', price: '₺170', period: '/3 ay', days: '90 Gün', save: '%20' },
        { id: 'semiannual', name: '6 Aylık', price: '₺210', period: '/6 ay', days: '180 Gün', save: '%50' },
        { id: 'annual', name: 'Yıllık', price: '₺290', period: '/yıl', days: '365 Gün', save: '%65', popular: true },
        { id: 'lifetime', name: 'Sınırsız', price: '₺490', period: 'tek sefer', days: 'Ömür Boyu', save: 'Kral' },
      ];

  return (
    <div className={`fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none font-sans overflow-y-auto`}>
      <div className="max-w-2xl w-full glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl relative z-10 space-y-6 my-auto">
        {/* Close Button if Modal */}
        {(isModal || onClose) && (
          <button
            onClick={onClose || onSkipToFree}
            className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Header (Tracker.gg Style) */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/30 text-yellow-400 text-xs font-bold mb-1">
            <Crown className="w-3.5 h-3.5" />
            <span>{isEn ? 'WINGMAN.GG VIP MEMBERSHIP' : 'WINGMAN.GG VIP ÜYELİK'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wide font-['Teko']">
            {isEn
              ? 'GO PREMIUM FOR AD-FREE & PRO ESPORTS ANALYTICS'
              : 'REKLAMSIZ VE GELİŞMİŞ PROFİL DESTEĞİ İLE PREMIUM OL'}
          </h1>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {isEn
              ? 'Choose a global USD plan below or enter your BZK-... license key to activate immediately.'
              : 'Aşağıdan size uygun paketi seçin ya da sahip olduğunuz lisans kodunu girin.'}
          </p>
        </div>

        {/* 3-Day PC Trial Expired Notice */}
        {trialExpiredNotice && (
          <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs leading-relaxed text-center">
            <strong className="text-amber-300">⏳ 3 Günlük Ücretsiz PC VIP Deneme Süren Sona Erdi!</strong>
            <br />
            VIP özelliklere kesintisiz devam etmek için lisans kodunu girebilir veya <strong>&quot;Ücretsiz Devam Et&quot;</strong> diyerek temel ücretsiz planı kullanmaya devam edebilirsin.
          </div>
        )}

        {/* 6 Mini Plan Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {miniPlans.map((pl) => (
            <div
              key={pl.id}
              onClick={() => handleQuickPlan(pl.id, pl.name, pl.price, pl.days)}
              className={`p-3 rounded-2xl border text-center transition cursor-pointer relative group ${
                pl.popular
                  ? 'bg-yellow-500/10 border-yellow-500/50 hover:bg-yellow-500/20 shadow-[0_0_15px_rgba(234,179,8,0.2)]'
                  : 'bg-black/40 border-white/10 hover:border-white/30 hover:bg-white/5'
              }`}
            >
              {pl.save && (
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] px-1.5 py-0.2 rounded-full bg-red-600 text-white font-black whitespace-nowrap">
                  {pl.save}
                </span>
              )}
              <p className="text-xs font-bold text-slate-300 mb-0.5">{pl.name}</p>
              <p className="text-lg font-black text-white">{pl.price}</p>
              <p className="text-[10px] text-slate-400 mb-2">{pl.period}</p>
              <button
                type="button"
                className="w-full py-1 rounded-lg bg-white/10 group-hover:bg-yellow-500 group-hover:text-black text-slate-300 font-bold text-[10px] transition"
              >
                {isEn ? 'Buy / Select' : 'Satın Al / Seç'}
              </button>
            </div>
          ))}
        </div>

        {/* HWID Device Fingerprint + Device Type */}
        <div className="p-3 rounded-xl bg-black/50 border border-white/5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <div className="flex items-center gap-2 flex-wrap">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>Cihaz (HWID):</span>
            <span className="font-mono text-cyan-400 font-bold">{hwid ? hwid.substring(0, 16) + '...' : ''}</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-bold text-slate-200">
              {deviceType === 'mobile' ? <Smartphone className="w-3 h-3 text-emerald-400" /> : <Monitor className="w-3 h-3 text-sky-400" />}
              {deviceType === 'mobile' ? 'Mobil (Android/iOS)' : 'PC / Masaüstü'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyHWID}
            className="text-[10px] text-slate-300 hover:text-white bg-white/10 px-2.5 py-1 rounded-md transition"
          >
            {copiedHwid ? 'Kopyalandı' : 'Kopyala'}
          </button>
        </div>

        {/* PC + Mobile Pairing Security Info */}
        <div className="p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/20 flex items-start gap-2.5 text-[11px] text-cyan-200/90 leading-relaxed">
          <Wifi className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-cyan-300">Kişisel VIP Güvenliği (En Fazla 2 Cihaz — Esnek):</span>{' '}
            Aynı VIP kodunu kendi cihazlarında (PC + Mobil, 2 PC veya 2 Mobil) kullanabilirsin. İkinci cihaz için{' '}
            <strong className="text-white">aynı Wi-Fi ağı</strong> veya{' '}
            <strong className="text-white">aynı Google hesabı</strong> gerekir; farklı Google hesabı veya 3. cihaz (aynı Wi-Fi&apos;da olsa bile) engellenir.
          </div>
        </div>

        {/* Activation Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <Key className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="VIP Lisans Kodunu Girin (BZK-XXXX-XXXX-XXXX)..."
              className="w-full bg-black/60 border border-white/15 rounded-xl pl-10 pr-4 py-3 text-sm text-yellow-400 placeholder-slate-500 focus:outline-none focus:border-yellow-500 font-mono uppercase tracking-wider transition"
            />
          </div>

          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400" />
            <input
              type="email"
              required
              value={googleEmail}
              onChange={(e) => setGoogleEmail(e.target.value)}
              placeholder="Google Hesabınız (Zorunlu — PC + Mobil eşleştirme, örn: adiniz@gmail.com)"
              className="w-full bg-black/60 border border-cyan-500/30 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
            />
          </div>

          {status.type && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 ${
                status.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : status.type === 'info'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              {status.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
              )}
              <span>{status.message}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="submit"
              disabled={isValidating}
              className="flex-1 py-3 px-4 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-extrabold text-xs rounded-xl transition shadow-[0_0_20px_rgba(234,179,8,0.4)] flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isValidating ? (
                <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              ) : (
                <Crown className="w-4 h-4" />
              )}
              <span>{isEn ? 'Activate License Key' : 'Lisans Kodunu Etkinleştir'}</span>
            </button>

            {onSkipToFree && (
              <button
                type="button"
                onClick={onSkipToFree}
                className="py-3 px-4 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white font-semibold text-xs rounded-xl border border-white/5 transition flex items-center justify-center gap-1.5"
              >
                <span>{isEn ? 'Continue Free' : 'Ücretsiz Devam Et'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
