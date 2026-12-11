# Project rules

- Only ship shadcn/ui primitives that are imported somewhere; re-add one from shadcn@2.3.0 when needed. Why: unused primitives made up a third of the source.
- Base points live in the `BASE_POINTS` table in `useRankingsStore.ts`, and only champions get a streak bonus. Why: one place to change scoring.
- RankingPage owns player-detail selection; PlayerDetailsSheet uses the existing Radix dialog primitives and PlayerPointsBreakdown. Why: podium and mobile rows share one accessible modal without duplicating scoring or history.
- Keep manifest launch colors and head status-bar metadata aligned with the default light theme. Why: installed-app launch chrome should match the initial page.
