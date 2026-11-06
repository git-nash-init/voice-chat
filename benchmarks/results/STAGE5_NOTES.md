# Stage 5: combined offline run and soak test

Measured 2026-11-06 on this machine (i3-10110U, 2C/4T), with `llama-server` (Qwen3.5-2B
Q4_K_M, `-t 2 -ngl 0`) already running and faster-whisper (`small`, int8) + Supertonic 3
loaded in the same process, so the gates that only matter under contention could
actually be measured. Script: `benchmarks/combined_offline_bench.py`. Raw data:
`benchmarks/results/combined_offline_20261106T210719.jsonl`.

Input is Stage 2's own Supertonic-synthesized WAVs fed back through STT (ground truth =
the text originally given to TTS) -- the same documented limitation as Stage 3 (not real
human speech), now also run under combined load.

## Headline result: the end-to-end latency gate fails, and STT is why

| Sample | STT (s) | LLM first token (s) | LLM tok/s | TTS RTF (w/ LLM running) | End-to-end first audio (s) |
|---|---|---|---|---|---|
| F2_hi_short | 5.66 | 0.38 | 7.43 | **0.914 FAIL** | 8.10 |
| F2_hi_medium | 6.22 | 0.91 | 8.12 | 0.457 | 7.92 |
| F3_hinglish_medium | **80.88** | 0.88 | 8.60 | 0.411 | **83.30** |
| F1_en_short | 4.05 | 0.63 | 9.13 | 0.411 | 5.85 |
| F4_hi_long | 11.02 | 1.50 | **5.57 FAIL** | 0.678 | 14.08 |

Gates: `end_to_end.first_audio_p50_seconds_max: 3.5`, `p95_seconds_max: 5.0`;
`tts_speed.rtf_max_with_llm_running: 0.7`; `llm.first_token_seconds_max: 1.5`,
`tokens_per_second_min: 8`.

