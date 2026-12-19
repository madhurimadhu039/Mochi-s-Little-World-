import type { DreamIslandDef, DreamState } from './types';

export const DREAM_ISLANDS: DreamIslandDef[] = [
  {
    id: 'meadow',
    name: 'Cotton Cloud Meadow',
    theme: 'Pastel Dream',
    icon: '☁️',
    bg: 'linear-gradient(160deg, #b8e4ff 0%, #f5c9eb 60%, #ffe6b8 100%)',
    islandColor: '#d9f2ff',
    needStars: 0,
    creature: { name: 'Snooze Lamb', emoji: '🐑', line: 'Baa… every cloud here tastes like vanilla!' },
    objects: [
      { id: 'm-star1', label: 'Floating Star', emoji: '⭐', x: 24, y: 38, stars: 1, message: 'A warm little star hopped into your pocket!' },
      { id: 'm-bell', label: 'Wind Chime', emoji: '🎐', x: 54, y: 28, stars: 1, message: 'Ting-a-ling! Soft lullaby chimes echo across the sky.' },
      { id: 'm-cloud', label: 'Marshmallow Puff', emoji: '🍡', x: 76, y: 52, stars: 1, rare: true, message: 'Rare find! A bouncing dream marshmallow!' },
    ],
  },
  {
    id: 'crystal',
    name: 'Crystal Waterfall Bay',
    theme: 'Shimmering Mist',
    icon: '💎',
    bg: 'linear-gradient(160deg, #8fe6eb 0%, #99b8ff 60%, #dcb8ff 100%)',
    islandColor: '#c4f5f0',
    needStars: 0,
    creature: { name: 'Prism Otter', emoji: '🦦', line: 'Splish! The waterfall sings in rainbows!' },
    objects: [
      { id: 'c-gem', label: 'Aqua Crystal', emoji: '💎', x: 26, y: 52, stars: 1, message: 'It hums a soothing sparkling chord!' },
      { id: 'c-star', label: 'Mist Star', emoji: '🌟', x: 64, y: 30, stars: 2, message: 'Two misty stars swirled out of the spray!' },
      { id: 'c-shell', label: 'Echo Pearl', emoji: '🐚', x: 78, y: 58, stars: 1, rare: true, message: 'Rare find! Listen—it whispers ocean dreams.' },
    ],
  },
  {
    id: 'observatory',
    name: 'Starlight Observatory',
    theme: 'Twilight Wonder',
    icon: '🔭',
    bg: 'linear-gradient(160deg, #2d2c6e 0%, #5a4ba8 55%, #b584d9 100%)',
    islandColor: '#5c529e',
    needStars: 4,
    creature: { name: 'Astral Owl', emoji: '🦉', line: 'Hoo! Tonight’s constellations are extra wiggly!' },
    objects: [
      { id: 'o-scope', label: 'Brass Telescope', emoji: '🔭', x: 28, y: 42, stars: 1, message: 'You spotted a tiny pancake-shaped planet!' },
      { id: 'o-star', label: 'Comet Shard', emoji: '🌠', x: 60, y: 26, stars: 2, rare: true, message: 'Rare discovery! A glowing shard of shooting star!' },
      { id: 'o-orb', label: 'Moon Orb', emoji: '🔮', x: 78, y: 56, stars: 1, message: 'Swirling lavender clouds dance inside the glass.' },
    ],
  },
  {
    id: 'aurora',
    name: 'Aurora Crown Isle',
    theme: 'Sky Sanctuary',
    icon: '🌈',
    bg: 'linear-gradient(160deg, #1e4266 0%, #449e9c 52%, #b58cff 100%)',
    islandColor: '#8ae6e0',
    needStars: 8,
    creature: { name: 'Aurora Unicorn', emoji: '🦄', line: 'Welcome, gentle cloud! The sky crown awaits!' },
    objects: [
      { id: 'a-ribbon', label: 'Aurora Ribbon', emoji: '🎀', x: 22, y: 34, stars: 2, message: 'Glowing silk ribbons drift gently through your paws.' },
      { id: 'a-crown', label: 'Sky Crown Star', emoji: '👑', x: 52, y: 26, stars: 2, rare: true, message: 'Legendary discovery! A crown woven from pure starlight!' },
      { id: 'a-lotus', label: 'Cloud Lotus', emoji: '🪷', x: 76, y: 54, stars: 2, message: 'It blooms with soft shimmering rainbow light!' },
    ],
  },
];

export const emptyDream = (): DreamState => ({
  currentIsland: 'meadow',
  exploredIslands: ['meadow'],
  stars: 0,
  collectedObjects: [],
  discoveries: [],
  constellationsWon: 0,
});
