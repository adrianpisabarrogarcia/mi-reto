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

/** Coloca cada registro en el gráfico según su fecha y su peso. */
export function chartPoints(list: WeightEntry[], width: number, height: number, pad: number) {
  if (!list.length) return [];
  const first = dayNumber(list[0].date);
  const span = dayNumber(list[list.length - 1].date) - first;
  const values = list.map((e) => e.kg);
  const middle = (Math.min(...values) + Math.max(...values)) / 2;
  // Al menos 2 kg de escala, para no exagerar cambios pequeños.
  const range = Math.max(2, Math.max(...values) - Math.min(...values));
  return list.map((e) => ({
    x: span ? pad + ((dayNumber(e.date) - first) / span) * (width - 2 * pad) : width / 2,
    y: height / 2 - ((e.kg - middle) / range) * (height - 2 * pad),
  }));
}
