import { ChevronRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { getWinRate } from '@/lib/ranking-display';
import { StreakFlame } from '@/components/StreakFlame';
import { RankDelta } from '@/components/RankDelta';
import { RankingAvatar, RankingBadge } from '@/components/RankingAvatar';
import type { PlayerRanking } from '@/types/ranking';

interface MobileRankingCardProps {
  ranking: PlayerRanking;
  onAvatarClick?: (avatarUrl: string, playerName: string) => void;
  primaryMetric?: 'points' | 'winRate';
  showRankDelta?: boolean;
  maxPoints?: number;
  onPlayerClick: (ranking: PlayerRanking) => void;
}

export function MobileRankingCard({ ranking, onAvatarClick, onPlayerClick, primaryMetric = 'points', showRankDelta = true, maxPoints = 0 }: MobileRankingCardProps) {
  const { language } = useLanguage();
  const isZh = language === 'zh';
  return (
    <div className={'border-b border-border/60 last:border-b-0'}>
      <div className="cs-mobile-row">
        <RankingBadge rank={ranking.rank} />
        <RankingAvatar ranking={ranking} onAvatarClick={onAvatarClick} className="h-9 w-9" />
        <button type="button" className="col-span-3 grid min-h-11 min-w-0 grid-cols-[minmax(0,1fr)_auto_1.25rem] items-center gap-2 text-left" onClick={() => onPlayerClick(ranking)} aria-haspopup="dialog" aria-label={`${ranking.player_name} — ${isZh ? '球员数据' : 'player stats'}`}>
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-1.5"><span className="break-words text-base font-semibold">{ranking.player_name}</span><StreakFlame playerId={ranking.player_id} /></span>
            <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <span>{ranking.sessions_played} {isZh ? '场' : 'played'}</span>
              {showRankDelta && <RankDelta ranking={ranking} />}
            </span>
          </span>
          <span className="text-right">
            <span className="block text-2xl font-bold tabular-nums">{primaryMetric === 'winRate' ? `${getWinRate(ranking)}%` : ranking.total_points}</span>
            {maxPoints > 0 && <span className="cs-points-bar w-14" aria-hidden><span style={{ width: `${(ranking.total_points / maxPoints) * 100}%` }} /></span>}
          </span>

          <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
        </button>
      </div>
    </div>
  );
}
