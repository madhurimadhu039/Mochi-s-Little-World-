import { useState } from 'react';
import { COMMON_PLANTS, GARDEN_DECORS, PLANTS, RARE_PLANTS, SEED_OPTIONS, STAGE_LABELS, getGrowthRatio, getGrowthStage } from '../data/garden';
import { SEASON_LABELS, getCurrentSeason } from '../shared/storage';
import { useDialogAccessibility } from '../shared/PanelShell';
import type { GardenState, SeedId, TimeOfDay, Weather } from '../types';
import { PlantGraphic } from './PlantGraphic';

interface Props {
  garden: GardenState;
  weather: Weather;
  time: TimeOfDay;
  dailyAvailable: boolean;
  wateringPlot: number | null;
  fertilisingPlot?: number | null;
  bloomingPlot: number | null;
  onPlant: (index: number, seed: SeedId) => void;
  onWater: (index: number) => void;
  onFertilise?: (index: number) => void;
  onHarvest: (index: number) => void;
  onClaimDaily?: () => void;
  onReset: () => void;
  onClose: () => void;
}

type Tool = SeedId | 'water' | 'fertilise';
type Tab = 'plots' | 'book';

export function GardenPanel({
  garden,
  weather,
  time,
  dailyAvailable,
  wateringPlot,
  fertilisingPlot = null,
  bloomingPlot,
  onPlant,
  onWater,
  onFertilise,
  onHarvest,
  onClaimDaily,
  onReset,
  onClose,
}: Props) {
  const [tool, setTool] = useState<Tool>('cloudbloom');
  const [tab, setTab] = useState<Tab>('plots');
  const [confirmReset, setConfirmReset] = useState(false);
  const closeRef = useDialogAccessibility(onClose);

  const realSeason = getCurrentSeason();
  const seasonMeta = SEASON_LABELS[realSeason];
  const allPlantIds = [...COMMON_PLANTS, ...RARE_PLANTS];
  const totalSpecies = allPlantIds.length;
  const harvestedEntries = Object.entries(garden.harvested).filter(([, count]) => (count ?? 0) > 0);
  const emptyCount = garden.plots.filter((p) => !p.plantId).length;
  const decors = garden.decorations ?? [];

  const handlePlotClick = (index: number) => {
    const plot = garden.plots[index];
    if (!plot) return;
    if (!plot.plantId) {
      if (tool === 'water' || tool === 'fertilise') return;
      onPlant(index, tool);
      return;
    }
    const stage = getGrowthStage(plot);
    if (stage === 3) {
      onHarvest(index);
    } else if (tool === 'fertilise' && onFertilise) {
      onFertilise(index);
    } else {
      onWater(index);
    }
  };

  return (
    <div className="scrim" onClick={onClose}>
      <section
        className="panel panel-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="garden-title"
        data-testid="garden-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2 id="garden-title">🌱 Magical Garden</h2>
          <button ref={closeRef} type="button" className="round" aria-label="Close garden" onClick={onClose}>✕</button>
        </header>
        <p className="panel-sub">
          <span className="inline-badge season">{seasonMeta.icon} {seasonMeta.name} blooms boosted</span>
          {weather === 'rain' && <span className="inline-badge rain">🌧️ Rain boost!</span>}
          {time === 'night' && <span className="inline-badge night">🌙 Night-bloom boost!</span>}
        </p>

        {/* Sub-tabs + daily surprise */}
        <div className="garden-top-row">
          <div className="tab-row" role="tablist" aria-label="Garden sections">
            <button type="button" role="tab" aria-selected={tab === 'plots'} className={`tab-btn${tab === 'plots' ? ' active' : ''}`} onClick={() => setTab('plots')}>
              🪴 Plots
            </button>
            <button type="button" role="tab" aria-selected={tab === 'book'} className={`tab-btn${tab === 'book' ? ' active' : ''}`} onClick={() => setTab('book')}>
              📖 Collection ({garden.discovered.length}/{totalSpecies})
            </button>
          </div>
          {onClaimDaily && (
            <button
              type="button"
              className={dailyAvailable ? 'btn-primary sm' : 'btn-soft sm'}
              disabled={!dailyAvailable}
              data-testid="garden-daily-btn"
              onClick={onClaimDaily}
            >
              {dailyAvailable ? '🎁 Daily Gift!' : '✓ Gift claimed'}
            </button>
          )}
        </div>

        {tab === 'plots' ? (
          <>
            {/* Tool selector: Water + Fertilise + Seeds */}
            <div className="seed-bar" role="group" aria-label="Seeds and tools">
              <button
                type="button"
                className={`seed-chip water-chip${tool === 'water' ? ' active' : ''}`}
                aria-pressed={tool === 'water'}
                onClick={() => setTool('water')}
              >
                <span aria-hidden="true">💧</span>
                <b>Water</b>
                <small>+36%</small>
              </button>
              <button
                type="button"
                className={`seed-chip fert-chip${tool === 'fertilise' ? ' active' : ''}`}
                aria-pressed={tool === 'fertilise'}
                onClick={() => setTool('fertilise')}
              >
                <span aria-hidden="true">✨</span>
                <b>Fertilise</b>
                <small>+50%</small>
              </button>
              {SEED_OPTIONS.map((seed) => (
                <button
                  key={seed.id}
                  type="button"
                  className={`seed-chip${tool === seed.id ? ' active' : ''}`}
                  aria-pressed={tool === seed.id}
                  style={{ '--seed-bg': seed.color } as React.CSSProperties}
                  onClick={() => setTool(seed.id)}
                >
                  <span aria-hidden="true">{seed.emoji}</span>
                  <b>{seed.name}</b>
                  <small>{seed.tag}</small>
                </button>
              ))}
            </div>

            {/* 6 Interactive garden plots */}
            <div className="garden-grid" role="group" aria-label="Garden plots">
              {garden.plots.map((plot) => {
                const stage = getGrowthStage(plot);
                const pct = Math.round(getGrowthRatio(plot) * 100);
                const def = plot.plantId ? PLANTS[plot.plantId] : null;
                const isReady = Boolean(def && stage === 3);
                const isWatering = wateringPlot === plot.index;
                const isFert = fertilisingPlot === plot.index;
                const isBlooming = bloomingPlot === plot.index;

                return (
                  <button
                    key={plot.index}
                    type="button"
                    className={`garden-card${def ? ' filled' : ' empty'}${isReady ? ' ready' : ''}${def?.rare ? ' rare' : ''}${isBlooming ? ' bloom-pop' : ''}`}
                    data-testid={`garden-plot-${plot.index}`}
                    aria-label={
                      def
                        ? `${def.name}, ${STAGE_LABELS[stage]}, ${isReady ? 'click to collect' : tool === 'fertilise' ? 'click to fertilise' : 'click to water'}`
                        : `Empty plot ${plot.index + 1}, click to plant ${tool === 'water' || tool === 'fertilise' ? 'a seed' : tool}`
                    }
                    onClick={() => handlePlotClick(plot.index)}
                  >
                    <div className="plot-visual">
                      {def ? (
                        <PlantGraphic plantId={def.id} stage={stage} size={74} />
                      ) : (
                        <div className="empty-soil">
                          <span aria-hidden="true">{tool === 'water' || tool === 'fertilise' ? '🪴' : '➕'}</span>
                        </div>
                      )}
                      {isWatering && (
                        <div className="can-anim" aria-hidden="true">
                          <span className="can-icon">🚿</span>
                          <span className="drop d1">💧</span>
                          <span className="drop d2">💧</span>
                          <span className="drop d3">💧</span>
                        </div>
                      )}
                      {isFert && (
                        <div className="can-anim" aria-hidden="true">
                          <span className="drop d1">✨</span>
                          <span className="drop d2">🌟</span>
                          <span className="drop d3">✨</span>
                        </div>
                      )}
                      {isReady && <span className="ready-pill">{def?.rare ? '✨ Rare!' : 'Collect!'}</span>}
                    </div>

                    {def ? (
                      <>
                        <strong className="plot-name">{def.name}</strong>
                        <div className="mini-bar" aria-hidden="true">
                          <div className="mini-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <small className="plot-hint">
                          {isReady ? 'Tap to collect' : `${STAGE_LABELS[stage]} · ${pct}% · ${tool === 'fertilise' ? 'Fertilise' : 'Water'}`}
                        </small>
                      </>
                    ) : (
                      <>
                        <strong className="plot-name">Empty Plot</strong>
                        <small className="plot-hint">
                          {tool === 'water' || tool === 'fertilise' ? 'Select a seed first' : 'Tap to plant'}
                        </small>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            {emptyCount === garden.plots.length && (
              <p className="empty-callout">Pick a seed packet above and tap any plot to start your magical garden! 🌼</p>
            )}

            {/* Harvested basket & decorations */}
            <div className="sub-card">
              <div className="sub-card-head">
                <h3>🧺 Flower Basket</h3>
                <span>{garden.discovered.length}/{totalSpecies} discovered · {garden.totalHarvested} collected</span>
              </div>
              {harvestedEntries.length === 0 ? (
                <p className="empty-mini">Harvest blooming plants to fill your basket and unlock wardrobe &amp; home gifts!</p>
              ) : (
                <div className="basket-list">
                  {harvestedEntries.map(([id, count]) => {
                    const def = PLANTS[id as keyof typeof PLANTS];
                    return (
                      <span key={id} className={`basket-pill${def.rare ? ' rare' : ''}`}>
                        <span aria-hidden="true">{def.emoji}</span> {def.name} <b>×{count}</b>
                      </span>
                    );
                  })}
                </div>
              )}
              {garden.rareFound.length > 0 && (
                <p className="rare-note">✨ Rare discoveries: {garden.rareFound.map((id) => PLANTS[id].name).join(', ')}</p>
              )}
              <div className="decor-strip">
                {GARDEN_DECORS.map((d) => {
                  const unlocked = decors.includes(d.id);
                  return (
                    <span key={d.id} className={`decor-chip${unlocked ? ' on' : ''}`} title={unlocked ? `${d.name} unlocked!` : d.hint}>
                      <span aria-hidden="true">{unlocked ? d.emoji : '🔒'}</span> {d.name}
                    </span>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="collection-grid">
            {allPlantIds.map((id) => {
              const def = PLANTS[id];
              const found = garden.discovered.includes(id);
              const count = garden.harvested[id] ?? 0;
              return (
                <div key={id} className={`col-card${found ? ' found' : ''}${def.rare ? ' rare' : ''}`}>
                  <div className="col-art">
                    {found ? <PlantGraphic plantId={id} stage={3} size={56} /> : <span className="col-q">❔</span>}
                  </div>
                  <strong>{found ? def.name : 'Undiscovered'}</strong>
                  {def.season && <span className={`wc-season s-${def.season}`}>{def.season}</span>}
                  {def.rare && <span className="wc-season s-fantasy">rare</span>}
                  {def.nightOnly && <span className="wc-season s-autumn">night</span>}
                  <small>{found ? `${def.description} (×${count})` : (def.hint ?? 'Plant seeds & explore!')}</small>
                </div>
              );
            })}
          </div>
        )}

        {/* Reset with two-step confirmation */}
        <div className="panel-footer">
          {!confirmReset ? (
            <button type="button" className="text-btn" onClick={() => setConfirmReset(true)}>
              Reset garden
            </button>
          ) : (
            <div className="confirm-row" role="alertdialog" aria-label="Confirm reset garden">
              <span>Clear all plots and collected flowers?</span>
              <button
                type="button"
                className="btn-danger"
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
              >
                Yes, reset
              </button>
              <button type="button" className="btn-soft" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
