'use client';

import { useEffect, useState } from 'react';

// Small helper: run an async loader on mount (and when deps change) and expose a reload().
export function useLoad<T>(loader: () => Promise<T>, deps: readonly unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    loader()
      .then((result) => {
        if (alive) setData(result);
      })
      .catch(() => {
        // Leave data empty; pages show their empty state and the banner explains a missing connection.
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { data, loading, reload: () => setTick((t) => t + 1) };
}
