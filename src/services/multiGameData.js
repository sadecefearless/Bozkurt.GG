// Multi-Game Database for Tracker Network Hub (CS2, Fortnite, Apex, Rocket League, VLR Espor)

// 1. VLR.gg & SkyDev Espor Live Matches
export const VLR_ESPORTS_MATCHES = [
  {
    id: 'vct-1',
    event: 'VCT EMEA Stage 2 - Büyük Final',
    status: 'CANLI',
    time: 'Harita 3: Lotus',
    team1: { name: 'FUT Esports', tag: 'FUT', score: 1, logo: '🇹🇷' },
    team2: { name: 'BBL Esports', tag: 'BBL', score: 1, logo: '🇹🇷' },
    currentScore: 'FUT 11 - 9 BBL',
    viewers: '142.5K İzleyici'
  },
  {
    id: 'vct-2',
    event: 'VCT Americas - Yarı Final',
    status: 'CANLI',
    time: 'Harita 2: Ascent',
    team1: { name: 'Sentinels', tag: 'SEN', score: 1, logo: '🇺🇸' },
    team2: { name: 'Leviatán', tag: 'LEV', score: 0, logo: '🇦🇷' },
    currentScore: 'SEN 13 - 7 LEV',
    viewers: '210.8K İzleyici'
  },
  {
    id: 'vct-3',
    event: 'VCT EMEA - Grup Karşılaşması',
    status: 'BİTTİ',
    time: 'Tamamlandı (2 - 0)',
    team1: { name: 'Fnatic', tag: 'FNC', score: 2, logo: '🇪🇺' },
    team2: { name: 'Natus Vincere', tag: 'NAV', score: 0, logo: '🇺🇦' },
    currentScore: 'FNC Kazandı',
    viewers: 'Maç Sonu'
  }
];

// 2. Counter-Strike 2 (CS2) Data
export const MOCK_CS2_PLAYERS = {
  's1mple#navi': {
    name: 's1mple',
    tag: 'GOAT',
    platform: 'Steam',
    avatar: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&auto=format&fit=crop&q=80',
    premierRating: '28,450',
    faceitLevel: 10,
    faceitElo: 3840,
    stats: {
      kd: 1.44,
      adr: 92.4,
      winRate: 68.2,
      hsPct: 44.5,
      matches: 412,
      wins: 281
    },
    topWeapons: [
      { name: 'AK-47', kills: 4820, hs: 54 },
      { name: 'AWP', kills: 4210, hs: 12 },
      { name: 'M4A1-S', kills: 2150, hs: 48 },
      { name: 'Desert Eagle', kills: 980, hs: 74 }
    ],
    recentMatches: [
      { id: 'cs1', map: 'Mirage', result: 'VICTORY', score: '13 - 8', kills: 26, deaths: 11, adr: 108.4, rating: '1.68' },
      { id: 'cs2', map: 'Inferno', result: 'VICTORY', score: '13 - 10', kills: 22, deaths: 14, adr: 89.2, rating: '1.34' },
      { id: 'cs3', map: 'Nuke', result: 'DEFEAT', score: '11 - 13', kills: 21, deaths: 15, adr: 84.1, rating: '1.18' }
    ]
  }
};

export function generateDynamicCs2Player(query) {
  const [name = 'Player'] = query.split('#');
  return {
    name: name,
    tag: 'CS2',
    platform: 'Steam',
    avatar: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&auto=format&fit=crop&q=80',
    premierRating: '19,250',
    faceitLevel: 8,
    faceitElo: 2150,
    stats: {
      kd: 1.18,
      adr: 81.2,
      winRate: 55.4,
      hsPct: 38.0,
      matches: 120,
      wins: 66
    },
    topWeapons: [
      { name: 'AK-47', kills: 1420, hs: 48 },
      { name: 'M4A1-S', kills: 980, hs: 42 },
      { name: 'AWP', kills: 620, hs: 10 }
    ],
    recentMatches: [
      { id: 'cd1', map: 'Mirage', result: 'VICTORY', score: '13 - 9', kills: 20, deaths: 12, adr: 88.5, rating: '1.30' },
      { id: 'cd2', map: 'Anubis', result: 'DEFEAT', score: '10 - 13', kills: 16, deaths: 15, adr: 74.0, rating: '1.02' }
    ]
  };
}

