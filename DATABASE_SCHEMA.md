# Database schema (draft, PostgreSQL)

This is a draft for Stage 8 and will change. No migrations exist yet. All tables use `uuid` primary keys and `created_at`/`updated_at` timestamps unless noted.

## Core tables

### users
- `id`, `email` (unique), `password_hash` (argon2), `display_name`
- `date_of_birth`, `age_verified_at`, `age_verification_method`
- `consent_version`, `consent_at`
- `is_admin` (bool), `is_active` (bool)
- `deleted_at` (nullable; soft-delete window before hard erasure job runs)

### sessions
- `id`, `user_id` (FK), `token_hash`, `created_at`, `expires_at`, `revoked_at`
- Opaque session token; the cookie holds only the token, never user data.

### characters
- `id`, `slug`, `display_name`, `personality_summary`
- `voice_config` (jsonb: TTS model, voice id, language preferences)
- `conversational_style` (jsonb)
- `safety_config` (jsonb: any character-specific restrictions)
- `is_active` (bool)
- Seeded with 4 rows at Stage 9; never hardcoded into application code.

### conversations
- `id`, `user_id` (FK), `character_id` (FK), `started_at`, `ended_at`, `mode` (`voice`|`text`)

### messages
- `id`, `conversation_id` (FK), `role` (`user`|`assistant`|`system`), `content`, `created_at`
- `heard_fully` (bool, nullable) — for voice, whether this assistant message was fully played before any interruption, used to decide what memory extraction may see.

### memories
- `id`, `user_id` (FK), `character_id` (FK, nullable for global memory), `content`, `source` (`explicit`|`summary`), `created_at`
- No embeddings in the first pass (see TECHNICAL_ARCHITECTURE.md). A `embedding vector` column and `pgvector` extension are additive, not a rewrite, if added later.

### usage_events
- `id`, `user_id` (FK), `conversation_id` (FK, nullable), `event_type` (`voice_minute`|`message`), `occurred_at`, `metadata` (jsonb)
- Supports plan limits without requiring payment integration.

### plans
- `id`, `slug`, `display_name`, `monthly_price_inr` (nullable, display only), `limits` (jsonb)

### audit_log
- `id`, `actor_user_id` (FK, nullable for system), `action`, `target_table`, `target_id`, `occurred_at`, `detail` (jsonb)
- Covers admin actions and data-erasure execution, for DPDP accountability.

## Deliberately not modeled yet

- Payment/subscription state (plans table is informational only in the first release).
- Vector memory search.
- Multi-tenant/organization structures.

## Erasure

A user-initiated deletion request soft-deletes `users` immediately (login blocked) and schedules a hard-delete job that removes rows from `messages`, `memories`, `conversations`, `usage_events`, and the user row itself, across the primary database and any backup rotation, within the window stated in SECURITY_CHECKLIST.md. No audio is stored by default, so there is no separate audio-erasure path in the common case.
