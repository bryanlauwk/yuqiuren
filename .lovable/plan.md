# Shrink the codebase without changing the app

The source is about 404 KB. About 134 KB of it (one third) is never used by any page. Removing it changes nothing a visitor or admin sees. Cutting a full half would mean rewriting working screens. That carries risk, so it comes second and only where it is safe.

## Step 1: Delete unused files (about 134 KB)

Nothing imports these files:
- 32 unused stock UI pieces in `src/components/ui/` (sidebar, chart, menubar, carousel, calendar, command, form, select, dropdown/context menus, drawer, etc.). Before deleting each one, check that no remaining UI file imports it.
- Old app pieces: `Reveal`, `SectionHeading`, `TierBadge`, `hero/CourtLines`.
- `ShareRankingModal` and the `generate-ranking-image` backend function that only it calls. The AI share poster is no longer reachable from any page. Confirmed: delete it, and also stop the deployed backend function.
- Remove npm packages that only the deleted files used (e.g. recharts, embla-carousel, cmdk, vaul, input-otp, react-day-picker, react-resizable-panels, unused Radix packages).

Keep `src/lib/streak.test.ts`. It protects the streak-bonus rule.

## Step 2: Remove repeated code in the files still in use (estimated 15–25 KB)

- `useRankingsStore.ts`: merge the three nearly identical result-building loops in `recordResults` into one. Turn `getBasePoints` into a lookup table. Reuse one ranking/sort helper for the current and previous rankings. The streak logic stays exactly as it is.
- Admin `SessionCreator` / `SessionResultsEditor` / `SessionHistory`: pull out the shared player-picker and result-group UI.
- `PlayerManager`: merge the repeated avatar upload/edit handlers.
- `index.css` / `courtside.css`: remove CSS classes and tokens that nothing uses anymore.
- Remove translation keys in `translations.ts` that nothing uses.

## What stays the same

Every page, layout, the dark/light theme, the zh/en text, the points and streak rules, admin permissions, the data and the routes.

## Checks

- The build log is clean after each step.
- The streak tests still pass.
- A browser pass through the home page (desktop and mobile), the expanded points breakdown, the match history page with its highlights gallery, the roster, sign-in and the admin page.

## Technical details

- Find unused files by searching for each file's import path (`rg "/<name>['\"]"`). Run the search again after each deletion round, because removing one file can leave others unused (e.g. `sidebar` → `sheet`/`skeleton`).
- Use `bun remove` for packages, then check the lockfile and that the dev server restarts.
- Leave the auto-generated Supabase client files alone.
