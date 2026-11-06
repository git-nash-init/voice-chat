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
