import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => cleanup());

// jsdom has no canvas / matchMedia; stub them so components run exactly as in a browser without them.
HTMLCanvasElement.prototype.getContext = (() => null) as never;
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((q: string) => ({
    matches: false, media: q, onchange: null,
    addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(),
  })),
});
window.requestAnimationFrame = ((cb: FrameRequestCallback) => window.setTimeout(() => cb(performance.now()), 16)) as never;
window.cancelAnimationFrame = ((id: number) => window.clearTimeout(id)) as never;

if (typeof window.PointerEvent === 'undefined') {
  // @ts-expect-error minimal polyfill so pointer coordinates reach React handlers in jsdom
  window.PointerEvent = class PointerEvent extends MouseEvent {};
}
