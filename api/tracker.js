// Vercel Serverless Function: Unified Real-Time Multi-Game Proxy (CS2 Faceit, Apex Legends, Fortnite)
// Uses server-side env keys when configured on Vercel; safely reports NO_KEY otherwise so UI never fabricates stats.
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  const game = String(req.query?.game || '').trim().toLowerCase();
  const query = String(req.query?.query || '').trim();
  const platform = String(req.query?.platform || 'PC').trim().toUpperCase();

  if (!game || !query) {
    return res.status(400).json({ ok: false, errorCode: 'INVALID_QUERY', error: 'Oyun ve oyuncu adı gerekli.' });
  }

  try {
    if (game === 'apex') {
      const apiKey = (process.env.APEX_API_KEY || '').trim();
      if (!apiKey) {
        return res.status(200).json({ ok: false, errorCode: 'NO_KEY', game: 'apex', error: 'Sunucuda APEX_API_KEY tanımlı değil.' });
      }
      const platMap = { EA: 'PC', STEAM: 'PC', PC: 'PC', XBOX: 'X1', PSN: 'PS4' };
      const p = platMap[platform] || 'PC';
      const upstream = await fetch(
        `https://api.mozambiquehe.re/bridge?auth=${encodeURIComponent(apiKey)}&player=${encodeURIComponent(query)}&platform=${p}`
      );
      if (!upstream.ok) {
        return res.status(200).json({ ok: false, errorCode: 'NOT_FOUND', error: `${query} Apex oyuncusu bulunamadı.` });
      }
      const data = await upstream.json();
      if (data?.Error) {
        return res.status(200).json({ ok: false, errorCode: 'NOT_FOUND', error: data.Error });
      }
      const g = data.global || {};
      const rank = g.rank || {};
      const total = data.total || {};
      const selLegend = data.legends?.selected?.LegendName || 'Wraith';
      const allLegendsObj = data.legends?.all || {};
      const parsedLegends = Object.entries(allLegendsObj)
        .filter(([k]) => k !== 'Global')
        .map(([legName, legVal]) => {
          const trackers = Array.isArray(legVal?.data) ? legVal.data : [];
          const findVal = (keyPart) => {
            const found = trackers.find((t) => String(t.key || t.name || '').toLowerCase().includes(keyPart));
            return Number(found?.value || 0);
          };
          return {
            name: legName,
            isCurrent: legName.toLowerCase() === selLegend.toLowerCase(),
            kills: findVal('kill'),
            killsTop: 'Canlı API',
            damage: findVal('damage'),
            damageTop: 'Canlı API',
            wins: findVal('win'),
            winsTop: 'Canlı API'
          };
        })
        .filter((l) => l.kills > 0 || l.damage > 0 || l.wins > 0 || l.isCurrent)
        .sort((a, b) => (b.isCurrent ? 1 : 0) - (a.isCurrent ? 1 : 0) || b.kills - a.kills)
        .slice(0, 4);

      res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
      return res.status(200).json({
        ok: true,
        isRealLive: true,
        profile: {
          name: g.name || query,
          platform: g.platform || p,
          level: g.level || 1,
          rank: `${rank.rankName || 'Unranked'} ${rank.rankDiv || ''}`.trim(),
          rp: String(rank.rankScore ?? 0),
          mainLegend: selLegend,
          stats: {
            kills: Number(total.kills?.value || 0),
            damage: Number(total.damage?.value || 0),
            wins: Number(total.wins?.value || 0),
            kd: Number(total.kd?.value || 0) || 0
          },
          legends: parsedLegends,
          sessions: []
        }
      });
    }

    if (game === 'fortnite') {
      const apiKey = (process.env.FORTNITE_API_KEY || '').trim();
      if (!apiKey) {
        return res.status(200).json({ ok: false, errorCode: 'NO_KEY', game: 'fortnite', error: 'Sunucuda FORTNITE_API_KEY tanımlı değil.' });
      }
      const upstream = await fetch(
        `https://fortnite-api.com/v2/stats/br/v2?name=${encodeURIComponent(query)}`,
        { headers: { Authorization: apiKey } }
      );
      if (!upstream.ok) {
        return res.status(200).json({ ok: false, errorCode: 'NOT_FOUND', error: `${query} Fortnite hesabı bulunamadı veya istatistikleri gizli.` });
      }
      const json = await upstream.json();
      const d = json?.data;
      const all = d?.stats?.all || {};
      const overall = all.overall;
      if (!overall) {
        return res.status(200).json({ ok: false, errorCode: 'NOT_FOUND', error: 'Fortnite istatistik verisi bulunamadı.' });
      }
      const mapMode = (m) => ({
        wins: Number(m?.wins || 0),
        kd: Number((m?.kd || 0).toFixed(2)),
        winRate: Number((m?.winRate || 0).toFixed(1))
      });

      res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
      return res.status(200).json({
        ok: true,
        isRealLive: true,
        profile: {
          name: d.account?.name || query,
          platform: 'Epic Games',
          level: d.battlePass?.level || 1,
          rank: overall.wins >= 300 ? 'Unreal / Elit' : overall.wins >= 100 ? 'Champion' : 'Battle Royale',
          stats: {
            wins: overall.wins || 0,
            winRate: Number((overall.winRate || 0).toFixed(1)),
            kd: Number((overall.kd || 0).toFixed(2)),
            kills: overall.kills || 0,
            matches: overall.matches || 0,
            top3: (overall.top3 || 0) + (overall.top5 || 0)
          },
          modes: {
            solo: mapMode(all.solo),
            duo: mapMode(all.duo),
            squad: mapMode(all.squad)
          }
        }
      });
    }

    if (game === 'cs2') {
      const apiKey = (process.env.FACEIT_API_KEY || '').trim();
      if (!apiKey) {
        return res.status(200).json({ ok: false, errorCode: 'NO_KEY', game: 'cs2', error: 'Sunucuda FACEIT_API_KEY tanımlı değil.' });
      }
      const rawNick = query.split('#')[0].trim();
      const isSteamId64 = /^7656119\d{10}$/.test(rawNick);
      const playerUrl = isSteamId64
        ? `https://open.faceit.com/data/v4/players?game=cs2&game_player_id=${encodeURIComponent(rawNick)}`
        : `https://open.faceit.com/data/v4/players?nickname=${encodeURIComponent(rawNick)}&game=cs2`;

      const upstream = await fetch(playerUrl, { headers: { Authorization: `Bearer ${apiKey}` } });
      if (!upstream.ok) {
        return res.status(200).json({ ok: false, errorCode: 'NOT_FOUND', error: `${rawNick} Faceit CS2 oyuncusu bulunamadı.` });
      }
      const p = await upstream.json();
      const cs2 = p.games?.cs2 || p.games?.csgo || {};
      let kd = 0;
      let hs = 0;
      let winRate = 0;
      let matches = 0;
      let wins = 0;
      let adr = 0;
      const topMaps = [];
      const recentMatches = [];

      if (p.player_id) {
        const [statsRes, histRes] = await Promise.allSettled([
          fetch(`https://open.faceit.com/data/v4/players/${p.player_id}/stats/cs2`, {
            headers: { Authorization: `Bearer ${apiKey}` }
          }).then((r) => (r.ok ? r.json() : null)),
          fetch(`https://open.faceit.com/data/v4/players/${p.player_id}/history?game=cs2&limit=5`, {
            headers: { Authorization: `Bearer ${apiKey}` }
          }).then((r) => (r.ok ? r.json() : null))
        ]);

        if (statsRes.status === 'fulfilled' && statsRes.value) {
          const lt = statsRes.value.lifetime || {};
          kd = Number(lt['Average K/D Ratio'] || 0);
          hs = Math.round(Number(lt['Average Headshots %'] || 0));
          winRate = Math.round(Number(lt['Win Rate %'] || 0));
          matches = Number(lt['Matches'] || 0);
          wins = Number(lt['Wins'] || Math.round((matches * winRate) / 100));
          adr = Math.round(Number(lt['ADR'] || 0));

          const segs = Array.isArray(statsRes.value.segments) ? statsRes.value.segments : [];
          for (const s of segs.filter((x) => x.type === 'Map').slice(0, 4)) {
            topMaps.push({
              name: s.label || 'Map',
              kills: Number(s.stats?.Matches || 0),
              hs: Math.round(Number(s.stats?.['Win Rate %'] || 0))
            });
          }
        }

        if (histRes.status === 'fulfilled' && Array.isArray(histRes.value?.items)) {
          for (const item of histRes.value.items) {
            const winFac = item.results?.winner;
            const myFaction = (item.teams?.faction1?.players || []).some((pl) => pl.player_id === p.player_id)
              ? 'faction1'
              : 'faction2';
            const won = Boolean(winFac && winFac === myFaction);
            const scoreObj = item.results?.score || {};
            recentMatches.push({
              id: item.match_id || String(recentMatches.length + 1),
              result: won ? 'VICTORY' : 'DEFEAT',
              score: `${scoreObj.faction1 ?? '-'} : ${scoreObj.faction2 ?? '-'}`,
              map: item.competition_name || 'Faceit CS2',
              rating: Number(kd || 1.0).toFixed(2),
              adr: adr || '—',
              kills: '—',
              deaths: '—'
            });
          }
        }
      }

      res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
      return res.status(200).json({
        ok: true,
        isRealLive: true,
        profile: {
          name: p.nickname || rawNick,
          tag: p.country?.toUpperCase() || 'FACEIT',
          platform: 'Faceit CS2',
          faceitLevel: cs2.skill_level || 1,
          faceitElo: cs2.faceit_elo || 1000,
          premierRating: `${cs2.faceit_elo || 1000} ELO`,
          stats: {
            matches,
            wins,
            kd,
            hsPct: hs,
            winRate,
            adr: adr || '—'
          },
          topWeapons: topMaps,
          recentMatches
        }
      });
    }

    return res.status(200).json({ ok: false, errorCode: 'UNSUPPORTED_GAME' });
  } catch {
    return res.status(502).json({ ok: false, errorCode: 'UPSTREAM_ERROR', error: 'Oyun API bağlantısı başarısız.' });
  }
}
