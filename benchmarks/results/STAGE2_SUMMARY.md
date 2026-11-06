# Stage 2 TTS bake-off: measured results

Measured on this machine (i3-10110U, 2C/4T, 11.85 GB RAM) on 2026-11-06, standalone
(LLM not yet running — that combined-load test is Stage 5; gates.yaml's 0.7 RTF
threshold applies to the combined-load number, so these are optimistic by comparison).
Raw data in the `.jsonl` files in this folder. `[V]` = measured here.

## Speed (RTF = synthesis_seconds / audio_seconds, lower is better)

| Model | Voices tested | N | RTF p50 | RTF p95 | Verdict so far |
|---|---|---|---|---|---|
| **Supertonic 3** | F1-F5 (female) | 50 | **0.44** | **0.61** | Clears the 0.7 gate even standalone, with margin |
| **Kokoro-82M** | hf_alpha, hf_beta (female), hm_omega, hm_psi (male, control) | 40 | 0.95 | 1.15 | Fails the 0.7 gate standalone already; will fail worse under combined load |
| **Magpie v2607** | Aria, Jason, Leo, Sofia | 4 (screening only) | ~7-10 (implied) | — | **Disqualified**: audio truncated to a fraction of the input sentence, and even that fraction took ~8.5s to synthesize. See `magpie_20261106_screening.jsonl`. |
| Chatterbox Multilingual Hindi | — | — | — | — | **Not completed**: pip install succeeded, but model download failed after a 22-minute stall with a Hugging Face Xet CDN infrastructure error (not a finding about the model). Not retried — see decision below. |

## What this does and doesn't show

- **Supertonic 3 looks like the strongest candidate on raw speed**, and unlike Kokoro its Hindi support (`hi`) is officially documented by the package itself, not inferred from a quality-grade table.
- **Kokoro's Hindi voices are already borderline-to-failing on speed alone**, consistent with its upstream grading of Hindi as quality grade "C" with thin training data (see MODEL_LICENSES.md). It has not been ruled out for a non-Hindi-primary role, but is not the leading Hindi candidate.
- **None of this is a quality judgment.** RTF says nothing about whether a voice sounds natural or female — that requires the native-speaker listening test. The blinded manifest (`listening_manifest.json`) and page (`listening_test.html`) are ready; see `LISTENING_TEST_INSTRUCTIONS.md`. **This step needs the owner** to recruit at least 5 native Hindi listeners, per the frozen gate.
- **This is standalone speed, not the gated number.** `gates.yaml`'s `tts_speed.rtf_max_with_llm_running: 0.7` requires the LLM running concurrently (Stage 5). Supertonic's 0.61 p95 standalone leaves some margin against CPU contention; Kokoro's 1.15 p95 standalone has none.

## Chatterbox: not completed, and why that's an acceptable stopping point

Installation succeeded (torch 2.6.0 CPU, ~15 packages, no errors). Downloading the base
multilingual checkpoint from `ResembleAI/chatterbox` stalled for ~22 minutes on file 4 of 6,
then failed with a Hugging Face Xet CDN error (`CAS Client Error: Request middleware error`) —
an infrastructure/network issue, not a result about the model. It was not retried because:
Supertonic 3 already clears the speed gate with room to spare and has *officially documented*
Hindi support (not inferred from a grading table); Chatterbox is the heaviest candidate to run
(full torch stack, ~3 GB of weights); the upstream repo is reported retired; and — independent of
all of the above — Chatterbox is a voice-cloning model requiring a reference audio clip, and no
clip with resolved production licensing exists yet (see docs/license-ledger.md open questions).
This can be revisited if Supertonic fails the listening test or Stage 5's combined-load test.

## A side note on faster-whisper (Stage 3, run concurrently)

`stt_fasterwhisper_bench.py` was run on this machine's own TTS output as a speed/sanity check
(no real Hindi recordings exist yet — that needs the owner, per gates.yaml). Two things worth
flagging for Stage 3 proper: (1) faster-whisper's `base` model sometimes *translated* Hindi to
English or emitted Urdu script instead of transcribing Devanagari, even with `task="transcribe"`
and an explicit language set — the `small` model was far more faithful; (2) one `small`-model
transcription spiked to 32.5s (vs. 3-6s for similar-length clips), most likely because this run
overlapped with the Chatterbox background download/CPU contention above — a real preview of why
the Stage 5 combined-load test matters, but not a clean standalone number. Re-run in isolation
before trusting it for Stage 3's own report.

## Next steps for Stage 2

1. ~~Finish the Chatterbox data point~~ — not completed; see above. Carrying only Kokoro and
   Supertonic forward as TTS candidates for now.
2. **Owner action needed:** run the listening test (`LISTENING_TEST_INSTRUCTIONS.md`) with at
   least 5 native Hindi speakers, to get the quality numbers this report cannot produce alone.
3. Carry Supertonic 3 (and possibly Kokoro, if it survives listening despite its speed margin
   problem) into Stage 3/5 for combined-load testing with the LLM actually running.
