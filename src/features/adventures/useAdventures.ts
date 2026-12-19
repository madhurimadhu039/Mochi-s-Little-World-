import { useCallback, useRef, useState } from 'react';
import { adventuresRepository, emptyAdventures } from './storage';
import { worldEvents } from '../../services/worldEvents';
import type { ActivityId, AdventureRecord, AdventuresState } from './types';
import type { FriendId } from '../../types';

export function useAdventures() {
  const [adventures, setAdventures] = useState<AdventuresState>(() => adventuresRepository.load());
  const ref = useRef(adventures);
  ref.current = adventures;

  const commit = useCallback((next: AdventuresState) => {
    ref.current = next;
    setAdventures(next);
    adventuresRepository.save(next);
  }, []);

  const recordActivity = useCallback((
    activityId: ActivityId,
    activityName: string,
    companions: FriendId[],
    score: number,
    xpEarned: number,
    emoji: string,
    summary: string,
  ) => {
    const cur = ref.current;
    const prevBest = cur.bestScores[activityId] ?? 0;
    const rec: AdventureRecord = {
      id: `adv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      activityId,
      activityName,
      companions,
      score,
      xpEarned,
      emoji,
      summary,
      at: Date.now(),
    };
    const next: AdventuresState = {
      completedCount: cur.completedCount + 1,
      bestScores: { ...cur.bestScores, [activityId]: Math.max(prevBest, score) },
      history: [rec, ...cur.history].slice(0, 20),
    };
    commit(next);
    worldEvents.emit('adventure.completed', {
      activityId,
      activityName,
      companions,
      score,
      xpEarned,
      emoji,
    });
    return rec;
  }, [commit]);

  const resetAdventures = useCallback(() => {
    adventuresRepository.reset();
    commit(emptyAdventures());
  }, [commit]);

  return { adventures, recordActivity, resetAdventures };
}
