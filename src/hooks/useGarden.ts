import { useCallback, useEffect, useRef, useState } from 'react';
import { GARDEN_DECORS, PLANTS, emptyGarden, emptyPlot, getGrowthStage, rollPlantForSeed } from '../data/garden';
import { worldEvents } from '../services/worldEvents';
import { getCurrentSeason, getTodayKey, safeElapsedMs } from '../shared/storage';
import type { GardenState, PlantId, SeedId, TimeOfDay, Weather } from '../types';
import type { SimpleRepository } from '../services/localWorld';

export interface GardenCallbacks {
  onPlant?: (plantId: PlantId, isRare: boolean, index: number) => void;
  onWater?: (index: number) => void;
  onFertilise?: (index: number) => void;
  onMature?: (plantId: PlantId, isRare: boolean, index: number) => void;
  onHarvest?: (plantId: PlantId, isRare: boolean, isNew: boolean, index: number) => void;
  onDaily?: (reward: string, emoji: string) => void;
}

function advancePlots(state: GardenState, now: number, weather: Weather, time: TimeOfDay) {
  let changed = false;
  const newlyMature: { plantId: PlantId; isRare: boolean; index: number }[] = [];
  const rainBoost = weather === 'rain' ? 1.45 : 1;
  const realSeason = getCurrentSeason();

  const plots = state.plots.map((plot) => {
    if (!plot.plantId) return plot;
    const def = PLANTS[plot.plantId];
    if (plot.progressMs >= def.growMs) {
      if (!plot.matureAnnounced) {
        changed = true;
        newlyMature.push({ plantId: plot.plantId, isRare: Boolean(def.rare), index: plot.index });
        return { ...plot, matureAnnounced: true, lastTickAt: now };
      }
      return plot;
    }
    const last = plot.lastTickAt ?? plot.plantedAt ?? now;
    const dt = safeElapsedMs(now, last, 1000 * 60 * 60 * 48);
    const bonus =
      (plot.plantId === 'sunpetal' && weather === 'sunny' && time === 'day' ? 1.3 : 1) *
      (plot.plantId === 'dewdropfern' && weather === 'rain' ? 1.4 : 1) *
      (plot.plantId === 'frostberry' && (weather === 'snow' || realSeason === 'winter') ? 1.35 : 1) *
      (def.season === realSeason ? 1.3 : 1) *
      (def.glows && time === 'night' ? 1.25 : 1) *
      (def.nightOnly && time === 'night' ? 1.35 : 1) *
      (plot.fertilised ? 1.35 : 1) *
      rainBoost;
    const nextProgress = Math.min(def.growMs, plot.progressMs + dt * bonus);
    const becameMature = nextProgress >= def.growMs && !plot.matureAnnounced;
    if (becameMature) {
      newlyMature.push({ plantId: plot.plantId, isRare: Boolean(def.rare), index: plot.index });
    }
    changed = true;
    return {
      ...plot,
      progressMs: nextProgress,
      lastTickAt: now,
      matureAnnounced: becameMature ? true : plot.matureAnnounced,
    };
  });

  return { state: changed ? { ...state, plots } : state, newlyMature };
}

function syncDecorations(state: GardenState): GardenState {
  const cur = new Set(state.decorations ?? []);
  let added = false;
  for (const d of GARDEN_DECORS) {
    if (!cur.has(d.id) && d.check(state)) {
      cur.add(d.id);
      added = true;
    }
  }
  return added ? { ...state, decorations: Array.from(cur) } : state;
}

