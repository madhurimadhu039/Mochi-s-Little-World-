import { useMemo, useState } from 'react';
import { DEFAULT_OUTFIT, SEASON_META, SLOT_META, WARDROBE_ITEMS, itemKey } from '../data/wardrobe';
import { useDialogAccessibility } from '../shared/PanelShell';
import type { Outfit, OutfitPreset, SeasonTag, WardrobeSlot } from '../types';
import { BackAccessories, FrontAccessories, HatGraphic } from './MochiAccessories';

interface Props {
  equipped: Outfit;
  presets?: OutfitPreset[];
  unlockedKeys: Set<string>;
  totalUnlocked: number;
  totalSelectable: number;
  onApply: (outfit: Outfit) => void;
  onReset: () => void;
  onSavePreset?: (name: string, outfit: Outfit) => void;
  onRenamePreset?: (id: string, name: string) => void;
  onDeletePreset?: (id: string) => void;
  onPreviewChange?: () => void;
  onClose: () => void;
}

const PREVIEW_PUFFS: [number, number, number][] = [
  [150, 80, 46], [98, 100, 46], [202, 100, 46], [62, 152, 42], [238, 152, 42],
  [78, 216, 44], [222, 216, 44], [150, 242, 44],
];

function MochiPreview({ outfit, pulseKey }: { outfit: Outfit; pulseKey: number }) {
  return (
    <div className="wardrobe-preview-stage" aria-label="Live outfit preview">
      <div key={pulseKey} className="preview-pop">
        <svg viewBox="-10 -50 320 355" className="wardrobe-preview-svg" aria-hidden="true">
          <defs>
            <radialGradient id="wp-puff" cx="38%" cy="30%" r="80%">
              <stop offset="0" stopColor="#e3efff" />
              <stop offset=".55" stopColor="#b3d0fa" />
              <stop offset="1" stopColor="#9fa9f0" />
            </radialGradient>
            <radialGradient id="wp-core" cx="40%" cy="28%" r="85%">
              <stop offset="0" stopColor="#dcebff" />
              <stop offset=".6" stopColor="#b0cdfa" />
              <stop offset="1" stopColor="#a7aff2" />
            </radialGradient>
            <radialGradient id="wp-iris" cx="40%" cy="35%" r="75%">
              <stop offset="0" stopColor="#5aa4ff" />
              <stop offset="1" stopColor="#1f58c9" />
            </radialGradient>
          </defs>

          <BackAccessories outfit={outfit} />

          <g fill="#b9a9ee" opacity=".35" transform="translate(0 9)">
            {PREVIEW_PUFFS.map(([x, y, r]) => <circle key={`s${x}${y}`} cx={x} cy={y} r={r} />)}
            <circle cx="150" cy="168" r="88" />
          </g>
          {PREVIEW_PUFFS.map(([x, y, r]) => <circle key={`p${x}${y}`} cx={x} cy={y} r={r} fill="url(#wp-puff)" />)}
          <circle cx="150" cy="168" r="90" fill="url(#wp-core)" />

          <ellipse cx="84" cy="184" rx="15" ry="10" fill="#ff9ec0" opacity=".75" />
          <ellipse cx="216" cy="184" rx="15" ry="10" fill="#ff9ec0" opacity=".75" />

          {[112, 188].map((x) => (
            <g key={x} transform={`translate(${x} 152)`}>
              <ellipse rx="21" ry="25" fill="#fff" stroke="#c9d6f7" strokeWidth="1.5" />
              <circle r="16" fill="url(#wp-iris)" />
              <circle r="9" fill="#0b1a45" />
              <circle cx="-6" cy="-7" r="5" fill="#fff" />
              <circle cx="6" cy="7" r="2.4" fill="#fff" opacity=".85" />
            </g>
          ))}

          <ellipse cx="150" cy="176" rx="5.5" ry="3.8" fill="#f08cb0" />
          <path d="M135 186 Q150 208 165 186 Z" fill="#7a2b55" stroke="#7a2b55" strokeWidth="3" strokeLinejoin="round" />
          <path d="M141 190 L159 190 L157 195 L143 195 Z" fill="#fff" />
          <ellipse cx="150" cy="199" rx="7" ry="3.5" fill="#ff8fb0" />

          <FrontAccessories outfit={outfit} />
          {outfit.hat !== 'none' && <HatGraphic hatId={outfit.hat} />}
        </svg>
      </div>
    </div>
  );
}

