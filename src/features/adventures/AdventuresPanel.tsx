import { useEffect, useRef, useState } from 'react';
import { FRIENDS, FRIEND_IDS } from '../../data/friends';
import { FriendSprite } from '../../components/FriendsOnIsland';
import { useDialogAccessibility } from '../../shared/PanelShell';
import { sound } from '../../audio/engine';
import type { ActivityId, AdventuresState } from './types';
import type { FriendId } from '../../types';

interface Props {
  adventures: AdventuresState;
  onComplete: (
    activityId: ActivityId,
    activityName: string,
    companions: FriendId[],
    score: number,
    xpEarned: number,
    emoji: string,
    summary: string,
  ) => void;
  onClose: () => void;
}

const SNACKS = [
  { id: 'tea', emoji: '🍵', label: 'Tea' },
  { id: 'berry', emoji: '🫐', label: 'Berry' },
  { id: 'cake', emoji: '🧁', label: 'Cupcake' },
  { id: 'cookie', emoji: '🍪', label: 'Cookie' },
];
const HIDE_SPOTS = [
  { label: 'Big Bush', emoji: '🌳' },
  { label: 'Flower Pot', emoji: '🪴' },
  { label: 'Cloud Cushion', emoji: '☁️' },
  { label: 'Red Mushroom', emoji: '🍄' },
];

