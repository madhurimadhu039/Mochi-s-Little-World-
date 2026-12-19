import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_OUTFIT, WARDROBE_ITEMS, itemKey } from '../data/wardrobe';
import { worldEvents } from '../services/worldEvents';
import type { Outfit, OutfitPreset, UnlockContext, WardrobeSlot, WardrobeState } from '../types';
import { emptyWardrobe, type SimpleRepository } from '../services/localWorld';

export function useWardrobe(
  repo: SimpleRepository<WardrobeState>,
  ctx: UnlockContext,
  onNewUnlock?: (name: string, icon: string) => void,
) {
  const [state, setState] = useState<WardrobeState>(() => repo.load());
  const ref = useRef(state);
  ref.current = state;
  const initialized = useRef(false);
  const unlockCb = useRef(onNewUnlock);
  unlockCb.current = onNewUnlock;

  const unlockedKeys = useMemo(() => {
    const set = new Set<string>();
    for (const item of WARDROBE_ITEMS) {
      if (item.isUnlocked(ctx)) set.add(itemKey(item));
    }
    return set;
  }, [ctx]);

  const commit = useCallback(
    (next: WardrobeState) => {
      ref.current = next;
      setState(next);
      repo.save(next);
    },
    [repo],
  );

  // Detect freshly unlocked items and announce via worldEvents + toast.
  useEffect(() => {
    const allUnlocked = Array.from(unlockedKeys);
    if (!initialized.current) {
      initialized.current = true;
      if (ref.current.seenUnlocked.length === 0) {
        commit({ ...ref.current, seenUnlocked: allUnlocked });
      }
      return;
    }
    const brandNew = WARDROBE_ITEMS.filter(
      (i) => i.id !== 'none' && unlockedKeys.has(itemKey(i)) && !ref.current.seenUnlocked.includes(itemKey(i)),
    );
    if (brandNew.length > 0) {
      const nextSeen = Array.from(new Set([...ref.current.seenUnlocked, ...allUnlocked]));
      commit({ ...ref.current, seenUnlocked: nextSeen });
      brandNew.forEach((b) =>
        worldEvents.emit('outfit.unlocked', { itemKey: itemKey(b), name: b.name, icon: b.icon }),
      );
      unlockCb.current?.(brandNew[0].name, brandNew[0].icon);
    }
  }, [unlockedKeys, commit]);

  const applyOutfit = useCallback(
    (outfit: Outfit) => {
      commit({ ...ref.current, equipped: { ...DEFAULT_OUTFIT, ...outfit } });
      worldEvents.emit('outfit.applied', {});
    },
    [commit],
  );

  const setSlot = useCallback(
    (slot: WardrobeSlot, id: string) => {
      commit({
        ...ref.current,
        equipped: { ...ref.current.equipped, [slot]: id },
      });
    },
    [commit],
  );

  const resetOutfit = useCallback(() => {
    commit({ ...ref.current, equipped: { ...DEFAULT_OUTFIT } });
  }, [commit]);

  const savePreset = useCallback(
    (name: string, outfit: Outfit) => {
      const clean = name.trim().slice(0, 28) || 'Cozy Look';
      const preset: OutfitPreset = {
        id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: clean,
        outfit: { ...DEFAULT_OUTFIT, ...outfit },
      };
      const cur = ref.current.presets ?? [];
      commit({ ...ref.current, presets: [...cur.slice(-11), preset] });
      return preset;
    },
    [commit],
  );

  const renamePreset = useCallback(
    (id: string, name: string) => {
      const clean = name.trim().slice(0, 28);
      if (!clean) return;
      const presets = (ref.current.presets ?? []).map((p) => (p.id === id ? { ...p, name: clean } : p));
      commit({ ...ref.current, presets });
    },
    [commit],
  );

  const deletePreset = useCallback(
    (id: string) => {
      const presets = (ref.current.presets ?? []).filter((p) => p.id !== id);
      commit({ ...ref.current, presets });
    },
    [commit],
  );

  const totalUnlockedCount = WARDROBE_ITEMS.filter((i) => i.id !== 'none' && unlockedKeys.has(itemKey(i))).length;
  const totalSelectableCount = WARDROBE_ITEMS.filter((i) => i.id !== 'none').length;

  return {
    outfit: state.equipped,
    presets: state.presets ?? [],
    unlockedKeys,
    totalUnlockedCount,
    totalSelectableCount,
    applyOutfit,
    setSlot,
    resetOutfit,
    savePreset,
    renamePreset,
    deletePreset,
    resetAll: () => {
      repo.reset();
      commit({ ...emptyWardrobe(), presets: [] });
    },
  };
}
