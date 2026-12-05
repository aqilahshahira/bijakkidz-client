'use client';

import { useEffect, useRef, useState } from 'react';

// Seconds left until an ISO time (null when there is nothing to wait for). Calls onDone once when it reaches zero.
export function useCountdown(until: string | null, onDone?: () => void): number | null {
  const [now, setNow] = useState(() => Date.now());
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  const target = until ? new Date(until).getTime() : null;
  const left = target === null ? null : Math.max(0, Math.ceil((target - now) / 1000));

  useEffect(() => {
    if (target === null) return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t >= target) {
        clearInterval(timer);
        done.current?.();
      }
    };
    const timer = setInterval(tick, 1000);
    const first = setTimeout(tick, 0); // catches up straight away when the target changes
    return () => {
      clearInterval(timer);
      clearTimeout(first);
    };
  }, [target]);
  return left;
}

export function formatWait(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
