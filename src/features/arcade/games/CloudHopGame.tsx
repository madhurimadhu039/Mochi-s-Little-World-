import { useEffect, useRef, useState } from 'react';
import { difficultyScale } from '../logic';
import { sound } from '../../../audio/engine';
import type { ArcadeGameProps } from '../types';

interface SkyItem { id: number; lane: 0 | 1 | 2; y: number; kind: 'star' | 'storm' | 'heart' }

/** Game 1: Cloud Hop — steer Mochi across 3 sky lanes to collect stars & dodge storm clouds. */
export function CloudHopGame({ paused, calm, onFinish }: ArcadeGameProps) {
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const [items, setItems] = useState<SkyItem[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);

  const laneRef = useRef<0 | 1 | 2>(1);
  const itemsRef = useRef<SkyItem[]>([]);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const elapsedRef = useRef(0);
  const spawnAccRef = useRef(0);
  const idRef = useRef(1);
  const finishedRef = useRef(false);
  const finishCb = useRef(onFinish);
  finishCb.current = onFinish;

  const moveLane = (next: 0 | 1 | 2) => {
    laneRef.current = next;
    setLane(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused) return;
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
      if (finishedRef.current) return;
      const dt = Math.min(0.05, (now - last) / 1000);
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
            sound.play('hit');
            if (livesRef.current <= 0) {
              finishedRef.current = true;
              finishCb.current(scoreRef.current);
              return;
            }
          } else {
            const pts = it.kind === 'star' ? 10 : 5;
            scoreRef.current += pts;
            setScore(scoreRef.current);
            sound.play('coin');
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

  const laneX = (l: 0 | 1 | 2) => (l === 0 ? 18 : l === 1 ? 50 : 82);

  return (
    <div className="arc-play-wrap">
      <div className="arc-hud">
        <span data-testid="arc-score">⭐ {score}</span>
        <span>{'💖'.repeat(Math.max(0, lives))}{'🤍'.repeat(Math.max(0, 3 - lives))}</span>
      </div>
      <div className="arc-field arc-sky" data-testid="cloud-hop-field">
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
