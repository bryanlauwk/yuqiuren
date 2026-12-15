export interface WrappedPlayer { player_id: string; name: string; avatar_url: string | null; points: number; played: number; titles: number; longest_streak: number }
export interface SeasonSummary { year: number; final_date: string; matches: number; players: WrappedPlayer[] }

export function awardLeaders(players: WrappedPlayer[], metric: 'played' | 'longest_streak') {
  const best = Math.max(0, ...players.map(p => p[metric]));
  return best > 0 ? players.filter(p => p[metric] === best) : [];
}
export function canWrapYear(year: number, finalId: string, sessions: { id: string; session_date: string }[], results: { session_id: string }[]) {
  return sessions.some(s => s.id === finalId && Number(s.session_date.slice(0, 4)) === year) && results.some(r => r.session_id === finalId);
}

type Sess = { id: string; session_date: string };
type Res = { session_id: string; player_id: string; result_type: string; total_points: number };
export interface SeasonHighlights {
  darkHorse: { player_id: string; first: number; second: number; gain: number } | null;
  finalists: { player_id: string; count: number }[];
  biggestTurnout: { date: string; count: number } | null;
  bestNight: { player_id: string; date: string; points: number } | null;
}
/** Extra Wrapped chapters, limited to the season's year through its final match. */
export function seasonHighlights(year: number, finalDate: string, sessions: Sess[], results: Res[], excludeDarkHorse?: string): SeasonHighlights {
  const season = sessions.filter(s => s.session_date.startsWith(`${year}-`) && s.session_date <= finalDate).sort((a, b) => a.session_date.localeCompare(b.session_date));
  const dateOf = new Map(season.map(s => [s.id, s.session_date]));
  const half = new Set(season.slice(0, Math.ceil(season.length / 2)).map(s => s.id));
  const rows = results.filter(r => dateOf.has(r.session_id));
  const halves = new Map<string, [number, number]>();
  const finals = new Map<string, number>();
  const turnout = new Map<string, number>();
  let bestNight: SeasonHighlights['bestNight'] = null;
  for (const r of rows) {
    const h = halves.get(r.player_id) ?? [0, 0];
    h[half.has(r.session_id) ? 0 : 1] += r.total_points;
    halves.set(r.player_id, h);
    if (r.result_type === 'champion' || r.result_type === 'runner_up') finals.set(r.player_id, (finals.get(r.player_id) ?? 0) + 1);
    turnout.set(r.session_id, (turnout.get(r.session_id) ?? 0) + 1);
    const date = dateOf.get(r.session_id)!;
    if (!bestNight || r.total_points > bestNight.points || (r.total_points === bestNight.points && date > bestNight.date)) bestNight = { player_id: r.player_id, date, points: r.total_points };
  }
  let darkHorse: SeasonHighlights['darkHorse'] = null;
  for (const [player_id, [first, second]] of halves) if (player_id !== excludeDarkHorse && second - first > 0 && (!darkHorse || second - first > darkHorse.gain)) darkHorse = { player_id, first, second, gain: second - first };
  const top = Math.max(0, ...finals.values());
  let biggestTurnout: SeasonHighlights['biggestTurnout'] = null;
  for (const [id, count] of turnout) if (!biggestTurnout || count > biggestTurnout.count) biggestTurnout = { date: dateOf.get(id)!, count };
  return { darkHorse, finalists: top ? [...finals].filter(([, c]) => c === top).map(([player_id, count]) => ({ player_id, count })) : [], biggestTurnout, bestNight };
}
