import type { PlanItem } from './plan';

/** Lo registrado un día. `items` es la lista que tenía ese día, para que no cambie con el horario. */
export type DayRecord = { items?: PlanItem[]; done: string[]; missed?: boolean };
export type History = Record<string, DayRecord>;

export type DayStatus = 'full' | 'partial' | 'missed' | 'empty';
export type DayAction = 'all' | 'missed' | 'clear';

/** Un día pasado conserva su lista; hoy y los siguientes siguen el plan actual. */
export const dayItems = (record: DayRecord | undefined, date: string, today: string, plan: PlanItem[]) =>
  date < today && record?.items ? record.items : plan;

/** Si ese día hay un peso apuntado, «Pesarte» cuenta como hecho. */
export function withWeighIn(record: DayRecord | undefined, weighed: boolean): DayRecord | undefined {
  if (!weighed || record?.done.includes('weight')) return record;
  return { ...record, done: [...(record?.done ?? []), 'weight'] };
}

export const countDone = (record: DayRecord | undefined, items: PlanItem[]) =>
  items.filter((item) => record?.done.includes(item.id)).length;

export function dayStatus(record: DayRecord | undefined, items: PlanItem[]): DayStatus {
  if (!record) return 'empty';
  const completed = countDone(record, items);
  if (completed === 0) return record.missed ? 'missed' : 'empty';
  return completed === items.length ? 'full' : 'partial';
}

export type Level = 'zero' | 'low' | 'medium' | 'good' | 'high' | 'full';
export const levels: Level[] = ['zero', 'low', 'medium', 'good', 'high', 'full'];

/** Redondea hacia abajo, para que 100 % signifique todo hecho. */
export const dayPercent = (record: DayRecord | undefined, items: PlanItem[]) =>
  items.length ? Math.floor((countDone(record, items) * 100) / items.length) : 0;

/** Tramo de color de un porcentaje: 0 · 1-24 · 25-49 · 50-74 · 75-99 · 100. */
export function levelOf(percent: number): Level {
  if (percent >= 100) return 'full';
  if (percent <= 0) return 'zero';
  return (['low', 'medium', 'good', 'high'] as const)[Math.floor(percent / 25)];
}

/** Quita una actividad de un día, tanto de lo marcado como de su lista. */
export function dropFromDay(history: History, date: string, itemId: string): History {
  const record = history[date];
  if (!record) return history;
  const done = record.done.filter((id) => id !== itemId);
  const items = record.items?.filter((item) => item.id !== itemId);
  // Sin nada marcado ni «no he cumplido», el día vuelve a estar sin registrar.
  return withRecord(history, date, done.length || record.missed ? { ...record, items, done } : null);
}

function withRecord(history: History, date: string, record: DayRecord | null): History {
  const next = { ...history };
  if (record) next[date] = record;
  else delete next[date];
  return next;
}

export function toggleItem(history: History, date: string, items: PlanItem[], itemId: string): History {
  const done = history[date]?.done ?? [];
  const next = done.includes(itemId) ? done.filter((id) => id !== itemId) : [...done, itemId];
  // Si se desmarca todo, el día vuelve a estar sin registrar.
  return withRecord(history, date, next.length ? { items, done: next } : null);
}

export function setDay(history: History, date: string, items: PlanItem[], action: DayAction): History {
  if (action === 'clear') return withRecord(history, date, null);
  const done = action === 'all' ? items.map((item) => item.id) : [];
  return withRecord(history, date, { items, done, missed: action === 'missed' });
}

/** Convierte el registro anterior, que solo guardaba lo marcado. */
export const fromDoneLog = (log: Record<string, string[]>): History =>
  Object.fromEntries(
    Object.entries(log)
      .filter(([, done]) => done.length > 0)
      .map(([date, done]) => [date, { done }]),
  );

/** Semanas de un mes empezando en lunes; `null` son los huecos. */
export function monthGrid(year: number, month: number): (number | null)[][] {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((offset + length) / 7) * 7 }, (_, i) => {
    const day = i - offset + 1;
    return day >= 1 && day <= length ? day : null;
  });
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}
