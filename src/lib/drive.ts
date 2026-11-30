/** Acceso a la carpeta privada de la app en Google Drive (appDataFolder). */
const FILE_NAME = 'mi-reto-backup.json';
const API = 'https://www.googleapis.com/drive/v3/files';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';

export class DriveError extends Error {
  constructor(public status: number, detail: string) {
    super(`Drive respondió ${status}. ${detail.slice(0, 200)}`);
  }
}

async function request(token: string, url: string, init: RequestInit = {}) {
  const response = await fetch(url, {
    ...init,
    headers: { ...(init.headers as Record<string, string>), Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new DriveError(response.status, await response.text());
  return response;
}

/** Los archivos de copia, del más reciente al más antiguo. */
async function listFiles(token: string): Promise<string[]> {
  const query = new URLSearchParams({
    spaces: 'appDataFolder',
    q: `name = '${FILE_NAME}'`,
    orderBy: 'modifiedTime desc',
    fields: 'files(id)',
  });
  const body = (await (await request(token, `${API}?${query}`)).json()) as { files: { id: string }[] };
  return body.files.map((file) => file.id);
}

export async function readBackup(token: string): Promise<{ id: string; text: string } | null> {
  const [id] = await listFiles(token);
  if (!id) return null;
  return { id, text: await (await request(token, `${API}/${id}?alt=media`)).text() };
}

export async function writeBackup(token: string, id: string | null, content: string) {
  if (id) {
    await request(token, `${UPLOAD}/${id}?uploadType=media`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: content,
    });
    return;
  }
  const boundary = 'mi-reto-limite';
  const metadata = JSON.stringify({ name: FILE_NAME, parents: ['appDataFolder'] });
  await request(token, `${UPLOAD}?uploadType=multipart`, {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body: [
      `--${boundary}`,
      'Content-Type: application/json; charset=UTF-8',
      '',
      metadata,
      `--${boundary}`,
      'Content-Type: application/json',
      '',
      content,
      `--${boundary}--`,
    ].join('\r\n'),
  });
}

export async function deleteBackups(token: string) {
  for (const id of await listFiles(token)) await request(token, `${API}/${id}`, { method: 'DELETE' });
}
