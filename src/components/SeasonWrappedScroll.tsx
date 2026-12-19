import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Download, Flame, List, Share2, Swords, TrendingUp, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSeasonWraps } from '@/hooks/useSeasonWraps';
import { useRankings } from '@/hooks/useRankings';
import { awardLeaders, seasonHighlights } from '@/lib/season-wrap';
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

function Chapter({ tone, label, index, id, children }: { tone: number; label: string; index: number; id: string; children: (inView: boolean) => ReactNode }) {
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

type ChapterNavItem = { id: string; label: string };

function ChapterNavigator({ items, year, zh }: { items: ChapterNavItem[]; year: number; zh: boolean }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const jumpFrame = useRef(0);
  const cancelJump = useRef<() => void>(() => {});

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const marker = window.innerHeight * .45;
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let current = atBottom ? items.length - 1 : 0;
      if (!atBottom) items.forEach((item, index) => {
        const section = document.getElementById(item.id);
        if (section && section.getBoundingClientRect().top <= marker) current = index;
      });
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onScroll);
    items.forEach(item => {
      const section = document.getElementById(item.id);
      if (section) observer?.observe(section);
    });
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [items]);

  useEffect(() => () => {
    window.cancelAnimationFrame(jumpFrame.current);
    cancelJump.current();
  }, []);

  const jumpTo = (id: string) => {
    cancelJump.current();
    window.cancelAnimationFrame(jumpFrame.current);
    setOpen(false);
    jumpFrame.current = window.requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      const isLast = items[items.length - 1].id === id;
      const align = (behavior: ScrollBehavior) => target.scrollIntoView({ behavior, block: isLast ? 'end' : 'start' });
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let ready = false;
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
        if (ready) align('instant');
      });
      items.forEach(item => {
        const section = document.getElementById(item.id);
        if (section) observer?.observe(section);
      });
      const stop = () => {
        observer?.disconnect();
        window.removeEventListener('wheel', stop);
        window.removeEventListener('touchstart', stop);
        window.removeEventListener('pointerdown', stop);
        window.removeEventListener('keydown', stop);
        cancelJump.current = () => {};
      };
      window.addEventListener('wheel', stop, { passive: true });
      window.addEventListener('touchstart', stop, { passive: true });
      window.addEventListener('pointerdown', stop, { passive: true });
      window.addEventListener('keydown', stop);
      cancelJump.current = stop;
      jumpFrame.current = window.requestAnimationFrame(() => {
        ready = true;
        align(reduceMotion ? 'auto' : 'smooth');
      });
    });
  };

  return <nav className="wrap-chapter-nav" aria-label={zh ? '年度回顾章节' : 'Wrapped chapters'}>
    <div className="wrap-chapter-progress" role="progressbar" aria-label={zh ? '章节进度' : 'Chapter progress'} aria-valuemin={1} aria-valuemax={items.length} aria-valuenow={active + 1}>
      <span style={{ width: `${((active + 1) / items.length) * 100}%` }} />
    </div>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="wrap-chapter-nav-trigger" aria-label={zh ? `打开章节目录，当前第 ${active + 1} 章：${items[active].label}` : `Open chapters, currently chapter ${active + 1}: ${items[active].label}`}>
          <List size={20} aria-hidden />
          <span className="wrap-chapter-nav-count">{String(active + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
          <span className="wrap-chapter-nav-label">{items[active].label}</span>
          <span className="wrap-chapter-nav-action">{zh ? '目录' : 'Chapters'}<ArrowUpRight size={16} aria-hidden /></span>
        </button>
      </DialogTrigger>
      <DialogContent className="wrap-directory">
        <DialogHeader>
          <DialogTitle className="wrap-directory-title">{year} {zh ? '章节目录' : 'Chapters'}</DialogTitle>
          <DialogDescription className="sr-only">{zh ? '选择章节即可跳转。' : 'Choose a chapter to jump to it.'}</DialogDescription>
        </DialogHeader>
        <ol className="wrap-directory-list">
          {items.map((item, index) => <li key={item.id}>
            <button type="button" aria-current={active === index ? 'location' : undefined} onClick={() => jumpTo(item.id)}>
              <span className="wrap-directory-number">{String(index + 1).padStart(2, '0')}</span>
              <span className="wrap-directory-label">{item.label}</span>
              <ArrowUpRight size={18} aria-hidden />
            </button>
          </li>)}
        </ol>
      </DialogContent>
    </Dialog>
  </nav>;
}

export function SeasonWrappedScroll() {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const { summaries } = useSeasonWraps();
  const { sessions, results } = useRankings();
  const s = summaries[0];
  const [poster, setPoster] = useState<Blob | null>(null);
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!s) return;
    let active = true;
    createSeasonPoster(s, zh).then(b => { if (active) setPoster(b); }).catch(() => {});
    return () => { active = false; };
  }, [s, zh]);
  const h = useMemo(() => s ? seasonHighlights(s.year, s.final_date, sessions, results, s.players[0]?.player_id) : null, [s, sessions, results]);
  if (!s || !h) return null;
  const byId = new Map(s.players.map(p => [p.player_id, p]));
  const champion = s.players[0];
  const streaks = awardLeaders(s.players, 'longest_streak');
  const attendance = awardLeaders(s.players, 'played');
  const dark = h.darkHorse && byId.get(h.darkHorse.player_id);
  const finalists = h.finalists.map(f => byId.get(f.player_id)).filter(Boolean) as typeof s.players;
  const bestNight = h.bestNight && byId.get(h.bestNight.player_id);
  const finalSession = sessions.find(x => x.session_date === s.final_date);
  const next = s.year + 1;
  const share = async () => {
    const text = `${s.year} ${zh ? '羽球人年度回顾' : 'Yuqiuren Wrapped'}\n${s.matches} ${zh ? '场比赛' : 'matches'} · ${s.players.length} ${zh ? '位球友' : 'players'}\n${s.players.slice(0, 5).map((p, i) => `#${i + 1} ${p.name} · ${p.points} ${zh ? '积分' : 'pts'}`).join('\n')}\nhttps://www.yuqiuren.fun`;
    try {
      if (navigator.share) await navigator.share({ title: `${s.year} Wrapped`, text });
      else { await navigator.clipboard.writeText(text); setMessage(zh ? '回顾已复制，可分享到球友群。' : 'Recap copied. Paste it into your group chat.'); }
    } catch (e) { if ((e as DOMException).name !== 'AbortError') setMessage(zh ? '暂时无法分享，可以先保存海报。' : 'Sharing unavailable. Save the poster instead.'); }
  };
  const chapters: { tone: number; label: string; id: string; render: (on: boolean) => ReactNode }[] = [
    { tone: 5, id: 'wrapped', label: zh ? '年度回顾' : 'Wrapped', render: on => <>
      <R d={1}><h1 className="wrap-headline">{zh ? <>羽球人<br />{s.year}<br /><span className="wrap-hl">年度回顾</span></> : <>YUQIUREN<br />{s.year}<br />WRAPPED</>}</h1></R>
      <R d={2}><div className="wrap-summary-grid"><div><strong><Num on={on} value={s.matches} /></strong><span>{zh ? '场比赛' : 'MATCHES'}</span></div><div><strong><Num on={on} value={s.players.length} /></strong><span>{zh ? '位球友' : 'PLAYERS'}</span></div></div></R>
      <R d={3}><span className="wrap-scroll-cue" aria-hidden><ArrowDown size={22} /></span></R>
    </> },
    { tone: 0, id: 'season-champion', label: zh ? '年度总冠军' : 'Season champion', render: on => <>
      <R d={1}><h2 className="wrap-headline">{zh ? <>这一年，<br />站上<span className="wrap-hl">巅峰</span></> : <>A YEAR.<br />A CHAMPION.</>}</h2></R>
      {champion && <><R d={2}><div className="wrap-champion"><Portrait player={champion} large /><div><Trophy className="mb-2" size={28} /><p className="wrap-player-name">{champion.name}</p></div></div></R>
      <R d={3}><div className="wrap-metric"><Num on={on} value={champion.points} /><span>{zh ? '积分' : 'POINTS'}</span></div><p className="wrap-substat">{champion.titles} {zh ? '次夺冠' : 'titles'} · {champion.played} {zh ? '场出赛' : 'played'}</p></R></>}
    </> },
    { tone: 1, id: 'top-five', label: zh ? '年度五强' : 'Top five', render: () => <>
      <R d={1}><h2 className="wrap-headline">{zh ? <>高手过招。<br /><span className="wrap-hl">五强</span>登场。</> : <>THE TOP<br />OF THE GAME.</>}</h2></R>
      <ol className="wrap-leaderboard">{s.players.slice(0, 5).map((p, i) => <R key={p.player_id} d={i + 2}><li><span className="wrap-position">{i + 1}</span><Portrait player={p} /><span className="min-w-0 flex-1 font-bold break-words">{p.name}</span><span className="wrap-row-points">{p.points}<small>{zh ? '积分' : 'PTS'}</small></span></li></R>)}</ol>
    </> },
    ...(dark && h.darkHorse ? [{ tone: 6, id: 'dark-horse', label: zh ? '年度黑马' : 'Dark horse', render: (on: boolean) => <>
      <R d={1}><TrendingUp className="wrap-feature-icon" /><h2 className="wrap-headline">{zh ? <>后半季，<br /><span className="wrap-hl">越打越好</span></> : <>THE SECOND<br />HALF SURGE.</>}</h2></R>
      <R d={2}><div className="wrap-champion"><Portrait player={dark} large /><p className="wrap-player-name">{dark.name}</p></div></R>
      <R d={3}><div className="wrap-metric">+<Num on={on} value={h.darkHorse!.gain} /><span>{zh ? '积分' : 'POINTS'}</span></div><p className="wrap-substat">{zh ? '上半季' : 'First half'} {h.darkHorse!.first} → {zh ? '下半季' : 'second half'} {h.darkHorse!.second}</p></R>
    </> }] : []),
    { tone: 2, id: 'longest-streak', label: zh ? '最长连冠' : 'Longest title streak', render: on => <>
      <R d={1}><Flame className="wrap-feature-icon" /><h2 className="wrap-headline">{zh ? <>连冠不停，<br /><span className="wrap-hl">越打越顺</span></> : <>TOO HOT<br />TO STOP.</>}</h2></R>
      <R d={2}><div className="wrap-metric"><Num on={on} value={streaks[0]?.longest_streak ?? 0} /><span>{zh ? '连冠' : 'IN A ROW'}</span></div></R>
      <R d={3}><div className="wrap-award-names">{streaks.map(p => <div key={p.player_id}><Portrait player={p} /><span>{p.name}</span></div>)}</div></R>
    </> },
    { tone: 3, id: 'attendance', label: zh ? '年度全勤' : 'Attendance award', render: on => <>
      <R d={1}><h2 className="wrap-headline">{zh ? <>风雨无阻，<br /><span className="wrap-hl">场场都到</span></> : <>RAIN OR SHINE.<br />ALWAYS HERE.</>}</h2></R>
      <R d={2}><div className="wrap-metric"><Num on={on} value={attendance[0]?.played ?? 0} /><span>/ {s.matches} {zh ? '场' : 'MATCHES'}</span></div></R>
      <R d={3}><div className="wrap-award-names">{attendance.map(p => <div key={p.player_id}><Portrait player={p} /><span>{p.name}</span></div>)}</div></R>
    </> },
    ...(finalists.length ? [{ tone: 7, id: 'finals-regular', label: zh ? '决赛常客' : 'Finals regular', render: (on: boolean) => <>
      <R d={1}><Swords className="wrap-feature-icon" /><h2 className="wrap-headline">{zh ? <>决赛场上，<br /><span className="wrap-hl">常见身影</span></> : <>A REGULAR<br />IN THE FINALS.</>}</h2></R>
      <R d={2}><div className="wrap-metric"><Num on={on} value={h.finalists[0].count} /><span>{zh ? '次打进决赛' : 'FINAL APPEARANCES'}</span></div></R>
      <R d={3}><div className="wrap-award-names">{finalists.map(p => <div key={p.player_id}><Portrait player={p} /><span>{p.name}</span></div>)}</div></R>
    </> }] : []),
    { tone: 1, id: 'season-records', label: zh ? '年度纪录' : 'Season records', render: () => <>
      <R d={1}><h2 className="wrap-headline">{zh ? <>写进<br /><span className="wrap-hl">纪录簿</span></> : <>FOR THE<br />RECORD BOOKS.</>}</h2></R>
      <div className="wrap-milestones">
        {h.biggestTurnout && <R d={2}><div><strong>{h.biggestTurnout.count}</strong><span>{zh ? '人同场｜全年最多人的一场' : 'players｜busiest match of the year'} · {h.biggestTurnout.date}</span></div></R>}
        {bestNight && h.bestNight && <R d={3}><div><strong>{h.bestNight.points}</strong><span>{zh ? '分｜单场最高积分' : 'points｜best single-match score'} · {bestNight.name} · {h.bestNight.date}</span></div></R>}
        <R d={4}><div><strong>{s.players.length}</strong><span>{zh ? '位球友，一起打过这一年' : 'players shared this year'}</span></div></R>
      </div>
    </> },
    { tone: 0, id: 'final-match', label: zh ? '年度收官' : 'The final match', render: () => <>
      <R d={1}><h2 className="wrap-headline">{zh ? <>恭喜，<br />{s.year} <span className="wrap-hl">圆满收官！</span></> : <>CONGRATS.<br />{s.year} IS A WRAP!</>}</h2></R>
      <R d={2}><p className="wrap-cutoff">{zh ? '年度最后一场' : 'FINAL MATCH'} · {s.final_date}</p>{finalSession && <div className="mt-4"><FinalPhotos sessionId={finalSession.id} zh={zh} stack /></div>}</R>
      <R d={3}><div className="wrap-actions"><button type="button" onClick={share}><Share2 size={18} />{zh ? '分享回顾' : 'Share recap'}</button><button type="button" disabled={!poster} onClick={async () => { if (!poster) return; try { await deliverSeasonPoster(poster, `yuqiuren-${s.year}-wrapped.png`); } catch { setMessage(zh ? '保存失败，请重试。' : 'Could not save. Please retry.'); } }}><Download size={18} />{zh ? '保存海报' : 'Save poster'}</button></div>
      <p className="wrap-status" role="status">{message}</p></R>
    </> },
    { tone: 4, id: 'next-year', label: zh ? `${next} 未完待续` : `${next} to be continued`, render: () => <>
      <R d={1}><h2 className="wrap-headline">{zh ? <>{next}，<br /><span className="wrap-hl">未完待续……</span></> : <>{next}.<br />TO BE CONTINUED…</>}</h2></R>
      <R d={2}><p className="wrap-substat">{zh ? '明年球场见。' : 'See you on court next year.'}</p>
      <Link to="/rankings" className="wrap-cta">{zh ? '查看完整积分榜' : 'See full standings'}<ArrowRight size={18} aria-hidden /></Link></R>
    </> },
  ];
  return <div aria-label={`${s.year} ${zh ? '年度回顾' : 'Wrapped'}`} role="region">
    <ChapterNavigator items={chapters} year={s.year} zh={zh} />
    {chapters.map((c, i) => <Chapter key={c.id} id={c.id} tone={c.tone} index={i} label={c.label}>{c.render}</Chapter>)}
  </div>;
}
