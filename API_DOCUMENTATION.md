# API documentation (draft)

No endpoints exist yet; this is the Stage 8/9 contract sketch, to be corrected as built. Base path `/api/v1`. Auth via httpOnly session cookie unless noted.

## Auth

- `POST /auth/register` — email, password, date of birth, consent version. Rejects under-18.
- `POST /auth/login` — issues session cookie.
- `POST /auth/logout` — revokes session, closes any open WebRTC/WebSocket connections for that session.

## Characters

- `GET /characters` — active characters for discovery (public fields only).
- `GET /characters/{slug}` — full profile.

## Conversation (text)

- `POST /conversations` — start a conversation with a character.
- `POST /conversations/{id}/messages` — send a text message; streams the reply (SSE).
- `GET /conversations` — list history.
- `DELETE /conversations/{id}` — delete a conversation and its messages.

## Voice

- `WS /voice/signal` — WebRTC signaling (SDP/ICE) for Pipecat SmallWebRTC, authenticated via the session cookie at handshake, `Origin` allowlisted.
- Data channel events, server→client: `utterance_start`, `utterance_end`, `tts_chunk_meta`.
- Data channel events, client→server: `playback_started`, `playback_finished{position_ms, interrupted}`.

## Memory

- `GET /memory` — list stored memories for the current user.
- `DELETE /memory/{id}` — delete one memory.
- `DELETE /memory` — delete all memory for the current user.

## Account

- `GET /account` / `PATCH /account` — profile and settings.
- `POST /account/erase` — request full data erasure (see SECURITY_CHECKLIST.md for the processing window).
- `POST /account/export` — export stored data (DPDP data-portability expectation).

## Admin (requires `is_admin`)

- `GET/POST/PATCH /admin/characters` — manage character configs.
- `GET /admin/users` — moderation view, no plaintext secrets ever returned.
- `GET /admin/audit-log`

## Internal (not exposed to the browser)

- `llama-server` HTTP API (OpenAI-compatible `/v1/chat/completions`, streaming), reached only from the backend process, never from the client.
- STT/TTS engine processes, reached only from the backend.

## Conventions to be enforced

- No model endpoint, API key, or internal service address ever reaches browser-visible code or responses.
- Every mutating endpoint requires the session cookie and `Origin` check; none accept a bearer token in a query string.
