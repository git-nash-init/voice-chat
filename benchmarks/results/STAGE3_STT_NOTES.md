# Stage 3: faster-whisper findings (STT)

Two runs on this machine (i3-10110U, 2C/4T), both using our own Stage 2 TTS output as
input (no real Hindi recordings exist yet -- that needs the owner, per gates.yaml).
**These are speed/sanity numbers, not a WER benchmark** -- transcribing clean synthetic
speech is much easier than real human speech with accent, noise and disfluency.

## Run 1 (concurrent with the Chatterbox background download) vs Run 2 (standalone)

| Sentence | small, run 1 (s) | small, run 2 "clean" (s) |
|---|---|---|
| hi_short | 4.29 | 4.44 |
| hi_medium | 5.28 | 6.63 |
| hi_long | 6.42 | **17.04** |
| hinglish_short | 3.49 | 6.17 |
| hinglish_medium | **32.51** | **21.54** |
| hinglish_long | 6.68 | 7.77 |
| en_short | 3.54 | 4.13 |
| en_medium | 3.58 | 4.32 |
| numbers | 5.67 | 6.72 |
| question | 5.55 | 6.34 |

**Finding: the "clean" run was not more stable, and in two cases was slower than the
contaminated one.** This points to real run-to-run variance inherent to this laptop
(likely thermal throttling on a thin 2-core chassis, or background Windows processes),
not just contention from other benchmarks. **Timing numbers from this machine should be
treated as noisy; report ranges, not single numbers, and re-verify on target hardware.**

## Correctness finding (consistent across both runs)

`faster-whisper`'s `base` model, even with `task="transcribe"` and an explicit
`language="hi"`, sometimes:
- **Translates** Hindi to English instead of transcribing it ("नमस्ते, आप कैसे हैं?" →
  "Namaste, How are you?" instead of the Devanagari transcription), or
- **Emits Urdu script** instead of Devanagari for the same Hindi audio.

`base`'s per-utterance latency (1.2-2.8s) is close to or occasionally over the gate's
`final_transcript_seconds_max: 1.5`, but its Hindi output is **unusable** regardless --
this is a correctness failure, not just a borderline speed one.

`small` is far more faithful (correctly transcribes Devanagari in-script with only minor
spelling noise), but at 4-21s per utterance, it is **well over** the 1.5s gate on this
hardware, standalone -- before any LLM or TTS contention is added at Stage 5.

Hinglish (romanized Hindi-English code-switching) is poorly handled by both model sizes
when forced to `language="hi"` -- expected, since romanized text isn't really "Hindi" to
the model, and our own TTS step may have mispronounced the Hinglish test sentences by
also forcing `lang="hi"` on them (see tts_supertonic_bench.py). This confounds the result;
a cleaner Hinglish test needs TTS output that wasn't itself forced into a single language.

## Open questions carried into Stage 5

1. Does `small` int8 run fast enough on target (non-dev) hardware, or does this gate
   require GPU/VPS-class CPU regardless of which TTS/LLM wins?
2. Is there a mid-size Whisper variant (e.g. a quantized `small`-to-`base` distillation,
   or `distil-whisper`) worth testing for a better speed/accuracy trade than the two
   stock sizes tried here?
3. Build a proper Hinglish test set where the reference audio was actually spoken (or
   synthesized) as genuine code-switched speech, not Hindi-forced TTS of romanized text.
