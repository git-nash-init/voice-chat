# API documentation

This was originally sketched as a separate FastAPI service (see the "Internal" section's
note on `llama-server`, unchanged below). For this pass, the application-data surface
(auth, characters, conversations, memory, account, admin) is implemented as Next.js
Server Actions and Route Handlers against Supabase, not a separate REST service --
each group below is annotated with its actual implementation, or "not built."

## Auth -- implemented (Supabase Auth, not this doc's original sketch)

- `signUpAction` (`web/src/app/login/actions.ts`) -- email, password, display name,
  date of birth, consent checkbox. Rejects under-18 *before* calling Supabase's
  `signUp()`. If email confirmation is required, returns a "check your email" state
  instead of a session.
- `signInAction` -- `supabase.auth.signInWithPassword`.
- `signOutAction` -- `supabase.auth.signOut()`.
- Session refresh happens automatically via `web/src/proxy.ts` on every request, not a
  separate endpoint.

## Characters -- partially implemented

- `/characters`, `/characters/[slug]` pages read the static seed in
  `web/src/lib/characters.ts`, not the `characters` table (not switched over this
  pass -- see `DATABASE_SCHEMA.md`).
- `toggleCharacterActiveAction` (`web/src/app/admin/actions.ts`) -- admin-only,
  toggles `characters.is_active` in Supabase directly.

## Conversation (text) -- not built

No text-chat surface exists. Only voice (below) is implemented.

## Voice -- implemented, different shape than originally sketched

Not a custom `WS /voice/signal` endpoint -- the actual signaling is Pipecat's own
`POST /api/offer` (SmallWebRTC, served by `stage6_voice_spike/bot.py`, not this
Next.js app). The Next.js side only talks to it as an opaque WebRTC peer
(`web/src/app/call/CallClient.tsx`, `client.connect({ connection_url })`).
Persistence around the call is implemented as Server Actions in
`web/src/app/call/actions.ts`:
- `createConversationAction(characterSlug)` -- inserts a `conversations` row, called
  before `client.connect()`.
- `appendMessageAction(conversationId, role, content, heardFully)` -- called from RTVI
  `onUserInput`/`onBotOutput` client callbacks (RTVI transcript forwarding is
  auto-enabled server-side by Pipecat's `PipelineTask` default, no `bot.py` change was
  needed -- see `TECHNICAL_DECISION_LOG.md`).
- `endConversationAction(conversationId, durationSeconds)` -- sets `ended_at`, logs a
  `usage_events` row, called from the client's `onDisconnected` callback.

`/call` requires login (owner decision, D-025) -- gated both in `web/src/proxy.ts` and
re-verified server-side in `web/src/app/call/page.tsx`.

## Memory -- implemented (as part of the account page, not standalone endpoints)

- List + delete: `web/src/app/account/page.tsx` (`deleteMemoryAction` in
  `account/actions.ts`). No "delete all" bulk action yet, only per-item.

## Account -- implemented

- Profile read/update: `web/src/app/account/page.tsx`,
  `updateDisplayNameAction`.
- `exportDataAction` -- bundles profile + conversations + messages + memories as a
  downloaded JSON file.
- `deleteAccountAction` -- soft-deletes (`profiles.deleted_at`, `is_active = false`),
  force-signs-out via the service role, signs out the current session. **The scheduled
  hard-delete purge (30-day window, D-025) is not yet implemented** -- see
  `DATABASE_SCHEMA.md`'s Erasure section.

## Admin -- implemented, minimal (requires `profiles.is_admin`, re-verified server-side)

- `web/src/app/admin/page.tsx`: character `is_active` toggling, a read-only user list
  (via the service-role `auth.admin.listUsers()` -- unavailable until
  `SUPABASE_SERVICE_ROLE_KEY` is set in `web/.env.local`), an `audit_log` viewer
  (nothing currently writes to that table, so it reads empty).
- No admin bootstrapping flow exists -- the first admin's `profiles.is_admin` needs to
  be flipped manually (one SQL statement via the Supabase MCP) once a real account
  exists.

## Internal (not exposed to the browser)

- `llama-server` HTTP API (OpenAI-compatible `/v1/chat/completions`, streaming),
  reached only from `stage6_voice_spike/bot.py`, never from the browser.
- STT/TTS engine processes, reached only from `bot.py`.
- Supabase's service-role key: server-only, in `web/src/lib/supabase/admin.ts`, never
  imported from a Client Component.

## Conventions enforced

- No model endpoint, API key, or internal service address ever reaches browser-visible
  code or responses.
- Row Level Security backs every Supabase table independently of what any Server
  Action checks -- see `DATABASE_SCHEMA.md` and `TECHNICAL_DECISION_LOG.md` D-022.
