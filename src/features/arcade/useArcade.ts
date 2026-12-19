import { useCallback, useRef, useState } from 'react';
import { ARCADE_GAMES, ARCADE_GAME_IDS, ARCADE_MILESTONES, computeStars, emptyArcade } from './logic';
import { arcadeRepository } from './storage';
import { worldEvents } from '../../services/worldEvents';
import type { ArcadeGameId, ArcadeState } from './types';

export function useArcade() {
  const [arcade, setArcade] = useState<ArcadeState>(() => arcadeRepository.load());
  const ref = useRef(arcade);
  ref.current = arcade;

  const commit = useCallback((next: ArcadeState) => {
    ref.current = next;
    setArcade(next);
    arcadeRepository.save(next);
  }, []);

  const recordResult = useCallback((gameId: ArcadeGameId, rawScore: number) => {
    const score = Math.max(0, Math.round(rawScore));
    const stars = computeStars(gameId, score);
    const cur = ref.current;
    const prev = cur.records[gameId];
    const isNewBest = score > prev.bestScore;
    const nextRec = {
      plays: prev.plays + 1,
      bestScore: Math.max(prev.bestScore, score),
      bestStars: Math.max(prev.bestStars, stars),
      lastScore: score,
    };
    const records = { ...cur.records, [gameId]: nextRec };
    const totalStars = ARCADE_GAME_IDS.reduce((s, id) => s + records[id].bestStars, 0);
    const totalPlays = ARCADE_GAME_IDS.reduce((s, id) => s + records[id].plays, 0);
    let next: ArcadeState = {
      records,
      totalStars,
      totalPlays,
      unlockedMilestones: [...cur.unlockedMilestones],
    };

    const newlyUnlocked = ARCADE_MILESTONES.filter(
      (m) => !next.unlockedMilestones.includes(m.id) && m.test(next),
    );
    if (newlyUnlocked.length) {
      next = {
        ...next,
        unlockedMilestones: [...next.unlockedMilestones, ...newlyUnlocked.map((m) => m.id)],
      };
    }
    commit(next);

    const meta = ARCADE_GAMES[gameId];
    worldEvents.emit('arcade.gameFinished', {
      gameId,
      gameName: meta.name,
      score,
      isNewBest,
      emoji: meta.icon,
      starsEarned: stars,
    });
    newlyUnlocked.forEach((m) =>
      worldEvents.emit('arcade.milestone', { id: m.id, title: m.title, icon: m.icon }),
    );
    return { score, stars, isNewBest, newlyUnlocked };
  }, [commit]);

  const resetArcade = useCallback(() => {
    arcadeRepository.reset();
    commit(emptyArcade());
  }, [commit]);

  const gamesPlayedCount = ARCADE_GAME_IDS.filter((id) => arcade.records[id].plays > 0).length;

  return { arcade, gamesPlayedCount, recordResult, resetArcade };
}
