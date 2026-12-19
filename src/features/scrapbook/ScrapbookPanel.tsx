import { useState } from 'react';
import { useDialogAccessibility } from '../../shared/PanelShell';
import { sound } from '../../audio/engine';
import type { MemoryCategory, ScrapbookState } from './types';

interface Props {
  scrapbook: ScrapbookState;
  summary: {
    plants: string;
    wardrobe: string;
    friends: string;
    fish: string;
    dream: string;
    achievements: string;
  };
  onToggleFavorite: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onUpdateSticker: (id: string, sticker: string) => void;
  onClose: () => void;
}

const CATS: { id: MemoryCategory | 'all' | 'fav'; label: string; icon: string }[] = [
  { id: 'all', label: 'All', icon: '📖' },
  { id: 'fav', label: 'Favourites', icon: '💖' },
  { id: 'garden', label: 'Garden', icon: '🌱' },
  { id: 'wardrobe', label: 'Wardrobe', icon: '👗' },
  { id: 'friends', label: 'Friends', icon: '🐾' },
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'fishing', label: 'Fishing', icon: '🎣' },
  { id: 'dream', label: 'Dream', icon: '🌌' },
  { id: 'adventure', label: 'Adventures', icon: '🧭' },
  { id: 'achievement', label: 'Trophies', icon: '🏆' },
];
const STICKERS = ['💖', '⭐', '🌸', '✨', '🌈', '🦋'];

export default function ScrapbookPanel({
  scrapbook,
  summary,
  onToggleFavorite,
  onUpdateNote,
  onUpdateSticker,
  onClose,
}: Props) {
  const [filter, setFilter] = useState<MemoryCategory | 'all' | 'fav'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const closeRef = useDialogAccessibility(onClose);

  const visible = scrapbook.memories.filter((m) => {
    if (filter === 'all') return true;
    if (filter === 'fav') return m.favorite;
    return m.category === filter;
  });

  return (
    <div className="scrim" onClick={onClose}>
      <section
        className="panel panel-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="scrap-title"
        data-testid="scrapbook-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2 id="scrap-title">📔 Mochi&rsquo;s Memory Scrapbook</h2>
          <button ref={closeRef} type="button" className="round" aria-label="Close scrapbook" onClick={onClose}>✕</button>
        </header>
        <p className="panel-sub">
          {scrapbook.memories.length} magical memories captured automatically!
        </p>

        {/* Completion summary */}
        <div className="scrap-summary">
          <span>🌱 {summary.plants}</span>
          <span>👗 {summary.wardrobe}</span>
          <span>🐾 {summary.friends}</span>
          <span>🎣 {summary.fish}</span>
          <span>🌌 {summary.dream}</span>
          <span>🏆 {summary.achievements}</span>
        </div>

        {/* Category filter pills */}
        <div className="season-row" role="group" aria-label="Filter memories">
          {CATS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`season-pill${filter === c.id ? ' active' : ''}`}
              aria-pressed={filter === c.id}
              onClick={() => setFilter(c.id)}
            >
              {c.icon} {c.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="empty-callout">
            {filter === 'fav'
              ? 'Tap the heart on any memory card to keep it in your favourites! 💖'
              : 'Explore the garden, pond, dream islands, or play with friends to fill your scrapbook! ✨'}
          </p>
        ) : (
          <div className="memory-grid">
            {visible.map((m) => (
              <article key={m.id} className={`memory-card${m.rare ? ' rare' : ''}`}>
                <div className="mc-top">
                  <span className="mc-emoji">{m.emoji}</span>
                  <span className="mc-sticker" title="Sticker">{m.sticker}</span>
                  <button
                    type="button"
                    className={`mc-fav${m.favorite ? ' on' : ''}`}
                    aria-label={m.favorite ? 'Remove from favourites' : 'Add to favourites'}
                    onClick={() => { onToggleFavorite(m.id); sound.play('memory'); }}
                  >
                    {m.favorite ? '💖' : '🤍'}
                  </button>
                </div>
                <strong>{m.title}</strong>
                <p>{m.detail}</p>
                <small className="mc-date">{new Date(m.at).toLocaleDateString()} · {m.category}</small>

                {/* Sticker row */}
                <div className="mc-stickers">
                  {STICKERS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={m.sticker === st ? 'active' : ''}
                      aria-label={`Use ${st} sticker`}
                      onClick={() => onUpdateSticker(m.id, st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                {/* Personal note */}
                {editingId === m.id ? (
                  <div className="mc-note-edit">
                    <input
                      type="text"
                      value={noteDraft}
                      maxLength={240}
                      placeholder="Write a cute memory note…"
                      aria-label="Memory note"
                      onChange={(e) => setNoteDraft(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn-primary sm"
                      onClick={() => { onUpdateNote(m.id, noteDraft); setEditingId(null); sound.play('memory'); }}
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="mc-note-btn"
                    onClick={() => { setEditingId(m.id); setNoteDraft(m.note); }}
                  >
                    {m.note ? `📝 "${m.note}"` : '➕ Add personal note'}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
