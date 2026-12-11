import { Crown } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useRankings } from '@/hooks/useRankings';
import { RankingAvatar } from '@/components/RankingAvatar';
import { StreakFlame } from '@/components/StreakFlame';

export function ChampionSpotlight() {
  const { sessions, results, rankings } = useRankings();
  const { language } = useLanguage();
  const latest = sessions[0];
  if (!latest) return null;
  const champs = results
    .filter((r) => r.session_id === latest.id && r.result_type === 'champion')
    .map((r) => rankings.find((p) => p.player_id === r.player_id))
    .filter(Boolean);
  if (champs.length === 0) return null;
  return (
    <div className="cs-spotlight">
      <p className="cs-spotlight-kicker"><Crown className="h-3.5 w-3.5" aria-hidden />{language === 'zh' ? '上期冠军' : 'Last champions'}</p>
      <ul className="cs-spotlight-list mt-2 flex flex-wrap gap-x-5 gap-y-3">
        {champs.map((c) => (
          <li key={c!.player_id} className="flex items-center gap-2.5">
            <RankingAvatar ranking={c!} className="h-11 w-11 border-2 border-accent" />
            <span className="min-w-0">
              <span className="block text-base font-bold leading-tight">{c!.player_name}</span>
              <StreakFlame playerId={c!.player_id} label />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
