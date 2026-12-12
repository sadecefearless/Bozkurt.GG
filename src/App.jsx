import React, { useState, useEffect } from 'react';
import HeaderNav from './components/HeaderNav';
import Sidebar from './components/Sidebar';
import MobileBottomNav from './components/MobileBottomNav';
import ValorantTracker from './components/ValorantTracker';
import LolTracker from './components/LolTracker';
import Cs2Tracker from './components/Cs2Tracker';
import FortniteTracker from './components/FortniteTracker';
import ApexTracker from './components/ApexTracker';
import RocketLeagueTracker from './components/RocketLeagueTracker';
import PremiumView from './components/PremiumView';
import ValorantMapsView from './components/ValorantMapsView';
import HomeHubView from './components/HomeHubView';
import DownloadView from './components/DownloadView';
import SettingsModal from './components/SettingsModal';
import LicenseGate from './components/LicenseGate';
import LegalModal from './components/LegalModal';
import ErrorBoundary from './components/ErrorBoundary';
import { getValorantPlayer, getLolPlayer, getLiveValorantLobby } from './services/api';
import {
  getFreeTierInfo,
  getInitialLicenseState,
  markTrialExpiredPrompted,
  formatRemainingTrial
} from './services/licenseService';
import { detectDefaultLanguage } from './services/i18n';

