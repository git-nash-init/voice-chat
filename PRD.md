# Product Requirements Document

Status: draft from the approved engineering plan, 2026-11-06. Revisit after Stage 7 (go/no-go).

## Vision

A premium, India-first web platform where users have natural, low-latency voice conversations with AI female characters in Hindi, English and Hinglish. Text chat is also supported. The product must feel like a polished companion, not a chatbot demo, built on self-hosted open models with no mandatory paid AI API.

## Users

- Primary: Hindi/English bilingual adults in India, 18+, wanting a conversational companion.
- Admin: operator managing characters, plans and moderation.

## Core experience

- Real-time voice conversation with barge-in (user can interrupt the AI mid-sentence).
- Text chat as an alternative or companion to voice.
- Choice of at least 4 distinct AI female characters, each with its own personality, voice and conversational style, configured in the database (not hardcoded).
- User-controlled, persistent memory: users can view and delete what is remembered.
- Responsive, premium UI across desktop and mobile.

## Pages (first release)

1. Landing
2. Login / registration
3. Character discovery
4. Character profile
5. Voice conversation interface (avatar, call controls, waveform, mute, duration, connection and privacy indicators)
6. User dashboard
7. Conversation history
8. Account settings
9. Plans (display only; no payment integration in the first release)
10. Admin dashboard (character and user management, basic moderation)

## Non-functional requirements

- Latency and quality gates are defined in [benchmarks/gates.yaml](../benchmarks/gates.yaml) and must pass before voice ships to users.
- 18+ only, with age assurance beyond self-declaration; non-explicit content only.
- AI disclosure at conversation start and periodically during long sessions.
- Deterministic crisis-language detection (Hindi/English/Hinglish) that interrupts roleplay and refers to Tele-MANAS (14416) and emergency services (112), never paywalled.
- Full data erasure on request, including backups, on a defined schedule.
- India-only at launch (geofenced), to scope initial regulatory obligations.
- No dark patterns: no guilt-tripping on exit, no paywalled affection, no artificial streaks.

## Explicitly out of scope for the first release

- Payment processing (UI only).
- Photorealistic video avatars (architecture stays ready for it; see TECHNICAL_ARCHITECTURE.md).
- Multi-region deployment.
- Any paid AI API as a default path.

## Open questions for the owner

- Whether to accept a paid API as an opt-in fallback if no open Hindi TTS clears the quality gate (Stage 7 decision).
- Target production hosting tier and budget once capacity is load-tested.
- Final character names, personalities and visual identity sign-off (see IMAGE_GENERATION_MANIFEST.md).
