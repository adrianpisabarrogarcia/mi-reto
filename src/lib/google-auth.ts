import { Platform, TurboModuleRegistry } from 'react-native';

const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';

/** La librería solo existe en la versión propia de Android; en Expo Go no se debe ni cargar. */
export const googleAvailable =
  Platform.OS === 'android' && TurboModuleRegistry.get('RNGoogleSignin') !== null;

let configured = false;

function google() {
  // Carga diferida a propósito: importarla sin su parte nativa falla.
  const { GoogleSignin } =
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('@react-native-google-signin/google-signin') as typeof import('@react-native-google-signin/google-signin');
  if (!configured) {
    GoogleSignin.configure({ scopes: [SCOPE] });
    configured = true;
  }
  return GoogleSignin;
}

/** Abre el acceso con Google. Devuelve el correo, o null si se cancela. */
export async function connect(): Promise<string | null> {
  const client = google();
  await client.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const result = await client.signIn();
  if (result.type !== 'success') return null;
  if (!result.data.scopes.includes(SCOPE)) {
    if (!(await client.addScopes({ scopes: [SCOPE] }))) return null;
  }
  return result.data.user.email;
}

/** Ejecuta algo con un token válido, sin abrir ninguna pantalla. Reintenta si ha caducado. */
export async function withToken<T>(run: (token: string) => Promise<T>): Promise<T> {
  const client = google();
  const session = await client.signInSilently();
  if (session.type !== 'success') throw new Error('Vuelve a conectar tu cuenta de Google.');
  const { accessToken } = await client.getTokens();
  try {
    return await run(accessToken);
  } catch (error) {
    if ((error as { status?: number }).status !== 401) throw error;
    await client.clearCachedAccessToken(accessToken);
    return run((await client.getTokens()).accessToken);
  }
}

export const disconnect = () => google().signOut();
