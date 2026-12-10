/** Streak bonus for the Nth consecutive title: +0, +1, +2 … with no cap. */
export function getStreakBonus(consecutiveTitles: number): number {
  return Math.max(0, consecutiveTitles - 1);
}

/**
 * Current title streak going into today: counts back from the most recent session
 * (club calendar order); a session the player missed or did not win ends the streak.
 */
export function getCurrentStreak(
  playerId: string,
  sessionsNewestFirst: { id: string }[],
  results: { session_id: string; player_id: string; result_type: string }[],
): number {
  const titles = new Set(results.filter((r) => r.player_id === playerId && r.result_type === 'champion').map((r) => r.session_id));
  let streak = 0;
  for (const s of sessionsNewestFirst) {
    if (!titles.has(s.id)) break;
    streak++;
  }
  return streak;
}
