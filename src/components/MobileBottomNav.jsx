import React from 'react';
import { Home, Trophy, Map, Bot, Flame, Menu } from 'lucide-react';

export default function MobileBottomNav({
  activeView,
  setActiveView,
  activeGame,
  setActiveGame,
  activeTab,
  setActiveTab,
  onOpenMobileMenu
}) {
  const navItems = [
    {
      id: 'home',
      label: 'Ana Sayfa',
      icon: Home,
      isActive: activeView === 'game' && (!activeTab || activeTab === 'overview'),
      onClick: () => {
        setActiveView('game');
        setActiveTab('overview');
      }
    },
    {
      id: 'leaderboard',
      label: 'Liderler',
      icon: Trophy,
      isActive: activeView === 'game' && activeTab === 'leaderboard',
      onClick: () => {
        setActiveView('game');
        setActiveTab('leaderboard');
      }
    },
    {
      id: 'maps',
      label: '2D Harita',
      icon: Map,
      isActive: activeView === 'maps',
      onClick: () => setActiveView('maps')
    },
    {
      id: 'aicoach',
      label: 'AI Koç',
      icon: Bot,
      isActive: activeView === 'game' && activeTab === 'aicoach',
      onClick: () => {
        setActiveView('game');
        if (activeGame !== 'valorant' && activeGame !== 'lol') setActiveGame('valorant');
        setActiveTab('aicoach');
      }
    },
    {
      id: 'squad',
      label: 'Squad',
      icon: Flame,
      isActive: activeView === 'game' && activeTab === 'squad',
      onClick: () => {
        setActiveView('game');
        setActiveGame('valorant');
        setActiveTab('squad');
      }
    },
    {
      id: 'menu',
      label: 'Oyunlar',
      icon: Menu,
      isActive: false,
      onClick: onOpenMobileMenu
    }
  ];

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-[#090d16]/95 backdrop-blur-xl border-t border-white/10 px-1 pt-1.5 shadow-[0_-8px_30px_rgba(0,0,0,0.65)]"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
    >
      <div className="grid grid-cols-6 gap-0.5 max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition cursor-pointer ${
                item.isActive ? 'text-val-red' : 'text-slate-400 active:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 ${item.isActive ? 'drop-shadow-[0_0_8px_rgba(255,70,85,0.7)]' : ''}`} />
              <span className={`text-[9px] mt-0.5 font-bold truncate ${item.isActive ? 'text-white' : 'text-slate-400'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
