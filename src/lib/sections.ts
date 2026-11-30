import type { Profile } from './profile';
import { strings } from './strings';

export const sectionIds = ['sleep', 'work', 'chores', 'partner', 'sport', 'meals', 'weekend'] as const;
export type SectionId = (typeof sectionIds)[number];

export const isSectionId = (value: unknown): value is SectionId =>
  sectionIds.includes(value as SectionId);

/** Devuelve el motivo por el que no se puede guardar la sección, o null si es válida. */
export function sectionError(id: SectionId, profile: Profile): string | null {
  const { errors } = strings;
  switch (id) {
    case 'sleep':
      return profile.sleep.wake === profile.sleep.bed ? errors.sameTime : null;
    case 'work':
    case 'partner':
      return Object.values(profile[id]).some((r) => r.start === r.end) ? errors.sameTime : null;
    case 'chores':
      return profile.chores.some((c) => !c.name.trim() || c.days.length === 0) ? errors.chore : null;
    case 'meals':
      return profile.meals.items.some((m) => m.enabled) ? null : errors.noMeals;
    case 'weekend':
      return profile.weekend.different && profile.weekend.wake === profile.weekend.bed
        ? errors.sameTime
        : null;
    case 'sport':
      return profile.sport.mode === 'manual' && Object.keys(profile.sport.schedule).length === 0
        ? errors.noSportDays
        : null;
  }
}
