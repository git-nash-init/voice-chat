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

## D-012, 2026-11-06: Use huggingface_hub's downloader, never raw curl, for large HF files
Three incidents in one session: Chatterbox's model download stalled 22 min then failed;
two curl downloads of a 1.2 GB Qwen GGUF were silently truncated (once with a TLS error at
~81%, once earlier with no error at a much smaller size). Switching to
`huggingface_hub.hf_hub_download` fixed both LLM downloads immediately with exact expected
byte counts. Any file over ~500 MB from Hugging Face should use that library, not curl,
on this network. [V]

## D-013, 2026-11-06: Qwen3.5-2B is the sole LLM candidate; Vulkan hurts on this iGPU
Measured via llama-bench: Qwen3.5-2B hits 8.86-9.19 tok/s on CPU, clearing the gate's 8 tok/s
minimum; Nemotron Hindi 4B tops out at 6.10 tok/s on CPU, failing the gate despite its better
Hindi benchmark score. Vulkan (Intel UHD, reported "matrix cores: none") made both models
roughly half to a third as fast as CPU-only -- do not offload to this iGPU in production.
Nemotron is set aside, not rejected outright, in case Qwen's Hindi quality fails later review
or GPU hosting becomes available. [V]

## D-014, 2026-11-06: Hindi text layer built test-first; romanized-Hindi/English split is a known-lossy heuristic
64 unit tests in `tests/text/` written before `server/text/` existed, all passing.
Script/language classification (`classify_language`) is Unicode-range counting plus a
~45-word romanized-Hindi list, not a trained language-ID model — it cannot reliably tell
romanized Hindi from English in Latin-only text. This is logged as the most likely place
Stage 5/6 testing finds a real routing bug, not glossed over. Numeral-to-words TTS
conversion was deliberately not built (only `₹`/`%` expansion); a half-correct
implementation would be worse than relying on espeak-ng's own digit pronunciation. Also
corrected TESTING_STRATEGY.md, which had bundled Stage 8's crisis-detection routing into
the Stage 4 bullet, contradicting DEVELOPMENT_ROADMAP.md. [V]

## D-015, 2026-11-06: STT is the dominant combined-load bottleneck, not TTS or the LLM
Stage 5's combined run (STT+LLM+TTS together, `llama-server` live) measured
`end_to_end_first_audio` at 5.85-83.30s per sample against a 3.5s/5.0s gate -- failing on
every sample. faster-whisper `small` STT took 4-81s per utterance and accounts for
essentially all of that; LLM first-token (0.38-1.50s) and TTS synthesis were comparatively
fast. Secondary findings: TTS RTF-with-LLM-running failed the 0.7 gate on the shortest
utterance (0.914) though it passed standalone in Stage 2, and LLM tok/s dropped to 5.57
(failing the 8 tok/s gate) on the longest reply under contention, versus ~9 tok/s
standalone in Stage 3. Any Stage 7 hosting decision needs real STT throughput headroom
(most likely GPU acceleration specifically for STT), independent of whatever TTS/LLM end
up needing. [V]

## D-016, 2026-11-06: `/no_think` does not disable Qwen3.5 thinking on this llama-server build; `chat_template_kwargs.enable_thinking=false` does
Appending `/no_think` to the prompt (the documented Qwen convention) had no effect in a
manual test against this `llama-server` instance -- the model still emitted a full
`reasoning_content` block and spent its entire token budget on it, returning empty
`content`. Passing `"chat_template_kwargs": {"enable_thinking": false}` in the request
body works. Confirmed by direct `curl` test before fixing `combined_offline_bench.py`,
per the plan's explicit flag to verify thinking-mode-off rather than assume it. [V]

## D-017, 2026-11-06: 15-minute soak test passes on memory, leaves hard-fault check unverified
88 cycles of LLM+TTS load over 15 minutes: system free RAM stayed 774-1585 MB (gate:
>=500 MB, pass), no OOM, and neither `llama-server`'s RSS (plateaued ~2.4 GB after the
first few cycles) nor the Python process's RSS (+35 MB over 88 cycles) grew unbounded.
Sustained hard page faults were not measured -- `psutil` doesn't cheaply expose that
counter on Windows -- so that part of the gate is left explicitly unverified rather than
assumed passing. A longer soak (hours) is still needed before treating this as settled
for a production decision. [V]

