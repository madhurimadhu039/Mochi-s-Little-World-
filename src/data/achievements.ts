import type { Achievement } from '../types';

const n = (p: { counts: Partial<Record<string, number>> }, k: string) => p.counts[k] ?? 0;

export const SECRET_TOTAL = 10;

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-poke', icon: '👉', title: 'First Boop', hint: 'Poke Mochi once.', test: (p) => n(p, 'poke') >= 1 },
  { id: 'giggles', icon: '😆', title: 'Giggle Machine', hint: 'Tickle Mochi.', test: (p) => n(p, 'tickle') >= 1 },
  { id: 'grumpy', icon: '😤', title: 'Grumpy Cloud', hint: 'Squish those cheeks.', test: (p) => n(p, 'angry') >= 1 },
  { id: 'dreams', icon: '🌙', title: 'Sweet Dreams', hint: 'Put Mochi to sleep.', test: (p) => n(p, 'sleep') >= 1 },
  { id: 'fancy', icon: '🎩', title: 'Fancy Cloud', hint: 'Give Mochi a hat, then touch it.', test: (p) => n(p, 'hatClick') >= 1 },
  { id: 'party', icon: '💃', title: 'Dance Party', hint: 'Make Mochi dance.', test: (p) => n(p, 'dance') >= 1 },
  { id: 'wizard', icon: '🌦️', title: 'Weather Wizard', hint: 'Try sun, rain and snow.', test: (p) => p.weathers.length >= 3 },
  { id: 'clock', icon: '🌅', title: 'Time Traveller', hint: 'See day, sunset and night.', test: (p) => p.times.length >= 3 },
  { id: 'finder', icon: '🔎', title: 'Secret Finder', hint: 'Find 3 hidden things.', test: (p) => p.secrets.length >= 3 },
  { id: 'explorer', icon: '🗺️', title: 'Island Explorer', hint: 'Find every hidden thing.', test: (p) => p.secrets.length >= SECRET_TOTAL },
  { id: 'fifty', icon: '🏆', title: 'Best Friends', hint: 'Play 50 times.', test: (p) => p.total >= 50 },
];

/** Optional expansion milestones displayed alongside the classic 11 achievements (non-breaking!). */
export interface ExtraMilestone {
  id: string;
  icon: string;
  title: string;
  hint: string;
}
export const EXTRA_MILESTONES: ExtraMilestone[] = [
  { id: 'rare-bloom', icon: '🌷', title: 'Rare Botanist', hint: 'Discover a rare plant in the Magical Garden.' },
  { id: 'angler', icon: '🎣', title: 'Pond Angler', hint: 'Catch 3 magical creatures at the Fishing Pond.' },
  { id: 'dreamer', icon: '🌌', title: 'Dream Traveller', hint: 'Collect 5 Dream Stars in the Dream World.' },
  { id: 'adventurer', icon: '🧭', title: 'Buddy Explorer', hint: 'Complete 2 Companion Adventures.' },
  { id: 'squad', icon: '🐾', title: 'Sky Squad', hint: 'Meet 5 Tiny Creature Friends.' },
  { id: 'arcade-first', icon: '🕹️', title: 'Arcade Rookie', hint: 'Finish any mini-game in Mochi’s Arcade.' },
  { id: 'arcade-ace', icon: '💎', title: 'Secret Arcade Ace', hint: 'Score 3 stars on any mini-game in Mochi’s Arcade.' },
];
