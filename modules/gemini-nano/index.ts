import { requireOptionalNativeModule } from 'expo';

export type NanoStatus = 'available' | 'downloadable' | 'downloading' | 'unavailable';

/** `total` solo llega con `started`; `downloaded` solo con `progress`. */
export type DownloadEvent = { state: 'started' | 'progress' | 'completed'; total?: number; downloaded?: number };

type GeminiNano = {
  getStatus(): Promise<NanoStatus>;
  download(): Promise<void>;
  generate(prompt: string): Promise<string>;
  simulateDownload(): Promise<void>;
  addListener(event: 'onDownload', listener: (event: DownloadEvent) => void): { remove(): void };
};

/** Es null en Expo Go, en iPhone y en la web: el módulo solo existe en la versión propia de Android. */
export default requireOptionalNativeModule<GeminiNano>('GeminiNano');
