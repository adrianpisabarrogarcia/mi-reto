import { requireOptionalNativeModule } from 'expo';

export type NanoStatus = 'available' | 'downloadable' | 'downloading' | 'unavailable';

type GeminiNano = {
  getStatus(): Promise<NanoStatus>;
  download(): Promise<void>;
  generate(prompt: string): Promise<string>;
};

/** Es null en Expo Go, en iPhone y en la web: el módulo solo existe en la versión propia de Android. */
export default requireOptionalNativeModule<GeminiNano>('GeminiNano');
