import { useCallback, useState } from 'react';
import { createMigratingRepo, isRecord } from './storage';

export interface OnboardingState {
  welcomeDone: boolean;
  seenHints: Record<string, boolean>;
}

const emptyOnboarding = (): OnboardingState => ({
  welcomeDone: false,
  seenHints: {},
});

function validateOnboarding(raw: unknown): OnboardingState {
  if (!isRecord(raw)) return emptyOnboarding();
  const seenHints: Record<string, boolean> = {};
  if (isRecord(raw.seenHints)) {
    for (const [k, v] of Object.entries(raw.seenHints)) {
      if (typeof v === 'boolean') seenHints[k] = v;
    }
  }
  return {
    welcomeDone: Boolean(raw.welcomeDone),
    seenHints,
  };
}

export const onboardingRepository = createMigratingRepo<OnboardingState>({
  key: 'mochis-little-world:onboarding:v1',
  defaultValue: emptyOnboarding,
  validate: validateOnboarding,
});

export const FEATURE_HINTS: Record<string, string> = {
  arcade: 'Pick any of the 6 mini-games to earn Arcade stars, Friendship XP, and secret milestones!',
  garden: 'Tap empty plots to plant, water or fertilise to speed growth, and claim your Daily Gift!',
  wardrobe: 'Mix hats, glasses, wings, shoes & effects in the live preview, then click Apply Outfit!',
  friends: 'Tap companions on the island or invite resting pals to visit and level up friendship!',
  home: 'Drag furniture anywhere (or use Arrow keys + R to flip + Delete to remove)!',
  fishing: 'Cast your line, wait for the bite alert, then stop the marker in the glowing sweet spot!',
  dream: 'Collect Dream Stars to unlock Sky Islands and rare furniture for Mochi’s Tiny Home!',
  adventures: 'Pick 1–3 friends for Hide & Seek, Butterfly Catch, Star Gather, or Group Picnic!',
  scrapbook: 'Memories save automatically! Tap any card to add stickers, notes, or favourite hearts.',
};

export function useOnboarding() {
  const [state, setState] = useState<OnboardingState>(() => onboardingRepository.load());

  const save = useCallback((next: OnboardingState) => {
    setState(next);
    onboardingRepository.save(next);
  }, []);

  const dismissWelcome = useCallback(() => {
    save({ ...state, welcomeDone: true });
  }, [state, save]);

  const replayWelcome = useCallback(() => {
    save({ ...state, welcomeDone: false });
  }, [state, save]);

  const dismissHint = useCallback((key: string) => {
    save({ ...state, seenHints: { ...state.seenHints, [key]: true } });
  }, [state, save]);

  return {
    welcomeDone: state.welcomeDone,
    seenHints: state.seenHints,
    dismissWelcome,
    replayWelcome,
    dismissHint,
  };
}
