# Model comparison

Research date 2026-11-06. Labels: `[V]` verified/measured, `[R]` third-party report, `[E]` estimate. None of these numbers were measured on this machine yet — that is Stages 2-5. Licenses here are summarized; [MODEL_LICENSES.md](MODEL_LICENSES.md) is authoritative.

## Text-to-speech bake-off: Stage 2 measured results `[V]`

Measured 2026-11-06 on this machine (i3-10110U, 2C/4T), standalone (no LLM contending for CPU
yet — that's Stage 5). Full data in `benchmarks/results/`; summary in `benchmarks/results/STAGE2_SUMMARY.md`.

| Model | License | Size | Hindi voice | RTF p50 / p95 (measured, standalone) | Verdict |
|---|---|---|---|---|---|
| **Supertonic 3** | OpenRAIL-M weights, MIT code | 99M, 385 MB on disk | F1-F5; package officially lists `hi` as supported (not inferred) | **0.44 / 0.61** | **Clears the 0.7 gate with margin**, strongest candidate so far |
| Kokoro-82M | Apache 2.0 | 82M, 310 MB on disk | hf_alpha, hf_beta (female, grade C per upstream VOICES.md) | 0.95 / 1.15 | **Fails the 0.7 gate already, standalone** — will fail worse under combined load |
| Magpie TTS Multilingual v2607 | NVIDIA Open Model License | 364M (f16 GGUF, 542 MB) | 5 named voices; genders never documented | ~7-10 (implied) | **Disqualified**: via NeMo-Speech.cpp 0.3.0 CPU backend, audio was truncated to a fraction of the input sentence, and even that fraction took ~8.5s to produce |
| Chatterbox Multilingual Hindi | MIT, output watermarked | 0.5B, ~3 GB | Reference-clip cloning only, no licensed default | not measured | **Incomplete**: install succeeded but model download failed on a Hugging Face infrastructure error after a 22-min stall; not retried given Supertonic already clears the gate and Chatterbox's heavier install and unresolved reference-voice licensing (see MODEL_LICENSES.md) |

Quality (does it sound natural, does it sound female) has **not** been assessed — that needs
native Hindi listeners and is still pending the owner running `benchmarks/listening_test.html`.
A model that wins on speed can still fail Stage 2 outright on quality.

**GPU-later candidates** (not testable on this CPU): Svara (Apache 2.0, 3B), VoxCPM2 (Apache 2.0, 2B), Veena (Apache 2.0 + proprietary training data, 3-4B), IndicF5 (MIT, gated, consented cloning only).

**Rejected:** Piper priyamvada (CC BY-NC-SA dataset), Piper rohan (male voice; license PDF unread), XTTS-v2 and MMS-TTS (non-commercial), OpenAudio S1-mini and Voxtral (non-commercial).

## LLM bake-off: Stage 3 measured results `[V]`

Measured 2026-11-06 on this machine via `llama-bench` (llama.cpp b12144). Full data in
`benchmarks/results/STAGE3_LLM_SUMMARY.md` and `llm_bench_raw.txt`. Gate: tok/s ≥ 8.

| Model | License | Quantized size | tg64 CPU (t/s) | tg64 Vulkan (t/s) | Verdict |
|---|---|---|---|---|---|
| **Qwen3.5-2B** | Apache 2.0 | 1.22 GB | **8.86-9.19** | 5.99 | **Clears the gate on CPU.** Vulkan is slower, not faster, on this Intel UHD (no matrix cores). |
| Nemotron Mini Hindi 4B | NVIDIA Open Model License (community GGUF conversion) | 2.51 GB | 5.82-6.10 | 3.76 | **Fails the gate on every configuration tried**, despite the better Hindi benchmark score that shortlisted it. Set aside, not rejected outright. |
| Gemma 4 E2B (reserve) | Apache 2.0 | ~3.1 GB | not tested | — | Untested — only brought in if Qwen's Hindi conversation quality fails Stage 4/6 review |
| Llama 3.2 3B (baseline only, not planned to ship) | Llama 3.2 Community License, gated, 700M MAU clause | ~2.0 GB | not tested | — | Untested, deprioritized per licensing friction |

**Key finding: offloading to the Intel UHD iGPU via Vulkan made both tested models slower, not
faster** (`llama-bench` reports this device has `matrix cores: none`). Production config on
hardware like this should use `-ngl 0` (CPU only) — do not assume a GPU helps without measuring.

Thinking mode and first-token latency under a cached prompt prefix are still open — see
STAGE3_LLM_SUMMARY.md. No Hindi-conversation *quality* judgment has been made yet; that is
Stage 4 (text layer) and Stage 6 (live review), not a speed benchmark.

## Combined-load results: Stage 5 measured `[V]`

Measured 2026-11-06 with faster-whisper (STT), `llama-server`/Qwen3.5-2B (LLM) and
Supertonic 3 (TTS) all running together, not in isolation. Full data in
`benchmarks/results/STAGE5_NOTES.md` and `combined_offline_*.jsonl`.

**`end_to_end.first_audio` fails its 3.5s p50 / 5.0s p95 gate on every sample tested**
(range 5.85-83.30s), and the cause is clear: STT (faster-whisper `small`) takes 4-81s
per utterance under combined load, dwarfing LLM (0.38-1.50s first token) and TTS
synthesis. This is the clearest gate failure found in any stage so far, and it is STT's,
not the chosen LLM's or TTS's.

Two smaller contention effects: TTS RTF-with-LLM-running failed the 0.7 gate on the
shortest utterance tested (0.914, vs. 0.44/0.61 standalone in Stage 2) though it passed
on 4 of 5 samples; LLM tok/s dropped to 5.57 (failing the 8 tok/s gate) on the longest
reply, vs. ~9 tok/s standalone in Stage 3, on 4 of 5 samples otherwise holding.

## STT and VAD

| Component | Choice | License | Evidence |
|---|---|---|---|
| STT | faster-whisper, `base`/`small`, int8 | MIT | `small` int8 used 1477 MB RAM on an i7-12700K, 8 threads `[V]`; Whisper silently translates code-switched audio to English unless `task=transcribe` and a language are set `[V]` |
| VAD | Silero VAD, server-side | MIT (per LICENSE file; a README badge incorrectly implies non-commercial) | Claimed <1 ms per 30+ ms chunk on CPU `[R]`, hardware unstated |

## LLM runtime

`llama-server` (llama.cpp, MIT) run as a separate HTTP process, not `llama-cpp-python` in-process, so the backend can restart or swap models without restarting the whole app, and so cancellation is a plain HTTP disconnect (to be verified at Stage 3/6, since the documented behavior was inconclusive `[V]`).

## Why no single "best" model is named yet

Every speed figure above comes from different, uncontrolled hardware `[R]`, and no Hindi-English code-switching benchmark covering these specific models was found. The bake-off in Stages 2-3, against the frozen gates in [benchmarks/gates.yaml](../benchmarks/gates.yaml), is what actually decides this — not this document.
