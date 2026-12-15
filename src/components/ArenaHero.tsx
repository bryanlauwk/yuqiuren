import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useSeasonWraps } from '@/hooks/useSeasonWraps';

export function ArenaHero() {
  const wrap = useSeasonWraps().summaries[0];
  if (!wrap) return null;
  return (
    <div className="cs-shell cs-wrap-banner">
      <Link to="/" className="cs-hero-wrap" aria-label={`${wrap.year} Wrapped`}>
        <span aria-hidden className="cs-hero-wrap-year">{wrap.year}</span>WRAPPED<ArrowUpRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  );
}