export function useGarden(
  repo: SimpleRepository<GardenState>,
  weather: Weather,
  time: TimeOfDay,
  callbacks: GardenCallbacks = {},
) {
  const [garden, setGarden] = useState<GardenState>(() => {
    const loaded = repo.load();
    return syncDecorations(advancePlots(loaded, Date.now(), weather, time).state);
  });
  const [wateringPlot, setWateringPlot] = useState<number | null>(null);
  const [fertilisingPlot, setFertilisingPlot] = useState<number | null>(null);
  const [bloomingPlot, setBloomingPlot] = useState<number | null>(null);
  const ref = useRef(garden);
  ref.current = garden;
  const cbRef = useRef(callbacks);
  cbRef.current = callbacks;
  const timers = useRef<{ water?: number; fert?: number; bloom?: number }>({});

  const commit = useCallback(
    (rawNext: GardenState) => {
      const next = syncDecorations(rawNext);
      ref.current = next;
      setGarden(next);
      repo.save(next);
    },
    [repo],
  );

  // Persist initial offline-advanced progress once if anything moved forward.
  useEffect(() => {
    repo.save(ref.current);
  }, [repo]);

  const hasGrowing = garden.plots.some((p) => p.plantId !== null && getGrowthStage(p) < 3);

  // Run the 1s growth ticker only while at least one plant is actively growing and tab is visible.
  useEffect(() => {
    if (!hasGrowing) return;
    const tick = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const { state: next, newlyMature } = advancePlots(ref.current, Date.now(), weather, time);
      if (next !== ref.current) {
        commit(next);
        if (newlyMature.length) {
          const first = newlyMature[0];
          setBloomingPlot(first.index);
          window.clearTimeout(timers.current.bloom);
          timers.current.bloom = window.setTimeout(() => setBloomingPlot(null), 1600);
          newlyMature.forEach((m) => cbRef.current.onMature?.(m.plantId, m.isRare, m.index));
        }
      }
    };
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [hasGrowing, weather, time, commit]);

  useEffect(() => () => {
    window.clearTimeout(timers.current.water);
    window.clearTimeout(timers.current.fert);
    window.clearTimeout(timers.current.bloom);
  }, []);

  const plant = useCallback(
    (index: number, seed: SeedId) => {
      const cur = ref.current;
      const plot = cur.plots[index];
      if (!plot || plot.plantId !== null) return null;
      const plantId = rollPlantForSeed(seed, { time, weather });
      const def = PLANTS[plantId];
      const now = Date.now();
      const plots = cur.plots.map((p, i) =>
        i === index
          ? {
              index,
              plantId,
              plantedAt: now,
              progressMs: 0,
              lastTickAt: now,
              wateredCount: 0,
              lastWateredAt: null,
              fertilised: false,
              matureAnnounced: false,
            }
          : p,
      );
      commit({ ...cur, plots, totalPlanted: cur.totalPlanted + 1 });
      worldEvents.emit('plant.planted', {
        plantId,
        rare: Boolean(def.rare),
        seasonal: Boolean(def.season),
        night: Boolean(def.nightOnly),
      });
      cbRef.current.onPlant?.(plantId, Boolean(def.rare), index);
      return plantId;
    },
    [commit, time, weather],
  );

  const water = useCallback(
    (index: number) => {
      const cur = ref.current;
      const plot = cur.plots[index];
      if (!plot || !plot.plantId) return false;
      const def = PLANTS[plot.plantId];
      if (plot.progressMs >= def.growMs) return false;

      const now = Date.now();
      const boost = Math.round(def.growMs * 0.36);
      const nextProgress = Math.min(def.growMs, plot.progressMs + boost);
      const becameMature = nextProgress >= def.growMs && !plot.matureAnnounced;

      const plots = cur.plots.map((p, i) =>
        i === index
          ? {
              ...p,
              progressMs: nextProgress,
              lastTickAt: now,
              wateredCount: p.wateredCount + 1,
              lastWateredAt: now,
              matureAnnounced: becameMature ? true : p.matureAnnounced,
            }
          : p,
      );
      commit({ ...cur, plots, totalWatered: cur.totalWatered + 1 });

      setWateringPlot(index);
      window.clearTimeout(timers.current.water);
      timers.current.water = window.setTimeout(() => setWateringPlot(null), 1100);
      cbRef.current.onWater?.(index);

      if (becameMature) {
        setBloomingPlot(index);
        window.clearTimeout(timers.current.bloom);
        timers.current.bloom = window.setTimeout(() => setBloomingPlot(null), 1600);
        cbRef.current.onMature?.(plot.plantId, Boolean(def.rare), index);
      }
      return true;
    },
    [commit],
  );

  const fertilise = useCallback(
    (index: number) => {
      const cur = ref.current;
      const plot = cur.plots[index];
      if (!plot || !plot.plantId) return false;
      const def = PLANTS[plot.plantId];
      if (plot.progressMs >= def.growMs) return false;

      const now = Date.now();
      const boost = Math.round(def.growMs * 0.5);
      const nextProgress = Math.min(def.growMs, plot.progressMs + boost);
      const becameMature = nextProgress >= def.growMs && !plot.matureAnnounced;

      const plots = cur.plots.map((p, i) =>
        i === index
          ? {
              ...p,
              progressMs: nextProgress,
              lastTickAt: now,
              fertilised: true,
              matureAnnounced: becameMature ? true : p.matureAnnounced,
            }
          : p,
      );
      commit({ ...cur, plots, totalFertilised: (cur.totalFertilised ?? 0) + 1 });

      setFertilisingPlot(index);
      window.clearTimeout(timers.current.fert);
      timers.current.fert = window.setTimeout(() => setFertilisingPlot(null), 1100);
      cbRef.current.onFertilise?.(index);

      if (becameMature) {
        setBloomingPlot(index);
        window.clearTimeout(timers.current.bloom);
        timers.current.bloom = window.setTimeout(() => setBloomingPlot(null), 1600);
        cbRef.current.onMature?.(plot.plantId, Boolean(def.rare), index);
      }
      return true;
    },
    [commit],
  );

  const harvest = useCallback(
    (index: number) => {
      const cur = ref.current;
      const plot = cur.plots[index];
      if (!plot || !plot.plantId) return null;
      const def = PLANTS[plot.plantId];
      if (getGrowthStage(plot) < 3) return null;

      const id = plot.plantId;
      const isNew = !cur.discovered.includes(id);
      const isRare = Boolean(def.rare);
      const plots = cur.plots.map((p, i) => (i === index ? emptyPlot(index) : p));
      const nextTotal = cur.totalHarvested + 1;
      const next: GardenState = {
        ...cur,
        plots,
        harvested: { ...cur.harvested, [id]: (cur.harvested[id] ?? 0) + 1 },
        totalHarvested: nextTotal,
        discovered: isNew ? [...cur.discovered, id] : cur.discovered,
        rareFound: isRare && !cur.rareFound.includes(id) ? [...cur.rareFound, id] : cur.rareFound,
      };
      commit(next);

      worldEvents.emit('plant.harvested', { plantId: id, totalHarvested: nextTotal, rare: isRare });
      if (isNew) {
        worldEvents.emit('plant.discovered', { plantId: id, name: def.name, emoji: def.emoji, rare: isRare });
      }
      cbRef.current.onHarvest?.(id, isRare, isNew, index);
      return id;
    },
    [commit],
  );

  const claimDailySurprise = useCallback(() => {
    const today = getTodayKey();
    const cur = ref.current;
    if (cur.lastDailyAt === today) return null;
    const pool: PlantId[] = ['rainbowtulip', 'crystalrose', 'wishdandelion', 'stargazer', 'sakurabell', 'nightlotus'];
    const gift = pool[Math.floor(Math.random() * pool.length)];
    const def = PLANTS[gift];
    const isNew = !cur.discovered.includes(gift);
    const next: GardenState = {
      ...cur,
      lastDailyAt: today,
      harvested: { ...cur.harvested, [gift]: (cur.harvested[gift] ?? 0) + 1 },
      totalHarvested: cur.totalHarvested + 1,
      discovered: isNew ? [...cur.discovered, gift] : cur.discovered,
      rareFound: def.rare && !cur.rareFound.includes(gift) ? [...cur.rareFound, gift] : cur.rareFound,
    };
    commit(next);
    worldEvents.emit('garden.daily', { reward: def.name, emoji: def.emoji });
    if (isNew) worldEvents.emit('plant.discovered', { plantId: gift, name: def.name, emoji: def.emoji, rare: Boolean(def.rare) });
    cbRef.current.onDaily?.(def.name, def.emoji);
    return def;
  }, [commit]);

  const resetGarden = useCallback(() => {
    repo.reset();
    commit(emptyGarden());
  }, [repo, commit]);

  const readyCount = garden.plots.filter((p) => p.plantId && getGrowthStage(p) === 3).length;
  const activePlants = garden.plots.filter((p) => p.plantId !== null);
  const glowingMatureCount = garden.plots.filter(
    (p) => p.plantId && PLANTS[p.plantId].glows && getGrowthStage(p) >= 2,
  ).length;
  const dailyAvailable = garden.lastDailyAt !== getTodayKey();

  return {
    garden,
    readyCount,
    activePlants,
    glowingMatureCount,
    dailyAvailable,
    wateringPlot,
    fertilisingPlot,
    bloomingPlot,
    plant,
    water,
    fertilise,
    harvest,
    claimDailySurprise,
    resetGarden,
  };
}
