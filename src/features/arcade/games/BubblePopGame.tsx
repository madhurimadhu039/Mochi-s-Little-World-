import { useEffect, useRef, useState } from 'react';
import { computeComboPoints } from '../logic';
import { sound } from '../../../audio/engine';
import type { ArcadeGameProps } from '../types';

interface Bubble { id: number; x: number; y: number; speed: number; gold: boolean }

function safePlay(sfx: Parameters<typeof sound.play>[0]) {
  try { sound.play(sfx); } catch { /* ignore audio errors */ }
}

/** Game 6: Bubble Pop — pop floating pastel bubbles before they drift away! */
export function BubblePopGame({ paused, calm, onFinish }: ArcadeGameProps) {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(18);

  const listRef = useRef<Bubble[]>([]);
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const leftRef = useRef(18);
  const spawnRef = useRef(0);
  const idRef = useRef(1);
  const mountedRef = useRef(true);
  const doneRef = useRef(false);
  const finishCb = useRef(onFinish);
  finishCb.current = onFinish;

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const pop = (id: number) => {
    if (paused || doneRef.current) return;
    const found = listRef.current.find((b) => b.id === id);
    if (!found) return;
    listRef.current = listRef.current.filter((b) => b.id !== id);
    setBubbles([...listRef.current]);
    streakRef.current += 1;
    setStreak(streakRef.current);
    const pts = computeComboPoints(found.gold ? 25 : 10, streakRef.current);
    scoreRef.current += pts;
    setScore(scoreRef.current);
    safePlay(found.gold ? 'combo' : 'pop');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || doneRef.current || e.key !== ' ') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      const first = listRef.current[0];
      if (first) pop(first.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused]);

  useEffect(() => {
    if (paused || doneRef.current) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (!mountedRef.current || doneRef.current) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      leftRef.current -= dt;
      setTimeLeft(Math.max(0, Math.ceil(leftRef.current)));
      if (leftRef.current <= 0) {
        doneRef.current = true;
        finishCb.current(scoreRef.current);
        return;
      }

      spawnRef.current += dt;
      if (spawnRef.current >= (calm ? 0.72 : 0.48)) {
        spawnRef.current = 0;
        listRef.current.push({
          id: idRef.current++,
          x: 12 + Math.random() * 76,
          y: 102,
          speed: (calm ? 22 : 34) + Math.random() * 14,
          gold: Math.random() < 0.2,
        });
      }

      const next: Bubble[] = [];
      for (const b of listRef.current) {
        const ny = b.y - b.speed * dt;
        if (ny < -8) {
          streakRef.current = 0;
          setStreak(0);
          continue;
        }
        next.push({ ...b, y: ny });
      }
      listRef.current = next;
      setBubbles([...next]);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, calm]);

  return (
    <div className="arc-play-wrap">
      <div className="arc-hud">
        <span data-testid="arc-score">🫧 {score}</span>
        <span>Streak: {streak}</span>
        <span>⏱ {timeLeft}s</span>
      </div>
      <div className="arc-field arc-bubbles" data-testid="bubble-pop-field">
        {bubbles.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`arc-bubble-btn${b.gold ? ' gold' : ''}`}
            style={{ left: `${b.x}%`, top: `${b.y}%` }}
            aria-label={b.gold ? 'Pop golden bubble' : 'Pop bubble'}
            onPointerDown={(e) => {
              e.preventDefault();
              pop(b.id);
            }}
            onClick={() => pop(b.id)}
          >
            {b.gold ? '🌟' : '🫧'}
          </button>
        ))}
      </div>
    </div>
  );
}