## D-018, 2026-11-06: Pipecat + SmallWebRTC confirmed working on Windows, closing D-003's open risk
`pipecat-ai[webrtc,whisper,silero] 1.15.0` imports, constructs, and serves cleanly on
Windows -- full pipeline (WhisperSTTService/faster-whisper, OpenAILLMService pointed at
our local llama-server, a custom TTSService wrapping Supertonic 3, SileroVADAnalyzer)
wired together without errors, server reachable, Pipecat's built-in browser test UI
("Prebuilt") served correctly. Found and fixed 3 real bugs along the way: Windows
console cp1252 can't print Pipecat's startup banner (fix: `PYTHONUTF8=1`); the CLI
transport flag is `webrtc` not `smallwebrtc`, and this installed version's real API
(`PipelineTask`/`PipelineRunner`, `llm_response_universal` import path) differs from
what Context7's docs showed (confirmed via direct `inspect.signature` on the installed
package rather than trusting docs); two pip packages (`python-multipart`,
`pipecat-ai-prebuilt`) are needed but not pulled in by the `webrtc` extra. Real barge-in
(human speech, live interruption) was NOT verified -- the automated browser pane used to
open the test UI blocks microphone access by design, confirmed via its own
`mediaStateUpdated` event log -- so that remains a pending manual test for the project
owner, consistent with TESTING_STRATEGY.md's own plan to split this into an automatable
WAV-replay check and a live manual one. [V]

## D-020, 2026-11-07: Fixed a crash-on-connect bug; Qwen3.5's chat template requires a user turn to exist
The owner's live test (in their own browser, past the mic-access sandbox limit this
session can't cross) got a real connection and a running call-duration timer -- the
WebRTC/VAD/UI stack genuinely works end to end -- but every turn failed with
`Jinja Exception: No user query found in messages`. Root cause: `on_client_connected`
queued an `LLMRunFrame()` to trigger the bot's opening greeting with only a system
message in context, no user turn. Qwen3.5's chat template explicitly raises rather than
degrading gracefully when asked to generate with zero user-role messages present.
Fixed in `stage6_voice_spike/bot.py` by adding a short kickoff user message
("the call just connected, say hello") to context before queuing the greeting frame.
Also added turn-state UI (ringing animation before connect, a "Thinking" state between
the user finishing speaking and the bot replying) to `web/src/app/call/page.tsx`, since
Stage 5's measured STT/LLM/TTS latency (4-83s per turn) can otherwise look identical to
the page being frozen. [V]

## D-019, 2026-11-07: Live test found and fixed a real LLM bug; GPU variant moved to Colab (research spike, not hosting)
The owner's live test got no voice reply at all. Root cause, found in `stage6_bot.log`:
`InputParams.extra` merges straight into the OpenAI SDK's `create(**params)` call, which
rejects unrecognized top-level keys -- `chat_template_kwargs` must be nested under
`extra_body` (`extra={"extra_body": {"chat_template_kwargs": {...}}}`), not passed
directly. Every LLM turn was failing silently, so TTS never ran -- unrelated to hardware
or STT quality. Fixed and confirmed against `llama-server` with the real SDK before
restarting. Separately, the owner asked to move to Google Colab for GPU; no Colab MCP
server is connected in this session (checked), so `colab_voice_spike.ipynb` was written
for the owner to run themselves (faster-whisper `medium` on CUDA instead of `small` on
CPU; Qwen3.5-2B via `llama-cpp-python` with full GPU offload instead of CPU-only
`llama-server`, worth testing since Stage 3 found GPU offload *hurt* on the laptop's
non-tensor-core iGPU; a Cloudflare quick tunnel for public access, no signup). This is a
one-off research spike to inform Stage 7, explicitly not a hosting decision -- Colab's
free tier has no availability guarantee and a ~90-minute idle timeout. The notebook was
written and syntax-validated but not executed; no Colab tool exists here to run it. [V]

