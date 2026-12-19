import { useCallback, useEffect, useRef, useState } from 'react';
import { FRIENDS, FRIEND_IDS, PAIR_MOMENTS, emptyFriends, getFriendshipLevel } from '../data/friends';
import { pick } from '../data/messages';
import { worldEvents } from '../services/worldEvents';
import type { FriendId, FriendMood, FriendsState, TimeOfDay, Weather } from '../types';
import type { SimpleRepository } from '../services/localWorld';

export interface FriendCallbacks {
  onInteract?: (id: FriendId, mood: FriendMood, line: string) => void;
  onLevelUp?: (id: FriendId, level: number, title: string) => void;
  onPlayMochi?: (id: FriendId, line: string) => void;
  onVisit?: (id: FriendId, line: string) => void;
}

const DEFAULT_MOODS: Record<FriendId, FriendMood> = {
  pip: 'idle', bramble: 'idle', nori: 'idle', luma: 'idle',
  pebble: 'idle', yuzu: 'idle', clover: 'idle', miso: 'idle',
};

export function useFriends(
  repo: SimpleRepository<FriendsState>,
  time: TimeOfDay,
  weather: Weather,
  callbacks: FriendCallbacks = {},
) {
  const [state, setState] = useState<FriendsState>(() => repo.load());
  const [moods, setMoods] = useState<Record<FriendId, FriendMood>>(DEFAULT_MOODS);
  const [bubbles, setBubbles] = useState<Partial<Record<FriendId, { id: number; text: string }>>>({});
  const [pairActive, setPairActive] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;
  const cbRef = useRef(callbacks);
  cbRef.current = callbacks;
  const bubbleId = useRef(0);
  const timers = useRef<Record<string, number>>({});

  const commit = useCallback(
    (next: FriendsState) => {
      stateRef.current = next;
      setState(next);
      repo.save(next);
    },
    [repo],
  );

  const say = useCallback((id: FriendId, text: string, ms = 3200) => {
    window.clearTimeout(timers.current[`b-${id}`]);
    setBubbles((prev) => ({ ...prev, [id]: { id: ++bubbleId.current, text } }));
    timers.current[`b-${id}`] = window.setTimeout(() => {
      setBubbles((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }, ms);
  }, []);

  const flashMood = useCallback((id: FriendId, mood: FriendMood, ms = 2400) => {
    window.clearTimeout(timers.current[`m-${id}`]);
    setMoods((prev) => ({ ...prev, [id]: mood }));
    timers.current[`m-${id}`] = window.setTimeout(() => {
      setMoods((prev) => ({ ...prev, [id]: 'idle' }));
    }, ms);
  }, []);

  const addXp = useCallback(
    (id: FriendId, amount: number) => {
      const cur = stateRef.current;
      const fp = cur.friends[id];
      const before = getFriendshipLevel(fp.xp).level;
      const nextXp = fp.xp + amount;
      const afterInfo = getFriendshipLevel(nextXp);
      const next: FriendsState = {
        ...cur,
        friends: {
          ...cur.friends,
          [id]: {
            ...fp,
            xp: nextXp,
            interactions: fp.interactions + 1,
          },
        },
      };
      commit(next);
      if (afterInfo.level > before) {
        const def = FRIENDS[id];
        worldEvents.emit('friend.levelUp', {
          friendId: id,
          name: def.name,
          emoji: def.emoji,
          level: afterInfo.level,
          title: afterInfo.title,
        });
        cbRef.current.onLevelUp?.(id, afterInfo.level, afterInfo.title);
      }
    },
    [commit],
  );

  const interact = useCallback(
    (id: FriendId, forcedMood?: Exclude<FriendMood, 'idle' | 'play'>) => {
      const def = FRIENDS[id];
      const choices: ('happy' | 'surprised' | 'sleepy')[] =
        time === 'night' ? ['sleepy', 'happy', 'surprised'] : ['happy', 'happy', 'surprised', 'sleepy'];
      const mood = forcedMood ?? pick(choices);
      const line = pick(def.quotes[mood]);
      flashMood(id, mood, mood === 'sleepy' ? 3200 : 2200);
      say(id, line);
      addXp(id, 10);
      cbRef.current.onInteract?.(id, mood, line);
      return { mood, line };
    },
    [time, flashMood, say, addXp],
  );

  const invite = useCallback(
    (id: FriendId) => {
      const cur = stateRef.current;
      if (cur.visiting.includes(id)) return;
      const def = FRIENDS[id];
      const isFirstMeet = cur.friends[id].visits === 0;
      const line = pick(def.quotes.greet);
      const next: FriendsState = {
        ...cur,
        visiting: [...cur.visiting, id],
        friends: {
          ...cur.friends,
          [id]: {
            ...cur.friends[id],
            visits: cur.friends[id].visits + 1,
            lastVisitAt: Date.now(),
          },
        },
      };
      commit(next);
      flashMood(id, 'happy', 2200);
      say(id, line);
      if (isFirstMeet) {
        worldEvents.emit('friend.met', { friendId: id, name: def.name, emoji: def.emoji, rare: def.rare });
      }
      cbRef.current.onVisit?.(id, line);
    },
    [commit, flashMood, say],
  );

  const sendHome = useCallback(
    (id: FriendId) => {
      const cur = stateRef.current;
      if (!cur.visiting.includes(id)) return;
      window.clearTimeout(timers.current[`b-${id}`]);
      setBubbles((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      commit({ ...cur, visiting: cur.visiting.filter((v) => v !== id) });
    },
    [commit],
  );

  const playWithMochi = useCallback(
    (id: FriendId) => {
      if (!stateRef.current.visiting.includes(id)) invite(id);
      const line = pick(FRIENDS[id].quotes.playMochi);
      flashMood(id, 'play', 2800);
      say(id, line, 3400);
      addXp(id, 15);
      cbRef.current.onPlayMochi?.(id, line);
    },
    [invite, flashMood, say, addXp],
  );

  const cheerAll = useCallback(() => {
    for (const id of stateRef.current.visiting) {
      flashMood(id, time === 'night' ? 'sleepy' : 'happy', 1500);
    }
  }, [flashMood, time]);

  // Occasional heartwarming visits (weather/time aware, incl. rare visitors!) and banter.
  useEffect(() => {
    const scheduleBanter = () => {
      timers.current.banter = window.setTimeout(() => {
        if (typeof document !== 'undefined' && document.hidden) {
          scheduleBanter();
          return;
        }
        const visiting = stateRef.current.visiting;
        if (visiting.length >= 2 && Math.random() < 0.65) {
          const valid = PAIR_MOMENTS.filter((m) => visiting.includes(m.a) && visiting.includes(m.b));
          if (valid.length) {
            const moment = pick(valid);
            setPairActive(true);
            flashMood(moment.a, 'play', 2600);
            say(moment.a, moment.textA, 3200);
            timers.current.pairReply = window.setTimeout(() => {
              flashMood(moment.b, moment.b === 'bramble' ? 'surprised' : 'happy', 2400);
              say(moment.b, moment.textB, 3200);
              setPairActive(false);
            }, 1300);
          }
        } else if (visiting.length < 4) {
          const missing = FRIEND_IDS.filter((f) => !visiting.includes(f));
          if (missing.length && Math.random() < 0.6) {
            const weatherPreferred = missing.filter((id) => FRIENDS[id].preferredWeather === weather);
            const timePreferred = missing.filter((id) => FRIENDS[id].preferredTime === time);
            const preferred = timePreferred.length
              ? pick(timePreferred)
              : weatherPreferred.length
                ? pick(weatherPreferred)
                : pick(missing);
            invite(preferred);
          }
        }
        scheduleBanter();
      }, 22000 + Math.random() * 14000);
    };
    scheduleBanter();
    return () => {
      window.clearTimeout(timers.current.banter);
      window.clearTimeout(timers.current.pairReply);
    };
  }, [flashMood, say, invite, weather, time]);

  // Listen to completed Companion Adventures AND Arcade finishes so XP feeds right into Friends!
  useEffect(() => {
    const offAdv = worldEvents.on('adventure.completed', ({ companions, xpEarned }) => {
      companions.forEach((cid) => {
        if (FRIEND_IDS.includes(cid as FriendId)) {
          addXp(cid as FriendId, xpEarned);
        }
      });
    });
    const offArc = worldEvents.on('arcade.gameFinished', () => {
      stateRef.current.visiting.forEach((vid) => addXp(vid, 10));
    });
    return () => {
      offAdv();
      offArc();
    };
  }, [addXp]);

  useEffect(() => {
    if (time === 'night') {
      stateRef.current.visiting.forEach((id) => flashMood(id, 'sleepy', 3600));
    }
  }, [time, flashMood]);

  useEffect(() => () => Object.values(timers.current).forEach((t) => window.clearTimeout(t)), []);

  const totalFriendshipLevel = FRIEND_IDS.reduce(
    (sum, id) => sum + getFriendshipLevel(state.friends[id].xp).level,
    0,
  );
  const friendsMet = FRIEND_IDS.filter((id) => state.friends[id].visits > 0).length;

  const resetFriends = useCallback(() => {
    repo.reset();
    commit(emptyFriends());
    setMoods(DEFAULT_MOODS);
    setBubbles({});
  }, [repo, commit]);

  return {
    friends: state.friends,
    visiting: state.visiting,
    moods,
    bubbles,
    pairActive,
    totalFriendshipLevel,
    friendsMet,
    addXp,
    interact,
    invite,
    sendHome,
    playWithMochi,
    cheerAll,
    resetFriends,
  };
}
