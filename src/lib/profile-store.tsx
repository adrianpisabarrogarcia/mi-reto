import { createContext, use, useState, type ReactNode } from 'react';

import { setDay, toggleItem, type DayAction, type History } from './history';
import type { Menu } from './menu';
import { postpone, remove, upsertTask, type Task } from './tasks';
import { startingStage, type PlanItem } from './plan';
import type { Profile } from './profile';
import { dateKey, review, type ReviewAnswer, type SportProgress } from './progress';
import { setWeight, type WeightGoal, type Weights } from './weight';
import { loadTasks, storeTasks, loadGoal, storeGoal, loadWeights, storeWeights, loadMenu, storeMenu, loadHistory, loadProfile, loadProgress, storeHistory, storeProfile, storeProgress } from './storage';

type Store = {
  profile: Profile | null;
  saveProfile: (profile: Profile) => void;
  progress: SportProgress;
  /** Etapa que se aplica: con un problema de salud no se sube de intensidad. */
  stage: number;
  answerReview: (answer: ReviewAnswer) => void;
  history: History;
  toggleDone: (date: string, items: PlanItem[], itemId: string) => void;
  markDay: (date: string, items: PlanItem[], action: DayAction) => void;
  menu: Menu;
  saveMenu: (menu: Menu) => void;
  weights: Weights;
  saveWeight: (date: string, kg: number | null) => void;
  goal: WeightGoal | null;
  saveGoal: (goal: WeightGoal | null) => void;
  tasks: Task[];
  saveTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  /** Pasa la tarea a otro día. Deja de contar en el día original. */
  postponeTask: (id: string, date: string) => void;
};

const ProfileContext = createContext<Store | null>(null);

const newProgress = (profile: Profile | null): SportProgress => ({
  stage: profile ? startingStage(profile) : 0,
  since: dateKey(new Date()),
});

function initialProgress() {
  const saved = loadProgress();
  if (saved) return saved;
  const profile = loadProfile();
  const created = newProgress(profile);
  if (profile) storeProgress(created);
  return created;
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(loadProfile);
  const [progress, setProgress] = useState(initialProgress);
  const [history, setHistory] = useState(loadHistory);

  const [menu, setMenu] = useState(loadMenu);

  const saveMenu = (next: Menu) => {
    storeMenu(next);
    setMenu(next);
  };

  const [weights, setWeights] = useState(loadWeights);

  const saveWeight = (date: string, kg: number | null) => {
    const next = setWeight(weights, date, kg);
    storeWeights(next);
    setWeights(next);
  };

  const [goal, setGoal] = useState(loadGoal);

  const saveGoal = (next: WeightGoal | null) => {
    storeGoal(next);
    setGoal(next);
  };

  const [tasks, setTasks] = useState(loadTasks);

  const updateHistory = (next: History) => {
    storeHistory(next);
    setHistory(next);
  };
  const updateTasks = (next: Task[]) => {
    storeTasks(next);
    setTasks(next);
  };
  const saveTask = (task: Task) => updateTasks(upsertTask(tasks, task));
  const postponeTask = (id: string, date: string) => {
    const moved = postpone(tasks, history, id, date);
    updateTasks(moved.tasks);
    updateHistory(moved.history);
  };
  const deleteTask = (id: string) => {
    const removed = remove(tasks, history, id);
    updateTasks(removed.tasks);
    updateHistory(removed.history);
  };

  const updateProgress = (next: SportProgress) => {
    storeProgress(next);
    setProgress(next);
  };

  const saveProfile = (next: Profile) => {
    // El plan de deporte vuelve a empezar al terminar el onboarding o si cambia el nivel.
    if (profile?.sport.level !== next.sport.level) updateProgress(newProgress(next));
    storeProfile(next);
    setProfile(next);
  };

  const toggleDone = (date: string, items: PlanItem[], itemId: string) =>
    updateHistory(toggleItem(history, date, items, itemId));
  const markDay = (date: string, items: PlanItem[], action: DayAction) =>
    updateHistory(setDay(history, date, items, action));

  const stage = profile?.sport.healthNotes.trim() ? 0 : progress.stage;
  const answerReview = (answer: ReviewAnswer) =>
    updateProgress(review(progress, answer, dateKey(new Date())));

  return (
    <ProfileContext value={{ profile, saveProfile, progress, stage, answerReview, history, toggleDone, markDay, menu, saveMenu, weights, saveWeight, goal, saveGoal, tasks, saveTask, deleteTask, postponeTask }}>
      {children}
    </ProfileContext>
  );
}

export function useProfile() {
  const store = use(ProfileContext);
  if (!store) throw new Error('useProfile necesita ProfileProvider');
  return store;
}
