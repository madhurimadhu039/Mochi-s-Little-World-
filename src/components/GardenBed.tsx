import { memo } from 'react';
import { PLANTS, getGrowthStage } from '../data/garden';
import type { GardenPlot, TimeOfDay, Weather } from '../types';
import { PlantGraphic } from './PlantGraphic';

interface Props {
  plots: GardenPlot[];
  decorations?: string[];
  time: TimeOfDay;
  weather: Weather;
  wateringPlot: number | null;
  bloomingPlot: number | null;
  onOpenGarden: () => void;
  onHarvestPlot: (index: number, e: React.MouseEvent | React.KeyboardEvent) => void;
}

const BED_SLOTS = [
  { x: 400, y: 518 },
  { x: 444, y: 526 },
  { x: 488, y: 530 },
  { x: 532, y: 526 },
  { x: 576, y: 518 },
  { x: 488, y: 502 },
];

/**
 * Miniature live garden terrace right on Mochi's floating island.
 * Shows every planted seed, growth stage, watering splash, glowing aura, and visiting butterflies/fireflies!
 */
function GardenBedBase({
  plots,
  decorations = [],
  time,
  weather,
  wateringPlot,
  bloomingPlot,
  onOpenGarden,
  onHarvestPlot,
}: Props) {
  const matureCount = plots.filter((p) => p.plantId && getGrowthStage(p) === 3).length;
  const hasGlow = plots.some((p) => p.plantId && PLANTS[p.plantId].glows && getGrowthStage(p) >= 2);
  const showButterflies = weather === 'sunny' && time !== 'night' && plots.some((p) => p.plantId && getGrowthStage(p) >= 2);
  const showFireflies = (time === 'night' || time === 'sunset') && hasGlow;
  const has = (id: string) => decorations.includes(id);

  return (
    <svg className="garden-island-overlay" viewBox="0 0 1000 800" aria-label="Mochi's Magical Garden">
      <g className="garden-bed-group">
        {/* Unlocked stepping pebble path */}
        {has('stepping') && (
          <g fill="#f0e6d2" stroke="#c8b9a0" strokeWidth="1.2" opacity=".92" aria-hidden="true">
            <ellipse cx="448" cy="564" rx="12" ry="4.5" />
            <ellipse cx="484" cy="570" rx="14" ry="5" />
            <ellipse cx="520" cy="564" rx="11" ry="4.5" />
          </g>
        )}

        {/* Soft shadow & pastel wooden planter edge */}
        <ellipse cx="488" cy="534" rx="126" ry="30" fill="rgba(45,80,35,.22)" />
        <ellipse cx="488" cy="526" rx="122" ry="27" fill="#c98e5c" stroke="#9b6639" strokeWidth="3" />
        <ellipse cx="488" cy="522" rx="112" ry="21" fill="#825032" />

        {/* Unlocked animated mini garden fountain */}
        {has('fountain') && (
          <g transform="translate(604 510)" aria-hidden="true">
            <ellipse cx="0" cy="8" rx="14" ry="6" fill="#dceeff" stroke="#8fb8e6" strokeWidth="1.6" />
            <rect x="-3" y="-6" width="6" height="14" rx="2" fill="#e6ecf5" />
            <path d="M-2 -6 Q-10 -16 -10 -2 M2 -6 Q10 -16 10 -2" fill="none" stroke="#8adfff" strokeWidth="2" className="ambient pulse" />
          </g>
        )}

        {/* Unlocked glowing garden lamp */}
        {has('lamp') && (
          <g transform="translate(622 528)" aria-hidden="true">
            <rect x="-2" y="-26" width="4" height="28" rx="1.5" fill="#705248" />
            <circle cx="0" cy="-28" r="7" fill="#fff2a8" stroke="#e8b84f" strokeWidth="1.5" />
            {time === 'night' && <circle cx="0" cy="-28" r="18" fill="#ffe88a" opacity=".32" className="ambient pulse" />}
          </g>
        )}

        {/* Unlocked tiny ladybug & lily frog among plants */}
        {has('ladybug') && (
          <g transform="translate(418 542)" className="ambient garden-ladybug" aria-hidden="true">
            <circle r="4.5" fill="#ff5a6c" />
            <circle cx="3" cy="-2" r="2.2" fill="#3b2630" />
            <circle cx="-1.5" cy="-1" r="1" fill="#3b2630" />
            <circle cx="-1" cy="1.8" r="1" fill="#3b2630" />
          </g>
        )}
        {has('frog') && (
          <g transform="translate(556 544)" className="ambient friend-bob" aria-hidden="true">
            <ellipse cx="0" cy="2" rx="7" ry="4.5" fill="#7be07b" stroke="#429e42" strokeWidth="1.2" />
            <circle cx="-3.5" cy="-2" r="2.4" fill="#7be07b" />
            <circle cx="3.5" cy="-2" r="2.4" fill="#7be07b" />
            <circle cx="-3.5" cy="-2.2" r="1" fill="#1e3d1e" />
            <circle cx="3.5" cy="-2.2" r="1" fill="#1e3d1e" />
          </g>
        )}

        {/* Clickable sign opening the full Garden Panel */}
        <g
          className="garden-sign secret"
          role="button"
          tabIndex={0}
          aria-label="Open Mochi's Magical Garden"
          data-testid="island-garden-sign"
          onClick={onOpenGarden}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenGarden();
            }
          }}
        >
          <rect x="352" y="502" width="6" height="28" rx="2" fill="#9a6339" />
          <rect x="336" y="486" width="38" height="20" rx="6" fill="#fff4dd" stroke="#b37a4c" strokeWidth="2" />
          <text x="355" y="500" textAnchor="middle" fontSize="11">🌱</text>
          {matureCount > 0 && (
            <circle cx="372" cy="487" r="7" fill="#ff7aa2" stroke="#fff" strokeWidth="1.5" />
          )}
        </g>

        {/* Individual plot mounds & live plants */}
        {plots.map((plot, i) => {
          const pos = BED_SLOTS[i] ?? BED_SLOTS[0];
          const stage = getGrowthStage(plot);
          const isReady = plot.plantId !== null && stage === 3;
          const isWatering = wateringPlot === i;
          const isBlooming = bloomingPlot === i;

          return (
            <g
              key={i}
              transform={`translate(${pos.x} ${pos.y})`}
              className={`garden-plot-node${isReady ? ' ready' : ''}${isBlooming ? ' bloom-pop' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={
                plot.plantId
                  ? `${PLANTS[plot.plantId].name}${isReady ? ', ready to collect' : ', growing'}`
                  : 'Empty garden plot, open garden to plant'
              }
              onClick={(e) => {
                if (isReady) onHarvestPlot(i, e);
                else onOpenGarden();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (isReady) onHarvestPlot(i, e);
                  else onOpenGarden();
                }
              }}
            >
              <ellipse cx="0" cy="4" rx="18" ry="6.5" fill="#9e663d" stroke="#6f4326" strokeWidth="1.2" />
              {plot.plantId && (
                <foreignObject x="-22" y="-36" width="44" height="44" style={{ overflow: 'visible', pointerEvents: 'none' }}>
                  <div className="island-plant-wrap">
                    <PlantGraphic plantId={plot.plantId} stage={stage} size={42} />
                  </div>
                </foreignObject>
              )}
              {isReady && (
                <circle cx="0" cy="-16" r="14" fill="none" stroke="#ffe77a" strokeWidth="2" strokeDasharray="4 4" className="ambient pulse" />
              )}
              {isWatering && (
                <g className="water-splash" aria-hidden="true">
                  <circle cx="-6" cy="-18" r="2.8" fill="#7fd9ff" />
                  <circle cx="2" cy="-24" r="3.2" fill="#b3ecff" />
                  <circle cx="8" cy="-14" r="2.5" fill="#7fd9ff" />
                </g>
              )}
            </g>
          );
        })}

        {/* Tiny garden butterflies & fireflies that visit blooming plants */}
        {showButterflies && (
          <g className="garden-visitor garden-bfly ambient" aria-hidden="true">
            <g transform="translate(450 482)">
              <ellipse cx="-5" cy="0" rx="5" ry="3.5" fill="#ff9ad0" />
              <ellipse cx="5" cy="0" rx="5" ry="3.5" fill="#ffd45e" />
            </g>
          </g>
        )}
        {showFireflies && (
          <g className="garden-visitor garden-ffly ambient" aria-hidden="true">
            <circle cx="432" cy="492" r="3.5" fill="#fff6a8" />
            <circle cx="546" cy="488" r="3" fill="#b7fff0" />
          </g>
        )}
      </g>
    </svg>
  );
}

export const GardenBed = memo(GardenBedBase);
