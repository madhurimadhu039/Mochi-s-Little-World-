import { useCallback, useEffect, useRef, useState } from 'react';
import type { Action, InteractionKind, Mood } from '../types';

export interface MochiApi {
  mood: Mood;
  action: Action;
  asleep: boolean;
  hat: boolean;
  poke(): void;
  tickle(): void;
  angry(): void;
  jump(): void;
  dance(): void;
  hatClick(): void;
  toggleHat(): void;
  toggleSleep(): void;
  sleep(silent?: boolean): void;
  wake(silent?: boolean): void;
  randomMove(): 'hiccup' | 'wiggle' | 'yawn' | null;
  /** A small happy wiggle that does not count as a player interaction (used for secrets). */
  cheer(): void;
}

const DURATION = { poke: 1400, tickle: 3200, angry: 3800, jump: 1300, dance: 6000, hatClick: 1900 };

/**
 * Mochi's brain: a tiny state machine. A reaction sets (mood, action), and after its
 * duration Mochi eases back to idle (or sleep if he is asleep). Only one reaction runs at once.
 */
export function useMochi(emit: (kind: InteractionKind) => void): MochiApi {
  const [mood, setMood] = useState<Mood>('idle');
  const [action, setAction] = useState<Action>('none');
  const [asleep, setAsleep] = useState(false);
  const [hat, setHat] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const asleepRef = useRef(false);
  const hatRef = useRef(false);
  const actionRef = useRef<Action>('none');
  const emitRef = useRef(emit);
  emitRef.current = emit;

  const play = useCallback((m: Mood, a: Action, ms: number) => {
    window.clearTimeout(timer.current);
    actionRef.current = a;
    setMood(m);
    setAction(a);
    timer.current = window.setTimeout(() => {
      actionRef.current = 'none';
      setAction('none');
      setMood(asleepRef.current ? 'sleep' : 'idle');
    }, ms);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const wake = useCallback(
    (silent = false) => {
      if (!asleepRef.current) return;
      asleepRef.current = false;
      setAsleep(false);
      if (silent) play('yawn', 'none', 2200);
      else {
        play('surprised', 'poke', DURATION.poke);
        emitRef.current('wake');
      }
    },
    [play],
  );

  const sleep = useCallback((silent = false) => {
    window.clearTimeout(timer.current);
    asleepRef.current = true;
    actionRef.current = 'none';
    setAsleep(true);
    setAction('none');
    setMood('sleep');
    if (!silent) emitRef.current('sleep');
  }, []);

  /** If Mochi is asleep, any interaction just wakes him up first. */
  const guard = useCallback(() => {
    if (!asleepRef.current) return false;
    wake();
    return true;
  }, [wake]);

  return {
    mood,
    action,
    asleep,
    hat,
    poke: () => {
      if (guard()) return;
      play('surprised', 'poke', DURATION.poke);
      emit('poke');
    },
    tickle: () => {
      if (guard()) return;
      play('laugh', 'tickle', DURATION.tickle);
      emit('tickle');
    },
    angry: () => {
      if (guard()) return;
      play('angry', 'puff', DURATION.angry);
      emit('angry');
    },
    jump: () => {
      if (guard()) return;
      play('happy', 'jump', DURATION.jump);
      emit('jump');
    },
    dance: () => {
      if (guard()) return;
      play('happy', 'dance', DURATION.dance);
      emit('dance');
    },
    hatClick: () => {
      if (guard()) return;
      play('hatshock', 'hatpop', DURATION.hatClick);
      emit('hatClick');
    },
    toggleHat: () => {
      hatRef.current = !hatRef.current;
      setHat(hatRef.current);
      emit(hatRef.current ? 'hatOn' : 'hatOff');
    },
    toggleSleep: () => (asleepRef.current ? wake() : sleep()),
    sleep,
    wake,
    cheer: () => {
      if (asleepRef.current || actionRef.current !== 'none') return;
      play('happy', 'wiggle', 1500);
    },
    randomMove: () => {
      if (asleepRef.current || actionRef.current !== 'none') return null;
      const r = Math.random();
      if (r < 0.34) {
        play('surprised', 'hiccup', 1000);
        return 'hiccup';
      }
      if (r < 0.7) {
        play('happy', 'wiggle', 1500);
        return 'wiggle';
      }
      play('yawn', 'none', 2200);
      return 'yawn';
    },
  };
}
