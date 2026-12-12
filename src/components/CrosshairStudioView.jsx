import React, { useState } from 'react';
import {
  Crosshair,
  Copy,
  Check,
  Sliders,
  Sparkles
} from 'lucide-react';

const MAP_BACKGROUNDS = [
  { id: 'ascent', label: 'Ascent', img: 'https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png' },
  { id: 'bind', label: 'Bind', img: 'https://media.valorant-api.com/maps/2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba/splash.png' },
  { id: 'haven', label: 'Haven', img: 'https://media.valorant-api.com/maps/2bee0dc9-4ffe-519b-1cbd-7fbe763a6047/splash.png' },
  { id: 'icebox', label: 'Icebox', img: 'https://media.valorant-api.com/maps/e2ad5c54-4114-a870-9641-8ea21279579a/splash.png' }
];

const COLOR_MAP = [
  { id: 0, label: 'Beyaz', hex: '#ffffff' },
  { id: 1, label: 'Yeşil', hex: '#00ff00' },
  { id: 2, label: 'Sarı-Yeşil', hex: '#d4ff00' },
  { id: 4, label: 'Sarı', hex: '#ffff00' },
  { id: 5, label: 'Cyan', hex: '#00ffff' },
  { id: 6, label: 'Pembe', hex: '#ff00ff' },
  { id: 7, label: 'Kırmızı', hex: '#ff0033' }
];

const PRO_CROSSHAIRS = [
  {
    name: 'cNed',
    team: 'FUT Esports',
    role: 'Duelist / Operator',
    code: '0;P;c;1;u;000000FF;h;0;f;0;0l;3;0v;3;0g;1;0o;2;0a;1;0f;0;1b;0',
    cfg: { colorId: 1, thickness: 2, length: 3, gap: 2, dot: false, outline: false },
    desc: 'Avrupa şampiyonu cNed’in keskin Jett & Operator nişangahı.'
  },
  {
    name: 'Alfajer',
    team: 'Fnatic',
    role: 'Sentinel / Aim Star',
    code: '0;s;1;P;c;5;o;1;d;1;z;3;0b;0;1b;0',
    cfg: { colorId: 5, thickness: 2, length: 0, gap: 0, dot: true, outline: true },
    desc: 'Türk yıldız Alfajer’in ultra temiz cyan nokta nişangahı.'
  },
  {
    name: 'Wo0t',
    team: 'Team Heretics',
    role: 'Duelist / Flex',
    code: '0;P;c;5;h;0;0l;4;0o;1;0a;1;0f;0;1b;0',
    cfg: { colorId: 5, thickness: 2, length: 4, gap: 1, dot: false, outline: false },
    desc: 'Wo0t’un agresif giriş ve hızlı spray transfer nişangahı.'
  },
  {
    name: 'TenZ',
    team: 'Sentinels',
    role: 'Duelist / Flex',
    code: '0;s;1;P;c;5;h;0;m;1;0l;4;0o;2;0a;1;0f;0;1b;0;S;c;4;o;1',
    cfg: { colorId: 5, thickness: 2, length: 4, gap: 2, dot: false, outline: false },
    desc: 'Hızlı flick ve mikro düzeltmeler için en popüler cyan artı.'
  },
  {
    name: 'Aspas',
    team: 'MIBR / World Champ',
    role: 'Duelist',
    code: '0;P;c;5;o;1;d;1;z;3;f;0;0b;0;1b;0',
    cfg: { colorId: 5, thickness: 2, length: 0, gap: 0, dot: true, outline: true },
    desc: 'Maksimum kafa hizası için çerçeveli nokta nişangahı.'
  },
  {
    name: 'Derke',
    team: 'Team Vitality',
    role: 'Entry Duelist',
    code: '0;s;1;P;u;000000FF;o;1;d;1;z;3;f;0;0b;0;1b;0',
    cfg: { colorId: 0, thickness: 2, length: 0, gap: 0, dot: true, outline: true },
    desc: 'Derke’nin parlak zeminlerde bile kaybolmayan beyaz çerçeveli noktası.'
  },
  {
    name: 'Demon1',
    team: 'Champions MVP',
    role: 'Headshot Machine',
    code: '0;P;o;1;d;1;0b;0;1b;0',
    cfg: { colorId: 0, thickness: 2, length: 0, gap: 0, dot: true, outline: true },
    desc: 'Saf tek mermi kafa vuruşu (one-tap) için minimalist nokta.'
  },
  {
    name: 'Boaster',
    team: 'Fnatic',
    role: 'IGL / Controller',
    code: '0;s;1;P;c;1;o;1;d;1;0b;0;1b;0',
    cfg: { colorId: 1, thickness: 2, length: 0, gap: 0, dot: true, outline: true },
    desc: 'Taktiksel kontrol ve sakin sprey için çerçeveli yeşil nokta.'
  }
];

