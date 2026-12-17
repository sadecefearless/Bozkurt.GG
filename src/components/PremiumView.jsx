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
  Wallet,
  X,
  Globe,
  Info,
  PackageCheck,
  RefreshCw,
  Copy
} from 'lucide-react';
import {
  validateLicenseOnline,
  syncVipOrdersOnline,
  saveLicense,
  getOrCreateHWID,
  getSavedGoogleEmail,
  getReferralState,
  redeemFriendReferralCode
} from '../services/licenseService';
import { pushUserNotification } from '../services/notificationService';
import { APP_CONFIG, resolveCheckoutUrl } from '../config';

export default function PremiumView({ license, onActivatePro, onOpenKeyGen, lang = 'tr' }) {
  const isEn = lang === 'en';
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
  const [showComparison, setShowComparison] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [checkoutMethod, setCheckoutMethod] = useState('shopier');
  const [paytrIframeUrl, setPaytrIframeUrl] = useState('');
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [myOrders, setMyOrders] = useState([]);
  const [isSyncingOrders, setIsSyncingOrders] = useState(false);
  const [awaitingPaymentSync, setAwaitingPaymentSync] = useState(false);
  const [copiedOrderKey, setCopiedOrderKey] = useState('');
  const comparisonRef = React.useRef(null);

  const runOrderSync = React.useCallback(async (emailOverride = googleEmail, silent = false) => {
    if (!silent) setIsSyncingOrders(true);
    try {
      const res = await syncVipOrdersOnline(emailOverride);
      if (res.orders) setMyOrders(res.orders);
      if (res.activeLicense?.valid) {
        setAwaitingPaymentSync(false);
        setKeyInput(res.activeLicense.key || '');
        if (!license?.isPro || license?.key !== res.activeLicense.key) {
          onActivatePro(res.activeLicense);
        }
        if (!silent) {
          setStatusMsg({
            type: 'success',
            text: isEn
              ? `Found & activated your ${res.activeLicense.tier} automatically!`
              : `${res.activeLicense.tier} siparişiniz bulundu ve otomatik olarak aktif edildi!`
          });
        }
        return true;
      } else if (!silent) {
        setStatusMsg({
          type: 'info',
          text: isEn
            ? 'No new active VIP orders found for this device/email yet.'
            : 'Bu cihaz veya e-posta adına henüz yeni aktif sipariş bulunamadı.'
        });
      }
    } finally {
      if (!silent) setIsSyncingOrders(false);
    }
    return false;
  }, [googleEmail, isEn, license?.isPro, license?.key, onActivatePro]);

  React.useEffect(() => {
    runOrderSync(googleEmail, true);
  }, []);

  React.useEffect(() => {
    if (!awaitingPaymentSync) return;
    let attempts = 0;
    const timer = setInterval(async () => {
      attempts += 1;
      const found = await runOrderSync(googleEmail, true);
      if (found || attempts >= 45) {
        setAwaitingPaymentSync(false);
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [awaitingPaymentSync, googleEmail, runOrderSync]);

  React.useEffect(() => {
    try {
      const k = new URLSearchParams(window.location.search).get('key');
      if (k && k.trim()) {
        setKeyInput(k.trim());
        setStatusMsg({
          type: 'success',
          text: isEn
            ? 'Payment completed! Your VIP key was pre-filled below. Enter your Google email and click Activate.'
            : 'Ödemeniz tamamlandı! VIP lisans kodunuz aşağıdaki kutuya otomatik eklendi. Google e-postanızı girip Aktif Et butonuna basın.'
        });
      }
    } catch (_) {}
  }, [isEn]);

  const handleOpenComparison = (e) => {
    e?.stopPropagation?.();
    setShowComparison(true);
    setTimeout(() => {
      comparisonRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleCopyReferral = () => {
    const shareText = isEn
      ? `Join WINGMAN.GG and get +7 Days Free VIP instantly with my referral code: ${referral.myCode}`
      : `WINGMAN.GG'ye katıl, benim davet kodumla (${referral.myCode}) anında +7 Gün Ücretsiz VIP kazan!`;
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
      setRefMsg({
        type: 'success',
        text: isEn ? 'Referral accepted! +7 Days Free VIP activated on your device.' : res.message
      });
      pushUserNotification({
        title: isEn ? '🎁 +7 Days Free VIP Unlocked!' : '🎁 +7 Gün Ücretsiz VIP Kazandın!',
        desc: isEn
          ? 'Your friend referral code was verified and +7 days of VIP access has been activated.'
          : 'Arkadaş davet kodu onaylandı ve hesabına 7 günlük VIP erişim tanımlandı.'
      });
      setTimeout(() => onActivatePro(res.license), 700);
    } else {
      setRefMsg({ type: 'error', text: res.error });
    }
  };

  const isPro = license?.isPro;
  const hwid = getOrCreateHWID();

  const plans = isEn
    ? [
        {
          id: 'monthly',
          name: 'MONTHLY VIP',
          label: '30 Days Access',
          price: '$4.99',
          period: '/mo',
          usdPrice: 'Global USD',
          saveBadge: null,
          popular: false,
          features: [
            'Remove All Ads (100% Ad-Free)',
            'AI Esports Coach & Post-Match Review',
            'Live Match Radar & In-Game Overlay',
            'Pro Lineup Vault & Crosshair Studio',
            'VIP Gold Badge & Device Protection'
          ]
        },
        {
          id: 'duo',
          name: 'DUO / 2 FRIENDS',
          label: 'Shared VIP (30 Days • 2 Users)',
          price: '$7.99',
          period: '/mo',
          usdPrice: '$3.99 / player',
          subText: 'Only $3.99 per friend',
          saveBadge: '2 Players',
          popular: false,
          features: [
            '2 Independent Friend Accounts & PCs',
            'No Same Wi-Fi or Google Lock Needed',
            'Full VIP Features for Both Players',
            'AI Esports Coach & Duo Synergy Stats',
            '100% Ad-Free Experience'
          ]
        },
        {
          id: 'quarterly',
          name: '3-MONTH SEASON',
          label: 'Seasonal Pass (90 Days)',
          price: '$11.99',
          period: '/3 mo',
          usdPrice: '$4.00/mo',
          subText: 'Only $4.00/month',
          saveBadge: 'Save 20%',
          popular: false,
          features: [
            'Full Valorant / LoL Act Coverage',
            'Unlimited AI Esports Tactical Coaching',
            'Custom Profile Frames & Gold Badge',
            'Pro Crosshair & Map Lineup Archive',
            'Priority Support & Device Protection'
          ]
        },
        {
          id: 'semiannual',
          name: '6-MONTH PRO',
          label: 'Half-Year VIP (180 Days)',
          price: '$17.99',
          period: '/6 mo',
          usdPrice: '$3.00/mo',
          subText: 'Only $3.00/month',
          saveBadge: 'Save 40%',
          popular: false,
          features: [
            '180 Days Uninterrupted VIP Access',
            'Voice AI Coach & Match Breakdown',
            'All Exclusive Profile Borders',
            'Early Access to Upcoming Game Trackers',
            'VIP Gold Badge & Priority Support'
          ]
        },
        {
          id: 'annual',
          name: 'ANNUAL PRO',
          label: 'Best Value (365 Days)',
          price: '$24.99',
          period: '/yr',
          usdPrice: '$2.08/mo',
          subText: 'Only $2.08/month',
          saveBadge: 'Save 58%',
          popular: true,
          featured: true,
          features: [
            'Remove All Ads (100% Ad-Free)',
            'All Custom Profile Frames & Badges',
            'AI Voice Coach & Match Analysis',
            '365 Days Across All Supported Games',
            'Exclusive VIP Discord Role & Perks',
            'Instant Access to New Trackers & Tools'
          ]
        },
        {
          id: 'lifetime',
          name: 'LIFETIME KING',
          label: 'Pay Once • Forever VIP',
          price: '$49.99',
          period: 'one-time',
          usdPrice: 'No renewal',
          subText: 'Pay once, own forever',
          saveBadge: 'Lifetime VIP',
          popular: false,
          features: [
            'Lifetime Ad-Free & Full VIP Access',
            'All Future Features & Games Included',
            'Exclusive Golden Crown Profile Badge',
            'Unlimited AI Coach & Custom Lineups',
            'Direct Developer VIP Support'
          ]
        }
      ]
    : [
        {
          id: 'monthly',
          name: 'PREMIUM AYLIK',
          label: 'Aylık Üyelik (30 Gün)',
          price: '₺70',
          period: '/ay',
          usdPrice: null,
          saveBadge: null,
          popular: false,
          features: [
            'Tüm Reklamları Kaldır (No Ads)',
            'AI Espor Koçu & Maç Analizi',
            'Canlı Lobi Radarı & Overlay Erişimi',
            'Pro Lineup Kütüphanesi & Crosshairler',
            'VIP Altın Rozet & Cihaz (HWID) Kilidi'
          ]
        },
        {
          id: 'duo',
          name: 'DUO / 2 ARKADAŞ',
          label: 'Ortak VIP (30 Gün • 2 Kişi)',
          price: '₺110',
          period: '/ay',
          usdPrice: null,
          subText: 'Kişi başı aylık sadece ₺55',
          saveBadge: '2 Kişilik',
          popular: false,
          features: [
            '2 Farklı Arkadaş Hesabı & PC Desteği',
            'Aynı Wi-Fi veya Google Şartı Yok',
            'İki Oyuncu İçin Tüm VIP Özellikler',
            'AI Espor Koçu & Duo Sinerji Analizi',
            'Tüm Reklamları Kaldır (No Ads)'
          ]
        },
        {
          id: 'quarterly',
          name: '3 AYLIK SEZON',
          label: 'Sezonluk VIP (90 Gün)',
          price: '₺170',
          period: '/3 ay',
          usdPrice: null,
          subText: 'Aylık sadece ₺56',
          saveBadge: '%20 Tasarruf',
          popular: false,
          features: [
            '1 Valorant / LoL Sezonu Boyunca Kesintisiz',
            'AI Espor Koçu Sınırsız Taktik Analizi',
            'Gelişmiş Profil & Özel Çerçeveler',
            'Pro Crosshair & Lineup Arşivi',
            'Öncelikli Destek & Cihaz Kilidi'
          ]
        },
        {
          id: 'semiannual',
          name: '6 AYLIK PRO',
          label: 'Yarı Yıllık VIP (180 Gün)',
          price: '₺210',
          period: '/6 ay',
          usdPrice: null,
          subText: 'Aylık sadece ₺35',
          saveBadge: '%50 Tasarruf',
          popular: false,
          features: [
            '180 Gün Boyunca Sınırsız VIP Erişim',
            'AI Sesli Koç & Maç Sonu Analizi',
            'Tüm Özel Profil Çerçeveleri',
            'Tüm Oyun Trackerlarına Erken Erişim',
            'VIP Altın Rozet & Öncelikli Destek'
          ]
        },
        {
          id: 'annual',
          name: 'PREMIUM YILLIK',
          label: 'Yıllık Üyelik (365 Gün)',
          price: '₺290',
          period: '/yıl',
          usdPrice: null,
          subText: 'Aylık sadece ₺24',
          saveBadge: '%65 Tasarruf',
          popular: true,
          featured: true,
          features: [
            'Tüm Reklamları Kaldır (No Ads)',
            'Gelişmiş Profil & Tüm Özel Çerçeveler',
            'AI Espor Koçu & Canlı Sesli Tavsiyeler',
            'Tüm Oyunlarda 365 Gün Kesintisiz VIP Erişim',
            'Özel VIP Discord Rolü & Topluluk Ayrıcalığı',
            'Yeni Çıkacak Tüm Oyun Trackerlarına Anında Erişim'
          ]
        },
        {
          id: 'lifetime',
          name: 'PREMIUM SINIRSIZ',
          label: 'Sınırsız / Ömür Boyu',
          price: '₺490',
          period: 'tek sefer',
          usdPrice: null,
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
      setStatusMsg({ type: 'error', text: isEn ? 'Please enter a valid license key.' : 'Lütfen geçerli bir lisans kodu girin.' });
      return;
    }
    if (!googleEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(googleEmail.trim())) {
      setStatusMsg({
        type: 'error',
        text: isEn ? 'Please enter a valid Google email (required for device pairing).' : 'Lütfen geçerli Google e-posta adresinizi girin (zorunlu).'
      });
      return;
    }
    setIsProcessing(true);
    setStatusMsg({ type: 'info', text: isEn ? 'Verifying VIP license with server...' : 'VIP lisansı sunucu üzerinden doğrulanıyor...' });
    try {
      const res = await validateLicenseOnline(keyInput.trim(), googleEmail.trim());
      if (res.valid) {
        saveLicense(res);
        setStatusMsg({
          type: 'success',
          text: isEn ? `${res.tier || 'VIP'} activated successfully!` : (res.message || `Tebrikler! ${res.tier} başarıyla aktif edildi.`)
        });
        setTimeout(() => {
          onActivatePro(res);
        }, 800);
      } else {
        setStatusMsg({ type: 'error', text: res.error || (isEn ? 'Invalid license key.' : 'Geçersiz lisans kodu.') });
      }
    } catch {
      setStatusMsg({ type: 'error', text: isEn ? 'Could not reach server. Please try again.' : 'Sunucuya bağlanılamadı. Lütfen tekrar deneyin.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenCheckoutModal = (plan) => {
    setSelectedPlan(plan.id);
    setCheckoutPlan(plan);
    setCheckoutMethod('shopier');
    setPaytrIframeUrl('');
    setCheckoutError('');
  };

  const handleCompleteCheckout = async () => {
    if (!checkoutPlan) return;
    setCheckoutError('');

    if (checkoutMethod === 'shopier') {
      const targetUrl = resolveCheckoutUrl(checkoutPlan.id, lang, googleEmail, hwid);
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      setAwaitingPaymentSync(true);
      setStatusMsg({
        type: 'info',
        text: isEn
          ? `${checkoutPlan.name} (${checkoutPlan.price}) card checkout opened. VIP will activate automatically once payment finishes!`
          : `${checkoutPlan.name} (${checkoutPlan.price}) ödeme adımı açıldı. Ödemeyi bitirdiğinizde kod girmenize gerek kalmadan VIP otomatik aktifleşecek!`
      });
      setCheckoutPlan(null);
      return;
    }

    if (checkoutMethod === 'paytr_card' || checkoutMethod === 'paytr_eft') {
      const emailToUse = (googleEmail || '').trim().toLowerCase();
      if (!emailToUse || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailToUse)) {
        setCheckoutError(
          isEn
            ? 'Please enter a valid Google email above for PayTR checkout.'
            : 'PayTR ile devam etmek için lütfen yukarıdaki e-posta kutusuna geçerli e-postanızı yazın.'
        );
        return;
      }
      setCheckoutBusy(true);
      try {
        const resp = await fetch(`${APP_CONFIG.BACKEND_URL}/api/paytr-token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ planId: checkoutPlan.id, email: emailToUse })
        });
        const data = await resp.json().catch(() => ({}));
        if (data?.ok && data?.iframeUrl) {
          setPaytrIframeUrl(data.iframeUrl);
        } else {
          setCheckoutError(
            data?.message ||
              data?.error ||
              (isEn
                ? 'PayTR is currently on standby. Please use Shopier Card Checkout above.'
                : 'PayTR şu an hazırlık aşamasında. Üstteki Shopier Kart seçeneğiyle anında ödeme yapabilirsiniz.')
          );
        }
      } catch {
        setCheckoutError(
          isEn ? 'Could not connect to payment server.' : 'Ödeme sunucusuna bağlanılamadı.'
        );
      } finally {
        setCheckoutBusy(false);
      }
      return;
    }

    if (checkoutMethod === 'itemsatis') {
      if (APP_CONFIG.ITEMSATS_URL) {
        window.open(APP_CONFIG.ITEMSATS_URL, '_blank', 'noopener,noreferrer');
        setCheckoutPlan(null);
      } else {
        setCheckoutError(
          isEn
            ? 'ItemSatis link is not set yet. Please use Shopier Card Checkout above.'
            : 'İtemSatış mağaza linki henüz bağlanmadı. Üstteki Shopier Kart seçeneği ile anında alabilirsiniz.'
        );
      }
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
            {isEn ? 'Membership' : 'Membership (Üyelik Paketleri)'}
          </button>
          <button
            onClick={() => setSubTab('frameshop')}
            className={`text-sm font-bold tracking-wide transition pb-1 relative ${
              subTab === 'frameshop'
                ? 'text-white border-b-2 border-yellow-500'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {isEn ? 'Frame Shop & Badges' : 'Frame Shop & Rozetler'}
          </button>
        </div>

        {/* Hero Headline (Exact Tracker.gg style from screenshot) */}
        <div className="text-center space-y-2 pt-2">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-tight font-['Teko'] leading-tight">
            NO ADS, BETTER PROFILE SUPPORT, & EVEN MORE WITH <span className="bg-gradient-to-r from-yellow-400 to-amber-500 bg-clip-text text-transparent underline decoration-yellow-500/50">PREMIUM.</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto">
            {isEn
              ? 'Upgrade your gameplay with an ad-free UI, AI Esports Coach, live match radar, and pro analytics.'
              : 'Reklamsız arayüz, AI Espor Koçu, sınırsız canlı radar ve profesyonel analitikler ile oyun deneyimini zirveye taşı.'}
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
                  <span>{isEn ? 'VIP MEMBERSHIP ACTIVE:' : 'VIP ÜYELİK AKTİF:'}</span>
                  <span className="text-yellow-400">{license.tier}</span>
                </p>
                <p className="text-xs text-slate-400">
                  {isEn ? 'Device ID:' : 'Cihaz Kimliği:'}{' '}
                  <span className="font-mono text-slate-300">{hwid}</span> • {isEn ? 'Expires:' : 'Süre:'}{' '}
                  <span className="text-emerald-400 font-semibold">{license.expiresAt || (isEn ? 'Lifetime' : 'Sınırsız')}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
                {isEn ? 'Active & Protected' : 'Aktif ve Korunuyor'}
              </span>
            </div>
          </div>
        )}

        {/* 6 Balanced Pricing Cards (Aylık, Duo, 3 Aylık, 6 Aylık, Yıllık, Sınırsız) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

                  {/* CTA Button — Opens Direct Checkout Step Modal */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenCheckoutModal(p);
                    }}
                    className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs transition my-4 shadow-lg flex items-center justify-center gap-2 cursor-pointer ${
                      isFeatured || isSelected
                        ? 'bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-extrabold'
                        : 'bg-white hover:bg-slate-200 text-black'
                    }`}
                  >
                    <Crown className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Go Premium Now' : 'Hemen Premium Ol'}</span>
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
                  <button
                    type="button"
                    onClick={handleOpenComparison}
                    className="hover:text-yellow-400 text-slate-300 font-bold transition cursor-pointer"
                  >
                    {isEn ? 'Compare All Perks ↓' : 'Tüm Avantajlar ↓'}
                  </button>
                  <span className="text-emerald-400 font-semibold">{isEn ? 'Instant Activation' : 'Anında Aktivasyon'}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Side-by-Side Plan Comparison Matrix */}
        <div ref={comparisonRef} className="space-y-3">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setShowComparison((v) => !v)}
              className="px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/15 text-xs font-black text-white flex items-center gap-2 transition cursor-pointer"
            >
              <span>
                {showComparison
                  ? isEn
                    ? 'Hide Full Plan Comparison ▲'
                    : 'Karşılaştırma Tablosunu Gizle ▲'
                  : isEn
                  ? '📊 Compare All Plans & Perks Side by Side ▼'
                  : '📊 Tüm Üyelikleri Yan Yana Karşılaştır (Ne Var / Ne Yok) ▼'}
              </span>
            </button>
          </div>

          {showComparison && (() => {
            const cols = isEn
              ? [
                  { id: 'free', label: 'Free', sub: '$0' },
                  { id: 'monthly', label: 'Monthly', sub: '$4.99' },
                  { id: 'duo', label: 'Duo (2x)', sub: '$7.99' },
                  { id: 'quarterly', label: '3 Months', sub: '$11.99' },
                  { id: 'semiannual', label: '6 Months', sub: '$17.99' },
                  { id: 'annual', label: 'Annual', sub: '$24.99', highlight: true },
                  { id: 'lifetime', label: 'Lifetime', sub: '$49.99' }
                ]
              : [
                  { id: 'free', label: 'Ücretsiz', sub: '₺0' },
                  { id: 'monthly', label: 'Aylık', sub: '₺70' },
                  { id: 'duo', label: 'Duo (2 Kişi)', sub: '₺110' },
                  { id: 'quarterly', label: '3 Aylık', sub: '₺170' },
                  { id: 'semiannual', label: '6 Aylık', sub: '₺210' },
                  { id: 'annual', label: 'Yıllık', sub: '₺290', highlight: true },
                  { id: 'lifetime', label: 'Sınırsız', sub: '₺490' }
                ];

            const rows = isEn
              ? [
                  { feature: 'Valorant 100+ Matches & LoL Live Tracker', values: [true, true, true, true, true, true, true] },
                  { feature: '100% Ad-Free Experience (No Ads)', values: [false, true, true, true, true, true, true] },
                  { feature: 'Pro Lineup Vault & Crosshair Studio', values: [false, true, true, true, true, true, true] },
                  { feature: 'AI Esports Coach & AI Match Analysis', values: [false, true, true, true, true, true, true] },
                  { feature: 'Alt+B In-Game Overlay & Live Map Radar', values: [false, true, true, true, true, true, true] },
                  { feature: 'Personal Multi-Device Lock (2 Devices)', values: [false, true, true, true, true, true, true] },
                  { feature: 'Share With a Friend (2 Separate Accounts/IPs)', values: [false, false, '2 Friends ✓', false, false, false, false] },
                  { feature: 'Custom Profile Borders & VIP Gold Badge', values: [false, 'Basic VIP', 'Basic VIP', '✓ Frames', '✓ Frames', '👑 Crown', '👑 Crown'] },
                  { feature: 'Exclusive VIP Discord Role & Perks', values: [false, false, false, false, true, 'VIP+', 'VIP+'] },
                  { feature: 'Early Access to New Games (CS2, Apex, Fortnite)', values: [false, false, false, false, true, true, true] },
                  { feature: 'Priority Developer Support', values: [false, false, false, false, true, true, true] },
                  { feature: 'Lifetime Access (Pay Once, No Renewal)', values: [false, false, false, false, false, false, true] }
                ]
              : [
                  { feature: 'Valorant 100+ Maç & LoL Canlı İstatistik', values: [true, true, true, true, true, true, true] },
                  { feature: 'Tamamen Reklamsız Deneyim (No Ads)', values: [false, true, true, true, true, true, true] },
                  { feature: 'Pro Lineup Arşivi & Crosshair Stüdyosu', values: [false, true, true, true, true, true, true] },
                  { feature: 'AI Sesli Espor Koçu & AI Maç Analizi', values: [false, true, true, true, true, true, true] },
                  { feature: 'Alt+B Oyun İçi Overlay & Canlı Harita Radarı', values: [false, true, true, true, true, true, true] },
                  { feature: 'Kişisel Cihaz Koruma (Aynı Wi-Fi/Google 2 Cihaz)', values: [false, true, true, true, true, true, true] },
                  { feature: 'Arkadaşla Ortak Kullanım (2 Ayrı Hesap & Ayrı PC)', values: [false, false, '2 Arkadaş ✓', false, false, false, false] },
                  { feature: 'Özel Profil Çerçeveleri & VIP Altın Rozet', values: [false, 'Standart', 'Standart', '✓ Çerçeve', '✓ Çerçeve', '👑 Altın Taç', '👑 Altın Taç'] },
                  { feature: 'Özel VIP Discord Rolü & Topluluk Ayrıcalığı', values: [false, false, false, false, true, 'VIP+', 'VIP+'] },
                  { feature: 'Yeni Oyunlara (CS2, Apex, Fortnite) Erken Erişim', values: [false, false, false, false, true, true, true] },
                  { feature: 'Öncelikli Geliştirici Desteği', values: [false, false, false, false, true, true, true] },
                  { feature: 'Ömür Boyu Erişim (Yenileme Gerektirmez)', values: [false, false, false, false, false, false, true] }
                ];

            const renderCell = (val, highlight) => {
              if (val === true) {
                return <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-black">✓</span>;
              }
              if (val === false) {
                return <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/[0.04] text-slate-600 font-bold">✕</span>;
              }
              return (
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black whitespace-nowrap ${
                  highlight ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                }`}>
                  {val}
                </span>
              );
            };

            return (
              <div className="rounded-2xl bg-[#0b101b] border border-white/15 overflow-hidden shadow-2xl animate-fade-in">
                <div className="px-5 py-3.5 bg-[#080c14] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">
                      {isEn ? 'VIP Plans Feature Comparison' : 'Üyelik Paketleri Detaylı Karşılaştırma Tablosu'}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {isEn
                        ? 'See exact features included in each tier before purchasing.'
                        : 'Hangi pakette hangi özelliklerin açık olduğunu tek bakışta karşılaştırın.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowComparison(false)}
                    className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300"
                  >
                    {isEn ? 'Close ▲' : 'Kapat ▲'}
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/10 bg-black/40">
                        <th className="py-3 px-4 font-extrabold text-slate-300 min-w-[230px]">
                          {isEn ? 'Feature / Perk' : 'Özellik / Avantaj'}
                        </th>
                        {cols.map((c) => (
                          <th
                            key={c.id}
                            className={`py-3 px-3 text-center whitespace-nowrap ${
                              c.highlight ? 'bg-yellow-500/10 text-yellow-300 border-x border-yellow-500/20' : 'text-white'
                            }`}
                          >
                            <div className="font-black text-xs">{c.label}</div>
                            <div className="text-[10px] text-slate-400 font-semibold">{c.sub}</div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {rows.map((r, rIdx) => (
                        <tr key={rIdx} className="hover:bg-white/[0.03] transition">
                          <td className="py-3 px-4 font-semibold text-slate-200">{r.feature}</td>
                          {r.values.map((val, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-3 px-3 text-center ${
                                cols[cIdx].highlight ? 'bg-yellow-500/[0.04] border-x border-yellow-500/10' : ''
                              }`}
                            >
                              {renderCell(val, cols[cIdx].highlight)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </div>

        {/* License Code Direct Activation Box */}
        <div className="glass-card p-6 rounded-2xl border border-white/10 max-w-2xl mx-auto space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center text-yellow-400">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {isEn ? 'Already Have a VIP License Key?' : 'Zaten Bir VIP Lisans Anahtarınız Var mı?'}
              </h3>
              <p className="text-xs text-slate-400">
                {isEn
                  ? 'Enter your purchased BZK-... license key below to activate VIP instantly.'
                  : 'Satın aldığınız veya yöneticinizden aldığınız anahtarı buraya girerek anında aktif edin.'}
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
                <span>{isEn ? 'Activate Key' : 'Anahtarı Etkinleştir'}</span>
              </button>
            </div>
            <input
              type="email"
              required
              value={googleEmail}
              onChange={(e) => setGoogleEmail(e.target.value)}
              placeholder={
                isEn
                  ? 'Your Google Email (Required — PC + Mobile pairing, e.g. name@gmail.com)'
                  : 'Google Hesabınız (Zorunlu — PC + Mobil eşleştirme, örn: adiniz@gmail.com)'
              }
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
              {isEn
                ? 'Use the same VIP key on up to 2 personal devices (Same Wi-Fi or Same Google Account).'
                : 'Aynı VIP kodunu kendi 2 cihazında (Aynı Wi-Fi veya Aynı Google Hesabı ile) kullanabilirsin.'}
            </span>
            <span className="font-mono text-[10px] text-slate-400">HWID: {hwid}</span>
          </div>
        </div>

        {/* Siparişlerim & Otomatik VIP Kurtarma (Hesap.com.tr + Tracker.gg tarzı) */}
        <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-[#0d121c] border border-blue-500/25 shadow-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <PackageCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <span>{isEn ? 'My VIP Orders & Auto-Recovery' : 'Siparişlerim & Otomatik VIP Kurtarma'}</span>
                  {awaitingPaymentSync && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                      {isEn ? 'Waiting for payment...' : 'Ödeme bekleniyor...'}
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-400">
                  {isEn
                    ? 'Closed the tab or lost your key? Enter your email to sync & restore VIP instantly.'
                    : 'Ödemeden sonra sayfayı kapatsan veya kodunu unutsan bile siparişin burada güvenle saklanır.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isSyncingOrders}
              onClick={() => runOrderSync(googleEmail, false)}
              className="px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/35 text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingOrders ? 'animate-spin' : ''}`} />
              <span>{isEn ? 'Sync My Orders' : 'Siparişlerimi Bul / Senkronize Et'}</span>
            </button>
          </div>

          {myOrders.length > 0 ? (
            <div className="space-y-2">
              {myOrders.map((ord) => {
                const isExpired = ord.expiresAt && Number(ord.expiresAt) < Date.now();
                return (
                  <div
                    key={ord.orderId || ord.key}
                    className="p-3.5 rounded-xl bg-black/50 border border-white/10 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-white">
                        <span>{ord.tierLabel}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            isExpired
                              ? 'bg-slate-700/40 text-slate-400'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {isExpired ? (isEn ? 'Expired' : 'Süresi Doldu') : isEn ? 'Delivered ✓' : 'Teslim Edildi ✓'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        #{ord.orderId} • {new Date(ord.createdAt || Date.now()).toLocaleDateString(isEn ? 'en-US' : 'tr-TR')}
                        {ord.priceText ? ` • ${ord.priceText}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 font-mono text-xs font-bold text-amber-300">
                        {ord.key}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(ord.key);
                          setCopiedOrderKey(ord.key);
                          setTimeout(() => setCopiedOrderKey(''), 1800);
                        }}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 transition cursor-pointer"
                        title={isEn ? 'Copy Key' : 'Kodu Kopyala'}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      {!isExpired && (
                        <button
                          type="button"
                          onClick={async () => {
                            setKeyInput(ord.key);
                            if (ord.email && !googleEmail) setGoogleEmail(ord.email);
                            const res = await validateLicenseOnline(ord.key, ord.email || googleEmail || `${hwid.toLowerCase()}@wingman.gg`);
                            if (res.valid) {
                              saveLicense(res);
                              onActivatePro(res);
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-[11px] font-extrabold transition cursor-pointer"
                        >
                          {copiedOrderKey === ord.key
                            ? isEn ? 'Copied!' : 'Kopyalandı'
                            : isEn ? 'Activate' : 'Aktif Et'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-[11px] text-slate-400">
              {isEn
                ? 'Purchased VIP orders linked to your Google email or device appear here automatically.'
                : 'Google e-postanız veya bu cihazla yapılan tüm VIP alışverişleri burada listelenir. Başka bilgisayara geçtiğinizde yukarıya aynı e-postayı yazıp "Siparişlerimi Bul" demeniz yeterli.'}
            </div>
          )}
        </div>

        {/* Refer-a-Friend (+7 Days Free VIP) Card */}
        <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-[#0d121c] to-cyan-500/10 border border-emerald-500/25 shadow-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  {isEn ? 'Refer a Friend — Get +7 Days Free VIP!' : 'Arkadaşını Getir — +7 Gün Ücretsiz VIP Kazan!'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isEn
                    ? 'Share your invite code or redeem a friend’s code to unlock +7 Days VIP instantly.'
                    : 'Kendi davet kodunu arkadaşınla paylaş veya arkadaşının kodunu gir, anında +7 Gün VIP aç!'}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-black">
              {isEn ? '+7 DAYS VIP' : '+7 GÜN VIP'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-black/50 border border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-300">
              {isEn ? 'Your Invite Code:' : 'Senin Davet Kodun:'}{' '}
              <span className="font-mono font-black text-emerald-400 tracking-wider ml-1">{referral.myCode}</span>
            </div>
            <button
              type="button"
              onClick={handleCopyReferral}
              className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition"
            >
              {copiedRef
                ? isEn ? 'Copied!' : 'Davet Mesajı Kopyalandı!'
                : isEn ? 'Copy / Share Code' : 'Davet Kodunu Paylaş / Kopyala'}
            </button>
          </div>

          <form onSubmit={handleRedeemReferral} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={friendCodeInput}
              onChange={(e) => setFriendCodeInput(e.target.value.toUpperCase())}
              placeholder={
                isEn
                  ? 'Enter Friend Invite Code (e.g. BZK-REF-A94K2P)...'
                  : 'Arkadaşının Davet Kodunu Gir (Örn: BZK-REF-A94K2P)...'
              }
              disabled={Boolean(referral.usedCode)}
              className="flex-1 bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs font-mono text-emerald-300 placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={Boolean(referral.usedCode)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-extrabold text-xs transition disabled:opacity-50 whitespace-nowrap"
            >
              {referral.usedCode ? (isEn ? 'Claimed ✓' : 'Ödül Alındı ✓') : isEn ? 'Claim +7 Days VIP' : '+7 Gün VIP Al'}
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

        {/* Accepted Payments Bar — Localized for TR vs Global USD */}
        <div className="text-center space-y-2 pt-4">
          <div className="flex items-center justify-center gap-2 text-slate-400 text-xs">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span className="font-bold uppercase tracking-wider text-slate-300">
              {isEn ? 'Accepted Global Payment Methods (USD)' : 'Kabul Edilen Güvenli Ödeme Yöntemleri (Türkiye)'}
            </span>
          </div>

          {isEn ? (
            <>
              <div className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-black/60 border border-white/10 shadow-lg">
                <span className="px-3 py-1 rounded-lg bg-purple-600/20 text-purple-300 border border-purple-500/30 text-xs font-extrabold">
                  Shopier Global Checkout
                </span>
                <span className="px-3 py-1 rounded-lg bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold">
                  Visa / Mastercard / Amex
                </span>
                <span className="px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                  Instant BZK-... Key Delivery
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                International cards supported worldwide in USD. Instant activation across PC &amp; Mobile.
              </p>
            </>
          ) : (
            <>
              <div className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-black/60 border border-white/10 shadow-lg">
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-black shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Papara
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-bold">
                  <Wallet className="w-3.5 h-3.5 text-amber-400" />
                  7/24 FAST &amp; Havale / EFT
                </span>
                <span className="px-3 py-1 rounded-lg bg-red-600/20 text-red-300 border border-red-600/30 text-xs font-black">
                  🇹🇷 TROY
                </span>
                <span className="px-3 py-1 rounded-lg bg-purple-600/20 text-purple-300 border border-purple-500/30 text-xs font-extrabold">
                  Shopier Güvenli Ödeme
                </span>
                <span className="px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-extrabold">
                  İtemSatış Güvencesi
                </span>
                <span className="px-3 py-1 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/30 text-xs font-extrabold">
                  PayTR (Yakında)
                </span>
                <span className="px-3 py-1 rounded-lg bg-blue-600/20 text-blue-300 border border-blue-500/30 text-xs font-bold">
                  İninal
                </span>
                <span className="px-3 py-1 rounded-lg bg-pink-600/20 text-pink-300 border border-pink-500/30 text-xs font-bold">
                  Tosla
                </span>
                <span className="px-3 py-1 rounded-lg bg-yellow-600/20 text-yellow-300 border border-yellow-500/30 text-xs font-bold">
                  Paycell
                </span>
                <span className="px-3 py-1 rounded-lg bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold">
                  Banka &amp; Kredi Kartı
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Tüm Türkiye bankaları (Ziraat, Garanti, İş Bankası, Yapı Kredi, Akbank vb.) ve oyuncu kartları desteklenmektedir.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Direct Payment Step Modal (hesap.com.tr-style fast checkout step) */}
      {checkoutPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setCheckoutPlan(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#111520] border border-white/10 shadow-[0_25px_70px_rgba(0,0,0,0.8)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white leading-tight">
                    {checkoutPlan.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isEn ? 'Complete payment to receive your VIP key.' : 'Ödeme adımını seçerek hemen devam edebilirsiniz.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutPlan(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {paytrIframeUrl ? (
              <div className="px-5 pb-5 space-y-3">
                <iframe
                  src={paytrIframeUrl}
                  title="PayTR Güvenli Ödeme"
                  className="w-full h-[460px] rounded-xl border border-white/10 bg-white"
                />
                <button
                  type="button"
                  onClick={() => setPaytrIframeUrl('')}
                  className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300"
                >
                  {isEn ? '← Choose Another Method' : '← Başka Ödeme Yöntemi Seç'}
                </button>
              </div>
            ) : (
              <div className="px-5 pb-5 space-y-4">
                {/* Auto Order Info Strip */}
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-300 text-xs font-semibold">
                  <Info className="w-4 h-4 flex-shrink-0 text-rose-400" />
                  <span>
                    {isEn
                      ? 'Your VIP license key is generated automatically once payment completes.'
                      : 'Ödeme tamamlandığında VIP lisans kodunuz otomatik oluşacaktır.'}
                  </span>
                </div>

                {/* Price Box */}
                <div className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-[#0a0d14] border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400">
                      <Wallet className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400 font-medium">
                        {isEn ? 'Amount Due:' : 'Ödenecek Tutar:'}
                      </div>
                      <div className="text-xl font-black text-rose-400 leading-tight">
                        {checkoutPlan.price}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 text-slate-300 font-semibold border border-white/10">
                    {checkoutPlan.label}
                  </span>
                </div>

                {/* Email for auto delivery */}
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 font-semibold block">
                    {isEn
                      ? 'Delivery E-mail (Optional — also shown on screen):'
                      : 'VIP Kodunun Gönderileceği E-posta (Önerilen):'}
                  </label>
                  <input
                    type="email"
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    placeholder={isEn ? 'name@gmail.com' : 'adiniz@gmail.com'}
                    className="w-full bg-[#0a0d14] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                  />
                </div>

                {/* Method Selection */}
                <div className="space-y-2.5">
                  <div className="text-xs text-slate-300 font-semibold">
                    {isEn ? 'Choose your payment method to continue:' : 'Ödeme yönteminizi seçerek devam edebilirsiniz:'}
                  </div>

                  {/* Primary Card: Shopier Direct Card */}
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutMethod('shopier');
                      setCheckoutError('');
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex items-center justify-between gap-3 cursor-pointer ${
                      checkoutMethod === 'shopier'
                        ? 'bg-blue-600/10 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.2)]'
                        : 'bg-[#0a0d14] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="px-2.5 py-1.5 rounded-lg bg-white/10 text-white font-black text-sm tracking-tight">
                        shopier
                      </div>
                      <div className="border-l border-white/10 pl-3 space-y-0.5">
                        <div className="text-xs font-extrabold text-white">
                          {isEn ? 'Credit & Debit Card' : 'Kredi ve Banka Kartı'}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                          <Building2 className="w-3 h-3 text-blue-400" />
                          <span>{isEn ? 'All Banks' : 'Tüm Bankalar'}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                          <Globe className="w-3 h-3 text-cyan-400" />
                          <span>{isEn ? 'Global & Local Cards' : 'Yurtiçi & Yurtdışı kartlar'}</span>
                        </div>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                        checkoutMethod === 'shopier'
                          ? 'bg-blue-500 text-white'
                          : 'border border-white/20 text-transparent'
                      }`}
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  </button>

                  {/* Other Methods Row */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] text-slate-400 font-medium">
                      {isEn ? 'Other payment methods' : 'Diğer ödeme yöntemleri'}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCheckoutMethod('paytr_card');
                          setCheckoutError('');
                        }}
                        className={`px-2 py-2.5 rounded-xl border text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                          checkoutMethod === 'paytr_card'
                            ? 'bg-blue-600/15 border-blue-500 text-white'
                            : 'bg-[#0a0d14] border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <span className="text-sky-400 font-black">PAYTR</span>
                        <span>{isEn ? 'Card' : 'Kart'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCheckoutMethod('paytr_eft');
                          setCheckoutError('');
                        }}
                        className={`px-2 py-2.5 rounded-xl border text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                          checkoutMethod === 'paytr_eft'
                            ? 'bg-blue-600/15 border-blue-500 text-white'
                            : 'bg-[#0a0d14] border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <span className="text-sky-400 font-black">PAYTR</span>
                        <span>{isEn ? 'Wire' : 'Havale'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCheckoutMethod('itemsatis');
                          setCheckoutError('');
                        }}
                        className={`px-2 py-2.5 rounded-xl border text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                          checkoutMethod === 'itemsatis'
                            ? 'bg-blue-600/15 border-blue-500 text-white'
                            : 'bg-[#0a0d14] border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <span className="text-emerald-400 font-black">İtemSatış</span>
                      </button>
                    </div>
                  </div>
                </div>

                {checkoutError && (
                  <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/35 text-red-300 text-[11px] font-semibold">
                    {checkoutError}
                  </div>
                )}

                {/* Primary Blue Action Button */}
                <button
                  type="button"
                  disabled={checkoutBusy}
                  onClick={handleCompleteCheckout}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm shadow-[0_10px_25px_rgba(37,99,235,0.4)] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>
                    {checkoutBusy
                      ? isEn ? 'CONNECTING...' : 'BAĞLANIYOR...'
                      : isEn
                      ? `COMPLETE PAYMENT (${checkoutPlan.price})`
                      : `ÖDEMEYİ TAMAMLA (${checkoutPlan.price})`}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
