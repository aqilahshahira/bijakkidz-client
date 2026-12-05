'use client';

import { useAuth } from '@/contexts/AuthContext';
import { formatWait, useCountdown } from '@/hooks/useCountdown';
import type { PlayerStats } from '@/types';

// Hearts, coins, XP and level in the navigation bar.
export default function StatChips({ stats }: { stats: PlayerStats }) {
  const { refresh } = useAuth();
  const wait = useCountdown(stats.nextHeartAt, () => void refresh());
  return (
    <ul className="flex items-center gap-1.5 text-sm font-bold" aria-label="Your game stats">
      <li className="chip border-white/60 bg-white/10" title="Hearts: a wrong answer costs one. One comes back every 15 minutes.">
        <span aria-hidden="true" className="mr-1 text-coral">♥</span>
        <span data-testid="hearts">{stats.hearts}</span>
        <span className="sr-only"> of {stats.maxHearts} hearts</span>
        {wait !== null && wait > 0 && <span className="ml-1 text-xs font-semibold opacity-80">+1 in {formatWait(wait)}</span>}
      </li>
      <li className="chip border-white/60 bg-white/10" title="Coins">
        <span aria-hidden="true" className="mr-1">🪙</span>
        <span data-testid="coins">{stats.coins}</span>
        <span className="sr-only"> coins</span>
      </li>
      <li className="chip border-white/60 bg-white/10" title={`${stats.xpToNextLevel} XP to the next level`}>
        <span aria-hidden="true" className="mr-1">⭐</span>
        <span data-testid="xp">{stats.xp}</span>
        <span className="sr-only"> XP</span>
        <span className="ml-1 text-xs font-semibold opacity-80">Lv {stats.level}</span>
      </li>
    </ul>
  );
}
