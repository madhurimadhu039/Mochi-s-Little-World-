import { clampNumber, createMigratingRepo, isRecord } from '../../shared/storage';
import type { MemoryCard, MemoryCategory, ScrapbookState } from './types';

const VALID_CATS = new Set<string>(['garden', 'wardrobe', 'friends', 'home', 'fishing', 'dream', 'adventure', 'achievement']);

export const emptyScrapbook = (): ScrapbookState => ({
  memories: [],
  backfilled: false,
});

function validateScrapbook(raw: unknown): ScrapbookState {
  const base = emptyScrapbook();
  if (!isRecord(raw)) return base;
  const memories: MemoryCard[] = Array.isArray(raw.memories)
    ? raw.memories
        .filter((m): m is Record<string, unknown> => isRecord(m) && typeof m.id === 'string' && typeof m.title === 'string')
        .slice(0, 120)
        .map((m) => ({
          id: String(m.id),
          category: typeof m.category === 'string' && VALID_CATS.has(m.category) ? (m.category as MemoryCategory) : 'achievement',
          title: String(m.title).slice(0, 80),
          detail: typeof m.detail === 'string' ? m.detail.slice(0, 160) : '',
          emoji: typeof m.emoji === 'string' ? m.emoji : '✨',
          sticker: typeof m.sticker === 'string' ? m.sticker : '⭐',
          rare: Boolean(m.rare),
          favorite: Boolean(m.favorite),
          note: typeof m.note === 'string' ? m.note.slice(0, 240) : '',
          at: clampNumber(m.at, Date.now(), 0, Date.now() + 86400000),
        }))
    : [];
  return { memories, backfilled: Boolean(raw.backfilled) };
}

export const scrapbookRepository = createMigratingRepo<ScrapbookState>({
  key: 'mochis-little-world:scrapbook:v1',
  defaultValue: emptyScrapbook,
  validate: validateScrapbook,
});