const SLOTS: WardrobeSlot[] = ['hat', 'glasses', 'costume', 'wings', 'shoes', 'effect', 'accessory'];

export function WardrobePanel({
  equipped,
  presets = [],
  unlockedKeys,
  totalUnlocked,
  totalSelectable,
  onApply,
  onReset,
  onSavePreset,
  onRenamePreset,
  onDeletePreset,
  onPreviewChange,
  onClose,
}: Props) {
  const [slot, setSlot] = useState<WardrobeSlot>('hat');
  const [season, setSeason] = useState<SeasonTag | 'all'>('all');
  const [draft, setDraft] = useState<Outfit>(() => ({ ...DEFAULT_OUTFIT, ...equipped }));
  const [pulseKey, setPulseKey] = useState(0);
  const [presetName, setPresetName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const closeRef = useDialogAccessibility(onClose);

  const items = useMemo(
    () =>
      WARDROBE_ITEMS.filter(
        (i) => i.slot === slot && (season === 'all' || i.season === season),
      ),
    [slot, season],
  );

  const isDirty = SLOTS.some((s) => (draft[s] ?? 'none') !== (equipped[s] ?? 'none'));
  const isDefault = SLOTS.every((s) => (draft[s] ?? 'none') === 'none');
  const pct = totalSelectable ? Math.round((totalUnlocked / totalSelectable) * 100) : 0;

  const pickItem = (s: WardrobeSlot, id: string) => {
    setDraft((prev) => ({ ...prev, [s]: id }));
    setPulseKey((k) => k + 1);
    onPreviewChange?.();
  };

  const randomize = () => {
    const next: Outfit = { ...DEFAULT_OUTFIT };
    for (const s of SLOTS) {
      const options = WARDROBE_ITEMS.filter((i) => i.slot === s && unlockedKeys.has(itemKey(i)));
      if (options.length) {
        const chosen = options[Math.floor(Math.random() * options.length)];
        next[s] = chosen.id;
      }
    }
    setDraft(next);
    setPulseKey((k) => k + 1);
    onPreviewChange?.();
  };

  return (
    <div className="scrim" onClick={onClose}>
      <section
        className="panel panel-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wardrobe-title"
        data-testid="wardrobe-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2 id="wardrobe-title">👗 Mochi&rsquo;s Wardrobe</h2>
          <button ref={closeRef} type="button" className="round" aria-label="Close wardrobe" onClick={onClose}>✕</button>
        </header>
        <p className="panel-sub">
          {totalUnlocked} of {totalSelectable} unlocked ({pct}%). Mix, preview, save presets!
        </p>
        <div className="mini-bar" style={{ marginBottom: 12 }} aria-hidden="true">
          <div className="mini-fill heart" style={{ width: `${pct}%` }} />
        </div>

        {/* Live preview card */}
        <div className="wardrobe-preview-card">
          <MochiPreview outfit={draft} pulseKey={pulseKey} />
          <div className="wardrobe-preview-info">
            <span className={`preview-badge${isDirty ? ' dirty' : ''}`}>
              {isDirty ? '✨ Previewing changes' : '☁️ Currently wearing'}
            </span>
            <p className="preview-summary">
              All hats, glasses, dresses, wings, shoes &amp; magical effects follow Mochi&rsquo;s animations!
            </p>
            <div className="preview-actions">
              <button
                type="button"
                className="btn-primary"
                disabled={!isDirty}
                onClick={() => onApply(draft)}
              >
                Apply Outfit
              </button>
              <button type="button" className="btn-soft" onClick={randomize}>
                🎲 Random
              </button>
              {isDirty && (
                <button
                  type="button"
                  className="btn-soft"
                  onClick={() => {
                    setDraft({ ...DEFAULT_OUTFIT, ...equipped });
                    setPulseKey((k) => k + 1);
                  }}
                >
                  Revert
                </button>
              )}
              <button
                type="button"
                className="btn-soft"
                disabled={isDefault && !isDirty}
                onClick={() => {
                  setDraft({ ...DEFAULT_OUTFIT });
                  onReset();
                  setPulseKey((k) => k + 1);
                }}
              >
                Default
              </button>
            </div>
          </div>
        </div>

        {/* Category tabs */}
        <div className="tab-row" role="tablist" aria-label="Wardrobe categories">
          {SLOT_META.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={slot === s.id}
              className={`tab-btn${slot === s.id ? ' active' : ''}`}
              onClick={() => setSlot(s.id)}
            >
              <span aria-hidden="true">{s.icon}</span> {s.label}
            </button>
          ))}
        </div>

        {/* Seasonal collection filter */}
        <div className="season-row" role="group" aria-label="Seasonal collections">
          {SEASON_META.map((sc) => (
            <button
              key={sc.id}
              type="button"
              className={`season-pill${season === sc.id ? ' active' : ''}`}
              aria-pressed={season === sc.id}
              onClick={() => setSeason(sc.id)}
            >
              <span aria-hidden="true">{sc.icon}</span> {sc.label}
            </button>
          ))}
        </div>

        {/* Item grid */}
        {items.length === 0 ? (
          <p className="empty-callout">No items in this category for the selected season yet — try &ldquo;All&rdquo;! 🌈</p>
        ) : (
          <div className="wardrobe-grid">
            {items.map((item) => {
              const unlocked = unlockedKeys.has(itemKey(item));
              const selected = (draft[item.slot] ?? 'none') === item.id;
              return (
                <button
                  key={itemKey(item)}
                  type="button"
                  disabled={!unlocked}
                  data-testid={`wardrobe-item-${item.slot}-${item.id}`}
                  className={`wardrobe-card${selected ? ' selected' : ''}${unlocked ? '' : ' locked'}`}
                  aria-pressed={selected}
                  onClick={() => pickItem(item.slot, item.id)}
                >
                  <span className="wc-icon" aria-hidden="true">{unlocked ? item.icon : '🔒'}</span>
                  <strong>{item.name}</strong>
                  <span className={`wc-season s-${item.season}`}>{item.season}</span>
                  <small>{unlocked ? item.description : item.unlockHint}</small>
                </button>
              );
            })}
          </div>
        )}

        {/* Saved outfit presets */}
        {onSavePreset && (
          <div className="sub-card">
            <div className="sub-card-head">
              <h3>💾 Saved Outfits</h3>
              <span>{presets.length} saved</span>
            </div>
            <div className="preset-save-row">
              <input
                type="text"
                value={presetName}
                maxLength={28}
                placeholder="Name this outfit (e.g. Rainy Day)"
                aria-label="Outfit preset name"
                onChange={(e) => setPresetName(e.target.value)}
              />
              <button
                type="button"
                className="btn-primary sm"
                onClick={() => {
                  onSavePreset(presetName || 'Cozy Look', draft);
                  setPresetName('');
                }}
              >
                Save Look
              </button>
            </div>
            {presets.length === 0 ? (
              <p className="empty-mini">Save your favourite mixes to swap back anytime!</p>
            ) : (
              <div className="preset-list">
                {presets.map((p) => (
                  <div key={p.id} className="preset-row">
                    {editingId === p.id ? (
                      <>
                        <input
                          type="text"
                          value={editingName}
                          maxLength={28}
                          aria-label="Rename outfit preset"
                          onChange={(e) => setEditingName(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn-primary sm"
                          onClick={() => {
                            onRenamePreset?.(p.id, editingName);
                            setEditingId(null);
                          }}
                        >
                          Done
                        </button>
                      </>
                    ) : (
                      <>
                        <strong>{p.name}</strong>
                        <div className="preset-btns">
                          <button
                            type="button"
                            className="btn-soft sm"
                            onClick={() => {
                              setDraft({ ...DEFAULT_OUTFIT, ...p.outfit });
                              setPulseKey((k) => k + 1);
                              onPreviewChange?.();
                            }}
                          >
                            Load
                          </button>
                          <button
                            type="button"
                            className="btn-soft sm"
                            onClick={() => {
                              setEditingId(p.id);
                              setEditingName(p.name);
                            }}
                          >
                            Rename
                          </button>
                          <button
                            type="button"
                            className="text-btn sm"
                            onClick={() => onDeletePreset?.(p.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
