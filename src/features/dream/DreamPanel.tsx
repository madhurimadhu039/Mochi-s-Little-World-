import { useEffect, useRef, useState } from 'react';
import { DREAM_ISLANDS } from './data';
import { useDialogAccessibility } from '../../shared/PanelShell';
import { sound } from '../../audio/engine';
import type { DreamIslandId, DreamObject, DreamState } from './types';

interface Props {
  dream: DreamState;
  onTravel: (id: DreamIslandId) => boolean;
  onInteractObject: (obj: DreamObject, islandId: DreamIslandId) => { firstTime: boolean; stars: number };
  onWinConstellation: () => void;
  onRareDiscovery?: (name: string) => void;
  onClose: () => void;
}

export default function DreamPanel({
  dream,
  onTravel,
  onInteractObject,
  onWinConstellation,
  onRareDiscovery,
  onClose,
}: Props) {
  const [message, setMessage] = useState('Tap glowing objects and creatures to collect Dream Stars!');
  const [tab, setTab] = useState<'explore' | 'journal'>('explore');
  const [portalFx, setPortalFx] = useState(true);
  // Mini constellation challenge: repeat a 3-star pattern
  const [seq, setSeq] = useState<number[]>([]);
  const [lit, setLit] = useState<number | null>(null);
  const [input, setInput] = useState<number[]>([]);
  const [playingDemo, setPlayingDemo] = useState(false);
  const timers = useRef<number[]>([]);
  const closeRef = useDialogAccessibility(onClose);

  useEffect(() => {
    sound.play('portal');
    const t = window.setTimeout(() => setPortalFx(false), 650);
    return () => {
      window.clearTimeout(t);
      timers.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const island = DREAM_ISLANDS.find((i) => i.id === dream.currentIsland) ?? DREAM_ISLANDS[0];

  const startChallenge = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    const next = [
      Math.floor(Math.random() * 4),
      Math.floor(Math.random() * 4),
      Math.floor(Math.random() * 4),
    ];
    setSeq(next);
    setInput([]);
    setPlayingDemo(true);
    setMessage('Watch the glowing stars twinkle… then repeat them!');
    next.forEach((starIdx, i) => {
      timers.current.push(window.setTimeout(() => {
        setLit(starIdx);
        sound.play('star');
      }, 380 + i * 560));
      timers.current.push(window.setTimeout(() => setLit(null), 680 + i * 560));
    });
    timers.current.push(window.setTimeout(() => setPlayingDemo(false), 380 + next.length * 560 + 180));
  };

  const tapStar = (idx: number) => {
    if (playingDemo || seq.length === 0) return;
    sound.play('star');
    setLit(idx);
    timers.current.push(window.setTimeout(() => setLit(null), 220));
    const nextInput = [...input, idx];
    if (seq[nextInput.length - 1] !== idx) {
      setMessage('Oops! That twinkle skipped a beat — try again!');
      sound.play('miss');
      setSeq([]);
      setInput([]);
      return;
    }
    if (nextInput.length === seq.length) {
      onWinConstellation();
      sound.play('rare');
      setMessage('✨ Constellation complete! +2 Dream Stars!');
      setSeq([]);
      setInput([]);
    } else {
      setInput(nextInput);
    }
  };

  return (
    <div className="scrim" onClick={onClose}>
      <section
        className={`panel panel-wide dream-panel${portalFx ? ' portal-enter' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dream-title"
        data-testid="dream-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2 id="dream-title">🌌 Dream Adventure World</h2>
          <button ref={closeRef} type="button" className="round" aria-label="Return to floating island" onClick={onClose}>✕</button>
        </header>
        <p className="panel-sub">
          ⭐ <b>{dream.stars}</b> Dream Stars · {dream.exploredIslands.length}/{DREAM_ISLANDS.length} islands explored · {dream.constellationsWon} constellations lit
        </p>

        <div className="garden-top-row">
          <div className="tab-row" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'explore'} className={`tab-btn${tab === 'explore' ? ' active' : ''}`} onClick={() => setTab('explore')}>
              🌈 Explore
            </button>
            <button type="button" role="tab" aria-selected={tab === 'journal'} className={`tab-btn${tab === 'journal' ? ' active' : ''}`} onClick={() => setTab('journal')}>
              📓 Journal ({dream.discoveries.length})
            </button>
          </div>
          <button type="button" className="btn-soft sm" onClick={onClose}>Portal Back</button>
        </div>

        {tab === 'explore' ? (
          <>
            {/* Rainbow bridge island switcher */}
            <div className="dream-bridge" role="group" aria-label="Dream islands">
              {DREAM_ISLANDS.map((isl) => {
                const unlocked = dream.stars >= isl.needStars;
                const active = dream.currentIsland === isl.id;
                return (
                  <button
                    key={isl.id}
                    type="button"
                    disabled={!unlocked}
                    data-testid={`dream-island-${isl.id}`}
                    className={`dream-nav-btn${active ? ' active' : ''}${unlocked ? '' : ' locked'}`}
                    onClick={() => {
                      if (onTravel(isl.id)) {
                        sound.play('portal');
                        setMessage(`Welcome to ${isl.name}!`);
                      }
                    }}
                  >
                    <span>{unlocked ? isl.icon : '🔒'}</span>
                    <b>{isl.name}</b>
                    {!unlocked && <small>Need {isl.needStars}⭐</small>}
                  </button>
                );
              })}
            </div>

            {/* Interactive dream island scene */}
            <div className="dream-scene" style={{ background: island.bg }} data-testid="dream-scene">
              <div className="dream-rainbow" aria-hidden="true" />
              <div className="dream-float-cloud" style={{ background: island.islandColor }} aria-hidden="true" />

              {/* Mochi exploring */}
              <div className="dream-mochi ambient friend-bob" aria-hidden="true">☁️😊</div>

              {/* Island creature */}
              <button
                type="button"
                className="dream-creature ambient friend-bob"
                aria-label={`Talk to ${island.creature.name}`}
                onClick={() => {
                  sound.play('chirp');
                  setMessage(`${island.creature.emoji} ${island.creature.name}: "${island.creature.line}"`);
                }}
              >
                {island.creature.emoji}
              </button>

              {/* Collectible interactive objects */}
              {island.objects.map((obj) => {
                const got = dream.collectedObjects.includes(obj.id);
                return (
                  <button
                    key={obj.id}
                    type="button"
                    data-testid={`dream-obj-${obj.id}`}
                    className={`dream-obj${got ? ' got' : ''}${obj.rare ? ' rare' : ''}`}
                    style={{ left: `${obj.x}%`, top: `${obj.y}%` }}
                    aria-label={`${obj.label}${got ? ', discovered' : `, collect ${obj.stars} stars`}`}
                    onClick={() => {
                      const res = onInteractObject(obj, island.id);
                      if (res.firstTime) {
                        sound.play(obj.rare ? 'rare' : 'star');
                        setMessage(`${obj.emoji} ${obj.message} (+${res.stars}⭐)`);
                        if (obj.rare) onRareDiscovery?.(obj.label);
                      } else {
                        sound.play('sparkle');
                        setMessage(`${obj.emoji} Already collected! Still shimmering brightly.`);
                      }
                    }}
                  >
                    <span>{obj.emoji}</span>
                    {!got && <b className="d-star-tag">+{obj.stars}⭐</b>}
                  </button>
                );
              })}
            </div>

            <p className="dream-msg" role="status">{message}</p>

            {/* Constellation Memory Mini-Challenge */}
            <div className="sub-card">
              <div className="sub-card-head">
                <h3>✨ Constellation Memory Challenge</h3>
                <button type="button" className="btn-primary sm" disabled={playingDemo} onClick={startChallenge}>
                  {seq.length ? 'Restart Pattern' : 'Play (+2⭐)'}
                </button>
              </div>
              <div className="constellation-pad">
                {['⭐', '🌟', '💫', '✨'].map((icon, i) => (
                  <button
                    key={i}
                    type="button"
                    disabled={playingDemo}
                    className={`c-star-btn${lit === i ? ' lit' : ''}`}
                    aria-label={`Constellation star ${i + 1}`}
                    onClick={() => tapStar(i)}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="sub-card">
            <h3>📓 Dream Discovery Journal</h3>
            <p className="empty-mini">Islands explored: {dream.exploredIslands.map((id) => DREAM_ISLANDS.find((d) => d.id === id)?.name).join(', ')}</p>
            {dream.discoveries.length === 0 ? (
              <p className="empty-callout">Explore the dream islands to discover rare celestial treasures! 🔮</p>
            ) : (
              <div className="basket-list" style={{ marginTop: 8 }}>
                {dream.discoveries.map((d) => (
                  <span key={d} className="basket-pill rare">✨ {d}</span>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
