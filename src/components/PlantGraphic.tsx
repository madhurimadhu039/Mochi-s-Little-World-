import { PLANTS } from '../data/garden';
import type { GrowthStage, PlantId } from '../types';

/** Cute pastel SVG plant renderer supporting all 4 growth stages (0=seed, 1=sprout, 2=bud, 3=mature). */
export function PlantGraphic({ plantId, stage, size = 56 }: { plantId: PlantId; stage: GrowthStage; size?: number }) {
  const def = PLANTS[plantId];

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`plant-svg stage-${stage}${def.rare ? ' rare' : ''}${def.glows ? ' glows' : ''}`}
      aria-hidden="true"
    >
      {/* Glow halo for glowing & rare mature plants */}
      {stage >= 2 && (def.glows || def.rare) && (
        <circle
          cx="32"
          cy={stage === 3 ? 28 : 34}
          r={stage === 3 ? (def.rare ? 24 : 20) : 14}
          fill={def.rare ? '#ffe794' : def.petal}
          opacity={stage === 3 ? 0.34 : 0.2}
          className="plant-aura"
        />
      )}

      {/* Soil mound */}
      <ellipse cx="32" cy="54" rx="20" ry="7" fill="#8f5d38" />
      <ellipse cx="32" cy="52" rx="16" ry="5" fill="#b37b4d" />

      {/* STAGE 0: SEED */}
      {stage === 0 && (
        <g className="plant-seed">
          <ellipse cx="32" cy="49" rx="5.5" ry="4" fill="#ffe1a8" stroke="#9e6d3d" strokeWidth="1.5" />
          <circle cx="30" cy="48" r="1.4" fill="#fff" opacity=".7" />
        </g>
      )}

      {/* STAGE 1: SPROUT */}
      {stage === 1 && (
        <g className="plant-sprout">
          <path d="M32 52 Q31 42 32 36" stroke="#4ead42" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M32 40 C22 32 16 39 24 43 C28 45 31 43 32 40 Z" fill="#7be06b" stroke="#3f9638" strokeWidth="1.4" />
          <path d="M32 40 C42 32 48 39 40 43 C36 45 33 43 32 40 Z" fill="#63cf54" stroke="#3f9638" strokeWidth="1.4" />
        </g>
      )}

      {/* STAGE 2: BUD */}
      {stage === 2 && (
        <g className="plant-bud">
          <path d="M32 52 Q30 38 32 28" stroke="#449f3a" strokeWidth="3.6" strokeLinecap="round" fill="none" />
          <path d="M32 43 C21 38 18 45 25 46" fill="#6fcf5c" stroke="#3f9638" strokeWidth="1.3" />
          <path d="M32 41 C43 36 46 43 39 44" fill="#63cf54" stroke="#3f9638" strokeWidth="1.3" />
          {def.category === 'mushroom' ? (
            <>
              <rect x="27" y="34" width="10" height="16" rx="4" fill="#fff5e6" stroke="#d5c2b2" strokeWidth="1.2" />
              <path d="M19 36 Q32 20 45 36 Q32 40 19 36 Z" fill={def.petal} stroke="#8f6cc9" strokeWidth="1.5" />
            </>
          ) : def.category === 'tree' ? (
            <>
              <rect x="29" y="34" width="6" height="18" rx="2.5" fill="#9a6339" />
              <circle cx="32" cy="30" r="10" fill={def.petal} stroke="#de78a6" strokeWidth="1.4" />
            </>
          ) : (
            <ellipse cx="32" cy="26" rx="8" ry="11" fill={def.petal} stroke="#00000022" strokeWidth="1.4" />
          )}
        </g>
      )}

      {/* STAGE 3: MATURE! */}
      {stage === 3 && (
        <g className="plant-mature">
          {plantId === 'cloudbloom' && (
            <>
              <path d="M32 52 Q30 38 32 26" stroke="#449f3a" strokeWidth="3.8" strokeLinecap="round" fill="none" />
              <path d="M32 44 C20 38 18 46 26 47" fill="#7be06b" />
              <path d="M32 42 C44 36 46 44 38 45" fill="#63cf54" />
              <circle cx="22" cy="26" r="9" fill="#9bd2ff" />
              <circle cx="42" cy="26" r="9" fill="#9bd2ff" />
              <circle cx="32" cy="18" r="10" fill="#b8e1ff" />
              <circle cx="26" cy="32" r="8" fill="#82c2ff" />
              <circle cx="38" cy="32" r="8" fill="#82c2ff" />
              <circle cx="32" cy="26" r="8" fill="#ffffff" />
              <circle cx="32" cy="26" r="3.5" fill="#ffe16b" />
            </>
          )}
          {plantId === 'sunpetal' && (
            <>
              <path d="M32 52 Q34 38 32 26" stroke="#449f3a" strokeWidth="3.8" strokeLinecap="round" fill="none" />
              <path d="M32 44 C19 38 18 46 27 47" fill="#7be06b" />
              <path d="M32 42 C45 36 46 44 37 45" fill="#63cf54" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <ellipse
                  key={a}
                  cx={32 + Math.cos((a * Math.PI) / 180) * 11}
                  cy={24 + Math.sin((a * Math.PI) / 180) * 11}
                  rx="6"
                  ry="4"
                  transform={`rotate(${a} ${32 + Math.cos((a * Math.PI) / 180) * 11} ${24 + Math.sin((a * Math.PI) / 180) * 11})`}
                  fill="#ffe066"
                  stroke="#f5ad32"
                  strokeWidth="1"
                />
              ))}
              <circle cx="32" cy="24" r="7" fill="#ff9f43" />
              <circle cx="30" cy="22" r="2.2" fill="#fff2b8" opacity=".8" />
            </>
          )}
          {plantId === 'glowcap' && (
            <>
              <rect x="24" y="30" width="16" height="22" rx="7" fill="#fff4eb" stroke="#d5c1e0" strokeWidth="1.6" />
              <path d="M10 34 Q32 6 54 34 Q32 40 10 34 Z" fill="#c8a6ff" stroke="#8a63d6" strokeWidth="1.8" />
              <circle cx="22" cy="24" r="4" fill="#fff5ff" />
              <circle cx="35" cy="18" r="4.5" fill="#fff5ff" />
              <circle cx="43" cy="28" r="3" fill="#fff5ff" />
              <circle cx="17" cy="29" r="2" fill="#fff5ff" opacity=".8" />
            </>
          )}
          {plantId === 'starfern' && (
            <>
              <path d="M32 52 Q20 38 14 22" stroke="#39b59d" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M32 52 Q44 38 50 22" stroke="#39b59d" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M32 52 Q32 32 32 14" stroke="#47cfa9" strokeWidth="3.8" strokeLinecap="round" fill="none" />
              {[
                [18, 28], [24, 34], [46, 28], [40, 34], [32, 14], [14, 21], [50, 21],
              ].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r={i < 4 ? 3.5 : 4.2} fill={i >= 4 ? '#fff6a8' : '#7ef5dc'} />
              ))}
            </>
          )}
          {plantId === 'bonsai' && (
            <>
              <path d="M32 52 Q29 40 34 32 Q38 28 42 26" stroke="#8a5a36" strokeWidth="6" strokeLinecap="round" fill="none" />
              <path d="M31 40 Q24 34 19 30" stroke="#8a5a36" strokeWidth="4" strokeLinecap="round" fill="none" />
              <circle cx="18" cy="26" r="10" fill="#ff9ec8" />
              <circle cx="32" cy="18" r="12" fill="#ffb6d6" />
              <circle cx="44" cy="24" r="10" fill="#ff8fbe" />
              <circle cx="28" cy="15" r="4.5" fill="#ffe6f2" opacity=".8" />
              <circle cx="46" cy="20" r="3" fill="#ffe6f2" opacity=".7" />
            </>
          )}
          {plantId === 'moonorchid' && (
            <>
              <path d="M32 52 Q29 36 32 22" stroke="#4a9e60" strokeWidth="3.6" strokeLinecap="round" fill="none" />
              <path d="M32 45 C18 42 18 50 28 49" fill="#5cc276" />
              <path d="M32 43 C46 40 46 48 36 47" fill="#4ab064" />
              <ellipse cx="21" cy="23" rx="9" ry="7" transform="rotate(-20 21 23)" fill="#b294ff" />
              <ellipse cx="43" cy="23" rx="9" ry="7" transform="rotate(20 43 23)" fill="#b294ff" />
              <ellipse cx="32" cy="15" rx="7" ry="10" fill="#cfbaff" />
              <ellipse cx="32" cy="30" rx="7" ry="9" fill="#9b78f5" />
              <circle cx="32" cy="23" r="5" fill="#9cf6ff" />
              <circle cx="32" cy="23" r="2.2" fill="#fff" />
            </>
          )}
          {plantId === 'rainbowtulip' && (
            <>
              <path d="M32 52 Q32 38 32 28" stroke="#3aa856" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M32 48 C18 36 16 48 27 50" fill="#68d679" />
              <path d="M32 48 C46 36 48 48 37 50" fill="#54c465" />
              <path d="M18 22 C18 40 46 40 46 22 C46 14 40 10 37 18 C35 10 29 10 27 18 C24 10 18 14 18 22 Z" fill="#ff8fd2" stroke="#fff" strokeWidth="1.5" />
              <path d="M26 20 Q32 8 38 20 Q32 36 26 20 Z" fill="#ffe678" opacity=".88" />
              <path d="M30 22 Q35 12 42 20 Q38 34 30 22 Z" fill="#82f2ff" opacity=".78" />
              <path d="M14 12 l2 4 4 1 -3 3 .6 4 -3.6 -2 -3.6 2 .6 -4 -3 -3 4 -1z" fill="#fff6a8" />
            </>
          )}
          {plantId === 'crystalrose' && (
            <>
              <path d="M32 52 Q32 38 32 28" stroke="#3ca898" strokeWidth="3.8" strokeLinecap="round" fill="none" />
              <polygon points="32,8 46,20 40,36 24,36 18,20" fill="#9be7ff" stroke="#ffffff" strokeWidth="1.8" />
              <polygon points="32,12 41,21 36,31 28,31 23,21" fill="#ffd1f6" opacity=".85" />
              <polygon points="32,16 37,22 32,28 27,22" fill="#ffffff" />
              <path d="M50 12 l2 4 4 1 -3 3 .6 4 -3.6 -2 -3.6 2 .6 -4 -3 -3 4 -1z" fill="#fff6a8" />
              <circle cx="14" cy="26" r="2.6" fill="#fff" />
            </>
          )}
          {plantId === 'wishdandelion' && (
            <>
              <path d="M32 52 Q31 38 32 26" stroke="#53b35c" strokeWidth="3.6" strokeLinecap="round" fill="none" />
              <circle cx="32" cy="22" r="14" fill="#fff6b8" opacity=".6" />
              {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => (
                <line
                  key={a}
                  x1="32"
                  y1="22"
                  x2={32 + Math.cos((a * Math.PI) / 180) * 16}
                  y2={22 + Math.sin((a * Math.PI) / 180) * 16}
                  stroke="#fffef0"
                  strokeWidth="2"
                />
              ))}
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <circle
                  key={a}
                  cx={32 + Math.cos((a * Math.PI) / 180) * 16}
                  cy={22 + Math.sin((a * Math.PI) / 180) * 16}
                  r="3.2"
                  fill="#ffffff"
                />
              ))}
              <circle cx="32" cy="22" r="5.5" fill="#ffe169" />
              <circle cx="49" cy="10" r="2.5" fill="#fff6a8" />
              <circle cx="14" cy="14" r="2" fill="#ffffff" />
            </>
          )}
          {plantId === 'sakurabell' && (
            <>
              <path d="M32 52 Q28 36 32 18" stroke="#6d4c41" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M22 24 Q20 38 14 40 Q26 42 28 24 Z" fill="#ffb7d5" stroke="#e07aa8" strokeWidth="1.2" />
              <path d="M42 20 Q44 34 50 36 Q38 38 36 20 Z" fill="#ffd0e4" stroke="#e07aa8" strokeWidth="1.2" />
              <path d="M32 14 Q26 28 32 30 Q38 28 32 14 Z" fill="#ff9ac4" />
              <circle cx="20" cy="41" r="2.2" fill="#ffe680" />
              <circle cx="44" cy="37" r="2.2" fill="#ffe680" />
            </>
          )}
          {plantId === 'sunmelon' && (
            <>
              <path d="M32 52 Q32 42 32 34" stroke="#44a34c" strokeWidth="4" strokeLinecap="round" fill="none" />
              <circle cx="32" cy="30" r="14" fill="#7bd688" stroke="#429e54" strokeWidth="1.6" />
              <circle cx="32" cy="30" r="10.5" fill="#fff5e0" />
              <circle cx="32" cy="30" r="8.5" fill="#ff8f9b" />
              <circle cx="29" cy="28" r="1.4" fill="#4f2f2f" />
              <circle cx="35" cy="28" r="1.4" fill="#4f2f2f" />
              <circle cx="32" cy="33" r="1.4" fill="#4f2f2f" />
            </>
          )}
          {plantId === 'ambermaple' && (
            <>
              <path d="M32 52 Q31 40 33 28" stroke="#805032" strokeWidth="5.5" strokeLinecap="round" fill="none" />
              <circle cx="20" cy="27" r="10" fill="#ff924d" />
              <circle cx="44" cy="26" r="10" fill="#ffad5c" />
              <circle cx="32" cy="18" r="12" fill="#ff7f3d" />
              <circle cx="32" cy="22" r="6" fill="#ffd27d" opacity=".75" />
            </>
          )}
          {plantId === 'frostberry' && (
            <>
              <path d="M32 52 Q30 38 32 22" stroke="#5aa1b8" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <path d="M32 38 L18 28 M32 34 L46 24" stroke="#7bc8db" strokeWidth="2.6" strokeLinecap="round" />
              {[[18, 28], [46, 24], [32, 18], [24, 34], [40, 32]].map(([cx, cy], i) => (
                <g key={i}>
                  <circle cx={cx} cy={cy} r="5.5" fill="#a8e4ff" stroke="#fff" strokeWidth="1.4" />
                  <circle cx={cx - 1.6} cy={cy - 1.6} r="1.6" fill="#fff" />
                </g>
              ))}
            </>
          )}
          {plantId === 'nightlotus' && (
            <>
              <ellipse cx="32" cy="48" rx="18" ry="6" fill="#3a9e82" />
              <path d="M14 38 Q18 18 32 32 Q46 18 50 38 Q32 48 14 38 Z" fill="#c89eff" stroke="#855ed1" strokeWidth="1.4" />
              <path d="M22 36 Q26 12 32 26 Q38 12 42 36 Q32 42 22 36 Z" fill="#e2ccff" />
              <circle cx="32" cy="30" r="5" fill="#fff3a8" />
            </>
          )}
          {plantId === 'dewdropfern' && (
            <>
              <path d="M32 52 Q18 34 16 18" stroke="#45b5c4" strokeWidth="3.4" strokeLinecap="round" fill="none" />
              <path d="M32 52 Q46 34 48 18" stroke="#45b5c4" strokeWidth="3.4" strokeLinecap="round" fill="none" />
              <path d="M32 52 Q32 30 32 14" stroke="#62d9ce" strokeWidth="3.6" strokeLinecap="round" fill="none" />
              {[[16, 18], [48, 18], [32, 14], [21, 30], [43, 30]].map(([cx, cy], i) => (
                <path key={i} d={`M${cx} ${cy - 5} Q${cx + 5} ${cy + 2} ${cx} ${cy + 5} Q${cx - 5} ${cy + 2} ${cx} ${cy - 5} Z`} fill="#9ef0ff" stroke="#fff" strokeWidth="1" />
              ))}
            </>
          )}
          {plantId === 'cloudberry' && (
            <>
              <path d="M32 52 Q30 38 32 26" stroke="#4ea363" strokeWidth="3.6" strokeLinecap="round" fill="none" />
              <circle cx="24" cy="28" r="7" fill="#8bb8ff" />
              <circle cx="40" cy="28" r="7" fill="#9bc2ff" />
              <circle cx="32" cy="20" r="8" fill="#a8ccff" />
              <circle cx="32" cy="32" r="6" fill="#7aa6ff" />
              <circle cx="29" cy="18" r="2.2" fill="#fff" opacity=".8" />
            </>
          )}
          {plantId === 'stargazer' && (
            <>
              <path d="M32 52 Q32 38 32 26" stroke="#5368d4" strokeWidth="3.6" strokeLinecap="round" fill="none" />
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <ellipse
                  key={a}
                  cx={32 + Math.cos((a * Math.PI) / 180) * 11}
                  cy={24 + Math.sin((a * Math.PI) / 180) * 11}
                  rx="8"
                  ry="4"
                  transform={`rotate(${a} ${32 + Math.cos((a * Math.PI) / 180) * 11} ${24 + Math.sin((a * Math.PI) / 180) * 11})`}
                  fill={a % 120 === 0 ? '#98a6ff' : '#e0b3ff'}
                  stroke="#fff"
                  strokeWidth="1"
                />
              ))}
              <circle cx="32" cy="24" r="5.5" fill="#fff294" />
              <circle cx="14" cy="12" r="2.6" fill="#fff6b8" />
              <circle cx="50" cy="14" r="2.2" fill="#ffffff" />
            </>
          )}
        </g>
      )}
    </svg>
  );
}
