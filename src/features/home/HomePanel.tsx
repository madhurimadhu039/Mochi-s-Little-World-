import { useRef, useState } from 'react';
import { FURNITURE, ROOM_THEMES } from './data';
import { FurnitureSvg } from './FurnitureSvg';
import { useDialogAccessibility } from '../../shared/PanelShell';
import { sound } from '../../audio/engine';
import type { HomeState, MochiHomeMood, RoomThemeId } from './types';
import type { TimeOfDay } from '../../types';

interface Props {
  home: HomeState;
  time: TimeOfDay;
  onTheme: (t: RoomThemeId) => void;
  onPose: (p: MochiHomeMood) => void;
  onAdd: (id: string) => string;
  onMove: (uid: string, x: number, y: number) => void;
  onFlip: (uid: string) => void;
  onRemove: (uid: string) => void;
  onSaveLayout: (name: string) => void;
  onLoadLayout: (id: string) => void;
  onDeleteLayout: (id: string) => void;
  onReset: () => void;
  onClose: () => void;
}

export default function HomePanel({
  home,
  time,
  onTheme,
  onPose,
  onAdd,
  onMove,
  onFlip,
  onRemove,
  onSaveLayout,
  onLoadLayout,
  onDeleteLayout,
  onReset,
  onClose,
}: Props) {
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [layoutName, setLayoutName] = useState('');
  const [catFilter, setCatFilter] = useState<string>('all');
  const roomRef = useRef<HTMLDivElement>(null);
  const dragging = useRef<string | null>(null);
  const closeRef = useDialogAccessibility(onClose);

  const theme = ROOM_THEMES.find((t) => t.id === home.theme) ?? ROOM_THEMES[0];
  const isNight = time === 'night' || home.theme === 'starlight';
  const filteredCatalog = catFilter === 'all' ? FURNITURE : FURNITURE.filter((f) => f.category === catFilter);

  const updateFromPointer = (uid: string, clientX: number, clientY: number) => {
    const r = roomRef.current?.getBoundingClientRect();
    if (!r) return;
    const x = ((clientX - r.left) / r.width) * 100;
    const y = ((clientY - r.top) / r.height) * 100;
    onMove(uid, x, y);
  };

  const onItemKey = (uid: string, x: number, y: number, e: React.KeyboardEvent) => {
    const step = 4;
    if (e.key === 'ArrowLeft') { e.preventDefault(); onMove(uid, x - step, y); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); onMove(uid, x + step, y); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); onMove(uid, x, y - step); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); onMove(uid, x, y + step); }
    else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); onFlip(uid); sound.play('place'); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); onRemove(uid); setSelectedUid(null); sound.play('pop'); }
  };

  return (
    <div className="scrim" onClick={onClose}>
      <section
        className="panel panel-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="home-title"
        data-testid="home-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2 id="home-title">🏠 Mochi&rsquo;s Tiny Home</h2>
          <button ref={closeRef} type="button" className="round" aria-label="Close tiny home" onClick={onClose}>✕</button>
        </header>
        <p className="panel-sub">
          Drag furniture to decorate, or use arrow keys + <b>R</b> to flip &amp; <b>Delete</b> to remove!
        </p>

        {/* Room themes + Mochi mood */}
        <div className="home-controls">
          <div className="season-row" role="group" aria-label="Room themes">
            {ROOM_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`season-pill${home.theme === t.id ? ' active' : ''}`}
                aria-pressed={home.theme === t.id}
                onClick={() => { onTheme(t.id); sound.play('switch'); }}
              >
                {t.icon} {t.name}
              </button>
            ))}
          </div>
          <div className="season-row" role="group" aria-label="Mochi activity">
            {(['relax', 'sit', 'sleep'] as MochiHomeMood[]).map((p) => (
              <button
                key={p}
                type="button"
                className={`season-pill${home.mochiPose === p ? ' active' : ''}`}
                aria-pressed={home.mochiPose === p}
                onClick={() => { onPose(p); sound.play(p === 'sleep' ? 'snore' : 'switch'); }}
              >
                {p === 'relax' ? '☁️ Relax' : p === 'sit' ? '🍵 Sit' : '😴 Sleep'}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive room canvas */}
        <div
          ref={roomRef}
          className={`home-room${isNight ? ' night' : ''}`}
          style={{
            '--room-wall': theme.wall,
            '--room-accent': theme.wallAccent,
            '--room-floor': theme.floor,
            '--room-trim': theme.trim,
          } as React.CSSProperties}
          onPointerMove={(e) => {
            if (dragging.current) updateFromPointer(dragging.current, e.clientX, e.clientY);
          }}
          onPointerUp={() => { dragging.current = null; }}
          onPointerLeave={() => { dragging.current = null; }}
          data-testid="home-room"
        >
          {/* Window reflecting real time of day */}
          <div className={`room-window${time === 'night' ? ' w-night' : time === 'sunset' ? ' w-sunset' : ''}`} aria-hidden="true">
            <span>{time === 'night' ? '🌙' : time === 'sunset' ? '🌇' : '🌤️'}</span>
          </div>
          <div className="room-garland" aria-hidden="true">✨ · · · 🎀 · · · ✨</div>
          <div className="room-floor" aria-hidden="true" />

          {/* Placed draggable furniture */}
          {home.items.map((item) => {
            const def = FURNITURE.find((f) => f.id === item.id);
            if (!def) return null;
            const selected = selectedUid === item.uid;
            return (
              <button
                key={item.uid}
                type="button"
                className={`room-item${selected ? ' selected' : ''}${item.flipped ? ' flipped' : ''}`}
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  width: `${Math.round(def.defaultW * 0.85)}px`,
                  height: `${Math.round(def.defaultH * 0.85)}px`,
                }}
                aria-label={`${def.name}, arrow keys to move, R to flip, Delete to remove`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setSelectedUid(item.uid);
                  dragging.current = item.uid;
                  sound.play('place');
                }}
                onKeyDown={(e) => onItemKey(item.uid, item.x, item.y, e)}
              >
                <FurnitureSvg id={item.id} />
              </button>
            );
          })}

          {/* Mochi chilling in the room */}
          <div className={`room-mochi pose-${home.mochiPose}`} aria-hidden="true">
            <svg viewBox="0 0 120 110" width="84" height="78">
              <ellipse cx="60" cy="60" rx="44" ry="36" fill="#bdd6fb" stroke="#99b6ee" strokeWidth="2.5" />
              <circle cx="32" cy="54" r="18" fill="#cde1fc" />
              <circle cx="88" cy="54" r="18" fill="#cde1fc" />
              <circle cx="60" cy="36" r="22" fill="#d9e9ff" />
              <ellipse cx="38" cy="66" rx="7" ry="4.5" fill="#ff9ec0" opacity=".75" />
              <ellipse cx="82" cy="66" rx="7" ry="4.5" fill="#ff9ec0" opacity=".75" />
              {home.mochiPose === 'sleep' ? (
                <g fill="none" stroke="#1d3f8f" strokeWidth="3.2" strokeLinecap="round">
                  <path d="M38 56 Q46 64 54 56" /><path d="M66 56 Q74 64 82 56" />
                </g>
              ) : (
                <g fill="#1d3f8f">
                  <circle cx="46" cy="56" r="6" /><circle cx="74" cy="56" r="6" />
                  <circle cx="44" cy="54" r="2" fill="#fff" /><circle cx="72" cy="54" r="2" fill="#fff" />
                </g>
              )}
              <path d="M53 68 Q60 75 67 68" fill="none" stroke="#7a2b55" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
            {home.mochiPose === 'sleep' && <span className="room-zzz">zZz</span>}
          </div>
          {isNight && <div className="room-night-glow" aria-hidden="true" />}
        </div>

        {/* Selected item quick actions */}
        {selectedUid && (
          <div className="selected-bar">
            <span>Selected furniture</span>
            <button type="button" className="btn-soft sm" onClick={() => { onFlip(selectedUid); sound.play('place'); }}>↔️ Flip</button>
            <button type="button" className="btn-danger sm" onClick={() => { onRemove(selectedUid); setSelectedUid(null); sound.play('pop'); }}>🗑 Remove</button>
          </div>
        )}

        {/* Furniture catalogue */}
        <div className="sub-card">
          <div className="sub-card-head">
            <h3>🛋️ Furniture Catalogue</h3>
            <span>{home.unlockedIds.length}/{FURNITURE.length} unlocked</span>
          </div>
          <div className="season-row">
            {['all', 'bed', 'seating', 'table', 'lighting', 'decor', 'plant'].map((c) => (
              <button key={c} type="button" className={`season-pill${catFilter === c ? ' active' : ''}`} onClick={() => setCatFilter(c)}>
                {c === 'all' ? 'All' : c[0].toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>
          <div className="furniture-grid">
            {filteredCatalog.map((f) => {
              const unlocked = home.unlockedIds.includes(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  disabled={!unlocked}
                  data-testid={`furniture-add-${f.id}`}
                  className={`furn-card${unlocked ? '' : ' locked'}`}
                  onClick={() => {
                    const uid = onAdd(f.id);
                    setSelectedUid(uid);
                    sound.play('place');
                  }}
                >
                  <span aria-hidden="true">{unlocked ? f.icon : '🔒'}</span>
                  <strong>{f.name}</strong>
                  <small>{unlocked ? 'Tap to place' : f.unlockHint}</small>
                </button>
              );
            })}
          </div>
        </div>

        {/* Named saved layouts */}
        <div className="sub-card">
          <div className="sub-card-head">
            <h3>💾 Saved Room Layouts</h3>
            <button type="button" className="text-btn sm" onClick={onReset}>Reset default room</button>
          </div>
          <div className="preset-save-row">
            <input
              type="text"
              value={layoutName}
              maxLength={28}
              placeholder="Layout name (e.g. Tea Party)"
              aria-label="Room layout name"
              onChange={(e) => setLayoutName(e.target.value)}
            />
            <button
              type="button"
              className="btn-primary sm"
              onClick={() => { onSaveLayout(layoutName || 'Cozy Room'); setLayoutName(''); sound.play('sparkle'); }}
            >
              Save Layout
            </button>
          </div>
          {home.layouts.length === 0 ? (
            <p className="empty-mini">Save your favourite room designs to switch back anytime!</p>
          ) : (
            <div className="preset-list">
              {home.layouts.map((l) => (
                <div key={l.id} className="preset-row">
                  <strong>{l.name}</strong>
                  <div className="preset-btns">
                    <button type="button" className="btn-soft sm" onClick={() => { onLoadLayout(l.id); sound.play('switch'); }}>Restore</button>
                    <button type="button" className="text-btn sm" onClick={() => onDeleteLayout(l.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
