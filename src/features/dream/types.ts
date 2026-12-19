export type DreamIslandId = 'meadow' | 'crystal' | 'observatory' | 'aurora';

export interface DreamObject {
  id: string;
  label: string;
  emoji: string;
  x: number;
  y: number;
  stars: number;
  rare?: boolean;
  message: string;
}

export interface DreamIslandDef {
  id: DreamIslandId;
  name: string;
  theme: string;
  icon: string;
  bg: string;
  islandColor: string;
  needStars: number;
  creature: { name: string; emoji: string; line: string };
  objects: DreamObject[];
}

export interface DreamState {
  currentIsland: DreamIslandId;
  exploredIslands: DreamIslandId[];
  stars: number;
  collectedObjects: string[];
  discoveries: string[];
  constellationsWon: number;
}
