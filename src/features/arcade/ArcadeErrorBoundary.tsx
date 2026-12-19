import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onRetry: () => void;
  onBack: () => void;
}
interface State {
  hasError: boolean;
}

/** Per-game Error Boundary so one game bug never blanks the Arcade or the whole site. */
export class ArcadeErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    console.error('[Mochi Arcade] Game error caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="arc-intro" role="alert" data-testid="arcade-error-boundary">
          <span className="arc-intro-icon" aria-hidden="true">☁️💫</span>
          <h3>Oops, Mochi tripped!</h3>
          <p>Something wobbled inside this mini-game, but your scores and world progress are completely safe.</p>
          <div className="preview-actions" style={{ justifyContent: 'center' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onRetry();
              }}
            >
              🔄 Try again
            </button>
            <button
              type="button"
              className="btn-soft"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onBack();
              }}
            >
              Back to Arcade
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
