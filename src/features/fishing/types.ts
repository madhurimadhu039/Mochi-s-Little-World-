export type FishRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type RodId = 'twig' | 'cloud' | 'starlight';
export type BaitId = 'berry' | 'glowworm' | 'starflake';
export type FishingPhase = 'idle' | 'waiting' | 'bite' | 'reel' | 'caught' | 'missed';

export interface FishDef {
  id: string;
  name: string;
  emoji: string;
  rarity: FishRarity;
  color: string;
  accent: string;
  nightOnly?: boolean;
  treasure?: boolean;
  description: string;
}

export interface PondDecorDef {
  id: string;
  name: string;
  emoji: string;
  hint: string;
  needCaught: number;
}

export interface FishingState {
  caught: Record<string, number>;
  discovered: string[];
  totalCaught: number;
  selectedRod: RodId;
  selectedBait: BaitId;
  decorations: string[];
  lastDailyAt: string | null;
}
