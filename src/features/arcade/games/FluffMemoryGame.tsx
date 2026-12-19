import { useEffect, useRef, useState } from 'react';
import { computeMemoryScore } from '../logic';
import { sound } from '../../../audio/engine';
import type { ArcadeGameProps } from '../types';

const PAIRS = ['☁️', '🐥', '🍄', '🐰', '🌼', '⭐'];

interface Card { id: number; emoji: string; matched: boolean }

function safePlay(sfx: Parameters<typeof sound.play>[0]) {
  try { sound.play(sfx); } catch { /* ignore audio errors */ }
}

function shuffledDeck(): Card[] {
  const arr = [...PAIRS, ...PAIRS].map((emoji, i) => ({ id: i, emoji, matched: false }));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Game 3: Fluff Memory — flip and match all 6 pastel pairs. */
export function FluffMemoryGame({ paused, onFinish }: ArcadeGameProps) {
  const [deck, setDeck] = useState<Card[]>(shuffledDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const lockRef = useRef(false);
  const doneRef = useRef(false);
  const mountedRef = useRef(true);
  const timerRef = useRef<number | undefined>(undefined);
  const flipTimer = useRef<number | undefined>(undefined);
  const finishCb = useRef(onFinish);
  finishCb.current = onFinish;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      window.clearInterval(timerRef.current);
      window.clearTimeout(flipTimer.current);
    };
  }, []);

  useEffect(() => {
    if (paused) {
      // Cancel any pending mismatch flip-back while paused so board stays frozen.
      window.clearTimeout(flipTimer.current);
      if (lockRef.current && flipped.length === 2) {
        lockRef.current = false;
        setFlipped([]);
      }
      return;
    }
    if (doneRef.current) return;
    timerRef.current = window.setInterval(() => {
      if (!document.hidden && mountedRef.current && !doneRef.current) {
        setElapsed((e) => e + 1);
      }
    }, 1000);
    return () => window.clearInterval(timerRef.current);
  }, [paused]); // eslint-disable-line react-hooks/exhaustive-deps

  const tapCard = (idx: number) => {
    if (paused || doneRef.current || lockRef.current || flipped.includes(idx) || deck[idx].matched) return;
    safePlay('pop');
    const nextFlip = [...flipped, idx];
    setFlipped(nextFlip);
    if (nextFlip.length < 2) return;

    const [a, b] = nextFlip;
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    lockRef.current = true;

    if (deck[a].emoji === deck[b].emoji) {
      safePlay('coin');
      const nextDeck = deck.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
      setDeck(nextDeck);
      setFlipped([]);
      lockRef.current = false;
      if (nextDeck.every((c) => c.matched)) {
        doneRef.current = true;
        window.clearInterval(timerRef.current);
        finishCb.current(computeMemoryScore(PAIRS.length, nextMoves, elapsed));
      }
    } else {
      window.clearTimeout(flipTimer.current);
      flipTimer.current = window.setTimeout(() => {
        if (!mountedRef.current) return;
        setFlipped([]);
        lockRef.current = false;
      }, 520);
    }
  };

  return (
    <div className="arc-play-wrap">
      <div className="arc-hud">
        <span>Moves: <b>{moves}</b></span>
        <span>Pairs: <b>{deck.filter((c) => c.matched).length / 2}/{PAIRS.length}</b></span>
        <span>⏱ {elapsed}s</span>
      </div>
      <div className="arc-mem-grid" data-testid="fluff-memory-grid">
        {deck.map((c, i) => {
          const shown = c.matched || flipped.includes(i);
          return (
            <button
              key={c.id}
              type="button"
              className={`arc-mem-card${shown ? ' open' : ''}${c.matched ? ' done' : ''}`}
              aria-label={shown ? c.emoji : `Hidden card ${i + 1}`}
              onClick={() => tapCard(i)}
            >
              {shown ? c.emoji : '☁️'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
