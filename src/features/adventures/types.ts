import type { FriendId } from '../../types';

export type ActivityId = 'hide-seek' | 'butterfly' | 'stars' | 'picnic';

export interface AdventureRecord {
  id: string;
  activityId: ActivityId;
  activityName: string;
  companions: FriendId[];
  score: number;
  xpEarned: number;
  emoji: string;
  summary: string;
  at: number;
}

export interface AdventuresState {
  completedCount: number;
  bestScores: Partial<Record<ActivityId, number>>;
  history: AdventureRecord[];
}
