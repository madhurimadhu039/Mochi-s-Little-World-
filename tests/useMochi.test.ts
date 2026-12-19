import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useMochi } from '../src/hooks/useMochi';
import type { InteractionKind } from '../src/types';

describe('useMochi state machine', () => {
  const events: InteractionKind[] = [];
  const setup = () => renderHook(() => useMochi((k) => events.push(k)));
  beforeEach(() => { vi.useFakeTimers(); events.length = 0; });
  afterEach(() => vi.useRealTimers());

  const cases: [string, 'poke' | 'tickle' | 'angry' | 'jump' | 'dance' | 'hatClick', string, string, number][] = [
    ['poke', 'poke', 'surprised', 'poke', 1400],
    ['tickle', 'tickle', 'laugh', 'tickle', 3200],
    ['angry', 'angry', 'angry', 'puff', 3800],
    ['jump', 'jump', 'happy', 'jump', 1300],
    ['dance', 'dance', 'happy', 'dance', 6000],
    ['hat click', 'hatClick', 'hatshock', 'hatpop', 1900],
  ];
  it.each(cases)('%s sets the expression, emits an event and returns to idle', (_n, fn, mood, action, ms) => {
    const { result } = setup();
    expect(result.current.mood).toBe('idle');
    act(() => result.current[fn]());
    expect(result.current.mood).toBe(mood);
    expect(result.current.action).toBe(action);
    expect(events).toHaveLength(1);
    act(() => { vi.advanceTimersByTime(ms - 1); });
    expect(result.current.mood).toBe(mood);
    act(() => { vi.advanceTimersByTime(2); });
    expect(result.current.mood).toBe('idle');
    expect(result.current.action).toBe('none');
  });

  it('sleep keeps Mochi asleep, and any interaction wakes him first', () => {
    const { result } = setup();
    act(() => result.current.toggleSleep());
    expect(result.current.asleep).toBe(true);
    expect(result.current.mood).toBe('sleep');
    act(() => result.current.poke());
    expect(result.current.asleep).toBe(false);
    expect(events).toEqual(['sleep', 'wake']);
    act(() => { vi.advanceTimersByTime(1500); });
    expect(result.current.mood).toBe('idle');
  });

  it('returns to sleep (not idle) when a reaction ends while asleep is requested silently', () => {
    const { result } = setup();
    act(() => result.current.sleep(true));
    expect(events).toHaveLength(0);
    expect(result.current.mood).toBe('sleep');
    act(() => result.current.wake(true));
    expect(result.current.mood).toBe('yawn');
    act(() => { vi.advanceTimersByTime(2300); });
    expect(result.current.mood).toBe('idle');
  });

  it('hat toggles on and off', () => {
    const { result } = setup();
    act(() => result.current.toggleHat());
    expect(result.current.hat).toBe(true);
    act(() => result.current.toggleHat());
    expect(result.current.hat).toBe(false);
    expect(events).toEqual(['hatOn', 'hatOff']);
  });

  it('a new reaction replaces the running one', () => {
    const { result } = setup();
    act(() => result.current.angry());
    act(() => { vi.advanceTimersByTime(500); });
    act(() => result.current.tickle());
    expect(result.current.mood).toBe('laugh');
    act(() => { vi.advanceTimersByTime(3300); });
    expect(result.current.mood).toBe('idle');
  });

  it('random moves only run while idle', () => {
    const { result } = setup();
    expect(result.current.randomMove()).not.toBeNull();
    act(() => result.current.tickle());
    expect(result.current.randomMove()).toBeNull();
    expect(events).toEqual(['tickle']);
  });
});