export default function App() {
  const [lang, setLang] = useState(detectDefaultLanguage());
  const [theme, setTheme] = useState(() => localStorage.getItem('bozkurt_theme') || 'crimson');
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [commandInput, setCommandInput] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [legalModal, setLegalModal] = useState({ open: false, tab: 'privacy' });
  const [license, setLicense] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('bozkurt_theme', theme);
  }, [theme]);

  const handleToggleLang = (newLang) => {
    setLang(newLang);
    localStorage.setItem('bozkurt_lang', newLang);
  };
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [trialExpiredNotice, setTrialExpiredNotice] = useState(false);
  const [trialTick, setTrialTick] = useState(0);

  // 'home', 'download', 'game', 'premium' or 'maps' (also supports ?view=premium or ?view=download)
  const [activeView, setActiveView] = useState(() => {
    try {
      const v = new URLSearchParams(window.location.search).get('view');
      if (['home', 'download', 'game', 'premium', 'maps'].includes(v)) return v;
    } catch {}
    return 'home';
  });
  const [activeGame, setActiveGame] = useState('valorant');
  const [activeTab, setActiveTab] = useState('overview');

  // Search state for Valorant (Clean start on landing page)
  const [valQuery, setValQuery] = useState('');
  const [valPlayer, setValPlayer] = useState(null);
  const [liveLobby, setLiveLobby] = useState(null);
  const [isValLoading, setIsValLoading] = useState(false);

  // Search state for LoL
  const [lolQuery, setLolQuery] = useState('');
  const [lolPlayer, setLolPlayer] = useState(null);
  const [isLolLoading, setIsLolLoading] = useState(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Hotkey: Ctrl + K opens Quick Search Palette (Admin panel completely removed from public app)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsCommandOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Dynamic Tracker.gg-style browser tab title (updates per game, page, and searched player!)
  useEffect(() => {
    if (activeView === 'premium') {
      document.title = 'VIP & Premium Üyelik - BOZKURT.GG';
    } else if (activeView === 'maps') {
      document.title = 'Valorant 2D Taktik Haritaları & Calloutlar - BOZKURT.GG';
    } else if (activeGame === 'valorant') {
      document.title = valPlayer
        ? `${valPlayer.name}#${valPlayer.tag} Valorant İstatistikleri - BOZKURT.GG`
        : 'Valorant İstatistikler, Lider Tablosu & Daha Fazlası! - BOZKURT.GG';
    } else if (activeGame === 'lol') {
      document.title = lolPlayer
        ? `${lolPlayer.name}#${lolPlayer.tag} LoL İstatistikleri - BOZKURT.GG`
        : 'League of Legends İstatistikler, Tier List & AI Koç - BOZKURT.GG';
    } else if (activeGame === 'cs2') {
      document.title = 'CS2 İstatistikler, Premier & Lider Tablosu - BOZKURT.GG';
    } else if (activeGame === 'fortnite') {
      document.title = 'Fortnite İstatistikler & Lider Tablosu - BOZKURT.GG';
    } else if (activeGame === 'apex') {
      document.title = 'Apex Legends İstatistikler & Rank - BOZKURT.GG';
    } else if (activeGame === 'rocketleague') {
      document.title = 'Rocket League İstatistikler & MMR - BOZKURT.GG';
    } else {
      document.title = 'BOZKURT.GG — Türkiye\'nin Yerli E-Spor Platformu';
    }
  }, [activeView, activeGame, valPlayer, lolPlayer]);

  // Initialize license (with automatic 3-Day Full PC VIP Trial -> Free Tier + VIP Prompt on expiry)
  useEffect(() => {
    const { license: initLic, shouldPromptTrialExpired } = getInitialLicenseState();
    setLicense(initLic);
    if (shouldPromptTrialExpired) {
      setTrialExpiredNotice(true);
      setIsUpgradeModalOpen(true);
    }
    getLiveValorantLobby().then(setLiveLobby);
  }, []);

  // Live 60s watcher: when the 3-day PC VIP trial expires while app is open, drop to Free Tier and ask for VIP code
  useEffect(() => {
    if (!license?.isTrial || !license?.trialExpiresAt) return;
    const timer = setInterval(() => {
      if (Date.now() >= license.trialExpiresAt) {
        setLicense(getFreeTierInfo(true));
        setTrialExpiredNotice(true);
        setIsUpgradeModalOpen(true);
      } else {
        setTrialTick((t) => t + 1);
      }
    }, 60000);
    return () => clearInterval(timer);
  }, [license?.isTrial, license?.trialExpiresAt]);

  const loadValorantPlayer = async (query, region = 'tr') => {
    setIsValLoading(true);
    const parts = query.split('#');
    const name = (parts[0] || 'Player').trim();
    const tag = (parts[1] || 'TR1').trim();
    const apiKey = localStorage.getItem('henrik_api_key');
    const data = await getValorantPlayer(name, tag, apiKey, region);
    setValPlayer(data);
    setIsValLoading(false);

    // Save to THIS device's personal recent searches in localStorage!
    if (data && data.name) {
      try {
        const key = 'bozkurt_recent_players_v1';
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        const entry = {
          name: data.name,
          tag: data.tag,
          rank: data.currentRank?.ratingText || data.currentRank?.tier || 'Derecesiz',
          avatar: data.avatar || 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png',
          region: data.region || 'TR'
        };
        const filtered = existing.filter(
          (p) => `${p.name}#${p.tag}`.toLowerCase() !== `${entry.name}#${entry.tag}`.toLowerCase()
        );
        const updated = [entry, ...filtered].slice(0, 8);
        localStorage.setItem(key, JSON.stringify(updated));
      } catch (_) {}
    }
  };

  const loadLolPlayer = async (query, region = 'tr1') => {
    setIsLolLoading(true);
    const parts = query.split('#');
    const name = (parts[0] || 'Faker').trim();
    const tag = (parts[1] || 'TR1').trim();
    const apiKey = localStorage.getItem('riot_api_key');
    const data = await getLolPlayer(name, tag, apiKey, region);
    setLolPlayer(data);
    setIsLolLoading(false);

    if (data && data.name) {
      try {
        const key = 'bozkurt_lol_recent_v1';
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        const entry = { name: data.name, tag: data.tag, rank: data.currentRank?.tier || 'Unranked', avatar: data.avatar, region };
        const filtered = existing.filter((p) => `${p.name}#${p.tag}`.toLowerCase() !== `${entry.name}#${entry.tag}`.toLowerCase());
        localStorage.setItem(key, JSON.stringify([entry, ...filtered].slice(0, 6)));
      } catch (_) {}
    }
  };

  const handleActivatePro = (validLicense) => {
    setLicense(validLicense);
    setIsUpgradeModalOpen(false);
  };

  const handleDeactivate = () => {
    const { license: nextLic } = getInitialLicenseState();
    setLicense(nextLic);
  };

  const handleGameSwitch = (game) => {
    setActiveGame(game);
    setActiveView('game');
    setActiveTab('overview');
  };

  const renderActiveGameContent = () => {
    switch (activeGame) {
      case 'valorant':
        return (
          <ValorantTracker
            playerData={valPlayer}
            liveLobby={liveLobby}
            activeTab={activeTab}
            onSearch={loadValorantPlayer}
            searchQuery={valQuery}
            setSearchQuery={setValQuery}
            isLoading={isValLoading}
            license={license}
            onOpenUpgrade={() => setActiveView('premium')}
            onUpdatePlayerRank={(updated) => setValPlayer(updated)}
            onChangeTab={setActiveTab}
            lang={lang}
          />
        );
      case 'lol':
        return (
          <LolTracker
            playerData={lolPlayer}
            activeTab={activeTab}
            onSearch={loadLolPlayer}
            searchQuery={lolQuery}
            setSearchQuery={setLolQuery}
            isLoading={isLolLoading}
            license={license}
            onOpenUpgrade={() => setActiveView('premium')}
          />
        );
      case 'cs2':
        return <Cs2Tracker />;
      case 'fortnite':
        return <FortniteTracker />;
      case 'apex':
        return <ApexTracker />;
      case 'rocketleague':
        return <RocketLeagueTracker />;
      default:
        return (
          <ValorantTracker
            playerData={valPlayer}
            liveLobby={liveLobby}
            activeTab={activeTab}
            onSearch={loadValorantPlayer}
            searchQuery={valQuery}
            setSearchQuery={setValQuery}
            isLoading={isValLoading}
            license={license}
            onOpenUpgrade={() => setActiveView('premium')}
            onUpdatePlayerRank={(updated) => setValPlayer(updated)}
            onChangeTab={setActiveTab}
            lang={lang}
          />
        );
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#07090e] text-slate-100 font-sans">
      {/* Top BOZKURT.GG Navigation Bar */}
      <HeaderNav
        activeGame={activeGame}
        setActiveGame={handleGameSwitch}
        activeView={activeView}
        setActiveView={setActiveView}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        license={license}
        onOpenUpgrade={() => setActiveView('premium')}
        onOpenSettings={() => setIsSettingsOpen(true)}
        lang={lang}
        onChangeLang={handleToggleLang}
        theme={theme}
        onChangeTheme={setTheme}
        onOpenCommandSearch={() => setIsCommandOpen(true)}
        onQuickSearch={(q) => {
          setActiveView('game');
          setActiveGame('valorant');
          setActiveTab('overview');
          setValQuery(q);
          loadValorantPlayer(q, 'tr');
        }}
      />

      {/* Active 3-Day PC VIP Trial Countdown Strip */}
      {license?.isTrial && license?.trialExpiresAt && (
        <div
          key={trialTick}
          className="px-4 py-1.5 bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-amber-500/15 border-b border-amber-500/25 flex flex-wrap items-center justify-center gap-3 text-[11px] text-amber-200"
        >
          <span>
            🎁 <strong className="text-amber-300">PC 3 Günlük Komple VIP Deneme Aktif</strong> • Kalan süre:{' '}
            <strong className="text-white font-mono">{formatRemainingTrial(license.trialExpiresAt)}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              setTrialExpiredNotice(false);
              setIsUpgradeModalOpen(true);
            }}
            className="px-2.5 py-0.5 rounded-md bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-[10px] transition"
          >
            VIP Kodu Gir
          </button>
        </div>
      )}

      {/* Main Content Area */}
      {activeView === 'home' ? (
        <main className="flex-1 overflow-y-auto pb-24 lg:pb-0 bg-[#07090e]">
          <ErrorBoundary>
            <HomeHubView
              onSelectGame={(gameId) => {
                handleGameSwitch(gameId);
              }}
              onSearchPlayer={(gameId, query) => {
                setActiveView('game');
                setActiveGame(gameId);
                setActiveTab('overview');
                if (gameId === 'valorant') {
                  setValQuery(query);
                  loadValorantPlayer(query, 'tr');
                } else if (gameId === 'lol') {
                  setLolQuery(query);
                  loadLolPlayer(query, 'tr1');
                }
              }}
              onOpenDownload={() => setActiveView('download')}
              onOpenPremium={() => setActiveView('premium')}
              onOpenMaps={() => setActiveView('maps')}
            />
          </ErrorBoundary>
        </main>
      ) : activeView === 'download' ? (
        <main className="flex-1 overflow-y-auto p-6 sm:p-10 pb-24 lg:pb-10 bg-gradient-to-b from-[#090d15] via-[#07090e] to-[#04060a]">
          <ErrorBoundary>
            <DownloadView
              onBackHome={() => setActiveView('home')}
              onOpenPremium={() => setActiveView('premium')}
            />
          </ErrorBoundary>
        </main>
      ) : activeView === 'premium' ? (
        <main className="flex-1 overflow-y-auto p-6 sm:p-10 bg-gradient-to-b from-[#090d15] via-[#07090e] to-[#04060a]">
          <ErrorBoundary>
            <PremiumView
              license={license}
              onActivatePro={handleActivatePro}
            />
          </ErrorBoundary>
        </main>
      ) : activeView === 'maps' ? (
        <main className="flex-1 overflow-y-auto p-6 sm:p-10 bg-gradient-to-b from-[#090d15] via-[#07090e] to-[#04060a]">
          <ErrorBoundary>
            <ValorantMapsView />
          </ErrorBoundary>
        </main>
      ) : (
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar (Admin butonu sadece yetkiliye görünür, arkadaşın asla göremez) */}
          <Sidebar
            activeGame={activeGame}
            setActiveGame={handleGameSwitch}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onOpenSettings={() => setIsSettingsOpen(true)}
            isAdminUnlocked={false}
            license={license}
            onOpenUpgrade={() => setActiveView('premium')}
            onOpenMaps={() => setActiveView('maps')}
          />

          {/* Dynamic Content View */}
          <main className="flex-1 overflow-y-auto p-3 sm:p-6 pb-24 lg:pb-6 bg-gradient-to-br from-[#07090e] via-[#0b0e14] to-[#0d131d]">
            <div className="max-w-6xl mx-auto">
              <ErrorBoundary>
                {renderActiveGameContent()}
              </ErrorBoundary>

              {/* Legal Footer & Official Riot Games Disclaimer */}
              <footer className="mt-10 pt-5 pb-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
                <p className="text-center sm:text-left leading-relaxed">
                  BOZKURT.GG, Riot Games tarafından desteklenmemektedir ve Riot Games&apos;in görüşlerini yansıtmaz.
                </p>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setLegalModal({ open: true, tab: 'privacy' })}
                    className="hover:text-white transition"
                  >
                    Gizlilik Politikası
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => setLegalModal({ open: true, tab: 'terms' })}
                    className="hover:text-white transition"
                  >
                    Kullanım Koşulları
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => setLegalModal({ open: true, tab: 'riot' })}
                    className="hover:text-white transition"
                  >
                    Yasal Uyarı
                  </button>
                </div>
              </footer>
            </div>
          </main>
        </div>
      )}

      {/* Tracker.gg-Style Mobile Bottom Tab Bar (iOS & Android) */}
      <MobileBottomNav
        activeView={activeView}
        setActiveView={setActiveView}
        activeGame={activeGame}
        setActiveGame={handleGameSwitch}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
      />

      {/* Mobile Game & Tools Slide-Up Drawer */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[75] bg-black/80 backdrop-blur-sm flex items-end"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-[#0d121c] border-t border-white/15 p-5 space-y-4 animate-fade-in"
            style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-white/20 mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white uppercase tracking-wider font-['Teko'] text-xl">
                OYUNLAR & ARAÇLAR
              </h3>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-xs font-bold text-slate-400 px-2.5 py-1 rounded-lg bg-white/5"
              >
                Kapat
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-black">
              {[
                { id: 'valorant', label: '🎯 Valorant (Canlı)' },
                { id: 'lol', label: '⚔️ League of Legends' },
                { id: 'apex', label: '🔥 Apex Legends' },
                { id: 'cs2', label: '💣 CS2 (Beta)' },
                { id: 'fortnite', label: '🎮 Fortnite (Beta)' },
                { id: 'rocketleague', label: '🚗 Rocket League' }
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    handleGameSwitch(g.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`p-3 rounded-xl border text-left transition ${
                    activeGame === g.id && activeView === 'game'
                      ? 'bg-val-red/20 border-val-red text-white'
                      : 'bg-black/40 border-white/10 text-slate-300'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setActiveView('game');
                  setActiveGame('valorant');
                  setActiveTab('crosshairs');
                  setIsMobileMenuOpen(false);
                }}
                className="p-2.5 rounded-xl bg-white/5 text-slate-200"
              >
                🎯 Pro Crosshair
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsSettingsOpen(true);
                }}
                className="p-2.5 rounded-xl bg-white/5 text-slate-200"
              >
                ⚙️ Ayarlar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        license={license}
        isAdminUnlocked={false}
        onDeactivateLicense={handleDeactivate}
      />

      {/* Legal & Privacy Policy Modal (Play Store & App Store Ready) */}
      <LegalModal
        isOpen={legalModal.open}
        initialTab={legalModal.tab}
        onClose={() => setLegalModal((prev) => ({ ...prev, open: false }))}
      />

      {/* Upgrade / License Modal (Freemium Gate & 3-Day Trial Expiry Prompt) */}
      {isUpgradeModalOpen && (
        <LicenseGate
          isModal={true}
          trialExpiredNotice={trialExpiredNotice}
          onActivate={(lic) => {
            setTrialExpiredNotice(false);
            markTrialExpiredPrompted();
            handleActivatePro(lic);
          }}
          onSkipToFree={() => {
            markTrialExpiredPrompted();
            setTrialExpiredNotice(false);
            setIsUpgradeModalOpen(false);
          }}
          onClose={() => {
            if (trialExpiredNotice) markTrialExpiredPrompted();
            setTrialExpiredNotice(false);
            setIsUpgradeModalOpen(false);
          }}
        />
      )}

      {/* Ctrl + K Quick Spotlight Player Search Modal */}
      {isCommandOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-start justify-center pt-20 p-4 animate-fade-in"
          onClick={() => setIsCommandOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0d121c] border border-white/15 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!commandInput.trim()) return;
                setActiveView('game');
                setActiveGame('valorant');
                setActiveTab('overview');
                setValQuery(commandInput.trim());
                loadValorantPlayer(commandInput.trim(), 'tr');
                setCommandInput('');
                setIsCommandOpen(false);
              }}
              className="p-4 border-b border-white/10 flex items-center gap-3"
            >
              <span className="text-val-red font-black text-sm">🐺</span>
              <input
                type="text"
                autoFocus
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                placeholder="Hızlı Oyuncu Ara (örn: Lovesick#1999) — Enter'a bas..."
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
              />
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-400">ESC</span>
            </form>

            <div className="p-3 space-y-2 max-h-72 overflow-y-auto">
              <div className="text-[10px] font-bold uppercase text-slate-500 px-2">Son Aratılanlar</div>
              {(() => {
                let recents = [];
                try {
                  recents = JSON.parse(localStorage.getItem('bozkurt_recent_players_v1') || '[]');
                } catch (_) {}
                if (recents.length === 0) {
                  return <div className="text-xs text-slate-500 px-2 py-3">Henüz son aratılan oyuncu yok.</div>;
                }
                return recents.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const q = `${p.name}#${p.tag}`;
                      setActiveView('game');
                      setActiveGame('valorant');
                      setActiveTab('overview');
                      setValQuery(q);
                      loadValorantPlayer(q, 'tr');
                      setIsCommandOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/5 transition text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <img src={p.avatar} alt="" className="w-7 h-7 rounded-lg object-cover bg-slate-900" />
                      <div>
                        <span className="text-xs font-bold text-white">{p.name}</span>
                        <span className="text-xs text-slate-500 font-mono"> #{p.tag}</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-val-red">{p.rank}</span>
                  </button>
                ));
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
