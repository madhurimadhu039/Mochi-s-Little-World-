import { useCallback, useEffect, useRef, useState } from 'react';
import { emptyScrapbook, scrapbookRepository } from './storage';
import { worldEvents } from '../../services/worldEvents';
import type { MemoryCard, MemoryCategory, ScrapbookState } from './types';

export function useScrapbook(seed: {
  achievementsCount: number;
  plantsDiscovered: number;
  friendsMet: number;
  rarePlants: number;
}) {
  const [scrapbook, setScrapbook] = useState<ScrapbookState>(() => scrapbookRepository.load());
  const ref = useRef(scrapbook);
  ref.current = scrapbook;

  const commit = useCallback((next: ScrapbookState) => {
    ref.current = next;
    setScrapbook(next);
    scrapbookRepository.save(next);
  }, []);

  const addMemory = useCallback((
    key: string,
    category: MemoryCategory,
    title: string,
    detail: string,
    emoji: string,
    rare = false,
  ) => {
    const cur = ref.current;
    if (cur.memories.some((m) => m.id === key)) return;
    const card: MemoryCard = {
      id: key,
      category,
      title,
      detail,
      emoji,
      sticker: rare ? '🌟' : '💖',
      rare,
      favorite: false,
      note: '',
      at: Date.now(),
    };
    commit({ ...cur, memories: [card, ...cur.memories].slice(0, 120) });
  }, [commit]);

  // Safe one-time backfill for progress that already existed before Scrapbook was opened.
  useEffect(() => {
    if (ref.current.backfilled) return;
    const additions: MemoryCard[] = [];
    const now = Date.now();
    if (seed.achievementsCount > 0) {
      additions.push({
        id: 'backfill-ach', category: 'achievement', title: 'Early Adventures',
        detail: `Already unlocked ${seed.achievementsCount} achievement(s)!`, emoji: '🏆', sticker: '⭐',
        favorite: false, note: '', at: now,
      });
    }
    if (seed.plantsDiscovered > 0) {
      additions.push({
        id: 'backfill-garden', category: 'garden', title: 'First Blooms',
        detail: `Already discovered ${seed.plantsDiscovered} garden plant(s).`, emoji: '🌱', sticker: '🌼',
        rare: seed.rarePlants > 0, favorite: false, note: '', at: now,
      });
    }
    if (seed.friendsMet > 0) {
      additions.push({
        id: 'backfill-friends', category: 'friends', title: 'First Sky Friends',
        detail: `Met ${seed.friendsMet} companion(s) on the floating island.`, emoji: '🐾', sticker: '💕',
        favorite: false, note: '', at: now,
      });
    }
    commit({ memories: [...additions, ...ref.current.memories], backfilled: true });
  }, [seed.achievementsCount, seed.plantsDiscovered, seed.friendsMet, seed.rarePlants, commit]);

  // Subscribe to all worldEvents across every feature!
  useEffect(() => {
    const offs = [
      worldEvents.on('plant.discovered', (e) =>
        addMemory(`plant-${e.plantId}`, 'garden', `Discovered ${e.name}`, e.rare ? 'A rare magical bloom appeared!' : 'Added a brand-new plant to the garden book.', e.emoji, e.rare)),
      worldEvents.on('garden.daily', (e) =>
        addMemory(`gdaily-${Date.now()}`, 'garden', 'Daily Garden Surprise', `Received a lovely ${e.reward}!`, e.emoji, true)),
      worldEvents.on('outfit.unlocked', (e) =>
        addMemory(`outfit-${e.itemKey}`, 'wardrobe', `Unlocked ${e.name}`, 'A fresh accessory joined Mochi’s wardrobe!', e.icon)),
      worldEvents.on('friend.met', (e) =>
        addMemory(`friend-${e.friendId}`, 'friends', `Met ${e.name}!`, e.rare ? 'A rare visitor stopped by the island!' : 'A new tiny companion visited Mochi.', e.emoji, e.rare)),
      worldEvents.on('friend.levelUp', (e) =>
        addMemory(`flvl-${e.friendId}-${e.level}`, 'friends', `${e.name} Lv.${e.level}`, `Reached "${e.title}" friendship!`, e.emoji, e.level >= 4)),
      worldEvents.on('fish.caught', (e) => {
        if (e.isNew || e.rarity === 'legendary' || e.rarity === 'epic') {
          addMemory(`fish-${e.fishId}`, 'fishing', `Caught ${e.name}`, `${e.rarity.toUpperCase()} pond discovery!`, e.emoji, e.rarity !== 'common');
        }
      }),
      worldEvents.on('dream.islandExplored', (e) =>
        addMemory(`dream-${e.islandId}`, 'dream', `Explored ${e.name}`, 'Crossed a rainbow bridge in the Dream World!', e.emoji, true)),
      worldEvents.on('dream.discovery', (e) => {
        if (e.rare) {
          addMemory(`ddisc-${e.id}`, 'dream', `Dream Find: ${e.name}`, 'Uncovered a shimmering dream treasure!', e.emoji, true);
        }
      }),
      worldEvents.on('furniture.unlocked', (e) =>
        addMemory(`furn-${e.itemId}`, 'home', `Unlocked ${e.name}`, 'New cozy decor for Mochi’s Tiny Home!', e.icon)),
      worldEvents.on('adventure.completed', (e) =>
        addMemory(`adv-${e.activityId}-${Date.now()}`, 'adventure', e.activityName, `Scored ${e.score} and earned +${e.xpEarned} Friendship XP!`, e.emoji)),
      worldEvents.on('achievement.unlocked', (e) =>
        addMemory(`ach-${e.id}`, 'achievement', `Achievement: ${e.title}`, 'Another sparkly milestone completed!', e.icon, true)),
      worldEvents.on('arcade.gameFinished', (e) => {
        if (e.isNewBest || e.starsEarned >= 3) {
          addMemory(
            `arc-${e.gameId}-${e.score}`,
            'adventure',
            `${e.gameName}: ${e.score} pts`,
            e.isNewBest ? `New high score! Earned ${e.starsEarned} star(s)!` : `Earned 3 stars in Mochi’s Arcade!`,
            e.emoji,
            e.starsEarned >= 3,
          );
        }
      }),
      worldEvents.on('arcade.milestone', (e) =>
        addMemory(`arcm-${e.id}`, 'achievement', `Arcade: ${e.title}`, 'Secret arcade milestone unlocked!', e.icon, true)),
    ];
    return () => offs.forEach((off) => off());
  }, [addMemory]);

  const toggleFavorite = useCallback((id: string) => {
    commit({
      ...ref.current,
      memories: ref.current.memories.map((m) => (m.id === id ? { ...m, favorite: !m.favorite } : m)),
    });
  }, [commit]);

  const updateNote = useCallback((id: string, note: string) => {
    commit({
      ...ref.current,
      memories: ref.current.memories.map((m) => (m.id === id ? { ...m, note: note.slice(0, 240) } : m)),
    });
  }, [commit]);

  const updateSticker = useCallback((id: string, sticker: string) => {
    commit({
      ...ref.current,
      memories: ref.current.memories.map((m) => (m.id === id ? { ...m, sticker } : m)),
    });
  }, [commit]);

  const resetScrapbook = useCallback(() => {
    scrapbookRepository.reset();
    commit(emptyScrapbook());
  }, [commit]);

  return { scrapbook, toggleFavorite, updateNote, updateSticker, resetScrapbook };
}
