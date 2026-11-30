import { addDays } from './menu';
import { daysBetween, isTooFast, MAX_LOSS_PER_WEEK, type WeightEntry } from './weight';

export const ranges = { week: 7, month: 30, quarter: 90, year: 365, all: Infinity } as const;
export type Range = keyof typeof ranges;

export const inRange = (list: WeightEntry[], today: string, range: Range) => {
  if (range === 'all') return list;
  const from = addDays(today, 1 - ranges[range]);
  return list.filter((e) => e.date >= from && e.date <= today);
};

const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

export function summarize(list: WeightEntry[]) {
  if (!list.length) return null;
  const values = list.map((e) => e.kg);
  return {
    count: list.length,
    average: mean(values),
    min: Math.min(...values),
    max: Math.max(...values),
    change: values[values.length - 1] - values[0],
  };
}

/** Media de los 7 días anteriores a cada registro, usando todo el historial. */
export const movingAverage = (all: WeightEntry[], shown: WeightEntry[]): WeightEntry[] =>
  shown.map(({ date }) => {
    const from = addDays(date, -6);
    return { date, kg: mean(all.filter((e) => e.date >= from && e.date <= date).map((e) => e.kg)) };
  });

const MIN_TREND_DAYS = 14;
const MIN_TREND_ENTRIES = 5;

/**
 * Kilos por semana según la recta que mejor se ajusta a los registros.
 * Devuelve null con pocos datos: unos días sueltos no son una tendencia.
 */
export function trendPerWeek(list: WeightEntry[]): number | null {
  if (list.length < MIN_TREND_ENTRIES) return null;
  if (daysBetween(list[0].date, list[list.length - 1].date) < MIN_TREND_DAYS) return null;
  const x = list.map((e) => daysBetween(list[0].date, e.date));
  const mx = mean(x);
  const my = mean(list.map((e) => e.kg));
  const top = x.reduce((sum, xi, i) => sum + (xi - mx) * (list[i].kg - my), 0);
  const bottom = x.reduce((sum, xi) => sum + (xi - mx) ** 2, 0);
  return (top / bottom) * 7;
}

export const losingTooFast = (trend: number | null) => trend !== null && trend < -MAX_LOSS_PER_WEEK;

/**
 * Fecha estimada para llegar al objetivo si siguiera la tendencia. No se estima si la
 * tendencia va en otra dirección, es casi plana, es demasiado rápida o queda a más de dos años.
 */
export function estimatedDate(current: number, target: number, trend: number | null, today: string) {
  if (trend === null || Math.abs(trend) < 0.05 || isTooFast(trend)) return null;
  const weeks = (target - current) / trend;
  if (weeks <= 0 || weeks > 104) return null;
  return addDays(today, Math.ceil(weeks * 7));
}

/** Medias por mes (AAAA-MM), del más reciente al más antiguo. */
export function monthlyAverages(list: WeightEntry[], limit = 6) {
  const months = new Map<string, number[]>();
  for (const { date, kg } of list) {
    const month = date.slice(0, 7);
    months.set(month, [...(months.get(month) ?? []), kg]);
  }
  return [...months]
    .map(([month, values]) => ({ month, average: mean(values), count: values.length }))
    .reverse()
    .slice(0, limit);
}

/** Días seguidos apuntando el peso. Si hoy aún no está, cuenta hasta ayer. */
export function streak(list: WeightEntry[], today: string) {
  const dates = new Set(list.map((e) => e.date));
  let day = dates.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (dates.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}
