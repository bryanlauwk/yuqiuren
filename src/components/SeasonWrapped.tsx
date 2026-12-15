import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useSeasonWraps } from '@/hooks/useSeasonWraps';
import { useLanguage } from '@/contexts/LanguageContext';
import { SeasonWrappedStory } from '@/components/SeasonWrappedStory';

export function SeasonWrapped() {
  const { summaries, error, refetch } = useSeasonWraps();
  const { language } = useLanguage();
  const zh = language === 'zh';
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const selected = summaries.find(s => s.year === selectedYear);
  if (error) return <button type="button" className="min-h-11 text-sm text-destructive" onClick={() => refetch()}>{zh ? '年度回顾加载失败，重试' : 'Year recap unavailable. Retry'}</button>;
  if (!summaries.length) return null;
  return <>
    <div className="space-y-3">{summaries.map(s => <button type="button" key={s.year} className="wrap-entry" onClick={() => setSelectedYear(s.year)} aria-label={`${s.year} Wrapped`}>
      <span className="wrap-entry-orbit" aria-hidden />
      <span className="relative z-10 block text-xs font-extrabold tracking-widest">羽球人 / {zh ? '年度回顾' : 'SEASON RECAP'}</span>
      <span className="relative z-10 block font-display text-6xl mt-4">{s.year}</span>
      <span className="relative z-10 block font-display text-4xl">WRAPPED<span aria-hidden className="inline-block ml-3"><ArrowUpRight className="h-8 w-8" /></span></span>
      <span className="relative z-10 block mt-4 text-sm font-semibold">{s.matches} {zh ? '场比赛，一年的热爱。' : 'matches. One unforgettable year.'}</span>
    </button>)}</div>
    <SeasonWrappedStory summary={selected} zh={zh} onClose={() => setSelectedYear(null)} />
  </>;
}
