# Technical architecture

See [TECHNICAL_DECISION_LOG.md](TECHNICAL_DECISION_LOG.md) for the reasoning behind each choice, and [MODEL_COMPARISON.md](MODEL_COMPARISON.md) for model-level detail.

## Pipeline

```text
Browser (Next.js 16, mic via getUserMedia, AEC on)
   | WebRTC audio + data channel
Pipecat 1.15 + SmallWebRTC
   -> Silero VAD (server-side)
   -> faster-whisper (STT, multilingual, language-hinted)
   -> ConversationEngine
        - character config (DB)
        - deterministic safety/crisis check (before LLM)
        - Hindi text layer (script routing, normalization, chunking)
        - memory (recency + keyword + explicit "remember this")
   -> llama-server (LLM, OpenAI-compatible HTTP, streaming)
   -> output safety filter
   -> sentence chunker
   -> TTS engine (candidate chosen at Stage 7)
   -> back to browser over the same WebRTC session
Playback events (client -> server): position reached, interrupted
   -> truncate stored history to what was actually heard
```

## Why WebRTC, not a custom WebSocket

Browser echo cancellation (`getUserMedia` AEC) is only reliably guaranteed for `RTCPeerConnection` audio; results for WebSocket-delivered audio played through Web Audio are mixed across browsers `[V/R]`. TCP-based transport also stalls under packet loss in a way that hurts live voice `[R]`. Pipecat's SmallWebRTC transport gives this without a full SFU, and ships barge-in and local-model support (faster-whisper, custom TTS, any OpenAI-compatible LLM endpoint).

## Framework boundary

Pipecat is used, not trusted blindly. Each engine (STT, LLM, TTS) is a plain Python class with its own interface, independently testable without Pipecat running. A thin adapter layer connects them to Pipecat's pipeline. One `SessionRunner` interface (start, stop, events) is the only thing product code depends on — if Pipecat is ever replaced (e.g. by self-hosted LiveKit at scale), only the adapter layer changes.

## Barge-in

- VAD runs server-side first; client-side VAD may be added later for perceived responsiveness, not correctness.
- On interruption: cancel the in-flight LLM stream, stop TTS synthesis, discard unplayed audio, and commit to conversation history only the text that was actually spoken (tracked via playback-position events from the client, the same pattern used by OpenAI's Realtime API and by LiveKit).
- False-trigger mitigation: rely first on browser AEC; add a minimum-words-before-interrupt strategy if short utterances ("haan", "ok") prove to trigger too often.

## Hindi text layer

STT output may arrive in Devanagari, Latin-script Hindi, or mixed Hinglish. This layer:
- Canonicalizes script for internal processing, but keeps the **display** text (what the user sees) separate from the **TTS** text (numbers, ₹, and embedded English words normalized for correct pronunciation).
- Chunks LLM output on `।` and sentence boundaries, emitting a short first clause so TTS can start before the full reply is generated.
- Enforces a system-prompt style: short spoken replies, no markdown, no emoji.
- Keeps the prompt prefix stable (character card, safety instructions) and places per-conversation memory last, to preserve KV-cache reuse in `llama-server`.

## Data layer

- PostgreSQL only (see TECHNICAL_DECISION_LOG D-005). No SQLite/Postgres dual-targeting.
- No Redis in the MVP; the backend runs as one process. Redis is revisited only when multiple workers are needed (shared rate limits, cross-worker event fan-out).
- No vector database in the first pass; memory starts with recency + keyword matching and explicit "remember this" capture. pgvector can be added later without a schema rewrite if memory volume grows.

## Auth

**Supabase Auth** (`auth.users` + GoTrue), not the originally-planned FastAPI-native
argon2/opaque-session implementation -- reversed per the owner's explicit request; see
`TECHNICAL_DECISION_LOG.md` D-021 for the full reasoning. GoTrue is itself
open-source/self-hostable, so this keeps the spirit of "no mandatory third-party
service" even though the implementation changed. `@supabase/ssr` wires it into Next.js:
`web/src/lib/supabase/client.ts` (browser), `server.ts` (Server Components/Actions,
cookie-backed), `admin.ts` (service-role, server-only, for operations RLS can't express
-- forced sign-out, admin user listing). `web/src/proxy.ts` (Next.js 16's rename of
`middleware.ts`) refreshes the session cookie on every request and redirects logged-out
requests away from protected routes (`/call`, `/dashboard`, `/history`, `/account`,
`/admin`) -- a UX convenience, not the real authorization boundary. Every protected
Server Component re-verifies via `supabase.auth.getUser()` (not `getSession()`, per
Supabase's own guidance against trusting an unverified JWT), and Row Level Security
(see `DATABASE_SCHEMA.md`) enforces per-user data isolation independently at the
database layer -- the real boundary, not just an API-layer promise.

**Trade-off, stated plainly:** Supabase sessions are JWT-based (short-lived access
token + rotating refresh token in cookies), which is a real reversal of the original
"opaque session, never a JWT" choice. The mitigation -- short token expiry with silent
refresh, refresh-token rotation, RLS enforcing isolation independent of JWT claims -- is
a defensible net-positive, not a hand-wave; see D-021/D-022 and the updated
`SECURITY_CHECKLIST.md`.

Age verification (18+, PRD.md) and consent capture stay entirely app-level --
Supabase Auth has no native age gate. Sign-up rejects under-18 before `signUp()` is
even called (`web/src/app/login/actions.ts`); DOB is still self-declared, not verified
against an ID, and consent is a single versioned checkbox, not itemized per category --
`SECURITY_CHECKLIST.md`'s stronger requirements on both remain open, not closed by this
work.

## Future video avatars (not built now)

The pipeline exposes a clean seam for this without committing to it:
- TTS audio is tapped before playout as a parallel stream (PCM16, fixed frame size, timestamped), rather than coupled directly to the browser sink.
- Playback events (`utterance_start`, `utterance_end`, `clear_buffer` downstream; `playback_started`, `playback_finished{position, interrupted}` upstream) already exist for barge-in and are reused by any future avatar renderer.
- No avatar renderer, GPU allocation, or video transport is part of the first release. See MODEL_COMPARISON.md for why (licensing and GPU cost).

## Deployment shape (for later, not yet tested)

Docker Compose for: backend, `llama-server`, STT/TTS worker(s), Postgres, Caddy (TLS). This cannot be tested on this machine because its `docker` command is a non-functional shim `[V]` — Compose files will be written and reviewed, then validated on a real environment before relying on them.
