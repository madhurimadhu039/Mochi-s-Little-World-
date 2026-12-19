import { memo } from 'react';
import { FLOWERS, HOUSES, LANTERNS, RIVER_PATH } from '../data/world';
import type { HouseDef } from '../data/world';
import { SECRET_INFO } from '../data/messages';
import type { SecretId, Weather } from '../types';

interface Props {
  weather: Weather;
  active: SecretId | null;
  onSecret: (id: SecretId, e: React.SyntheticEvent) => void;
  onOpenLocation?: (loc: 'home' | 'fishing' | 'dream' | 'scrapbook') => void;
}

const Puff = ({ cx, cy, r, f = 'url(#cloudG)' }: { cx: number; cy: number; r: number; f?: string }) => (
  <circle cx={cx} cy={cy} r={r} fill={f} />
);

/** A soft cloud bank made of overlapping puffs. */
const CloudBank = ({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="ambient cloud-bob" style={{ animationDelay: `${-delay}s` }}>
      <Puff cx={-60} cy={10} r={34} /><Puff cx={-20} cy={-8} r={46} /><Puff cx={34} cy={0} r={42} />
      <Puff cx={78} cy={14} r={30} /><Puff cx={0} cy={22} r={40} />
    </g>
  </g>
);

const House = ({ h }: { h: HouseDef }) => (
  <g transform={`translate(${h.x} ${h.y}) scale(${h.s})`}>
    {h.chimney && (
      <>
        <rect x="14" y="-92" width="11" height="30" rx="2" fill="#c9715a" />
        <g className="smoke ambient" fill="#fff" opacity=".8">
          <circle cx="19" cy="-98" r="5" /><circle cx="19" cy="-98" r="5" style={{ animationDelay: '-1.4s' }} /><circle cx="19" cy="-98" r="5" style={{ animationDelay: '-2.8s' }} />
        </g>
      </>
    )}
    <rect x="-34" y="-52" width="68" height="52" rx="4" fill={h.wall} stroke="#00000014" />
    <path d="M-44 -50 L0 -94 L44 -50 Z" fill={h.roof} stroke="#00000018" strokeLinejoin="round" />
    <rect x="-28" y="-42" width="14" height="14" rx="3" fill="#fff3c0" className="win" />
    <rect x="14" y="-42" width="14" height="14" rx="3" fill="#fff3c0" className="win" />
    <path d="M-9 0 L-9 -24 Q0 -34 9 -24 L9 0 Z" fill="#a8683c" />
    <circle cx="5" cy="-12" r="1.6" fill="#ffe08a" />
  </g>
);

const Tree = ({ x, y, s = 1, snow }: { x: number; y: number; s?: number; snow: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="sway ambient">
      <rect x="-6" y="-40" width="12" height="42" rx="4" fill="#9a6339" />
      <circle cx="-22" cy="-56" r="26" fill="#58b84a" /><circle cx="22" cy="-56" r="26" fill="#58b84a" />
      <circle cx="0" cy="-74" r="32" fill="#6fcf5c" /><circle cx="-8" cy="-80" r="14" fill="#8fe478" opacity=".7" />
      <circle cx="-12" cy="-52" r="4" fill="#ff6b6b" /><circle cx="14" cy="-66" r="4" fill="#ff6b6b" /><circle cx="2" cy="-44" r="4" fill="#ff6b6b" />
      <g className="snowcap" style={{ opacity: snow ? 1 : 0 }} fill="#fff"><ellipse cx="0" cy="-98" rx="24" ry="9" /><ellipse cx="-30" cy="-76" rx="12" ry="6" /><ellipse cx="30" cy="-76" rx="12" ry="6" /></g>
    </g>
  </g>
);

const Pine = ({ x, y, s = 1, snow }: { x: number; y: number; s?: number; snow: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="sway ambient">
      <rect x="-5" y="-14" width="10" height="16" fill="#8a5a36" />
      <path d="M-34 -10 L0 -58 L34 -10 Z" fill="#3fa05a" /><path d="M-28 -42 L0 -88 L28 -42 Z" fill="#4db868" /><path d="M-20 -72 L0 -112 L20 -72 Z" fill="#62cf7c" />
      <g style={{ opacity: snow ? 1 : 0 }} className="snowcap" fill="#fff"><path d="M-10 -96 L0 -112 L10 -96 Z" /><path d="M-18 -62 L0 -88 L18 -62 Q0 -70 -18 -62Z" /></g>
    </g>
  </g>
);

const Flower = ({ x, y, c, s, d }: { x: number; y: number; c: string; s: number; d: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="sway ambient" style={{ animationDelay: `${-d}s` }}>
      <path d="M0 0 L0 -12" stroke="#3f9b3a" strokeWidth="2.4" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 4.6} cy={-14 + Math.sin((a * Math.PI) / 180) * 4.6} r="3.6" fill={c} />
      ))}
      <circle cx="0" cy="-14" r="2.6" fill="#ffb02e" />
    </g>
  </g>
);

