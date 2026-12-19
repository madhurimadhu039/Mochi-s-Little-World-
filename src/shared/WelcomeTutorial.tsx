import { useState } from 'react';

const STEPS = [
  {
    icon: '☁️',
    title: "Welcome to Mochi's Little World!",
    body: 'Poke Mochi’s nose, squish his cheeks, drag his tummy to tickle, or click him to jump!',
  },
  {
    icon: '🌱',
    title: 'Explore the Island',
    body: 'Use the right-side buttons or tap island icons to visit the Garden, Wardrobe, Friends, Tiny Home, Pond & Dream World.',
  },
  {
    icon: '🎮',
    title: 'Play Mochi’s Arcade!',
    body: 'Open More → Mochi’s Arcade for 6 mini-games, stars, high scores, and secret rewards. Replay this tour anytime in More!',
  },
];

/** Non-blocking floating welcome tour card (never obscures controls or Mochi). */
export function WelcomeTutorial({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const s = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <aside className="welcome-card" role="region" aria-label="Welcome tutorial" data-testid="welcome-tutorial">
      <div className="wc-head">
        <span aria-hidden="true">{s.icon}</span>
        <strong>{s.title}</strong>
        <button type="button" className="wc-close" aria-label="Skip welcome tutorial" onClick={onDone}>✕</button>
      </div>
      <p>{s.body}</p>
      <div className="wc-foot">
        <span className="wc-dots" aria-hidden="true">
          {STEPS.map((_, i) => <i key={i} className={i === step ? 'on' : ''} />)}
        </span>
        <div className="wc-btns">
          {step > 0 && (
            <button type="button" className="btn-soft sm" onClick={() => setStep((x) => x - 1)}>Back</button>
          )}
          <button
            type="button"
            className="btn-primary sm"
            onClick={() => (isLast ? onDone() : setStep((x) => x + 1))}
          >
            {isLast ? 'Start Playing!' : 'Next →'}
          </button>
        </div>
      </div>
    </aside>
  );
}
