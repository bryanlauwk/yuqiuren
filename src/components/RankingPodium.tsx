import { Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RankingAvatar } from '@/components/RankingAvatar';
import { StreakFlame } from '@/components/StreakFlame';
import type { PlayerRanking } from '@/types/ranking';

export function RankingPodium({ top, onAvatarClick, primaryMetric, winRate }: {
  top: PlayerRanking[];
  onAvatarClick?: (src: string, alt: string) => void;
  primaryMetric: 'points' | 'winRate';
  winRate: (r: PlayerRanking) => number;
}) {
  const order = [top[1], top[0], top[2]].filter(Boolean);
  return (
    <ol className="cs-podium" aria-label="Top 3">
      {order.map((r) => (
        <li key={r.player_id} className={cn('cs-podium-card', `cs-podium-${Math.min(r.rank, 3)}`)}>
          {r.rank === 1 && <Crown className="cs-podium-crown" aria-hidden />}
          <span className="cs-podium-rank">{r.rank}</span>
          <RankingAvatar ranking={r} onAvatarClick={onAvatarClick} className={r.rank === 1 ? 'cs-podium-avatar-lg' : 'cs-podium-avatar'} />
          <span className="mt-2 block w-full truncate text-sm font-bold sm:text-base">{r.player_name}</span>
          <span className="cs-podium-points">{primaryMetric === 'winRate' ? `${winRate(r)}%` : r.total_points}</span>
          <StreakFlame playerId={r.player_id} />
        </li>
      ))}
    </ol>
  );
}
