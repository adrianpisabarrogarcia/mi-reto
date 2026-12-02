import type { PlanItem } from './plan';

/** Platos por fecha (AAAA-MM-DD) y comida. */
export type Menu = Record<string, Record<string, string>>;

const key = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** Suma días por calendario, sin fallar en los cambios de hora. */
export function addDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number);
  return key(new Date(year, month - 1, day + days));
}

/** Las siete fechas, de lunes a domingo, de la semana que contiene `date`. */
export function weekDates(date: string): string[] {
  const [year, month, day] = date.split('-').map(Number);
  const offset = (new Date(year, month - 1, day).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => addDays(date, i - offset));
}

/** Guarda el texto tal como se escribe; si queda vacío, borra el plato. */
export function setDish(menu: Menu, date: string, mealId: string, dish: string): Menu {
  const day = { ...menu[date] };
  if (dish.trim()) day[mealId] = dish;
  else delete day[mealId];
  const next = { ...menu, [date]: day };
  if (Object.keys(day).length === 0) delete next[date];
  return next;
}

/** Copia la semana anterior solo en los huecos vacíos: no pisa lo ya escrito. */
export function copyPreviousWeek(menu: Menu, dates: string[]): Menu {
  const next = { ...menu };
  for (const date of dates) {
    const previous = menu[addDays(date, -7)];
    if (previous) next[date] = { ...previous, ...menu[date] };
  }
  return next;
}

/** Fechas, desde `from`, en las que esa comida está sin plato. */
export const emptyDays = (menu: Menu, dates: string[], mealId: string, from: string) =>
  dates.filter((date) => date >= from && !menu[date]?.[mealId]?.trim());

/** Pone el mismo plato en los huecos de esa comida, desde `from`. No pisa lo ya escrito. */
export function repeatDish(menu: Menu, dates: string[], mealId: string, dish: string, from: string): Menu {
  return emptyDays(menu, dates, mealId, from).reduce((next, date) => setDish(next, date, mealId, dish), menu);
}

/** ¿Copiar la semana anterior añadiría algún plato? */
export const canCopyPreviousWeek = (menu: Menu, dates: string[]) =>
  dates.some((date) =>
    Object.keys(menu[addDays(date, -7)] ?? {}).some((meal) => !menu[date]?.[meal]),
  );

/** Platos ya usados en una comida, primero los más repetidos. */
export function suggestions(menu: Menu, mealId: string, current: string, limit = 5): string[] {
  const found = new Map<string, { name: string; count: number }>();
  for (const date of Object.keys(menu).sort()) {
    const name = menu[date][mealId]?.trim();
    if (!name) continue;
    const id = name.toLocaleLowerCase('es');
    found.set(id, { name, count: (found.get(id)?.count ?? 0) + 1 });
  }
  const typed = current.trim().toLocaleLowerCase('es');
  return [...found]
    .filter(([id]) => id !== typed && id.includes(typed))
    .sort(([, a], [, b]) => b.count - a.count)
    .slice(0, limit)
    .map(([, value]) => value.name);
}

/** Añade a cada comida del plan el plato previsto ese día. */
export const withDishes = (items: PlanItem[], day: Record<string, string> | undefined): PlanItem[] =>
  items.map((item) => {
    const dish = item.kind === 'meal' ? day?.[item.id.slice('meal:'.length)]?.trim() : undefined;
    return dish ? { ...item, dish } : item;
  });
