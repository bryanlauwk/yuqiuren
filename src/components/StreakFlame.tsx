import { Flame } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useRankings } from '@/hooks/useRankings';
import { getCurrentStreak } from '@/lib/streak';

/** Shows 🔥N when the player has won the last 2+ club sessions in a row. */
export function StreakFlame({ playerId, label = false }: { playerId: string; label?: boolean }) {
  const { sessions, results } = useRankings();
  const { language } = useLanguage();
  const streak = getCurrentStreak(playerId, sessions, results);
  if (streak < 2) return null;
  const text = language === 'zh' ? `${streak} 连冠` : `${streak} in a row`;
  return (
    <span className="cs-flame" aria-label={text} title={text}>
      <Flame className="h-3.5 w-3.5 fill-current" aria-hidden />{label ? text : streak}
    </span>
  );
}
