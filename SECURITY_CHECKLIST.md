# Security checklist

Engineering input, not legal advice. Items marked **counsel** need a lawyer's review before launch.

## Application security

- [x] Passwords hashed -- not hand-rolled argon2 as originally planned, but Supabase Auth's own (GoTrue) hashing. See D-021.
- [ ] ~~Opaque, DB-backed sessions... never a JWT holding user data client-side~~ -- **superseded, not met as originally written.** Supabase sessions are JWT-based (short-lived access token + rotating refresh token via `@supabase/ssr`). Mitigated by short expiry + silent refresh (`web/src/proxy.ts`) + Row Level Security enforcing isolation independent of JWT claims, not by the session being opaque. See D-021/D-022 -- this line is being left struck-through rather than silently deleted, so the reversal is visible, not hidden.
- [ ] `Origin` allowlisting on every WebSocket/WebRTC signaling endpoint, not just REST. (Unchanged -- applies to the voice pipeline's WebRTC signaling, which Supabase Auth doesn't touch.)
- [ ] Input validation on every endpoint (Pydantic models, not hand-rolled checks) -- N/A for the Supabase-backed Server Actions built so far (validation there is plain TypeScript checks, e.g. the age-at-signup check in `web/src/app/login/actions.ts`); still applies if/when a separate Python backend is built.
- [ ] Rate limiting on auth endpoints and on voice-session creation -- not yet implemented on the Server Actions built so far.
- [ ] No internal service address, model endpoint, or API key ever reaches browser-visible code, error messages, or responses. The Supabase service-role key specifically: never fetchable via MCP (confirmed), must be pasted into `web/.env.local` by hand, read only in `web/src/lib/supabase/admin.ts` (server-only, never imported from a Client Component).
- [ ] Dependency and container scanning before any deployment (tooling choice deferred to Stage 11).
- [x] Row Level Security on every Supabase table, default-deny, verified via `get_advisors` (security: clean; performance: clean aside from expected empty-table "unused index" noise). See D-022.

## Data protection and privacy

- [ ] Itemized, specific consent at signup covering: account data, conversation storage, and memory. Withdrawal must be as easy as giving consent. **Not met yet**: sign-up currently captures one combined, versioned consent checkbox (`profiles.consent_version`), not itemized per category.
- [ ] Age gate beyond self-declaration; re-check on minor-signal detection, not just at signup. **Not met yet**: DOB is self-declared at signup (`web/src/app/login/actions.ts` rejects under-18 app-side before calling Supabase's `signUp()`), not verified against an ID. **Counsel**: adequacy of the chosen method.
- [ ] No audio stored by default. If audio storage is ever added for debugging, it must be opt-in, time-limited, and disclosed.
- [ ] Full erasure on request: soft-delete immediately (login blocked), hard-delete across all tables in DATABASE_SCHEMA.md within a defined window, and remove from backup rotation on a defined schedule. **Window set: 30 days** (owner decision, D-025). **Partially implemented**: soft-delete + immediate forced sign-out works (`web/src/app/account/actions.ts`); the scheduled hard-delete purge job itself (pg_cron / Edge Function) is **not yet built**.
- [ ] Breach notification process: report to the Data Protection Board and affected users without delay; no materiality threshold under DPDP.
- [x] Data export (portability) available on request -- `web/src/app/account/actions.ts`'s `exportDataAction`, bundles profile + conversations + messages + memories as a downloaded JSON file.

## Content and conduct safety

- [ ] 18+ only; no child-coded characters, names, or prompts.
- [ ] Non-explicit content only — this is the condition that keeps Razorpay, Stripe India, Google Play, and Apple App Store policies satisfiable; revisit before any change in content policy.
- [ ] AI disclosure at conversation start and repeated periodically in long sessions.
- [ ] Deterministic (non-LLM) crisis-language detection in Hindi, English, and Hinglish runs **before** the LLM sees the message, interrupts roleplay, and surfaces Tele-MANAS (14416) and emergency services (112) — never gated behind a paid plan.
- [ ] No dark patterns: no guilt-tripping on session exit, no paywalling of crisis support or basic affection, no artificial streak mechanics.
- [ ] Image provenance: AI-generated character images carry the disclosure/labelling required by the IT Rules amendments; **counsel** to confirm exact labelling mechanics once finalized rules are read directly (current understanding is from secondary sources — see MODEL_LICENSES.md and PRD open items).
- [ ] No real-person voice cloning, no user-submitted voice cloning, consented/licensed voice talent only.

## Jurisdiction

- [ ] India-only at launch (geofenced), deferring New York, California, EU AI Act, Washington, and Oregon companion-specific obligations until each is reviewed. **Counsel**: confirm geofencing is sufficient, or whether any obligation still applies extraterritorially.
- [ ] **Counsel**: whether this product counts as an "intermediary" under IT Rules (disputed in current commentary), and what that changes.
- [ ] **Counsel**: POCSO scope as applied to fictional AI-generated characters.

## Before accepting payments (not in the first release)

- [ ] Written approval from Razorpay before enabling payments; its terms flag "mature content" and similar categories.
- [ ] Confirm Stripe India invite-only status and restricted-business list before relying on it.
- [ ] Avoid any "dating" positioning in app store listings.

## Model and dependency licensing

- [ ] Every shipped model/voice has a row in [docs/license-ledger.md](docs/license-ledger.md) before it ships, with status `approved-for-production`.
- [ ] Open questions in that ledger (espeak-ng GPL exposure, Llama-lineage flow-through, dataset terms) resolved before production use.
