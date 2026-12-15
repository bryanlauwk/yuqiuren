import { Link, Navigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SeasonWrappedScroll } from '@/components/SeasonWrappedScroll';
import { useSeasonWraps } from '@/hooks/useSeasonWraps';
import { useLanguage } from '@/contexts/LanguageContext';

export default function WrappedHome() {
  const { summaries, isPending, error } = useSeasonWraps();
  const zh = useLanguage().language === 'zh';
  if (!isPending && (error || !summaries.length)) return <Navigate to="/rankings" replace />;
  return <div className="min-h-svh bg-[hsl(var(--wrap-ink))]">
    <nav className="wrap-topbar" aria-label={zh ? '主导航' : 'Main navigation'}>
      <Link to="/" className="wrap-topbar-brand">羽球人</Link>
      <Link to="/rankings" className="wrap-topbar-skip">{zh ? '跳过，看积分榜' : 'Skip to standings'}<ArrowRight size={16} aria-hidden /></Link>
    </nav>
    <main id="main-content">{isPending ? <div role="status" className="grid min-h-svh place-items-center font-display text-2xl text-white animate-pulse">YUQIUREN</div> : <SeasonWrappedScroll />}</main>
  </div>;
}
