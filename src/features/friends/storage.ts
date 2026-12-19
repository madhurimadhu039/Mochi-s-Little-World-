import { FRIEND_IDS, emptyFriendProgress, emptyFriends } from '../../data/friends';
import { clampNumber, createMigratingRepo, isRecord, stringArray } from '../../shared/storage';
import type { FriendId, FriendProgress, FriendsState } from '../../types';

const VALID_FRIENDS = new Set<string>(FRIEND_IDS);

function sanitizeProgress(raw: unknown): FriendProgress {
  if (!isRecord(raw)) return emptyFriendProgress();
  return {
    xp: clampNumber(raw.xp, 0, 0, 999999),
    interactions: clampNumber(raw.interactions, 0, 0, 999999),
    visits: clampNumber(raw.visits, 0, 0, 999999),
    lastVisitAt: typeof raw.lastVisitAt === 'number' && Number.isFinite(raw.lastVisitAt) ? raw.lastVisitAt : 0,
  };
}

function validateFriends(raw: unknown): FriendsState {
  const base = emptyFriends();
  if (!isRecord(raw)) return base;
  const friendsObj = isRecord(raw.friends) ? raw.friends : {};
  const friends = {} as Record<FriendId, FriendProgress>;
  for (const id of FRIEND_IDS) {
    friends[id] = id in friendsObj ? sanitizeProgress(friendsObj[id]) : base.friends[id];
  }
  const visiting = Array.isArray(raw.visiting)
    ? (stringArray(raw.visiting, VALID_FRIENDS) as FriendId[])
    : base.visiting;
  return { friends, visiting };
}

/**
 * Non-destructive v1 -> v2 Friends repository.
 * Reads `mochis-little-world:friends:v1` if v2 does not exist yet,
 * keeps Pip/Bramble/Nori progress & visiting state completely intact, and stores v2 separately.
 */
export const friendsV2Repository = createMigratingRepo<FriendsState>({
  key: 'mochis-little-world:friends:v2',
  legacyKey: 'mochis-little-world:friends:v1',
  defaultValue: emptyFriends,
  validate: validateFriends,
  migrate: validateFriends,
});
