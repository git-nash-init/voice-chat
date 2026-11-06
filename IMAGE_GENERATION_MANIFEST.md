# Image generation manifest

All images in this project are generated separately by the owner in Google Antigravity (no Antigravity integration is available in this environment — verified 2026-11-06) and dropped into the paths below. The app ships fully functional with labelled placeholders until each file exists; see the placeholder pattern at the end of this document.

**Characters are four original, fully fictional adult women, each clearly 25+, non-sexualized, not resembling any real person.** This corrects an earlier research draft that proposed two male characters — the product calls for female companions.

## Character bible (shared block)

Paste this unchanged after each character's specific line below:

> Original fictional adult, visibly over 25, not based on or resembling any real person or celebrity. Modest everyday clothing, relaxed non-suggestive pose, tasteful editorial portrait, warm dusk side light, natural skin texture. No text, logos or watermark.

| Working name | Personality | Specific line |
|---|---|---|
| Saanvi | Sweet, caring, calm | 27-year-old Indian woman; oval face, soft brown eyes, small mole under left eye, shoulder-length wavy black hair; muted rose cotton kurta, silver studs; calm, caring closed-lip smile. |
| Meher | Funny, playful, energetic | 26-year-old Indian woman; round face, voluminous curly hair with a side braid, warm brown eyes; mustard-and-cream outfit; wide, playful grin, animated expression. |
| Ira | Intelligent, mature, professional | 34-year-old Indian woman; angular jaw, dark bob, grey streak at left temple, tortoiseshell glasses; navy blazer, ivory blouse; composed, thoughtful expression. |
| Naina | Friendly, supportive | 29-year-old Indian woman; heart-shaped face, long straight hair with a center part, a small beauty mark near right jawline; forest-green kurti; open, warm, supportive smile. |

Holding identity across images: generate one approved reference image per character first, then reuse the block verbatim with only a `SHOT:` line changed per asset. Reject any image where a fixed marker (mole, streak, mark) drifts from the approved reference. Run a reverse-image check on approved references to rule out accidental resemblance to a real person.

## Visual direction: "Godhuli" (dusk)

A lamp-lit veranda at dusk, not a machine in space — warm paper tones by day, ember-dark during calls, modern jaali (lattice) geometry, no festive clichés. Fonts: Rozha One (display) and Anek Devanagari (body/UI), both OFL, both supporting Devanagari and Latin — verify rendering before relying on this. Signature call visual: "Jaali Breath" — the character seen through a procedural lattice that opens with live audio amplitude, with a static/labelled fallback for `prefers-reduced-motion`.

## Asset inventory

`{c}` = saanvi, meher, ira, naina.

