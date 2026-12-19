import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { gardenV2Repository } from '../src/features/garden/storage';
import { wardrobeV2Repository } from '../src/features/wardrobe/storage';
import { friendsV2Repository } from '../src/features/friends/storage';

const click = (name: RegExp | string) => fireEvent.click(screen.getByRole('button', { name }));
const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

beforeEach(() => {
  vi.useFakeTimers();
  window.localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('Magical Garden', () => {
  it('opens garden panel, plants a seed, waters to maturity, collects and persists', () => {
    const { unmount } = render(<App />);
    click('Garden');
    const dlg = screen.getByTestId('garden-panel');
    expect(dlg).toBeInTheDocument();

    // Plant a Cloudbloom seed in plot 0
    const plot0 = screen.getByTestId('garden-plot-0');
    fireEvent.click(plot0);
    expect(gardenV2Repository.load().totalPlanted).toBe(1);

    // Water multiple times to reach maturity (each water adds ~36%)
    fireEvent.click(plot0);
    fireEvent.click(plot0);
    fireEvent.click(plot0);
    expect(within(plot0).getByText(/Rare!|Collect!/)).toBeInTheDocument();

    // Harvest mature plant
    fireEvent.click(plot0);
    expect(gardenV2Repository.load().totalHarvested).toBe(1);
    expect(gardenV2Repository.load().discovered.length).toBe(1);

    // Confirm persistence across unmount/remount
    unmount();
    render(<App />);
    click('Garden');
    expect(screen.getByTestId('garden-panel')).toHaveTextContent('1 collected');
  });

  it('grows planted seeds automatically over time and supports reset with confirmation', () => {
    render(<App />);
    click('Garden');
    const plot1 = screen.getByTestId('garden-plot-1');
    fireEvent.click(plot1);
    expect(gardenV2Repository.load().plots[1].plantId).not.toBeNull();

    tick(30000);
    expect(within(plot1).getByText(/Rare!|Collect!/)).toBeInTheDocument();

    // Two-step reset confirmation
    fireEvent.click(screen.getByRole('button', { name: 'Reset garden' }));
    expect(screen.getByRole('alertdialog', { name: /Confirm reset garden/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(gardenV2Repository.load().plots[1].plantId).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Reset garden' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, reset' }));
    expect(gardenV2Repository.load().totalPlanted).toBe(0);
    expect(gardenV2Repository.load().plots[1].plantId).toBeNull();
  });

  it('opens garden when clicking the island garden sign', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('island-garden-sign'));
    expect(screen.getByTestId('garden-panel')).toBeInTheDocument();
  });
});

describe("Mochi's Magical Wardrobe", () => {
  it('previews outfits before applying, saves to localStorage, and resets to default', () => {
    const { unmount } = render(<App />);
    click('Wardrobe');
    expect(screen.getByTestId('wardrobe-panel')).toBeInTheDocument();

    // Preview Tiny Sprout hat (does not apply yet)
    fireEvent.click(screen.getByTestId('wardrobe-item-hat-sprout'));
    expect(screen.getByText(/Previewing changes/i)).toBeInTheDocument();
    expect(wardrobeV2Repository.load().equipped.hat).toBe('none');

    // Apply outfit
    fireEvent.click(screen.getByRole('button', { name: 'Apply Outfit' }));
    expect(wardrobeV2Repository.load().equipped.hat).toBe('sprout');
    expect(screen.getByTestId('mochi-hat')).toHaveAttribute('data-hat-id', 'sprout');
    expect(screen.getByTestId('mochi-hat')).toHaveClass('on');

    // Persist after reload
    unmount();
    render(<App />);
    expect(screen.getByTestId('mochi-hat')).toHaveAttribute('data-hat-id', 'sprout');

    // Reset to default
    click('Wardrobe');
    fireEvent.click(screen.getByRole('button', { name: 'Default' }));
    expect(wardrobeV2Repository.load().equipped.hat).toBe('none');
  });

  it('unlocks achievement-gated items when the matching achievement is earned', () => {
    render(<App />);
    // Poke Mochi to earn "First Boop" -> unlocks Heart Shades!
    click('Poke');
    click('Wardrobe');
    fireEvent.click(screen.getByRole('tab', { name: /Glasses/i }));
    const heartShades = screen.getByTestId('wardrobe-item-glasses-heart');
    expect(heartShades).not.toBeDisabled();
  });

  it('filters accessories by seasonal collection', () => {
    render(<App />);
    click('Wardrobe');
    const seasons = screen.getByRole('group', { name: /Seasonal collections/i });
    fireEvent.click(within(seasons).getByRole('button', { name: /Winter/i }));
    expect(screen.getByTestId('wardrobe-item-hat-beanie')).toBeInTheDocument();
    expect(screen.queryByTestId('wardrobe-item-hat-sunhat')).toBeNull();
  });
});

describe('Tiny Creature Friends', () => {
  it('displays visiting friends on the island and increases friendship XP on click', () => {
    const { unmount } = render(<App />);
    expect(screen.getByTestId('island-friend-pip')).toBeInTheDocument();
    expect(screen.getByTestId('island-friend-bramble')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('island-friend-pip'));
    expect(friendsV2Repository.load().friends.pip.xp).toBeGreaterThan(0);

    // Persists across refresh
    unmount();
    render(<App />);
    click('Friends');
    expect(screen.getByTestId('friend-card-pip')).toHaveTextContent(/10\/30 XP/);
  });

  it('invites resting friend Nori, plays with Mochi, and supports sending home', () => {
    render(<App />);
    click('Friends');
    const noriCard = screen.getByTestId('friend-card-nori');
    expect(noriCard).toHaveTextContent(/Exploring/i);

    fireEvent.click(within(noriCard).getByRole('button', { name: /Invite to Island/i }));
    expect(noriCard).toHaveTextContent(/On island/i);
    expect(screen.getByTestId('island-friend-nori')).toBeInTheDocument();

    fireEvent.click(within(noriCard).getByRole('button', { name: /Play w\/ Mochi/i }));
    expect(friendsV2Repository.load().friends.nori.xp).toBe(15);

    fireEvent.click(within(noriCard).getByRole('button', { name: /Say bye/i }));
    expect(noriCard).toHaveTextContent(/Exploring/i);
  });
});
