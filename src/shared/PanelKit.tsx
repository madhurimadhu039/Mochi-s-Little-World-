import { useState } from 'react';
import type { ReactNode } from 'react';

interface PanelHeaderProps {
  id: string;
  icon: string;
  title: string;
  description: string;
  howToPlay?: string;
  onBack?: () => void;
  onClose: () => void;
  closeRef?: React.RefObject<HTMLButtonElement>;
}

/** Shared consistent header for panels: icon, title, 1-line description, collapsible How to Play, Back/Close. */
export function PanelHeader({
  id,
  icon,
  title,
  description,
  howToPlay,
  onBack,
  onClose,
  closeRef,
}: PanelHeaderProps) {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="pk-head">
      <div className="pk-head-row">
        <div className="pk-title-group">
          {onBack && (
            <button type="button" className="round pk-back" aria-label="Back" title="Back" onClick={onBack}>
              ←
            </button>
          )}
          <h2 id={id}>
            <span aria-hidden="true">{icon}</span> {title}
          </h2>
        </div>
        <div className="pk-head-actions">
          {howToPlay && (
            <button
              type="button"
              className={`btn-soft sm pk-help-btn${showHelp ? ' active' : ''}`}
              aria-expanded={showHelp}
              onClick={() => setShowHelp((s) => !s)}
            >
              ❓ How to Play
            </button>
          )}
          <button ref={closeRef} type="button" className="round" aria-label={`Close ${title}`} onClick={onClose}>
            ✕
          </button>
        </div>
      </div>
      <p className="panel-sub pk-desc">{description}</p>
      {showHelp && howToPlay && (
        <div className="pk-help-box" role="note">
          <b>How to Play:</b> {howToPlay}
        </div>
      )}
    </div>
  );
}

/** Consistent friendly empty state with optional call-to-action. */
export function EmptyState({
  icon = '☁️',
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon?: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="pk-empty" role="status">
      <span className="pk-empty-icon" aria-hidden="true">{icon}</span>
      <strong>{title}</strong>
      <p>{message}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn-primary sm" onClick={onAction}>{actionLabel}</button>
      )}
    </div>
  );
}

/** Reusable inline confirm + cancel control with optional undo notice slot. */
export function ConfirmInline({
  triggerLabel,
  prompt,
  confirmLabel = 'Yes, confirm',
  onConfirm,
  children,
}: {
  triggerLabel: string;
  prompt: string;
  confirmLabel?: string;
  onConfirm: () => void;
  children?: ReactNode;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <div className="pk-confirm-wrap">
        {children}
        <button type="button" className="text-btn sm" onClick={() => setAsking(true)}>
          {triggerLabel}
        </button>
      </div>
    );
  }
  return (
    <div className="confirm-row" role="alertdialog" aria-label={prompt}>
      <span>{prompt}</span>
      <button
        type="button"
        className="btn-danger sm"
        onClick={() => {
          onConfirm();
          setAsking(false);
        }}
      >
        {confirmLabel}
      </button>
      <button type="button" className="btn-soft sm" onClick={() => setAsking(false)}>
        Cancel
      </button>
    </div>
  );
}

/** Dismissible per-feature first-open hint banner. */
export function FeatureHintBanner({
  text,
  onDismiss,
}: {
  text: string;
  onDismiss: () => void;
}) {
  return (
    <div className="pk-hint" role="note" data-testid="feature-hint">
      <span>💡 {text}</span>
      <button type="button" className="btn-soft sm" onClick={onDismiss}>Got it!</button>
    </div>
  );
}
