import { addDays } from './menu';

/** Peso en kilos por fecha (AAAA-MM-DD). */
export type Weights = Record<string, number>;
export type WeightEntry = { date: string; kg: number };

const MIN_KG = 20;
const MAX_KG = 400;

/** Admite coma o punto y un decimal. Devuelve null si no es un peso válido. */
export function parseWeight(text: string): number | null {
  const clean = text.trim().replace(',', '.');
  if (!/^\d{2,3}(\.\d)?$/.test(clean)) return null;
  const kg = Number(clean);
  return kg >= MIN_KG && kg <= MAX_KG ? kg : null;
}

export const formatKg = (kg: number) => kg.toFixed(1).replace('.', ',');

/** Diferencia con signo, redondeada a un decimal. */
export function formatChange(kg: number) {
  const rounded = Math.round(kg * 10) / 10;
  return `${rounded > 0 ? '+' : rounded < 0 ? '−' : ''}${formatKg(Math.abs(rounded))}`;
}

export function setWeight(weights: Weights, date: string, kg: number | null): Weights {
  const next = { ...weights };
  if (kg === null) delete next[date];
  else next[date] = kg;
  return next;
}

/** Del más antiguo al más reciente. */
export const entries = (weights: Weights): WeightEntry[] =>
  Object.keys(weights)
    .sort()
    .map((date) => ({ date, kg: weights[date] }));

/** Media de los registros de los 7 días que acaban en `date`. */
export function weekAverage(weights: Weights, date: string): number | null {
  const from = addDays(date, -6);
  const values = entries(weights).filter((e) => e.date >= from && e.date <= date);
  return values.length ? values.reduce((sum, e) => sum + e.kg, 0) / values.length : null;
}

const dayNumber = (date: string) => Date.parse(`${date}T00:00:00Z`) / 86_400_000;

export type WeightGoal = { target: number; date: string; startKg: number; startDate: string };

/** Ritmos máximos por semana que la app acepta como plazo. */
export const MAX_LOSS_PER_WEEK = 1;
export const MAX_GAIN_PER_WEEK = 0.5;
/** Ritmo con el que se propone una fecha alternativa. */
const EASY_PER_WEEK = 0.5;

export const daysBetween = (from: string, to: string) => dayNumber(to) - dayNumber(from);

/** Kilos por semana (negativo = bajar) para llegar a `target` en la fecha. */
export const weeklyPace = (current: number, target: number, today: string, date: string) =>
  (target - current) / (Math.max(1, daysBetween(today, date)) / 7);

export const isTooFast = (pace: number) =>
  pace < -MAX_LOSS_PER_WEEK - 1e-9 || pace > MAX_GAIN_PER_WEEK + 1e-9;

export const suggestedDate = (current: number, target: number, today: string) =>
  addDays(today, Math.ceil((Math.abs(target - current) / EASY_PER_WEEK) * 7));

export type GoalStatus = 'reached' | 'expired' | 'tooFast' | 'onTheWay';

export function goalProgress(goal: WeightGoal, current: number, today: string) {
  const total = goal.target - goal.startKg;
  const ratio = total === 0 ? 1 : Math.min(1, Math.max(0, (current - goal.startKg) / total));
  const reached = total <= 0 ? current <= goal.target : current >= goal.target;
  const daysLeft = daysBetween(today, goal.date);
  const pace = weeklyPace(current, goal.target, today, goal.date);
  const status: GoalStatus = reached
    ? 'reached'
    : daysLeft <= 0
      ? 'expired'
      : isTooFast(pace)
        ? 'tooFast'
        : 'onTheWay';
  return { ratio: reached ? 1 : ratio, remaining: Math.abs(goal.target - current), daysLeft, pace, status };
}

type Padding = { left: number; right: number; top: number; bottom: number };

/** Convierte fechas y kilos en posiciones del gráfico, con tres marcas en el eje. */
export function chartScale(list: WeightEntry[], width: number, height: number, pad: Padding, extra: number[] = []) {
  const first = dayNumber(list[0].date);
  const span = dayNumber(list[list.length - 1].date) - first;
  const values = [...list.map((e) => e.kg), ...extra];
  const middle = (Math.min(...values) + Math.max(...values)) / 2;
  // Al menos 2 kg de escala, para no exagerar cambios pequeños.
  const range = Math.max(2, Math.max(...values) - Math.min(...values));
  const inner = { width: width - pad.left - pad.right, height: height - pad.top - pad.bottom };
  return {
    x: (date: string) => pad.left + (span ? ((dayNumber(date) - first) / span) * inner.width : inner.width / 2),
    y: (kg: number) => pad.top + inner.height / 2 - ((kg - middle) / range) * inner.height,
    ticks: [middle - range / 2, middle, middle + range / 2],
  };
}
