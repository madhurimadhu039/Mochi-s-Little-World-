import { useEffect, useRef, useState } from 'react';
import { computeComboPoints, judgeRhythmHit } from '../logic';
import { sound } from '../../../audio/engine';
import type { ArcadeGameProps } from '../types';

interface Note { id: number; lane: 0 | 1 | 2; y: number }

const LANE_KEYS = ['1 / A', '2 / S', '3 / D'];
const LANE_ICONS = ['🌸', '⭐', '💧'];

function safePlay(sfx: Parameters<typeof sound.play>[0]) {
  try { sound.play(sfx); } catch { /* ignore audio errors */ }
}

/** Game 4: Rhythm Tap — tap matching lane as falling notes cross the glowing ring. */
export function RhythmTapGame({ paused, calm, onFinish }: ArcadeGameProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [feedback, setFeedback] = useState('');

  const notesRef = useRef<Note[]>([]);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const spawnRef = useRef(0);
  const leftRef = useRef(20);
  const idRef = useRef(1);
  const mountedRef = useRef(true);
  const doneRef = useRef(false);
  const finishCb = useRef(onFinish);
  finishCb.current = onFinish;

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const hitLane = (lane: 0 | 1 | 2) => {
    if (paused || doneRef.current) return;
    const candidate = notesRef.current
      .filter((n) => n.lane === lane)
      .sort((a, b) => Math.abs(a.y - 84) - Math.abs(b.y - 84))[0];
    if (!candidate) {
      comboRef.current = 0;
      setCombo(0);
      setFeedback('Oops!');
      safePlay('miss');
      return;
    }
    const verdict = judgeRhythmHit(Math.abs(candidate.y - 84));
    if (verdict === 'miss') {
      comboRef.current = 0;
      setCombo(0);
      setFeedback('Too early!');
      safePlay('miss');
      return;
    }
    notesRef.current = notesRef.current.filter((n) => n.id !== candidate.id);
    setNotes([...notesRef.current]);
    comboRef.current += 1;
    setCombo(comboRef.current);
    const pts = computeComboPoints(verdict === 'perfect' ? 20 : 12, comboRef.current);
    scoreRef.current += pts;
    setScore(scoreRef.current);
    setFeedback(verdict === 'perfect' ? '✨ Perfect!' : '👍 Good!');
    safePlay(verdict === 'perfect' ? 'combo' : 'coin');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || doneRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === '1' || e.key === 'a' || e.key === 'A') { e.preventDefault(); hitLane(0); }
      if (e.key === '2' || e.key === 's' || e.key === 'S') { e.preventDefault(); hitLane(1); }
      if (e.key === '3' || e.key === 'd' || e.key === 'D') { e.preventDefault(); hitLane(2); }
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
      const gap = calm ? 0.95 : 0.68;
      if (spawnRef.current >= gap) {
        spawnRef.current = 0;
        notesRef.current.push({ id: idRef.current++, lane: Math.floor(Math.random() * 3) as 0 | 1 | 2, y: -6 });
      }

      const speed = calm ? 36 : 50;
      const next = notesRef.current.map((n) => ({ ...n, y: n.y + speed * dt })).filter((n) => n.y < 104);
      notesRef.current = next;
      setNotes([...next]);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, calm]);

  const laneX = (l: 0 | 1 | 2) => (l === 0 ? 18 : l === 1 ? 50 : 82);

  return (
    <div className="arc-play-wrap">
      <div className="arc-hud">
        <span data-testid="arc-score">🎵 {score}</span>
        <span>{feedback || `Combo ${combo}`}</span>
        <span>⏱ {timeLeft}s</span>
      </div>
      <div className="arc-field arc-rhythm" data-testid="rhythm-tap-field">
        <div className="arc-hit-line" aria-hidden="true" />
        {notes.map((n) => (
          <span key={n.id} className="arc-item" style={{ left: `${laneX(n.lane)}%`, top: `${n.y}%` }} aria-hidden="true">
            {LANE_ICONS[n.lane]}
          </span>
        ))}
      </div>
      <div className="arc-ctrl-row three">
        {([0, 1, 2] as const).map((l) => (
          <button
            key={l}
            type="button"
            className="btn-soft arc-pad"
            aria-label={`Hit lane ${l + 1}`}
            onPointerDown={(e) => {
              e.preventDefault();
              hitLane(l);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                hitLane(l);
              }
            }}
          >
            {LANE_ICONS[l]} <small>{LANE_KEYS[l]}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
