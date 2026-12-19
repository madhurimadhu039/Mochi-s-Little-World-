import { Component, Suspense, lazy, useEffect, useRef } from 'react';
import type { ComponentType, ErrorInfo, ReactNode } from 'react';

/** Retry a lazy dynamic import once on transient network/cache failures. */
export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
) {
  return lazy(async () => {
    try {
      return await importer();
    } catch {
      await new Promise((r) => window.setTimeout(r, 250));
      return await importer();
    }
  });
}

/** Cute pastel loading state shown while a lazy-loaded feature panel streams in. */
export function PanelLoadingState({ label = 'Opening magical place…' }: { label?: string }) {
  return (
    <div className="scrim" role="status" aria-live="polite">
      <div className="panel panel-loading">
        <div className="loading-cloud" aria-hidden="true">☁️</div>
        <p>{label}</p>
      </div>
    </div>
  );
}

interface EBState { hasError: boolean }
export class PanelErrorBoundary extends Component<{ children: ReactNode; onClose: () => void }, EBState> {
  state: EBState = { hasError: false };
  static getDerivedStateFromError(): EBState {
    return { hasError: true };
  }
  componentDidCatch(_err: Error, _info: ErrorInfo) {
    /* keep main island healthy if a panel throws */
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="scrim" onClick={this.props.onClose}>
          <section className="panel" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <header>
              <h2>Oops! Cloud hiccup</h2>
              <button type="button" className="round" aria-label="Close" onClick={this.props.onClose}>✕</button>
            </header>
            <p className="panel-sub">Something tumbled while opening this area. Your saved world progress is safe!</p>
            <button type="button" className="btn-primary" onClick={this.props.onClose}>Back to island</button>
          </section>
        </div>
      );
    }
    return this.props.children;
  }
}

export function LazyPanelShell({
  onClose,
  label,
  children,
}: {
  onClose: () => void;
  label?: string;
  children: ReactNode;
}) {
  return (
    <PanelErrorBoundary onClose={onClose}>
      <Suspense fallback={<PanelLoadingState label={label} />}>
        {children}
      </Suspense>
    </PanelErrorBoundary>
  );
}

/** Accessible dialog wrapper: Escape closes, focus enters close button and restores on unmount. */
export function useDialogAccessibility(onClose: () => void) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('keydown', esc);
      prev?.focus?.();
    };
  }, [onClose]);
  return closeRef;
}