**Result: `end_to_end_first_audio` p50 = 8.10s, max = 83.30s -- fails the 3.5s/5.0s gate
on every single sample, by a wide margin.** STT time (4-81s) dominates every sample's
total; LLM and TTS are comparatively fast. This is not a surprise -- Stage 3 already
measured faster-whisper `small` at 4-21s standalone and called it a likely Stage 5
blocker (see STAGE3_STT_NOTES.md, open question #1) -- but it is now confirmed under
real combined load, with a number: **STT alone explains essentially all of the
end-to-end gate failure.**

Two secondary findings, smaller but real:
- **TTS RTF-with-LLM-running fails the 0.7 gate on the shortest utterance** (0.914 on
  F2_hi_short) despite passing comfortably standalone in Stage 2 (0.44/0.61). Short
  utterances have less audio to amortize fixed per-call overhead against, and that
  overhead is worse when the LLM is competing for the same 2 physical cores. Longer
  utterances (F2_hi_medium, F1_en_short, F3_hinglish_medium) stayed well under 0.7.
- **LLM tok/s drops under contention on the longest reply** (5.57 tok/s on F4_hi_long,
  failing the 8 tok/s gate) versus the clean ~9 tok/s measured standalone in Stage 3.
  The other four samples still cleared 8 tok/s. This says CPU contention from
  simultaneous STT does measurably hurt LLM throughput, just not on every sample.

## Also discovered: `/no_think` does not disable Qwen3.5 thinking; `chat_template_kwargs` does

The first attempt at this script used the Qwen convention of appending `/no_think` to
the prompt. A manual `curl` test against this `llama-server` instance showed it has
**no effect** here -- the model still emitted a full `reasoning_content` block and spent
the entire `max_tokens` budget on it, returning empty `content`. Passing
`"chat_template_kwargs": {"enable_thinking": false}` in the request body **does** work
(confirmed via the same manual test) and is what the script now uses. Noted because the
approved plan explicitly flagged "Thinking mode must be off in chat" as something to
verify, not assume -- and the obvious method (the documented `/no_think` token) silently
doesn't work with this llama-server build's chat template handling.

## STT correctness, under combined load (not just speed)

Transcription quality was visibly degraded even on Hindi input (e.g. "मुसम" for "मौसम",
missing words), consistent with faster-whisper `small`'s already-known noise on this
hardware. The English and Hinglish samples were forced through `language="hi"` (same
confound as Stage 3) and came out as near-nonsense Hindi transcriptions -- expected,
not a new finding, but it means this run's Hinglish/English *conversation quality*
numbers (LLM replying to garbage transcripts) say nothing about real Hinglish/English
handling. Only the two clean-Hindi samples (F2_hi_short, F2_hi_medium) are meaningful
for judging LLM reply quality here.

## LLM reply quality: not yet judged, but one visible oddity worth flagging

Qwen3.5-2B's Hindi replies, even to the clean-transcript samples, read oddly in places
(e.g. addressing the user as "बेटा" (son/child) out of nowhere in F3). No conclusion is
drawn here -- Hindi conversational quality judgment is explicitly Stage 4/6 review, not
something this script can assess -- but it's recorded for whoever does that review.

## Decision

STT speed is now the clearest, most load-bearing blocker found so far -- worse than
either bake-off candidate TTS or the chosen LLM. Logged as D-015. Not a stop-the-project
finding (D-001 already treats this laptop as a test bench, not a host), but it means the
Stage 7 hosting decision cannot route around STT the way it might for TTS/LLM: **any
target hardware for this product needs real STT throughput headroom**, most likely GPU
acceleration for faster-whisper, specifically -- separate from whatever TTS/LLM end up
needing.

## Soak test

Ran `benchmarks/soak_test.py` for 15 minutes (900s) with `llama-server` (Qwen3.5-2B)
and Supertonic 3 both resident, faster-whisper `small` also loaded (to hold its real
memory footprint) but not re-invoked per cycle -- see the script's own docstring for why
(Stage 5's own combined-run numbers above show STT alone would starve the loop of
iterations). Each cycle: one LLM reply (non-streaming, `enable_thinking: false`) + one
TTS synthesis. 88 cycles completed. Raw samples (every 30s):
`benchmarks/results/soak_20261106T212355.jsonl`.

| Metric | Result | Gate | Verdict |
|---|---|---|---|
| System free RAM | min 774 MB, max 1585 MB | >=500 MB | **Pass** |
| Out of memory | none observed | not allowed | **Pass** |
| Python process RSS | 850 MB -> 886 MB over 15 min (+35 MB, +4%) | -- | bounded growth, not a runaway leak over this window |
| `llama-server` RSS | 2233 MB -> ~2425 MB, mostly in the first ~5 cycles, then flat | -- | looks like KV-cache/context settling, not an ongoing leak -- plateaued for the remaining ~80 cycles |
| Sustained hard page faults | **not measured** | not allowed | **not verified** -- `psutil` on Windows doesn't cheaply expose hard-fault counts the way it does on Linux; this script doesn't attempt it |

**Memory looks stable over 15 minutes / 88 cycles** -- free RAM actually trended upward
over the run (774MB low point was early, in the first ~7 minutes), and neither process's
RSS grew in an unbounded way. This is a genuine pass on the two measurable parts of the
soak gate, with the hard-fault check honestly left unverified rather than assumed, per
the "never fabricate a result" rule. A longer soak (hours, not 15 minutes) would be
needed before calling this gate fully closed for a production decision.

## Stage 5 overall verdict

**Fails** the end-to-end latency gate, driven by STT. **Passes** the measurable parts of
the soak gate. TTS and LLM mostly hold up under combined load, with isolated exceptions
noted above. This is the first stage to produce a clear, hard gate failure rather than a
close call or a licensing/availability issue -- consistent with Stage 3's own prediction
that STT speed was the likeliest Stage 5 blocker.
