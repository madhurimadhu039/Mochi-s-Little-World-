import { useCallback, useRef, useState } from 'react';
import { DREAM_ISLANDS, emptyDream } from './data';
import { dreamRepository } from './storage';
import { worldEvents } from '../../services/worldEvents';
import type { DreamIslandId, DreamObject, DreamState } from './types';

export function useDream() {
  const [dream, setDream] = useState<DreamState>(() => dreamRepository.load());
  const ref = useRef(dream);
  ref.current = dream;

  const commit = useCallback((next: DreamState) => {
    ref.current = next;
    setDream(next);
    dreamRepository.save(next);
  }, []);

  const travelTo = useCallback((islandId: DreamIslandId) => {
    const def = DREAM_ISLANDS.find((i) => i.id === islandId);
    if (!def || ref.current.stars < def.needStars) return false;
    const isNew = !ref.current.exploredIslands.includes(islandId);
    commit({
      ...ref.current,
      currentIsland: islandId,
      exploredIslands: isNew ? [...ref.current.exploredIslands, islandId] : ref.current.exploredIslands,
    });
    if (isNew) {
      worldEvents.emit('dream.islandExplored', { islandId, name: def.name, emoji: def.icon });
    }
    return true;
  }, [commit]);

  const interactObject = useCallback((obj: DreamObject, islandId: DreamIslandId) => {
    const cur = ref.current;
    const firstTime = !cur.collectedObjects.includes(obj.id);
    if (!firstTime) return { firstTime: false, stars: 0 };
    const nextStars = cur.stars + obj.stars;
    const discoveries = obj.rare && !cur.discoveries.includes(obj.label)
      ? [...cur.discoveries, obj.label]
      : cur.discoveries;
    commit({
      ...cur,
      stars: nextStars,
      collectedObjects: [...cur.collectedObjects, obj.id],
      discoveries,
    });
    worldEvents.emit('dream.starCollected', { totalStars: nextStars, islandId });
    worldEvents.emit('dream.discovery', { id: obj.id, name: obj.label, emoji: obj.emoji, rare: obj.rare });
    return { firstTime: true, stars: obj.stars };
  }, [commit]);

  const winConstellation = useCallback(() => {
    const nextStars = ref.current.stars + 2;
    commit({
      ...ref.current,
      stars: nextStars,
      constellationsWon: ref.current.constellationsWon + 1,
    });
    worldEvents.emit('dream.starCollected', { totalStars: nextStars, islandId: ref.current.currentIsland });
  }, [commit]);

  const resetDream = useCallback(() => {
    dreamRepository.reset();
    commit(emptyDream());
  }, [commit]);

  return { dream, travelTo, interactObject, winConstellation, resetDream };
}
