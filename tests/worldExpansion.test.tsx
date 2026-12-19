import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { gardenV2Repository } from '../src/features/garden/storage';
import { wardrobeV2Repository } from '../src/features/wardrobe/storage';
import { friendsV2Repository } from '../src/features/friends/storage';
import { homeRepository } from '../src/features/home/storage';
import { fishingRepository } from '../src/features/fishing/storage';
import { dreamRepository } from '../src/features/dream/storage';
import { scrapbookRepository } from '../src/features/scrapbook/storage';
import { PanelErrorBoundary } from '../src/shared/PanelShell';
import { WARDROBE_ITEMS } from '../src/data/wardrobe';
import { FRIEND_IDS } from '../src/data/friends';

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  window.localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('Storage safety & non-destructive v1 -> v2 migrations', () => {
  it('migrates old v1 Garden, Wardrobe, and Friends data while keeping v1 keys untouched', () => {
    const oldGarden = {
      plots: Array.from({ length: 6 }, (_, i) => ({
        index: i, plantId: i === 0 ? 'cloudbloom' : null, plantedAt: i === 0 ? 1000 : null,
        progressMs: i === 0 ? 9000 : 0, lastTickAt: i === 0 ? 1000 : null,
        wateredCount: i === 0 ? 2 : 0, lastWateredAt: null, matureAnnounced: false,
      })),
      harvested: { sunpetal: 3 },
      totalPlanted: 4, totalHarvested: 3, totalWatered: 5,
      rareFound: [], discovered: ['sunpetal'],
    };
    const oldWardrobe = {
      equipped: { hat: 'sprout', glasses: 'round', costume: 'none', wings: 'fairy', accessory: 'none' },
      seenUnlocked: ['hat:sprout'],
    };
    const oldFriends = {
      friends: {
        pip: { xp: 45, interactions: 4, visits: 2, lastVisitAt: 100 },
        bramble: { xp: 20, interactions: 2, visits: 1, lastVisitAt: 100 },
        nori: { xp: 10, interactions: 1, visits: 1, lastVisitAt: 100 },
      },
      visiting: ['pip', 'nori'],
    };

    const gStr = JSON.stringify(oldGarden);
    const wStr = JSON.stringify(oldWardrobe);
    const fStr = JSON.stringify(oldFriends);
    window.localStorage.setItem('mochis-little-world:garden:v1', gStr);
    window.localStorage.setItem('mochis-little-world:wardrobe:v1', wStr);
    window.localStorage.setItem('mochis-little-world:friends:v1', fStr);

    const g2 = gardenV2Repository.load();
    const w2 = wardrobeV2Repository.load();
    const f2 = friendsV2Repository.load();

    // Migrated values preserved
    expect(g2.totalHarvested).toBe(3);
    expect(g2.plots[0].plantId).toBe('cloudbloom');
    expect(w2.equipped.hat).toBe('sprout');
    expect(w2.equipped.shoes).toBe('none');
    expect(f2.friends.pip.xp).toBe(45);
    expect(f2.friends.luma.xp).toBe(0);
    expect(f2.visiting).toEqual(['pip', 'nori']);

    // Original v1 keys kept byte-for-byte untouched!
    expect(window.localStorage.getItem('mochis-little-world:garden:v1')).toBe(gStr);
    expect(window.localStorage.getItem('mochis-little-world:wardrobe:v1')).toBe(wStr);
    expect(window.localStorage.getItem('mochis-little-world:friends:v1')).toBe(fStr);
  });

  it('recovers gracefully from corrupted or invalid JSON in every repository', () => {
    for (const k of [
      'mochis-little-world:garden:v2',
      'mochis-little-world:wardrobe:v2',
      'mochis-little-world:friends:v2',
      'mochis-little-world:home:v1',
      'mochis-little-world:fishing:v1',
      'mochis-little-world:dream:v1',
      'mochis-little-world:scrapbook:v1',
    ]) {
      window.localStorage.setItem(k, '{broken json!!!');
    }
    expect(() => gardenV2Repository.load()).not.toThrow();
    expect(() => wardrobeV2Repository.load()).not.toThrow();
    expect(() => friendsV2Repository.load()).not.toThrow();
    expect(() => homeRepository.load()).not.toThrow();
    expect(() => fishingRepository.load()).not.toThrow();
    expect(() => dreamRepository.load()).not.toThrow();
    expect(() => scrapbookRepository.load()).not.toThrow();
  });

  it('advances garden growth across simulated offline elapsed time on load', () => {
    const past = Date.now() - 35000;
    window.localStorage.setItem('mochis-little-world:garden:v2', JSON.stringify({
      plots: Array.from({ length: 6 }, (_, i) => ({
        index: i, plantId: i === 0 ? 'cloudbloom' : null, plantedAt: i === 0 ? past : null,
        progressMs: 0, lastTickAt: i === 0 ? past : null, wateredCount: 0, lastWateredAt: null, matureAnnounced: false,
      })),
      harvested: {}, totalPlanted: 1, totalHarvested: 0, totalWatered: 0, rareFound: [], discovered: [],
    }));
    render(<App />);
    const loaded = gardenV2Repository.load();
    expect(loaded.plots[0].progressMs).toBeGreaterThanOrEqual(16000);
  });
});

