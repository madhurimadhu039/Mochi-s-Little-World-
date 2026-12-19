import { useDialogAccessibility } from './PanelShell';
import { PanelHeader } from './PanelKit';
import type { ActivePanel } from '../types';

export interface WorldMenuStats {
  garden: { discovered: number; total: number; ready: number; dailyAvailable: boolean };
  wardrobe: { unlocked: number; total: number };
  friends: { met: number; total: number; visiting: number };
  home: { unlocked: number; total: number };
  fishing: { discovered: number; total: number; dailyAvailable: boolean };
  dream: { explored: number; total: number; stars: number };
  adventures: { completed: number };
  arcade: { played: number; totalGames: number; totalStars: number };
  scrapbook: { memories: number };
  achievements: { unlocked: number; total: number };
}

interface Props {
  stats: WorldMenuStats;
  onSelect: (p: ActivePanel) => void;
  onReplayTutorial: () => void;
  onClose: () => void;
}

const ITEMS: { id: Exclude<ActivePanel, null | 'menu'>; icon: string; name: string; desc: string }[] = [
  { id: 'arcade', icon: '🎮', name: "Mochi's Arcade", desc: '6 playable mini-games, scores & rewards' },
  { id: 'garden', icon: '🌱', name: 'Magical Garden', desc: 'Plant, water, fertilise & collect rare blooms' },
  { id: 'wardrobe', icon: '👗', name: "Mochi's Wardrobe", desc: 'Hats, dresses, wings, shoes, effects & presets' },
  { id: 'friends', icon: '🐾', name: 'Creature Friends', desc: 'Visit & befriend 8 adorable sky companions' },
  { id: 'home', icon: '🏠', name: "Mochi's Tiny Home", desc: 'Decorate a cosy draggable room & layouts' },
  { id: 'fishing', icon: '🎣', name: 'Fishing Pond', desc: 'Cast, time your reel & catch night treasures' },
  { id: 'dream', icon: '🌌', name: 'Dream World', desc: 'Cross rainbow bridges & gather Dream Stars' },
  { id: 'adventures', icon: '🧭', name: 'Adventures', desc: 'Hide & seek, butterfly catch & group picnic' },
  { id: 'scrapbook', icon: '📔', name: 'Scrapbook', desc: 'Auto-saved memories, stickers & personal notes' },
  { id: 'achievements', icon: '🏆', name: 'Achievements', desc: 'Track milestones across the whole world' },
];

export function WorldMenu({ stats, onSelect, onReplayTutorial, onClose }: Props) {
  const closeRef = useDialogAccessibility(onClose);

  const metaFor = (id: Exclude<ActivePanel, null | 'menu'>): { badge: string | null; dot: boolean; pct: number | null } => {
    switch (id) {
      case 'arcade':
        return {
          badge: stats.arcade.totalStars > 0 ? `${stats.arcade.totalStars}★` : '6 games',
          dot: stats.arcade.played === 0,
          pct: Math.round((stats.arcade.played / Math.max(1, stats.arcade.totalGames)) * 100),
        };
      case 'garden':
        return {
          badge: stats.garden.ready > 0 ? `${stats.garden.ready} ready` : `${stats.garden.discovered}/${stats.garden.total}`,
          dot: stats.garden.ready > 0 || stats.garden.dailyAvailable,
          pct: Math.round((stats.garden.discovered / Math.max(1, stats.garden.total)) * 100),
        };
      case 'wardrobe':
        return {
          badge: `${stats.wardrobe.unlocked}/${stats.wardrobe.total}`,
          dot: false,
          pct: Math.round((stats.wardrobe.unlocked / Math.max(1, stats.wardrobe.total)) * 100),
        };
      case 'friends':
        return {
          badge: `${stats.friends.visiting} here`,
          dot: false,
          pct: Math.round((stats.friends.met / Math.max(1, stats.friends.total)) * 100),
        };
      case 'home':
        return {
          badge: `${stats.home.unlocked}/${stats.home.total}`,
          dot: false,
          pct: Math.round((stats.home.unlocked / Math.max(1, stats.home.total)) * 100),
        };
      case 'fishing':
        return {
          badge: `${stats.fishing.discovered}/${stats.fishing.total}`,
          dot: stats.fishing.dailyAvailable,
          pct: Math.round((stats.fishing.discovered / Math.max(1, stats.fishing.total)) * 100),
        };
      case 'dream':
        return {
          badge: `${stats.dream.stars}⭐`,
          dot: false,
          pct: Math.round((stats.dream.explored / Math.max(1, stats.dream.total)) * 100),
        };
      case 'adventures':
        return {
          badge: `${stats.adventures.completed} played`,
          dot: false,
          pct: null,
        };
      case 'scrapbook':
        return {
          badge: `${stats.scrapbook.memories}`,
          dot: false,
          pct: null,
        };
      case 'achievements':
        return {
          badge: `${stats.achievements.unlocked}/${stats.achievements.total}`,
          dot: false,
          pct: Math.round((stats.achievements.unlocked / Math.max(1, stats.achievements.total)) * 100),
        };
    }
  };

  return (
    <div className="scrim" onClick={onClose}>
      <section
        className="panel panel-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="world-menu-title"
        data-testid="world-menu"
        onClick={(e) => e.stopPropagation()}
      >
        <PanelHeader
          id="world-menu-title"
          icon="🗺️"
          title="Explore Mochi's World"
          description="Jump to any magical place, play mini-games, or check your collection progress."
          howToPlay="Pink dots mark ready gifts, blooming flowers, or unplayed arcade games! You can also tap the little icons directly on the floating island."
          onClose={onClose}
          closeRef={closeRef}
        />

        <div className="world-menu-grid">
          {ITEMS.map((item) => {
            const { badge, dot, pct } = metaFor(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={`wmenu-card${item.id === 'arcade' ? ' highlight' : ''}`}
                data-testid={`menu-${item.id}`}
                onClick={() => onSelect(item.id)}
              >
                {dot && <span className="wmenu-dot" aria-label="New or ready" />}
                <span className="wmenu-icon" aria-hidden="true">{item.icon}</span>
                <div className="wmenu-text">
                  <strong>{item.name}</strong>
                  <small>{item.desc}</small>
                </div>
                {badge && <b className="wmenu-badge">{badge}</b>}
                {pct !== null && (
                  <div className="mini-bar wmenu-bar" aria-hidden="true">
                    <div className="mini-fill" style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="panel-footer" style={{ justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
          <button type="button" className="btn-soft sm" data-testid="replay-tutorial-btn" onClick={onReplayTutorial}>
            🎓 Replay Welcome Tutorial
          </button>
          <span className="empty-mini">Everything saves automatically in your browser.</span>
        </div>
      </section>
    </div>
  );
}
