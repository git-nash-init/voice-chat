# Security checklist

Engineering input, not legal advice. Items marked **counsel** need a lawyer's review before launch.

## Application security

- [ ] Passwords hashed with argon2 (OWASP-minimum parameters or stronger).
- [ ] Opaque, DB-backed sessions in httpOnly, `SameSite=Lax` cookies — never a JWT holding user data client-side.
- [ ] `Origin` allowlisting on every WebSocket/WebRTC signaling endpoint, not just REST.
- [ ] Input validation on every endpoint (Pydantic models, not hand-rolled checks).
- [ ] Rate limiting on auth endpoints and on voice-session creation, even without Redis (in-process limiter is acceptable for the single-worker MVP; revisit when scaling to multiple workers).
- [ ] No internal service address, model endpoint, or API key ever reaches browser-visible code, error messages, or responses.
- [ ] Dependency and container scanning before any deployment (tooling choice deferred to Stage 11).

## Data protection and privacy

- [ ] Itemized, specific consent at signup covering: account data, conversation storage, and memory. Withdrawal must be as easy as giving consent.
- [ ] Age gate beyond self-declaration; re-check on minor-signal detection, not just at signup. **Counsel**: adequacy of the chosen method.
- [ ] No audio stored by default. If audio storage is ever added for debugging, it must be opt-in, time-limited, and disclosed.
- [ ] Full erasure on request: soft-delete immediately (login blocked), hard-delete across all tables in DATABASE_SCHEMA.md within a defined window, and remove from backup rotation on a defined schedule — the window and schedule to be set at Stage 8 and documented here.
- [ ] Breach notification process: report to the Data Protection Board and affected users without delay; no materiality threshold under DPDP.
- [ ] Data export (portability) available on request.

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
