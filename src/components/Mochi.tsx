import { memo, useEffect, useRef } from 'react';
import { DEFAULT_OUTFIT } from '../data/wardrobe';
import type { Action, Mood, Outfit } from '../types';
import { BackAccessories, FrontAccessories, HatGraphic } from './MochiAccessories';

interface Props {
  mood: Mood;
  action: Action;
  hat: boolean;
  shiver: boolean;
  outfit?: Outfit;
  onBody: () => void;
  onNose: () => void;
  onCheek: () => void;
  onHat: () => void;
  onTickle: () => void;
}

type Eyes = 'open' | 'wide' | 'squint' | 'joy' | 'sleep';
type Mouth = 'smile' | 'big' | 'o' | 'frown' | 'small' | 'yawn';

const EYES: Record<Mood, Eyes> = {
  idle: 'open', surprised: 'wide', hatshock: 'wide', angry: 'squint',
  laugh: 'joy', happy: 'joy', sleep: 'sleep', yawn: 'sleep',
};
const MOUTH: Record<Mood, Mouth> = {
  idle: 'smile', surprised: 'o', hatshock: 'o', angry: 'frown',
  laugh: 'big', happy: 'smile', sleep: 'small', yawn: 'yawn',
};

const PUFFS: [number, number, number][] = [
  [150, 80, 46], [98, 100, 46], [202, 100, 46], [62, 152, 42], [238, 152, 42],
  [78, 216, 44], [222, 216, 44], [150, 242, 44],
];

