import { useCallback, useEffect, useRef, useState } from 'react';
import { FURNITURE, emptyHome } from './data';
import { homeRepository } from './storage';
import { worldEvents } from '../../services/worldEvents';
import type { HomeState, MochiHomeMood, RoomThemeId } from './types';

export function useHome(counts: {
  gardenHarvested: number;
  gardenDiscovered: number;
  fishingCaught: number;
  dreamIslands: number;
  dreamStars: number;
  totalFriendshipLevel: number;
}) {
  const [home, setHome] = useState<HomeState>(() => homeRepository.load());
  const ref = useRef(home);
  ref.current = home;

  const commit = useCallback((next: HomeState) => {
    ref.current = next;
    setHome(next);
    homeRepository.save(next);
  }, []);

  // Automatically unlock furniture based on cross-feature progress!
  useEffect(() => {
    const cur = new Set(ref.current.unlockedIds);
    const checks: [string, boolean][] = [
      ['pottedFern', counts.gardenHarvested >= 1],
      ['glowLamp', counts.gardenHarvested >= 3],
      ['bonsaiPot', counts.gardenDiscovered >= 3],
      ['fishBowl', counts.fishingCaught >= 1],
      ['pondLantern', counts.fishingCaught >= 3],
      ['dreamCrystal', counts.dreamIslands >= 1],
      ['moonBed', counts.dreamStars >= 5],
      ['friendPillow', counts.totalFriendshipLevel >= 5],
    ];
    let changed = false;
    for (const [id, ok] of checks) {
      if (ok && !cur.has(id)) {
        cur.add(id);
        changed = true;
        const def = FURNITURE.find((f) => f.id === id);
        if (def) worldEvents.emit('furniture.unlocked', { itemId: id, name: def.name, icon: def.icon });
      }
    }
    if (changed) {
      commit({ ...ref.current, unlockedIds: Array.from(cur) });
    }
  }, [
    counts.gardenHarvested,
    counts.gardenDiscovered,
    counts.fishingCaught,
    counts.dreamIslands,
    counts.dreamStars,
    counts.totalFriendshipLevel,
    commit,
  ]);

  const setTheme = useCallback((theme: RoomThemeId) => {
    commit({ ...ref.current, theme });
  }, [commit]);

  const setPose = useCallback((mochiPose: MochiHomeMood) => {
    commit({ ...ref.current, mochiPose });
  }, [commit]);

  const addItem = useCallback((id: string) => {
    const uid = `f-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const next = {
      ...ref.current,
      items: [...ref.current.items, { uid, id, x: 50, y: 68 }],
    };
    commit(next);
    return uid;
  }, [commit]);

  const moveItem = useCallback((uid: string, x: number, y: number) => {
    const cx = Math.max(8, Math.min(92, x));
    const cy = Math.max(26, Math.min(90, y));
    commit({
      ...ref.current,
      items: ref.current.items.map((it) => (it.uid === uid ? { ...it, x: cx, y: cy } : it)),
    });
  }, [commit]);

  const flipItem = useCallback((uid: string) => {
    commit({
      ...ref.current,
      items: ref.current.items.map((it) => (it.uid === uid ? { ...it, flipped: !it.flipped } : it)),
    });
  }, [commit]);

  const removeItem = useCallback((uid: string) => {
    commit({
      ...ref.current,
      items: ref.current.items.filter((it) => it.uid !== uid),
    });
  }, [commit]);

  const saveLayout = useCallback((name: string) => {
    const clean = name.trim().slice(0, 28) || 'Cozy Room';
    const layout = {
      id: `l-${Date.now()}`,
      name: clean,
      theme: ref.current.theme,
      items: ref.current.items.map((i) => ({ ...i })),
    };
    commit({ ...ref.current, layouts: [...ref.current.layouts.slice(-9), layout] });
    worldEvents.emit('home.layoutSaved', { name: clean });
  }, [commit]);

  const loadLayout = useCallback((id: string) => {
    const found = ref.current.layouts.find((l) => l.id === id);
    if (!found) return;
    commit({ ...ref.current, theme: found.theme, items: found.items.map((i) => ({ ...i })) });
  }, [commit]);

  const deleteLayout = useCallback((id: string) => {
    commit({ ...ref.current, layouts: ref.current.layouts.filter((l) => l.id !== id) });
  }, [commit]);

  const resetHome = useCallback(() => {
    homeRepository.reset();
    commit(emptyHome());
  }, [commit]);

  return {
    home,
    setTheme,
    setPose,
    addItem,
    moveItem,
    flipItem,
    removeItem,
    saveLayout,
    loadLayout,
    deleteLayout,
    resetHome,
  };
}
