import React, { useState } from 'react';
import {
  Check,
  Crown,
  Sparkles,
  ShieldCheck,
  Zap,
  Key,
  CreditCard,
  Lock,
  ArrowRight,
  Gift,
  Flame,
  Bot,
  Compass,
  Crosshair,
  Radar,
  Building2,
  Wallet
} from 'lucide-react';
import {
  validateLicenseOnline,
  saveLicense,
  getOrCreateHWID,
  getSavedGoogleEmail,
  getReferralState,
  redeemFriendReferralCode
} from '../services/licenseService';
import { pushUserNotification } from '../services/notificationService';
import { APP_CONFIG } from '../config';

export default function PremiumView({ license, onActivatePro, onOpenKeyGen }) {
  const [subTab, setSubTab] = useState('membership');
  const [keyInput, setKeyInput] = useState('');
  const [googleEmail, setGoogleEmail] = useState(() => getSavedGoogleEmail());
  const [statusMsg, setStatusMsg] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [isProcessing, setIsProcessing] = useState(false);
  const [referral, setReferral] = useState(() => getReferralState());
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [refMsg, setRefMsg] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const handleCopyReferral = () => {
    const shareText = `WINGMAN.GG'ye katıl, benim davet kodumla (${referral.myCode}) anında +7 Gün Ücretsiz VIP kazan!`;
    navigator.clipboard.writeText(shareText);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleRedeemReferral = (e) => {
    e.preventDefault();
    const res = redeemFriendReferralCode(friendCodeInput);
    if (res.ok) {
      setReferral(res.state);
      setFriendCodeInput('');
      setRefMsg({ type: 'success', text: res.message });
      pushUserNotification({
        title: '🎁 +7 Gün Ücretsiz VIP Kazandın!',
        desc: 'Arkadaş davet kodu onaylandı ve hesabına 7 günlük VIP erişim tanımlandı.'
      });
      setTimeout(() => onActivatePro(res.license), 700);
    } else {
      setRefMsg({ type: 'error', text: res.error });
    }
  };

  const isPro = license?.isPro;
  const hwid = getOrCreateHWID();

  const plans = [
    {
      id: 'weekly',
      name: 'PREMIUM HAFTALIK',
      label: 'Haftalık Deneme',
      price: '₺30',
      period: '/hafta',
      usdPrice: '$0.99',
      saveBadge: null,
      popular: false,
      features: [
        'Tüm Reklamları Kaldır (No Ads)',
        'AI Espor Koçu & Maç Analizi',
        'Canlı Lobi Radarı Sınırsız Erişim',
        'VIP Lineup Kütüphanesi & Crosshairler',
        'Öncelikli Destek'
      ]
    },
    {
      id: 'monthly',
      name: 'PREMIUM AYLIK',
      label: 'Aylık Üyelik',
      price: '70',
      period: '/ay',
      usdPrice: '$2.49/ay',
      saveBadge: null,
      popular: true,
      features: [
        'Tüm Reklamları Kaldır (No Ads)',
        'Gelişmiş Profil & Çerçeve Özelleştirme',
        'AI Espor Koçu Sınırsız Taktik Analizi',
        'Tüm Oyunlarda (Valorant, LoL, CS2, Fortnite) Canlı Radar',
        'Pro Crosshair Stüdyosu & 1-Tık Kodlar',
        'VIP Altın Rozet & Cihaz (HWID) Kilidi',
        '7/24 Öncelikli Müşteri Desteği'
      ]
    },
    {
      id: 'annual',
      name: 'PREMIUM YILLIK',
      label: 'Yıllık Üyelik',
      price: '₺290',
      period: '/yıl',
      usdPrice: '$1.49/ay',
      subText: 'Aylık sadece ₺24',
      saveBadge: '%65 Tasarruf',
      popular: false,
      featured: true,
      features: [
        'Tüm Reklamları Kaldır (No Ads)',
        'Gelişmiş Profil & Tüm Özel Çerçeveler',
        'AI Espor Koçu & Canlı Sesli Tavsiyeler',
        'Tüm Oyunlarda 365 Gün Kesintisiz VIP Erişim',
        'Özel VIP Discord Rolü & Topluluk Ayrıcalığı',
        'Yeni Çıkacak Tüm Oyun Trackerlarına Anında Erişim',
        'Öncelikli Müşteri Desteği'
      ]
    },
    {
      id: 'lifetime',
      name: 'PREMIUM SINIRSIZ',
      label: 'Sınırsız / Ömür Boyu',
      price: '₺490',
      period: 'tek sefer',
      usdPrice: '$19.99',
      subText: 'Bir defa öde, sonsuza dek kullan',
      saveBadge: 'Sınırsız VIP Kral',
      popular: false,
      features: [
        'Ömür Boyu Reklamsız & Sınırsız VIP',
        'Gelecekte Eklenecek TÜM Özellikler & Oyunlar Dahil',
        'Özel Altın Taç Profil Rozeti',
        'Sınırsız AI Koç & Özel Lineuplar',
        'Doğrudan Geliştirici İletişimi & VIP Destek'
      ]
    }
  ];

  const handleApplyKey = async (e) => {
    e?.preventDefault();
    if (!keyInput.trim()) {
      setStatusMsg({ type: 'error', text: 'Lütfen geçerli bir lisans kodu girin.' });
      return;
    }
    if (!googleEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(googleEmail.trim())) {
      setStatusMsg({ type: 'error', text: 'Lütfen geçerli Google e-posta adresinizi girin (zorunlu).' });
      return;
    }
    setIsProcessing(true);
    setStatusMsg({ type: 'info', text: 'VIP lisansı sunucu üzerinden doğrulanıyor...' });
    try {
      const res = await validateLicenseOnline(keyInput.trim(), googleEmail.trim());
      if (res.valid) {
        saveLicense(res);
        setStatusMsg({
          type: 'success',
          text: res.message || `Tebrikler! ${res.tier} başarıyla aktif edildi.`
        });
        setTimeout(() => {
          onActivatePro(res);
        }, 800);
      } else {
        setStatusMsg({ type: 'error', text: res.error || 'Geçersiz lisans kodu.' });
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Sunucuya bağlanılamadı. Lütfen tekrar deneyin.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickActivate = (plan) => {
    setSelectedPlan(plan.id);
    const checkoutBase = APP_CONFIG.SHOPIER_URL || APP_CONFIG.ITEMSATS_URL || APP_CONFIG.CHECKOUT_URL;
    if (checkoutBase) {
      const sep = checkoutBase.includes('?') ? '&' : '?';
      window.open(`${checkoutBase}${sep}plan=${encodeURIComponent(plan.id)}`, '_blank', 'noopener,noreferrer');
      setStatusMsg({
        type: 'info',
        text: `${plan.name} (${plan.price}) satın alma sayfası açıldı. Ödeme sonrası iletilen BZK-... VIP kodunu aşağıdaki kutuya girin.`
      });
    } else {
      setStatusMsg({
        type: 'info',
        text: `${plan.name} (${plan.price}) seçildi. Shopier veya İtemSatış üzerinden aldığınız BZK-... VIP kodunu aşağıdaki lisans kutusuna girerek aktif edin.`
      });
    }
  };

  return (
    <div className="relative min-h-full font-sans select-none pb-12">
      {/* Background TRN Watermark Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-b from-yellow-500/10 via-amber-600/5 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-12 right-12 text-[260px] font-black text-white/[0.02] pointer-events-none select-none font-['Teko'] leading-none">
        P
      </div>

      <div className="relative z-10 max-w-6xl mx-auto space-y-8">
        {/* Navigation Tabs (Membership / Frame Shop) */}
        <div className="flex items-center gap-6 border-b border-white/10 pb-3">
          <button
            onClick={() => setSubTab('membership')}
            className={`text-sm font-bold tracking-wide transition pb-1 relative ${
              subTab === 'membership'
                ? 'text-white border-b-2 border-yellow-500'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Membership (Üyelik Paketleri)
          </button>
          <button
            onClick={() => setSubTab('frameshop')}
            className={`text-sm font-bold tracking-wide transition pb-1 relative ${
              subTab === 'frameshop'
                ? 'text-white border-b-2 border-yellow-500'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Frame Shop & Rozetler
          </button>
        </div>

        {/* Hero Headline (Exact Tracker.gg style from screenshot) */}
        <div className="text-center space-y-2 pt-2">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-tight font-['Teko'] leading-tight">
            NO ADS, BETTER PROFILE SUPPORT, & EVEN MORE WITH <span className="bg-gradient-to-r from-yellow-400 to-amber-500 bg-clip-text text-transparent underline decoration-yellow-500/50">PREMIUM.</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto">
            Reklamsız arayüz, AI Espor Koçu, sınırsız canlı radar ve profesyonel analitikler ile oyun deneyimini zirveye taşı.
          </p>
        </div>

        {/* Active Status Badge if Already PRO */}
        {isPro && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-yellow-500/20 via-amber-500/10 to-transparent border border-yellow-500/40 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center border border-yellow-500/40">
                <Crown className="w-6 h-6 text-yellow-400" />
              </div>
              <div>
                <p className="text-sm font-black text-white flex items-center gap-2">
                  <span>VIP ÜYELİK AKTİF:</span>
                  <span className="text-yellow-400">{license.tier}</span>
                </p>
                <p className="text-xs text-slate-400">
                  Cihaz Kimliği: <span className="font-mono text-slate-300">{hwid}</span> • Süre: <span className="text-emerald-400 font-semibold">{license.expiresAt || 'Sınırsız'}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
                Aktif ve Korunuyor
              </span>
            </div>
          </div>
        )}

        {/* 4 Pricing Cards (Haftalık, Aylık, Yıllık, Sınırsız) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((p) => {
            const isFeatured = p.featured;
            const isSelected = selectedPlan === p.id;

            return (
              <div
                key={p.id}
                onClick={() => setSelectedPlan(p.id)}
                className={`relative rounded-2xl p-5 flex flex-col justify-between transition cursor-pointer border ${
                  isSelected
                    ? 'bg-[#10141f] border-yellow-500 shadow-[0_0_25px_rgba(234,179,8,0.25)]'
                    : isFeatured
                    ? 'bg-[#0d121c] border-amber-500/50 hover:border-amber-500'
                    : 'bg-[#0a0e17] border-white/10 hover:border-white/20'
                }`}
              >
                {/* Save or Crown Badge */}
                {p.saveBadge && (
                  <div className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-red-600 to-amber-600 text-white text-[10px] font-black uppercase tracking-wider shadow-md">
                    {p.saveBadge}
                  </div>
                )}

                <div>
                  {/* Plan Name */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-red-500">
                      {p.name}
                    </span>
                    <span className="text-[11px] text-slate-400 font-semibold">
                      {p.label}
                    </span>
                  </div>

                  {/* Price */}
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-3xl font-black text-white">{p.price}</span>
                    <span className="text-xs font-semibold text-slate-400">{p.period}</span>
                    {p.usdPrice && (
                      <span className="text-[11px] text-slate-500 font-mono ml-auto">({p.usdPrice})</span>
                    )}
                  </div>

                  {p.subText && (
                    <p className="text-[11px] text-emerald-400 font-medium mb-3">
                      {p.subText}
                    </p>
                  )}

                  {/* CTA Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleQuickActivate(p);
                    }}
                    disabled={isProcessing}
                    className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs transition my-4 shadow-lg flex items-center justify-center gap-2 ${
                      isFeatured || isSelected
                        ? 'bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-extrabold'
                        : 'bg-white hover:bg-slate-200 text-black'
                    }`}
                  >
                    <Crown className="w-3.5 h-3.5" />
                    <span>Hemen Premium Ol</span>
                  </button>

                  {/* Features List with Yellow Checkmarks */}
                  <div className="space-y-2.5 pt-2 border-t border-white/5">
                    {p.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2 text-[11px] text-slate-300">
                        <Check className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0 mt-0.5" />
                        <span className="leading-tight">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-4 text-[10px] text-slate-400 flex items-center justify-between border-t border-white/5">
                  <span className="hover:text-white transition">Tüm Avantajlar ↓</span>
                  <span className="text-emerald-400 font-semibold">Anında Aktivasyon</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* License Code Direct Activation Box */}
        <div className="glass-card p-6 rounded-2xl border border-white/10 max-w-2xl mx-auto space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center text-yellow-400">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Zaten Bir VIP Lisans Anahtarınız Var mı?</h3>
              <p className="text-xs text-slate-400">
                Satın aldığınız veya yöneticinizden aldığınız anahtarı buraya girerek anında aktif edin.
              </p>
            </div>
          </div>

          <form onSubmit={handleApplyKey} className="space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value.toUpperCase())}
                placeholder="BZK-XXXX-XXXX-XXXX"
                className="flex-1 bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-mono text-yellow-400 placeholder-slate-600 focus:outline-none focus:border-yellow-500 transition uppercase tracking-wider"
              />
              <button
                type="submit"
                disabled={isProcessing}
                className="px-6 py-2.5 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-extrabold text-sm rounded-xl transition shadow-[0_0_15px_rgba(234,179,8,0.4)] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>Anahtarı Etkinleştir</span>
              </button>
            </div>
            <input
              type="email"
              required
              value={googleEmail}
              onChange={(e) => setGoogleEmail(e.target.value)}
              placeholder="Google Hesabınız (Zorunlu — PC + Mobil eşleştirme, örn: adiniz@gmail.com)"
              className="w-full bg-black/60 border border-cyan-500/30 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
            />
          </form>

          {statusMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : statusMsg.type === 'error'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 pt-2 border-t border-white/5">
            <span className="text-[11px] text-slate-400">
              Aynı VIP kodunu kendi 2 cihazında (Aynı Wi-Fi veya Aynı Google Hesabı ile) kullanabilirsin.
            </span>
            <span className="font-mono text-[10px] text-slate-400">HWID: {hwid}</span>
          </div>
        </div>

        {/* Refer-a-Friend (+7 Days Free VIP) Card */}
        <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-[#0d121c] to-cyan-500/10 border border-emerald-500/25 shadow-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">Arkadaşını Getir — +7 Gün Ücretsiz VIP Kazan!</h3>
                <p className="text-xs text-slate-400">
                  Kendi davet kodunu arkadaşınla paylaş veya arkadaşının kodunu gir, anında <strong className="text-emerald-300">+7 Gün VIP</strong> aç!
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-black">
              +7 GÜN VIP
            </span>
          </div>

          <div className="p-3 rounded-xl bg-black/50 border border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-300">
              Senin Davet Kodun:{' '}
              <span className="font-mono font-black text-emerald-400 tracking-wider ml-1">{referral.myCode}</span>
            </div>
            <button
              type="button"
              onClick={handleCopyReferral}
              className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition"
            >
              {copiedRef ? 'Davet Mesajı Kopyalandı!' : 'Davet Kodunu Paylaş / Kopyala'}
            </button>
          </div>

          <form onSubmit={handleRedeemReferral} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={friendCodeInput}
              onChange={(e) => setFriendCodeInput(e.target.value.toUpperCase())}
              placeholder="Arkadaşının Davet Kodunu Gir (Örn: BZK-REF-A94K2P)..."
              disabled={Boolean(referral.usedCode)}
              className="flex-1 bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs font-mono text-emerald-300 placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={Boolean(referral.usedCode)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-extrabold text-xs transition disabled:opacity-50 whitespace-nowrap"
            >
              {referral.usedCode ? 'Ödül Alındı ✓' : '+7 Gün VIP Al'}
            </button>
          </form>

          {refMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold ${
                refMsg.type === 'success'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-red-500/20 text-red-400 border border-red-500/30'
              }`}
            >
              {refMsg.text}
            </div>
          )}
        </div>

        {/* Accepted Payments Bar - 100% Türkiye Şartlarına Uygun */}
        <div className="text-center space-y-2 pt-4">
          <div className="flex items-center justify-center gap-2 text-slate-400 text-xs">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span className="font-bold uppercase tracking-wider text-slate-300">
              Kabul Edilen Güvenli Ödeme Yöntemleri (Türkiye)
            </span>
          </div>

          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-black/60 border border-white/10 shadow-lg">
            {/* Papara */}
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-black shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Papara
            </span>

            {/* FAST / İban / Havale */}
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-bold">
              <Wallet className="w-3.5 h-3.5 text-amber-400" />
              7/24 FAST & Havale / EFT
            </span>

            {/* TROY */}
            <span className="px-3 py-1 rounded-lg bg-red-600/20 text-red-300 border border-red-600/30 text-xs font-black">
              🇹🇷 TROY
            </span>

            {/* Shopier */}
            <span className="px-3 py-1 rounded-lg bg-purple-600/20 text-purple-300 border border-purple-500/30 text-xs font-extrabold">
              Shopier Güvenli Ödeme
            </span>

            {/* İtemSatış */}
            <span className="px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-extrabold">
              İtemSatış Güvencesi
            </span>

            {/* PayTR (Standby) */}
            <span className="px-3 py-1 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/30 text-xs font-extrabold">
              PayTR (Yakında)
            </span>

            {/* İninal */}
            <span className="px-3 py-1 rounded-lg bg-blue-600/20 text-blue-300 border border-blue-500/30 text-xs font-bold">
              İninal
            </span>

            {/* Tosla */}
            <span className="px-3 py-1 rounded-lg bg-pink-600/20 text-pink-300 border border-pink-500/30 text-xs font-bold">
              Tosla
            </span>

            {/* Paycell */}
            <span className="px-3 py-1 rounded-lg bg-yellow-600/20 text-yellow-300 border border-yellow-500/30 text-xs font-bold">
              Paycell
            </span>

            {/* Kredi / Banka Kartları */}
            <span className="px-3 py-1 rounded-lg bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold">
              Banka & Kredi Kartı
            </span>
          </div>

          <p className="text-[11px] text-slate-400">
            Tüm Türkiye bankaları (Ziraat, Garanti, İş Bankası, Yapı Kredi, Akbank vb.) ve oyuncu kartları desteklenmektedir.
          </p>
        </div>
      </div>
    </div>
  );
}