const Eye = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 152)`}>
    <g className="m-eye">
      <ellipse rx="21" ry="25" fill="#fff" stroke="#c9d6f7" strokeWidth="1.5" />
      <g className="m-iris">
        <circle r="16" fill="url(#iris)" />
        <circle className="m-pupil" r="9" fill="#0b1a45" />
        <circle cx="-6" cy="-7" r="5" fill="#fff" />
        <circle cx="6" cy="7" r="2.4" fill="#fff" opacity=".85" />
      </g>
    </g>
  </g>
);

function MochiBase({ mood, action, hat, shiver, outfit = DEFAULT_OUTFIT, onBody, onNose, onCheek, onHat, onTickle }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; dist: number; fired: boolean } | null>(null);
  const activeHat = outfit.hat !== 'none' ? outfit.hat : hat ? 'party' : 'none';
  const showHat = activeHat !== 'none';

  // Natural blinking at random intervals.
  useEffect(() => {
    let t: number;
    const blink = () => {
      svgRef.current?.classList.add('blink');
      window.setTimeout(() => svgRef.current?.classList.remove('blink'), 140);
      t = window.setTimeout(blink, 1800 + Math.random() * 3600);
    };
    t = window.setTimeout(blink, 1500);
    return () => window.clearTimeout(t);
  }, []);

  // Eyes follow the pointer (written straight to CSS variables: no React re-renders).
  useEffect(() => {
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const svg = svgRef.current;
        if (!svg) return;
        const r = svg.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.5);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 220);
        svg.style.setProperty('--lx', `${(dx / d) * 5 * k}px`);
        svg.style.setProperty('--ly', `${(dy / d) * 5 * k}px`);
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, []);

  const down = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, dist: 0, fired: false };
  };
  const moveDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.fired) return;
    d.dist += Math.hypot(e.clientX - d.x, e.clientY - d.y);
    d.x = e.clientX;
    d.y = e.clientY;
    if (d.dist > 260) {
      d.fired = true;
      onTickle();
    }
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.fired && d.dist < 12) onBody();
  };
  const keyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onBody();
    }
  };
  const stop = (e: React.PointerEvent) => e.stopPropagation();

  return (
    <div
      className={`mochi act-${action}${shiver ? ' shiver' : ''}`}
      data-testid="mochi"
      data-mood={mood}
      data-action={action}
    >
      <div className="mochi-float ambient">
        <div className="mochi-action">
          <div className="mochi-breathe ambient">
            <svg
              ref={svgRef}
              viewBox="0 -20 300 320"
              className="mochi-svg"
              data-eyes={EYES[mood]}
              data-mouth={MOUTH[mood]}
              role="group"
              aria-label="Mochi, a fluffy blue cloud"
            >
              <defs>
                <radialGradient id="puff" cx="38%" cy="30%" r="80%">
                  <stop offset="0" stopColor="#e3efff" />
                  <stop offset=".55" stopColor="#b3d0fa" />
                  <stop offset="1" stopColor="#9fa9f0" />
                </radialGradient>
                <radialGradient id="core" cx="40%" cy="28%" r="85%">
                  <stop offset="0" stopColor="#dcebff" />
                  <stop offset=".6" stopColor="#b0cdfa" />
                  <stop offset="1" stopColor="#a7aff2" />
                </radialGradient>
                <radialGradient id="iris" cx="40%" cy="35%" r="75%">
                  <stop offset="0" stopColor="#5aa4ff" />
                  <stop offset="1" stopColor="#1f58c9" />
                </radialGradient>
                <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3" />
                </filter>
              </defs>

              {/* wings and back cape (follow every Mochi animation) */}
              <BackAccessories outfit={outfit} />

              {/* lavender under-shadow */}
              <g fill="#b9a9ee" opacity=".35" transform="translate(0 9)" aria-hidden="true">
                {PUFFS.map(([x, y, r]) => <circle key={`s${x}${y}`} cx={x} cy={y} r={r} />)}
                <circle cx="150" cy="168" r="88" />
              </g>

              <g
                className="m-body"
                onPointerDown={down}
                onPointerMove={moveDrag}
                onPointerUp={up}
                onPointerCancel={() => (drag.current = null)}
                onKeyDown={keyDown}
                tabIndex={0}
                role="button"
                aria-label="Mochi. Press to make Mochi jump. Drag across Mochi to tickle."
              >
                {PUFFS.map(([x, y, r]) => <circle key={`p${x}${y}`} cx={x} cy={y} r={r} fill="url(#puff)" />)}
                <circle cx="150" cy="168" r="90" fill="url(#core)" />
                <ellipse cx="108" cy="92" rx="24" ry="12" fill="#fff" opacity=".55" filter="url(#soft)" aria-hidden="true" />
                <ellipse cx="205" cy="92" rx="14" ry="7" fill="#fff" opacity=".4" filter="url(#soft)" aria-hidden="true" />

                {/* cheeks */}
                <g className="m-cheeks" aria-hidden="true">
                  <ellipse className="m-cheek" cx="84" cy="184" rx="15" ry="10" />
                  <ellipse className="m-cheek" cx="216" cy="184" rx="15" ry="10" />
                </g>

                {/* eyes */}
                <g className="eyes-open" aria-hidden="true">
                  <Eye x={112} />
                  <Eye x={188} />
                </g>
                <g className="eyes-joy" fill="none" stroke="#1d3f8f" strokeWidth="6" strokeLinecap="round" aria-hidden="true">
                  <path d="M92 158 Q112 132 132 158" />
                  <path d="M168 158 Q188 132 208 158" />
                </g>
                <g className="eyes-sleep" fill="none" stroke="#1d3f8f" strokeWidth="5" strokeLinecap="round" aria-hidden="true">
                  <path d="M93 150 Q112 168 131 150" />
                  <path d="M169 150 Q188 168 207 150" />
                </g>

                {/* brows */}
                <g className="brows-angry" stroke="#243a85" strokeWidth="7" strokeLinecap="round" aria-hidden="true">
                  <path d="M90 118 L130 136" />
                  <path d="M210 118 L170 136" />
                </g>
                <g className="brows-up" fill="none" stroke="#243a85" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
                  <path d="M94 116 Q112 102 130 114" />
                  <path d="M170 114 Q188 102 206 116" />
                </g>

                {/* nose */}
                <ellipse cx="150" cy="176" rx="5.5" ry="3.8" fill="#f08cb0" aria-hidden="true" />

                {/* mouths */}
                <g aria-hidden="true">
                  <g className="mouth-smile">
                    <path d="M135 186 Q150 208 165 186 Z" fill="#7a2b55" stroke="#7a2b55" strokeWidth="3" strokeLinejoin="round" />
                    <path d="M141 190 L159 190 L157 195 L143 195 Z" fill="#fff" />
                    <ellipse cx="150" cy="199" rx="7" ry="3.5" fill="#ff8fb0" />
                  </g>
                  <g className="mouth-big">
                    <path d="M120 184 Q150 238 180 184 Z" fill="#7a2b55" stroke="#7a2b55" strokeWidth="3" strokeLinejoin="round" />
                    <path d="M128 187 L172 187 L168 196 L132 196 Z" fill="#fff" />
                    <ellipse cx="150" cy="212" rx="15" ry="9" fill="#ff8fb0" />
                  </g>
                  <ellipse className="mouth-o" cx="150" cy="196" rx="8" ry="10" fill="#7a2b55" />
                  <path className="mouth-frown" d="M133 200 Q150 184 167 200" fill="none" stroke="#7a2b55" strokeWidth="5" strokeLinecap="round" />
                  <path className="mouth-small" d="M141 189 Q150 196 159 189" fill="none" stroke="#7a2b55" strokeWidth="4" strokeLinecap="round" />
                  <g className="mouth-yawn">
                    <ellipse cx="150" cy="200" rx="13" ry="17" fill="#7a2b55" />
                    <ellipse cx="150" cy="210" rx="8" ry="5" fill="#ff8fb0" />
                  </g>
                </g>

                {/* little extras */}
                <g className="m-anger" aria-hidden="true" stroke="#ff4a5c" strokeWidth="5" strokeLinecap="round" fill="none">
                  <path d="M214 84 q4 6 10 4 M226 98 q-6 0 -8 6 M212 100 q6 2 8 8 M226 84 q-4 -4 -2 -10" />
                </g>
                <path className="m-sweat" aria-hidden="true" d="M226 112 q10 14 0 22 q-10 -8 0 -22z" fill="#8fd3ff" stroke="#5ab4f0" strokeWidth="2" />
                <g className="m-sparkles" aria-hidden="true" fill="#fff6a8" stroke="#ffd44d" strokeWidth="1.5">
                  <path className="sp s1" d="M40 90 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" />
                  <path className="sp s2" d="M262 70 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" />
                  <path className="sp s3" d="M268 200 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" />
                </g>

                {/* invisible hit areas for fun spots */}
                <circle cx="150" cy="176" r="15" fill="rgba(0,0,0,0)" pointerEvents="all" className="hit hit-nose" data-testid="mochi-nose" onPointerDown={stop} onClick={onNose} />
                <circle cx="84" cy="184" r="20" fill="rgba(0,0,0,0)" pointerEvents="all" className="hit" data-testid="mochi-cheek-left" onPointerDown={stop} onClick={onCheek} />
                <circle cx="216" cy="184" r="20" fill="rgba(0,0,0,0)" pointerEvents="all" className="hit" data-testid="mochi-cheek-right" onPointerDown={stop} onClick={onCheek} />
              </g>

              {/* front wardrobe accessories (costumes, glasses, extras) */}
              <FrontAccessories outfit={outfit} />

              {/* hat (classic party hat or selected wardrobe headwear) */}
              <g
                className={`m-hat${showHat ? ' on' : ''}`}
                role="button"
                tabIndex={showHat ? 0 : -1}
                aria-label="Mochi's party hat. Touch it for a surprise."
                aria-hidden={!showHat}
                data-testid="mochi-hat"
                data-hat-id={activeHat}
                onClick={onHat}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onHat();
                  }
                }}
              >
                <HatGraphic hatId={showHat ? activeHat : 'party'} />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

export const Mochi = memo(MochiBase);
