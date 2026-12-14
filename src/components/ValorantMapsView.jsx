import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  PenTool,
  ArrowUpRight,
  Circle,
  Zap,
  Flame,
  Undo2,
  Trash2,
  Download,
  RotateCw,
  Eye,
  EyeOff,
  Crosshair
} from 'lucide-react';

const ALL_MAPS = [
  {
    id: 'ascent',
    name: 'ASCENT',
    icon: 'https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png',
    desc: 'İtalya üzerinde havada asılı duran tarihi meydan. Mid Courtyard kontrolü ve kapanabilen zırhlı kapılarla tam bir taktik savaş alanı.',
    sites: 'A & B Spike Alanı',
    hazard: 'Kapanabilir Zırhlı Kapılar (A Link & B Market)',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 12, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 88, type: 'atk' },
      { label: 'A Site', x: 75, y: 31, type: 'site' },
      { label: 'B Site', x: 25, y: 33, type: 'site' },
      { label: 'Mid', x: 50, y: 52 },
      { label: 'Tree', x: 64, y: 38 },
      { label: 'Market', x: 37, y: 42 },
      { label: 'A Main', x: 78, y: 58 },
      { label: 'B Main', x: 22, y: 58 }
    ]
  },
  {
    id: 'abyss',
    name: 'ABYSS',
    tag: 'YENİ',
    icon: 'https://media.valorant-api.com/maps/224b0a95-48b9-f703-1bd8-67aca101a61f/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/224b0a95-48b9-f703-1bd8-67aca101a61f/splash.png',
    desc: 'Dipsiz uçurumun derinliklerine gömülmüş gizli üs. Düşme tehlikesi olan açık kenarlar ve riskli flank yolları içerir.',
    sites: 'A & B Spike Alanı',
    hazard: 'Dipsiz Uçurum (Anında Ölüm)',
    callouts: [
      { label: 'DEF Spawn', x: 55, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 52, y: 86, type: 'atk' },
      { label: 'A Site', x: 78, y: 42, type: 'site' },
      { label: 'B Site', x: 26, y: 38, type: 'site' },
      { label: 'Mid', x: 52, y: 50 },
      { label: 'A Bridge', x: 84, y: 55 },
      { label: 'B Danger', x: 18, y: 48 }
    ]
  },
  {
    id: 'bind',
    name: 'BIND',
    icon: 'https://media.valorant-api.com/maps/2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba/splash.png',
    desc: 'Orta alanı olmayan, iki tarafı tek yönlü ışınlayıcılarla (Teleporter) birbirine bağlayan Fas çöl haritası.',
    sites: 'A & B Spike Alanı',
    hazard: 'Tek Yönlü Işınlayıcılar (TP)',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 74, y: 36, type: 'site' },
      { label: 'B Site', x: 27, y: 34, type: 'site' },
      { label: 'Hookah', x: 34, y: 56 },
      { label: 'Showers', x: 84, y: 48 },
      { label: 'Lamps', x: 64, y: 30 },
      { label: 'B Long', x: 18, y: 58 }
    ]
  },
  {
    id: 'haven',
    name: 'HAVEN',
    icon: 'https://media.valorant-api.com/maps/2bee0dc9-4ffe-519b-1cbd-7fbe763a6047/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/2bee0dc9-4ffe-519b-1cbd-7fbe763a6047/splash.png',
    desc: 'Üç farklı Spike kurulum alanına (A, B, C) sahip klasik harita. Hızlı rotasyon ve bilgi toplama hayati önem taşır.',
    sites: 'A, B & C Spike Alanı',
    hazard: '3 Spike Bölgesi',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 12, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 88, type: 'atk' },
      { label: 'A Site', x: 78, y: 32, type: 'site' },
      { label: 'B Site', x: 50, y: 38, type: 'site' },
      { label: 'C Site', x: 22, y: 32, type: 'site' },
      { label: 'Garage', x: 35, y: 52 },
      { label: 'A Long', x: 84, y: 62 },
      { label: 'C Long', x: 16, y: 62 }
    ]
  },
  {
    id: 'lotus',
    name: 'LOTUS',
    icon: 'https://media.valorant-api.com/maps/2fe4ed3a-450a-948a-6d6b-e89a78e680a9/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/2fe4ed3a-450a-948a-6d6b-e89a78e680a9/splash.png',
    desc: 'Hindistan antik tapınaklarında 3 Spike alanı, döner taş kapılar ve kırılabilir duvar geçişleriyle dinamik yapı.',
    sites: 'A, B & C Spike Alanı',
    hazard: 'Dönen Taş Kapılar',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 78, y: 34, type: 'site' },
      { label: 'B Site', x: 50, y: 42, type: 'site' },
      { label: 'C Site', x: 22, y: 34, type: 'site' }
    ]
  },
  {
    id: 'sunset',
    name: 'SUNSET',
    icon: 'https://media.valorant-api.com/maps/92584fbe-486a-b1b2-9faa-39b0f486b498/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/92584fbe-486a-b1b2-9faa-39b0f486b498/splash.png',
    desc: 'Los Angeles sokaklarında klasik 2 site ve kritik Mid Market kontrolüne dayalı harita.',
    sites: 'A & B Spike Alanı',
    hazard: 'Kırılabilir Market Kapısı',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 76, y: 35, type: 'site' },
      { label: 'B Site', x: 24, y: 35, type: 'site' },
      { label: 'Mid', x: 50, y: 50 }
    ]
  },
  {
    id: 'split',
    name: 'SPLIT',
    icon: 'https://media.valorant-api.com/maps/d960549e-485c-e861-8d71-aa9d1aed12a2/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/d960549e-485c-e861-8d71-aa9d1aed12a2/splash.png',
    desc: 'Yüksek binalar, halatlar (Zipline) ve Mid Vent kontrolüyle dikey çatışmaların öne çıktığı Tokyo haritası.',
    sites: 'A & B Spike Alanı',
    hazard: 'Dikey Halatlar (Ropes)',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 76, y: 34, type: 'site' },
      { label: 'B Site', x: 24, y: 34, type: 'site' },
      { label: 'Mid Vent', x: 52, y: 48 }
    ]
  },
  {
    id: 'icebox',
    name: 'ICEBOX',
    icon: 'https://media.valorant-api.com/maps/e2ad5c54-4114-a870-9641-8ea21279579a/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/e2ad5c54-4114-a870-9641-8ea21279579a/splash.png',
    desc: 'Kuzey kutbu konteyner limanı. Dikey kutular ve yatay zipline ile keskin nişancı çatışmaları.',
    sites: 'A & B Spike Alanı',
    hazard: 'Yatay Zipline & Konteynerler',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 75, y: 34, type: 'site' },
      { label: 'B Site', x: 25, y: 36, type: 'site' }
    ]
  },
  {
    id: 'breeze',
    name: 'BREEZE',
    icon: 'https://media.valorant-api.com/maps/2fb9a4fd-47b8-4e7d-a969-74b4046ebd53/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/2fb9a4fd-47b8-4e7d-a969-74b4046ebd53/splash.png',
    desc: 'Geniş açık alanları ve uzun menzilli nişancı düellolarıyla bilinen ada haritası.',
    sites: 'A & B Spike Alanı',
    hazard: 'Geniş Açılar & Baca (Chute)',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 75, y: 35, type: 'site' },
      { label: 'B Site', x: 25, y: 35, type: 'site' }
    ]
  },
  {
    id: 'pearl',
    name: 'PEARL',
    icon: 'https://media.valorant-api.com/maps/fd267378-4d1d-484f-ff52-77821ed10dc2/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/fd267378-4d1d-484f-ff52-77821ed10dc2/splash.png',
    desc: 'Denizaltı kubbesinde geçen, klasik 3 koridorlu Lizbon haritası.',
    sites: 'A & B Spike Alanı',
    hazard: 'Uzun B Ramp Hattı',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 75, y: 35, type: 'site' },
      { label: 'B Site', x: 25, y: 35, type: 'site' }
    ]
  },
  {
    id: 'fracture',
    name: 'FRACTURE',
    icon: 'https://media.valorant-api.com/maps/b529448b-4d60-346e-e89e-00a4c527a405/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/b529448b-4d60-346e-e89e-00a4c527a405/splash.png',
    desc: 'H şeklinde ikiye bölünmüş tesis; saldıranlar savunmanın iki ucundan da kuşatma yapabilir.',
    sites: 'A & B Spike Alanı',
    hazard: 'Çift Yönlü Saldırı & Alt Zipline',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 50, type: 'def' },
      { label: 'ATK North', x: 50, y: 14, type: 'atk' },
      { label: 'ATK South', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 78, y: 48, type: 'site' },
      { label: 'B Site', x: 22, y: 48, type: 'site' }
    ]
  }
];

