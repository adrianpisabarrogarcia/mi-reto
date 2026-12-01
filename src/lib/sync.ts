/** Datos de la app tal como se guardan: clave y valor en JSON. */
export type Snapshot = Record<string, string>;
export type BackupFile = { version: 1; updatedAt: string; data: Snapshot };

export const SYNC_KEYS = [
  'profile.v1',
  'history.v2',
  'log.v1',
  'sportProgress.v1',
  'menu.v1',
  'tasks.v1',
  'weights.v1',
  'weightGoal.v1',
  'menuCriteria.v1',
  'migration.snacks',
];

const PROFILE_KEY = 'profile.v1';

/** Texto estable para comparar dos copias sin depender del orden de las claves. */
export const serialize = (data: Snapshot) =>
  JSON.stringify(Object.keys(data).sort().map((key) => [key, data[key]]));

export type Action = 'nothing' | 'same' | 'upload' | 'download' | 'conflict';

/**
 * Qué hacer al sincronizar. `base` es la última copia en la que el móvil y Drive coincidieron.
 * Si los dos han cambiado desde entonces, decide la persona: nunca se pisa solo.
 */
export function decide(local: Snapshot, remote: Snapshot | null, base: string | null): Action {
  const hasLocal = PROFILE_KEY in local;
  if (!remote) return hasLocal ? 'upload' : 'nothing';
  if (!hasLocal) return 'download';
  const mine = serialize(local);
  const theirs = serialize(remote);
  if (mine === theirs) return 'same';
  if (mine === base) return 'download';
  if (theirs === base) return 'upload';
  return 'conflict';
}

/** Lee una copia de Drive y rechaza lo que no se pueda restaurar con seguridad. */
export function parseBackup(text: string): BackupFile {
  const file = JSON.parse(text) as BackupFile;
  if (file?.version !== 1 || typeof file.data !== 'object' || !file.data) {
    throw new Error('La copia tiene un formato que esta versión no entiende.');
  }
  const data: Snapshot = {};
  for (const key of SYNC_KEYS) {
    const value = file.data[key];
    if (value === undefined) continue;
    if (typeof value !== 'string') throw new Error('La copia está dañada.');
    JSON.parse(value);
    data[key] = value;
  }
  if (!data[PROFILE_KEY] || !JSON.parse(data[PROFILE_KEY])?.sleep) {
    throw new Error('La copia no contiene un perfil válido.');
  }
  return { version: 1, updatedAt: String(file.updatedAt), data };
}
