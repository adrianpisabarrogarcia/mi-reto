import Storage from 'expo-sqlite/kv-store';

import { fromDoneLog, type History } from './history';
import type { Task } from './tasks';
import type { Menu } from './menu';
import type { WeightGoal, Weights } from './weight';
import { addSnacks, defaultProfile, toWeekSchedule, type Profile } from './profile';
import type { SportProgress } from './progress';
import type { ThemeMode } from './theme-mode';
import { SYNC_KEYS, type Snapshot } from './sync';

const PROFILE_KEY = 'profile.v1';
const DRAFT_KEY = 'onboarding.draft.v1';
const SNACKS_KEY = 'migration.snacks';

export type OnboardingDraft = { profile: Profile; step: number };

const listeners = new Set<() => void>();

/** Avisa cuando cambia algo que va en la copia de seguridad. */
export function onDataChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const notify = (key: string) => SYNC_KEYS.includes(key) && listeners.forEach((listener) => listener());

function write(key: string, value: string) {
  Storage.setItemSync(key, value);
  notify(key);
}

function remove(key: string) {
  Storage.removeItemSync(key);
  notify(key);
}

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
  // Los perfiles anteriores no tienen todos los campos de deporte.
  sport: { ...defaultProfile.sport, ...saved.sport },
  work: toWeekSchedule(saved.work ?? defaultProfile.work),
  partner: toWeekSchedule(saved.partner ?? defaultProfile.partner),
});

export function loadProfile(): Profile | null {
  const saved = read<Profile>(PROFILE_KEY);
  if (!saved) return null;
  const profile = upgrade(saved);
  // Se aplica una sola vez: si después se desactivan en Ajustes, se respeta.
  if (read<boolean>(SNACKS_KEY)) return profile;
  const updated = addSnacks(profile);
  storeProfile(updated);
  write(SNACKS_KEY, 'true');
  return updated;
}

export const storeProfile = (profile: Profile) =>
  write(PROFILE_KEY, JSON.stringify(profile));

export function loadDraft(): OnboardingDraft {
  const saved = read<OnboardingDraft>(DRAFT_KEY);
  return saved
    ? { profile: upgrade(saved.profile), step: saved.step }
    : { profile: defaultProfile, step: 0 };
}

export const storeDraft = (draft: OnboardingDraft) =>
  write(DRAFT_KEY, JSON.stringify(draft));

const PROGRESS_KEY = 'sportProgress.v1';
const LOG_KEY = 'log.v1';
const HISTORY_KEY = 'history.v2';

export const loadHistory = () =>
  read<History>(HISTORY_KEY) ?? fromDoneLog(read<Record<string, string[]>>(LOG_KEY) ?? {});
export const storeHistory = (value: History) =>
  write(HISTORY_KEY, JSON.stringify(value));

export const loadProgress = () => read<SportProgress>(PROGRESS_KEY);
export const storeProgress = (value: SportProgress) =>
  write(PROGRESS_KEY, JSON.stringify(value));

const MENU_KEY = 'menu.v1';

export const loadMenu = () => read<Menu>(MENU_KEY) ?? {};
export const storeMenu = (value: Menu) => write(MENU_KEY, JSON.stringify(value));

const WEIGHTS_KEY = 'weights.v1';

export const loadWeights = () => read<Weights>(WEIGHTS_KEY) ?? {};
export const storeWeights = (value: Weights) =>
  write(WEIGHTS_KEY, JSON.stringify(value));

const GOAL_KEY = 'weightGoal.v1';

export const loadGoal = () => read<WeightGoal>(GOAL_KEY);
export function storeGoal(value: WeightGoal | null) {
  if (value) write(GOAL_KEY, JSON.stringify(value));
  else remove(GOAL_KEY);
}

const CRITERIA_KEY = 'menuCriteria.v1';

export const loadCriteria = () => read<string>(CRITERIA_KEY) ?? '';
export const storeCriteria = (value: string) =>
  write(CRITERIA_KEY, JSON.stringify(value));

// Es una preferencia de cada móvil: no va en la copia de Drive.
const THEME_KEY = 'themeMode';

export const loadThemeMode = () => read<ThemeMode>(THEME_KEY) ?? 'auto';
export const storeThemeMode = (value: ThemeMode) => write(THEME_KEY, JSON.stringify(value));

const TASKS_KEY = 'tasks.v1';

export const loadTasks = () => read<Task[]>(TASKS_KEY) ?? [];
export const storeTasks = (value: Task[]) => write(TASKS_KEY, JSON.stringify(value));

export function clearDraft() {
  remove(DRAFT_KEY);
  write(SNACKS_KEY, 'true');
}

const SYNC_STATE_KEY = 'drive.state';

/** Cuenta conectada y última copia en la que el móvil y Drive coincidieron. No se sube. */
export type SyncState = { account: string; base: string | null; syncedAt: string | null };

export const loadSyncState = () => read<SyncState>(SYNC_STATE_KEY);
export function storeSyncState(value: SyncState | null) {
  if (value) write(SYNC_STATE_KEY, JSON.stringify(value));
  else remove(SYNC_STATE_KEY);
}

export function collectSnapshot(): Snapshot {
  const data: Snapshot = {};
  for (const key of SYNC_KEYS) {
    const value = Storage.getItemSync(key);
    if (value !== null) data[key] = value;
  }
  return data;
}

/** Sustituye los datos por una copia, guardando antes los actuales en el móvil. No avisa de cambios. */
export function applySnapshot(data: Snapshot) {
  Storage.setItemSync('backup.beforeRestore', JSON.stringify(collectSnapshot()));
  for (const key of SYNC_KEYS) {
    if (key in data) Storage.setItemSync(key, data[key]);
    else Storage.removeItemSync(key);
  }
  Storage.removeItemSync(DRAFT_KEY);
}
