import { useEffect, useRef } from 'react';
import { ACHIEVEMENTS, EXTRA_MILESTONES, SECRET_TOTAL } from '../data/achievements';
import type { Achievement, Progress } from '../types';
import type { Floater } from '../hooks/useFloaters';

export function AchievementsPanel({
  progress,
  extraUnlocked = [],
  onClose,
  onReset,
}: {
  progress: Progress;
  extraUnlocked?: string[];
  onClose: () => void;
  onReset: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  return (
    <div className="scrim" onClick={onClose}>
      <section className="panel" role="dialog" aria-modal="true" aria-labelledby="ach-title" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2 id="ach-title">Achievements</h2>
          <button ref={closeRef} type="button" className="round" aria-label="Close achievements" onClick={onClose}>✕</button>
        </header>
        <p className="panel-sub">
          {progress.unlocked.length} of {ACHIEVEMENTS.length} unlocked. Secrets found: {progress.secrets.length} of {SECRET_TOTAL}.
        </p>
        <ul className="ach-list">
          {ACHIEVEMENTS.map((a) => {
            const done = progress.unlocked.includes(a.id);
            return (
              <li key={a.id} className={done ? 'done' : ''}>
                <span className="ach-icon" aria-hidden="true">{done ? a.icon : '❔'}</span>
                <span><b>{a.title}</b><small>{done ? 'Unlocked' : a.hint}</small></span>
              </li>
            );
          })}
        </ul>
        <h3 style={{ margin: '14px 0 8px', fontFamily: 'var(--display)', fontSize: 18 }}>World Expansion Milestones</h3>
        <ul className="ach-list">
          {EXTRA_MILESTONES.map((m) => {
            const done = extraUnlocked.includes(m.id);
            return (
              <li key={m.id} className={done ? 'done' : ''}>
                <span className="ach-icon" aria-hidden="true">{done ? m.icon : '❔'}</span>
                <span><b>{m.title}</b><small>{done ? 'Unlocked' : m.hint}</small></span>
              </li>
            );
          })}
        </ul>
        <button type="button" className="text-btn" onClick={onReset}>Reset my progress</button>
      </section>
    </div>
  );
}

export interface NoticeToast {
  id: string;
  icon: string;
  label?: string;
  text: string;
}

export function Toast({ a, notice }: { a: Achievement | null; notice?: NoticeToast | null }) {
  return (
    <div className="toast-zone" role="status" aria-live="polite">
      {a ? (
        <div key={a.id} className="toast" data-testid="toast">
          <span aria-hidden="true">{a.icon}</span> Achievement: <b>{a.title}</b>
        </div>
      ) : notice ? (
        <div key={notice.id} className="toast" data-testid="notice-toast">
          <span aria-hidden="true">{notice.icon}</span> {notice.label && <>{notice.label}: </>}<b>{notice.text}</b>
        </div>
      ) : null}
    </div>
  );
}

export function Floaters({ items }: { items: Floater[] }) {
  return (
    <div className="floaters" aria-hidden="true">
      {items.map((f) => (
        <span key={f.id} className={`floater${f.big ? ' big' : ''}`} style={{ left: f.x, top: f.y }}>{f.text}</span>
      ))}
    </div>
  );
}
