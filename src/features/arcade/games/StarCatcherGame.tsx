import { useEffect, useRef, useState } from 'react';
import { computeComboPoints, difficultyScale } from '../logic';
import { sound } from '../../../audio/engine';
import type { ArcadeGameProps } from '../types';

interface Drop { id: number; x: number; y: number; kind: 'gold' | 'rainbow' }

function safePlay(sfx: Parameters<typeof sound.play>[0]) {
  try { sound.play(sfx); } catch { /* ignore audio errors */ }
}

/** Game 2: Star Catcher — slide Mochi's basket to catch falling stars before 3 slip by. */
export function StarCatcherGame({ paused, calm, onFinish }: ArcadeGameProps) {
  const [basketX, setBasketX] = useState(50);
  const [drops, setDrops] = useState<Drop[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [misses, setMisses] = useState(0);

  const fieldRef = useRef<HTMLDivElement>(null);
  const xRef = useRef(50);
  const dropsRef = useRef<Drop[]>([]);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const missRef = useRef(0);
  const elapsedRef = useRef(0);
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

  const setX = (v: number) => {
    if (paused || doneRef.current) return;
    const clamped = Math.max(10, Math.min(90, v));
    xRef.current = clamped;
    setBasketX(clamped);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || doneRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); setX(xRef.current - 12); }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); setX(xRef.current + 12); }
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
      elapsedRef.current += dt;
      const diff = difficultyScale(elapsedRef.current, calm);

      spawnRef.current += dt;
      if (spawnRef.current >= Math.max(0.55, 1.15 / diff)) {
        spawnRef.current = 0;
        dropsRef.current.push({
          id: idRef.current++,
          x: 10 + Math.random() * 80,
          y: -6,
          kind: Math.random() < 0.2 ? 'rainbow' : 'gold',
        });
      }

      const speed = 34 * diff;
      const next: Drop[] = [];
      for (const d of dropsRef.current) {
        const ny = d.y + speed * dt;
        const caught = ny >= 76 && ny <= 92 && Math.abs(d.x - xRef.current) <= 14;
        if (caught) {
          comboRef.current += 1;
          setCombo(comboRef.current);
          const pts = computeComboPoints(d.kind === 'rainbow' ? 25 : 10, comboRef.current);
          scoreRef.current += pts;
          setScore(scoreRef.current);
          safePlay(comboRef.current % 3 === 0 ? 'combo' : 'star');
          continue;
        }
        if (ny > 100) {
          comboRef.current = 0;
          setCombo(0);
          missRef.current += 1;
          setMisses(missRef.current);
          safePlay('miss');
          if (missRef.current >= 3) {
            doneRef.current = true;
            finishCb.current(scoreRef.current);
            return;
          }
          continue;
        }
        next.push({ ...d, y: ny });
      }
      dropsRef.current = next;
      setDrops([...next]);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, calm]);

  const onPointer = (e: React.PointerEvent) => {
    const r = fieldRef.current?.getBoundingClientRect();
    if (!r) return;
    setX(((e.clientX - r.left) / r.width) * 100);
  };

  return (
    <div className="arc-play-wrap">
      <div className="arc-hud">
        <span data-testid="arc-score">⭐ {score}</span>
        <span>Combo ×{Math.min(3, 1 + Math.floor(combo / 3) * 0.5).toFixed(1)}</span>
        <span>Miss: {misses}/3</span>
      </div>
      <div
        ref={fieldRef}
        className="arc-field arc-night"
        onPointerMove={(e) => { if (e.buttons > 0 || e.pointerType === 'touch') onPointer(e); }}
        onPointerDown={(e) => {
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore in synthetic events */ }
          onPointer(e);
        }}
        data-testid="star-catcher-field"
      >
        {drops.map((d) => (
          <span key={d.id} className="arc-item" style={{ left: `${d.x}%`, top: `${d.y}%` }} aria-hidden="true">
            {d.kind === 'rainbow' ? '🌈' : '🌟'}
          </span>
        ))}
        <div className="arc-player arc-basket" style={{ left: `${basketX}%` }} aria-label="Star basket">🧺</div>
      </div>
      <div className="arc-ctrl-row">
        <button type="button" className="btn-soft" aria-label="Move basket left" onClick={() => setX(xRef.current - 12)}>⬅ Left</button>
        <button type="button" className="btn-soft" aria-label="Move basket right" onClick={() => setX(xRef.current + 12)}>Right ➡</button>
      </div>
    </div>
  );
}
