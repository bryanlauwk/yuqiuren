import { useLanguage } from '@/contexts/LanguageContext';
import { useRankings } from '@/hooks/useRankings';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { formatSessionDate } from '@/lib/session-date';
import { useSeasonWraps } from '@/hooks/useSeasonWraps';
import { SeasonWrappedStory } from '@/components/SeasonWrappedStory';

export function ArenaHero() {
  const { language } = useLanguage();
  const { sessions, players, loading } = useRankings();
  const isZh = language === 'zh';
  const { summaries } = useSeasonWraps();
  const wrap = summaries[0];
  const [wrapOpen, setWrapOpen] = useState(false);
  const stats = [
    { value: loading ? '—' : players.length, label: isZh ? '位球员' : 'players' },
    { value: loading ? '—' : sessions.length, label: isZh ? '场比赛' : 'matches' },
    { value: loading || !sessions[0] ? '—' : formatSessionDate(sessions[0].session_date, language, true), label: isZh ? '上期比赛' : 'last match' },
  ];

  return (
    <section className="cs-hero cs-shell" aria-labelledby="standings-title">
      <img className="cs-hero-art" src="/courtside-hero.webp" alt="" aria-hidden="true" width="1600" height="533" {...{ fetchpriority: 'high' }} />
      <div className="cs-hero-content">
        <div className="cs-hero-heading">
          <h1 id="standings-title" className="cs-title cs-hero-title">{isZh ? '2026 联赛积分榜' : '2026 League Standings'}</h1>
          <dl className="cs-hero-stats">
            {stats.map((s) => (
              <div key={s.label}><dt className="cs-hero-stat-label">{s.label}</dt><dd className="cs-hero-stat-value">{s.value}</dd></div>
            ))}
          </dl>
          {wrap && <button type="button" className="cs-hero-wrap" onClick={() => setWrapOpen(true)} aria-label={`${wrap.year} Wrapped`}>
            <span aria-hidden className="cs-hero-wrap-year">{wrap.year}</span>WRAPPED<ArrowUpRight className="h-4 w-4" aria-hidden />
          </button>}
        </div>
        <div className="cs-hero-note">
          <p className="cs-hero-quote" lang={isZh ? 'zh-CN' : 'en'}>
            <span>{isZh ? '同一片球场' : 'Same court.'}</span>
            <span>{isZh ? '更好的我们' : 'Better together.'}</span>
          </p>
        </div>
      </div>
      <SeasonWrappedStory summary={wrapOpen ? wrap : undefined} zh={isZh} onClose={() => setWrapOpen(false)} />
    </section>
  );
}
