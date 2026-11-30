import { MAX_STAGE } from './plan';

/** Avance en el plan de deporte. Las fechas tienen formato AAAA-MM-DD en hora local. */
export type SportProgress = { stage: number; since: string };

export const REVIEW_AFTER_DAYS = 14;

export const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** 0 = lunes … 6 = domingo */
export const weekday = (date: Date) => ((date.getDay() + 6) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6;

const dayNumber = (key: string) => Date.parse(`${key}T00:00:00Z`) / 86_400_000;

export const needsReview = (progress: SportProgress, today: string) =>
  dayNumber(today) - dayNumber(progress.since) >= REVIEW_AFTER_DAYS;

export type ReviewAnswer = 'advance' | 'repeat' | 'easier';

export function review(progress: SportProgress, answer: ReviewAnswer, today: string): SportProgress {
  const delta = { advance: 1, repeat: 0, easier: -1 }[answer];
  return { stage: Math.min(MAX_STAGE, Math.max(0, progress.stage + delta)), since: today };
}
