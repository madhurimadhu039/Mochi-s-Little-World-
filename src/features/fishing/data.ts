import type { BaitId, FishDef, FishingState, PondDecorDef, RodId } from './types';

export const RODS: { id: RodId; name: string; icon: string; bonus: string; need: number }[] = [
  { id: 'twig', name: 'Twig Rod', icon: '🪵', bonus: 'Classic', need: 0 },
  { id: 'cloud', name: 'Cloud Rod', icon: '☁️', bonus: 'Wider sweet spot', need: 3 },
  { id: 'starlight', name: 'Starlight Rod', icon: '✨', bonus: 'Best rare luck', need: 8 },
];

export const BAITS: { id: BaitId; name: string; icon: string; note: string }[] = [
  { id: 'berry', name: 'Cloudberry', icon: '🫐', note: 'Loved by common fish' },
  { id: 'glowworm', name: 'Glow Bug', icon: '🐛', note: 'Draws night & rare fish' },
  { id: 'starflake', name: 'Starflake', icon: '🌟', note: 'Sparkly epic lure' },
];

export const FISH_CATALOG: FishDef[] = [
  { id: 'pebbleMinnow', name: 'Pebble Minnow', emoji: '🐟', rarity: 'common', color: '#8ad2ff', accent: '#ffffff', description: 'A tiny zippy silver-blue swimmer.' },
  { id: 'peachGoldie', name: 'Peach Goldie', emoji: '🐠', rarity: 'common', color: '#ffab85', accent: '#ffe699', description: 'Blows cute heart-shaped bubbles.' },
  { id: 'mintGuppy', name: 'Mint Guppy', emoji: '🐡', rarity: 'common', color: '#8ef0d0', accent: '#dffcf2', description: 'Dances in little lily-pad circles.' },
  { id: 'lilyTadpole', name: 'Lily Tadpole', emoji: '🐸', rarity: 'common', color: '#9ee09e', accent: '#d9f5a8', description: 'Hums lullabies under floating leaves.' },
  { id: 'bootTreasure', name: 'Mossy Boot', emoji: '🥾', rarity: 'common', color: '#c49b76', accent: '#80ba7c', treasure: true, description: 'Full of tiny daisies! What a surprise!' },
  { id: 'rainbowKoi', name: 'Pastel Koi', emoji: '🎏', rarity: 'rare', color: '#ff9ec8', accent: '#ffe17c', description: 'Brings good luck to everyone nearby.' },
  { id: 'cloudJelly', name: 'Cloud Jelly', emoji: '🪼', rarity: 'rare', color: '#c9e8ff', accent: '#f0ccff', description: 'Drifts like a wet little daydream.' },
  { id: 'moonCarp', name: 'Moon Carp', emoji: '🌙', rarity: 'rare', color: '#b5a8ff', accent: '#fff4a8', nightOnly: true, description: 'Only peeks out when the moon is up!' },
  { id: 'bottleNote', name: 'Wish Bottle', emoji: '🍾', rarity: 'rare', color: '#b3f2e8', accent: '#ffe0a8', treasure: true, description: 'A corked bottle holding a tiny star note.' },
  { id: 'auroraRay', name: 'Aurora Ray', emoji: '🦋', rarity: 'epic', color: '#82f5e6', accent: '#b894ff', description: 'Paints shimmering ribbons beneath the ripples.' },
  { id: 'starfishCrown', name: 'Royal Starfish', emoji: '⭐', rarity: 'epic', color: '#ffe16b', accent: '#ff94bd', treasure: true, description: 'A gleaming golden star from the deep pool.' },
  { id: 'nebulaEel', name: 'Nebula Ribbon', emoji: '🌌', rarity: 'epic', color: '#7068d9', accent: '#9cf6ff', nightOnly: true, description: 'Glides silently through starry night water.' },
  { id: 'dreamDragon', name: 'Dewdrop Dragon', emoji: '🐉', rarity: 'legendary', color: '#9cf6ff', accent: '#ff9ad0', description: 'Mythic pastel guardian of Mochi’s pond!' },
  { id: 'treasureChest', name: 'Starlight Chest', emoji: '💎', rarity: 'legendary', color: '#ffd866', accent: '#a8e6ff', treasure: true, description: 'Overflowing with shimmering sky pearls!' },
];

export const POND_DECORS: PondDecorDef[] = [
  { id: 'reeds', name: 'Whisper Reeds', emoji: '🌾', hint: 'Catch 1 fish', needCaught: 1 },
  { id: 'lotus', name: 'Pink Lotus', emoji: '🪷', hint: 'Catch 2 fish', needCaught: 2 },
  { id: 'lantern', name: 'Pond Lantern', emoji: '🏮', hint: 'Catch 4 fish', needCaught: 4 },
  { id: 'koiStatue', name: 'Koi Fountain', emoji: '⛲', hint: 'Catch 6 fish', needCaught: 6 },
  { id: 'crystals', name: 'Crystal Shore', emoji: '💎', hint: 'Catch 10 fish', needCaught: 10 },
];

export const emptyFishing = (): FishingState => ({
  caught: {},
  discovered: [],
  totalCaught: 0,
  selectedRod: 'twig',
  selectedBait: 'berry',
  decorations: [],
  lastDailyAt: null,
});
