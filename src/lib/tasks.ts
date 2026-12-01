import { addDays } from './menu';
import type { PlanItem } from './plan';
import type { Time } from './profile';
import { dropFromDay, type History } from './history';

/** Tarea que surge en el día a día: se programa para una fecha, con hora opcional. */
export type Task = { id: string; title: string; date: string; time?: Time };

export const TASK_PREFIX = 'task:';
export const MAX_TITLE = 80;
export const taskItemId = (id: string) => `${TASK_PREFIX}${id}`;

export const newTaskId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const cleanTitle = (title: string) => title.trim().replace(/\s+/g, ' ').slice(0, MAX_TITLE);

/** Las tareas de una fecha, primero las que tienen hora y por orden de hora. */
export const tasksOn = (tasks: Task[], date: string) =>
  tasks
    .filter((t) => t.date === date)
    .sort((a, b) => (a.time ?? Infinity) - (b.time ?? Infinity) || a.title.localeCompare(b.title, 'es'));

/** Añade las tareas de esa fecha al plan del día. Las que no tienen hora van marcadas aparte. */
export function withTasks(items: PlanItem[], tasks: Task[], date: string): PlanItem[] {
  const added = tasksOn(tasks, date).map<PlanItem>((task) => ({
    id: taskItemId(task.id),
    kind: 'task',
    name: task.title,
    start: task.time ?? 0,
    end: task.time ?? 0,
    untimed: task.time === undefined,
  }));
  return [...items, ...added].sort((a, b) => a.start - b.start || a.end - b.end);
}

/** Tareas de días anteriores que no se marcaron como hechas. */
export const overdue = (tasks: Task[], history: History, today: string) =>
  tasks
    .filter((t) => t.date < today && !history[t.date]?.done.includes(taskItemId(t.id)))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? Infinity) - (b.time ?? Infinity) || a.title.localeCompare(b.title, 'es'));

export const upsertTask = (tasks: Task[], task: Task) =>
  tasks.some((t) => t.id === task.id) ? tasks.map((t) => (t.id === task.id ? task : t)) : [...tasks, task];

/**
 * Cambia una tarea de día. Deja de contar en el día original: se quita de su registro,
 * para que un día pasado no quede con una tarea que ya no le corresponde.
 */
export function postpone(tasks: Task[], history: History, id: string, date: string) {
  const task = tasks.find((t) => t.id === id);
  if (!task || task.date === date) return { tasks, history };
  return {
    tasks: tasks.map((t) => (t.id === id ? { ...t, date } : t)),
    history: dropFromDay(history, task.date, taskItemId(id)),
  };
}

export function remove(tasks: Task[], history: History, id: string) {
  const task = tasks.find((t) => t.id === id);
  return {
    tasks: tasks.filter((t) => t.id !== id),
    history: task ? dropFromDay(history, task.date, taskItemId(id)) : history,
  };
}

export const postponeOptions = (today: string) => [
  { days: 1, date: addDays(today, 1) },
  { days: 3, date: addDays(today, 3) },
  { days: 7, date: addDays(today, 7) },
];
