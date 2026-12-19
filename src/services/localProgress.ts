import type { Progress } from '../types';
import type { ProgressRepository } from './types';

const KEY = 'mochis-little-world:progress:v1';

export const emptyProgress = (): Progress => ({
  total: 0,
  counts: {},
  weathers: ['sunny'],
  times: ['day'],
  secrets: [],
  unlocked: [],
});

/** Safe localStorage repository: works with storage disabled (private mode etc.). */
export const localProgressRepository: ProgressRepository = {
  load() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return emptyProgress();
      return { ...emptyProgress(), ...(JSON.parse(raw) as Partial<Progress>) };
    } catch {
      return emptyProgress();
    }
  },
  save(progress) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(progress));
    } catch {
      /* storage unavailable: the app keeps working in memory */
    }
  },
  reset() {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};
