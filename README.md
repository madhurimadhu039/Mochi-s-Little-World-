# Mochi's Little World ☁️

An interactive animated cartoon website: play with Mochi, a fluffy blue cloud, on a magical floating island.
React + TypeScript + Vite. No backend, no accounts, no payments. Everything works instantly.

## Run it
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
npm test           # 27 unit/integration tests (Vitest + Testing Library)
npm run typecheck
```
Requires Node 18+ (developed on Node 22). Fonts (Baloo 2, Nunito) load from Google Fonts with rounded system fallbacks, so it works offline too.

## What to try
- **Click Mochi** to make him jump (squash and stretch, soft landing). **Press Enter** on him for the same.
- **Poke his nose** to surprise him. **Squish his cheeks** to make him angry (he puffs up, then calms down).
- **Drag across his tummy** to tickle him (or use the Tickle button). Hat button gives him a party hat, and touching the hat is a surprise.
- **Dance**, **Sleep** (Zzz), time of day (day / sunset / night), weather (sun / rain / snow).
- Night puts Mochi to sleep automatically; going back to day wakes him with a yawn.
- Find the **10 hidden things** on the island and in the sky. Open the trophy for achievements.
- Top right: interaction counter, sound effects, music, calm motion, achievements.

## How it is built
| Area | Where |
| --- | --- |
| Mochi character (SVG, expression states) | `src/components/Mochi.tsx` |
| Mochi behaviour state machine | `src/hooks/useMochi.ts` |
| Floating island scene (SVG) | `src/components/Island.tsx`, `src/data/world.ts` |
| Sky, sun/moon, stars, butterflies, fireflies | `src/components/Sky.tsx` |
| Rain and snow (one canvas, stops when sunny) | `src/components/WeatherCanvas.tsx` |
| Synthesized sound + music (Web Audio, no audio files) | `src/audio/engine.ts` |
| Controls, panels, toasts | `src/components/Controls.tsx`, `Panels.tsx` |
| All animation and styling | `src/styles/app.css` |
| Messages and achievements | `src/data/` |
| Backend-ready storage interfaces | `src/services/` |

Mochi is drawn entirely in SVG (no static images). Each expression is a set of layers (eyes, brows, mouth, cheeks, extras)
that cross-fade, so he keeps the same face and proportions in every state. Reference images guided the style; the reference
sheet is kept in `docs/reference/` and is not used as a background.

## Accessibility and performance
- Every control is a labelled button; Mochi, the hat and the hidden objects are keyboard focusable (Enter/Space).
- The cheek and nose hotspots are pointer-only; keyboard users get the same reactions from the Poke and Tickle buttons.
- **Calm motion** toggle (starts on automatically if your OS asks for reduced motion) removes ambient loops and replaces big reactions with a gentle pulse.
- Decorative animation uses transforms and opacity; night effects pause when not visible; weather particles stop entirely in sunshine; canvas resolution is capped.
- Touch friendly: pointer events, 44px+ targets, responsive layouts for desktop, tablet and phone.

## Firebase later
Not connected. See `docs/FIREBASE_PLAN.md`: swap one file (`src/services/index.ts`) when ready.

## Honest testing notes
Verified in this build: TypeScript passes, production build passes, 27 automated tests pass (all interactions, expression
states and timings, time of day, weather, sound toggles, secrets, achievements, persistence).
Screenshots in a headless Chromium confirmed day, night, rain, snow, angry, laughing, hat-surprise and a phone-size layout,
with no console errors apart from Google Fonts being unreachable in the sandbox.
**Not verified:** actual audio output (no speakers in the test environment; the Web Audio code is unexercised by listening),
real touch devices, Safari/Firefox, and sustained frame rate on low-end phones. Please try these.
