import type { Activity, Day, DayPeriod, Profile, Session, Time } from './profile';

export type Kind = 'wake' | 'weight' | 'task' | 'work' | 'partner' | 'meal' | 'sport' | 'chore' | 'bed';

/** `start` y `end` son minutos desde las 00:00 del día; pueden pasar de 1440 tras medianoche. */
export type PlanItem = {
  id: string;
  kind: Kind;
  start: number;
  end: number;
  /** Nombre escrito por la persona (tareas y comidas). */
  name?: string;
  /** Plato previsto en el menú. */
  dish?: string;
  activity?: Activity;
  /** Tarea sin hora: se muestra aparte y no se coloca en la línea del día. */
  untimed?: boolean;
};

export type Unplaced = { kind: 'sport' | 'chore'; name?: string };
export type DayPlan = { items: PlanItem[]; unplaced: Unplaced[]; outsidePeriod: boolean };

/** Etapas: 0 caminar 20 min · 1 caminar 30 · 2 añade un día de fuerza · 3 dos días de fuerza. */
export const MAX_STAGE = 3;

export const startingStage = (profile: Profile) =>
  profile.sport.healthNotes.trim() ? 0 : { none: 0, occasional: 1, regular: 2 }[profile.sport.level];

/** Sesiones de una semana, en el orden en que se harán. */
export function weekSessions(profile: Profile, stage: number): Session[] {
  const { level, daysPerWeek, activities, healthNotes } = profile.sport;
  const cautious = healthNotes.trim() !== '';
  const count = level === 'none' || cautious ? Math.min(daysPerWeek, 3) : daysPerWeek;

  if (cautious || (level !== 'regular' && stage < 2)) {
    const minutes = stage === 0 ? 20 : 30;
    return Array.from({ length: count }, () => ({ activity: 'walk', minutes }));
  }
  if (level === 'regular') {
    const chosen: Activity[] = activities.length ? activities : ['walk'];
    const minutes = stage >= 3 ? 45 : 30;
    return Array.from({ length: count }, (_, i) => ({ activity: chosen[i % chosen.length], minutes }));
  }
  // Etapa 2: un día de fuerza. Etapa 3: dos, alternados con caminata.
  const strengthAt = stage >= 3 && count >= 3 ? [0, 2] : [1];
  return Array.from({ length: count }, (_, i) =>
    strengthAt.includes(i) ? { activity: 'strength', minutes: 20 } : { activity: 'walk', minutes: 30 },
  );
}

type Block = { start: number; end: number };

const STEP = 15;
const GAP = 10;
const AFTER_MAIN_MEAL = 60;
const periods: Record<DayPeriod, Block> = {
  morning: { start: 0, end: 12 * 60 },
  afternoon: { start: 12 * 60, end: 17 * 60 },
  evening: { start: 17 * 60, end: 48 * 60 },
};

const endAfter = (start: Time, end: Time) => (end > start ? end : end + 1440);
const isWeekend = (day: Day) => day >= 5;

function sleepOf(profile: Profile, day: Day) {
  const { wake, bed } = isWeekend(day) && profile.weekend.different ? profile.weekend : profile.sleep;
  return { wake, bed: endAfter(wake, bed) };
}

function fixedItems(profile: Profile, day: Day): PlanItem[] {
  const { wake, bed } = sleepOf(profile, day);
  const items: PlanItem[] = [
    { id: 'wake', kind: 'wake', start: wake, end: wake },
    // Pesarse al levantarse, antes del desayuno.
    { id: 'weight', kind: 'weight', start: wake, end: wake },
    { id: 'bed', kind: 'bed', start: bed, end: bed },
  ];
  for (const kind of ['work', 'partner'] as const) {
    const range = profile[kind][day];
    if (range) items.push({ id: kind, kind, start: range.start, end: endAfter(range.start, range.end) });
  }
  for (const meal of profile.meals.items) {
    if (!meal.enabled) continue;
    // Una cena a las 00:30 pertenece al final del día, no al principio.
    const start = meal.time < wake && meal.time + 1440 <= bed ? meal.time + 1440 : meal.time;
    const main = meal.id === 'lunch' || meal.id === 'dinner';
    items.push({ id: `meal:${meal.id}`, kind: 'meal', name: meal.name, start, end: start + (main ? 30 : 15) });
  }
  return items;
}

/** Tramos ya ocupados, con su margen, incluido el trabajo nocturno del día anterior. */
function busyBlocks(profile: Profile, day: Day, items: PlanItem[], forSport: boolean): Block[] {
  const blocks = items
    .filter((i) => i.kind !== 'wake' && i.kind !== 'weight' && i.kind !== 'bed')
    .map((i) => {
      const heavy = forSport && (i.id === 'meal:lunch' || i.id === 'meal:dinner');
      return { start: i.start - GAP, end: i.end + (heavy ? AFTER_MAIN_MEAL : GAP) };
    });
  const previous = ((day + 6) % 7) as Day;
  for (const kind of ['work', 'partner'] as const) {
    const range = profile[kind][previous];
    if (range && range.end <= range.start) blocks.push({ start: 0, end: range.end + GAP });
  }
  return blocks;
}

