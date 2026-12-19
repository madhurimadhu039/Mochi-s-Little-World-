export type MemoryCategory =
  | 'garden'
  | 'wardrobe'
  | 'friends'
  | 'home'
  | 'fishing'
  | 'dream'
  | 'adventure'
  | 'achievement';

export interface MemoryCard {
  id: string;
  category: MemoryCategory;
  title: string;
  detail: string;
  emoji: string;
  sticker: string;
  rare?: boolean;
  favorite: boolean;
  note: string;
  at: number;
}

export interface ScrapbookState {
  memories: MemoryCard[];
  backfilled: boolean;
}
