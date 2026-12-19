export type Mood = 'idle' | 'surprised' | 'laugh' | 'angry' | 'sleep' | 'happy' | 'hatshock' | 'yawn';
export type Action = 'none' | 'poke' | 'tickle' | 'puff' | 'dance' | 'jump' | 'hatpop' | 'hiccup' | 'wiggle';
export type TimeOfDay = 'day' | 'sunset' | 'night';
export type Weather = 'sunny' | 'rain' | 'snow';

export type InteractionKind =
  | 'poke' | 'tickle' | 'angry' | 'sleep' | 'wake' | 'hatOn' | 'hatOff'
  | 'hatClick' | 'dance' | 'jump' | 'random';

export type SecretId =
  | 'cloudhouse' | 'windmill' | 'balloon' | 'mushroom' | 'duck'
  | 'star' | 'celestial' | 'door' | 'butterfly' | 'goldflower';

export interface Progress {
  total: number;
  counts: Partial<Record<InteractionKind, number>>;
  weathers: Weather[];
  times: TimeOfDay[];
  secrets: SecretId[];
  unlocked: string[];
}

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  hint: string;
  test: (p: Progress) => boolean;
}

/* ---------- Expansion: Magical Garden ---------- */
export type PlantId =
  | 'cloudbloom'
  | 'sunpetal'
  | 'glowcap'
  | 'starfern'
  | 'bonsai'
  | 'moonorchid'
  | 'rainbowtulip'
  | 'crystalrose'
  | 'wishdandelion'
  | 'sakurabell'
  | 'sunmelon'
  | 'ambermaple'
  | 'frostberry'
  | 'nightlotus'
  | 'dewdropfern'
  | 'cloudberry'
  | 'stargazer';

export type SeedId =
  | Exclude<PlantId, 'rainbowtulip' | 'crystalrose' | 'wishdandelion' | 'stargazer'>
  | 'mystery';
export type PlantCategory = 'flower' | 'mushroom' | 'tree' | 'glowing' | 'rare';
export type GrowthStage = 0 | 1 | 2 | 3;

export interface PlantDef {
  id: PlantId;
  name: string;
  emoji: string;
  category: PlantCategory;
  rare?: boolean;
  glows?: boolean;
  nightOnly?: boolean;
  season?: 'spring' | 'summer' | 'autumn' | 'winter';
  hint?: string;
  description: string;
  growMs: number;
  petal: string;
  accent: string;
  attracts: 'butterfly' | 'firefly' | 'both';
}

export interface GardenPlot {
  index: number;
  plantId: PlantId | null;
  plantedAt: number | null;
  /** Elapsed virtual growth progress in ms (includes watering/fertiliser bonuses). */
  progressMs: number;
  /** Timestamp of the last growth tick so offline/refresh progress works smoothly. */
  lastTickAt: number | null;
  wateredCount: number;
  lastWateredAt: number | null;
  fertilised?: boolean;
  matureAnnounced: boolean;
}

export interface GardenState {
  plots: GardenPlot[];
  harvested: Partial<Record<PlantId, number>>;
  totalPlanted: number;
  totalHarvested: number;
  totalWatered: number;
  totalFertilised?: number;
  rareFound: PlantId[];
  discovered: PlantId[];
  lastDailyAt?: string | null;
  decorations?: string[];
}

/* ---------- Expansion: Mochi's Wardrobe ---------- */
export type WardrobeSlot = 'hat' | 'glasses' | 'costume' | 'wings' | 'accessory' | 'shoes' | 'effect';
export type SeasonTag = 'classic' | 'spring' | 'summer' | 'autumn' | 'winter' | 'fantasy';

export interface Outfit {
  hat: string;
  glasses: string;
  costume: string;
  wings: string;
  accessory: string;
  shoes?: string;
  effect?: string;
}

export interface OutfitPreset {
  id: string;
  name: string;
  outfit: Outfit;
}

export interface UnlockContext {
  progress: Progress;
  garden: GardenState;
  totalFriendshipLevel: number;
  fishingCount?: number;
  dreamStars?: number;
  dreamIslands?: number;
  adventureCount?: number;
  friendsMet?: number;
}

export interface WardrobeItem {
  id: string;
  slot: WardrobeSlot;
  name: string;
  icon: string;
  season: SeasonTag;
  description: string;
  unlockHint: string;
  isUnlocked: (ctx: UnlockContext) => boolean;
}

export interface WardrobeState {
  equipped: Outfit;
  seenUnlocked: string[];
  presets?: OutfitPreset[];
}

/* ---------- Expansion: Tiny Creature Friends ---------- */
export type FriendId = 'pip' | 'bramble' | 'nori' | 'luma' | 'pebble' | 'yuzu' | 'clover' | 'miso';
export type FriendMood = 'idle' | 'happy' | 'surprised' | 'sleepy' | 'play';

export interface FriendDef {
  id: FriendId;
  name: string;
  species: string;
  personality: string;
  favoriteNote: string;
  color: string;
  accent: string;
  emoji: string;
  rare?: boolean;
  preferredTime?: TimeOfDay;
  preferredWeather?: Weather;
  /** Coordinates inside the 1000×800 island stage SVG */
  homeX: number;
  homeY: number;
  quotes: Record<'greet' | 'happy' | 'surprised' | 'sleepy' | 'playMochi', string[]>;
}

export interface FriendProgress {
  xp: number;
  interactions: number;
  visits: number;
  lastVisitAt: number;
}

export interface FriendsState {
  friends: Record<FriendId, FriendProgress>;
  visiting: FriendId[];
}

export type ActivePanel =
  | null
  | 'achievements'
  | 'garden'
  | 'wardrobe'
  | 'friends'
  | 'home'
  | 'fishing'
  | 'dream'
  | 'adventures'
  | 'scrapbook'
  | 'arcade'
  | 'menu';
