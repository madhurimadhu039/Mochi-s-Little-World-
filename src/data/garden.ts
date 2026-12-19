import type { GardenPlot, GardenState, GrowthStage, PlantDef, PlantId, SeedId } from '../types';

export const PLOT_COUNT = 6;

export const PLANTS: Record<PlantId, PlantDef> = {
  cloudbloom: {
    id: 'cloudbloom',
    name: 'Cloudbloom',
    emoji: '☁️',
    category: 'flower',
    description: 'Soft sky-blue petals that float like little puffs.',
    growMs: 16000,
    petal: '#9bd2ff',
    accent: '#ffffff',
    attracts: 'butterfly',
  },
  sunpetal: {
    id: 'sunpetal',
    name: 'Sunpetal',
    emoji: '🌼',
    category: 'flower',
    description: 'A cheerful golden daisy loved by island butterflies.',
    growMs: 18000,
    petal: '#ffd86b',
    accent: '#ff9b54',
    attracts: 'butterfly',
  },
  glowcap: {
    id: 'glowcap',
    name: 'Glowcap',
    emoji: '🍄',
    category: 'mushroom',
    glows: true,
    description: 'A cozy lavender mushroom that hums softly at dusk.',
    growMs: 22000,
    petal: '#c8a6ff',
    accent: '#ffefff',
    attracts: 'firefly',
  },
  starfern: {
    id: 'starfern',
    name: 'Starfern',
    emoji: '🌿',
    category: 'glowing',
    glows: true,
    description: 'Bioluminescent fronds dusted with tiny firefly sparks.',
    growMs: 24000,
    petal: '#6ef2d6',
    accent: '#fff59e',
    attracts: 'firefly',
  },
  bonsai: {
    id: 'bonsai',
    name: 'Blossom Bonsai',
    emoji: '🌸',
    category: 'tree',
    description: 'A miniature floating-island tree crowned in pink fluff.',
    growMs: 28000,
    petal: '#ff9ec8',
    accent: '#ffd9ea',
    attracts: 'both',
  },
  moonorchid: {
    id: 'moonorchid',
    name: 'Moon Orchid',
    emoji: '🪻',
    category: 'glowing',
    glows: true,
    description: 'Velvety lilac blossoms that sparkle under starlight.',
    growMs: 26000,
    petal: '#b294ff',
    accent: '#9cf6ff',
    attracts: 'firefly',
  },
  rainbowtulip: {
    id: 'rainbowtulip',
    name: 'Prism Tulip',
    emoji: '🌷',
    category: 'rare',
    rare: true,
    glows: true,
    description: 'A rare surprise tulip shimmering with pastel rainbow light.',
    growMs: 20000,
    petal: '#ff8fd2',
    accent: '#82f2ff',
    attracts: 'both',
  },
  crystalrose: {
    id: 'crystalrose',
    name: 'Aurora Rose',
    emoji: '💎',
    category: 'rare',
    rare: true,
    glows: true,
    description: 'A legendary crystal rose born from cloud mist and wishes.',
    growMs: 22000,
    petal: '#9be7ff',
    accent: '#ffd1f6',
    attracts: 'both',
  },
  wishdandelion: {
    id: 'wishdandelion',
    name: 'Starlight Puff',
    emoji: '✨',
    category: 'rare',
    rare: true,
    glows: true,
    hint: 'Found through Mystery Seeds or lucky planting.',
    description: 'A rare golden dandelion carrying tiny floating wishes.',
    growMs: 20000,
    petal: '#fff08a',
    accent: '#ffffff',
    attracts: 'both',
  },
  sakurabell: {
    id: 'sakurabell',
    name: 'Sakura Bell',
    emoji: '🌸',
    category: 'flower',
    season: 'spring',
    hint: 'Blooms fastest during real Spring!',
    description: 'Ringing pink blossom bells that chime in soft breezes.',
    growMs: 19000,
    petal: '#ffb7d5',
    accent: '#fff0f6',
    attracts: 'butterfly',
  },
  sunmelon: {
    id: 'sunmelon',
    name: 'Sunmelon Puff',
    emoji: '🍉',
    category: 'flower',
    season: 'summer',
    hint: 'Loves real Summer and sunny skies.',
    description: 'Juicy pastel melon bloom warmed by golden sunbeams.',
    growMs: 21000,
    petal: '#ff9090',
    accent: '#90e3a0',
    attracts: 'butterfly',
  },
  ambermaple: {
    id: 'ambermaple',
    name: 'Amber Maple',
    emoji: '🍁',
    category: 'tree',
    season: 'autumn',
    hint: 'Mini tree that glows warm amber in real Autumn.',
    description: 'Tiny crisp-leaf maple fluttering copper petals.',
    growMs: 25000,
    petal: '#ff9c5c',
    accent: '#ffd080',
    attracts: 'both',
  },
  frostberry: {
    id: 'frostberry',
    name: 'Frostberry',
    emoji: '❄️',
    category: 'glowing',
    season: 'winter',
    glows: true,
    hint: 'Shimmers in real Winter or Snow weather!',
    description: 'Icy periwinkle berries sparkling like sugar frost.',
    growMs: 22000,
    petal: '#a5e1ff',
    accent: '#ffffff',
    attracts: 'firefly',
  },
  nightlotus: {
    id: 'nightlotus',
    name: 'Night Lotus',
    emoji: '🪷',
    category: 'glowing',
    glows: true,
    nightOnly: true,
    hint: 'Opens fastest when the island is set to Night.',
    description: 'A luminous twilight lotus cradled by sleepy fireflies.',
    growMs: 24000,
    petal: '#c89eff',
    accent: '#fff6b0',
    attracts: 'firefly',
  },
  dewdropfern: {
    id: 'dewdropfern',
    name: 'Dewdrop Fern',
    emoji: '💧',
    category: 'glowing',
    glows: true,
    hint: 'Thrives during Rain weather!',
    description: 'Curling silver-mint fronds holding singing rain pearls.',
    growMs: 20000,
    petal: '#7ce6ff',
    accent: '#aef7e4',
    attracts: 'both',
  },
  cloudberry: {
    id: 'cloudberry',
    name: 'Cloudberry',
    emoji: '🫐',
    category: 'flower',
    hint: 'Fluffy sweet berries loved by all island companions.',
    description: 'Bouncy pastel-blue berries bursting with sky sweetness.',
    growMs: 17000,
    petal: '#8cb8ff',
    accent: '#ffd6ef',
    attracts: 'butterfly',
  },
  stargazer: {
    id: 'stargazer',
    name: 'Stargazer Lily',
    emoji: '🌠',
    category: 'rare',
    rare: true,
    glows: true,
    nightOnly: true,
    hint: 'Try planting a Mystery Seed at Night or in Rain!',
    description: 'A mythic comet lily that paints tiny constellations overhead.',
    growMs: 26000,
    petal: '#98a6ff',
    accent: '#fff08a',
    attracts: 'both',
  },
};

