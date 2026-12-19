import { memo } from 'react';
import { LANTERNS, WINDOW_GLOWS } from '../data/world';

/** Warm window and lantern glow drawn above the colour tint so lights stay bright at night. */
export const GlowLayer = memo(function GlowLayer() {
  return (
    <div className="stage glow-stage" aria-hidden="true">
      <svg viewBox="0 0 1000 800" className="island glow-svg">
        <defs>
          <radialGradient id="glowG"><stop offset="0" stopColor="#ffe9a0" stopOpacity=".95" /><stop offset=".45" stopColor="#ffd27a" stopOpacity=".45" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient>
        </defs>
        <g className="glow ambient-soft">
          {WINDOW_GLOWS.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r={g.r} fill="url(#glowG)" />)}
          {LANTERNS.map((l, i) => <circle key={`l${i}`} cx={l.x} cy={l.y} r="42" fill="url(#glowG)" />)}
        </g>
      </svg>
    </div>
  );
});
