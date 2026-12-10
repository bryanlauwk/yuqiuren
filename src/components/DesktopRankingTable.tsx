import { Fragment, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PlayerPointsBreakdown } from '@/components/PlayerPointsBreakdown';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { getWinRate } from '@/lib/ranking-display';
import { StreakFlame } from '@/components/StreakFlame';
import { RankDelta } from '@/components/RankDelta';
import { RankingAvatar, RankingBadge } from '@/components/RankingAvatar';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { PlayerRanking } from '@/types/ranking';

interface DesktopRankingTableProps {
  rankings: PlayerRanking[];
  onAvatarClick?: (avatarUrl: string, playerName: string) => void;
  primaryMetric?: 'points' | 'winRate';
  showRankDelta?: boolean;
  maxPoints?: number;
}

export function DesktopRankingTable({ rankings, onAvatarClick, primaryMetric = 'points', showRankDelta = true, maxPoints = 0 }: DesktopRankingTableProps) {
  const { language } = useLanguage();
  const isZh = language === 'zh';
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <Table className="cs-standings">
      <TableCaption className="sr-only">{isZh ? '联赛积分榜' : 'League standings'}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">{isZh ? '排名' : 'Rank'}</TableHead>
          <TableHead scope="col">{isZh ? '球员' : 'Player'}</TableHead>
          <TableHead scope="col">{isZh ? '出赛' : 'Played'}</TableHead>
          <TableHead scope="col">{isZh ? '冠军' : 'Titles'}</TableHead>
          <TableHead scope="col" aria-sort={primaryMetric === 'winRate' ? 'descending' : undefined}>{isZh ? '夺冠率' : 'Title %'}</TableHead>
          <TableHead scope="col" aria-sort={primaryMetric === 'points' ? 'descending' : undefined}>{isZh ? '积分' : 'Points'}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rankings.map((ranking) => (
          <Fragment key={ranking.player_id}>
          <TableRow className={'cursor-pointer'} onClick={() => setOpenId(openId === ranking.player_id ? null : ranking.player_id)} aria-expanded={openId === ranking.player_id}>
            <TableCell><RankingBadge rank={ranking.rank} /></TableCell>
            <TableCell>
              <div className="flex min-w-0 items-center gap-3">
                <RankingAvatar ranking={ranking} onAvatarClick={onAvatarClick} />
                <div className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2"><span className="break-words text-base font-semibold">{ranking.player_name}</span><StreakFlame playerId={ranking.player_id} /></span>
                  {showRankDelta && <span className="mt-1 flex"><RankDelta ranking={ranking} /></span>}
                </div>
              </div>
            </TableCell>
            <TableCell className="text-muted-foreground">{ranking.sessions_played}</TableCell>
            <TableCell className="text-muted-foreground">{ranking.championships}</TableCell>
            <TableCell><span className={cn(primaryMetric === 'winRate' ? 'text-xl font-bold text-primary' : 'text-muted-foreground')}>{getWinRate(ranking)}%</span></TableCell>
            <TableCell><span className="text-xl font-bold">{ranking.total_points}</span><ChevronDown className={cn('ml-2 inline h-4 w-4 text-muted-foreground transition-transform', openId === ranking.player_id && 'rotate-180')} aria-hidden />{maxPoints > 0 && <span className="cs-points-bar" aria-hidden><span style={{ width: `${(ranking.total_points / maxPoints) * 100}%` }} /></span>}</TableCell>
          </TableRow>
          {openId === ranking.player_id && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={6} className="bg-muted/30"><PlayerPointsBreakdown playerId={ranking.player_id} /></TableCell>
            </TableRow>
          )}
          </Fragment>
        ))}
      </TableBody>
    </Table>
  );
}