## D-021, 2026-11-08: Supabase Auth replaces the planned FastAPI-native auth (owner decision, explicit)
TECHNICAL_ARCHITECTURE.md's Auth section previously chose "FastAPI-native: argon2
password hashing, opaque server-side sessions... No third-party auth service, to keep
the whole stack self-hostable." The owner explicitly asked for Supabase (database +
auth), connected a Supabase project via MCP, and asked specifically for full read/write
access rather than the read-only default the Supabase docs' own `claude mcp add`
example produces -- this itself is now a standing preference (see this session's
memory file). Supabase Auth (`auth.users` + GoTrue) is adopted instead of a
reimplemented `users`/`sessions` table. GoTrue is itself open-source/self-hostable, so
this doesn't abandon the self-hostability principle, just the "we hand-build it"
framing -- but it does reverse a logged decision, which is why this gets its own entry
rather than a silent edit.
**Trade-off, stated plainly, not hidden:** Supabase sessions are JWT-based (short-lived
access token + rotating refresh token via `@supabase/ssr` cookies), which contradicts
`SECURITY_CHECKLIST.md`'s "opaque, DB-backed session... never a JWT holding user data
client-side" line. The mitigation: short token expiry with silent refresh (handled by
`web/src/proxy.ts`, Next 16's renamed `middleware.ts`), refresh-token rotation, and Row
Level Security (D-022) enforcing per-user isolation independent of what the JWT claims
-- a real, defensible net-positive, not a hand-wave. `SECURITY_CHECKLIST.md` updated to
reflect this rather than left checked as if still literally true. [V]

## D-022, 2026-11-08: Row Level Security is the real per-user isolation mechanism now
`SECURITY_CHECKLIST.md` was written for an API-layer isolation model (every endpoint
checks the session) and never mentions RLS. Now that Postgres is Supabase-hosted and
reachable with a publishable key from some client flows, RLS is the real boundary, not
just an API promise. Default-deny on every table (`profiles`, `conversations`,
`messages`, `memories`, `usage_events`, `characters`, `plans`, `audit_log`), applied via
Supabase MCP migrations, verified with `get_advisors` after every change (two real
findings fixed before moving on: a `SECURITY DEFINER` trigger function callable
directly via REST RPC by `anon`/`authenticated`, revoked; and RLS policies re-evaluating
`auth.uid()` per-row instead of once-per-query, rewritten with `(select auth.uid())`
per Supabase's documented perf fix). Confirmed clean on both security and performance
advisors (aside from expected "unused index" noise on an empty database). [V]

## D-023, 2026-11-08: Colab MCP ruled out as the public site's compute layer (now in the permanent record)
Already reached in conversation (`colab-proxy-mcp` in `.mcp.json` bridges to a Colab tab
open in this session's own browser; the hosted `colaboratory.googleapis.com/mcp` API is
also account-bound with subscription-tier quotas for one Google account's own runtimes)
-- logged here so the reasoning survives in the append-only record, not just chat
history. Neither is a multi-tenant API a deployed Next.js backend could call per public
visitor. The owner's own original brief anticipated this exact possibility ("if
unsupported, identify the correct alternative architecture, keep the compute layer
modular"). No change to the existing voice pipeline (`stage6_voice_spike/bot.py`)
follows from this -- it stays a local dev demo pending a real hosting decision at Stage
7/11, unchanged and unbudgeted. [V]

## D-024, 2026-11-08: Generic Python-execution/job-management feature confirmed out of scope
The owner's original brief described a `NEXT.JS BACKEND -> COMPUTE -> GOOGLE COLAB ->
RESULT` flow with execution progress streaming, which reads as a generic "run arbitrary
Python with live progress" feature distinct from the voice pipeline. Asked directly
whether this was about the voice feature or a separate thing the owner wanted; the
answer was "I don't know, I just want the website working... production grade ready...
all features working." No separate Python-execution feature is described anywhere in
PRD.md, API_DOCUMENTATION.md, or DATABASE_SCHEMA.md, and the owner could not articulate
a concrete use for one beyond the voice feature already covered. **Not built** -- logged
as a decision so it reads as deliberately scoped out, not an oversight, to whoever reads
this record next. If a genuine separate use case surfaces later, it needs its own
scoping from scratch. [V]

## D-025, 2026-11-08: /call requires login; 30-day erasure window (owner decisions, explicit)
Two explicit choices made when reviewing the Supabase/production-website plan, reversing
the plan's own first-drafted defaults: `/call` requires an authenticated session rather
than staying anonymous-capable (every call now ties to a `conversations` row from the
start, so `/history`/`/dashboard` are populated from real usage, not just a hypothetical
future state) -- enforced in `web/src/proxy.ts` and re-verified server-side in
`web/src/app/call/page.tsx`, consistent with every other protected page in this app.
Erasure window: 30 days from a deletion request to permanent purge including backups,
implemented so far as soft-delete + immediate forced sign-out
(`web/src/app/account/actions.ts`); the actual scheduled hard-delete purge job (pg_cron
or an Edge Function) is **not yet implemented** -- flagged as a follow-up, not silently
assumed done. [V]
