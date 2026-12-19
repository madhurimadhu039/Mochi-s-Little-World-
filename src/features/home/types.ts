export type RoomThemeId = 'meadow' | 'cloud' | 'starlight' | 'sakura';
export type FurnitureCategory = 'bed' | 'seating' | 'table' | 'storage' | 'lighting' | 'decor' | 'plant';
export type MochiHomeMood = 'relax' | 'sit' | 'sleep';

export interface RoomThemeDef {
  id: RoomThemeId;
  name: string;
  icon: string;
  wall: string;
  wallAccent: string;
  floor: string;
  trim: string;
}

export interface FurnitureDef {
  id: string;
  name: string;
  icon: string;
  category: FurnitureCategory;
  defaultW: number;
  defaultH: number;
  unlockHint: string;
  source: 'starter' | 'garden' | 'fishing' | 'dream' | 'friends' | 'achievement';
}

export interface PlacedFurniture {
  uid: string;
  id: string;
  /** Percentage coordinates within the room canvas (0-100) */
  x: number;
  y: number;
  flipped?: boolean;
}

export interface HomeLayoutPreset {
  id: string;
  name: string;
  theme: RoomThemeId;
  items: PlacedFurniture[];
}

export interface HomeState {
  theme: RoomThemeId;
  items: PlacedFurniture[];
  unlockedIds: string[];
  layouts: HomeLayoutPreset[];
  mochiPose: MochiHomeMood;
}
