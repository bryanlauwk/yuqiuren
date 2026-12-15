import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDown, Download, Flame, Share2, Trophy } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSeasonWraps } from '@/hooks/useSeasonWraps';
import { useRankings } from '@/hooks/useRankings';
import { awardLeaders } from '@/lib/season-wrap';
import { createSeasonPoster, deliverSeasonPoster } from '@/lib/season-poster';
import { CountUp, FinalPhotos, Portrait } from '@/components/SeasonWrappedStory';

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); o.disconnect(); } }, { threshold: 0.15 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return { ref, inView };
}

function Chapter({ tone, label, index, id, children }: { tone: number; label: string; index: number; id?: string; children: (inView: boolean) => ReactNode }) {
  const { ref, inView } = useInView<HTMLElement>();
  return <section id={id} ref={ref} aria-label={label} className={`wrap-scroll-section wrap-tone-${tone} ${inView ? 'in-view' : ''}`}>
    <div className="wrap-decoration" aria-hidden><span /><span /><span /></div>
    <div className="wrap-chapter">
      <R><p className="wrap-kicker">{String(index + 1).padStart(2, '0')} / {label}</p></R>
      {children(inView)}
    </div>
  </section>;
}

function R({ d = 0, children }: { d?: number; children: ReactNode }) {
  return <div className="wrap-reveal" style={{ '--d': d } as CSSProperties}>{children}</div>;
}

const Num = ({ on, value }: { on: boolean; value: number }) => on ? <CountUp value={value} /> : <span>0</span>;

