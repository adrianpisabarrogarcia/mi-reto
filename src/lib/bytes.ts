/** Tamaño legible en español: megas por debajo de 1 GB y gigas por encima. */
export function formatBytes(bytes: number): string {
  const mb = bytes / 1024 ** 2;
  return mb >= 1000 ? `${(bytes / 1024 ** 3).toFixed(2).replace('.', ',')} GB` : `${Math.round(mb)} MB`;
}

/** Porcentaje entero entre 0 y 100, o null si no se conoce el total. */
export const percent = (downloaded: number, total?: number) =>
  total && total > 0 ? Math.min(100, Math.floor((downloaded / total) * 100)) : null;
