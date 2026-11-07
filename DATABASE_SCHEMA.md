# Database schema (Supabase Postgres, implemented)

Implemented via `supabase/migrations/` equivalents applied through the Supabase MCP
(`apply_migration`), not hand-run SQL -- see `TECHNICAL_DECISION_LOG.md` D-021/D-022 for
why this moved from a self-hosted-Postgres draft to Supabase, and the Row Level Security
rationale. All tables use `uuid` primary keys; `created_at`/`updated_at` where noted.
Regenerate `web/src/lib/supabase/database.types.ts` after any schema change (Supabase
MCP's `generate_typescript_types`) -- it's generated, not hand-edited.

## Core tables

### `auth.users` + `public.profiles`
Authentication itself is Supabase Auth's own `auth.users` (password hashing, session
issuance -- not hand-rolled). `public.profiles` is the 1:1 application-data row,
created automatically by a `handle_new_user()` trigger on `auth.users` insert (never
client-inserted):
- `id` (= `auth.users.id`), `display_name`, `date_of_birth`, `age_verified_at`,
  `age_verification_method`, `consent_version`, `consent_at`
- `is_admin` (bool), `is_active` (bool)
- `deleted_at` (nullable; set immediately on a deletion request, blocks login -- see
  Erasure below)
- DOB/consent/age-verification-method are captured at sign-up time as `auth.users` raw
  user metadata and picked up by the same trigger, since a required-email-confirmation
  flow means no authenticated session exists yet to do a follow-up authenticated
  `UPDATE` immediately after `signUp()`.
- RLS: `select`/`update` where `id = (select auth.uid())`. No client `insert`/`delete`.

There is no separate `sessions` table -- Supabase's own session/refresh-token machinery
replaces it. Forcing a sign-out (e.g. on account deletion) uses the service-role
`auth.admin.signOut(userId, "global")`, not a hand-rolled revocation list.

### `characters`
- `id`, `slug`, `display_name`, `personality_summary`
- `voice_config` (jsonb), `conversational_style` (jsonb), `safety_config` (jsonb)
- `is_active` (bool)
- Seeded with the 4 characters from `web/src/lib/characters.ts` (Saanvi, Meher, Ira,
  Naina) for FK integrity. The `/characters` pages themselves still read the static
  TypeScript seed, not this table, for now -- not switched over this pass.
- RLS: public `select` where `is_active = true` (or admin); writes admin-only
  (`profiles.is_admin`), both as the intended path (service-role server actions) and as
  an RLS-enforced defense-in-depth backstop.

### `conversations`
- `id`, `user_id` (FK -> `auth.users`), `character_id` (FK), `started_at`, `ended_at`,
  `mode` (`voice`|`text`), `created_at`, `updated_at`
- RLS: all operations where `user_id = (select auth.uid())`.

### `messages`
- `id`, `conversation_id` (FK), `role` (`user`|`assistant`|`system`), `content`
  (nullable), `heard_fully` (bool, nullable), `created_at`
- No direct `user_id` -- RLS checks ownership via the parent `conversations` row.
- `content` is `null` when a turn's text wasn't captured (shouldn't normally happen now
  that RTVI transcript forwarding is wired client-side -- see `web/src/app/call/
  CallClient.tsx` -- but the column stays nullable rather than assuming it's always
  populated).
- `heard_fully`: set `true` only when an assistant segment's RTVI `spoken_status`
  reached `"completed"` (fully spoken, not interrupted). A segment cut off by barge-in
  never reaches `"completed"` and is correctly left unrecorded rather than guessed at.

### `memories`
- `id`, `user_id` (FK), `character_id` (FK, nullable), `content`, `source`
  (`explicit`|`summary`), `created_at`
- No embeddings in this pass (see `TECHNICAL_ARCHITECTURE.md`). Nothing in this
  codebase writes to this table yet -- the account page can list/delete, but
  conversation persistence doesn't extract memories from calls yet (Stage 9 territory).
- RLS: all operations where `user_id = (select auth.uid())`.

### `usage_events`
- `id`, `user_id` (FK), `conversation_id` (FK, nullable), `event_type`
  (`voice_minute`|`message`), `occurred_at`, `metadata` (jsonb)
- Written on call end (`voice_minute`, `metadata.duration_seconds`) from
  `web/src/app/call/actions.ts`.
- RLS: `select`/`insert` where `user_id = (select auth.uid())`.

### `plans`
- `id`, `slug`, `display_name`, `monthly_price_inr` (nullable, display-only), `limits`
  (jsonb)
- RLS: public `select` for everyone, including anonymous -- matches the public,
  display-only `/plans` page.

### `audit_log`
- `id`, `actor_user_id` (FK, nullable), `action`, `target_table`, `target_id`,
  `occurred_at`, `detail` (jsonb)
- RLS: `select` admin-only; no client `insert`/`update`/`delete` at all -- writes are
  service-role only, and nothing writes to this table yet (the admin page reads it, but
  no action in this pass populates it).

## Deliberately not modeled yet

- Payment/subscription state.
- Vector memory search.
- Multi-tenant/organization structures.
- Memory extraction from conversations (Stage 9).

## Erasure

A deletion request (`web/src/app/account/actions.ts`, `deleteAccountAction`) sets
`profiles.deleted_at` and `is_active = false` immediately, force-signs-out every active
session via the service role, and signs out the requesting session. **The actual
hard-delete purge job (removing rows from `messages`, `memories`, `conversations`,
`usage_events`, and the `auth.users` row itself, across the primary database and backup
rotation, within the 30-day window -- see `TECHNICAL_DECISION_LOG.md` D-025) is not yet
implemented.** It needs a scheduled job (`pg_cron` or a Supabase Edge Function), logged
as a known gap rather than silently assumed done. No audio is stored by default, so
there's no separate audio-erasure path.
