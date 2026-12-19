import { useCallback, useEffect, useRef, useState } from 'react';
import { ARCADE_GAMES, ARCADE_GAME_IDS, ARCADE_MILESTONES, computeStars } from './logic';
import { ArcadeErrorBoundary } from './ArcadeErrorBoundary';
import { CloudHopGame } from './games/CloudHopGame';
import { StarCatcherGame } from './games/StarCatcherGame';
import { FluffMemoryGame } from './games/FluffMemoryGame';
import { RhythmTapGame } from './games/RhythmTapGame';
import { GardenWhackGame } from './games/GardenWhackGame';
import { BubblePopGame } from './games/BubblePopGame';
import { useDialogAccessibility } from '../../shared/PanelShell';
import { ConfirmInline, PanelHeader } from '../../shared/PanelKit';
import { sound } from '../../audio/engine';
import type { ArcadeGameId, ArcadeState } from './types';

interface Props {
  arcade: ArcadeState;
  calm: boolean;
  onRecordResult: (gameId: ArcadeGameId, score: number) => {
    score: number;
    stars: number;
    isNewBest: boolean;
    newlyUnlocked: { id: string; title: string; icon: string }[];
  };
  onReset: () => void;
  onClose: () => void;
}

type View = 'lobby' | 'intro' | 'playing' | 'result';

function safePlay(sfx: Parameters<typeof sound.play>[0]) {
  try {
    sound.play(sfx);
  } catch {
    /* audio failure must never block gameplay */
  }
}

