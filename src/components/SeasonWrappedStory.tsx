import { useEffect, useRef, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ArrowLeft, ArrowRight, Download, Flame, Pause, Play, RotateCcw, Share2, Trophy, X } from 'lucide-react';
import { Dialog, DialogPortal, DialogOverlay, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { awardLeaders, type SeasonSummary, type WrappedPlayer } from '@/lib/season-wrap';
import { createSeasonPoster, deliverSeasonPoster } from '@/lib/season-poster';
import { useRankings } from '@/hooks/useRankings';
import { useSessionPhotos } from '@/hooks/useSessionPhotos';

export function SeasonWrappedStory({ summary, zh, onClose }: { summary?: SeasonSummary; zh: boolean; onClose: () => void }) {
  const trigger = useRef<HTMLElement | null>(null);
  useEffect(() => { if (summary) trigger.current = document.activeElement as HTMLElement; }, [summary?.year]);
  return <Dialog open={!!summary} onOpenChange={open => !open && onClose()}><DialogPortal><DialogOverlay />
    {summary && <Story key={summary.year} summary={summary} zh={zh} onRestoreFocus={() => trigger.current?.focus({ preventScroll: true })} />}
  </DialogPortal></Dialog>;
}

export function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 950);
      setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span aria-label={String(value)}><span aria-hidden>{shown}</span></span>;
}

