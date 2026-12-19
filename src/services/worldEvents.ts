/**
 * Central, strongly-typed, zero-dependency event bus connecting all 8 world features
 * without introducing circular imports.
 */
export interface WorldEventMap {
  'plant.planted': { plantId: string; rare: boolean; seasonal?: boolean; night?: boolean };
  'plant.harvested': { plantId: string; totalHarvested: number; rare: boolean };
  'plant.discovered': { plantId: string; name: string; emoji: string; rare: boolean };
  'garden.daily': { reward: string; emoji: string };
  'outfit.unlocked': { itemKey: string; name: string; icon: string };
  'outfit.applied': { name?: string };
  'friend.met': { friendId: string; name: string; emoji: string; rare?: boolean };
  'friend.levelUp': { friendId: string; name: string; emoji: string; level: number; title: string };
  'fish.caught': { fishId: string; name: string; emoji: string; rarity: 'common' | 'rare' | 'epic' | 'legendary'; isNew: boolean; nightOnly?: boolean };
  'pond.decorUnlocked': { decorId: string; name: string; emoji: string };
  'dream.islandExplored': { islandId: string; name: string; emoji: string };
  'dream.starCollected': { totalStars: number; islandId: string };
  'dream.discovery': { id: string; name: string; emoji: string; rare?: boolean };
  'furniture.unlocked': { itemId: string; name: string; icon: string };
  'home.layoutSaved': { name: string };
  'adventure.completed': { activityId: string; activityName: string; companions: string[]; score: number; xpEarned: number; emoji: string };
  'achievement.unlocked': { id: string; title: string; icon: string };
  'arcade.gameFinished': { gameId: string; gameName: string; score: number; isNewBest: boolean; emoji: string; starsEarned: number };
  'arcade.milestone': { id: string; title: string; icon: string };
}

export type WorldEventName = keyof WorldEventMap;
type Listener<K extends WorldEventName> = (payload: WorldEventMap[K]) => void;

class WorldEventBus {
  private listeners = new Map<string, Set<(payload: unknown) => void>>();

  on<K extends WorldEventName>(event: K, fn: Listener<K>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    const wrapped = fn as (payload: unknown) => void;
    set.add(wrapped);
    return () => {
      set?.delete(wrapped);
    };
  }

  emit<K extends WorldEventName>(event: K, payload: WorldEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    set.forEach((fn) => {
      try {
        fn(payload);
      } catch {
        /* isolate subscriber errors so one listener never breaks the world */
      }
    });
  }
}

export const worldEvents = new WorldEventBus();
