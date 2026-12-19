# Mochi's Little World — 8-Feature Expansion Plan

## 1. Inspection Findings

- **Project path verified:** `C:\Users\hp\Downloads\mochis-little-world\mochis-little-world` (contains `package.json`, `src/`, `vite.config.ts`).
- **Stack & config:** React 18.3.1, TypeScript ~5.6.3 (`strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`), Vite 5.4.11 (`base: './'`, `target: 'es2020'`), Vitest 2.1.8 + Testing Library (`jsdom`). No external backend or hosting files; `.env.example` holds commented Firebase placeholders only.
- **App state (`src/App.tsx`):** Central orchestrator managing `time` (`day`/`sunset`/`night`), `weather` (`sunny`/`rain`/`snow`), `sfx`, `music`, `calm` (defaults to `usePrefersReducedMotion()`), `activePanel`, `toast`/`notice`, speech `bubble`, secret object `active` state, and hooks `useMochi`, `useProgress`, `useGarden`, `useWardrobe`, `useFriends`, `useFloaters`.
- **Mochi SVG (`src/components/Mochi.tsx`):** Pure SVG (`viewBox="0 -20 300 320"`) wrapped in `.mochi-float > .mochi-action > .mochi-breathe`. Uses `data-eyes` (`open`, `wide`, `squint`, `joy`, `sleep`), `data-mouth` (`smile`, `big`, `o`, `frown`, `small`, `yawn`), `.mochi[data-mood]` and `.act-*` classes. Accessories mount directly into `<BackAccessories>`, `<FrontAccessories>`, and `.m-hat` (`<HatGraphic>`), so all new accessories automatically follow blinking, eye tracking, breathing, jumping, dancing, tickling, anger puff, shock, and sleeping.
- **Audio engine (`src/audio/engine.ts`):** Pure Web Audio synthesizer (`SoundEngine` singleton `sound`). Respects `sfxOn` and `musicOn` toggles; gracefully no-ops when Web Audio is unavailable. New SFX are added as members of `Sfx` union and cases in `play()`.
- **Existing localStorage keys (preserved verbatim):**
  - `mochis-little-world:progress:v1` (`Progress`: `total`, `counts`, `weathers`, `times`, `secrets`, `unlocked`)
  - `mochis-little-world:garden:v1` (`GardenState`: 6 `plots`, `harvested`, `totalPlanted`, `totalHarvested`, `totalWatered`, `rareFound`, `discovered`)
  - `mochis-little-world:wardrobe:v1` (`WardrobeState`: `equipped`, `seenUnlocked`)
  - `mochis-little-world:friends:v1` (`FriendsState`: `friends` for `pip`/`bramble`/`nori`, `visiting`)
- **Achievements (`src/data/achievements.ts`):** 11 existing achievements evaluated inside `useProgress`. New achievements are added safely alongside them without altering existing IDs or conditions.
- **Accessibility & motion:** `.calm` class on `.app` disables ambient loops and shortens reaction motion. All buttons have labels, dialogs trap/restore focus and close with Escape, touch targets >= 44px.
- **Tests:** 35 passing tests across `tests/useMochi.test.ts` (11), `tests/app.test.tsx` (16), and `tests/expansion.test.tsx` (8).

## 2. Storage & Safe Migration Plan

Every existing `v1` key stays **read-only / untouched** for rollback safety. New state uses:

| Key | Purpose | Migration |
| --- | --- | --- |
| `mochis-little-world:progress:v1` | Existing progress & achievements (unchanged shape) | None (kept intact) |
| `mochis-little-world:garden:v2` | Expanded garden (fertilise, seasonal/night plants, daily surprise, decorations) | Reads `garden:v1` once if `v2` absent; copies plots/counts/discoveries safely |
| `mochis-little-world:wardrobe:v2` | Expanded wardrobe (shoes/effect slots, 22+ new items, named presets) | Reads `wardrobe:v1` once if `v2` absent; preserves equipped outfit & seen unlocks |
| `mochis-little-world:friends:v2` | Expanded friends (8 companions incl. Pip/Bramble/Nori, milestones, rewards) | Reads `friends:v1` once if `v2` absent; preserves XP/interactions/visits/visiting |
| `mochis-little-world:home:v1` | Tiny Home room theme, palette, placed furniture, named layouts | Fresh validated defaults |
| `mochis-little-world:fishing:v1` | Pond catches, rods/baits, pond decor, daily surprise | Fresh validated defaults |
| `mochis-little-world:dream:v1` | Dream islands unlocked, stars, discoveries, journal | Fresh validated defaults |
| `mochis-little-world:adventures:v1` | Companion activity history, best scores, completed rallies | Fresh validated defaults |
| `mochis-little-world:scrapbook:v1` | Auto-recorded memories, notes, favourites, stickers | Backfills starter memories from existing progress safely |

