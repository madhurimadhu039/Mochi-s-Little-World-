import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Mochi } from './components/Mochi';
import { Island } from './components/Island';
import { GardenBed } from './components/GardenBed';
import { GardenPanel } from './components/GardenPanel';
import { WardrobePanel } from './components/WardrobePanel';
import { FriendsOnIsland } from './components/FriendsOnIsland';
import { FriendsPanel } from './components/FriendsPanel';
import { Fireflies, Sky } from './components/Sky';
import { GlowLayer } from './components/GlowLayer';
import { WeatherCanvas } from './components/WeatherCanvas';
import { ActionDock, Rail, TopBar, WorldRail } from './components/Controls';
import { AchievementsPanel, Floaters, Toast } from './components/Panels';
import type { NoticeToast } from './components/Panels';
import { LazyPanelShell, lazyWithRetry } from './shared/PanelShell';
import { WorldMenu } from './shared/WorldMenu';
import { useMochi } from './hooks/useMochi';
import { useProgress } from './hooks/useProgress';
import { useGarden } from './hooks/useGarden';
import { useWardrobe } from './hooks/useWardrobe';
import { useFriends } from './hooks/useFriends';
import { useFloaters } from './hooks/useFloaters';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { useHome } from './features/home/useHome';
import { useFishing } from './features/fishing/useFishing';
import { useDream } from './features/dream/useDream';
import { useAdventures } from './features/adventures/useAdventures';
import { useScrapbook } from './features/scrapbook/useScrapbook';
import { useArcade } from './features/arcade/useArcade';
import { ARCADE_GAME_IDS } from './features/arcade/logic';
import { FURNITURE } from './features/home/data';
import { FEATURE_HINTS, useOnboarding } from './shared/onboarding';
import { WelcomeTutorial } from './shared/WelcomeTutorial';
import { FeatureHintBanner } from './shared/PanelKit';
import { worldEvents } from './services/worldEvents';
import { gardenV2Repository } from './features/garden/storage';
import { wardrobeV2Repository } from './features/wardrobe/storage';
import { friendsV2Repository } from './features/friends/storage';
import { FISH_CATALOG } from './features/fishing/data';
import { DREAM_ISLANDS } from './features/dream/data';
import { sound } from './audio/engine';
import type { Sfx } from './audio/engine';
import { IDLE_MOVES, MESSAGES, SECRET_INFO, TIME_MESSAGES, WEATHER_MESSAGES, pick } from './data/messages';
import { ACHIEVEMENTS } from './data/achievements';
import { COMMON_PLANTS, PLANTS, RARE_PLANTS } from './data/garden';
import { FRIENDS, FRIEND_IDS } from './data/friends';
import { analytics, progressRepository } from './services';
import type { Achievement, ActivePanel, FriendId, InteractionKind, Outfit, SecretId, TimeOfDay, Weather } from './types';

// Lazy-loaded feature panels (code-split with retry for smooth mobile & deploy reliability)
const HomePanel = lazyWithRetry(() => import('./features/home/HomePanel'));
const FishingPanel = lazyWithRetry(() => import('./features/fishing/FishingPanel'));
const DreamPanel = lazyWithRetry(() => import('./features/dream/DreamPanel'));
const AdventuresPanel = lazyWithRetry(() => import('./features/adventures/AdventuresPanel'));
const ScrapbookPanel = lazyWithRetry(() => import('./features/scrapbook/ScrapbookPanel'));
const ArcadePanel = lazyWithRetry(() => import('./features/arcade/ArcadePanel'));

