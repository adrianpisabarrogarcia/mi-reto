/** 0 = lunes … 6 = domingo */
export type Day = 0 | 1 | 2 | 3 | 4 | 5 | 6;
/** Minutos desde medianoche */
export type Time = number;

export type DayPeriod = 'morning' | 'afternoon' | 'evening';
export type SportLevel = 'none' | 'occasional' | 'regular';
export type Activity = 'walk' | 'strength' | 'bike' | 'swim' | 'dance' | 'run';

export type TimeRange = { start: Time; end: Time };
/** Cada día activo tiene su propio horario. Un día sin entrada está libre. */
export type WeekSchedule = Partial<Record<Day, TimeRange>>;
export type Chore = { id: string; name: string; days: Day[]; minutes: number };
export type Meal = { id: string; name: string; time: Time; enabled: boolean };

export type Profile = {
  sleep: { wake: Time; bed: Time };
  work: WeekSchedule;
  chores: Chore[];
  partner: WeekSchedule;
  sport: {
    level: SportLevel;
    activities: Activity[];
    daysPerWeek: number;
    period: DayPeriod;
    healthNotes: string;
  };
  meals: { items: Meal[]; avoid: string };
  weekend: { different: boolean; wake: Time; bed: Time };
};

export const time = (hours: number, minutes = 0): Time => hours * 60 + minutes;

export const defaultProfile: Profile = {
  sleep: { wake: time(7), bed: time(23) },
  work: Object.fromEntries(
    [0, 1, 2, 3, 4].map((day) => [day, { start: time(9), end: time(18) }]),
  ) as WeekSchedule,
  chores: [],
  partner: {},
  sport: { level: 'none', activities: ['walk'], daysPerWeek: 3, period: 'evening', healthNotes: '' },
  meals: {
    items: [
      { id: 'breakfast', name: 'Desayuno', time: time(7, 30), enabled: true },
      { id: 'midmorning', name: 'Media mañana', time: time(11), enabled: false },
      { id: 'lunch', name: 'Comida', time: time(14), enabled: true },
      { id: 'snack', name: 'Merienda', time: time(17, 30), enabled: false },
      { id: 'dinner', name: 'Cena', time: time(21), enabled: true },
    ],
    avoid: '',
  },
  weekend: { different: false, wake: time(9), bed: time(0) },
};

export const formatTime = (value: Time) =>
  `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;

/** Suma minutos dando la vuelta a las 24 h. */
export const shiftTime = (value: Time, delta: number): Time => (((value + delta) % 1440) + 1440) % 1440;

export const scheduleDays = (schedule: WeekSchedule) =>
  (Object.keys(schedule).map(Number) as Day[]).sort((a, b) => a - b);

/** Activa y desactiva días. Un día nuevo copia el horario del último activo, o el de partida. */
export function setScheduleDays(schedule: WeekSchedule, days: Day[], fallback: TimeRange): WeekSchedule {
  const last = scheduleDays(schedule).at(-1);
  const template = (last === undefined ? undefined : schedule[last]) ?? fallback;
  return Object.fromEntries(days.map((day) => [day, schedule[day] ?? { ...template }]));
}

/** Convierte el formato antiguo (mismos horarios para todos los días) al actual. */
export function toWeekSchedule(value: WeekSchedule | (TimeRange & { days: Day[] })): WeekSchedule {
  if (!('days' in value)) return value;
  const { days, start, end } = value;
  return Object.fromEntries(days.map((day) => [day, { start, end }]));
}