All reads/writes go through `src/shared/storage.ts` with `try/catch`, runtime schema validators, clock-skew clamping, and graceful in-memory fallback when `localStorage` is unavailable or quota-exceeded.

## 3. Architecture & File Layout

### New Foundation
- `src/services/worldEvents.ts` — Typed event bus connecting all 8 features without import cycles.
- `src/shared/storage.ts` — Safe validated localStorage helper + one-way migration helper + date/season helpers.
- `src/shared/PanelShell.tsx` — Shared lazy-load fallback (`LoadingState`), `PanelErrorBoundary`, dialog keyboard/Escape wrapper.
- `src/shared/worldMenu.tsx` — Compact launcher menu for all 8 features (keeping main island uncluttered).

### Feature Modules (`src/features/<name>/`)
1. `src/features/garden/` — Fertilise, seasonal/night plants, rare condition hints, daily surprise, animated garden decor (fountain, lamps, paths, tiny creatures), collection book.
2. `src/features/wardrobe/` — 22+ new SVG items across 7 slots (`hat`, `glasses`, `costume`, `wings`, `accessory`, `shoes`, `effect`), randomizer, named outfit presets, animated preview, completion tracker.
3. `src/features/friends/` — 5 new unique SVG companions (`luma`, `pebble`, `yuzu`, `clover`, `miso`) + Pip/Bramble/Nori, rare visitors, weather/time reactions, milestones, rewards.
4. `src/features/home/` — Interactive Tiny Home builder (themes, palettes, 16+ draggable/rotatable/keyboard-movable SVG furniture items, named layouts, Mochi cosy modes & night lighting).
5. `src/features/fishing/` — Interactive Magical Fishing Pond (rods/baits, live cast/wait/bite, real moving-marker timing minigame, 14 SVG catches across 4 rarities, night catches, daily surprise, pond decor).
6. `src/features/dream/` — Dream Adventure World (portal transition, 4 themed floating islands, rainbow bridges, crystals, collectible stars, Constellation Memory mini-challenge, discovery journal).
7. `src/features/adventures/` — Playable Companion Adventures (Hide & Seek, Butterfly Catch, Star Gather, Group Picnic Rally, personality reactions, history, XP rewards).
8. `src/features/scrapbook/` — Memory Scrapbook (event-driven auto memories, safe backfill, personal notes, favourites, stickers, timeline, category filters, completion summary).

### Existing Files Modified (Minimal, Backward-Compatible)
- `src/types.ts` — Extend `Outfit` with optional `shoes`/`effect`, extend `FriendId` union with 5 new IDs, extend `ActivePanel`.
- `src/audio/engine.ts` — Add SFX (`fertilise`, `cast`, `bite`, `catch`, `portal`, `star`, `place`, `memory`, `surprise`, `miss`).
- `src/data/achievements.ts` — Append new achievements alongside existing 11 (existing IDs untouched).
- `src/components/Mochi.tsx` & `src/components/MochiAccessories.tsx` — Render optional `shoes` & `effect` + 22+ new SVG accessories inside Mochi's existing animated layers.
- `src/components/Controls.tsx` — Add tidy `Explore` button on `.world-rail` opening the 8-feature menu while keeping `Garden`, `Wardrobe`, `Friends` buttons intact.
- `src/components/Island.tsx` — Add subtle interactive island hotspots for the Tiny Home, Fishing Pond, and Dream Portal.
- `src/App.tsx` — Wire `worldEvents`, lazy-loaded feature panels with `Suspense` + error boundary, cross-feature unlocks, rare Mochi reactions, and v2 storage migrations.
- `src/styles/app.css` — Append cohesive pastel styles, animations, calm-motion overrides, and responsive breakpoints (390px, 768px, 1280px, landscape phone).

## 4. Cross-Feature Unlock Map

- `plant.discovered` / `plant.harvested` → unlocks Wardrobe items (e.g., Sunflower Hat, Dewdrop Shoes, Petal Dress), Home decorations (e.g., Potted Bonsai, Glowcap Lamp), achievements, and Scrapbook memories.
- `friend.met` / `friend.levelUp` → unlocks companion Wardrobe accessories (e.g., Firefly Aura, Acorn Beret), Home toys/cushions, and Scrapbook memories.
- `adventure.completed` → awards Friendship XP to participating companions & records Scrapbook memories.
- `fish.caught` → unlocks Pond decorations, Home aquarium/lantern decor, Fishing achievements, and Scrapbook memories.
- `dream.islandExplored` / `dream.starCollected` → unlocks rare Dream furniture, Astral Wardrobe items, Dream achievements, and Scrapbook memories.
- `home.furnitureUnlocked` / `achievement.unlocked` / `outfit.unlocked` → auto-records illustrated Scrapbook memories.
- Any rare discovery → triggers Mochi's happy cheer reaction + speech bubble + sparkle SFX.
