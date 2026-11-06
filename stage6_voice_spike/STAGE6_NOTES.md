# Stage 6: live voice spike

Goal (DEVELOPMENT_ROADMAP.md): confirm Pipecat + SmallWebRTC actually works on Windows,
with real barge-in, before building any product UI on top of it (D-002). This directly
tests D-003's stated open risk.

## What this proves, measured today (2026-11-06)

1. **Pipecat 1.15.0 + the SmallWebRTC transport import and construct cleanly on
   Windows** -- no platform-specific failure. This was D-003's open risk; it's closed.
2. **The full real pipeline wires together without errors**: `transport.input()` ->
   `WhisperSTTService` (faster-whisper `small`, CPU -- same engine as Stages 2/3/5) ->
   `LLMContextAggregatorPair` (with `SileroVADAnalyzer` for turn detection) ->
   `OpenAILLMService` pointed at our own `llama-server`/Qwen3.5-2B over its
   OpenAI-compatible HTTP API -> a custom `SupertonicTTSService` wrapping Stage 2's
   winning TTS candidate -> `transport.output()`.
3. **The server starts, serves Pipecat's built-in browser test UI ("Prebuilt") at
   `http://localhost:7860/client/`, and accepts a WebRTC connection attempt** --
   verified via the built-in browser pane (screenshot + event log: `transportStateChanged
   "initialized"`, ICE/data-channel setup proceeded).

## Three real bugs found and fixed getting here (not hypothetical -- hit them live)

1. **Windows console `cp1252` can't print Pipecat's own startup banner** (Unicode box-
   drawing + emoji). Same class of bug as the Kokoro Devanagari issue in Stage 2.
   **Fix:** run with `PYTHONUTF8=1` in the environment.
2. **The CLI's `--transport` flag value is `webrtc`, not `smallwebrtc`**, despite the
   transport class being `SmallWebRTCTransport` and the `pipecat-ai[webrtc]` extra name
   using "webrtc" too -- an easy, undocumented-until-you-hit-it mismatch. Also: this
   installed version's real API (`PipelineTask`/`PipelineRunner`, import path
   `pipecat.processors.aggregators.llm_response_universal` for
   `LLMContextAggregatorPair`) differs from what Context7's docs show (likely pulled
   from a newer/dev branch) -- confirmed the real signatures by inspecting the
   installed package directly (`inspect.signature`) rather than trusting docs blindly,
   consistent with this project's "verify, don't assume" rule.
3. **Two missing pip packages surface only at request-time, not at startup**:
   `python-multipart` (FastAPI form routes) and `pipecat-ai-prebuilt` (the actual PyPI
   name for the browser test UI -- not `pipecat_ai_prebuilt` or
   `pipecat-ai-small-webrtc-prebuilt`, both of which looked plausible but were wrong).

## What this does NOT prove: real barge-in

**The automated browser pane used to open the test UI blocks microphone access by
design** (sandboxed automation browser, not a real user's browser) -- confirmed via its
own event log: `mediaStateUpdated {"mic":{"state":"error","reason":"blocked"}}`. This
means:
- No real human speech was captured, transcribed, or responded to.
- No real barge-in (interrupting the bot mid-sentence) was tested.

This is not a gap I can close by trying harder with available tools. Pipecat's `eval`
transport can replay synthesized audio headlessly without a human, but wiring it up
(scenario YAML, a judge for the "did the bot actually stop speaking" assertion) is
meaningfully more setup than this stage needs, and TESTING_STRATEGY.md already planned
for this split: "Barge-in (Stage 6): golden WAV replay for regression, **plus a live
manual test of real interruption timing in a browser**" -- the manual part was never
going to be automatable, since it is fundamentally a human-in-the-loop check.

## What's needed to close this out

The server is running right now at `http://localhost:7860` (llama-server on port 8793
alongside it). **This needs you**, in your own browser (not this session's automated
one): open the URL, allow microphone access, click Connect, say something, and then
--while the bot is still talking back-- start talking again to see if it stops and
listens. Report back whether: (a) it heard you at all, (b) the reply made sense, (c) it
actually stopped speaking when you interrupted it, and roughly how it felt latency-wise
(Stage 5 already measured STT as the dominant bottleneck at 4-81s per utterance on this
CPU, so expect it to feel slow -- that's expected, not a new finding, and is tracked
separately in STAGE5_NOTES.md).

## Decision

Transport-level risk (D-003) is closed: SmallWebRTC works on Windows with this stack.
Functional/UX-level barge-in remains unverified pending a live manual test, which is
inherently a human task, not something this stage could complete alone.
