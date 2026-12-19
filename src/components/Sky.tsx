import { memo } from 'react';
import { FIREFLIES, SKY_STARS } from '../data/world';
import { SECRET_INFO } from '../data/messages';
import type { SecretId, TimeOfDay, Weather } from '../types';

interface Props {
  time: TimeOfDay;
  weather: Weather;
  active: SecretId | null;
  shootKey: number;
  sunPulseKey?: number;
  onSecret: (id: SecretId, e: React.SyntheticEvent) => void;
}

const CLOUDS = [
  { top: 6, s: 1.2, dur: 110, delay: -20 }, { top: 18, s: 0.8, dur: 150, delay: -90 },
  { top: 30, s: 1.5, dur: 130, delay: -60 }, { top: 42, s: 0.9, dur: 170, delay: -120 },
  { top: 12, s: 0.7, dur: 190, delay: -150 }, { top: 52, s: 1.1, dur: 140, delay: -35 },
];

const SkyCloud = ({ top, s, dur, delay }: (typeof CLOUDS)[number]) => (
  <div className="sky-cloud ambient" style={{ top: `${top}%`, animationDuration: `${dur}s`, animationDelay: `${delay}s` }}>
    <svg viewBox="0 0 200 90" width={200 * s} height={90 * s} aria-hidden="true">
      <g className="sky-cloud-fill">
        <circle cx="50" cy="58" r="28" /><circle cx="90" cy="44" r="36" /><circle cx="136" cy="54" r="30" />
        <circle cx="168" cy="64" r="20" /><rect x="40" y="58" width="140" height="26" rx="13" />
      </g>
    </svg>
  </div>
);

function SkyBase({ time, weather, active, shootKey, sunPulseKey = 0, onSecret }: Props) {
  const celestial = (cls: string) => (
    <button
      type="button"
      className={`celestial ${cls}${active === 'celestial' ? ' fx' : ''}`}
      aria-label={SECRET_INFO.celestial.label}
      data-testid={cls === 'sun' ? 'secret-celestial' : 'secret-celestial-moon'}
      tabIndex={cls === 'sun' ? (time === 'night' ? -1 : 0) : time === 'night' ? 0 : -1}
      onClick={(e) => onSecret('celestial', e)}
    />
  );
  return (
    <div className="sky" data-testid="sky" aria-hidden={false}>
      <div className="sky-layer sky-day" />
      <div className="sky-layer sky-sunset" />
      <div className="sky-layer sky-night" />

      <div className="sun-rays ambient" />
      {sunPulseKey > 0 && time !== 'night' && (
        <>
          <div key={`flash-${sunPulseKey}`} className={`sun-flash${time === 'sunset' ? ' sunset' : ''}`} data-testid="sun-flash" aria-hidden="true" />
          <div key={`ring-${sunPulseKey}`} className={`sun-pulse-ring${time === 'sunset' ? ' sunset' : ''}`} aria-hidden="true" />
        </>
      )}
      {celestial('sun')}
      {celestial('moon')}

      <div className="stars" aria-hidden="true">
        {SKY_STARS.map((st, i) => (
          <span key={i} className="sky-star ambient" style={{ left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, animationDelay: `${-st.d}s`, animationDuration: `${st.t}s` }} />
        ))}
      </div>
      {shootKey > 0 && <div key={shootKey} className="shooting-star" aria-hidden="true" />}

      <div className="sky-clouds" aria-hidden="true">{CLOUDS.map((c, i) => <SkyCloud key={i} {...c} />)}</div>
      <svg className="plane ambient" viewBox="0 0 40 24" width="40" height="24" aria-hidden="true"><path d="M0 10 L40 0 L22 24 L17 14Z" fill="#fff" stroke="#c9d6f7" strokeWidth="1.5" strokeLinejoin="round" /></svg>
      <div className="sky-weather" />

      <div className="butterflies">
        {[0, 1, 2].map((i) => (
          <button
            type="button"
            key={i}
            className={`butterfly b${i} ambient${active === 'butterfly' ? ' fx' : ''}`}
            aria-label={SECRET_INFO.butterfly.label}
            data-testid={i === 0 ? 'secret-butterfly' : undefined}
            tabIndex={i === 0 && time === 'day' && weather === 'sunny' ? 0 : -1}
            onClick={(e) => onSecret('butterfly', e)}
          >
            <span className="wing wl" /><span className="wing wr" />
          </button>
        ))}
      </div>
    </div>
  );
}

export const Sky = memo(SkyBase);

export const Fireflies = memo(function Fireflies() {
  return (
    <div className="fireflies" aria-hidden="true">
      {FIREFLIES.map((f, i) => (
        <span key={i} className="firefly ambient" style={{ left: `${f.x}%`, top: `${f.y}%`, width: f.s, height: f.s, animationDelay: `${-f.d}s`, animationDuration: `${f.t}s` }} />
      ))}
    </div>
  );
});
