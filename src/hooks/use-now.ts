import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Hora actual, al día cada minuto y al volver a la app. */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, 60_000);
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && tick());
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);
  return now;
}