export const RARE_PLANTS: PlantId[] = ['rainbowtulip', 'crystalrose', 'wishdandelion', 'stargazer'];
export const COMMON_PLANTS: PlantId[] = [
  'cloudbloom', 'sunpetal', 'glowcap', 'starfern', 'bonsai', 'moonorchid',
  'sakurabell', 'sunmelon', 'ambermaple', 'frostberry', 'nightlotus', 'dewdropfern', 'cloudberry',
];

export interface GardenDecorDef {
  id: string;
  name: string;
  emoji: string;
  hint: string;
  check: (g: GardenState) => boolean;
}

export const GARDEN_DECORS: GardenDecorDef[] = [
  { id: 'stepping', name: 'Pebble Path', emoji: '🪨', hint: 'Plant 2 seeds', check: (g) => g.totalPlanted >= 2 },
  { id: 'lamp', name: 'Garden Lamp', emoji: '🏮', hint: 'Water 3 times', check: (g) => g.totalWatered >= 3 },
  { id: 'ladybug', name: 'Tiny Ladybug', emoji: '🐞', hint: 'Harvest 2 plants', check: (g) => g.totalHarvested >= 2 },
  { id: 'fountain', name: 'Cloud Fountain', emoji: '⛲', hint: 'Discover 4 species', check: (g) => g.discovered.length >= 4 },
  { id: 'frog', name: 'Lily Frog', emoji: '🐸', hint: 'Harvest 5 plants', check: (g) => g.totalHarvested >= 5 },
];

