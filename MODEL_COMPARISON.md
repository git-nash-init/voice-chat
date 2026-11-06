# Model comparison

Research date 2026-11-06. Labels: `[V]` verified/measured, `[R]` third-party report, `[E]` estimate. None of these numbers were measured on this machine yet — that is Stages 2-5. Licenses here are summarized; [MODEL_LICENSES.md](MODEL_LICENSES.md) is authoritative.

## Text-to-speech bake-off set

| Model | Repository | License | Size | Hindi voice | CPU speed evidence | Risk |
|---|---|---|---|---|---|---|
| Supertonic 3 | huggingface.co/Supertone/supertonic-3 | OpenRAIL-M weights, MIT code | 99M | F3-F5 (gender inferred) | RTF 0.13-0.31, English, EPYC 7763 4-core `[R]` | Project archived; Hindi CER 5.34 |
| Kokoro-82M | huggingface.co/hexgrad/Kokoro-82M | Apache 2.0 | 82M | hf_alpha, hf_beta (female, grade C) | RTF 0.47-0.51, English, same hardware `[R]` | Weak Hindi G2P; known crash on long passages |
| Chatterbox Multilingual Hindi | huggingface.co/ResembleAI/Chatterbox-Multilingual-hi | MIT, output watermarked | 0.5B | Reference clip or bundled default | RTF 0.95, unnamed 4-thread CPU `[R]` | Repo retired Aug 2026; likely too slow on 2C/4T |
| Magpie TTS Multilingual v2607 | huggingface.co/nvidia/magpie_tts_multilingual_357m | NVIDIA Open Model License | 364M (Q8 GGUF 332 MB) | 5 named voices, genders and Hindi coverage undocumented | Not stated | Needs NanoCodec vocoder; CPU path unconfirmed |

**GPU-later candidates** (not testable on this CPU): Svara (Apache 2.0, 3B), VoxCPM2 (Apache 2.0, 2B), Veena (Apache 2.0 + proprietary training data, 3-4B), IndicF5 (MIT, gated, consented cloning only).

**Rejected:** Piper priyamvada (CC BY-NC-SA dataset), Piper rohan (male voice; license PDF unread), XTTS-v2 and MMS-TTS (non-commercial), OpenAudio S1-mini and Voxtral (non-commercial).

## LLM bake-off set (≤4B, CPU)

| Model | License | Quantized size | Evidence | Thinking mode |
|---|---|---|---|---|
| Qwen3.5-2B | Apache 2.0 | Q4 ~1.28 GB | Best small-model score on an Indic code-mixing benchmark (table had anomalies, treat cautiously) `[R]` | Off by default |
| Nemotron Mini Hindi 4B | NVIDIA Open Model License | Community GGUF, size to confirm | Top-scoring ≤4B model on MT-Bench-Hi (6.01) `[R]` | Not documented |
| Gemma 4 E2B (reserve) | Apache 2.0 | ~3.1 GB | RomCoM 43.0 under code-mixing `[R]` | Opt-in, must disable |
| Llama 3.2 3B (baseline only, not planned to ship) | Llama 3.2 Community License, gated, 700M MAU clause | ~2.0 GB | MT-Bench-Hi 5.14 `[R]` | None documented |

No Hindi-conversation leaderboard was found for these specific small models; all quality figures above are third-party or self-reported and will be re-checked against the Stage 3/Stage 6 bake-off, including a blind native-speaker read of transcripts.

## STT and VAD

| Component | Choice | License | Evidence |
|---|---|---|---|
| STT | faster-whisper, `base`/`small`, int8 | MIT | `small` int8 used 1477 MB RAM on an i7-12700K, 8 threads `[V]`; Whisper silently translates code-switched audio to English unless `task=transcribe` and a language are set `[V]` |
| VAD | Silero VAD, server-side | MIT (per LICENSE file; a README badge incorrectly implies non-commercial) | Claimed <1 ms per 30+ ms chunk on CPU `[R]`, hardware unstated |

## LLM runtime

`llama-server` (llama.cpp, MIT) run as a separate HTTP process, not `llama-cpp-python` in-process, so the backend can restart or swap models without restarting the whole app, and so cancellation is a plain HTTP disconnect (to be verified at Stage 3/6, since the documented behavior was inconclusive `[V]`).

## Why no single "best" model is named yet

Every speed figure above comes from different, uncontrolled hardware `[R]`, and no Hindi-English code-switching benchmark covering these specific models was found. The bake-off in Stages 2-3, against the frozen gates in [benchmarks/gates.yaml](../benchmarks/gates.yaml), is what actually decides this — not this document.
