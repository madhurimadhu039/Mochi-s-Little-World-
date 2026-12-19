import { emptyGarden } from '../data/garden';
import { emptyFriends } from '../data/friends';
import { DEFAULT_OUTFIT } from '../data/wardrobe';
import type { FriendsState, GardenState, WardrobeState } from '../types';

const GARDEN_KEY = 'mochis-little-world:garden:v1';
const WARDROBE_KEY = 'mochis-little-world:wardrobe:v1';
const FRIENDS_KEY = 'mochis-little-world:friends:v1';

export interface SimpleRepository<T> {
  load(): T;
  save(state: T): void;
  reset(): void;
}

function makeLocalRepo<T>(key: string, empty: () => T, merge: (parsed: Partial<T>) => T): SimpleRepository<T> {
  return {
    load() {
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return empty();
        const parsed = JSON.parse(raw) as Partial<T>;
        if (!parsed || typeof parsed !== 'object') return empty();
        return merge(parsed);
      } catch {
        return empty();
      }
    },
    save(state) {
      try {
        window.localStorage.setItem(key, JSON.stringify(state));
      } catch {
        /* storage unavailable: keep working in memory */
      }
    },
    reset() {
      try {
        window.localStorage.removeItem(key);
      } catch {
        /* ignore */
      }
    },
  };
}

export const localGardenRepository = makeLocalRepo<GardenState>(
  GARDEN_KEY,
  emptyGarden,
  (p) => {
    const base = emptyGarden();
    return {
      ...base,
      ...p,
      plots: Array.isArray(p.plots) && p.plots.length === base.plots.length
        ? p.plots.map((pl, i) => ({ ...base.plots[i], ...pl, index: i }))
        : base.plots,
      harvested: p.harvested ?? {},
      rareFound: Array.isArray(p.rareFound) ? p.rareFound : [],
      discovered: Array.isArray(p.discovered) ? p.discovered : [],
    };
  },
);

export const emptyWardrobe = (): WardrobeState => ({
  equipped: { ...DEFAULT_OUTFIT },
  seenUnlocked: [],
});

export const localWardrobeRepository = makeLocalRepo<WardrobeState>(
  WARDROBE_KEY,
  emptyWardrobe,
  (p) => ({
    equipped: { ...DEFAULT_OUTFIT, ...(p.equipped ?? {}) },
    seenUnlocked: Array.isArray(p.seenUnlocked) ? p.seenUnlocked : [],
  }),
);

export const localFriendsRepository = makeLocalRepo<FriendsState>(
  FRIENDS_KEY,
  emptyFriends,
  (p) => {
    const base = emptyFriends();
    const merged = { ...base.friends };
    for (const id of Object.keys(base.friends) as Array<keyof typeof base.friends>) {
      if (p.friends?.[id]) merged[id] = { ...base.friends[id], ...p.friends[id] };
    }
    return {
      friends: merged,
      visiting: Array.isArray(p.visiting)
        ? p.visiting.filter((id): id is keyof typeof base.friends => id in base.friends)
        : base.visiting,
    };
  },
);
