import type { ArcadeGameId, ArcadeGameMeta, ArcadeMilestoneDef, ArcadeState } from './types';

export const ARCADE_GAME_IDS: ArcadeGameId[] = [
  'cloud-hop',
  'star-catcher',
  'fluff-memory',
  'rhythm-tap',
  'garden-whack',
  'bubble-pop',
];

export const ARCADE_GAMES: Record<ArcadeGameId, ArcadeGameMeta> = {
  'cloud-hop': {
    id: 'cloud-hop',
    name: 'Cloud Hop',
    icon: '☁️',
    tagline: 'Dodge storm puffs & snag sky stars!',
    instructions: 'Steer Mochi left and right across three fluffy sky lanes. Collect golden stars (+10) and hearts (+5) while dodging grumpy storm clouds!',
    controls: 'Arrow keys / A & D, swipe/tap lane buttons.',
    starThresholds: [30, 80, 140],
    accent: '#cde8ff',
  },
  'star-catcher': {
    id: 'star-catcher',
    name: 'Star Catcher',
    icon: '🌠',
    tagline: 'Catch falling stars in your basket!',
    instructions: 'Slide Mochi’s cloud basket left and right to catch falling golden stars (+10) and rainbow stars (+25). Chain catches for combo bonuses! 3 misses ends the round.',
    controls: 'Mouse/touch drag, Arrow keys, or A & D.',
    starThresholds: [40, 100, 180],
    accent: '#ffe8b8',
  },
  'fluff-memory': {
    id: 'fluff-memory',
    name: 'Fluff Memory',
    icon: '🃏',
    tagline: 'Match cute pairs of island pals!',
    instructions: 'Flip two cards at a time to uncover matching pairs. Fewer moves and match streaks earn a higher score!',
    controls: 'Click, tap, or Tab + Enter on cards.',
    starThresholds: [40, 90, 130],
    accent: '#f5d9ff',
  },
  'rhythm-tap': {
    id: 'rhythm-tap',
    name: 'Rhythm Tap',
    icon: '🎵',
    tagline: 'Tap pastel notes right on the beat!',
    instructions: 'Press the matching lane when a musical note enters the glowing ring! Perfect hits grant +20 and grow your combo multiplier.',
    controls: 'Keys 1 / 2 / 3 (or A / S / D), or tap the 3 pads.',
    starThresholds: [60, 140, 240],
    accent: '#ffd9ec',
  },
  'garden-whack': {
    id: 'garden-whack',
    name: 'Garden Whack',
    icon: '🍄',
    tagline: 'Boop playful sprouts, spare the snails!',
    instructions: 'Tap bouncing mushrooms (+10) and golden stars (+20) before they duck back down. Leave sleepy snails alone (-5).',
    controls: 'Click/tap plots, or press keys 1–6.',
    starThresholds: [40, 90, 150],
    accent: '#d5f7d9',
  },
  'bubble-pop': {
    id: 'bubble-pop',
    name: 'Bubble Pop',
    icon: '🫧',
    tagline: 'Pop shimmering pastel sky bubbles!',
    instructions: 'Pop drifting bubbles before they float off the top! Golden bubbles give +25 and consecutive pops build a cozy streak bonus.',
    controls: 'Click/tap bubbles, or Space to pop the nearest bubble.',
    starThresholds: [50, 120, 200],
    accent: '#d4f5ff',
  },
};

export const ARCADE_MILESTONES: ArcadeMilestoneDef[] = [
  {
    id: 'arcade-first',
    icon: '🕹️',
    title: 'First Play',
    hint: 'Finish any mini-game in Mochi’s Arcade.',
    test: (s) => s.totalPlays >= 1,
  },
  {
    id: 'arcade-sampler',
    icon: '🎪',
    title: 'Arcade Explorer',
    hint: 'Play all 6 mini-games at least once.',
    test: (s) => ARCADE_GAME_IDS.every((id) => s.records[id].plays >= 1),
  },
  {
    id: 'arcade-stars-6',
    icon: '⭐',
    title: 'Star Collector',
    hint: 'Earn 6 total Arcade stars.',
    test: (s) => s.totalStars >= 6,
  },
  {
    id: 'arcade-stars-15',
    icon: '👑',
    title: 'Fluffy Champion',
    hint: 'Earn 15 total Arcade stars.',
    secret: true,
    test: (s) => s.totalStars >= 15,
  },
  {
    id: 'arcade-ace',
    icon: '💎',
    title: 'Secret Ace',
    hint: 'Score 3 stars on any mini-game.',
    secret: true,
    test: (s) => ARCADE_GAME_IDS.some((id) => s.records[id].bestStars >= 3),
  },
];

/** Compute earned stars (0..3) from score and game thresholds. */
export function computeStars(gameId: ArcadeGameId, score: number): number {
  const [t1, t2, t3] = ARCADE_GAMES[gameId].starThresholds;
  if (score >= t3) return 3;
  if (score >= t2) return 2;
  if (score >= t1) return 1;
  return 0;
}

/** Gentle difficulty scaling factor based on elapsed seconds (1.0 -> 2.15). */
export function difficultyScale(elapsedSec: number, calm: boolean): number {
  const base = Math.min(2.15, 1 + elapsedSec * 0.032);
  return calm ? Math.max(0.65, base * 0.7) : base;
}

/** Score calculation for Fluff Memory win screen. */
export function computeMemoryScore(pairs: number, moves: number, elapsedSec: number): number {
  const efficiency = Math.max(0, (pairs * 3 - moves) * 10);
  const speedBonus = Math.max(0, Math.round(60 - elapsedSec));
  return pairs * 12 + efficiency + speedBonus;
}

/** Score calculation with combo multiplier capped cleanly. */
export function computeComboPoints(base: number, combo: number): number {
  const mult = Math.min(3, 1 + Math.floor(combo / 3) * 0.5);
  return Math.round(base * mult);
}

/** Rhythm hit quality based on distance from target ring (0..100 scale). */
export function judgeRhythmHit(distancePct: number): 'perfect' | 'good' | 'miss' {
  if (distancePct <= 9) return 'perfect';
  if (distancePct <= 20) return 'good';
  return 'miss';
}

export const emptyRecord = () => ({ plays: 0, bestScore: 0, bestStars: 0, lastScore: 0 });

export const emptyArcade = (): ArcadeState => ({
  records: {
    'cloud-hop': emptyRecord(),
    'star-catcher': emptyRecord(),
    'fluff-memory': emptyRecord(),
    'rhythm-tap': emptyRecord(),
    'garden-whack': emptyRecord(),
    'bubble-pop': emptyRecord(),
  },
  totalStars: 0,
  totalPlays: 0,
  unlockedMilestones: [],
});
