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

## Update 2026-11-07: live test found a real bug, now fixed; moved to Colab for GPU

The owner ran the live test above and got **no voice reply at all**, plus noted STT
capture quality was poor. Checking `stage6_bot.log` found the real cause of the first
problem: **every LLM call was crashing**, not a hardware issue --

```
OpenAILLMService exception: AsyncCompletions.create() got an unexpected keyword
argument 'chat_template_kwargs'
```

`BaseOpenAILLMService.InputParams.extra` merges its dict straight into the OpenAI SDK's
`create(**params)` call (`params.update(self._settings.extra)` in
`pipecat/services/openai/base_llm.py`), which only accepts keys the SDK itself
recognizes. `chat_template_kwargs` needs to be nested under `extra_body` instead:
`extra={"extra_body": {"chat_template_kwargs": {"enable_thinking": False}}}`. Confirmed
the fix directly against `llama-server` with the real `openai` SDK before touching
`bot.py` again. **Every single turn in the live test failed silently at the LLM step**,
so no TTS ever ran -- this fully explains "no voice reply," independent of STT quality
or hardware.

The STT quality complaint is real and separate: faster-whisper `small` on this CPU is
known-noisy (Stages 3 and 5 already measured this). Rather than guess whether GPU
acceleration would fix it, the owner chose to set up a GPU-backed version on Google
Colab -- `colab_voice_spike.ipynb` in this directory. It reuses the same pipeline with
two changes: faster-whisper `medium` (not `small`) on CUDA instead of CPU, and Qwen3.5-2B
served via `llama-cpp-python` with full GPU offload (`n_gpu_layers=-1`) instead of
`llama-server` CPU-only -- worth testing specifically because Stage 3 found GPU offload
*hurt* on the laptop's Intel iGPU (no matrix cores), and a T4's real tensor cores are a
genuinely different case. Public access is via a Cloudflare quick tunnel
(`trycloudflare.com`, no signup needed, unlike ngrok).

**This could not be run or debugged from this session** -- no Colab MCP server is
connected here, confirmed by checking available and deferred tools. The notebook was
written and syntax-checked (JSON structure + the embedded Python module both validated
locally) but never executed; the owner runs it in their own Colab account and reports
back results or errors.

Also explicitly **not** a replacement for a real hosting decision: Colab's free tier has
no availability guarantee, a ~90-minute idle timeout, and ToS that doesn't permit
persistent backend hosting. This is a one-off research spike to answer "would GPU
actually fix the quality/latency problems," feeding into the Stage 7 go/no-go, not an
infrastructure choice.
