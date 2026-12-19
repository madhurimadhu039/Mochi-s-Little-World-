# Mochi's Arcade — Architecture & Troubleshooting Guide

## 1. Structure
- **Shell & Lifecycle:** `src/features/arcade/ArcadePanel.tsx`
- **Per-Game Error Boundary:** `src/features/arcade/ArcadeErrorBoundary.tsx`
- **Pure Logic & Scoring:** `src/features/arcade/logic.ts`
- **Validated Storage (`mochis-little-world:arcade:v1`):** `src/features/arcade/storage.ts`
- **State & Events Hook:** `src/features/arcade/useArcade.ts`
- **Lazy Loading with Retry:** `lazyWithRetry()` in `src/shared/PanelShell.tsx`
- **6 Mini-Games (`src/features/arcade/games/`):**
  1. `CloudHopGame.tsx` (`←/→`, `A/D`, tap lane directly, Left/Right buttons)
  2. `StarCatcherGame.tsx` (drag/pointer capture, `←/→`, `A/D`, Left/Right buttons)
  3. `FluffMemoryGame.tsx` (click/tap, `Tab + Enter`)
  4. `RhythmTapGame.tsx` (`1/2/3`, `A/S/D`, instant `onPointerDown` pads)
  5. `GardenWhackGame.tsx` (`1–6`, instant `onPointerDown` plots)
  6. `BubblePopGame.tsx` (`Space`, instant `onPointerDown` on moving bubbles)

## 2. Game Loop & Cleanup Contract
Every game must obey:
- **Delta time capped (`dt <= 0.05s`)** for `requestAnimationFrame` loops so speed matches on slow and fast phones.
- **Pause freezes state:** cancels rAF/intervals and any pending flip timeouts (`FluffMemoryGame`).
- **Tab visibility (`visibilitychange`):** `ArcadePanel` auto-pauses when `document.hidden` is true; interval games also skip hidden ticks.
- **Unmount / Exit cleanup:** cancels every `requestAnimationFrame`, `setInterval`, `setTimeout`, and `window` listener; checks `mountedRef` and `doneRef` before state updates or `onFinish`.
- **Resilient audio & rewards:** `safePlay()` wraps `sound.play(...)`, and `handleFinish()` wraps `onRecordResult(...)` so audio or event errors never block the Game Over screen.

## 3. Root Causes Found & Fixed (Audit)
1. **First-open hint overlay overlap:** `.floating-hint-wrap` (`position: fixed; bottom: 12px; z-index: 45`) sat above `.scrim` (`z-index: 30`), overlapping bottom Arcade controls on first open. Moved cleanly to top-center (`top: 10px`, `pointer-events: none` wrapper).
2. **Dropped taps on moving bubbles (`BubblePopGame`):** `onClick` on moving `position: absolute` buttons dropped taps on touch/fast mice. Switched to instant `onPointerDown` (+ `onClick` fallback for keyboard) and `touch-action: manipulation`.
3. **Touch drag & scroll issues (`StarCatcherGame`, `CloudHopGame`):** Added `setPointerCapture` on `StarCatcher`, direct lane tap on `CloudHop`, and `overscroll-behavior: contain` on `.arc-field`.
4. **Pause/unmount leaks (`FluffMemoryGame`, `GardenWhackGame`):** Pending mismatch `flipTimer` kept running when paused, intervals ticked in background tabs, and `doneRef`/`mountedRef` guards were missing.
5. **Unprotected audio & reward calls:** Added `try/catch` around `sound.play` and `onRecordResult` inside `ArcadePanel.handleFinish`.
6. **Missing per-game Error Boundary & chunk retry:** Added `ArcadeErrorBoundary` ("Oops, Mochi tripped!") and `lazyWithRetry`.

## 4. Pre-Release Checklist
- [ ] Run `npm run typecheck` (0 errors)
- [ ] Run `npm test` (all Arcade regression tests pass)
- [ ] Run `npm run build` and verify `dist/assets/ArcadePanel-*.js` exists
- [ ] Check import case-sensitivity (Linux hosts like Vercel / GitHub Pages)
- [ ] Smoke test all 6 games on phone (`390×844`), landscape phone (`844×390`), tablet (`768×1024`), and desktop (`1280×800`)
- [ ] Confirm best scores persist across page refresh and console is free of errors
