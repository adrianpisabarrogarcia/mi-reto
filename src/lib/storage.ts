import Storage from 'expo-sqlite/kv-store';

import { fromDoneLog, type History } from './history';
import type { Menu } from './menu';
import { defaultProfile, toWeekSchedule, type Profile } from './profile';
import type { SportProgress } from './progress';

const PROFILE_KEY = 'profile.v1';
const DRAFT_KEY = 'onboarding.draft.v1';

export type OnboardingDraft = { profile: Profile; step: number };

function read<T>(key: string): T | null {
  try {
    const raw = Storage.getItemSync(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch (error) {
    console.warn(`No se pudo leer ${key}`, error);
    return null;
  }
}

const upgrade = (saved: Profile): Profile => ({
  ...defaultProfile,
  ...saved,
  work: toWeekSchedule(saved.work ?? defaultProfile.work),
  partner: toWeekSchedule(saved.partner ?? defaultProfile.partner),
});

export function loadProfile(): Profile | null {
  const saved = read<Profile>(PROFILE_KEY);
  return saved && upgrade(saved);
}

export const storeProfile = (profile: Profile) =>
  Storage.setItemSync(PROFILE_KEY, JSON.stringify(profile));

export function loadDraft(): OnboardingDraft {
  const saved = read<OnboardingDraft>(DRAFT_KEY);
  return saved
    ? { profile: upgrade(saved.profile), step: saved.step }
    : { profile: defaultProfile, step: 0 };
}

export const storeDraft = (draft: OnboardingDraft) =>
  Storage.setItemSync(DRAFT_KEY, JSON.stringify(draft));

const PROGRESS_KEY = 'sportProgress.v1';
const LOG_KEY = 'log.v1';
const HISTORY_KEY = 'history.v2';

export const loadHistory = () =>
  read<History>(HISTORY_KEY) ?? fromDoneLog(read<Record<string, string[]>>(LOG_KEY) ?? {});
export const storeHistory = (value: History) =>
  Storage.setItemSync(HISTORY_KEY, JSON.stringify(value));

export const loadProgress = () => read<SportProgress>(PROGRESS_KEY);
export const storeProgress = (value: SportProgress) =>
  Storage.setItemSync(PROGRESS_KEY, JSON.stringify(value));

const MENU_KEY = 'menu.v1';

export const loadMenu = () => read<Menu>(MENU_KEY) ?? {};
export const storeMenu = (value: Menu) => Storage.setItemSync(MENU_KEY, JSON.stringify(value));

export const clearDraft = () => Storage.removeItemSync(DRAFT_KEY);
