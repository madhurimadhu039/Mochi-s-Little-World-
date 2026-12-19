export type ArcadeGameId =
  | 'cloud-hop'
  | 'star-catcher'
  | 'fluff-memory'
  | 'rhythm-tap'
  | 'garden-whack'
  | 'bubble-pop';

export interface ArcadeGameMeta {
  id: ArcadeGameId;
  name: string;
  icon: string;
  tagline: string;
  instructions: string;
  controls: string;
  starThresholds: [number, number, number];
  accent: string;
}

export interface ArcadeGameRecord {
  plays: number;
  bestScore: number;
  bestStars: number;
  lastScore: number;
}

export interface ArcadeState {
  records: Record<ArcadeGameId, ArcadeGameRecord>;
  totalStars: number;
  totalPlays: number;
  unlockedMilestones: string[];
}

export interface ArcadeMilestoneDef {
  id: string;
  icon: string;
  title: string;
  hint: string;
  secret?: boolean;
  test: (s: ArcadeState) => boolean;
}

export interface ArcadeGameProps {
  paused: boolean;
  calm: boolean;
  onFinish: (score: number) => void;
}
