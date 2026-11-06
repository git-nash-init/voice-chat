# Development roadmap

Each stage ends with committed, measured results before the next begins. Stage 7 is a decision point for the project owner, not an automatic continue.

- [x] **Stage 1 — Foundation.** Git repo, license ledger, frozen gates (`benchmarks/gates.yaml`), environment report, and this set of docs.
- [x] **Stage 2 — TTS bake-off.** License screen first (most likely failure point), then standalone speed and quality tests for Kokoro, Supertonic 3, Chatterbox Hindi, Magpie against the frozen gates.
- [x] **Stage 3 — STT and LLM benchmarks.** faster-whisper WER/latency; `llama-bench` for Qwen3.5-2B and Nemotron Hindi 4B at `-ngl 0` and on Vulkan, `-t 2` vs `-t 4`.
- [x] **Stage 4 — Hindi text layer.** Script routing, normalization, sentence chunking, LLM output style — built test-first (`server/text/`, `tests/text/`).
- [x] **Stage 5 — Combined offline run.** File-in/file-out through all three engines together, plus a 15-minute soak test for memory stability. **End-to-end latency gate fails** (STT-dominated, 5.85-83s vs. a 3.5s/5.0s gate); soak gate passes on the measurable parts. See `benchmarks/results/STAGE5_NOTES.md`.
- [x] **Stage 6 — Live voice spike.** Pipecat + SmallWebRTC on Pipecat's built-in browser test page, confirmed working on Windows (no WSL2 fallback needed) with the real STT/LLM/TTS stack wired together. **Real barge-in (live human speech + interruption) still needs a manual test by the project owner** -- the automated environment used to build this can't capture real microphone input. See `stage6_voice_spike/STAGE6_NOTES.md`.
- [ ] **Stage 7 — Go/no-go.** Present measured results and listening-test scores to the owner; decide target hardware and whether any model needs replacing.
- [ ] **Stage 8 — Backend core.** PostgreSQL, auth, age gate, crisis-detection routing, consent capture, erasure job, rate limits.
- [ ] **Stage 9 — Conversation.** Text chat, history, user-controlled memory, 4 characters seeded in the DB, usage limits.
- [x] **Stage 10 — Website (first pass, all 10 pages exist).** Next.js 16 + Tailwind 4 in `web/`. Real, working pages: landing, character discovery, character profile (dynamic route), the voice call interface (wired to the actual Stage 6 backend via `@pipecat-ai/client-js`, no login required), and plans (display-only). Honest "coming soon" stubs, not dead links, for login/dashboard/history/account/admin -- each explains exactly what backend piece (Stage 8/9) it's waiting on. typecheck/lint/build all clean across all routes.
- [ ] **Stage 11 — Deployment preparation.** Docker Compose (untestable on this machine, reviewed not verified), Caddy, TURN, monitoring, backup strategy, counsel review. **Nothing is published without separate, explicit approval.**

## Why this order

The UI is deliberately built last, after the voice pipeline is proven, so the product is not built on top of a pipeline that may still need to change (e.g. if every Hindi TTS candidate fails the quality gate and the owner picks a different path at Stage 7).