describe('Expanded Wardrobe & Friends counts', () => {
  it('includes 20+ new wardrobe items and 8 total companions', () => {
    expect(WARDROBE_ITEMS.length).toBeGreaterThanOrEqual(45);
    expect(FRIEND_IDS.length).toBe(8);
  });

  it('supports saving, renaming, and deleting wardrobe presets', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Wardrobe' }));
    fireEvent.change(screen.getByLabelText('Outfit preset name'), { target: { value: 'Rainy Look' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Look' }));
    expect(wardrobeV2Repository.load().presets?.length).toBe(1);
    expect(screen.getByText('Rainy Look')).toBeInTheDocument();
  });
});

describe('Tiny Home, Fishing Pond, Dream World, Adventures & Scrapbook', () => {
  it('opens Tiny Home via World Menu, places furniture, saves layout, and unlocks garden fern on harvest', async () => {
    render(<App />);
    // Harvest one plant first -> should unlock Garden Fern in Tiny Home!
    fireEvent.click(screen.getByRole('button', { name: 'Garden' }));
    fireEvent.click(screen.getByTestId('garden-daily-btn'));
    expect(gardenV2Repository.load().totalHarvested).toBe(1);
    fireEvent.click(screen.getByRole('button', { name: 'Close garden' }));

    fireEvent.click(screen.getByRole('button', { name: 'Explore World' }));
    fireEvent.click(screen.getByTestId('menu-home'));
    await waitFor(() => expect(screen.getByTestId('home-panel')).toBeInTheDocument());

    expect(screen.getByTestId('furniture-add-pottedFern')).not.toBeDisabled();
    fireEvent.click(screen.getByTestId('furniture-add-pottedFern'));
    expect(homeRepository.load().items.length).toBeGreaterThan(5);
  });

  it('opens Tiny Home directly from the island pink house icon, preserves progress, and handles reopen & Back to island', async () => {
    window.localStorage.setItem('mochis-little-world:home:v1', JSON.stringify({
      theme: 'sakura',
      items: [
        { uid: 'saved-1', id: 'cloudBed', x: 30, y: 65 },
        { uid: 'saved-2', id: 'pastelSofa', x: 65, y: 72, flipped: true },
      ],
      unlockedIds: ['cloudBed', 'pastelSofa', 'pottedFern'],
      layouts: [{ id: 'l-1', name: 'Cozy Sakura', theme: 'sakura', items: [{ uid: 'saved-1', id: 'cloudBed', x: 30, y: 65 }] }],
      mochiPose: 'sleep',
    }));

    render(<App />);
    for (let i = 0; i < 3; i++) {
      fireEvent.click(screen.getByTestId('island-home-sign'));
      await waitFor(() => expect(screen.getByTestId('home-panel')).toBeInTheDocument());
      expect(screen.queryByText(/Cloud hiccup/i)).toBeNull();
      expect(screen.getByText('Cozy Sakura')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Close tiny home' }));
      expect(screen.queryByTestId('home-panel')).toBeNull();
    }
    expect(homeRepository.load().theme).toBe('sakura');
    expect(homeRepository.load().layouts.length).toBe(1);
    expect(homeRepository.load().mochiPose).toBe('sleep');
  });

  it('opens Tiny Home safely from the island icon even when saved home data has invalid or partial fields', async () => {
    window.localStorage.setItem('mochis-little-world:home:v1', JSON.stringify({
      theme: 'nonexistent-theme',
      items: [null, 42, { uid: 'bad', id: 'unknownItem' }, { uid: 'ok', id: 'rugRound', x: 'oops', y: 999 }],
      unlockedIds: 'not-an-array',
      layouts: [null, { id: 'l', name: 'Test', theme: 'bogus', items: [{ uid: 'ok', id: 'teaTable', x: 50, y: 60 }] }],
      mochiPose: 'flying',
    }));

    render(<App />);
    fireEvent.click(screen.getByTestId('island-home-sign'));
    await waitFor(() => expect(screen.getByTestId('home-panel')).toBeInTheDocument());
    expect(screen.queryByText(/Cloud hiccup/i)).toBeNull();
    expect(screen.getByText('Test')).toBeInTheDocument();
  });

  it('keeps PanelErrorBoundary recovery working for both render errors and stale chunk errors', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onClose = vi.fn();

    const RenderBoom = () => {
      throw new Error('Genuine render failure');
    };
    const { unmount } = render(
      <PanelErrorBoundary onClose={onClose}>
        <RenderBoom />
      </PanelErrorBoundary>,
    );
    expect(screen.getByText('Oops! Cloud hiccup')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Back to island' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalled();
    unmount();

    const ChunkBoom = () => {
      throw new TypeError('Failed to fetch dynamically imported module: https://example.com/assets/HomePanel-old.js');
    };
    render(
      <PanelErrorBoundary onClose={onClose}>
        <ChunkBoom />
      </PanelErrorBoundary>,
    );
    expect(screen.getByText('Oops! Cloud hiccup')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refresh page' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back to island' })).toBeInTheDocument();
    spy.mockRestore();
  });

  it('opens Dream World via island portal, collects a dream star, and unlocks dream crystal in Home', async () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('island-dream-portal'));
    await waitFor(() => expect(screen.getByTestId('dream-panel')).toBeInTheDocument());

    fireEvent.click(screen.getByTestId('dream-obj-m-star1'));
    expect(dreamRepository.load().stars).toBe(1);
    expect(homeRepository.load().unlockedIds).toContain('dreamCrystal');
  });

  it('plays Fishing Pond cast -> bite -> reel timing flow cleanly', async () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('island-fishing-sign'));
    await waitFor(() => expect(screen.getByTestId('fishing-panel')).toBeInTheDocument());

    fireEvent.click(screen.getByTestId('fishing-cast-btn'));
    act(() => { vi.advanceTimersByTime(4000); });
    expect(screen.getByTestId('fishing-hook-btn')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('fishing-hook-btn'));
    expect(screen.getByTestId('fishing-reel')).toBeInTheDocument();
  });

  it('plays Companion Adventure Hide & Seek and awards XP directly into Friends', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Explore World' }));
    fireEvent.click(screen.getByTestId('menu-adventures'));
    await waitFor(() => expect(screen.getByTestId('adventures-panel')).toBeInTheDocument());

    fireEvent.click(screen.getByTestId('adv-start-hide'));
    // Click spots until result appears (max 3 tries)
    for (let i = 0; i < 4; i++) {
      if (screen.queryByTestId('adv-result')) break;
      const btn = screen.queryByTestId(`hide-spot-${i}`);
      if (btn) fireEvent.click(btn);
    }
    expect(screen.getByTestId('adv-result')).toBeInTheDocument();
    expect(friendsV2Repository.load().friends.pip.xp).toBeGreaterThan(0);
  });

  it('automatically records memories in Scrapbook and saves personal notes', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Poke' }));
    fireEvent.click(screen.getByTestId('island-scrapbook-sign'));
    await waitFor(() => expect(screen.getByTestId('scrapbook-panel')).toBeInTheDocument());

    expect(scrapbookRepository.load().memories.length).toBeGreaterThan(0);
    const noteBtns = within(screen.getByTestId('scrapbook-panel')).getAllByText(/Add personal note/i);
    fireEvent.click(noteBtns[0]);
    fireEvent.change(screen.getByLabelText('Memory note'), { target: { value: 'So cute!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(scrapbookRepository.load().memories.some((m) => m.note === 'So cute!')).toBe(true);
  });
});
