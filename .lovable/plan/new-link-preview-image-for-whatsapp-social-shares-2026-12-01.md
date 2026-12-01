# New link-preview image for WhatsApp / social shares

## What changes
When someone shares the site link, the preview card will show a new 1200x630 image in the current Night Court look, replacing the old heritage-style picture.

## Design
- Background: the site's own court photo (the one at the top of the home page), darkened to the deep navy night color.
- Left: large condensed headline "羽球人联赛" with "2026 联赛积分榜" under it, in the same bold sports font as the site.
- Electric-blue band and lime-green accent line, matching the section header bars.
- Small shuttlecock logo and "yuqiuren.fun" in a corner.
- No player names or scores, so the image never goes out of date.

## Also
- Refresh the preview title and description text, and point the link address to www.yuqiuren.fun.
- The new preview reaches the live site on the next publish. WhatsApp may keep showing the old one for a while until it refreshes.

## Technical details
- Compose with HTML/CSS (real Anton/Archivo fonts) rendered by Playwright to `public/og-yuqiuren.jpg` (1200x630, under 300 KB) from `public/courtside-hero.webp`.
- `index.html`: og:image / twitter:image set to `https://www.yuqiuren.fun/og-yuqiuren.jpg`, add og:url and canonical, keep zh-CN title/description.
- Remove unused `public/og-heritage.png`.
