/**
 * Safe, validated localStorage helpers with in-memory fallback and
 * one-way non-destructive migrations (old v1 keys are ALWAYS left intact).
 */
export type CalendarSeason = 'spring' | 'summer' | 'autumn' | 'winter';

const memoryFallback = new Map<string, string>();

export function safeReadRaw(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    /* private mode / blocked storage */
  }
  return memoryFallback.get(key) ?? null;
}

export function safeWriteRaw(key: string, value: string): boolean {
  memoryFallback.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
      return true;
    }
  } catch {
    /* quota exceeded or private mode — keep in memory */
  }
  return false;
}

export function safeRemoveRaw(key: string): void {
  memoryFallback.delete(key);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    /* ignore */
  }
}

export function safeParseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function clampNumber(v: unknown, fallback: number, min: number, max: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, v));
}

export function stringArray(v: unknown, allowed?: ReadonlySet<string>): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === 'string' && (!allowed || allowed.has(x)));
}

export function createMigratingRepo<T>(opts: {
  key: string;
  legacyKey?: string;
  defaultValue: () => T;
  validate: (raw: unknown) => T;
  migrate?: (legacyRaw: unknown) => T;
}) {
  return {
    load(): T {
      const currentRaw = safeParseJson(safeReadRaw(opts.key));
      if (currentRaw !== null) {
        try {
          return opts.validate(currentRaw);
        } catch {
          return opts.defaultValue();
        }
      }
      if (opts.legacyKey && opts.migrate) {
        const legacyRaw = safeParseJson(safeReadRaw(opts.legacyKey));
        if (legacyRaw !== null) {
          try {
            const migrated = opts.migrate(legacyRaw);
            // Save ONLY to the new key; legacyKey is never touched or deleted.
            safeWriteRaw(opts.key, JSON.stringify(migrated));
            return migrated;
          } catch {
            return opts.defaultValue();
          }
        }
      }
      return opts.defaultValue();
    },
    save(value: T): void {
      safeWriteRaw(opts.key, JSON.stringify(value));
    },
    reset(): void {
      safeRemoveRaw(opts.key);
    },
  };
}

/** Real current date key in local timezone (YYYY-MM-DD) for daily surprises. */
export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Real northern-hemisphere meteorological season from the current date. */
export function getCurrentSeason(date = new Date()): CalendarSeason {
  const m = date.getMonth(); // 0-11
  if (m >= 2 && m <= 4) return 'spring';
  if (m >= 5 && m <= 7) return 'summer';
  if (m >= 8 && m <= 10) return 'autumn';
  return 'winter';
}

export const SEASON_LABELS: Record<CalendarSeason, { name: string; icon: string }> = {
  spring: { name: 'Spring', icon: '🌸' },
  summer: { name: 'Summer', icon: '☀️' },
  autumn: { name: 'Autumn', icon: '🍂' },
  winter: { name: 'Winter', icon: '❄️' },
};

/** Clamp elapsed time deltas safely against backward or huge clock jumps. */
export function safeElapsedMs(now: number, last: number | null | undefined, maxMs = 1000 * 60 * 60 * 48): number {
  if (typeof last !== 'number' || !Number.isFinite(last)) return 0;
  return Math.max(0, Math.min(now - last, maxMs));
}
