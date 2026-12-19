import { useEffect, useRef, useState } from 'react';
import { BAITS, FISH_CATALOG, POND_DECORS, RODS } from './data';
import { pickCatch } from './useFishing';
import { useDialogAccessibility } from '../../shared/PanelShell';
import { sound } from '../../audio/engine';
import type { BaitId, FishDef, FishingPhase, FishingState, RodId } from './types';
import type { TimeOfDay } from '../../types';

interface Props {
  fishing: FishingState;
  time: TimeOfDay;
  calm: boolean;
  dailyAvailable: boolean;
  onRecordCatch: (fish: FishDef) => boolean;
  onSetRod: (r: RodId) => void;
  onSetBait: (b: BaitId) => void;
  onClaimDaily: (t: TimeOfDay) => FishDef | null;
  onRareCatch?: (fish: FishDef) => void;
  onClose: () => void;
}

export default function FishingPanel({
  fishing,
  time,
  calm,
  dailyAvailable,
  onRecordCatch,
  onSetRod,
  onSetBait,
  onClaimDaily,
  onRareCatch,
  onClose,
}: Props) {
  const [phase, setPhase] = useState<FishingPhase>('idle');
  const [marker, setMarker] = useState(10); // 0..100
  const [target, setTarget] = useState({ center: 55, half: 18 });
  const [lastCatch, setLastCatch] = useState<{ fish: FishDef; quality: 'good' | 'perfect'; isNew: boolean } | null>(null);
  const [tab, setTab] = useState<'pond' | 'book'>('pond');
  const dirRef = useRef(1);
  const posRef = useRef(10);
  const waitTimer = useRef<number | undefined>(undefined);
  const closeRef = useDialogAccessibility(onClose);

  // Clean up waiting timer on unmount.
  useEffect(() => () => window.clearTimeout(waitTimer.current), []);

  // Moving timing bar loop during `reel` phase (real reaction mechanic!).
  useEffect(() => {
    if (phase !== 'reel') return;
    let raf = 0;
    let last = performance.now();
    const speed = calm ? 42 : 76;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let next = posRef.current + dirRef.current * speed * dt;
      if (next >= 96) { next = 96; dirRef.current = -1; }
      if (next <= 4) { next = 4; dirRef.current = 1; }
      posRef.current = next;
      setMarker(next);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase, calm]);

  const castLine = () => {
    window.clearTimeout(waitTimer.current);
    setLastCatch(null);
    setPhase('waiting');
    sound.play('cast');
    const delay = 1400 + Math.random() * 1800;
    waitTimer.current = window.setTimeout(() => {
      setPhase('bite');
      sound.play('bite');
    }, delay);
  };

  const startReel = () => {
    const rodHalf = fishing.selectedRod === 'cloud' ? 23 : fishing.selectedRod === 'starlight' ? 21 : 17;
    const center = 30 + Math.random() * 42;
    setTarget({ center, half: rodHalf });
    posRef.current = 8;
    dirRef.current = 1;
    setMarker(8);
    setPhase('reel');
  };

  const strike = () => {
    const dist = Math.abs(posRef.current - target.center);
    if (dist <= target.half) {
      const quality: 'good' | 'perfect' = dist <= target.half * 0.4 ? 'perfect' : 'good';
      const fish = pickCatch(quality, time, fishing.selectedBait, fishing.selectedRod);
      const isNew = onRecordCatch(fish);
      setLastCatch({ fish, quality, isNew });
      setPhase('caught');
      sound.play(fish.rarity === 'legendary' || fish.rarity === 'epic' ? 'rare' : 'catch');
      if (fish.rarity !== 'common') onRareCatch?.(fish);
    } else {
      setPhase('missed');
      sound.play('miss');
    }
  };

  const handleActionKey = (e: React.KeyboardEvent) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (phase === 'idle' || phase === 'caught' || phase === 'missed') castLine();
    else if (phase === 'bite') startReel();
    else if (phase === 'reel') strike();
  };

  const hasDecor = (id: string) => fishing.decorations.includes(id);

  return (
    <div className="scrim" onClick={onClose}>
      <section
        className="panel panel-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fishing-title"
        data-testid="fishing-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2 id="fishing-title">🎣 Magical Fishing Pond</h2>
          <button ref={closeRef} type="button" className="round" aria-label="Close fishing pond" onClick={onClose}>✕</button>
        </header>
        <p className="panel-sub">
          Cast your line, wait for the bite, then stop the marker inside the glowing zone!
          {time === 'night' && <span className="inline-badge night">🌙 Night fish active!</span>}
        </p>

        <div className="garden-top-row">
          <div className="tab-row" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'pond'} className={`tab-btn${tab === 'pond' ? ' active' : ''}`} onClick={() => setTab('pond')}>
              🌊 Pond
            </button>
            <button type="button" role="tab" aria-selected={tab === 'book'} className={`tab-btn${tab === 'book' ? ' active' : ''}`} onClick={() => setTab('book')}>
              📖 Fish Book ({fishing.discovered.length}/{FISH_CATALOG.length})
            </button>
          </div>
          <button
            type="button"
            className={dailyAvailable ? 'btn-primary sm' : 'btn-soft sm'}
            disabled={!dailyAvailable}
            onClick={() => {
              const g = onClaimDaily(time);
              if (g) {
                setLastCatch({ fish: g, quality: 'perfect', isNew: false });
                setPhase('caught');
                sound.play('surprise');
              }
            }}
          >
            {dailyAvailable ? '🎁 Daily Catch!' : '✓ Daily claimed'}
          </button>
        </div>

        {tab === 'pond' ? (
          <>
            {/* Animated Pond Scene */}
            <div
              className={`pond-scene${time === 'night' ? ' night' : ''}`}
              tabIndex={0}
              onKeyDown={handleActionKey}
              aria-label="Interactive fishing pond. Press Space or Enter to cast or reel."
            >
              <svg viewBox="0 0 560 220" className="pond-svg" aria-hidden="true">
                {/* Soft grassy banks & water */}
                <rect x="0" y="0" width="560" height="220" rx="22" fill={time === 'night' ? '#3d518f' : '#b7ed9c'} />
                <ellipse cx="290" cy="146" rx="220" ry="62" fill={time === 'night' ? '#2c6499' : '#6cc8f5'} stroke="#fff" strokeWidth="4" />
                <ellipse cx="290" cy="146" rx="188" ry="44" fill={time === 'night' ? '#3b7db5' : '#94dcff'} opacity=".6" />

                {/* Pond decorations */}
                {hasDecor('reeds') && <path d="M96 130 Q90 96 98 84 M108 134 Q112 100 106 86" stroke="#4ea358" strokeWidth="4" fill="none" strokeLinecap="round" />}
                {hasDecor('lotus') && <g transform="translate(422 146)"><ellipse rx="18" ry="7" fill="#52ba86" /><path d="M-10 -2 Q0 -20 10 -2 Z" fill="#ffb3d9" /></g>}
                {hasDecor('lantern') && <g transform="translate(486 92)"><rect x="-2" y="0" width="4" height="24" fill="#705248" /><circle cx="0" cy="-4" r="9" fill="#fff2a8" /></g>}
                {hasDecor('crystals') && <polygon points="122,102 132,76 142,102" fill="#b3f2ff" stroke="#fff" strokeWidth="1.5" />}

                {/* Cute fishing dock + Mochi holding rod */}
                <rect x="34" y="96" width="110" height="18" rx="5" fill="#c9935f" stroke="#8f5e34" strokeWidth="2" />
                <g transform="translate(88 68)" className="ambient friend-bob">
                  <ellipse cx="0" cy="12" rx="28" ry="22" fill="#bfd8fc" stroke="#8faee6" strokeWidth="2" />
                  <circle cx="-16" cy="4" r="11" fill="#cfe3ff" /><circle cx="16" cy="4" r="11" fill="#cfe3ff" />
                  <circle cx="-8" cy="10" r="3.2" fill="#1d3f8f" /><circle cx="8" cy="10" r="3.2" fill="#1d3f8f" />
                  <ellipse cx="-14" cy="16" rx="4" ry="2.5" fill="#ff9ec0" opacity=".7" />
                  <ellipse cx="14" cy="16" rx="4" ry="2.5" fill="#ff9ec0" opacity=".7" />
                  <line x1="22" y1="16" x2="150" y2="-8" stroke="#9a6339" strokeWidth="4" strokeLinecap="round" />
                </g>

                {/* Fishing line & bobber */}
                {(phase === 'waiting' || phase === 'bite' || phase === 'reel') && (
                  <g>
                    <path d="M238 60 Q268 106 286 142" stroke="#fff" strokeWidth="2" fill="none" />
                    <g transform="translate(286 142)" className={phase === 'bite' ? 'ambient fx-boing' : 'ambient friend-bob'}>
                      <ellipse rx="24" ry="7" fill="none" stroke="#fff" strokeWidth="2" opacity=".7" />
                      <circle cx="0" cy="0" r="8" fill="#ff6b81" stroke="#fff" strokeWidth="2" />
                      <circle cx="0" cy="-3" r="4" fill="#fff" />
                    </g>
                    {phase === 'bite' && (
                      <text x="286" y="114" textAnchor="middle" fontSize="28" fontWeight="900" fill="#ffe16b" stroke="#6a4bd6" strokeWidth="1.5">!</text>
                    )}
                  </g>
                )}
              </svg>
            </div>

            {/* Real Timing Bar during Reel phase */}
            {phase === 'reel' && (
              <div className="reel-box" data-testid="fishing-reel">
                <p>Stop the marker inside the glowing zone!</p>
                <div className="reel-track">
                  <div
                    className="reel-zone"
                    style={{ left: `${target.center - target.half}%`, width: `${target.half * 2}%` }}
                  />
                  <div
                    className="reel-zone-core"
                    style={{ left: `${target.center - target.half * 0.4}%`, width: `${target.half * 0.8}%` }}
                  />
                  <div className="reel-marker" style={{ left: `${marker}%` }} />
                </div>
                <button type="button" className="btn-primary" data-testid="fishing-strike-btn" onClick={strike}>
                  🎯 Reel In!
                </button>
              </div>
            )}

            {/* Status / Action Controls */}
            <div className="fishing-actions">
              {phase === 'idle' && (
                <button type="button" className="btn-primary" data-testid="fishing-cast-btn" onClick={castLine}>
                  🎣 Cast Line
                </button>
              )}
              {phase === 'waiting' && (
                <p className="fishing-msg">Bobbing softly… waiting for a nibble…</p>
              )}
              {phase === 'bite' && (
                <button type="button" className="btn-primary" data-testid="fishing-hook-btn" onClick={startReel}>
                  💦 Bite! Hook It!
                </button>
              )}
              {phase === 'caught' && lastCatch && (
                <div className={`catch-card r-${lastCatch.fish.rarity}`} data-testid="fishing-catch">
                  <span className="catch-emoji">{lastCatch.fish.emoji}</span>
                  <div>
                    <strong>
                      {lastCatch.fish.name} {lastCatch.isNew && <span className="wc-season s-spring">NEW!</span>}
                    </strong>
                    <small>
                      <b className={`rarity-tag r-${lastCatch.fish.rarity}`}>{lastCatch.fish.rarity}</b> · {lastCatch.quality === 'perfect' ? 'Perfect timing!' : 'Nice catch!'} — {lastCatch.fish.description}
                    </small>
                  </div>
                  <button type="button" className="btn-primary sm" onClick={castLine}>Cast Again</button>
                </div>
              )}
              {phase === 'missed' && (
                <div className="catch-card missed">
                  <span className="catch-emoji">💦</span>
                  <div>
                    <strong>Splish! It slipped away!</strong>
                    <small>Try stopping the marker right inside the glowing green zone.</small>
                  </div>
                  <button type="button" className="btn-primary sm" onClick={castLine}>Try Again</button>
                </div>
              )}
            </div>

            {/* Rods & Baits */}
            <div className="sub-card">
              <div className="sub-card-head">
                <h3>🎒 Tackle Box</h3>
                <span>{fishing.totalCaught} caught</span>
              </div>
              <div className="season-row">
                {RODS.map((r) => {
                  const unlocked = fishing.totalCaught >= r.need;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      disabled={!unlocked}
                      className={`season-pill${fishing.selectedRod === r.id ? ' active' : ''}`}
                      onClick={() => onSetRod(r.id)}
                      title={unlocked ? r.bonus : `Catch ${r.need} fish to unlock`}
                    >
                      {unlocked ? r.icon : '🔒'} {r.name}
                    </button>
                  );
                })}
              </div>
              <div className="season-row">
                {BAITS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className={`season-pill${fishing.selectedBait === b.id ? ' active' : ''}`}
                    onClick={() => onSetBait(b.id)}
                    title={b.note}
                  >
                    {b.icon} {b.name}
                  </button>
                ))}
              </div>
              <div className="decor-strip">
                {POND_DECORS.map((d) => {
                  const on = hasDecor(d.id);
                  return (
                    <span key={d.id} className={`decor-chip${on ? ' on' : ''}`} title={on ? `${d.name} unlocked!` : d.hint}>
                      {on ? d.emoji : '🔒'} {d.name}
                    </span>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="collection-grid">
            {FISH_CATALOG.map((f) => {
              const found = fishing.discovered.includes(f.id);
              const count = fishing.caught[f.id] ?? 0;
              return (
                <div key={f.id} className={`col-card${found ? ' found' : ''} r-${f.rarity}`}>
                  <div className="col-art">
                    <span style={{ fontSize: 34 }}>{found ? f.emoji : '❔'}</span>
                  </div>
                  <strong>{found ? f.name : 'Unknown Catch'}</strong>
                  <span className={`rarity-tag r-${f.rarity}`}>{f.rarity}</span>
                  {f.nightOnly && <span className="wc-season s-autumn">night</span>}
                  <small>{found ? `${f.description} (×${count})` : f.nightOnly ? 'Appears only at Night!' : 'Keep fishing to discover!'}</small>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