export default function AdventuresPanel({ adventures, onComplete, onClose }: Props) {
  const [selected, setSelected] = useState<FriendId[]>(['pip', 'bramble']);
  const [mode, setMode] = useState<'lobby' | ActivityId | 'result'>('lobby');
  const [result, setResult] = useState<{ title: string; emoji: string; score: number; xp: number; line: string } | null>(null);

  // Hide & Seek state
  const [hidingIdx, setHidingIdx] = useState(0);
  const [tries, setTries] = useState(3);
  const [hsHint, setHsHint] = useState('');

  // Butterfly / Star timed catch state
  const [targets, setTargets] = useState<{ id: number; x: number; y: number; emoji: string }[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(8);
  const timerRef = useRef<number | undefined>(undefined);
  const spawnRef = useRef<number | undefined>(undefined);

  // Group Picnic Rally state
  const [round, setRound] = useState(0);
  const [wantSnack, setWantSnack] = useState(SNACKS[0]);
  const [picnicScore, setPicnicScore] = useState(0);

  const closeRef = useDialogAccessibility(onClose);
  const lead = selected[0] ?? 'pip';

  useEffect(() => () => {
    window.clearInterval(timerRef.current);
    window.clearInterval(spawnRef.current);
  }, []);

  const toggleFriend = (id: FriendId) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.length > 1 ? prev.filter((f) => f !== id) : prev;
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const finishGame = (activityId: ActivityId, name: string, pts: number, emoji: string, line: string) => {
    window.clearInterval(timerRef.current);
    window.clearInterval(spawnRef.current);
    const xp = Math.max(10, Math.min(45, 10 + pts * 4));
    setResult({ title: name, emoji, score: pts, xp, line });
    setMode('result');
    sound.play('levelup');
    onComplete(activityId, name, selected, pts, xp, emoji, line);
  };

  const startHideSeek = () => {
    setHidingIdx(Math.floor(Math.random() * HIDE_SPOTS.length));
    setTries(3);
    setHsHint(`${FRIENDS[lead].name} giggled and hid! Tap a spot to peek.`);
    setMode('hide-seek');
    sound.play('pop');
  };

  const guessSpot = (i: number) => {
    if (i === hidingIdx) {
      const pts = tries;
      finishGame('hide-seek', 'Hide & Seek', pts, '🙈', `"You found me!" laughed ${FRIENDS[lead].name}.`);
    } else if (tries <= 1) {
      finishGame('hide-seek', 'Hide & Seek', 1, '🤗', `${FRIENDS[lead].name} popped out anyway for a hug!`);
    } else {
      setTries((t) => t - 1);
      setHsHint(`Empty! Keep peeking… (${tries - 1} tries left)`);
      sound.play('boing');
    }
  };

  const startCatch = (kind: 'butterfly' | 'stars') => {
    setScore(0);
    setTimeLeft(8);
    const emojiSet = kind === 'butterfly' ? ['🦋', '🌸', '🦋'] : ['⭐', '🌟', '💫'];
    const makeOne = (id: number) => ({
      id,
      x: 12 + Math.random() * 74,
      y: 18 + Math.random() * 62,
      emoji: emojiSet[Math.floor(Math.random() * emojiSet.length)],
    });
    let nextId = 10;
    setTargets([makeOne(1), makeOne(2), makeOne(3), makeOne(4)]);
    setMode(kind);
    sound.play('switch');

    let left = 8;
    let curScore = 0;
    spawnRef.current = window.setInterval(() => {
      setTargets((prev) => (prev.length < 5 ? [...prev, makeOne(nextId++)] : prev));
    }, 900);
    timerRef.current = window.setInterval(() => {
      left -= 1;
      setTimeLeft(left);
      if (left <= 0) {
        finishGame(
          kind,
          kind === 'butterfly' ? 'Butterfly Catch' : 'Star Gather',
          curScore,
          kind === 'butterfly' ? '🦋' : '⭐',
          `${selected.map((id) => FRIENDS[id].name).join(' & ')} cheered for all ${curScore} caught!`,
        );
      }
    }, 1000);
    // Keep closure reference in sync
    (catchScoreRef.current as { add: () => void }).add = () => { curScore += 1; setScore(curScore); };
  };
  const catchScoreRef = useRef<{ add: () => void }>({ add: () => {} });

  const startPicnic = () => {
    const group = selected.length >= 2 ? selected : ['pip', 'bramble'] as FriendId[];
    if (selected.length < 2) setSelected(group);
    setRound(0);
    setPicnicScore(0);
    setWantSnack(SNACKS[Math.floor(Math.random() * SNACKS.length)]);
    setMode('picnic');
    sound.play('switch');
  };

  const serveSnack = (snackId: string) => {
    const ok = snackId === wantSnack.id;
    const nextScore = picnicScore + (ok ? 2 : 0);
    sound.play(ok ? 'sparkle' : 'pop');
    if (round >= 3) {
      finishGame(
        'picnic',
        'Group Cloud Picnic',
        nextScore,
        '🧺',
        `Cozy group feast with ${selected.map((id) => FRIENDS[id].name).join(', ')}!`,
      );
      return;
    }
    setPicnicScore(nextScore);
    setRound((r) => r + 1);
    setWantSnack(SNACKS[Math.floor(Math.random() * SNACKS.length)]);
  };

  const activeFriend = selected[round % selected.length] ?? 'pip';

  return (
    <div className="scrim" onClick={onClose}>
      <section
        className="panel panel-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adv-title"
        data-testid="adventures-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2 id="adv-title">🧭 Companion Adventures</h2>
          <button ref={closeRef} type="button" className="round" aria-label="Close adventures" onClick={onClose}>✕</button>
        </header>
        <p className="panel-sub">
          Play mini-adventures with your companions to earn Friendship XP! ({adventures.completedCount} completed)
        </p>

        {mode === 'lobby' && (
          <>
            <div className="sub-card">
              <h3>1. Pick 1–3 Companions</h3>
              <div className="adv-roster">
                {FRIEND_IDS.map((id) => {
                  const def = FRIENDS[id];
                  const on = selected.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`roster-chip${on ? ' active' : ''}`}
                      aria-pressed={on}
                      onClick={() => toggleFriend(id)}
                    >
                      <span>{def.emoji}</span>
                      <small>{def.name}</small>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="adv-grid">
              <button type="button" className="adv-card" data-testid="adv-start-hide" onClick={startHideSeek}>
                <span className="adv-icon">🙈</span>
                <strong>Hide &amp; Seek</strong>
                <small>Spot where {FRIENDS[lead].name} is hiding!</small>
              </button>
              <button type="button" className="adv-card" data-testid="adv-start-butterfly" onClick={() => startCatch('butterfly')}>
                <span className="adv-icon">🦋</span>
                <strong>Butterfly Catch</strong>
                <small>Tap fluttering meadow butterflies!</small>
              </button>
              <button type="button" className="adv-card" data-testid="adv-start-stars" onClick={() => startCatch('stars')}>
                <span className="adv-icon">⭐</span>
                <strong>Star Gather</strong>
                <small>Collect twinkling sky stars together!</small>
              </button>
              <button type="button" className="adv-card" data-testid="adv-start-picnic" onClick={startPicnic}>
                <span className="adv-icon">🧺</span>
                <strong>Group Cloud Picnic</strong>
                <small>Serve snacks to your whole group!</small>
              </button>
            </div>

            {adventures.history.length > 0 && (
              <div className="sub-card">
                <h3>📜 Recent Adventures</h3>
                <div className="adv-history">
                  {adventures.history.slice(0, 4).map((h) => (
                    <div key={h.id} className="adv-hist-row">
                      <span>{h.emoji} <b>{h.activityName}</b></span>
                      <small>+{h.xpEarned} XP · Score {h.score}</small>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {mode === 'hide-seek' && (
          <div className="adv-stage">
            <p className="dream-msg">{hsHint}</p>
            <div className="hide-grid">
              {HIDE_SPOTS.map((s, i) => (
                <button key={s.label} type="button" className="hide-btn" data-testid={`hide-spot-${i}`} onClick={() => guessSpot(i)}>
                  <span style={{ fontSize: 38 }}>{s.emoji}</span>
                  <strong>{s.label}</strong>
                </button>
              ))}
            </div>
          </div>
        )}

        {(mode === 'butterfly' || mode === 'stars') && (
          <div className="adv-stage">
            <div className="adv-hud">
              <span>{mode === 'butterfly' ? '🦋' : '⭐'} Score: <b>{score}</b></span>
              <span>⏱ {timeLeft}s</span>
            </div>
            <div className={`catch-field${mode === 'stars' ? ' night' : ''}`}>
              {targets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="catch-target ambient friend-bob"
                  style={{ left: `${t.x}%`, top: `${t.y}%` }}
                  aria-label={`Catch ${mode}`}
                  onClick={() => {
                    sound.play(mode === 'stars' ? 'star' : 'sparkle');
                    catchScoreRef.current.add();
                    setTargets((prev) => prev.filter((x) => x.id !== t.id));
                  }}
                >
                  {t.emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === 'picnic' && (
          <div className="adv-stage">
            <div className="adv-hud">
              <span>🧺 Round {round + 1}/4</span>
              <span>Score: <b>{picnicScore}</b></span>
            </div>
            <div className="picnic-ask">
              <FriendSprite id={activeFriend} mood="happy" size={76} />
              <div className="bubble">{FRIENDS[activeFriend].name}: &ldquo;Ooh, may I have {wantSnack.emoji} {wantSnack.label}?&rdquo;</div>
            </div>
            <div className="snack-row">
              {SNACKS.map((sn) => (
                <button key={sn.id} type="button" className="hide-btn" onClick={() => serveSnack(sn.id)}>
                  <span style={{ fontSize: 34 }}>{sn.emoji}</span>
                  <strong>{sn.label}</strong>
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === 'result' && result && (
          <div className="adv-result" data-testid="adv-result">
            <span className="result-emoji">{result.emoji}</span>
            <h3>{result.title} Complete!</h3>
            <p>{result.line}</p>
            <div className="result-badges">
              <span className="basket-pill">Score: <b>{result.score}</b></span>
              <span className="basket-pill rare">+{result.xp} Friendship XP each!</span>
            </div>
            <button type="button" className="btn-primary" onClick={() => setMode('lobby')}>
              Play Another Adventure
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
