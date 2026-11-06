# Technical decision log

Newest last. Evidence: **[V]** primary source or measured here, **[R]** third-party report, **[E]** estimate.

## D-001, 2026-11-06: Treat this laptop as a test bench, not a host
Inspection found an i3-10110U (2C/4T) and 11.85 GB RAM, not the Ryzen 5 and 16 GB in the brief [V]. It can prove the pipeline for one user. Commercial launch needs a separate hosting decision at Stage 7.

## D-002, 2026-11-06: Prove voice before building the UI
The likeliest failure is Hindi TTS quality and speed on CPU. Stages 2-6 test it before any product page is built.

## D-003, 2026-11-06: WebRTC via Pipecat SmallWebRTC, not a custom WebSocket
Browser echo cancellation is only guaranteed for WebRTC audio [V]. Pipecat provides barge-in, truncation and local-model support, BSD-2. FastRTC looks stalled; LiveKit adds a server process and reported Windows friction [R]. Scale path: Pipecat's LiveKit transport.

## D-004, 2026-11-06: Engines stay framework-independent
STT, LLM and TTS are plain classes with thin Pipecat adapters behind one `SessionRunner`, so a framework change does not touch model code.

## D-005, 2026-11-06: PostgreSQL only
A review rejected dual SQLite and Postgres targets because migrations and vector queries diverge. Portable binaries avoid an admin install.

## D-006, 2026-11-06: No vectors, Redis or Smart Turn in the first pass
At a few dozen memories per user, recency and keywords suffice [E]. One backend process does not need Redis [V]. Smart Turn is added only if Silero alone fails.

## D-007, 2026-11-06: Reject non-commercial voices and models
Piper priyamvada (CC BY-NC-SA dataset), XTTS-v2, MMS-TTS, S1-mini and Voxtral are rejected [V]. Indic-Speak is held because hosted API use needs written sign-off [R].

## D-008, 2026-11-06: 18+, non-explicit, India-only at launch
Explicit sexual content is the main blocker across payment and app store policies [V]. India-only defers NY, California, EU, Washington and Oregon obligations. Counsel review is required before launch.

## D-009, 2026-11-06: Gates frozen before measuring
`benchmarks/gates.yaml` was fixed before any result existed. Changes need a log entry and owner approval.

## D-010, 2026-11-06: All four characters are adult women
The research draft proposed two men. The brief specifies female characters, so all four are original women aged 25+.

## D-011, 2026-11-06: Supertonic 3 is the leading Hindi TTS candidate after measurement
Measured on this machine, standalone: Supertonic 3 RTF p50=0.44, p95=0.61 (clears the 0.7 gate
with margin); Kokoro RTF p50=0.95, p95=1.15 (fails already, standalone); Magpie via
NeMo-Speech.cpp produced truncated audio at an implied RTF of ~7-10 (disqualified); Chatterbox's
model download failed on a Hugging Face infrastructure error and was not retried, given it was
already the least attractive candidate (heaviest install, reported retired, unresolved
reference-voice licensing). None of this is a quality judgment — the native-speaker listening
test (benchmarks/listening_test.html) is still required before any candidate is approved, per
gates.yaml. [V]