export default function CrosshairStudioView() {
  const [copiedCode, setCopiedCode] = useState(null);
  const [bgMap, setBgMap] = useState(MAP_BACKGROUNDS[0]);
  const [cfg, setCfg] = useState({
    colorId: 5,
    thickness: 2,
    length: 4,
    gap: 2,
    dot: false,
    outline: true
  });

  const activeColor = COLOR_MAP.find((c) => c.id === cfg.colorId)?.hex || '#00ffff';

  // Generate real importable Valorant Crosshair Profile Code
  const generatedCode = `0;P;c;${cfg.colorId};h;${cfg.outline ? 1 : 0};o;${cfg.outline ? 1 : 0};d;${cfg.dot ? 1 : 0};z;3;f;0;0t;${cfg.thickness};0l;${cfg.length};0o;${cfg.gap};0a;1;0f;0;1b;0`;

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const renderCrosshair = (c, scale = 1.6) => {
    const hex = COLOR_MAP.find((x) => x.id === c.colorId)?.hex || '#00ffff';
    const shadow = c.outline ? '0 0 0 1px rgba(0,0,0,0.95)' : 'none';
    const t = Math.max(1, c.thickness * scale);
    const l = Math.max(0, c.length * scale * 1.4);
    const g = Math.max(0, c.gap * scale * 1.4);

    return (
      <div className="relative flex items-center justify-center">
        {c.dot && (
          <div
            style={{
              width: `${Math.max(3, t * 1.5)}px`,
              height: `${Math.max(3, t * 1.5)}px`,
              backgroundColor: hex,
              boxShadow: shadow
            }}
          />
        )}
        {l > 0 && (
          <>
            <div style={{ position: 'absolute', bottom: `${g + t / 2}px`, width: `${t}px`, height: `${l}px`, backgroundColor: hex, boxShadow: shadow }} />
            <div style={{ position: 'absolute', top: `${g + t / 2}px`, width: `${t}px`, height: `${l}px`, backgroundColor: hex, boxShadow: shadow }} />
            <div style={{ position: 'absolute', right: `${g + t / 2}px`, height: `${t}px`, width: `${l}px`, backgroundColor: hex, boxShadow: shadow }} />
            <div style={{ position: 'absolute', left: `${g + t / 2}px`, height: `${t}px`, width: `${l}px`, backgroundColor: hex, boxShadow: shadow }} />
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Live Interactive Crosshair Builder */}
      <div className="rounded-2xl bg-[#0d121c] border border-white/10 p-5 shadow-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-black text-white uppercase tracking-wider font-['Teko'] flex items-center gap-2 leading-none">
              <Crosshair className="w-5 h-5 text-val-red" />
              <span>CANLI PRO CROSSHAIR STÜDYOSU & KOD ÜRETİCİ</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Harita arka planında nişangahını canlı test et, kodu kopyalayıp Valorant Ayarlar → Nişangah → İçe Aktar kısmına yapıştır.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {MAP_BACKGROUNDS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setBgMap(m)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  bgMap.id === m.id ? 'bg-val-red text-white' : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Live Map Preview Box */}
          <div
            className="lg:col-span-6 h-56 rounded-2xl bg-cover bg-center border border-white/15 relative overflow-hidden flex items-center justify-center shadow-inner"
            style={{ backgroundImage: `url(${bgMap.img})` }}
          >
            <div className="absolute inset-0 bg-black/25" />
            <div className="relative z-10">{renderCrosshair(cfg, 1.8)}</div>
            <span className="absolute bottom-2.5 right-3 text-[10px] font-mono bg-black/70 px-2 py-0.5 rounded text-slate-300">
              {bgMap.label} Canlı Önizleme
            </span>
          </div>

          {/* Sliders & Code Output */}
          <div className="lg:col-span-6 space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_MAP.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCfg((p) => ({ ...p, colorId: c.id }))}
                  className={`w-6 h-6 rounded-full border-2 transition cursor-pointer ${
                    cfg.colorId === c.id ? 'border-white scale-110' : 'border-transparent opacity-70'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.label}
                />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Kalınlık</span>
                  <strong className="text-white">{cfg.thickness}</strong>
                </div>
                <input
                  type="range" min="1" max="6" value={cfg.thickness}
                  onChange={(e) => setCfg((p) => ({ ...p, thickness: Number(e.target.value) }))}
                  className="w-full accent-val-red"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Uzunluk</span>
                  <strong className="text-white">{cfg.length}</strong>
                </div>
                <input
                  type="range" min="0" max="10" value={cfg.length}
                  onChange={(e) => setCfg((p) => ({ ...p, length: Number(e.target.value) }))}
                  className="w-full accent-val-red"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Boşluk</span>
                  <strong className="text-white">{cfg.gap}</strong>
                </div>
                <input
                  type="range" min="0" max="8" value={cfg.gap}
                  onChange={(e) => setCfg((p) => ({ ...p, gap: Number(e.target.value) }))}
                  className="w-full accent-val-red"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 font-bold">
                <input
                  type="checkbox"
                  checked={cfg.dot}
                  onChange={(e) => setCfg((p) => ({ ...p, dot: e.target.checked }))}
                  className="accent-val-red"
                />
                <span>Merkez Nokta</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 font-bold">
                <input
                  type="checkbox"
                  checked={cfg.outline}
                  onChange={(e) => setCfg((p) => ({ ...p, outline: e.target.checked }))}
                  className="accent-val-red"
                />
                <span>Siyah Çerçeve (Outline)</span>
              </label>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                readOnly
                value={generatedCode}
                className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-[11px] font-mono text-cyan-300"
              />
              <button
                type="button"
                onClick={() => handleCopy(generatedCode)}
                className="px-4 py-2 rounded-xl bg-val-red hover:bg-red-600 text-white font-black text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                {copiedCode === generatedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode === generatedCode ? 'Kopyalandı!' : 'Kodu Kopyala'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pro Players Preset Grid */}
      <div className="space-y-3">
        <h4 className="text-base font-black text-white uppercase tracking-wider font-['Teko'] text-xl px-1 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-yellow-400" />
          <span>PRO OYUNCU CROSSHAIR ARŞİVİ (TEK TIKLA TEST ET & KOPYALA)</span>
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRO_CROSSHAIRS.map((p) => (
            <div
              key={p.name}
              className="rounded-2xl bg-[#0d121c] border border-white/10 hover:border-val-red/40 p-4 space-y-3 transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-black text-white">{p.name}</div>
                  <div className="text-[10px] text-slate-400">{p.team} • {p.role}</div>
                </div>
                <div
                  onClick={() => setCfg(p.cfg)}
                  title="Yukarıdaki haritada önizle"
                  className="w-12 h-12 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-center cursor-pointer hover:border-cyan-400 transition"
                >
                  {renderCrosshair(p.cfg, 1.1)}
                </div>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed min-h-[34px]">{p.desc}</p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setCfg(p.cfg)}
                  className="px-2.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-[11px] font-bold transition cursor-pointer"
                >
                  Dene
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(p.code)}
                  className="flex-1 py-2 rounded-lg bg-val-red/90 hover:bg-val-red text-white text-[11px] font-black transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  {copiedCode === p.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode === p.code ? 'Kopyalandı' : 'Kodu Kopyala'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
