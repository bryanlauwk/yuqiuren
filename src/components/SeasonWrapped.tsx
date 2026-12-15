import { useState } from 'react';
import { Trophy, ArrowRight, Flame, Users } from 'lucide-react';
import { useSeasonWraps } from '@/hooks/useSeasonWraps';
import { useLanguage } from '@/contexts/LanguageContext';
import { awardLeaders, type SeasonSummary } from '@/lib/season-wrap';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export function SeasonWrapped() {
  const { summaries, error, refetch } = useSeasonWraps();
  const { language } = useLanguage();
  const zh = language === 'zh';
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const selected = summaries.find(s => s.year === selectedYear);
  if (error) return <button type="button" className="min-h-11 text-sm text-destructive" onClick={() => refetch()}>{zh ? '年度回顾加载失败，重试' : 'Year recap unavailable. Retry'}</button>;
  if (!summaries.length) return null;
  return <>
    <div className="space-y-3">{summaries.map(s => <button type="button" key={s.year} className="cs-panel w-full text-left p-5 border-accent/60 flex items-center gap-4" onClick={() => setSelectedYear(s.year)} aria-label={`${s.year} Wrapped`}>
      <Trophy className="h-9 w-9 text-primary shrink-0" />
      <span className="min-w-0 flex-1"><span className="block text-2xl font-extrabold">{s.year} {zh ? '年度回顾' : 'Wrapped'}</span><span className="block mt-1 text-sm text-muted-foreground truncate">{s.players[0]?.name ?? '—'} · {s.matches} {zh ? '场比赛' : 'matches'}</span></span><ArrowRight className="h-5 w-5 shrink-0" />
    </button>)}</div>
    <Dialog open={!!selected} onOpenChange={open => !open && setSelectedYear(null)}><DialogContent className="courtside max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl w-[calc(100%-2rem)]">
      {selected && <WrappedDetails summary={selected} zh={zh} />}
    </DialogContent></Dialog>
  </>;
}
function WrappedDetails({ summary: s, zh }: { summary: SeasonSummary; zh: boolean }) {
  const champions = s.players.slice(0, 3);
  const attendance = awardLeaders(s.players, 'played');
  const streaks = awardLeaders(s.players, 'longest_streak');
  return <>
    <DialogTitle className="text-3xl font-extrabold pr-6">{s.year} {zh ? '年度回顾' : 'Wrapped'}</DialogTitle>
    <DialogDescription>{zh ? '收官比赛' : 'Final match'} · {s.final_date}</DialogDescription>
    <div className="rounded-xl bg-accent text-accent-foreground p-5 text-center"><Trophy className="h-8 w-8 mx-auto mb-2" /><p className="text-xs font-semibold uppercase tracking-widest">{zh ? '年度积分冠军' : 'Season points leader'}</p><p className="text-3xl font-extrabold mt-2 break-words">{champions[0]?.name ?? '—'}</p><p className="font-bold mt-2">{champions[0]?.points ?? 0} {zh ? '积分' : 'points'}</p></div>
    <div className="grid grid-cols-2 gap-3 text-center"><div className="rounded-lg bg-secondary p-3"><p className="text-2xl font-extrabold">{s.matches}</p><p className="text-sm text-muted-foreground">{zh ? '场比赛' : 'Matches'}</p></div><div className="rounded-lg bg-secondary p-3"><p className="text-2xl font-extrabold">{s.players.length}</p><p className="text-sm text-muted-foreground">{zh ? '出赛球员' : 'Players'}</p></div></div>
    <ol className="divide-y divide-border">{champions.map((p, i) => <li key={p.player_id} className="flex items-center gap-3 py-3"><span className="font-extrabold text-primary">#{i + 1}</span>{p.avatar_url && <img src={p.avatar_url} alt="" className="h-10 w-10 rounded-full object-cover" />}<span className="flex-1 font-bold min-w-0 break-words">{p.name}</span><span className="font-extrabold tabular-nums">{p.points} <span className="text-xs font-normal">{zh ? '分' : 'pts'}</span></span></li>)}</ol>
    <div className="rounded-xl border border-border p-4 space-y-4">
      <div><h3 className="flex gap-2 items-center font-semibold"><Flame className="h-4 w-4 text-primary" />{zh ? '最长连冠' : 'Longest title streak'}</h3><p className="mt-1 break-words">{streaks.map(p => p.name).join(' · ') || '—'} <strong className="ml-2">{streaks[0]?.longest_streak ?? 0}</strong></p></div>
      <div><h3 className="flex gap-2 items-center font-semibold"><Users className="h-4 w-4 text-primary" />{zh ? '出赛之星' : 'Attendance stars'}</h3><p className="mt-1 break-words">{attendance.map(p => p.name).join(' · ') || '—'} <strong>{attendance[0]?.played ?? 0}</strong> {zh ? '场' : 'matches'}</p></div>
    </div>
  </>;
}
