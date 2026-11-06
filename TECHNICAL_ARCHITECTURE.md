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

FastAPI-native: argon2 password hashing, opaque server-side sessions in an httpOnly, `SameSite=Lax` cookie, strict `Origin` allowlisting on both the WebSocket/WebRTC signaling endpoint and the REST API. No third-party auth service, to keep the whole stack self-hostable.

## Future video avatars (not built now)

The pipeline exposes a clean seam for this without committing to it:
- TTS audio is tapped before playout as a parallel stream (PCM16, fixed frame size, timestamped), rather than coupled directly to the browser sink.
- Playback events (`utterance_start`, `utterance_end`, `clear_buffer` downstream; `playback_started`, `playback_finished{position, interrupted}` upstream) already exist for barge-in and are reused by any future avatar renderer.
- No avatar renderer, GPU allocation, or video transport is part of the first release. See MODEL_COMPARISON.md for why (licensing and GPU cost).

## Deployment shape (for later, not yet tested)

Docker Compose for: backend, `llama-server`, STT/TTS worker(s), Postgres, Caddy (TLS). This cannot be tested on this machine because its `docker` command is a non-functional shim `[V]` — Compose files will be written and reviewed, then validated on a real environment before relying on them.
