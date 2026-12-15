import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Play } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useRankings } from '@/hooks/useRankings';
import { useAllHighlights } from '@/hooks/useHighlights';
import { HighlightsGallery } from '@/components/HighlightsGallery';
import { MatchPhotos } from '@/components/MatchPhotos';
import { formatSessionDate } from '@/lib/session-date';
import { parseYouTubeId } from '@/lib/youtube';

export function LatestSessionCard() {
  const { language } = useLanguage();
  const isZh = language === 'zh';
  const { sessions, loading } = useRankings();
  const { highlights } = useAllHighlights();
  const [galleryOpen, setGalleryOpen] = useState(false);
  const latest = sessions[0];
  const sessionHighlights = highlights.filter((h) => h.session_id === latest?.id && parseYouTubeId(h.youtube_url));

  if (loading) return <div className="cs-panel h-80 animate-pulse" aria-label={isZh ? '正在加载上期比赛' : 'Loading last match'} />;
  if (!latest) return null;
  const dateLabel = formatSessionDate(latest.session_date, language);

  return (
    <aside className="min-w-0 lg:sticky lg:top-[108px]" aria-labelledby="latest-session-title">
      <div className="cs-panel overflow-hidden p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="latest-session-title" className="text-base font-semibold">{isZh ? '上期比赛' : 'Last match'}</h2>
          <CalendarDays className="h-4 w-4 text-muted-foreground" aria-hidden />
        </div>
        <p className="mt-3 text-3xl font-bold tracking-tight"><time dateTime={latest.session_date}>{formatSessionDate(latest.session_date, language, true)}</time></p>
        {latest.name && <p className="mt-2 break-words text-sm text-muted-foreground">{latest.name}</p>}

        <div className="mt-5"><MatchPhotos sessionId={latest.id} dateLabel={dateLabel} /></div>
        {sessionHighlights.length > 0 ? (
          <button type="button" className="cs-action mt-4 w-full" onClick={() => setGalleryOpen(true)}><Play className="h-4 w-4 fill-current" aria-hidden />{isZh ? '查看精彩片段' : 'Watch highlights'}<ArrowRight className="h-4 w-4" aria-hidden /></button>
        ) : (
          <Link className="cs-action mt-4 w-full" to="/history">{isZh ? '查看比赛记录' : 'View match history'}<ArrowRight className="h-4 w-4" aria-hidden /></Link>
        )}
      </div>
      <HighlightsGallery open={galleryOpen} onClose={() => setGalleryOpen(false)} highlights={sessionHighlights} sessionLabel={dateLabel} />
    </aside>
  );
}
