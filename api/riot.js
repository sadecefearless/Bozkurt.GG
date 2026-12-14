// Vercel Serverless Function: Secure Riot Games LoL API Proxy for BOZKURT.GG
// Keeps RIOT_API_KEY secret on server and bypasses browser CORS restrictions!
const DDRAGON_VER = '15.1.1';

const PLATFORM_TO_ROUTING = {
  tr1: 'europe',
  euw1: 'europe',
  eun1: 'europe',
  ru: 'europe',
  na1: 'americas',
  br1: 'americas',
  la1: 'americas',
  la2: 'americas',
  kr: 'asia',
  jp1: 'asia'
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Riot-Token');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  const serverKey = (process.env.RIOT_API_KEY || process.env.VITE_RIOT_API_KEY || '').trim();
  const headerKey = String(req.headers['x-riot-token'] || '').trim();
  const apiKey = serverKey || headerKey;

  if (!apiKey || apiKey.length < 10) {
    return res.status(503).json({
      ok: false,
      errorCode: 'NO_RIOT_KEY',
      error: 'Sunucuda RIOT_API_KEY tanımlı değil.'
    });
  }

  const name = String(req.query?.name || '').trim();
  const tag = String(req.query?.tag || 'TR1').trim();
  const platform = String(req.query?.region || 'tr1').trim().toLowerCase();
  const routing = PLATFORM_TO_ROUTING[platform] || 'europe';

  if (!name) {
    return res.status(400).json({ ok: false, errorCode: 'MISSING_NAME', error: 'Sihirdar adı gerekli.' });
  }

  const headers = { 'X-Riot-Token': apiKey };

  try {
    const accRes = await fetch(
      `https://${routing}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`,
      { headers }
    );

    if (accRes.status === 401 || accRes.status === 403) {
      return res.status(401).json({
        ok: false,
        errorCode: 'KEY_EXPIRED',
        error: 'Riot API anahtarı geçersiz veya süresi dolmuş (24 saatlik geliştirici anahtarı yenilenmeli).'
      });
    }
    if (accRes.status === 429) {
      return res.status(429).json({
        ok: false,
        errorCode: 'RATE_LIMIT',
        error: 'Riot API istek limiti aşıldı, biraz sonra tekrar deneyin.'
      });
    }
    if (accRes.status === 404) {
      return res.status(404).json({
        ok: false,
        errorCode: 'NOT_FOUND',
        error: `${name}#${tag} Riot hesabı bulunamadı.`
      });
    }
    if (!accRes.ok) {
      return res.status(accRes.status).json({
        ok: false,
        errorCode: 'UPSTREAM_ERROR',
        error: `Riot API hatası (${accRes.status})`
      });
    }

    const acc = await accRes.json();
    const puuid = acc.puuid;

    const [sumRes, idsRes, leagueByPuuidRes] = await Promise.allSettled([
      fetch(`https://${platform}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${puuid}`, { headers }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(`https://${routing}.api.riotgames.com/lol/match/v5/matches/by-puuid/${puuid}/ids?start=0&count=10`, {
        headers
      }).then((r) => (r.ok ? r.json() : [])),
      fetch(`https://${platform}.api.riotgames.com/lol/league/v4/entries/by-puuid/${puuid}`, { headers }).then((r) =>
        r.ok ? r.json() : null
      )
    ]);

    const summoner = sumRes.status === 'fulfilled' ? sumRes.value : null;
    const matchIds = idsRes.status === 'fulfilled' && Array.isArray(idsRes.value) ? idsRes.value : [];
    let entries = leagueByPuuidRes.status === 'fulfilled' && Array.isArray(leagueByPuuidRes.value) ? leagueByPuuidRes.value : null;

    if (!entries && summoner?.id) {
      const legacyLeagueRes = await fetch(
        `https://${platform}.api.riotgames.com/lol/league/v4/entries/by-summoner/${summoner.id}`,
        { headers }
      ).catch(() => null);
      if (legacyLeagueRes?.ok) {
        entries = await legacyLeagueRes.json();
      }
    }

    const soloRank = Array.isArray(entries)
      ? entries.find((e) => e.queueType === 'RANKED_SOLO_5x5') ||
        entries.find((e) => e.queueType === 'RANKED_FLEX_SR') ||
        entries[0] ||
        null
      : null;

    const matchDetails = await Promise.all(
      matchIds.slice(0, 8).map((id) =>
        fetch(`https://${routing}.api.riotgames.com/lol/match/v5/matches/${id}`, { headers })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
      )
    );

    let kSum = 0;
    let dSum = 0;
    let aSum = 0;
    let csSum = 0;
    let durMinSum = 0;
    let dmgSum = 0;
    let kpSum = 0;
    let validCount = 0;
    const champMap = {};
    const recentMatches = [];

    for (const md of matchDetails) {
      if (!md?.info?.participants) continue;
      const me = md.info.participants.find((p) => p.puuid === puuid);
      if (!me) continue;
      validCount++;
      const durMin = Math.max((md.info.gameDuration || 1200) / 60, 1);
      const teamKills = Math.max(
        md.info.participants.filter((p) => p.teamId === me.teamId).reduce((s, p) => s + (p.kills || 0), 0),
        1
      );
      const myCs = (me.totalMinionsKilled || 0) + (me.neutralMinionsKilled || 0);
      const myKp = Math.round((((me.kills || 0) + (me.assists || 0)) / teamKills) * 100);

      kSum += me.kills || 0;
      dSum += me.deaths || 0;
      aSum += me.assists || 0;
      csSum += myCs;
      durMinSum += durMin;
      dmgSum += me.totalDamageDealtToChampions || 0;
      kpSum += myKp;

      const cName = me.championName || 'Ahri';
      const cIcon = `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VER}/img/champion/${cName}.png`;
      if (!champMap[cName]) champMap[cName] = { name: cName, icon: cIcon, games: 0, wins: 0, k: 0, d: 0, a: 0 };
      champMap[cName].games++;
      if (me.win) champMap[cName].wins++;
      champMap[cName].k += me.kills || 0;
      champMap[cName].d += me.deaths || 0;
      champMap[cName].a += me.assists || 0;

      const mins = Math.floor(durMin);
      const secs = Math.round((durMin - mins) * 60);
      recentMatches.push({
        id: md.metadata?.matchId || `lol-${validCount}`,
        champion: cName,
        championIcon: cIcon,
        result: me.win ? 'VICTORY' : 'DEFEAT',
        kda: `${me.kills} / ${me.deaths} / ${me.assists}`,
        cs: myCs,
        csPerMin: (myCs / durMin).toFixed(1),
        damage: me.totalDamageDealtToChampions || 0,
        kp: myKp,
        mode: md.info.gameMode || 'Ranked Solo',
        time: `${mins}d ${secs}s`,
        date: new Date(md.info.gameCreation || Date.now()).toLocaleDateString('tr-TR', {
          day: 'numeric',
          month: 'short'
        }),
        items: [me.item0, me.item1, me.item2, me.item3, me.item4, me.item5].filter((x) => x > 0)
      });
    }

    const kdaNum = parseFloat(((kSum + aSum) / Math.max(dSum, 1)).toFixed(2));
    const csPerMinNum = parseFloat((csSum / Math.max(durMinSum, 1)).toFixed(1));
    const avgKp = validCount > 0 ? Math.round(kpSum / validCount) : 0;
    const avgDmg = validCount > 0 ? Math.round(dmgSum / validCount) : 0;
    const wins = soloRank?.wins ?? recentMatches.filter((m) => m.result === 'VICTORY').length;
    const losses = soloRank?.losses ?? recentMatches.filter((m) => m.result !== 'VICTORY').length;
    const winRate = parseFloat(((wins / Math.max(wins + losses, 1)) * 100).toFixed(1));

    const topChampions = Object.values(champMap)
      .sort((a, b) => b.games - a.games)
      .slice(0, 5)
      .map((c) => ({
        name: c.name,
        icon: c.icon,
        games: c.games,
        winRate: Math.round((c.wins / Math.max(c.games, 1)) * 100),
        kda: ((c.k + c.a) / Math.max(c.d, 1)).toFixed(2)
      }));

    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    return res.status(200).json({
      ok: true,
      profile: {
        name: acc.gameName || name,
        tag: acc.tagLine || tag,
        region: platform.toUpperCase(),
        level: summoner?.summonerLevel || 1,
        isRealLive: true,
        avatar: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VER}/img/profileicon/${summoner?.profileIconId || 588}.png`,
        currentRank: {
          tier: soloRank ? `${soloRank.tier} ${soloRank.rank}` : 'Unranked',
          lp: soloRank?.leaguePoints || 0,
          wins,
          losses,
          winRate
        },
        stats: {
          kda: `${kdaNum}:1`,
          kdaNum,
          csPerMin: csPerMinNum,
          killParticipation: avgKp,
          avgDamage: avgDmg.toLocaleString('tr-TR')
        },
        topChampions,
        recentMatches
      }
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      errorCode: 'NETWORK_ERROR',
      error: 'Riot LoL sunucusuna ulaşılamadı.'
    });
  }
}
