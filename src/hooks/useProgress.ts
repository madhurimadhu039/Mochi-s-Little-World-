import { useCallback, useRef, useState } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { worldEvents } from '../services/worldEvents';
import type { Achievement, InteractionKind, Progress, SecretId, TimeOfDay, Weather } from '../types';
import type { ProgressRepository } from '../services/types';

export function useProgress(repo: ProgressRepository, onUnlock: (a: Achievement) => void) {
  const [progress, setProgress] = useState<Progress>(() => repo.load());
  const ref = useRef(progress);
  const unlockRef = useRef(onUnlock);
  unlockRef.current = onUnlock;

  const apply = useCallback(
    (fn: (p: Progress) => Progress) => {
      let next = fn(ref.current);
      const fresh = ACHIEVEMENTS.filter((a) => !next.unlocked.includes(a.id) && a.test(next));
      if (fresh.length) next = { ...next, unlocked: [...next.unlocked, ...fresh.map((a) => a.id)] };
      ref.current = next;
      setProgress(next);
      repo.save(next);
      fresh.forEach((a) => {
        worldEvents.emit('achievement.unlocked', { id: a.id, title: a.title, icon: a.icon });
        unlockRef.current(a);
      });
    },
    [repo],
  );

  const record = useCallback(
    (kind: InteractionKind) =>
      apply((p) => ({ ...p, total: p.total + 1, counts: { ...p.counts, [kind]: (p.counts[kind] ?? 0) + 1 } })),
    [apply],
  );
  const recordSecret = useCallback(
    (id: SecretId) =>
      apply((p) => ({ ...p, total: p.total + 1, secrets: p.secrets.includes(id) ? p.secrets : [...p.secrets, id] })),
    [apply],
  );
  const recordTime = useCallback(
    (t: TimeOfDay) => apply((p) => ({ ...p, times: p.times.includes(t) ? p.times : [...p.times, t] })),
    [apply],
  );
  const recordWeather = useCallback(
    (w: Weather) => apply((p) => ({ ...p, weathers: p.weathers.includes(w) ? p.weathers : [...p.weathers, w] })),
    [apply],
  );
  const reset = useCallback(() => {
    repo.reset();
    const fresh = repo.load();
    ref.current = fresh;
    setProgress(fresh);
  }, [repo]);

  return { progress, record, recordSecret, recordTime, recordWeather, reset };
}