export default function ArcadePanel({ arcade, calm, onRecordResult, onReset, onClose }: Props) {
  const [view, setView] = useState<View>('lobby');
  const [gameId, setGameId] = useState<ArcadeGameId | null>(null);
  const [paused, setPaused] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [result, setResult] = useState<{ score: number; stars: number; isNewBest: boolean } | null>(null);
  const mountedRef = useRef(true);
  const closeRef = useDialogAccessibility(onClose);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Automatically pause active games if the browser tab is hidden (mobile app switching).
  useEffect(() => {
    if (view !== 'playing') return;
    const onVis = () => {
      if (document.hidden && mountedRef.current) setPaused(true);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [view]);

  const meta = gameId ? ARCADE_GAMES[gameId] : null;

  const openGame = (id: ArcadeGameId) => {
    setGameId(id);
    setPaused(false);
    setResult(null);
    setView('intro');
    safePlay('switch');
  };

  const startGame = useCallback(() => {
    setPaused(false);
    setResult(null);
    setRunKey((k) => k + 1);
    setView('playing');
    safePlay('sparkle');
  }, []);

  const exitToLobby = useCallback(() => {
    setPaused(false);
    setResult(null);
    setView('lobby');
  }, []);

  const handleFinish = useCallback((rawScore: number) => {
    if (!gameId || !mountedRef.current) return;
    const safeScore = Number.isFinite(rawScore) ? Math.max(0, Math.round(rawScore)) : 0;
    let res: { score: number; stars: number; isNewBest: boolean };
    try {
      const saved = onRecordResult(gameId, safeScore);
      res = { score: saved.score, stars: saved.stars, isNewBest: saved.isNewBest };
    } catch (err) {
      // Never let a reward/storage/event error block the game-over screen!
      console.error('[Mochi Arcade] Failed to save result:', err);
      res = { score: safeScore, stars: computeStars(gameId, safeScore), isNewBest: false };
    }
    if (!mountedRef.current) return;
    setResult(res);
    setPaused(false);
    setView('result');
    safePlay(res.stars >= 1 ? 'win' : 'gameover');
  }, [gameId, onRecordResult]);

  const renderGame = () => {
    if (!gameId) return null;
    const props = { paused, calm, onFinish: handleFinish };
    switch (gameId) {
      case 'cloud-hop': return <CloudHopGame key={runKey} {...props} />;
      case 'star-catcher': return <StarCatcherGame key={runKey} {...props} />;
      case 'fluff-memory': return <FluffMemoryGame key={runKey} {...props} />;
      case 'rhythm-tap': return <RhythmTapGame key={runKey} {...props} />;
      case 'garden-whack': return <GardenWhackGame key={runKey} {...props} />;
      case 'bubble-pop': return <BubblePopGame key={runKey} {...props} />;
    }
  };

  return (
    <div className="scrim" onClick={onClose}>
      <section
        className="panel panel-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="arcade-title"
        data-testid="arcade-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <PanelHeader
          id="arcade-title"
          icon="🎮"
          title={meta && view !== 'lobby' ? meta.name : "Mochi's Arcade"}
          description={
            meta && view !== 'lobby'
              ? meta.tagline
              : `6 cozy mini-games · ${arcade.totalStars}/${ARCADE_GAME_IDS.length * 3} Arcade stars · ${arcade.totalPlays} played`
          }
          howToPlay={
            meta && view !== 'lobby'
              ? `${meta.instructions} Controls: ${meta.controls}`
              : 'Pick any game to read its instructions, press Start, earn up to 3 stars, and unlock bonus Wardrobe, Scrapbook, and Friendship XP rewards!'
          }
          onBack={view !== 'lobby' ? exitToLobby : undefined}
          onClose={onClose}
          closeRef={closeRef}
        />

        {view === 'lobby' && (
          <>
            <div className="arc-lobby-grid">
              {ARCADE_GAME_IDS.map((id) => {
                const g = ARCADE_GAMES[id];
                const rec = arcade.records[id];
                return (
                  <button
                    key={id}
                    type="button"
                    className="arc-lobby-card"
                    style={{ '--arc-bg': g.accent } as React.CSSProperties}
                    data-testid={`arcade-open-${id}`}
                    onClick={() => openGame(id)}
                  >
                    <span className="arc-lobby-icon" aria-hidden="true">{g.icon}</span>
                    <strong>{g.name}</strong>
                    <small>{g.tagline}</small>
                    <div className="arc-stars" aria-label={`${rec.bestStars} of 3 stars`}>
                      {'⭐'.repeat(rec.bestStars)}{'☆'.repeat(3 - rec.bestStars)}
                    </div>
                    <span className="arc-best">
                      {rec.plays > 0 ? `Best: ${rec.bestScore}` : 'Not played yet'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="sub-card">
              <div className="sub-card-head">
                <h3>🏅 Arcade Milestones</h3>
                <span>{arcade.unlockedMilestones.length}/{ARCADE_MILESTONES.length} unlocked</span>
              </div>
              <div className="decor-strip">
                {ARCADE_MILESTONES.map((m) => {
                  const done = arcade.unlockedMilestones.includes(m.id);
                  return (
                    <span key={m.id} className={`decor-chip${done ? ' on' : ''}`} title={done ? m.title : m.hint}>
                      {done ? m.icon : '🔒'} {m.secret && !done ? 'Secret Milestone' : m.title}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="panel-footer">
              <ConfirmInline
                triggerLabel="Reset arcade scores"
                prompt="Clear all arcade scores and stars?"
                confirmLabel="Yes, reset"
                onConfirm={onReset}
              />
            </div>
          </>
        )}

        {view === 'intro' && meta && (
          <div className="arc-intro" data-testid="arcade-intro">
            <span className="arc-intro-icon" aria-hidden="true">{meta.icon}</span>
            <h3>{meta.name}</h3>
            <p>{meta.instructions}</p>
            <p className="arc-ctrl-note"><b>Controls:</b> {meta.controls}</p>
            <div className="arc-thresholds">
              <span>⭐ {meta.starThresholds[0]}</span>
              <span>⭐⭐ {meta.starThresholds[1]}</span>
              <span>⭐⭐⭐ {meta.starThresholds[2]}</span>
            </div>
            <div className="preview-actions" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn-primary" data-testid="arcade-start-btn" onClick={startGame}>
                ▶ Start Game
              </button>
              <button type="button" className="btn-soft" onClick={exitToLobby}>
                Back
              </button>
            </div>
          </div>
        )}

        {view === 'playing' && meta && (
          <div data-testid="arcade-playing">
            <ArcadeErrorBoundary key={`${gameId}-${runKey}`} onRetry={startGame} onBack={exitToLobby}>
              {renderGame()}
            </ArcadeErrorBoundary>
            <div className="arc-bar">
              <button type="button" className="btn-soft sm" data-testid="arcade-pause-btn" onClick={() => setPaused((p) => !p)}>
                {paused ? '▶ Resume' : '⏸ Pause'}
              </button>
              <button type="button" className="btn-soft sm" data-testid="arcade-restart-btn" onClick={startGame}>
                🔄 Restart
              </button>
              <button type="button" className="btn-soft sm" data-testid="arcade-exit-btn" onClick={exitToLobby}>
                🚪 Exit
              </button>
            </div>
          </div>
        )}

        {view === 'result' && meta && result && (
          <div className="adv-result" data-testid="arcade-result">
            <span className="result-emoji" aria-hidden="true">{meta.icon}</span>
            <h3>{result.isNewBest ? '🎉 New Best Score!' : 'Round Complete!'}</h3>
            <div className="arc-result-stars" aria-label={`${result.stars} stars earned`}>
              {'⭐'.repeat(result.stars)}{'☆'.repeat(3 - result.stars)}
            </div>
            <div className="result-badges">
              <span className="basket-pill">Score: <b>{result.score}</b></span>
              <span className="basket-pill">Best: <b>{arcade.records[meta.id].bestScore}</b></span>
              <span className="basket-pill rare">+10 Friendship XP!</span>
            </div>
            <div className="preview-actions" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn-primary" onClick={startGame}>▶ Play Again</button>
              <button type="button" className="btn-soft" onClick={exitToLobby}>All Games</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