const SFX_FOR: Record<InteractionKind, Sfx> = {
  poke: 'poke', tickle: 'tickle', angry: 'angry', sleep: 'snore', wake: 'yawn', hatOn: 'sparkle',
  hatOff: 'pop', hatClick: 'hat', dance: 'dance', jump: 'jump', random: 'boing',
};
const SECRET_SFX: Record<SecretId, Sfx> = {
  cloudhouse: 'pop', windmill: 'whoosh', balloon: 'pop', mushroom: 'boing', duck: 'quack',
  star: 'sparkle', celestial: 'yawn', door: 'sparkle', butterfly: 'sparkle', goldflower: 'sparkle',
};
const FRIEND_SFX: Record<FriendId, Sfx> = {
  pip: 'chirp', bramble: 'sprite', nori: 'squeak', luma: 'sparkle',
  pebble: 'sprite', yuzu: 'chirp', clover: 'pop', miso: 'squeak',
};

export default function App() {
  const [time, setTime] = useState<TimeOfDay>('day');
  const [weather, setWeather] = useState<Weather>('sunny');
  const [sfx, setSfx] = useState(true);
  const [music, setMusic] = useState(false);
  const [calmChoice, setCalmChoice] = useState<boolean | null>(null);
  const prefersReduced = usePrefersReducedMotion();
  const calm = calmChoice ?? prefersReduced;
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [toast, setToast] = useState<Achievement | null>(null);
  const [notice, setNotice] = useState<NoticeToast | null>(null);
  const [bubble, setBubble] = useState<{ id: number; text: string } | null>(null);
  const [active, setActive] = useState<SecretId | null>(null);
  const [shootKey, setShootKey] = useState(0);
  const [sunPulseKey, setSunPulseKey] = useState(0);
  const { items: floaters, spawn } = useFloaters();

  const timers = useRef<{ bubble?: number; toast?: number; notice?: number; secret?: number; idle?: number }>({});
  const bubbleId = useRef(0);
  const noticeId = useRef(0);
  const autoSleep = useRef(false);

  const say = useCallback((text: string) => {
    if (!text) return;
    window.clearTimeout(timers.current.bubble);
    setBubble({ id: ++bubbleId.current, text });
    timers.current.bubble = window.setTimeout(() => setBubble(null), 3600);
  }, []);

  const showNotice = useCallback((icon: string, label: string, text: string) => {
    window.clearTimeout(timers.current.notice);
    setNotice({ id: `n-${++noticeId.current}`, icon, label, text });
    timers.current.notice = window.setTimeout(() => setNotice(null), 3600);
  }, []);

  const onUnlock = useCallback((a: Achievement) => {
    window.clearTimeout(timers.current.toast);
    setToast(a);
    sound.play('achievement');
    timers.current.toast = window.setTimeout(() => setToast(null), 3800);
    analytics.track('achievement', { id: a.id });
  }, []);

  const { progress, record, recordSecret, recordTime, recordWeather, reset } = useProgress(progressRepository, onUnlock);

  const friendCallbacks = useMemo(
    () => ({
      onInteract: (id: FriendId) => sound.play(FRIEND_SFX[id]),
      onLevelUp: (id: FriendId, level: number, title: string) => {
        sound.play('levelup');
        showNotice(FRIENDS[id].emoji, `${FRIENDS[id].name} Lv.${level}`, title);
      },
      onPlayMochi: (id: FriendId) => {
        sound.play(FRIEND_SFX[id]);
        say(`Yay! Playing with ${FRIENDS[id].name}!`);
      },
      onVisit: (id: FriendId) => {
        sound.play(FRIEND_SFX[id]);
        showNotice(FRIENDS[id].emoji, 'Visitor', `${FRIENDS[id].name} stopped by!`);
      },
    }),
    [showNotice, say],
  );
  const friendsApi = useFriends(friendsV2Repository, time, weather, friendCallbacks);
  const cheerFriendsRef = useRef(friendsApi.cheerAll);
  cheerFriendsRef.current = friendsApi.cheerAll;

  const onEvent = useCallback(
    (kind: InteractionKind) => {
      sound.play(SFX_FOR[kind]);
      say(pick(MESSAGES[kind]));
      record(kind);
      if (kind === 'dance' || kind === 'jump') cheerFriendsRef.current();
      analytics.track('interaction', { kind });
    },
    [say, record],
  );
  const mochi = useMochi(onEvent);
  const mochiCheerRef = useRef(mochi.cheer);
  mochiCheerRef.current = mochi.cheer;

  const gardenCallbacks = useMemo(
    () => ({
      onPlant: (plantId: keyof typeof PLANTS, isRare: boolean) => {
        sound.play(isRare ? 'rare' : 'plant');
        say(isRare ? `Ooh! A magical ${PLANTS[plantId].name} sprout!` : `Planted a tiny ${PLANTS[plantId].name}!`);
      },
      onWater: () => sound.play('water'),
      onFertilise: () => sound.play('fertilise'),
      onMature: (plantId: keyof typeof PLANTS, isRare: boolean) => {
        sound.play(isRare ? 'rare' : 'sparkle');
        showNotice(PLANTS[plantId].emoji, isRare ? 'Rare Bloom!' : 'Garden Ready', PLANTS[plantId].name);
      },
      onHarvest: (plantId: keyof typeof PLANTS, isRare: boolean) => {
        sound.play(isRare ? 'rare' : 'harvest');
        mochiCheerRef.current();
        say(isRare ? `WHOA! A rare ${PLANTS[plantId].name}!` : `Collected a lovely ${PLANTS[plantId].name}!`);
        if (isRare) showNotice('✨', 'Rare Discovery', PLANTS[plantId].name);
      },
      onDaily: (reward: string, emoji: string) => {
        sound.play('surprise');
        mochiCheerRef.current();
        showNotice(emoji, 'Daily Garden Gift', reward);
      },
    }),
    [say, showNotice],
  );
  const gardenApi = useGarden(gardenV2Repository, weather, time, gardenCallbacks);

  // New expansion feature hooks
  const fishingApi = useFishing();
  const dreamApi = useDream();
  const adventuresApi = useAdventures();
  const arcadeApi = useArcade();
  const onboarding = useOnboarding();
  const homeApi = useHome(
    useMemo(
      () => ({
        gardenHarvested: gardenApi.garden.totalHarvested,
        gardenDiscovered: gardenApi.garden.discovered.length,
        fishingCaught: fishingApi.fishing.totalCaught,
        dreamIslands: dreamApi.dream.exploredIslands.length,
        dreamStars: dreamApi.dream.stars,
        totalFriendshipLevel: friendsApi.totalFriendshipLevel,
      }),
      [
        gardenApi.garden.totalHarvested,
        gardenApi.garden.discovered.length,
        fishingApi.fishing.totalCaught,
        dreamApi.dream.exploredIslands.length,
        dreamApi.dream.stars,
        friendsApi.totalFriendshipLevel,
      ],
    ),
  );
  const scrapbookApi = useScrapbook(
    useMemo(
      () => ({
        achievementsCount: progress.unlocked.length,
        plantsDiscovered: gardenApi.garden.discovered.length,
        friendsMet: friendsApi.friendsMet,
        rarePlants: gardenApi.garden.rareFound.length,
      }),
      [progress.unlocked.length, gardenApi.garden.discovered.length, friendsApi.friendsMet, gardenApi.garden.rareFound.length],
    ),
  );

  const unlockCtx = useMemo(
    () => ({
      progress,
      garden: gardenApi.garden,
      totalFriendshipLevel: friendsApi.totalFriendshipLevel,
      fishingCount: fishingApi.fishing.totalCaught,
      dreamStars: dreamApi.dream.stars,
      dreamIslands: dreamApi.dream.exploredIslands.length,
      adventureCount: adventuresApi.adventures.completedCount,
      friendsMet: friendsApi.friendsMet,
    }),
    [
      progress,
      gardenApi.garden,
      friendsApi.totalFriendshipLevel,
      fishingApi.fishing.totalCaught,
      dreamApi.dream.stars,
      dreamApi.dream.exploredIslands.length,
      adventuresApi.adventures.completedCount,
      friendsApi.friendsMet,
    ],
  );
  const wardrobeApi = useWardrobe(
    wardrobeV2Repository,
    unlockCtx,
    useCallback((name: string, icon: string) => {
      sound.play('sparkle');
      showNotice(icon, 'Wardrobe Unlock', name);
    }, [showNotice]),
  );

  // Announce secret Arcade milestones with a toast & cheerful Mochi reaction
  useEffect(() => {
    return worldEvents.on('arcade.milestone', (m) => {
      sound.play('achievement');
      mochiCheerRef.current();
      showNotice(m.icon, 'Arcade Milestone', m.title);
    });
  }, [showNotice]);

  // Derived expansion milestones displayed alongside classic 11 achievements
  const extraUnlocked = useMemo(() => {
    const out: string[] = [];
    if (gardenApi.garden.rareFound.length >= 1) out.push('rare-bloom');
    if (fishingApi.fishing.totalCaught >= 3) out.push('angler');
    if (dreamApi.dream.stars >= 5) out.push('dreamer');
    if (adventuresApi.adventures.completedCount >= 2) out.push('adventurer');
    if (friendsApi.friendsMet >= 5) out.push('squad');
    if (arcadeApi.arcade.totalPlays >= 1) out.push('arcade-first');
    if (arcadeApi.arcade.unlockedMilestones.includes('arcade-ace')) out.push('arcade-ace');
    return out;
  }, [
    gardenApi.garden.rareFound.length,
    fishingApi.fishing.totalCaught,
    dreamApi.dream.stars,
    adventuresApi.adventures.completedCount,
    friendsApi.friendsMet,
    arcadeApi.arcade.totalPlays,
    arcadeApi.arcade.unlockedMilestones,
  ]);

  // Sound and music follow the toggles, time and weather.
  useEffect(() => sound.setSfx(sfx), [sfx]);
  useEffect(() => sound.setMusic(music), [music]);
  useEffect(() => sound.setWeather(weather), [weather]);
  useEffect(() => sound.setTime(time), [time]);
  useEffect(() => {
    const first = () => sound.ensure();
    window.addEventListener('pointerdown', first, { once: true });
    window.addEventListener('keydown', first, { once: true });
    return () => {
      window.removeEventListener('pointerdown', first);
      window.removeEventListener('keydown', first);
    };
  }, []);

  const prevAction = useRef(mochi.action);
  useEffect(() => {
    if (prevAction.current === 'puff' && mochi.action === 'none' && !mochi.asleep) say('...okay. I am fine. Fluffy again.');
    prevAction.current = mochi.action;
  }, [mochi.action, mochi.asleep, say]);

  const randomRef = useRef(mochi.randomMove);
  randomRef.current = mochi.randomMove;
  useEffect(() => {
    const schedule = () => {
      timers.current.idle = window.setTimeout(() => {
        if (typeof document === 'undefined' || !document.hidden) {
          const kind = randomRef.current();
          if (kind) {
            const line = IDLE_MOVES.filter((m) => m.kind === kind);
            if (line.length) say(pick(line).text);
            if (kind === 'hiccup') sound.play('boing');
          }
        }
        schedule();
      }, 14000 + Math.random() * 12000);
    };
    schedule();
    return () => window.clearTimeout(timers.current.idle);
  }, [say]);

  useEffect(() => () => Object.values(timers.current).forEach((t) => window.clearTimeout(t)), []);

  const changeTime = (t: TimeOfDay) => {
    if (t === time) return;
    setTime(t);
    sound.play('switch');
    say(TIME_MESSAGES[t]);
    recordTime(t);
    if (t === 'night') {
      if (!mochi.asleep) {
        autoSleep.current = true;
        mochi.sleep(true);
      }
    } else if (autoSleep.current) {
      autoSleep.current = false;
      mochi.wake(true);
    }
  };

  const changeWeather = (w: Weather) => {
    const msg = w === 'sunny' && time === 'night'
      ? 'Clear starry skies! Tap Day for full sunshine.'
      : WEATHER_MESSAGES[w];
    sound.play('switch');
    say(msg);
    if (w === 'sunny') {
      if (time !== 'night') setSunPulseKey((k) => k + 1);
      if (!mochi.asleep) mochi.cheer();
    }
    if (w === weather) return;
    setWeather(w);
    recordWeather(w);
  };

  const onSecret = useCallback(
    (id: SecretId, e: React.SyntheticEvent) => {
      const info = SECRET_INFO[id];
      const el = e.currentTarget as Element;
      let x: number;
      let y: number;
      if ('clientX' in e && (e as React.MouseEvent).clientX > 0) {
        x = (e as React.MouseEvent).clientX;
        y = (e as React.MouseEvent).clientY;
      } else {
        const r = el.getBoundingClientRect();
        x = r.left + r.width / 2;
        y = r.top + r.height / 2;
      }
      window.clearTimeout(timers.current.secret);
      setActive(id);
      timers.current.secret = window.setTimeout(() => setActive(null), 1500);
      sound.play(SECRET_SFX[id]);
      spawn(x, y - 10, `${info.emoji} ${info.text}`, true);
      if (id === 'balloon') ['🎉', '🎊', '✨', '💖', '⭐', '🎈'].forEach((c, i) => spawn(x + (i - 2.5) * 26, y + (i % 2) * 18, c));
      if (id === 'star') setShootKey((k) => k + 1);
      if (id === 'goldflower') ['✨', '🌼', '✨'].forEach((c, i) => spawn(x + (i - 1) * 28, y - 24, c));
      mochi.cheer();
      recordSecret(id);
    },
    [spawn, mochi, recordSecret],
  );

  const toggleMusic = () => {
    sound.ensure();
    setMusic((m) => !m);
  };

  const handleHarvestFromIsland = useCallback(
    (index: number, e: React.MouseEvent | React.KeyboardEvent) => {
      const id = gardenApi.harvest(index);
      if (!id) return;
      const def = PLANTS[id];
      const r = (e.currentTarget as Element).getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top;
      spawn(x, y, `${def.emoji} +1 ${def.name}!`, true);
      if (def.rare) ['✨', '🌈', '⭐'].forEach((c, i) => spawn(x + (i - 1) * 26, y - 14, c));
    },
    [gardenApi, spawn],
  );

  const handleApplyOutfit = useCallback(
    (next: Outfit) => {
      wardrobeApi.applyOutfit(next);
      sound.play('sparkle');
      mochi.cheer();
      say('Ooh, I look SO fluffy-chic!');
    },
    [wardrobeApi, mochi, say],
  );

  const handleResetOutfit = useCallback(() => {
    wardrobeApi.resetOutfit();
    sound.play('pop');
    say('Back to classic cloud fluff!');
  }, [wardrobeApi, say]);

  const handlePlayWithMochi = useCallback(
    (id: FriendId) => {
      friendsApi.playWithMochi(id);
      mochi.cheer();
    },
    [friendsApi, mochi],
  );

  const handleToggleHat = () => {
    if (wardrobeApi.outfit.hat !== 'none') {
      wardrobeApi.setSlot('hat', 'none');
      sound.play('pop');
      say(pick(MESSAGES.hatOff));
      return;
    }
    mochi.toggleHat();
  };

  const hatActive = mochi.hat || wardrobeApi.outfit.hat !== 'none';
  const shiver = weather === 'snow' && !mochi.asleep && mochi.action === 'none';

  return (
    <div className={`app${calm ? ' calm' : ''}`} data-time={time} data-weather={weather} data-testid="app">
      <Sky time={time} weather={weather} active={active} shootKey={shootKey} sunPulseKey={sunPulseKey} onSecret={onSecret} />

      <main className="stage-wrap">
        <div className="stage">
          <Island
            weather={weather}
            active={active}
            onSecret={onSecret}
            onOpenLocation={(loc) => setActivePanel(loc)}
          />
          <GardenBed
            plots={gardenApi.garden.plots}
            decorations={gardenApi.garden.decorations}
            time={time}
            weather={weather}
            wateringPlot={gardenApi.wateringPlot}
            bloomingPlot={gardenApi.bloomingPlot}
            onOpenGarden={() => setActivePanel('garden')}
            onHarvestPlot={handleHarvestFromIsland}
          />
          <FriendsOnIsland
            visiting={friendsApi.visiting}
            moods={friendsApi.moods}
            bubbles={friendsApi.bubbles}
            time={time}
            onInteract={(id) => {
              friendsApi.interact(id);
              mochi.cheer();
            }}
          />
          <div className="mochi-shadow ambient" aria-hidden="true" />
          <div className="mochi-slot">
            <Mochi
              mood={mochi.mood}
              action={mochi.action}
              hat={mochi.hat}
              shiver={shiver}
              outfit={wardrobeApi.outfit}
              onBody={mochi.jump}
              onNose={mochi.poke}
              onCheek={mochi.angry}
              onHat={mochi.hatClick}
              onTickle={mochi.tickle}
            />
            <div className="bubble-zone" role="status" aria-live="polite">
              {bubble && <div key={bubble.id} className="bubble" data-testid="bubble">{bubble.text}</div>}
            </div>
            {mochi.asleep && (
              <div className="zzz" aria-hidden="true" data-testid="zzz">
                <span>Z</span><span>z</span><span>Z</span>
              </div>
            )}
          </div>
        </div>
      </main>

      <div className="tint" aria-hidden="true" />
      <div className="stage-wrap glow-wrap"><GlowLayer /></div>
      <Fireflies />
      <WeatherCanvas weather={weather} calm={calm} />

      <header className="title">
        <h1>Mochi&rsquo;s Little World</h1>
        <p>Poke the nose. Squish the cheeks. Drag across his tummy.</p>
      </header>
      <TopBar
        total={progress.total}
        sfx={sfx}
        music={music}
        calm={calm}
        onSfx={() => setSfx((s) => !s)}
        onMusic={toggleMusic}
        onCalm={() => setCalmChoice(!calm)}
        onTrophies={() => setActivePanel('achievements')}
        unlocked={progress.unlocked.length}
        totalAch={ACHIEVEMENTS.length}
      />
      <Rail time={time} weather={weather} onTime={changeTime} onWeather={changeWeather} />
      <WorldRail
        readyCount={gardenApi.readyCount}
        visitingCount={friendsApi.visiting.length}
        activePanel={
          activePanel === 'garden' || activePanel === 'wardrobe' || activePanel === 'friends' || activePanel === 'menu'
            ? activePanel
            : null
        }
        onGarden={() => setActivePanel((p) => (p === 'garden' ? null : 'garden'))}
        onWardrobe={() => setActivePanel((p) => (p === 'wardrobe' ? null : 'wardrobe'))}
        onFriends={() => setActivePanel((p) => (p === 'friends' ? null : 'friends'))}
        onMenu={() => setActivePanel((p) => (p === 'menu' ? null : 'menu'))}
      />
      <ActionDock
        asleep={mochi.asleep}
        hat={hatActive}
        onPoke={mochi.poke}
        onTickle={mochi.tickle}
        onSleep={mochi.toggleSleep}
        onDance={mochi.dance}
        onHat={handleToggleHat}
      />
      <Floaters items={floaters} />
      <Toast a={toast} notice={notice} />
      {!onboarding.welcomeDone && activePanel === null && (
        <WelcomeTutorial onDone={onboarding.dismissWelcome} />
      )}
      {activePanel && activePanel !== 'menu' && activePanel !== 'achievements' && FEATURE_HINTS[activePanel] && !onboarding.seenHints[activePanel] && (
        <div className="floating-hint-wrap">
          <FeatureHintBanner
            text={FEATURE_HINTS[activePanel]}
            onDismiss={() => onboarding.dismissHint(activePanel)}
          />
        </div>
      )}

      {activePanel === 'menu' && (
        <WorldMenu
          stats={{
            garden: {
              discovered: gardenApi.garden.discovered.length,
              total: COMMON_PLANTS.length + RARE_PLANTS.length,
              ready: gardenApi.readyCount,
              dailyAvailable: gardenApi.dailyAvailable,
            },
            wardrobe: {
              unlocked: wardrobeApi.totalUnlockedCount,
              total: wardrobeApi.totalSelectableCount,
            },
            friends: {
              met: friendsApi.friendsMet,
              total: FRIEND_IDS.length,
              visiting: friendsApi.visiting.length,
            },
            home: {
              unlocked: homeApi.home.unlockedIds.length,
              total: FURNITURE.length,
            },
            fishing: {
              discovered: fishingApi.fishing.discovered.length,
              total: FISH_CATALOG.length,
              dailyAvailable: fishingApi.dailyAvailable,
            },
            dream: {
              explored: dreamApi.dream.exploredIslands.length,
              total: DREAM_ISLANDS.length,
              stars: dreamApi.dream.stars,
            },
            adventures: { completed: adventuresApi.adventures.completedCount },
            arcade: {
              played: arcadeApi.gamesPlayedCount,
              totalGames: ARCADE_GAME_IDS.length,
              totalStars: arcadeApi.arcade.totalStars,
            },
            scrapbook: { memories: scrapbookApi.scrapbook.memories.length },
            achievements: { unlocked: progress.unlocked.length, total: ACHIEVEMENTS.length },
          }}
          onSelect={(p) => setActivePanel(p)}
          onReplayTutorial={() => {
            setActivePanel(null);
            onboarding.replayWelcome();
          }}
          onClose={() => setActivePanel(null)}
        />
      )}
      {activePanel === 'achievements' && (
        <AchievementsPanel
          progress={progress}
          extraUnlocked={extraUnlocked}
          onClose={() => setActivePanel(null)}
          onReset={reset}
        />
      )}
      {activePanel === 'garden' && (
        <GardenPanel
          garden={gardenApi.garden}
          weather={weather}
          time={time}
          dailyAvailable={gardenApi.dailyAvailable}
          wateringPlot={gardenApi.wateringPlot}
          fertilisingPlot={gardenApi.fertilisingPlot}
          bloomingPlot={gardenApi.bloomingPlot}
          onPlant={gardenApi.plant}
          onWater={gardenApi.water}
          onFertilise={gardenApi.fertilise}
          onHarvest={gardenApi.harvest}
          onClaimDaily={gardenApi.claimDailySurprise}
          onReset={gardenApi.resetGarden}
          onClose={() => setActivePanel(null)}
        />
      )}
      {activePanel === 'wardrobe' && (
        <WardrobePanel
          equipped={wardrobeApi.outfit}
          presets={wardrobeApi.presets}
          unlockedKeys={wardrobeApi.unlockedKeys}
          totalUnlocked={wardrobeApi.totalUnlockedCount}
          totalSelectable={wardrobeApi.totalSelectableCount}
          onApply={handleApplyOutfit}
          onReset={handleResetOutfit}
          onSavePreset={wardrobeApi.savePreset}
          onRenamePreset={wardrobeApi.renamePreset}
          onDeletePreset={wardrobeApi.deletePreset}
          onPreviewChange={() => sound.play('equip')}
          onClose={() => setActivePanel(null)}
        />
      )}
      {activePanel === 'friends' && (
        <FriendsPanel
          friends={friendsApi.friends}
          visiting={friendsApi.visiting}
          moods={friendsApi.moods}
          totalLevel={friendsApi.totalFriendshipLevel}
          onInteract={(id, mood) => {
            friendsApi.interact(id, mood);
            if (mood === 'happy') mochi.cheer();
          }}
          onPlayMochi={handlePlayWithMochi}
          onInvite={friendsApi.invite}
          onSendHome={friendsApi.sendHome}
          onClose={() => setActivePanel(null)}
        />
      )}
      {activePanel === 'home' && (
        <LazyPanelShell onClose={() => setActivePanel(null)} label="Opening Mochi's Tiny Home…">
          <HomePanel
            home={homeApi.home}
            time={time}
            onTheme={homeApi.setTheme}
            onPose={homeApi.setPose}
            onAdd={homeApi.addItem}
            onMove={homeApi.moveItem}
            onFlip={homeApi.flipItem}
            onRemove={homeApi.removeItem}
            onSaveLayout={homeApi.saveLayout}
            onLoadLayout={homeApi.loadLayout}
            onDeleteLayout={homeApi.deleteLayout}
            onReset={homeApi.resetHome}
            onClose={() => setActivePanel(null)}
          />
        </LazyPanelShell>
      )}
      {activePanel === 'fishing' && (
        <LazyPanelShell onClose={() => setActivePanel(null)} label="Heading to the Fishing Pond…">
          <FishingPanel
            fishing={fishingApi.fishing}
            time={time}
            calm={calm}
            dailyAvailable={fishingApi.dailyAvailable}
            onRecordCatch={fishingApi.recordCatch}
            onSetRod={fishingApi.setRod}
            onSetBait={fishingApi.setBait}
            onClaimDaily={fishingApi.claimDailyFishing}
            onRareCatch={(f) => {
              mochi.cheer();
              say(`Whoa! I caught a ${f.rarity} ${f.name}!`);
            }}
            onClose={() => setActivePanel(null)}
          />
        </LazyPanelShell>
      )}
      {activePanel === 'dream' && (
        <LazyPanelShell onClose={() => setActivePanel(null)} label="Stepping through the Dream Portal…">
          <DreamPanel
            dream={dreamApi.dream}
            onTravel={dreamApi.travelTo}
            onInteractObject={dreamApi.interactObject}
            onWinConstellation={dreamApi.winConstellation}
            onRareDiscovery={(name) => {
              mochi.cheer();
              say(`✨ What a dream! Found ${name}!`);
            }}
            onClose={() => setActivePanel(null)}
          />
        </LazyPanelShell>
      )}
      {activePanel === 'adventures' && (
        <LazyPanelShell onClose={() => setActivePanel(null)} label="Gathering companions…">
          <AdventuresPanel
            adventures={adventuresApi.adventures}
            onComplete={adventuresApi.recordActivity}
            onClose={() => setActivePanel(null)}
          />
        </LazyPanelShell>
      )}
      {activePanel === 'arcade' && (
        <LazyPanelShell onClose={() => setActivePanel(null)} label="Powering up Mochi's Arcade…">
          <ArcadePanel
            arcade={arcadeApi.arcade}
            calm={calm}
            onRecordResult={arcadeApi.recordResult}
            onReset={arcadeApi.resetArcade}
            onClose={() => setActivePanel(null)}
          />
        </LazyPanelShell>
      )}
      {activePanel === 'scrapbook' && (
        <LazyPanelShell onClose={() => setActivePanel(null)} label="Opening Mochi's Scrapbook…">
          <ScrapbookPanel
            scrapbook={scrapbookApi.scrapbook}
            summary={{
              plants: `${gardenApi.garden.discovered.length}/${COMMON_PLANTS.length + RARE_PLANTS.length}`,
              wardrobe: `${wardrobeApi.totalUnlockedCount}/${wardrobeApi.totalSelectableCount}`,
              friends: `${friendsApi.friendsMet}/${FRIEND_IDS.length}`,
              fish: `${fishingApi.fishing.discovered.length}/${FISH_CATALOG.length}`,
              dream: `${dreamApi.dream.exploredIslands.length}/${DREAM_ISLANDS.length}`,
              achievements: `${progress.unlocked.length}/${ACHIEVEMENTS.length}`,
            }}
            onToggleFavorite={scrapbookApi.toggleFavorite}
            onUpdateNote={scrapbookApi.updateNote}
            onUpdateSticker={scrapbookApi.updateSticker}
            onClose={() => setActivePanel(null)}
          />
        </LazyPanelShell>
      )}
    </div>
  );
}
