import { useCallback, useEffect, useRef, useState } from 'react';

export interface Floater { id: number; x: number; y: number; text: string; big?: boolean }

/** Cute floating messages / confetti that rise from where the visitor clicked. */
export function useFloaters() {
  const [items, setItems] = useState<Floater[]>([]);
  const counter = useRef(0);
  const timers = useRef<number[]>([]);

  const spawn = useCallback((x: number, y: number, text: string, big = false) => {
    const id = ++counter.current;
    setItems((cur) => [...cur.slice(-11), { id, x, y, text, big }]);
    timers.current.push(window.setTimeout(() => setItems((cur) => cur.filter((f) => f.id !== id)), 2600));
  }, []);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  return { items, spawn };
}