const COLORS = ['#ff4655', '#38bdf8', '#facc15', '#10b981', '#a855f7', '#ffffff'];

export default function ValorantMapsView() {
  const [selectedMapId, setSelectedMapId] = useState('ascent');
  const [tool, setTool] = useState('pen'); // pen | arrow | smoke | flash | spike
  const [color, setColor] = useState('#ff4655');
  const [showCallouts, setShowCallouts] = useState(true);
  const [rotated, setRotated] = useState(false);

  // Drawing items stored per mapId so switching maps remembers your strat!
  const [drawingsByMap, setDrawingsByMap] = useState({});
  const [activeStroke, setActiveStroke] = useState(null);
  const boardRef = useRef(null);

  const currentMap = ALL_MAPS.find((m) => m.id === selectedMapId) || ALL_MAPS[0];
  const items = drawingsByMap[selectedMapId] || [];

  const setMapItems = (updater) => {
    setDrawingsByMap((prev) => {
      const curr = prev[selectedMapId] || [];
      const next = typeof updater === 'function' ? updater(curr) : updater;
      return { ...prev, [selectedMapId]: next };
    });
  };

  const getCoords = (e) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return { x: 50, y: 50 };
    let x = ((e.clientX - rect.left) / rect.width) * 100;
    let y = ((e.clientY - rect.top) / rect.height) * 100;
    if (rotated) {
      x = 100 - x;
      y = 100 - y;
    }
    return { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
  };

  const handlePointerDown = (e) => {
    const pt = getCoords(e);
    if (tool === 'smoke' || tool === 'flash' || tool === 'spike') {
      setMapItems((curr) => [...curr, { type: tool, x: pt.x, y: pt.y, color }]);
      return;
    }
    if (tool === 'pen') {
      setActiveStroke({ type: 'pen', color, points: [pt] });
    } else if (tool === 'arrow') {
      setActiveStroke({ type: 'arrow', color, start: pt, end: pt });
    }
  };

  const handlePointerMove = (e) => {
    if (!activeStroke) return;
    const pt = getCoords(e);
    if (activeStroke.type === 'pen') {
      setActiveStroke((prev) => ({ ...prev, points: [...prev.points, pt] }));
    } else if (activeStroke.type === 'arrow') {
      setActiveStroke((prev) => ({ ...prev, end: pt }));
    }
  };

  const handlePointerUp = () => {
    if (!activeStroke) return;
    setMapItems((curr) => [...curr, activeStroke]);
    setActiveStroke(null);
  };

  const handleUndo = () => setMapItems((curr) => curr.slice(0, -1));
  const handleClear = () => setMapItems([]);

  const handleExportPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, 900, 900);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.save();
      if (rotated) {
        ctx.translate(900, 900);
        ctx.rotate(Math.PI);
      }
      ctx.drawImage(img, 0, 0, 900, 900);

      for (const item of items) {
        if (item.type === 'pen' && item.points?.length > 1) {
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          item.points.forEach((p, idx) => {
            const px = (p.x / 100) * 900;
            const py = (p.y / 100) * 900;
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        } else if (item.type === 'arrow') {
          const x1 = (item.start.x / 100) * 900;
          const y1 = (item.start.y / 100) * 900;
          const x2 = (item.end.x / 100) * 900;
          const y2 = (item.end.y / 100) * 900;
          ctx.strokeStyle = item.color;
          ctx.fillStyle = item.color;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          const angle = Math.atan2(y2 - y1, x2 - x1);
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - 16 * Math.cos(angle - Math.PI / 6), y2 - 16 * Math.sin(angle - Math.PI / 6));
          ctx.lineTo(x2 - 16 * Math.cos(angle + Math.PI / 6), y2 - 16 * Math.sin(angle + Math.PI / 6));
          ctx.closePath();
          ctx.fill();
        } else if (item.type === 'smoke') {
          const cx = (item.x / 100) * 900;
          const cy = (item.y / 100) * 900;
          ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (item.type === 'flash' || item.type === 'spike') {
          const cx = (item.x / 100) * 900;
          const cy = (item.y / 100) * 900;
          ctx.fillStyle = item.type === 'flash' ? '#facc15' : '#ff4655';
          ctx.beginPath();
          ctx.arc(cx, cy, 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      ctx.fillStyle = '#ff4655';
      ctx.font = 'bold 26px Segoe UI';
      ctx.fillText(`WINGMAN.GG • ${currentMap.name} 2D TAKTİK PLANI`, 24, 42);

      const link = document.createElement('a');
      link.download = `WINGMAN-${currentMap.name}-Taktik.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = currentMap.icon;
  };

  const renderSvgItem = (item, idx) => {
    if (item.type === 'pen' && item.points?.length > 1) {
      const d = item.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
      return <path key={idx} d={d} fill="none" stroke={item.color} strokeWidth="0.6" strokeLinecap="round" strokeLinejoin="round" />;
    }
    if (item.type === 'arrow') {
      const dx = item.end.x - item.start.x;
      const dy = item.end.y - item.start.y;
      const angle = Math.atan2(dy, dx);
      const headLen = 2.2;
      const h1x = item.end.x - headLen * Math.cos(angle - Math.PI / 6);
      const h1y = item.end.y - headLen * Math.sin(angle - Math.PI / 6);
      const h2x = item.end.x - headLen * Math.cos(angle + Math.PI / 6);
      const h2y = item.end.y - headLen * Math.sin(angle + Math.PI / 6);
      return (
        <g key={idx}>
          <line x1={item.start.x} y1={item.start.y} x2={item.end.x} y2={item.end.y} stroke={item.color} strokeWidth="0.65" strokeLinecap="round" />
          <polygon points={`${item.end.x},${item.end.y} ${h1x},${h1y} ${h2x},${h2y}`} fill={item.color} />
        </g>
      );
    }
    if (item.type === 'smoke') {
      return (
        <g key={idx}>
          <circle cx={item.x} cy={item.y} r="4.2" fill="rgba(148,163,184,0.38)" stroke={item.color} strokeWidth="0.45" strokeDasharray="1 0.6" />
          <text x={item.x} y={item.y + 0.9} textAnchor="middle" fill="#ffffff" fontSize="2.2" fontWeight="bold">S</text>
        </g>
      );
    }
    if (item.type === 'flash') {
      return (
        <g key={idx}>
          <circle cx={item.x} cy={item.y} r="2.1" fill="#facc15" stroke="#000" strokeWidth="0.3" />
          <text x={item.x} y={item.y + 0.8} textAnchor="middle" fill="#000" fontSize="2" fontWeight="bold">⚡</text>
        </g>
      );
    }
    if (item.type === 'spike') {
      return (
        <g key={idx}>
          <circle cx={item.x} cy={item.y} r="2.4" fill="#ff4655" stroke="#fff" strokeWidth="0.35" />
          <text x={item.x} y={item.y + 0.8} textAnchor="middle" fill="#fff" fontSize="1.9" fontWeight="bold">B</text>
        </g>
      );
    }
    return null;
  };

  return (
    <div className="space-y-5 select-none font-sans max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black text-white">2D Taktik Harita Tahtası</h2>
            <span className="text-[10px] px-2 py-0.5 rounded bg-val-red/20 text-val-red border border-val-red/30 font-bold">
              GERÇEK VALORANT MİNİMAP + ÇİZİM
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Resmi 2D harita üzerinde strateji oku çiz, Smoke / Flash / Spike yerleştir, PNG olarak indirip takımına at!
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportPng}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-val-red hover:bg-red-600 text-white text-xs font-black transition shadow-[0_0_15px_rgba(255,70,85,0.4)] cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Planı PNG İndir</span>
        </button>
      </div>

      {/* Horizontal Map Picker */}
      <div className="p-3 rounded-2xl bg-[#0a0e17] border border-white/10">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {ALL_MAPS.map((m) => {
            const isSelected = m.id === selectedMapId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMapId(m.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl border text-xs font-black uppercase tracking-wider transition relative cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-val-red to-rose-700 text-white border-val-red shadow-[0_0_15px_rgba(255,70,85,0.4)]'
                    : 'bg-black/50 text-slate-400 hover:text-white border-white/5 hover:border-white/20'
                }`}
              >
                <span>{m.name}</span>
                {m.tag && (
                  <span className="absolute -top-1.5 -right-1 text-[8px] bg-red-600 text-white px-1.5 rounded-full font-bold">
                    {m.tag}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Map Info + Drawing Toolbar */}
        <div className="lg:col-span-4 space-y-4">
          {/* Interactive Tools Card */}
          <div className="p-4 rounded-2xl bg-[#0d121c] border border-white/10 space-y-4">
            <div className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-val-red" />
              <span>Taktik Çizim Araçları</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs font-bold">
              {[
                { id: 'pen', label: 'Kalem', icon: PenTool },
                { id: 'arrow', label: 'Rota Oku', icon: ArrowUpRight },
                { id: 'smoke', label: 'Smoke', icon: Circle },
                { id: 'flash', label: 'Flash', icon: Zap },
                { id: 'spike', label: 'Spike', icon: Flame }
              ].map((t) => {
                const Icon = t.icon;
                const active = tool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTool(t.id)}
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border transition cursor-pointer ${
                      active
                        ? 'bg-val-red/20 border-val-red text-white shadow-[0_0_12px_rgba(255,70,85,0.3)]'
                        : 'bg-black/40 border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[11px]">{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Colors */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">Çizim Rengi</span>
              <div className="flex items-center gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                      color === c ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setShowCallouts(!showCallouts)}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 transition cursor-pointer"
              >
                {showCallouts ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showCallouts ? 'İsim Gizle' : 'İsim Göster'}</span>
              </button>
              <button
                type="button"
                onClick={() => setRotated(!rotated)}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 transition cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{rotated ? 'Savunma Açısı' : '180° Çevir'}</span>
              </button>
              <button
                type="button"
                onClick={handleUndo}
                disabled={items.length === 0}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 transition cursor-pointer disabled:opacity-40"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Geri Al</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={items.length === 0}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-val-red/15 hover:bg-val-red text-val-red hover:text-white transition cursor-pointer disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Temizle</span>
              </button>
            </div>
          </div>

          {/* Map Bio Card */}
          <div className="rounded-2xl bg-[#0d121c] border border-white/10 overflow-hidden">
            <div
              className="h-28 bg-cover bg-center relative"
              style={{ backgroundImage: `url(${currentMap.splash})` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d121c] via-[#0d121c]/40 to-transparent" />
              <div className="absolute bottom-2 left-4">
                <h3 className="text-3xl font-black text-white font-['Teko'] tracking-wider leading-none">
                  {currentMap.name}
                </h3>
              </div>
            </div>
            <div className="p-4 space-y-3 text-xs">
              <p className="text-slate-300 leading-relaxed">{currentMap.desc}</p>
              <div className="space-y-1.5 pt-2 border-t border-white/5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Spike Alanı:</span>
                  <span className="font-bold text-amber-400">{currentMap.sites}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Harita Özelliği:</span>
                  <span className="font-bold text-val-red">{currentMap.hazard}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Official 2D Top-Down Valorant Minimap + Interactive SVG Canvas */}
        <div className="lg:col-span-8">
          <div className="rounded-3xl p-4 sm:p-5 bg-[#090d15] border border-white/10 shadow-2xl space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-val-red" />
                <span className="font-mono font-bold text-white uppercase tracking-wider">
                  {currentMap.name} // RESMİ 2D KUŞBAKIŞI TAKTİK PLANI
                </span>
              </div>
              <span className="text-[11px] text-emerald-400 font-bold">
                Harita üzerine tıkla / sürükle çiz
              </span>
            </div>

            <div
              ref={boardRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative w-full max-w-[640px] aspect-square mx-auto rounded-2xl bg-[#050810] border border-cyan-500/20 overflow-hidden cursor-crosshair touch-none shadow-inner"
            >
              {/* Subtle Radar Grid */}
              <div
                className="absolute inset-0 opacity-15 pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(#38bdf8 1px, transparent 1px)',
                  backgroundSize: '24px 24px'
                }}
              />

              {/* Rotatable Official Map + Drawings Layer */}
              <div
                className="absolute inset-0 transition-transform duration-300"
                style={{ transform: rotated ? 'rotate(180deg)' : 'none' }}
              >
                <img
                  src={currentMap.icon}
                  alt={currentMap.name}
                  draggable={false}
                  className="w-full h-full object-contain select-none pointer-events-none opacity-95"
                />

                {/* SVG Tactical Drawing Layer */}
                <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none">
                  {items.map((item, idx) => renderSvgItem(item, idx))}
                  {activeStroke && renderSvgItem(activeStroke, 'active')}
                </svg>

                {/* Callout Badges */}
                {showCallouts &&
                  currentMap.callouts.map((c, i) => {
                    let badgeClass = 'bg-black/75 text-slate-200 border-white/20';
                    if (c.type === 'def') badgeClass = 'bg-emerald-950/90 text-emerald-300 border-emerald-500 font-black';
                    else if (c.type === 'atk') badgeClass = 'bg-rose-950/90 text-rose-300 border-rose-500 font-black';
                    else if (c.type === 'site') badgeClass = 'bg-amber-950/90 text-amber-300 border-amber-400 font-black';

                    return (
                      <div
                        key={i}
                        style={{
                          left: `${c.x}%`,
                          top: `${c.y}%`,
                          transform: rotated ? 'translate(-50%, -50%) rotate(180deg)' : 'translate(-50%, -50%)'
                        }}
                        className={`absolute px-2 py-0.5 rounded border text-[10px] font-bold pointer-events-none whitespace-nowrap shadow ${badgeClass}`}
                      >
                        {c.label}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
