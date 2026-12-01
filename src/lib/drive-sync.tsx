import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { strings } from './strings';
import { deleteBackups, readBackup, writeBackup } from './drive';
import * as auth from './google-auth';
import { applySnapshot, collectSnapshot, loadSyncState, onDataChange, storeSyncState } from './storage';
import { decide, parseBackup, serialize, type BackupFile, type Snapshot } from './sync';

export type SyncStatus = 'unavailable' | 'off' | 'syncing' | 'synced' | 'pending' | 'conflict' | 'error';
export type Choice = 'phone' | 'drive';

type Sync = {
  status: SyncStatus;
  account: string | null;
  syncedAt: string | null;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  syncNow: () => Promise<void>;
  resolve: (choice: Choice) => Promise<void>;
  deleteCopy: () => Promise<void>;
};

const SyncContext = createContext<Sync | null>(null);
const DELAY_MS = 4000;

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** `children` recibe un número que cambia al restaurar, para volver a leer los datos. */
export function DriveSyncProvider({ children }: { children: (revision: number) => ReactNode }) {
  const [saved, setSaved] = useState(loadSyncState);
  const [status, setStatus] = useState<SyncStatus>(
    !auth.googleAvailable ? 'unavailable' : saved ? 'pending' : 'off',
  );
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  // Las operaciones se hacen de una en una.
  const queue = useRef(Promise.resolve());

  const run = useCallback((task: () => Promise<void>) => {
    queue.current = queue.current.then(async () => {
      setError(null);
      try {
        await task();
      } catch (failure) {
        setError(message(failure));
        setStatus(loadSyncState() ? 'error' : 'off');
      }
    });
    return queue.current;
  }, []);

  const sync = useCallback(
    async (choice?: Choice) => {
      const state = loadSyncState();
      if (!state) return;
      setStatus('syncing');
      await auth.withToken(async (token) => {
        const file = await readBackup(token);
        const remote: BackupFile | null = file && parseBackup(file.text);
        // Se lee después de Drive para incluir lo cambiado mientras tanto.
        const local = collectSnapshot();
        let action = decide(local, remote?.data ?? null, state.base);
        if (choice && action === 'conflict') action = choice === 'phone' ? 'upload' : 'download';

        if (action === 'conflict') return setStatus('conflict');
        let base: Snapshot | null = local;
        if (action === 'upload') {
          const backup: BackupFile = { version: 1, updatedAt: new Date().toISOString(), data: local };
          await writeBackup(token, file?.id ?? null, JSON.stringify(backup));
        } else if (action === 'download') {
          applySnapshot(remote!.data);
          base = remote!.data;
          setRevision((n) => n + 1);
        } else if (action === 'nothing') base = null;

        // Si se ha desconectado mientras tanto, no se vuelve a guardar la sesión.
        if (!loadSyncState()) return;
        const next = {
          account: state.account,
          base: base && serialize(base),
          syncedAt: base ? new Date().toISOString() : null,
        };
        storeSyncState(next);
        setSaved(next);
        setStatus('synced');
      });
    },
    [],
  );

  const syncNow = useCallback(() => run(() => sync()), [run, sync]);

  useEffect(() => {
    if (!auth.googleAvailable) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = (delay: number) => {
      clearTimeout(timer);
      timer = setTimeout(syncNow, delay);
    };
    schedule(0);
    const unsubscribe = onDataChange(() => {
      if (!loadSyncState()) return;
      setStatus((current) => (current === 'conflict' ? current : 'pending'));
      schedule(DELAY_MS);
    });
    // Al volver se buscan novedades; al salir se intenta subir lo pendiente.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' || state === 'background') schedule(0);
    });
    return () => {
      clearTimeout(timer);
      unsubscribe();
      subscription.remove();
    };
  }, [syncNow]);

  const forget = async () => {
    storeSyncState(null);
    setSaved(null);
    setStatus('off');
    await auth.disconnect();
  };

  const value: Sync = {
    status,
    account: saved?.account ?? null,
    syncedAt: saved?.syncedAt ?? null,
    error,
    connect: () =>
      run(async () => {
        const account = await auth.connect();
        // Google responde igual si se cancela que si el acceso de la app no está configurado.
        if (!account) throw new Error(strings.drive.notCompleted);
        const previous = loadSyncState();
        const next =
          previous?.account === account ? previous : { account, base: null, syncedAt: null };
        storeSyncState(next);
        setSaved(next);
        await sync();
      }),
    disconnect: () => run(forget),
    syncNow,
    resolve: (choice) => run(() => sync(choice)),
    deleteCopy: () =>
      run(async () => {
        await auth.withToken(deleteBackups);
        // Se desconecta para que no se vuelva a subir sola.
        await forget();
      }),
  };

  return <SyncContext value={value}>{children(revision)}</SyncContext>;
}

export function useDriveSync() {
  const sync = use(SyncContext);
  if (!sync) throw new Error('useDriveSync necesita DriveSyncProvider');
  return sync;
}