// 3. Fortnite Data
export const MOCK_FORTNITE_PLAYERS = {
  'ninja': {
    name: 'Ninja',
    platform: 'Epic Games',
    rank: 'Unreal (Rank 120)',
    level: 342,
    stats: {
      wins: 2680,
      winRate: 24.8,
      kd: 5.42,
      kills: 64200,
      matches: 10800
    },
    modes: {
      solo: { wins: 840, kd: 5.1, winRate: 21.2 },
      duo: { wins: 980, kd: 5.6, winRate: 26.4 },
      squad: { wins: 860, kd: 5.8, winRate: 28.1 }
    },
    recentMatches: [
      { id: 'fn1', place: '#1 Victory Royale', kills: 14, mode: 'Ranked Battle Royale', time: '20 dk önce' },
      { id: 'fn2', place: '#1 Victory Royale', kills: 11, mode: 'Ranked Battle Royale', time: '1 saat önce' },
      { id: 'fn3', place: '#4 Top 5', kills: 8, mode: 'Ranked Battle Royale', time: '2 saat önce' }
    ]
  }
};

export function generateDynamicFortnitePlayer(query) {
  const name = query.split('#')[0] || 'Player';
  return {
    name: name,
    platform: 'Epic Games',
    rank: 'Champion III',
    level: 185,
    stats: {
      wins: 340,
      winRate: 14.5,
      kd: 3.24,
      kills: 8420,
      matches: 2340
    },
    modes: {
      solo: { wins: 95, kd: 2.8, winRate: 11.2 },
      duo: { wins: 140, kd: 3.4, winRate: 16.0 },
      squad: { wins: 105, kd: 3.6, winRate: 17.5 }
    },
    recentMatches: [
      { id: 'fd1', place: '#1 Victory Royale', kills: 9, mode: 'Ranked Battle Royale', time: '40 dk önce' },
      { id: 'fd2', place: '#6 Top 10', kills: 5, mode: 'Ranked Battle Royale', time: '2 saat önce' }
    ]
  };
}

// 4. Apex Legends Data
export const MOCK_APEX_PLAYERS = {
  'imperialhal': {
    name: 'ImperialHal',
    platform: 'PC / Origin',
    rank: 'Apex Predator #18',
    rp: '48,250 RP',
    level: 850,
    mainLegend: 'Horizon',
    stats: {
      kills: 42800,
      damage: 12450000,
      wins: 2450,
      kd: 4.85,
      headshots: 38200
    },
    legends: [
      { name: 'Horizon', kills: 18400, wins: 1100 },
      { name: 'Wraith', kills: 14200, wins: 850 },
      { name: 'Bangalore', kills: 10200, wins: 500 }
    ]
  }
};

export function generateDynamicApexPlayer(query) {
  const name = query.split('#')[0] || 'Legend';
  return {
    name: name,
    platform: 'PC',
    rank: 'Master (18,450 RP)',
    rp: '18,450 RP',
    level: 420,
    mainLegend: 'Wraith',
    stats: {
      kills: 6840,
      damage: 2150000,
      wins: 380,
      kd: 2.45,
      headshots: 5400
    },
    legends: [
      { name: 'Wraith', kills: 3800, wins: 210 },
      { name: 'Pathfinder', kills: 1950, wins: 110 },
      { name: 'Horizon', kills: 1090, wins: 60 }
    ]
  };
}

// 5. Rocket League Data
export const MOCK_ROCKET_PLAYERS = {
  'squishymuffinz': {
    name: 'SquishyMuffinz',
    platform: 'Steam / Epic',
    rank: 'Supersonic Legend (SSL)',
    mmr: '2,145 MMR',
    stats: {
      goals: 28400,
      assists: 14200,
      saves: 18900,
      wins: 8420,
      winRate: 64.5
    },
    playlists: [
      { mode: '2v2 Ranked (Doubles)', rank: 'SSL (2,145 MMR)', winRate: 66 },
      { mode: '3v3 Ranked (Standard)', rank: 'SSL (2,080 MMR)', winRate: 64 },
      { mode: '1v1 Ranked (Duel)', rank: 'Grand Champion III', winRate: 60 }
    ]
  }
};

export function generateDynamicRocketPlayer(query) {
  const name = query.split('#')[0] || 'Player';
  return {
    name: name,
    platform: 'Epic Games',
    rank: 'Grand Champion II',
    mmr: '1,680 MMR',
    stats: {
      goals: 5400,
      assists: 2800,
      saves: 3600,
      wins: 1640,
      winRate: 54.8
    },
    playlists: [
      { mode: '2v2 Ranked (Doubles)', rank: 'Grand Champion II (1,680)', winRate: 56 },
      { mode: '3v3 Ranked (Standard)', rank: 'Grand Champion I (1,560)', winRate: 54 },
      { mode: '1v1 Ranked (Duel)', rank: 'Champion II (1,120)', winRate: 51 }
    ]
  };
}
