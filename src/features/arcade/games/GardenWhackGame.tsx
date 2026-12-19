import { useEffect, useRef, useState } from 'react';
import { sound } from '../../../audio/engine';
import type { ArcadeGameProps } from '../types';

type Mole = null | 'mushroom' | 'star' | 'snail';

function safePlay(sfx: Parameters<typeof sound.play>[0]) {
  try { sound.play(sfx); } catch { /* ignore audio errors */ }
}

/** Game 5: Garden Whack — boop mushrooms & stars, spare sleepy snails! */
export function GardenWhackGame({ paused, calm, onFinish }: ArcadeGameProps) {
  const [holes, setHoles] = useState<Mole[]>([null, null, null, null, null, null]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(18);
  const scoreRef = useRef(0);
  const leftRef = useRef(18);
  const holesRef = useRef<Mole[]>([null, null, null, null, null, null]);
  const mountedRef = useRef(true);
  const doneRef = useRef(false);
  const finishCb = useRef(onFinish);
  finishCb.current = onFinish;

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const boop = (idx: number) => {
    if (paused || doneRef.current) return;
    const m = holesRef.current[idx];
    if (!m) return;
    holesRef.current = holesRef.current.map((x, i) => (i === idx ? null : x));
    setHoles([...holesRef.current]);
    if (m === 'snail') {
      scoreRef.current = Math.max(0, scoreRef.current - 5);
      safePlay('miss');
    } else {
      scoreRef.current += m === 'star' ? 20 : 10;
      safePlay(m === 'star' ? 'combo' : 'boing');
    }
    setScore(scoreRef.current);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || doneRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const n = Number(e.key);
      if (n >= 1 && n <= 6) {
        e.preventDefault();
        boop(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused]);

  useEffect(() => {
    if (paused || doneRef.current) return;
    const spawnMs = calm ? 980 : 680;
    const popId = window.setInterval(() => {
      if (document.hidden || !mountedRef.current || doneRef.current) return;
      const idx = Math.floor(Math.random() * 6);
      const r = Math.random();
      const kind: Mole = r < 0.56 ? 'mushroom' : r < 0.8 ? 'star' : 'snail';
      holesRef.current = holesRef.current.map((x, i) => (i === idx ? kind : x));
      setHoles([...holesRef.current]);
    }, spawnMs);

    const timerId = window.setInterval(() => {
      if (document.hidden || !mountedRef.current || doneRef.current) return;
      leftRef.current -= 1;
      setTimeLeft(leftRef.current);
      if (leftRef.current <= 0) {
        doneRef.current = true;
        window.clearInterval(popId);
        window.clearInterval(timerId);
        finishCb.current(scoreRef.current);
      }
    }, 1000);

    return () => {
      window.clearInterval(popId);
      window.clearInterval(timerId);
    };
  }, [paused, calm]);

  return (
    <div className="arc-play-wrap">
      <div className="arc-hud">
        <span data-testid="arc-score">🍄 {score}</span>
        <span>Keys 1–6 or Tap</span>
        <span>⏱ {timeLeft}s</span>
      </div>
      <div className="arc-whack-grid" data-testid="garden-whack-grid">
        {holes.map((m, i) => (
          <button
            key={i}
            type="button"
            className={`arc-hole${m ? ' up' : ''}${m === 'snail' ? ' snail' : ''}`}
            aria-label={m ? `Plot ${i + 1}: ${m}` : `Empty plot ${i + 1}`}
            onPointerDown={(e) => {
              e.preventDefault();
              boop(i);
            }}
            onClick={() => boop(i)}
          >
            <span className="arc-hole-num" aria-hidden="true">{i + 1}</span>
            <span className="arc-hole-art" aria-hidden="true">
              {m === 'mushroom' ? '🍄' : m === 'star' ? '⭐' : m === 'snail' ? '🐌' : '🪴'}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
