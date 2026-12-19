import { useCallback, useRef, useState } from 'react';
import { FISH_CATALOG, POND_DECORS, emptyFishing } from './data';
import { fishingRepository } from './storage';
import { worldEvents } from '../../services/worldEvents';
import { getTodayKey } from '../../shared/storage';
import type { BaitId, FishDef, FishingState, RodId } from './types';
import type { TimeOfDay } from '../../types';

export function pickCatch(quality: 'good' | 'perfect', time: TimeOfDay, bait: BaitId, rod: RodId): FishDef {
  const available = FISH_CATALOG.filter((f) => !f.nightOnly || time === 'night');
  const r = Math.random();
  const rareBoost = (bait === 'starflake' ? 0.14 : bait === 'glowworm' ? 0.08 : 0) + (rod === 'starlight' ? 0.1 : 0);

  let pool: FishDef[];
  if (quality === 'perfect' && r < 0.22 + rareBoost) {
    pool = available.filter((f) => f.rarity === 'legendary');
  } else if (quality === 'perfect' && r < 0.62 + rareBoost) {
    pool = available.filter((f) => f.rarity === 'epic');
  } else if (r < 0.42 + rareBoost) {
    pool = available.filter((f) => f.rarity === 'rare');
  } else {
    pool = available.filter((f) => f.rarity === 'common');
  }
  if (!pool.length) pool = available;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function useFishing() {
  const [fishing, setFishing] = useState<FishingState>(() => fishingRepository.load());
  const ref = useRef(fishing);
  ref.current = fishing;

  const commit = useCallback((next: FishingState) => {
    const decors = new Set(next.decorations);
    for (const d of POND_DECORS) {
      if (!decors.has(d.id) && next.totalCaught >= d.needCaught) {
        decors.add(d.id);
        worldEvents.emit('pond.decorUnlocked', { decorId: d.id, name: d.name, emoji: d.emoji });
      }
    }
    const finalState = { ...next, decorations: Array.from(decors) };
    ref.current = finalState;
    setFishing(finalState);
    fishingRepository.save(finalState);
  }, []);

  const recordCatch = useCallback((fish: FishDef) => {
    const cur = ref.current;
    const isNew = !cur.discovered.includes(fish.id);
    commit({
      ...cur,
      caught: { ...cur.caught, [fish.id]: (cur.caught[fish.id] ?? 0) + 1 },
      discovered: isNew ? [...cur.discovered, fish.id] : cur.discovered,
      totalCaught: cur.totalCaught + 1,
    });
    worldEvents.emit('fish.caught', {
      fishId: fish.id,
      name: fish.name,
      emoji: fish.emoji,
      rarity: fish.rarity,
      isNew,
      nightOnly: fish.nightOnly,
    });
    return isNew;
  }, [commit]);

  const setRod = useCallback((selectedRod: RodId) => commit({ ...ref.current, selectedRod }), [commit]);
  const setBait = useCallback((selectedBait: BaitId) => commit({ ...ref.current, selectedBait }), [commit]);

  const claimDailyFishing = useCallback((time: TimeOfDay) => {
    const today = getTodayKey();
    if (ref.current.lastDailyAt === today) return null;
    const gift = pickCatch('perfect', time, 'starflake', 'starlight');
    commit({ ...ref.current, lastDailyAt: today });
    recordCatch(gift);
    return gift;
  }, [commit, recordCatch]);

  const resetFishing = useCallback(() => {
    fishingRepository.reset();
    commit(emptyFishing());
  }, [commit]);

  return {
    fishing,
    dailyAvailable: fishing.lastDailyAt !== getTodayKey(),
    recordCatch,
    setRod,
    setBait,
    claimDailyFishing,
    resetFishing,
  };
}
