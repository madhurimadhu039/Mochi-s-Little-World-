import { useEffect, useRef, useState } from 'react';
import { difficultyScale } from '../logic';
import { sound } from '../../../audio/engine';
import type { ArcadeGameProps } from '../types';

interface SkyItem { id: number; lane: 0 | 1 | 2; y: number; kind: 'star' | 'storm' | 'heart' }

function safePlay(sfx: Parameters<typeof sound.play>[0]) {
  try { sound.play(sfx); } catch { /* ignore audio errors */ }
}

/** Game 1: Cloud Hop — steer Mochi across 3 sky lanes to collect stars & dodge storm clouds. */
export function CloudHopGame({ paused, calm, onFinish }: ArcadeGameProps) {
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const [items, setItems] = useState<SkyItem[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);

  const fieldRef = useRef<HTMLDivElement>(null);
  const laneRef = useRef<0 | 1 | 2>(1);
  const itemsRef = useRef<SkyItem[]>([]);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const elapsedRef = useRef(0);
  const spawnAccRef = useRef(0);
  const idRef = useRef(1);
  const mountedRef = useRef(true);
  const finishedRef = useRef(false);
  const finishCb = useRef(onFinish);
  finishCb.current = onFinish;

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const moveLane = (next: 0 | 1 | 2) => {
    if (paused || finishedRef.current) return;
    laneRef.current = next;
    setLane(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || finishedRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveLane(Math.max(0, laneRef.current - 1) as 0 | 1 | 2);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveLane(Math.min(2, laneRef.current + 1) as 0 | 1 | 2);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused]);

  useEffect(() => {
    if (paused || finishedRef.current) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (!mountedRef.current || finishedRef.current) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      elapsedRef.current += dt;
      const diff = difficultyScale(elapsedRef.current, calm);

      spawnAccRef.current += dt;
      const spawnGap = Math.max(0.45, 0.95 / diff);
      if (spawnAccRef.current >= spawnGap) {
        spawnAccRef.current = 0;
        const r = Math.random();
        const kind: SkyItem['kind'] = r < 0.56 ? 'star' : r < 0.9 ? 'storm' : 'heart';
        itemsRef.current.push({
          id: idRef.current++,
          lane: Math.floor(Math.random() * 3) as 0 | 1 | 2,
          y: -8,
          kind,
        });
      }

      const speed = 38 * diff;
      const kept: SkyItem[] = [];
      for (const it of itemsRef.current) {
        const ny = it.y + speed * dt;
        const hit = ny >= 74 && ny <= 90 && it.lane === laneRef.current;
        if (hit) {
          if (it.kind === 'storm') {
            livesRef.current -= 1;
            setLives(livesRef.current);
            safePlay('hit');
            if (livesRef.current <= 0) {
              finishedRef.current = true;
              finishCb.current(scoreRef.current);
              return;
            }
          } else {
            const pts = it.kind === 'star' ? 10 : 5;
            scoreRef.current += pts;
            setScore(scoreRef.current);
            safePlay('coin');
          }
          continue;
        }
        if (ny < 106) kept.push({ ...it, y: ny });
      }
      itemsRef.current = kept;
      setItems([...kept]);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, calm]);

  const onFieldPointer = (e: React.PointerEvent) => {
    const r = fieldRef.current?.getBoundingClientRect();
    if (!r) return;
    const rel = (e.clientX - r.left) / r.width;
    moveLane(rel < 1 / 3 ? 0 : rel < 2 / 3 ? 1 : 2);
  };

  const laneX = (l: 0 | 1 | 2) => (l === 0 ? 18 : l === 1 ? 50 : 82);

  return (
    <div className="arc-play-wrap">
      <div className="arc-hud">
        <span data-testid="arc-score">⭐ {score}</span>
        <span>{'💖'.repeat(Math.max(0, lives))}{'🤍'.repeat(Math.max(0, 3 - lives))}</span>
      </div>
      <div
        ref={fieldRef}
        className="arc-field arc-sky"
        data-testid="cloud-hop-field"
        onPointerDown={onFieldPointer}
      >
        {[0, 1, 2].map((l) => (
          <div key={l} className="arc-lane-guide" style={{ left: `${laneX(l as 0 | 1 | 2)}%` }} />
        ))}
        {items.map((it) => (
          <span
            key={it.id}
            className="arc-item"
            style={{ left: `${laneX(it.lane)}%`, top: `${it.y}%` }}
            aria-hidden="true"
          >
            {it.kind === 'star' ? '⭐' : it.kind === 'storm' ? '⛈️' : '💖'}
          </span>
        ))}
        <div className="arc-player" style={{ left: `${laneX(lane)}%` }} aria-label="Mochi">☁️</div>
      </div>
      <div className="arc-ctrl-row">
        <button type="button" className="btn-soft" aria-label="Move left" onClick={() => moveLane(Math.max(0, lane - 1) as 0 | 1 | 2)}>⬅ Left</button>
        <button type="button" className="btn-soft" aria-label="Move right" onClick={() => moveLane(Math.min(2, lane + 1) as 0 | 1 | 2)}>Right ➡</button>
      </div>
    </div>
  );
}