function findSlot(minutes: number, window: Block, busy: Block[]): number | null {
  for (let start = Math.ceil(window.start / STEP) * STEP; start + minutes <= window.end; start += STEP) {
    if (!busy.some((b) => start < b.end && start + minutes > b.start)) return start;
  }
  return null;
}

/** Ventana en la que se pueden colocar actividades: ni nada más despertar ni justo antes de dormir. */
function usableWindow(profile: Profile, day: Day): Block {
  const { wake, bed } = sleepOf(profile, day);
  return { start: wake + 15, end: bed - 30 };
}

function sportSlot(profile: Profile, day: Day, minutes: number) {
  const window = usableWindow(profile, day);
  const busy = busyBlocks(profile, day, fixedItems(profile, day), true);
  const period = periods[profile.sport.period];
  const preferred = findSlot(
    minutes,
    { start: Math.max(window.start, period.start), end: Math.min(window.end, period.end) },
    busy,
  );
  if (preferred !== null) return { start: preferred, preferred: true };
  const any = findSlot(minutes, window, busy);
  return any === null ? null : { start: any, preferred: false };
}

const allDays: Day[] = [0, 1, 2, 3, 4, 5, 6];

/** Elige los días: primero en el momento preferido y después lo más separados posible. */
function chooseSportDays(profile: Profile, count: number, minutes: number): Day[] {
  const slots = allDays.map((day) => sportSlot(profile, day, minutes));
  const possible = allDays.filter((day) => slots[day]);
  const size = Math.min(count, possible.length);
  let best: Day[] = [];
  let bestScore = -Infinity;
  for (let mask = 0; mask < 128; mask++) {
    const days = possible.filter((day) => mask & (1 << day));
    if (days.length !== size) continue;
    const gaps = days.map((day, i) => (days[(i + 1) % size] - day + 7) % 7 || 7);
    const preferred = days.filter((day) => slots[day]!.preferred).length;
    // La suma de cuadrados es menor cuanto más repartidos están los días.
    const score = preferred * 1000 - gaps.reduce((sum, gap) => sum + gap * gap, 0);
    if (score > bestScore) [best, bestScore] = [days, score];
  }
  return best;
}

export function buildWeek(profile: Profile, stage: number): DayPlan[] {
  const sessions = weekSessions(profile, stage);
  const longest = Math.max(0, ...sessions.map((s) => s.minutes));
  const manual = profile.sport.mode === 'manual';
  const sportDays = manual ? [] : chooseSportDays(profile, sessions.length, longest);

  return allDays.map((day) => {
    const items = fixedItems(profile, day);
    const unplaced: Unplaced[] = [];
    let outsidePeriod = false;

    const session: Session | undefined = manual
      ? profile.sport.schedule[day]
      : sessions[sportDays.indexOf(day)];
    if (session) {
      const slot = sportSlot(profile, day, session.minutes);
      if (slot) {
        outsidePeriod = !slot.preferred;
        items.push({ id: 'sport', kind: 'sport', activity: session.activity, start: slot.start, end: slot.start + session.minutes });
      } else unplaced.push({ kind: 'sport' });
    }

    const chores = profile.chores
      .filter((c) => c.days.includes(day))
      .sort((a, b) => b.minutes - a.minutes);
    for (const chore of chores) {
      const window = usableWindow(profile, day);
      const busy = busyBlocks(profile, day, items, false);
      // Mejor a partir de las 10:00; antes solo si no hay otro hueco.
      const start =
        findSlot(chore.minutes, { ...window, start: Math.max(window.start, 10 * 60) }, busy) ??
        findSlot(chore.minutes, window, busy);
      if (start === null) unplaced.push({ kind: 'chore', name: chore.name });
      else items.push({ id: `chore:${chore.id}`, kind: 'chore', name: chore.name, start, end: start + chore.minutes });
    }

    items.sort((a, b) => a.start - b.start || a.end - b.end);
    return { items, unplaced, outsidePeriod };
  });
}

/** Cuántas sesiones de la semana no han encontrado hueco. */
export const missingSessions = (profile: Profile, stage: number, week: DayPlan[]) =>
  (profile.sport.mode === 'manual'
    ? Object.keys(profile.sport.schedule).length
    : weekSessions(profile, stage).length) -
  week.filter((d) => d.items.some((i) => i.kind === 'sport')).length;
