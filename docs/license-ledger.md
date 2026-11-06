# License ledger

One row per artifact actually downloaded. Fill in size and license **before** download and the
SHA-256 **after**. A model that is not in this table must not ship.

Status: `screen` (license read, not downloaded), `downloaded`, `rejected`, `approved-for-production`.
"Approved" requires counsel sign-off. Nothing here is legal advice.

| Artifact | Source (repo + revision) | Size | License as read | Voice/data provenance | SHA-256 | Status |
|---|---|---|---|---|---|---|
| Kokoro ONNX model (kokoro-v1.0.onnx) | thewh1teagle/kokoro-onnx GitHub release `model-files-v1.0`, re-exported from hexgrad/Kokoro-82M | 325,532,387 B (310 MB) | MIT (converter repo); Apache 2.0 (original weights) | English-trained base; Hindi handled via phonemizer, not base-model language | `7d5df8ec...36a6c5` | downloaded |
| Kokoro voices bundle (voices-v1.0.bin, all voices incl. hf_alpha/hf_beta/hm_omega/hm_psi) | thewh1teagle/kokoro-onnx GitHub release `model-files-v1.0` | 28,214,398 B (27 MB) | MIT (converter); Apache 2.0 (voice vectors) | hf_alpha/hf_beta = Hindi female, graded C overall per upstream VOICES.md; hm_omega/hm_psi = Hindi male, control only | `bca610b8...9f1fbf7d` | downloaded |
| Supertonic 3 (official `supertonic` PyPI package + auto-downloaded onnx/voice_styles) | Supertone/supertonic-3 via pip `supertonic`, downloaded to C:\ai-voice\models\supertonic | 385 MB total, 26 files | openrail (repo tag); package confirms `hi` as an officially supported language (not inferred) | F1-F5 voice styles ship as named presets; gender is the package's own naming, not separately confirmed per-voice | duration_predictor `c3eb9141...`, text_encoder `c7befd5e...`, vector_estimator `883ac868...`, vocoder `085de76d...` | downloaded |
| Magpie v2607 TTS GGUF (f16, nemo-speech CLI default, not Q8) | nvidia/magpie_tts_multilingual_357m, revision 19806879 | 568,663,328 B (542 MB) | nvidia-open-model-license ("other" tag); card states "ready for commercial use" | 5 named voices (Aria, Jason, Leo, Sofia, John Van Stan); card says "4 proprietary voices and 1 public voice" with gender variation, no voice-to-gender mapping stated | `30d27551...` | downloaded |
| NanoCodec decoder GGUF (required companion vocoder) | nvidia/nemo-nano-codec-22khz-1.89kbps-21.5fps | 78,823,104 B (75 MB) | NVIDIA Open Model License (same family, unread individually) | Audio codec only, no speech content | `cc86d36d...` | downloaded |
| Magpie Hindi phoneme dictionary (tokenizer asset) | nvidia/magpie_tts_multilingual_357m, tokenizer/ | 7,319,864 B | Bundled with the above license | Pronunciation dictionary, not voice data | not hashed separately | downloaded |
| Chatterbox Multilingual Hindi (s3gen_v3.safetensors + t3_hi.safetensors) | ResembleAI/Chatterbox-Multilingual-hi, main | 1,056,381,804 B + 2,143,990,224 B = 3,200,372,028 B (3.0 GB) | mit (repo tag); output is watermarked | Reference-clip cloning or bundled default voice; repo reported retired Aug 2026, still fetchable today | n/a — download failed (HF infra error), not retried | screen |
| llama.cpp Windows CPU build (b12144) | ggml-org/llama.cpp GitHub release | 24,731,650 B (24 MB) | MIT | Runtime binary, no model weights | not hashed (binary tool, not a model artifact) | downloaded |
| llama.cpp Windows Vulkan build (b12144) | ggml-org/llama.cpp GitHub release | 37,683,311 B (36 MB) | MIT | Runtime binary, no model weights | not hashed (binary tool, not a model artifact) | downloaded |
| Qwen3.5-2B Instruct Q4_K_M GGUF | unsloth/Qwen3.5-2B-GGUF, main | 1,280,835,840 B (1.22 GB) | apache-2.0 | LLM candidate for Stage 3 bake-off; two plain-curl download attempts truncated silently (1040507750 B and smaller) before a retry via huggingface_hub's resumable downloader got the exact expected byte count -- network to HF from this machine is unreliable for large files, confirmed across 3 separate incidents today (see Chatterbox row and TECHNICAL_DECISION_LOG D-012) | `aaf42c8b...` | downloaded |
| Nemotron Hindi 4B Instruct Q4_K_M GGUF (community conversion) | itlwas/Nemotron-4-Mini-Hindi-4B-Instruct-Q4_K_M-GGUF, main | 2,697,386,816 B (2.51 GB) | "other" tag — underlying nvidia/Nemotron-4-Mini-Hindi-4B-Instruct card states NVIDIA Open Model License; this is a third-party GGUF conversion, not verified byte-identical to the original weights | LLM candidate, Hindi-focused per MT-Bench-Hi score cited in MODEL_COMPARISON.md | `642dc5ba...` | downloaded |

## Open license questions for counsel

1. espeak-ng is GPL and is used as Kokoro's Hindi phonemizer fallback. Does server-side use create obligations for us?
2. Do Llama terms flow through to Llama-derived TTS (Svara, Orpheus, Veena, Indic-Speak)?
3. IndicTTS, SPICOR and LIMMITS dataset terms were unreadable or unconfirmed. Do they restrict models trained on them?
4. Supertonic 3 OpenRAIL-M use limits: do they permit a companion product?
5. Is a Hugging Face voice's training-speaker consent adequate where the model card does not state it?
