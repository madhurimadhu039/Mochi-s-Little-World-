import { Component, Suspense, lazy, useEffect, useRef } from 'react';
import type { ComponentType, ErrorInfo, ReactNode } from 'react';

/** Detect dynamic-import / stale-chunk failures (e.g. after a new deployment replaces hashed assets). */
export function isChunkLoadError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const text = `${err.name} ${err.message}`;
  return /ChunkLoadError|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(text);
}

/** Retry a lazy dynamic import once on transient network/chunk failures. */
export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
) {
  return lazy(async () => {
    try {
      return await importer();
    } catch (err) {
      if (!isChunkLoadError(err)) throw err;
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

interface EBState { hasError: boolean; error: Error | null }
export class PanelErrorBoundary extends Component<
  { children: ReactNode; onClose: () => void; onRetry?: () => void },
  EBState
> {
  state: EBState = { hasError: false, error: null };
  static getDerivedStateFromError(error: Error): EBState {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Mochi Panel] Error caught while opening panel:', error, info.componentStack);
  }
  render() {
    if (this.state.hasError) {
      const chunkErr = isChunkLoadError(this.state.error);
      return (
        <div className="scrim" onClick={this.props.onClose}>
          <section className="panel" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <header>
              <h2>Oops! Cloud hiccup</h2>
              <button type="button" className="round" aria-label="Close" onClick={this.props.onClose}>✕</button>
            </header>
            <p className="panel-sub">
              {chunkErr
                ? 'A newer version of Mochi’s Little World may be ready, or the connection hiccuped while loading this area. Refresh to load the latest files — your saved world progress is safe!'
                : 'Something tumbled while opening this area. Your saved world progress is safe!'}
            </p>
            <div className="preview-actions">
              {chunkErr ? (
                <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
                  Refresh page
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    this.setState({ hasError: false, error: null });
                    this.props.onRetry?.();
                  }}
                >
                  Try again
                </button>
              )}
              <button type="button" className="btn-soft" onClick={this.props.onClose}>Back to island</button>
            </div>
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
