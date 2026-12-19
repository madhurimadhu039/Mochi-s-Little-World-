import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { emptyProgress, localProgressRepository } from '../src/services/localProgress';

const mood = () => screen.getByTestId('mochi').getAttribute('data-mood');
const action = () => screen.getByTestId('mochi').getAttribute('data-action');
const click = (name: RegExp | string) => fireEvent.click(screen.getByRole('button', { name }));
const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const counter = () => within(screen.getByTestId('counter')).getByText(/\d+/).textContent;

beforeEach(() => { vi.useFakeTimers(); window.localStorage.clear(); });
afterEach(() => vi.useRealTimers());

describe('Mochi interactions', () => {
  it('renders the title, Mochi and all controls', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Mochi.s Little World/);
    for (const n of ['Poke', 'Tickle', 'Dance', 'Sleep', 'Hat', 'Day', 'Sunset', 'Night', 'Sunshine', 'Rain', 'Snow', 'Sound effects', 'Music']) {
      expect(screen.getByRole('button', { name: n })).toBeInTheDocument();
    }
    expect(mood()).toBe('idle');
    expect(counter()).toBe('0');
  });

  it('poke: surprised reaction, message, counter, then back to normal', () => {
    render(<App />);
    click('Poke');
    expect(mood()).toBe('surprised');
    expect(action()).toBe('poke');
    expect(screen.getByTestId('bubble').textContent).toBeTruthy();
    expect(counter()).toBe('1');
    tick(1500);
    expect(mood()).toBe('idle');
  });

  it('poking the nose does the same as the Poke button', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('mochi-nose'));
    expect(mood()).toBe('surprised');
  });

  it('tickle button and tickle drag make Mochi laugh', () => {
    render(<App />);
    click('Tickle');
    expect(mood()).toBe('laugh');
    expect(action()).toBe('tickle');
    tick(3300);
    expect(mood()).toBe('idle');

    const body = document.querySelector('.m-body')!;
    fireEvent.pointerDown(body, { clientX: 0, clientY: 0 });
    for (let i = 1; i <= 8; i++) fireEvent.pointerMove(body, { clientX: i * 50 * (i % 2 ? 1 : -1), clientY: 0 });
    expect(mood()).toBe('laugh');
  });

  it('clicking a cheek makes Mochi angry, then he calms down and says so', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('mochi-cheek-left'));
    expect(mood()).toBe('angry');
    expect(action()).toBe('puff');
    tick(3900);
    expect(mood()).toBe('idle');
    expect(screen.getByTestId('bubble')).toHaveTextContent(/fluffy again/i);
  });

  it('sleep shows Zzz and wake-up works', () => {
    render(<App />);
    click('Sleep');
    expect(mood()).toBe('sleep');
    expect(screen.getByTestId('zzz')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Wake' })).toHaveAttribute('aria-pressed', 'true');
    click('Wake');
    expect(screen.queryByTestId('zzz')).toBeNull();
    expect(mood()).toBe('surprised');
  });

  it('hat appears and touching it triggers a surprised reaction', () => {
    render(<App />);
    expect(screen.getByTestId('mochi-hat')).not.toHaveClass('on');
    click('Hat');
    expect(screen.getByTestId('mochi-hat')).toHaveClass('on');
    fireEvent.click(screen.getByTestId('mochi-hat'));
    expect(mood()).toBe('hatshock');
    expect(action()).toBe('hatpop');
  });

  it('dance runs for six seconds', () => {
    render(<App />);
    click('Dance');
    expect(action()).toBe('dance');
    tick(5900);
    expect(action()).toBe('dance');
    tick(200);
    expect(action()).toBe('none');
  });

  it('clicking or pressing Enter on Mochi makes him jump', () => {
    render(<App />);
    const body = document.querySelector('.m-body')!;
    fireEvent.pointerDown(body, { clientX: 5, clientY: 5 });
    fireEvent.pointerUp(body);
    expect(action()).toBe('jump');
    tick(1400);
    fireEvent.keyDown(body, { key: 'Enter' });
    expect(action()).toBe('jump');
  });
});