const Star = ({ x, y, s = 1, d = 0 }: { x: number; y: number; s?: number; d?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="twinkle ambient" style={{ animationDelay: `${-d}s` }} d="M0 -12 L3.5 -4 L12 -3 L5.5 3 L7.5 12 L0 7.5 L-7.5 12 L-5.5 3 L-12 -3 L-3.5 -4 Z" fill="#ffe36b" stroke="#ffc42e" strokeWidth="1.5" strokeLinejoin="round" />
  </g>
);

function IslandBase({ weather, active, onSecret, onOpenLocation }: Props) {
  const snow = weather === 'snow';
  const rain = weather === 'rain';
  const secret = (id: SecretId, children: React.ReactNode, cls = '') => (
    <g
      className={`secret ${cls}${active === id ? ' fx' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={SECRET_INFO[id].label}
      data-testid={`secret-${id}`}
      onClick={(e) => onSecret(id, e)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSecret(id, e);
        }
      }}
    >
      {children}
    </g>
  );

  return (
    <svg className="island" viewBox="0 0 1000 800" aria-label="A magical floating island" role="group">
      <defs>
        <linearGradient id="grassG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a6ec77" /><stop offset="1" stopColor="#5cc04c" /></linearGradient>
        <linearGradient id="soilG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b57a4c" /><stop offset="1" stopColor="#6a4030" /></linearGradient>
        <linearGradient id="cloudG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dde6ff" /></linearGradient>
        <linearGradient id="fallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fd9ff" /><stop offset="1" stopColor="#d9f6ff" /></linearGradient>
        <radialGradient id="shadeG" cx="50%" cy="40%" r="60%"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>

      {/* far floating things */}
      <g className="ambient bob-slow">
        <g transform="translate(850 228)">
          <path d="M-62 0 Q0 18 62 0 Q40 44 0 62 Q-40 44 -62 0Z" fill="url(#soilG)" />
          <ellipse cx="0" cy="0" rx="62" ry="16" fill="url(#grassG)" />
          <Tree x={-28} y={6} s={0.5} snow={snow} />
          {secret('windmill', (
            <g transform="translate(26 2)">
              <path d="M-7 0 L-4 -40 L4 -40 L7 0Z" fill="#fff4dd" stroke="#e0c9a3" />
              <g transform="translate(0 -42)"><g className="blades ambient">
                <path d="M0 0 L-4 -30 L4 -30Z M0 0 L30 -4 L30 4Z M0 0 L4 30 L-4 30Z M0 0 L-30 4 L-30 -4Z" fill="#ff7aa2" />
                <circle r="4" fill="#ffd45e" />
              </g></g>
            </g>
          ), 'windmill')}
        </g>
      </g>

      {/* floating cloud home with a ladder */}
      <g className="ambient bob">
        <g transform="translate(150 190) scale(.9)">
          <CloudBank x={0} y={44} s={0.8} />
          <g transform="translate(0 6)">
            <rect x="-30" y="-34" width="60" height="44" rx="3" fill="#e8c28a" /><path d="M-40 -32 L0 -70 L40 -32Z" fill="#c8664f" />
            <rect x="-6" y="-20" width="12" height="30" rx="5" fill="#8a5a36" /><rect x="14" y="-26" width="10" height="10" rx="2" fill="#fff3c0" className="win" />
            {[-26, -14, 0, 14, 24].map((fx, i) => <circle key={fx} cx={fx} cy={-38 + (i % 2) * 4} r="6" fill={['#ff8fb8', '#ffd45e', '#b79bff', '#7fd8ff', '#ff9a6b'][i]} />)}
          </g>
          {secret('cloudhouse', (
            <g>
              <rect x="-70" y="-60" width="140" height="170" fill="rgba(0,0,0,0)" />
              <path d="M16 40 L28 120 M34 40 L46 120" stroke="#b07a46" strokeWidth="4" />
              {[54, 70, 86, 102].map((ly) => <path key={ly} d={`M${16 + (ly - 40) * 0.15} ${ly} L${34 + (ly - 40) * 0.15} ${ly}`} stroke="#b07a46" strokeWidth="4" />)}
            </g>
          ), 'knock')}
        </g>
      </g>

      {/* balloon */}
      <g className="ambient bob-slow" style={{ animationDelay: '-3s' }}>
        {secret('balloon', (
          <g transform="translate(676 132)">
            <path d="M0 -40 C30 -40 38 -6 14 22 L-14 22 C-38 -6 -30 -40 0 -40Z" fill="#ff7a8a" />
            <path d="M0 -40 C10 -30 10 6 0 22 C-10 6 -10 -30 0 -40Z" fill="#ffd45e" />
            <path d="M-14 22 L-8 36 M14 22 L8 36" stroke="#8a5a36" strokeWidth="2" /><rect x="-9" y="34" width="18" height="12" rx="3" fill="#b07a46" />
          </g>
        ), 'balloon')}
      </g>

      <Star x={330} y={120} s={0.9} d={0} /><Star x={560} y={60} s={0.7} d={1} /><Star x={900} y={380} s={0.8} d={2} /><Star x={80} y={420} s={0.7} d={1.5} /><Star x={460} y={250} s={0.5} d={2.5} />

      {/* ---------- main island ---------- */}
      <g className="ambient bob-island">
        {/* waterfall behind rim */}
        <path d="M100 455 C100 560 250 650 500 780 C750 650 900 560 900 455 Z" fill="url(#soilG)" />
        <path d="M150 520 Q200 600 300 650 M300 560 Q380 640 440 720 M850 520 Q800 600 700 650 M700 570 Q640 640 580 730" stroke="#4f2f26" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".35" />
        <path d="M220 470 L240 520 L205 520Z M780 480 L760 540 L800 540Z" fill="#9be5ff" opacity=".9" />
        {/* grass top */}
        <ellipse cx="500" cy="455" rx="400" ry="130" fill="url(#grassG)" stroke="#4aa83f" strokeWidth="4" />
        <ellipse cx="480" cy="430" rx="300" ry="80" fill="url(#shadeG)" />
        <path d="M410 520 Q500 560 590 520" stroke="#e8cf9a" strokeWidth="26" strokeLinecap="round" fill="none" opacity=".75" />
        <path d="M280 470 Q340 500 410 520" stroke="#e8cf9a" strokeWidth="18" strokeLinecap="round" fill="none" opacity=".6" />

        {/* river */}
        <path d={RIVER_PATH} stroke="#4cbcf0" strokeWidth="34" strokeLinecap="round" fill="none" />
        <path d={RIVER_PATH} stroke="#bff1ff" strokeWidth="8" strokeLinecap="round" fill="none" strokeDasharray="18 26" className={`river ambient${rain ? ' fast' : ''}`} />

        {/* bridge */}
        <g transform="translate(556 480) rotate(-62)">
          <path d="M-46 8 Q0 -26 46 8" stroke="#a8683c" strokeWidth="14" fill="none" strokeLinecap="round" />
          <path d="M-46 8 Q0 -26 46 8" stroke="#d29a63" strokeWidth="4" fill="none" strokeDasharray="4 8" />
          <path d="M-46 -4 Q0 -38 46 -4" stroke="#8a5a36" strokeWidth="3" fill="none" />
        </g>

        {/* flowers */}
        <g>{FLOWERS.map((f, i) => <Flower key={i} {...f} />)}</g>

        {/* secret: golden flower, mushroom, duck */}
        {secret('goldflower', (
          <g transform="translate(868 482) scale(1.3)"><circle r="16" fill="#ffe36b" opacity=".35" className="pulse ambient" /><Flower x={0} y={0} c="#ffd21f" s={1.2} d={0} /></g>
        ), 'gold')}
        {secret('mushroom', (
          <g transform="translate(300 516)"><rect x="-5" y="-14" width="10" height="16" rx="4" fill="#fff4dd" /><path d="M-20 -12 Q0 -40 20 -12 Q0 -6 -20 -12Z" fill="#ff5d6c" /><circle cx="-7" cy="-20" r="3" fill="#fff" /><circle cx="6" cy="-24" r="3.4" fill="#fff" /><circle cx="10" cy="-15" r="2.4" fill="#fff" /></g>
        ), 'mushroom')}
        {secret('duck', (
          <g transform="translate(676 510)"><g className="ambient duck-swim"><ellipse cx="0" cy="0" rx="14" ry="9" fill="#ffe25a" /><circle cx="10" cy="-9" r="7" fill="#ffe25a" /><path d="M16 -9 L24 -7 L16 -5Z" fill="#ff9a3c" /><circle cx="12" cy="-10" r="1.5" fill="#222" /><path d="M-8 -2 q6 -6 12 0" stroke="#e8bd2a" fill="none" strokeWidth="2" /></g></g>
        ), 'duck-wrap')}

        {/* rain ripples + puddles */}
        <g className="ripples" style={{ opacity: rain ? 1 : 0 }} fill="none" stroke="#fff" strokeWidth="2">
          {[[330, 500], [470, 540], [610, 556], [250, 450], [720, 470], [540, 420], [420, 470]].map(([x, y], i) => (
            <ellipse key={i} className="ripple" cx={x} cy={y} rx="14" ry="5" style={{ animationDelay: `${-i * 0.45}s` }} />
          ))}
        </g>

        {/* snow blanket */}
        <ellipse className="snowcover" cx="500" cy="452" rx="392" ry="122" fill="#fff" style={{ opacity: snow ? 0.88 : 0 }} />
        <ellipse className="snowcover" cx="500" cy="452" rx="392" ry="122" fill="none" stroke="#dbe8ff" strokeWidth="6" style={{ opacity: snow ? 1 : 0 }} />
        <path className="snowcover" d="M830 526 Q 836 520 846 526" stroke="#7fd9ff" strokeWidth="14" fill="none" style={{ opacity: snow ? 1 : 0 }} />

        {/* buildings and trees */}
        {HOUSES.map((h) => (h.door ? (
          <g key={h.id}>
            <House h={h} />
            {secret('door', (
              <g transform={`translate(${h.x} ${h.y})`}>
                <rect x="-14" y="-32" width="28" height="36" fill="rgba(0,0,0,0)" />
                <g transform="translate(26 -6)"><g className="pal"><circle r="8" fill="#d7e5ff" stroke="#9fb6f0" /><circle cx="-2.5" cy="-1" r="1.3" fill="#1d3f8f" /><circle cx="2.5" cy="-1" r="1.3" fill="#1d3f8f" /><path d="M-2 2.5 q2 2 4 0" stroke="#1d3f8f" fill="none" strokeWidth="1" /></g></g>
              </g>
            ), 'door')}
          </g>
        ) : <House key={h.id} h={h} />))}
        <g className="snowroof" style={{ opacity: snow ? 1 : 0 }} fill="#fff">
          {HOUSES.map((h) => <path key={h.id} d={`M${h.x - 40 * h.s} ${h.y - 52 * h.s} L${h.x} ${h.y - 92 * h.s} L${h.x + 40 * h.s} ${h.y - 52 * h.s} Q${h.x} ${h.y - 62 * h.s} ${h.x - 40 * h.s} ${h.y - 52 * h.s}Z`} />)}
        </g>
        <Tree x={170} y={462} s={1.05} snow={snow} />
        <Tree x={612} y={380} s={0.75} snow={snow} />
        <Pine x={118} y={478} s={0.85} snow={snow} />
        <Pine x={884} y={450} s={0.8} snow={snow} />
        <Pine x={832} y={440} s={0.6} snow={snow} />

        {/* picket-ish fence bits */}
        <g fill="#fff3dd" stroke="#e5cfa8">{[190, 206, 222, 238].map((fx) => <rect key={fx} x={fx} y={500} width="8" height="20" rx="3" />)}</g>
      </g>

      {/* clouds surrounding the island */}
      <CloudBank x={210} y={640} s={1.2} delay={0} />
      <CloudBank x={790} y={650} s={1.25} delay={2} />
      <CloudBank x={500} y={730} s={1.5} delay={4} />
      <CloudBank x={90} y={520} s={0.7} delay={1} />
      <CloudBank x={965} y={610} s={0.55} delay={3} />

      <g className="ambient bob-island">
        {/* waterfall over the cloud bank */}
        <path d="M818 528 L852 528 L846 720 L826 720Z" fill="url(#fallG)" className="fall" opacity=".95" />
        <g className="fall-lines ambient" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="14 22" opacity=".8">
          <path d="M828 530 L828 716" /><path d="M840 530 L838 716" />
        </g>
        <g fill="#fff" opacity=".85" className="mist ambient"><circle cx="836" cy="728" r="18" /><circle cx="814" cy="738" r="14" /><circle cx="860" cy="738" r="14" /></g>

        {/* hanging stars on strings */}
        {LANTERNS.map((l, i) => (
          <g key={i} className="hang ambient" style={{ animationDelay: `${-i * 1.1}s`, transformOrigin: `${l.x}px ${l.y - 60}px` }}>
            <path d={`M${l.x} ${l.y - 66} L${l.x} ${l.y - 14}`} stroke="#fff" strokeWidth="2" opacity=".8" />
            {i === 1 ? secret('star', <Star x={l.x} y={l.y} s={1.7} d={i} />, 'starfx') : <Star x={l.x} y={l.y} s={1.3} d={i} />}
          </g>
        ))}

        {/* Interactive expansion locations on the island (subtle, non-cluttering) */}
        {onOpenLocation && (
          <>
            {/* Dream Portal shimmering near the upper-left sky */}
            <g
              className="secret island-loc"
              transform="translate(92 332)"
              role="button"
              tabIndex={0}
              aria-label="Open Dream Adventure World portal"
              data-testid="island-dream-portal"
              onClick={() => onOpenLocation('dream')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenLocation('dream'); } }}
            >
              <ellipse cx="0" cy="0" rx="22" ry="30" fill="#b79bff" opacity=".4" className="ambient pulse" />
              <ellipse cx="0" cy="0" rx="15" ry="22" fill="#7062d9" stroke="#ffe785" strokeWidth="3" />
              <ellipse cx="0" cy="0" rx="9" ry="15" fill="#9cf6ff" opacity=".85" />
              <text x="0" y="5" textAnchor="middle" fontSize="13">🌌</text>
            </g>

            {/* Tiny Home badge beside pink house */}
            <g
              className="secret island-loc"
              transform="translate(262 316)"
              role="button"
              tabIndex={0}
              aria-label="Open Mochi's Tiny Home"
              data-testid="island-home-sign"
              onClick={() => onOpenLocation('home')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenLocation('home'); } }}
            >
              <circle r="15" fill="#fff6fa" stroke="#ff8cb8" strokeWidth="2.4" />
              <text x="0" y="5" textAnchor="middle" fontSize="14">🏠</text>
            </g>

            {/* Fishing Pond dock badge beside the river */}
            <g
              className="secret island-loc"
              transform="translate(768 532)"
              role="button"
              tabIndex={0}
              aria-label="Open Magical Fishing Pond"
              data-testid="island-fishing-sign"
              onClick={() => onOpenLocation('fishing')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenLocation('fishing'); } }}
            >
              <circle r="15" fill="#effaff" stroke="#5cc4f0" strokeWidth="2.4" />
              <text x="0" y="5" textAnchor="middle" fontSize="14">🎣</text>
            </g>

            {/* Scrapbook charm on lower-right meadow */}
            <g
              className="secret island-loc"
              transform="translate(658 552)"
              role="button"
              tabIndex={0}
              aria-label="Open Mochi's Memory Scrapbook"
              data-testid="island-scrapbook-sign"
              onClick={() => onOpenLocation('scrapbook')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenLocation('scrapbook'); } }}
            >
              <circle r="14" fill="#fffaf0" stroke="#c89eff" strokeWidth="2.2" />
              <text x="0" y="5" textAnchor="middle" fontSize="13">📔</text>
            </g>
          </>
        )}
      </g>
    </svg>
  );
}

export const Island = memo(IslandBase);
