# Project rules

- Only ship shadcn/ui primitives that are imported somewhere; re-add one from shadcn@2.3.0 when needed. Why: unused primitives made up a third of the source.
- Base points live in the `BASE_POINTS` table in `useRankingsStore.ts`, and only champions get a streak bonus. Why: one place to change scoring.
- RankingPage owns player-detail selection; PlayerDetailsSheet uses the existing Radix dialog primitives and PlayerPointsBreakdown. Why: podium and mobile rows share one accessible modal without duplicating scoring or history.
- Keep manifest launch colors and head status-bar metadata aligned with the default light theme. Why: installed-app launch chrome should match the initial page.

- Match photos use session_photos, with legacy photos copied once; public and admin galleries share useSessionPhotos. Why: batch uploads must never overwrite earlier photos.
- Annual Wrapped statistics come from the security-invoker season_summaries view through the admin-selected year cutoff. Why: count all matching rows without changing scoring or combining years.
- `/` is WrappedHome (SeasonWrappedScroll only, floating top bar); full standings live at `/rankings`. Extra chapters come from the pure `seasonHighlights` helper limited to the season year through its final match. Why: the yearly recap and the dense standings stay separate; story styling never changes scoring.
- Wrapped chapters require stable, language-independent ids, and ChapterNavigator consumes the same chapter array as the sections. Why: conditional chapters keep directory targets, numbering and active state synchronized.
- Admin session-photo storage SELECT policy must accompany deletion permissions. Why: storage cannot locate rows for deletion without SELECT.