| ID | Filename | Path | Page/component | Purpose | Dimensions | Ratio | Format | Status |
|---|---|---|---|---|---|---|---|---|
| CH-AV-{c} | avatar.webp | characters/{c}/ | Cards, history, dashboard | Face | 512×512 | 1:1 | WebP | Awaiting generation |
| CH-PT-{c} | portrait.webp | characters/{c}/ | Discovery | Card | 1200×1500 | 4:5 | WebP | Awaiting generation |
| CH-HR-{c} | hero.webp | characters/{c}/ | Profile | Hero | 2400×1350 | 16:9 | WebP | Awaiting generation |
| CH-CP-{c} | call-portrait.webp | characters/{c}/ | Call, mobile | Background | 1080×1920 | 9:16 | WebP | Awaiting generation |
| CH-CW-{c} | call-wide.webp | characters/{c}/ | Call, desktop | Background | 2400×1350 | 16:9 | WebP | Awaiting generation |
| LD-HD | hero-desktop.webp | landing/ | Landing | Hero | 2400×1350 | 16:9 | WebP | Awaiting generation |
| LD-HM | hero-mobile.webp | landing/ | Landing | Hero | 1080×1350 | 4:5 | WebP | Awaiting generation |
| FT-01 | feature-01.webp | landing/features/ | Landing | Hindi/English feature | 1200×900 | 4:3 | WebP | Awaiting generation |
| FT-02 | feature-02.webp | landing/features/ | Landing | Voice feature | 1200×900 | 4:3 | WebP | Awaiting generation |
| FT-03 | feature-03.webp | landing/features/ | Landing | Memory feature | 1200×900 | 4:3 | WebP | Awaiting generation |
| FT-04 | feature-04.webp | landing/features/ | Landing | Privacy feature | 1200×900 | 4:3 | WebP | Awaiting generation |
| OB-1 | onboarding-1.webp | onboarding/ | Post-register | Step 1 | 1200×1200 | 1:1 | WebP | Awaiting generation |
| OB-2 | onboarding-2.webp | onboarding/ | Post-register | Step 2 | 1200×1200 | 1:1 | WebP | Awaiting generation |
| OB-3 | onboarding-3.webp | onboarding/ | Post-register | Step 3 | 1200×1200 | 1:1 | WebP | Awaiting generation |
| ES-history | empty-history.webp | empty/ | History | Empty state | 800×600 | 4:3 | WebP | Awaiting generation |
| ES-discovery | empty-discovery.webp | empty/ | Discovery | Empty state | 800×600 | 4:3 | WebP | Awaiting generation |
| ES-dashboard | empty-dashboard.webp | empty/ | Dashboard | Empty state | 800×600 | 4:3 | WebP | Awaiting generation |
| ES-admin | empty-admin.webp | empty/ | Admin | Empty state | 800×600 | 4:3 | WebP | Awaiting generation |
| BG-AU | auth-panel.webp | backgrounds/ | Login/register | Side panel | 1200×1600 | 3:4 | WebP | Awaiting generation |
| BG-PL | plans.webp | backgrounds/ | Plans | Header | 2400×800 | 3:1 | WebP | Awaiting generation |
| BG-TX | paper-grain.webp | backgrounds/ | Global | Tiling texture | 512×512 | 1:1 | WebP | Awaiting generation |
| OG-01 | og-default.png | meta/ | Social share | OG image | 1200×630 | 1.91:1 | PNG | Awaiting generation |
| IC-SV | favicon.svg | icons/ | Browser | Favicon | Vector | 1:1 | SVG | Awaiting generation |
| IC-IC | favicon.ico | icons/ | Legacy browsers | Favicon | 48×48 | 1:1 | ICO | Awaiting generation |
| IC-AP | apple-touch-icon.png | icons/ | iOS | Home screen | 180×180 | 1:1 | PNG | Awaiting generation |
| IC-192 | icon-192.png | icons/ | PWA | Icon | 192×192 | 1:1 | PNG | Awaiting generation |
| IC-512 | icon-512.png | icons/ | PWA | Icon | 512×512 | 1:1 | PNG | Awaiting generation |
| IC-MK | icon-maskable-512.png | icons/ | PWA | Maskable icon | 512×512 | 1:1 | PNG | Awaiting generation |

(20 character assets at 5 per character + 23 shared assets = 43 total.)

## Placeholder pattern (to implement at Stage 10)

Attractive, labelled, aspect-ratio-correct placeholder that swaps automatically when the real file exists, with no broken-image icon ever shown:

```html
<figure class="ph" style="--r:4/5" data-label="CH-PT-ira · 1200×1500">
  <img src="/assets/characters/ira/portrait.webp" alt="Ira" loading="lazy">
</figure>
```

```css
.ph { position: relative; aspect-ratio: var(--r); overflow: hidden;
  background: var(--jaali-svg), linear-gradient(160deg, #2E1F1A, #1C1210); }
.ph::after { content: attr(data-label); position: absolute; inset: auto 0 0;
  padding: .75rem; color: #D9C7AE; font: 500 .8rem "Anek Devanagari"; }
.ph img { position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: cover; opacity: 0; transition: opacity .6s; }
.ph img.ok { opacity: 1; }
.ph:has(img.ok)::after { display: none; }
```

Add class `ok` on the image's `load` event (and check `img.complete && img.naturalWidth` on mount, since the event may fire before hydration); on `error`, remove the `<img>` so only the labelled background shows. This pattern is untested and will be verified at Stage 10.

## Antigravity workflow

1. Generate one reference image per character using the character bible above; get owner approval.
2. Generate each asset reusing the approved reference plus a `SHOT:` line, checking identity markers don't drift.
3. Save into the exact path from the table above.
4. Update the Status column in this file as each asset lands.
5. Verify Antigravity's actual output dimensions and reference-image behavior before bulk-generating — this was not confirmed in research.