export function SeasonWrappedScroll() {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const { summaries } = useSeasonWraps();
  const { sessions } = useRankings();
  const s = summaries[0];
  const [poster, setPoster] = useState<Blob | null>(null);
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!s) return;
    let active = true;
    createSeasonPoster(s, zh).then(b => { if (active) setPoster(b); }).catch(() => {});
    return () => { active = false; };
  }, [s, zh]);
  if (!s) return null;
  const champion = s.players[0];
  const streaks = awardLeaders(s.players, 'longest_streak');
  const attendance = awardLeaders(s.players, 'played');
  const finalSession = sessions.find(x => x.session_date === s.final_date);
  const labels = zh ? ['年度积分冠军', '年度前五', '最长连冠', '出赛之星', '我们的这一年'] : ['Season points leader', 'The top five', 'Longest title streak', 'Attendance stars', 'Our year'];
  const share = async () => {
    const text = `${s.year} ${zh ? '羽球人年度回顾' : 'Yuqiuren Wrapped'}\n${s.matches} ${zh ? '场比赛' : 'matches'} · ${s.players.length} ${zh ? '位球员' : 'players'}\n${s.players.slice(0, 5).map((p, i) => `#${i + 1} ${p.name} · ${p.points} ${zh ? '积分' : 'pts'}`).join('\n')}\nhttps://www.yuqiuren.fun`;
    try {
      if (navigator.share) await navigator.share({ title: `${s.year} Wrapped`, text });
      else { await navigator.clipboard.writeText(text); setMessage(zh ? '战报已复制，可贴到群聊。' : 'Recap copied. Paste it into your group chat.'); }
    } catch (e) { if ((e as DOMException).name !== 'AbortError') setMessage(zh ? '无法分享，请保存海报。' : 'Sharing unavailable. Save the poster instead.'); }
  };
  const toRankings = () => document.getElementById('rankings-anchor')?.scrollIntoView({ behavior: 'smooth' });

  return <div aria-label={`${s.year} Wrapped`} role="region">
    <Chapter id="wrapped" tone={0} index={0} label={labels[0]}>{on => <>
      <R d={1}><h2 className="wrap-headline">{zh ? <>这一年，<br />站上巅峰。</> : <>A YEAR.<br />A CHAMPION.</>}</h2></R>
      {champion && <>
        <R d={2}><div className="wrap-champion"><Portrait player={champion} large /><div><Trophy className="mb-2" size={28} /><p className="wrap-player-name">{champion.name}</p></div></div></R>
        <R d={3}><div className="wrap-metric"><Num on={on} value={champion.points} /><span>{zh ? '积分' : 'POINTS'}</span></div><p className="wrap-substat">{champion.titles} {zh ? '次夺冠' : 'titles won'} · {champion.played} {zh ? '场出赛' : 'matches played'}</p></R>
      </>}
    </>}</Chapter>
    <Chapter tone={1} index={1} label={labels[1]}>{() => <>
      <R d={1}><h2 className="wrap-headline">{zh ? <>高手过招。<br />五强登场。</> : <>THE TOP<br />OF THE GAME.</>}</h2></R>
      <ol className="wrap-leaderboard">{s.players.slice(0, 5).map((p, i) => <R key={p.player_id} d={i + 2}><li><span className="wrap-position">{i + 1}</span><Portrait player={p} /><span className="min-w-0 flex-1 font-bold break-words">{p.name}</span><span className="wrap-row-points">{p.points}<small>{zh ? '积分' : 'PTS'}</small></span></li></R>)}</ol>
    </>}</Chapter>
    <Chapter tone={2} index={2} label={labels[2]}>{on => <>
      <R d={1}><Flame className="wrap-feature-icon" /><h2 className="wrap-headline">{zh ? <>手感，<br />热到发烫。</> : <>TOO HOT<br />TO STOP.</>}</h2></R>
      <R d={2}><div className="wrap-metric"><Num on={on} value={streaks[0]?.longest_streak ?? 0} /><span>{zh ? '连冠' : 'IN A ROW'}</span></div></R>
      <R d={3}><div className="wrap-award-names">{streaks.map(p => <div key={p.player_id}><Portrait player={p} /><span>{p.name}</span></div>)}</div></R>
    </>}</Chapter>
    <Chapter tone={3} index={3} label={labels[3]}>{on => <>
      <R d={1}><h2 className="wrap-headline">{zh ? <>球场上，<br />总有你。</> : <>ALWAYS<br />ON COURT.</>}</h2></R>
      <R d={2}><div className="wrap-metric"><Num on={on} value={attendance[0]?.played ?? 0} /><span>/ {s.matches} {zh ? '场' : 'MATCHES'}</span></div></R>
      <R d={3}><div className="wrap-award-names">{attendance.map(p => <div key={p.player_id}><Portrait player={p} /><span>{p.name}</span></div>)}</div></R>
    </>}</Chapter>
    <Chapter tone={4} index={4} label={labels[4]}>{on => <>
      <R d={1}><h2 className="wrap-headline">{zh ? <>这一年，<br />一起上场。</> : <>OUR COURT.<br />OUR YEAR.</>}</h2></R>
      <R d={2}><div className="wrap-summary-grid"><div><strong><Num on={on} value={s.matches} /></strong><span>{zh ? '场比赛' : 'MATCHES'}</span></div><div><strong><Num on={on} value={s.players.length} /></strong><span>{zh ? '位球员' : 'PLAYERS'}</span></div></div></R>
      <R d={3}>{finalSession && <div className="mt-6"><FinalPhotos sessionId={finalSession.id} zh={zh} /></div>}<p className="wrap-cutoff">{zh ? '收官' : 'THROUGH'} · {s.final_date}</p></R>
      <R d={4}><div className="wrap-actions"><button type="button" onClick={share}><Share2 size={18} />{zh ? '分享战报' : 'Share recap'}</button><button type="button" disabled={!poster} onClick={async () => { if (!poster) return; try { await deliverSeasonPoster(poster, `yuqiuren-${s.year}-wrapped.png`); } catch { setMessage(zh ? '保存失败，请重试。' : 'Could not save. Please retry.'); } }}><Download size={18} />{zh ? '保存海报' : 'Save poster'}</button></div>
      <p className="wrap-status" role="status">{message}</p>
      <a href="#rankings-anchor" className="wrap-cta" onClick={e => { e.preventDefault(); toRankings(); }}>{zh ? '查看完整积分榜' : 'See full standings'}<ArrowDown size={18} aria-hidden /></a></R>
    </>}</Chapter>
  </div>;
}
