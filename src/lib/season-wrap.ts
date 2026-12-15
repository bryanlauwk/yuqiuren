export interface WrappedPlayer { player_id: string; name: string; avatar_url: string | null; points: number; played: number; titles: number; longest_streak: number }
export interface SeasonSummary { year: number; final_date: string; matches: number; players: WrappedPlayer[] }

export function awardLeaders(players: WrappedPlayer[], metric: 'played' | 'longest_streak') {
  const best = Math.max(0, ...players.map(p => p[metric]));
  return best > 0 ? players.filter(p => p[metric] === best) : [];
}
export function canWrapYear(year: number, finalId: string, sessions: { id: string; session_date: string }[], results: { session_id: string }[]) {
  return sessions.some(s => s.id === finalId && Number(s.session_date.slice(0, 4)) === year) && results.some(r => r.session_id === finalId);
}