describe('Environment', () => {
  it('switches time of day and Mochi falls asleep at night, waking at day', () => {
    render(<App />);
    const app = screen.getByTestId('app');
    expect(app).toHaveAttribute('data-time', 'day');
    click('Sunset');
    expect(app).toHaveAttribute('data-time', 'sunset');
    expect(mood()).toBe('idle');
    click('Night');
    expect(app).toHaveAttribute('data-time', 'night');
    expect(mood()).toBe('sleep');
    click('Day');
    expect(app).toHaveAttribute('data-time', 'day');
    expect(mood()).toBe('yawn');
    tick(2300);
    expect(mood()).toBe('idle');
  });

  it('switches weather and shows the weather canvas', () => {
    render(<App />);
    const app = screen.getByTestId('app');
    const sun = screen.getByRole('button', { name: 'Sunshine' });
    const rain = screen.getByRole('button', { name: 'Rain' });
    const snow = screen.getByRole('button', { name: 'Snow' });
    expect(screen.getByTestId('weather-canvas')).toBeInTheDocument();

    // Clicking Sun while already sunny gives immediate visible feedback (sun flash + Mochi cheer + bubble)
    expect(app).toHaveAttribute('data-weather', 'sunny');
    expect(sun).toHaveAttribute('aria-pressed', 'true');
    click('Sunshine');
    expect(app).toHaveAttribute('data-weather', 'sunny');
    expect(sun).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('sun-flash')).toBeInTheDocument();
    expect(mood()).toBe('happy');
    expect(screen.getByTestId('bubble')).toHaveTextContent(/Sunshine/i);

    // Rain activates rain exclusively
    click('Rain');
    expect(app).toHaveAttribute('data-weather', 'rain');
    expect(rain).toHaveAttribute('aria-pressed', 'true');
    expect(sun).toHaveAttribute('aria-pressed', 'false');
    expect(snow).toHaveAttribute('aria-pressed', 'false');

    // Sun clears rain back to sunny with visible sun flash
    click('Sunshine');
    expect(app).toHaveAttribute('data-weather', 'sunny');
    expect(sun).toHaveAttribute('aria-pressed', 'true');
    expect(rain).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('sun-flash')).toBeInTheDocument();

    // Snow activates snow exclusively and Sun clears it back
    click('Snow');
    expect(app).toHaveAttribute('data-weather', 'snow');
    expect(snow).toHaveAttribute('aria-pressed', 'true');
    click('Sunshine');
    expect(app).toHaveAttribute('data-weather', 'sunny');
    expect(sun).toHaveAttribute('aria-pressed', 'true');
    expect(snow).toHaveAttribute('aria-pressed', 'false');

    // Weather stays consistent across opening and closing panels
    click('Rain');
    click('Garden');
    click('Close garden');
    expect(app).toHaveAttribute('data-weather', 'rain');
    expect(rain).toHaveAttribute('aria-pressed', 'true');

    // Clicking Sun at night keeps time independent, hides sun flash, and guides user clearly
    click('Night');
    click('Sunshine');
    expect(app).toHaveAttribute('data-time', 'night');
    expect(app).toHaveAttribute('data-weather', 'sunny');
    expect(screen.queryByTestId('sun-flash')).toBeNull();
    expect(screen.getByTestId('bubble')).toHaveTextContent(/Tap Day/i);
  });

  it('sound, music and calm-motion toggles', () => {
    render(<App />);
    const sfx = screen.getByRole('button', { name: 'Sound effects' });
    expect(sfx).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(sfx);
    expect(sfx).toHaveAttribute('aria-pressed', 'false');
    const music = screen.getByRole('button', { name: 'Music' });
    expect(music).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(music);
    expect(music).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('app')).not.toHaveClass('calm');
    click('Calm motion');
    expect(screen.getByTestId('app')).toHaveClass('calm');
  });
});

describe('Secrets, counter and achievements', () => {
  it('hidden objects react, count, and spawn a floating message', () => {
    render(<App />);
    for (const id of ['mushroom', 'duck', 'balloon', 'windmill', 'cloudhouse', 'star', 'door', 'goldflower']) {
      fireEvent.click(screen.getByTestId(`secret-${id}`), { clientX: 100, clientY: 100 });
    }
    fireEvent.click(screen.getByTestId('secret-celestial'));
    fireEvent.click(screen.getByTestId('secret-butterfly'));
    expect(counter()).toBe('10');
    expect(document.querySelectorAll('.floater').length).toBeGreaterThan(5);
    expect(document.querySelector('.shooting-star')).not.toBeNull();
  });

  it('shows an achievement toast and lists it in the panel', () => {
    render(<App />);
    click('Poke');
    expect(screen.getByTestId('toast')).toHaveTextContent('First Boop');
    click(/^Achievements/);
    const dlg = screen.getByRole('dialog');
    expect(within(dlg).getByText('First Boop').closest('li')).toHaveClass('done');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('unlocks Weather Wizard and Time Traveller', () => {
    render(<App />);
    click('Rain'); click('Snow');
    click('Sunset'); click('Night');
    expect(localProgressRepository.load().unlocked).toEqual(expect.arrayContaining(['wizard', 'clock']));
  });

  it('persists progress and can reset it', () => {
    const { unmount } = render(<App />);
    click('Poke');
    unmount();
    expect(localProgressRepository.load().total).toBe(1);
    render(<App />);
    expect(counter()).toBe('1');
    click(/^Achievements/);
    click('Reset my progress');
    expect(localProgressRepository.load()).toEqual(emptyProgress());
  });
});
