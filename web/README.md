# Web (Stage 10)

Next.js 16 + Tailwind 4 frontend, per [TECHNICAL_ARCHITECTURE.md](../TECHNICAL_ARCHITECTURE.md)
and the "Godhuli" visual direction in [IMAGE_GENERATION_MANIFEST.md](../IMAGE_GENERATION_MANIFEST.md).

## Status

Landing page only, built against real content (not lorem ipsum), using the labelled
placeholder pattern for all 43 not-yet-generated image assets. The other 9 required
pages (login, character discovery/profile, voice interface, dashboard, history,
account, plans, admin) are not built yet.

## Run locally

```bash
npm install
npm run dev
```

## Design tokens

Colors and fonts live in `src/app/globals.css` as Tailwind v4 `@theme` entries, matching
the palette already prototyped in IMAGE_GENERATION_MANIFEST.md's placeholder CSS
(`#2E1F1A`/`#1C1210` ember tones, `#D9C7AE` gold text, Rozha One + Anek Devanagari).

## Asset placeholders

`src/components/AssetPlaceholder.tsx` implements the pattern from
IMAGE_GENERATION_MANIFEST.md: a labelled, aspect-ratio-correct box that swaps to the
real file the moment it loads successfully, and never shows a broken-image icon if the
file is missing (the expected state until assets are generated via Antigravity).
