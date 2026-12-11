import { useRef } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { Dialog, DialogPortal, DialogOverlay, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { RankingAvatar, RankingBadge } from '@/components/RankingAvatar';
import { StreakFlame } from '@/components/StreakFlame';
import { PlayerPointsBreakdown } from '@/components/PlayerPointsBreakdown';
import { useLanguage } from '@/contexts/LanguageContext';
import { getAveragePoints, getWinRate } from '@/lib/ranking-display';
import type { PlayerRanking } from '@/types/ranking';

export function PlayerDetailsSheet({ ranking, onClose, onRestoreFocus }: {
  ranking: PlayerRanking | null;
  onClose: () => void;
  onRestoreFocus: () => void;
}) {
  const { language } = useLanguage();
  const isZh = language === 'zh';
  const swipeStart = useRef<number | null>(null);
  return (
    <Dialog open={!!ranking} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content className="cs-player-sheet" onCloseAutoFocus={(event) => { event.preventDefault(); onRestoreFocus(); }}>
          {ranking && <>
            <div className="cs-sheet-grip md:hidden" onPointerDown={(event) => {
              swipeStart.current = event.clientY;
              event.currentTarget.setPointerCapture(event.pointerId);
            }} onPointerUp={(event) => {
              if (swipeStart.current !== null && event.clientY - swipeStart.current > 70) onClose();
              swipeStart.current = null;
            }} onPointerCancel={() => { swipeStart.current = null; }} aria-hidden><span /></div>
            <div className="flex items-center gap-3 border-b border-border px-5 pb-4 pt-3 md:pt-5">
              <RankingAvatar ranking={ranking} className="h-14 w-14" />
              <div className="min-w-0 flex-1">
                <DialogTitle className="pr-8 text-xl leading-tight">{ranking.player_name}</DialogTitle>
                <div className="mt-2 flex items-center gap-2"><RankingBadge rank={ranking.rank} /><StreakFlame playerId={ranking.player_id} /></div>
              </div>
              <DialogClose className="absolute right-3 top-4 flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted" aria-label={isZh ? '关闭球员明细' : 'Close player details'}><X className="h-5 w-5" /></DialogClose>
            </div>
            <DialogDescription className="sr-only">{isZh ? '球员统计及每场比赛的基础分、连冠奖励和总分' : 'Player statistics and base points, streak bonus and total for each match'}</DialogDescription>
            <div className="cs-sheet-scroll">
              <dl className="mb-5 grid grid-cols-2 gap-x-4 gap-y-4 rounded-xl bg-muted/40 p-4">
                {[
                  [isZh ? '出赛场数' : 'Matches played', ranking.sessions_played],
                  [isZh ? '冠军次数' : 'Titles won', ranking.championships],
                  [isZh ? '夺冠率' : 'Title rate', `${getWinRate(ranking)}%`],
                  [isZh ? '场均积分' : 'Points per match', getAveragePoints(ranking)],
                ].map(([label, value]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 text-xl font-bold tabular-nums">{value}</dd></div>)}
              </dl>
              <PlayerPointsBreakdown playerId={ranking.player_id} scrollWithin={false} />
            </div>
          </>}
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}