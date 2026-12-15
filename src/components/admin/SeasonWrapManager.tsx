import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSeasonWraps } from '@/hooks/useSeasonWraps';
import { canWrapYear } from '@/lib/season-wrap';
import type { TournamentSession, SessionResult } from '@/types/ranking';
import { Button } from '@/components/ui/button';

export function SeasonWrapManager({ sessions, results }: { sessions: TournamentSession[]; results: SessionResult[] }) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const [params, setParams] = useSearchParams();
  const year = Number(params.get('wrapYear') || new Date().getFullYear());
  const { selections, save, reopen, error, selectionsError } = useSeasonWraps();
  const years = [...new Set([2026, new Date().getFullYear(), new Date().getFullYear() + 1, ...sessions.map(s => Number(s.session_date.slice(0, 4)))])].sort((a,b) => b-a);
  const saved = selections.find(s => s.year === year);
  const selected = params.get('wrapMatch') ?? saved?.final_session_id ?? '';
  const matches = sessions.filter(s => Number(s.session_date.slice(0, 4)) === year);
  const busy = save.isPending || reopen.isPending;
  const change = (key: string, value: string) => setParams(prev => { const next = new URLSearchParams(prev); next.set(key, value); if (key === 'wrapYear') next.delete('wrapMatch'); return next; });
  return <section className="rounded-xl border border-border bg-card p-5 space-y-4 lg:col-span-2" aria-labelledby="season-wrap-admin">
    <h2 id="season-wrap-admin" className="font-bold text-lg">{zh ? '年度收官' : 'Year-end wrap-up'}</h2>
    <div className="flex flex-wrap gap-3 items-end">
      <label className="space-y-1 text-sm font-semibold">{zh ? '年份' : 'Year'}<select aria-label={zh ? '年份' : 'Year'} className="block h-11 rounded border border-border bg-background px-3" value={year} onChange={e => change('wrapYear',e.target.value)}>{years.map(y => <option key={y}>{y}</option>)}</select></label>
      <label className="space-y-1 text-sm font-semibold flex-1 min-w-[200px]">{zh ? '年度最后一场' : 'Final match of the year'}<select aria-label={zh ? '年度最后一场' : 'Final match of the year'} className="block w-full h-11 rounded border border-border bg-background px-3" value={selected} onChange={e => change('wrapMatch',e.target.value)}><option value="">{zh ? '选择比赛' : 'Choose a match'}</option>{matches.map(s => <option key={s.id} value={s.id}>{s.session_date}{s.name ? ` · ${s.name}` : ''}{!results.some(r => r.session_id === s.id) ? (zh ? '（未录入成绩）' : ' (no results)') : ''}</option>)}</select></label>
      <Button disabled={busy || !!error || !!selectionsError || !canWrapYear(year, selected, sessions, results)} onClick={async () => {
        if (!confirm(zh ? `以此场比赛结束 ${year} 年度并展示年度回顾？仅统计当年截至此场的成绩；更晚场次不计入。` : `Wrap ${year} through this match and show the recap? Only this year's results through the selected date count; later matches are excluded.`)) return;
        try { await save.mutateAsync({ year, finalId: selected }); toast.success(zh ? `${year} 年度回顾已展示` : `${year} Wrapped is now visible`); } catch (err) { toast.error(err instanceof Error ? err.message : 'Could not wrap year'); }
      }}>{busy ? (zh ? '保存中…' : 'Saving…') : (zh ? `展示 ${year} 年度回顾` : `Show ${year} Wrapped`)}</Button>
      {saved && <Button variant="outline" disabled={busy} onClick={async () => {
        if (!confirm(zh ? '隐藏年度回顾并重新开放本年度？比赛成绩不会删除。' : 'Hide the recap and reopen this year? Match results will not be deleted.')) return;
        try { await reopen.mutateAsync(year); toast.success(zh ? '年度回顾已隐藏' : 'Year reopened'); } catch { toast.error('Could not reopen year'); }
      }}>{zh ? '重新开放年度' : 'Reopen year'}</Button>}
    </div>
    <p className="text-sm text-muted-foreground">{zh ? '不会锁定或删除比赛成绩；后续修改已计入场次的成绩会更新年度回顾。' : 'Match results remain editable. Corrections to included matches update the recap.'}</p>
    {(error || selectionsError) && <p role="alert" className="text-destructive">{zh ? '年度资料加载失败，请刷新重试。' : 'Could not load season settings. Reload to retry.'}</p>}
  </section>;
}
