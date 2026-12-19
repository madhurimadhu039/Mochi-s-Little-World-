import type { TimeOfDay, Weather } from '../types';

interface DockProps {
  asleep: boolean;
  hat: boolean;
  onPoke: () => void;
  onTickle: () => void;
  onSleep: () => void;
  onDance: () => void;
  onHat: () => void;
}

export function ActionDock({ asleep, hat, onPoke, onTickle, onSleep, onDance, onHat }: DockProps) {
  return (
    <div className="dock" role="group" aria-label="Play with Mochi">
      <button type="button" className="chip" onClick={onPoke}><span aria-hidden="true">👉</span>Poke</button>
      <button type="button" className="chip" onClick={onTickle}><span aria-hidden="true">🤭</span>Tickle</button>
      <button type="button" className="chip" onClick={onDance}><span aria-hidden="true">💃</span>Dance</button>
      <button type="button" className="chip" aria-pressed={asleep} onClick={onSleep}><span aria-hidden="true">{asleep ? '☀️' : '😴'}</span>{asleep ? 'Wake' : 'Sleep'}</button>
      <button type="button" className="chip" aria-pressed={hat} onClick={onHat}><span aria-hidden="true">🎩</span>Hat</button>
    </div>
  );
}

const TIMES: { id: TimeOfDay; icon: string; label: string }[] = [
  { id: 'day', icon: '🌤️', label: 'Day' },
  { id: 'sunset', icon: '🌇', label: 'Sunset' },
  { id: 'night', icon: '🌙', label: 'Night' },
];
const WEATHERS: { id: Weather; icon: string; label: string }[] = [
  { id: 'sunny', icon: '☀️', label: 'Sunshine' },
  { id: 'rain', icon: '🌧️', label: 'Rain' },
  { id: 'snow', icon: '❄️', label: 'Snow' },
];

interface RailProps {
  time: TimeOfDay;
  weather: Weather;
  onTime: (t: TimeOfDay) => void;
  onWeather: (w: Weather) => void;
}

export function Rail({ time, weather, onTime, onWeather }: RailProps) {
  return (
    <div className="rail">
      <div className="seg" role="group" aria-label="Time of day">
        {TIMES.map((t) => (
          <button key={t.id} type="button" className="seg-btn" aria-pressed={time === t.id} aria-label={t.label} title={t.label} onClick={() => onTime(t.id)}>
            <span aria-hidden="true">{t.icon}</span>
          </button>
        ))}
      </div>
      <div className="seg" role="group" aria-label="Weather">
        {WEATHERS.map((w) => (
          <button key={w.id} type="button" className="seg-btn" aria-pressed={weather === w.id} aria-label={w.label} title={w.label} onClick={() => onWeather(w.id)}>
            <span aria-hidden="true">{w.icon}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

interface TopProps {
  total: number;
  sfx: boolean;
  music: boolean;
  calm: boolean;
  onSfx: () => void;
  onMusic: () => void;
  onCalm: () => void;
  onTrophies: () => void;
  unlocked: number;
  totalAch: number;
}

export function TopBar({ total, sfx, music, calm, onSfx, onMusic, onCalm, onTrophies, unlocked, totalAch }: TopProps) {
  return (
    <div className="topbar">
      <div className="counter" role="status" aria-label={`${total} interactions`} data-testid="counter">
        <span aria-hidden="true">✨</span><b>{total}</b>
      </div>
      <button type="button" className="round" aria-pressed={sfx} aria-label="Sound effects" title="Sound effects" onClick={onSfx}><span aria-hidden="true">{sfx ? '🔊' : '🔇'}</span></button>
      <button type="button" className="round" aria-pressed={music} aria-label="Music" title="Music" onClick={onMusic}><span aria-hidden="true">{music ? '🎵' : '🎶'}</span></button>
      <button type="button" className="round" aria-pressed={calm} aria-label="Calm motion" title="Calm motion (less movement)" onClick={onCalm}><span aria-hidden="true">🐢</span></button>
      <button type="button" className="round" aria-label={`Achievements, ${unlocked} of ${totalAch} unlocked`} title="Achievements" onClick={onTrophies}><span aria-hidden="true">🏆</span></button>
    </div>
  );
}

interface WorldRailProps {
  readyCount: number;
  visitingCount: number;
  activePanel: 'garden' | 'wardrobe' | 'friends' | 'menu' | null;
  onGarden: () => void;
  onWardrobe: () => void;
  onFriends: () => void;
  onMenu: () => void;
}

export function WorldRail({ readyCount, visitingCount, activePanel, onGarden, onWardrobe, onFriends, onMenu }: WorldRailProps) {
  return (
    <nav className="world-rail" aria-label="Explore Mochi's world">
      <button
        type="button"
        className={`world-btn${activePanel === 'garden' ? ' active' : ''}`}
        aria-label="Garden"
        title="Magical Garden"
        onClick={onGarden}
      >
        <span aria-hidden="true">🌱</span>
        <small>Garden</small>
        {readyCount > 0 && <b className="w-badge" aria-label={`${readyCount} ready to collect`}>{readyCount}</b>}
      </button>
      <button
        type="button"
        className={`world-btn${activePanel === 'wardrobe' ? ' active' : ''}`}
        aria-label="Wardrobe"
        title="Mochi's Wardrobe"
        onClick={onWardrobe}
      >
        <span aria-hidden="true">👗</span>
        <small>Wardrobe</small>
      </button>
      <button
        type="button"
        className={`world-btn${activePanel === 'friends' ? ' active' : ''}`}
        aria-label="Friends"
        title="Tiny Creature Friends"
        onClick={onFriends}
      >
        <span aria-hidden="true">🐾</span>
        <small>Friends</small>
        {visitingCount > 0 && <b className="w-badge soft" aria-label={`${visitingCount} visiting`}>{visitingCount}</b>}
      </button>
      <button
        type="button"
        className={`world-btn${activePanel === 'menu' ? ' active' : ''}`}
        aria-label="Explore World"
        title="Tiny Home, Pond, Dream World, Adventures & Scrapbook"
        onClick={onMenu}
      >
        <span aria-hidden="true">🗺️</span>
        <small>More</small>
      </button>
    </nav>
  );
}
