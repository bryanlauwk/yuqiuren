# Project rules

- Only ship shadcn/ui primitives that are imported somewhere; re-add one from shadcn@2.3.0 when needed. Why: unused primitives made up a third of the source.
- Base points live in the `BASE_POINTS` table in `useRankingsStore.ts`, and only champions get a streak bonus. Why: one place to change scoring.
