import { useEffect, useEffectEvent, useSyncExternalStore } from 'react';

/** Kör en funktion med jämna mellanrum. `null` stänger av den. */
export function useInterval(callback: () => void, ms: number | null) {
  const onTick = useEffectEvent(callback);
  useEffect(() => {
    if (ms === null) return;
    const id = setInterval(() => onTick(), ms);
    return () => clearInterval(id);
  }, [ms]);
}

function subscribe(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}

/** Om fliken syns just nu. */
export function useVisible(): boolean {
  return useSyncExternalStore(subscribe, () => document.visibilityState === 'visible');
}
