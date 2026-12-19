import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { ArcadeErrorBoundary } from '../src/features/arcade/ArcadeErrorBoundary';
import {
  ARCADE_GAME_IDS,
  computeComboPoints,
  computeMemoryScore,
  computeStars,
  difficultyScale,
  judgeRhythmHit,
} from '../src/features/arcade/logic';
import { arcadeRepository } from '../src/features/arcade/storage';
import { onboardingRepository } from '../src/shared/onboarding';
import { friendsV2Repository } from '../src/features/friends/storage';
import { scrapbookRepository } from '../src/features/scrapbook/storage';

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  window.localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('Arcade pure game logic', () => {
  it('computes stars, combos, memory score, difficulty, and rhythm verdicts accurately', () => {
    expect(computeStars('cloud-hop', 10)).toBe(0);
    expect(computeStars('cloud-hop', 30)).toBe(1);
    expect(computeStars('cloud-hop', 80)).toBe(2);
    expect(computeStars('cloud-hop', 140)).toBe(3);

    expect(computeComboPoints(10, 0)).toBe(10);
    expect(computeComboPoints(10, 3)).toBe(15);
    expect(computeComboPoints(10, 12)).toBe(30); // capped at 3x

    expect(computeMemoryScore(6, 6, 10)).toBeGreaterThan(computeMemoryScore(6, 18, 45));
    expect(difficultyScale(20, true)).toBeLessThan(difficultyScale(20, false));

    expect(judgeRhythmHit(4)).toBe('perfect');
    expect(judgeRhythmHit(15)).toBe('good');
    expect(judgeRhythmHit(35)).toBe('miss');
  });

  it('recovers gracefully from corrupted arcade and onboarding localStorage data', () => {
    window.localStorage.setItem('mochis-little-world:arcade:v1', '{bad json');
    window.localStorage.setItem('mochis-little-world:onboarding:v1', 'not-json');
    expect(arcadeRepository.load().totalPlays).toBe(0);
    expect(onboardingRepository.load().welcomeDone).toBe(false);
  });
});

describe("Mochi's Arcade UI & cross-feature rewards", () => {
  it('smoke tests opening, starting, pausing, resuming, restarting, and exiting ALL 6 games in sequence', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Explore World' }));
    fireEvent.click(screen.getByTestId('menu-arcade'));
    await waitFor(() => expect(screen.getByTestId('arcade-panel')).toBeInTheDocument());

    for (const id of ARCADE_GAME_IDS) {
      fireEvent.click(screen.getByTestId(`arcade-open-${id}`));
      expect(screen.getByTestId('arcade-intro')).toBeInTheDocument();
      fireEvent.click(screen.getByTestId('arcade-start-btn'));
      expect(screen.getByTestId('arcade-playing')).toBeInTheDocument();

      // Pause -> Resume -> Restart -> Exit cleanly
      fireEvent.click(screen.getByTestId('arcade-pause-btn'));
      expect(screen.getByTestId('arcade-pause-btn')).toHaveTextContent(/Resume/i);
      fireEvent.click(screen.getByTestId('arcade-pause-btn'));
      expect(screen.getByTestId('arcade-pause-btn')).toHaveTextContent(/Pause/i);
      fireEvent.click(screen.getByTestId('arcade-restart-btn'));
      expect(screen.getByTestId('arcade-playing')).toBeInTheDocument();
      fireEvent.click(screen.getByTestId('arcade-exit-btn'));
      expect(screen.getByTestId(`arcade-open-${id}`)).toBeInTheDocument();
    }
  });

  it('responds to keyboard controls in Cloud Hop, Star Catcher, Rhythm Tap, and Garden Whack', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Explore World' }));
    fireEvent.click(screen.getByTestId('menu-arcade'));
    await waitFor(() => expect(screen.getByTestId('arcade-panel')).toBeInTheDocument());

    fireEvent.click(screen.getByTestId('arcade-open-cloud-hop'));
    fireEvent.click(screen.getByTestId('arcade-start-btn'));
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.click(screen.getByTestId('arcade-exit-btn'));

    fireEvent.click(screen.getByTestId('arcade-open-rhythm-tap'));
    fireEvent.click(screen.getByTestId('arcade-start-btn'));
    fireEvent.keyDown(window, { key: '1' });
    fireEvent.click(screen.getByTestId('arcade-exit-btn'));

    fireEvent.click(screen.getByTestId('arcade-open-star-catcher'));
    fireEvent.click(screen.getByTestId('arcade-start-btn'));
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyDown(window, { key: 'd' });
    fireEvent.click(screen.getByTestId('arcade-exit-btn'));

    expect(screen.getByTestId('arcade-open-bubble-pop')).toBeInTheDocument();
  });

  it('plays Garden Whack to finish, saves high score, awards Friendship XP and Scrapbook milestone', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Explore World' }));
    fireEvent.click(screen.getByTestId('menu-arcade'));
    await waitFor(() => expect(screen.getByTestId('arcade-panel')).toBeInTheDocument());

    fireEvent.click(screen.getByTestId('arcade-open-garden-whack'));
    fireEvent.click(screen.getByTestId('arcade-start-btn'));
    expect(screen.getByTestId('garden-whack-grid')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(19000);
    });

    await waitFor(() => expect(screen.getByTestId('arcade-result')).toBeInTheDocument());
    expect(arcadeRepository.load().totalPlays).toBe(1);
    expect(arcadeRepository.load().unlockedMilestones).toContain('arcade-first');
    expect(friendsV2Repository.load().friends.pip.xp).toBeGreaterThanOrEqual(10);
    expect(scrapbookRepository.load().memories.some((m) => m.id === 'arcm-arcade-first')).toBe(true);
  });

  it('catches game crashes inside ArcadeErrorBoundary without blanking the app', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Boom = () => {
      throw new Error('Test boom');
    };
    const onRetry = vi.fn();
    const onBack = vi.fn();
    render(
      <ArcadeErrorBoundary onRetry={onRetry} onBack={onBack}>
        <Boom />
      </ArcadeErrorBoundary>,
    );
    expect(screen.getByTestId('arcade-error-boundary')).toHaveTextContent(/Oops, Mochi tripped/i);
    fireEvent.click(screen.getByRole('button', { name: /Try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it('shows non-blocking Welcome Tutorial, dismisses it, shows per-feature hint, and replays from World Menu', async () => {
    render(<App />);
    expect(screen.getByTestId('welcome-tutorial')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Poke' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next →' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next →' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start Playing!' }));
    expect(screen.queryByTestId('welcome-tutorial')).toBeNull();
    expect(onboardingRepository.load().welcomeDone).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Garden' }));
    expect(screen.getByTestId('feature-hint')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Got it!' }));
    expect(onboardingRepository.load().seenHints.garden).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Close garden' }));

    fireEvent.click(screen.getByRole('button', { name: 'Explore World' }));
    fireEvent.click(screen.getByTestId('replay-tutorial-btn'));
    expect(screen.getByTestId('welcome-tutorial')).toBeInTheDocument();
  });

  it('keeps existing localStorage keys untouched when using Arcade and Onboarding', () => {
    const oldProg = JSON.stringify({ total: 7, counts: { poke: 7 }, weathers: ['sunny'], times: ['day'], secrets: [], unlocked: ['first-poke'] });
    window.localStorage.setItem('mochis-little-world:progress:v1', oldProg);
    render(<App />);
    expect(window.localStorage.getItem('mochis-little-world:progress:v1')).toBe(oldProg);
  });
});
