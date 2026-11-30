export type MealSlot = { id: string; name: string };
export type DayRequest = { date: string; dayName: string; meals: MealSlot[] };

const MAX_DISH = 80;

const normalize = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Petición para un solo día. No incluye peso ni otros datos personales. */
export function buildPrompt(day: DayRequest, criteria: string, avoid: string, used: string[]) {
  return [
    `Propón en español los platos del ${day.dayName} para un menú casero.`,
    criteria.trim() && `Criterios: ${criteria.trim()}`,
    avoid.trim() && `No uses nunca estos alimentos ni sus derivados: ${avoid.trim()}`,
    used.length > 0 && `No repitas estos platos: ${used.slice(-20).join('; ')}`,
    'Responde solo con estas líneas, con un plato corto después de los dos puntos y sin explicaciones:',
    ...day.meals.map((meal) => `${meal.name}:`),
  ]
    .filter(Boolean)
    .join('\n');
}

/** Lee las líneas «Comida: plato». Ignora lo que no corresponda a una comida pedida. */
export function parseResponse(text: string, meals: MealSlot[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of text.split('\n')) {
    const clean = line.replace(/[*_#`]/g, '').replace(/^\s*(?:[-•]|\d+[.)])\s*/, '');
    const colon = clean.indexOf(':');
    if (colon < 0) continue;
    const meal = meals.find((m) => normalize(m.name) === normalize(clean.slice(0, colon)));
    const dish = clean.slice(colon + 1).trim().replace(/\.$/, '').slice(0, MAX_DISH).trim();
    if (meal && dish && !result[meal.id]) result[meal.id] = dish;
  }
  return result;
}

/**
 * Alimentos a evitar que aparecen escritos en el plato. Es solo una ayuda:
 * no detecta ingredientes que no se nombran, así que no sirve como control de alergias.
 */
export function mentionedAvoided(dish: string, avoid: string): string[] {
  const text = normalize(dish);
  return avoid
    .split(/[,;\n]| y | ni /i)
    .map((term) => term.trim())
    .filter((term) => term.length > 2 && text.includes(normalize(term).replace(/(es|s)$/, '')));
}