export function Portrait({ player, large = false }: { player: WrappedPlayer; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  return <span className={`wrap-portrait ${large ? 'wrap-portrait-large' : ''}`}>
    {player.avatar_url && !failed ? <img src={player.avatar_url} alt="" onError={() => setFailed(true)} /> : <span>{player.name.slice(0, 2)}</span>}
  </span>;
}

export function FinalPhotos({ sessionId, zh, stack = false }: { sessionId: string; zh: boolean; stack?: boolean }) {
  const { photos, error } = useSessionPhotos(sessionId);
  if (error || !photos.length) return null;
  return <div className={stack ? 'wrap-photo-stack' : 'wrap-photo-strip'} aria-label={zh ? '收官合照' : 'Final match photos'}>{photos.map((photo, i) => <img key={photo.id} src={photo.photo_url} alt={`${zh ? '收官合照' : 'Final match photo'} ${i + 1}`} loading="lazy" />)}</div>;
}

function Story({ summary: s, zh, onRestoreFocus }: { summary: SeasonSummary; zh: boolean; onRestoreFocus: () => void }) {
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState('');
  const [poster, setPoster] = useState<Blob | null>(null);
  const [posterError, setPosterError] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const { sessions } = useRankings();
  const finalSession = sessions.find(session => session.session_date === s.final_date);
  const champion = s.players[0];
  const streaks = awardLeaders(s.players, 'longest_streak');
  const attendance = awardLeaders(s.players, 'played');
  const labels = zh ? ['年度总冠军', '年度五强', '最长连冠', '年度全勤', '我们的这一年'] : ['Season champion', 'Top five', 'Longest title streak', 'Attendance award', 'Our year on court'];
  const go = (next: number) => { setSlide(Math.max(0, Math.min(4, next))); setMessage(''); };
  useEffect(() => {
    if (!playing || slide === 4) return;
    const timer = setTimeout(() => setSlide(current => Math.min(4, current + 1)), 8000);
    return () => clearTimeout(timer);
  }, [playing, slide]);
  useEffect(() => {
    let active = true;
    setPoster(null); setPosterError(false);
    createSeasonPoster(s, zh).then(blob => { if (active) setPoster(blob); }).catch(() => { if (active) setPosterError(true); });
    return () => { active = false; };
  }, [s, zh]);
  const share = async () => {
    setPlaying(false);
    const text = `${s.year} ${zh ? '羽球人年度回顾' : 'Yuqiuren Wrapped'}\n${s.matches} ${zh ? '场比赛' : 'matches'} · ${s.players.length} ${zh ? '位球友' : 'players'}\n${s.players.slice(0, 5).map((p, i) => `#${i + 1} ${p.name} · ${p.points} ${zh ? '积分' : 'pts'}`).join('\n')}\nhttps://www.yuqiuren.fun`;
    try {
      if (navigator.share) await navigator.share({ title: `${s.year} Wrapped`, text });
      else { await navigator.clipboard.writeText(text); setMessage(zh ? '回顾已复制，可分享到球友群。' : 'Recap copied. Paste it into your group chat.'); }
    } catch (error) { if ((error as DOMException).name !== 'AbortError') setMessage(zh ? '暂时无法分享，可以先保存海报。' : 'Sharing unavailable. Save the poster instead.'); }
  };
  return <DialogPrimitive.Content className={`wrap-story wrap-tone-${slide}`} onCloseAutoFocus={event => { event.preventDefault(); onRestoreFocus(); }} onKeyDown={event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); go(slide + (event.key === 'ArrowRight' ? 1 : -1)); }
  }}>
    <DialogTitle className="sr-only">{s.year} {zh ? '年度回顾' : 'Wrapped'}</DialogTitle>
    <DialogDescription className="sr-only">{zh ? '五章年度故事。使用前后按钮、左右方向键或横滑切换。' : 'Five season stories. Use previous and next, arrow keys, or swipe to navigate.'}</DialogDescription>
    <div className="wrap-decoration" aria-hidden><span /><span /><span /></div>
    <header className="wrap-header">
      <div className="wrap-segments">{labels.map((label, i) => <button key={label} type="button" aria-label={`${zh ? '跳至' : 'Go to'} ${label}`} aria-current={slide === i ? 'step' : undefined} onClick={() => go(i)}><span className={i <= slide ? 'is-filled' : ''} /></button>)}</div>
      <div className="flex items-center justify-between gap-3"><span className="text-xs font-extrabold tracking-widest">羽球人 / {s.year} WRAPPED</span><div className="flex gap-1">
        <button type="button" className="wrap-icon" aria-label={playing ? (zh ? '暂停故事' : 'Pause stories') : (zh ? '自动播放故事' : 'Play stories')} disabled={slide === 4} onClick={() => setPlaying(!playing)}>{playing && slide < 4 ? <Pause size={18} /> : <Play size={18} />}</button>
        <DialogClose className="wrap-icon" aria-label={zh ? '关闭年度回顾' : 'Close Wrapped'}><X size={22} /></DialogClose>
      </div></div>
    </header>
    <div className="wrap-stage" onTouchStart={event => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }} onTouchEnd={event => {
      if (touch.current) { const dx = event.changedTouches[0].clientX - touch.current.x; const dy = event.changedTouches[0].clientY - touch.current.y; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && !(event.target as HTMLElement).closest('button, .wrap-photo-strip')) go(slide + (dx < 0 ? 1 : -1)); }
      touch.current = null;
    }} onTouchCancel={() => { touch.current = null; }}>
      <section key={slide} className="wrap-chapter" aria-label={labels[slide]}>
        <p className="wrap-kicker">{String(slide + 1).padStart(2, '0')} / {labels[slide]}</p>
        {slide === 0 && <>
          <h2 className="wrap-headline">{zh ? <>这一年，<br />站上巅峰。</> : <>A YEAR.<br />A CHAMPION.</>}</h2>
          {champion ? <><div className="wrap-champion"><Portrait player={champion} large /><div><Trophy className="mb-2" size={28} /><p className="wrap-player-name">{champion.name}</p></div></div><div className="wrap-metric"><CountUp value={champion.points} /><span>{zh ? '积分' : 'POINTS'}</span></div><p className="wrap-substat">{champion.titles} {zh ? '次夺冠' : 'titles won'} · {champion.played} {zh ? '场出赛' : 'matches played'}</p></> : <p>{zh ? '暂无成绩' : 'No results yet'}</p>}
        </>}
        {slide === 1 && <><h2 className="wrap-headline">{zh ? <>高手过招。<br />五强登场。</> : <>THE TOP<br />OF THE GAME.</>}</h2><ol className="wrap-leaderboard">{s.players.slice(0, 5).map((p, i) => <li key={p.player_id}><span className="wrap-position">{i + 1}</span><Portrait player={p} /><span className="min-w-0 flex-1 font-bold break-words">{p.name}</span><span className="wrap-row-points">{p.points}<small>{zh ? '积分' : 'PTS'}</small></span></li>)}</ol></>}
        {slide === 2 && <><Flame className="wrap-feature-icon" /><h2 className="wrap-headline">{zh ? <>连冠不停，<br />越打越顺。</> : <>TOO HOT<br />TO STOP.</>}</h2><div className="wrap-metric"><CountUp value={streaks[0]?.longest_streak ?? 0} /><span>{zh ? '连冠' : 'IN A ROW'}</span></div><div className="wrap-award-names">{streaks.map(p => <div key={p.player_id}><Portrait player={p} /><span>{p.name}</span></div>)}</div>{!streaks.length && <p>{zh ? '暂无连冠纪录' : 'No title streak recorded'}</p>}</>}
        {slide === 3 && <><h2 className="wrap-headline">{zh ? <>风雨无阻，<br />场场都到。</> : <>ALWAYS<br />ON COURT.</>}</h2><div className="wrap-metric"><CountUp value={attendance[0]?.played ?? 0} /><span>/ {s.matches} {zh ? '场' : 'MATCHES'}</span></div><div className="wrap-award-names">{attendance.map(p => <div key={p.player_id}><Portrait player={p} /><span>{p.name}</span></div>)}</div>{!attendance.length && <p>{zh ? '暂无出赛纪录' : 'No attendance recorded'}</p>}</>}
        {slide === 4 && <><h2 className="wrap-headline">{zh ? <>这一年，<br />一起上场。</> : <>OUR COURT.<br />OUR YEAR.</>}</h2><div className="wrap-summary-grid"><div><strong><CountUp value={s.matches} /></strong><span>{zh ? '场比赛' : 'MATCHES'}</span></div><div><strong><CountUp value={s.players.length} /></strong><span>{zh ? '位球友' : 'PLAYERS'}</span></div></div><div className="wrap-finale-leader"><Trophy size={22} /><strong>{champion?.name ?? '—'}</strong><span>{champion?.points ?? 0} {zh ? '积分' : 'PTS'}</span></div>{finalSession && <FinalPhotos sessionId={finalSession.id} zh={zh} />}<p className="wrap-cutoff">{zh ? '收官' : 'THROUGH'} · {s.final_date}</p><div className="wrap-actions"><button type="button" onClick={share}><Share2 size={18} />{zh ? '分享回顾' : 'Share recap'}</button><button type="button" disabled={!poster} onClick={async () => { if (!poster) return; setPlaying(false); try { await deliverSeasonPoster(poster, `yuqiuren-${s.year}-wrapped.png`); } catch { setMessage(zh ? '保存失败，请重试。' : 'Could not save. Please retry.'); } }}><Download size={18} />{zh ? '保存海报' : 'Save poster'}</button></div>{posterError && <p role="alert">{zh ? '海报暂时无法生成，可以分享回顾。' : 'Poster unavailable. You can still share the recap.'}</p>}</>}
      </section>
    </div>
    <footer className="wrap-footer"><button type="button" className="wrap-icon" disabled={slide === 0} aria-label={zh ? '上一页' : 'Previous story'} onClick={() => go(slide - 1)}><ArrowLeft size={22} /></button><span className="text-xs font-bold" aria-live="polite">{slide + 1} / 5</span><button type="button" className="wrap-icon" aria-label={slide === 4 ? (zh ? '重新观看' : 'Replay stories') : (zh ? '下一页' : 'Next story')} onClick={() => { if (slide === 4) setPlaying(false); go(slide === 4 ? 0 : slide + 1); }}>{slide === 4 ? <RotateCcw size={20} /> : <ArrowRight size={22} />}</button></footer>
    <p className="wrap-status" role="status">{message}</p>
  </DialogPrimitive.Content>;
}