export interface SeedOption {
  id: SeedId;
  name: string;
  emoji: string;
  tag: string;
  color: string;
}

export const SEED_OPTIONS: SeedOption[] = [
  { id: 'cloudbloom', name: 'Cloudbloom', emoji: '☁️', tag: 'Flower', color: '#cfe8ff' },
  { id: 'sunpetal', name: 'Sunpetal', emoji: '🌼', tag: 'Flower', color: '#fff0be' },
  { id: 'glowcap', name: 'Glowcap', emoji: '🍄', tag: 'Mushroom', color: '#e6d8ff' },
  { id: 'starfern', name: 'Starfern', emoji: '🌿', tag: 'Glowing', color: '#ccf9ee' },
  { id: 'bonsai', name: 'Bonsai', emoji: '🌸', tag: 'Mini Tree', color: '#ffd9ea' },
  { id: 'moonorchid', name: 'Moon Orchid', emoji: '🪻', tag: 'Glowing', color: '#dfd5ff' },
  { id: 'sakurabell', name: 'Sakura Bell', emoji: '🌷', tag: 'Spring', color: '#ffe1ef' },
  { id: 'sunmelon', name: 'Sunmelon', emoji: '🍉', tag: 'Summer', color: '#ffdede' },
  { id: 'ambermaple', name: 'Amber Maple', emoji: '🍁', tag: 'Autumn', color: '#ffe4cc' },
  { id: 'frostberry', name: 'Frostberry', emoji: '❄️', tag: 'Winter', color: '#daf2ff' },
  { id: 'nightlotus', name: 'Night Lotus', emoji: '🪷', tag: 'Night', color: '#eadbff' },
  { id: 'dewdropfern', name: 'Dewdrop Fern', emoji: '💧', tag: 'Rain', color: '#d4f6ff' },
  { id: 'cloudberry', name: 'Cloudberry', emoji: '🫐', tag: 'Berry', color: '#dce8ff' },
  { id: 'mystery', name: 'Mystery Seed', emoji: '🎁', tag: 'Rare chance!', color: '#ffe5f5' },
];

export const STAGE_LABELS: Record<GrowthStage, string> = {
  0: 'Seed',
  1: 'Sprout',
  2: 'Bud',
  3: 'Ready!',
};

export function rollPlantForSeed(seed: SeedId, ctx?: { time?: 'day' | 'sunset' | 'night'; weather?: 'sunny' | 'rain' | 'snow' }): PlantId {
  const r = Math.random();
  if (seed === 'mystery') {
    if ((ctx?.time === 'night' || ctx?.weather === 'rain') && r < 0.22) return 'stargazer';
    if (r < 0.36) return RARE_PLANTS[Math.floor(Math.random() * RARE_PLANTS.length)];
    return COMMON_PLANTS[Math.floor(Math.random() * COMMON_PLANTS.length)];
  }
  if (r < 0.08) return RARE_PLANTS[Math.floor(Math.random() * RARE_PLANTS.length)];
  return seed;
}

export function getGrowthRatio(plot: GardenPlot): number {
  if (!plot.plantId) return 0;
  const def = PLANTS[plot.plantId];
  return Math.max(0, Math.min(1, plot.progressMs / def.growMs));
}

export function getGrowthStage(plot: GardenPlot): GrowthStage {
  if (!plot.plantId) return 0;
  const ratio = getGrowthRatio(plot);
  if (ratio >= 1) return 3;
  if (ratio >= 0.62) return 2;
  if (ratio >= 0.25) return 1;
  return 0;
}

export const emptyPlot = (index: number): GardenPlot => ({
  index,
  plantId: null,
  plantedAt: null,
  progressMs: 0,
  lastTickAt: null,
  wateredCount: 0,
  lastWateredAt: null,
  fertilised: false,
  matureAnnounced: false,
});

export const emptyGarden = (): GardenState => ({
  plots: Array.from({ length: PLOT_COUNT }, (_, i) => emptyPlot(i)),
  harvested: {},
  totalPlanted: 0,
  totalHarvested: 0,
  totalWatered: 0,
  totalFertilised: 0,
  rareFound: [],
  discovered: [],
  lastDailyAt: null,
  decorations: [],
});
