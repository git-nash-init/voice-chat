# Web (Stage 10, all 10 pages real)

Next.js 16 + Tailwind 4 frontend, per [TECHNICAL_ARCHITECTURE.md](../TECHNICAL_ARCHITECTURE.md)
and the "Godhuli" visual direction in [IMAGE_GENERATION_MANIFEST.md](../IMAGE_GENERATION_MANIFEST.md).
Accounts and data are Supabase-backed (see [DATABASE_SCHEMA.md](../DATABASE_SCHEMA.md),
D-021/D-022 in [TECHNICAL_DECISION_LOG.md](../TECHNICAL_DECISION_LOG.md)).

## Status

All 10 PRD pages exist and are real -- landing, character discovery/profile, plans
(display-only), login (sign-up/sign-in), dashboard, history, account, admin, and the
voice call interface (requires login, persists conversation/message history). Built
against real content, using the labelled placeholder pattern for all 43 not-yet-generated
image assets.

**What this does not make true**: the voice pipeline itself (`stage6_voice_spike/bot.py`)
is still a local, single-user dev demo. Stage 5's end-to-end latency gate still fails,
the TTS quality gate has never been run, and no hosting/budget decision exists for
multi-user voice compute -- see `STAGE5_NOTES.md` and `TECHNICAL_DECISION_LOG.md`
D-023. This work makes the website's accounts/data/admin layer real; it doesn't change
the voice backend underneath it.

## Run locally

```bash
npm install
npm run dev
```

Needs `web/.env.local` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
and (for admin user-listing + forced sign-out on deletion only) `SUPABASE_SERVICE_ROLE_KEY`
-- the service-role key isn't fetchable via MCP (correctly locked down), grab it from the
Supabase dashboard yourself. Everything else works without it.

For the voice demo specifically, `stage6_voice_spike/bot.py` and `llama-server` need to be
running separately (see `stage6_voice_spike/STAGE6_NOTES.md`).

## Demo mode

If `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is missing or
empty, the site runs in demo mode (`src/lib/demo.ts`) -- meant for a public preview
deployment with no backend keys. Set both and it is off; the real paths are unchanged.
`NEXT_PUBLIC_` values are read at build time, so rebuild after adding or removing them.

What is faked in demo mode:

- **Sign-in**: every visitor is the same signed-in sample account (`demo@example.com`,
  "Demo user", treated as admin). `src/proxy.ts` lets every request through, and the
  login, sign-up and log-out forms succeed without doing anything.
- **Data**: the three client factories return a small stand-in
  (`src/lib/supabase/demo-client.ts`) that answers reads from `src/lib/demo-data.ts`
  -- an invented profile, four past calls with transcripts, memories, usage events,
  and the admin page's characters, users and audit log.
- **Writes**: renames, deletes, the admin toggles and account deletion all report
  success but save nothing, so the page looks the same afterwards.
- **Calls**: `/call` shows the idle call screen with a notice. It never contacts the
  voice server or asks for the microphone.

A "Demo data" badge in the site header marks the mode. The stand-in only supports the
query chains the app uses today -- extend it alongside any new Supabase call.

## Design tokens

Colors and fonts live in `src/app/globals.css` as Tailwind v4 `@theme` entries, matching
the palette already prototyped in IMAGE_GENERATION_MANIFEST.md's placeholder CSS
(`#2E1F1A`/`#1C1210` ember tones, `#D9C7AE` gold text, Rozha One + Anek Devanagari).

## Asset placeholders

`src/components/AssetPlaceholder.tsx` implements the pattern from
IMAGE_GENERATION_MANIFEST.md: a labelled, aspect-ratio-correct box that swaps to the
real file the moment it loads successfully, and never shows a broken-image icon if the
file is missing (the expected state until assets are generated via Antigravity).

## Supabase

`src/lib/supabase/` holds the three client factories (`client.ts` browser,
`server.ts` Server Components/Actions, `admin.ts` service-role) and the generated
`database.types.ts` (regenerate via the Supabase MCP's `generate_typescript_types`
after any schema change -- don't hand-edit it). `src/proxy.ts` is Next.js 16's rename
of `middleware.ts` -- it refreshes the session cookie and redirects logged-out requests
away from protected routes. Row Level Security is the real per-user isolation
mechanism (not just the Server Actions' own checks) -- see `DATABASE_SCHEMA.md`.

No admin bootstrapping flow exists yet: after creating a real account, flip its
`profiles.is_admin` to `true` with one SQL statement via the Supabase MCP to access
`/admin`.
