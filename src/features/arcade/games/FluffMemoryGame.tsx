import { useEffect, useRef, useState } from 'react';
import { computeMemoryScore } from '../logic';
import { sound } from '../../../audio/engine';
import type { ArcadeGameProps } from '../types';

const PAIRS = ['☁️', '🐥', '🍄', '🐰', '🌼', '⭐'];

interface Card { id: number; emoji: string; matched: boolean }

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
  const timerRef = useRef<number | undefined>(undefined);
  const flipTimer = useRef<number | undefined>(undefined);
  const finishCb = useRef(onFinish);
  finishCb.current = onFinish;

  useEffect(() => {
    if (paused) return;
    timerRef.current = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(timerRef.current);
  }, [paused]);

  useEffect(() => () => {
    window.clearInterval(timerRef.current);
    window.clearTimeout(flipTimer.current);
  }, []);

  const tapCard = (idx: number) => {
    if (paused || lockRef.current || flipped.includes(idx) || deck[idx].matched) return;
    sound.play('pop');
    const nextFlip = [...flipped, idx];
    setFlipped(nextFlip);
    if (nextFlip.length < 2) return;

    const [a, b] = nextFlip;
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    lockRef.current = true;

    if (deck[a].emoji === deck[b].emoji) {
      sound.play('coin');
      const nextDeck = deck.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
      setDeck(nextDeck);
      setFlipped([]);
      lockRef.current = false;
      if (nextDeck.every((c) => c.matched)) {
        window.clearInterval(timerRef.current);
        finishCb.current(computeMemoryScore(PAIRS.length, nextMoves, elapsed));
      }
    } else {
      flipTimer.current = window.setTimeout(() => {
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
