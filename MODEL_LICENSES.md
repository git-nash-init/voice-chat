# Model licenses

Summary of what was read. Downloaded artifacts and hashes are tracked in [docs/license-ledger.md](docs/license-ledger.md). This is engineering input, not legal advice. Research date: 2026-11-06.

## Candidates

| Component | Model | License as read | Conditions and open questions | Source |
|---|---|---|---|---|
| TTS | Kokoro-82M | Apache 2.0 | espeak-ng (GPL) used for Hindi; provenance of Hindi voices not stated | [card](https://huggingface.co/hexgrad/Kokoro-82M) |
| TTS | Supertonic 3 | OpenRAIL-M weights; MIT code | Use restrictions; project archived Sep 2026 | [card](https://huggingface.co/Supertone/supertonic-3) |
| TTS | Chatterbox Hindi | MIT | Output watermarked; repo retired Aug 2026 | [card](https://huggingface.co/ResembleAI/Chatterbox-Multilingual-hi) |
| TTS | Magpie v2607 | NVIDIA Open Model License; "ready for commercial use" | Speaker genders and Hindi voices undocumented | [card](https://huggingface.co/nvidia/magpie_tts_multilingual_357m) |
| TTS (GPU later) | Svara | Apache 2.0 | Llama/Orpheus lineage; IndicTTS data terms unread | [card](https://huggingface.co/kenpath/svara-tts-v1) |
| TTS (GPU later) | VoxCPM2 | Apache 2.0 | | [card](https://huggingface.co/openbmb/VoxCPM2) |
| TTS (GPU later) | Veena | Apache 2.0, stray "proprietary" tag | Proprietary training data | [card](https://huggingface.co/maya-research/Veena) |
| TTS (GPU later) | IndicF5 | MIT | Consented cloning only; gated | [card](https://huggingface.co/ai4bharat/IndicF5) |
| LLM | Qwen3.5-2B | Apache 2.0 | Verify the exact file shipped | [card](https://huggingface.co/Qwen/Qwen3.5-2B) |
| LLM | Nemotron Mini Hindi 4B | NVIDIA Open Model License | GGUF is a community conversion; verify | [card](https://huggingface.co/nvidia/Nemotron-4-Mini-Hindi-4B-Instruct) |
| LLM reserve | Gemma 4 E2B | Apache 2.0 | | [license](https://ai.google.dev/gemma/docs/gemma_4_license) |
| LLM baseline, not planned | Llama 3.2 3B | Llama 3.2 Community License | 700M MAU clause; "Built with Llama"; gated; AUP | [license](https://www.llama.com/llama3_2/license/) |
| STT | faster-whisper | MIT | Whisper weights MIT | [repo](https://github.com/SYSTRAN/faster-whisper) |
| VAD | Silero VAD | MIT per LICENSE file | README badge wrongly suggests CC BY-NC | [repo](https://github.com/snakers4/silero-vad) |
| Framework | Pipecat | BSD-2-Clause | | [repo](https://github.com/pipecat-ai/pipecat) |
| LLM runtime | llama.cpp | MIT | | [repo](https://github.com/ggml-org/llama.cpp) |

## Rejected

| Model | Reason |
|---|---|
| Piper `hi_IN` priyamvada | Model card lists CC BY-NC-SA 4.0 dataset terms |
| Piper `hi_IN` rohan | Male (dataset "Hindi Mono Male"); IITM license PDF unread |
| Coqui XTTS-v2 | Coqui Public Model License, non-commercial |
| MMS-TTS Hindi | CC BY-NC 4.0 |
| OpenAudio S1-mini | Non-commercial, no Hindi |
| Voxtral 4B TTS | Non-commercial, needs ≥16 GB VRAM |
| Sarvam-1 | Non-commercial, not chat-capable |
| Krutrim-2 | Commercial use needs a separate agreement |

## Held for legal review

- **Indic-Speak:** custom license with attribution, share-alike and written approval for API hosting.
- **Indic Parler-TTS:** Apache 2.0, gated, with an open question about training data; superseded by Indic-Speak according to its own card.

## Licensing for future avatars

Wav2Lip and InsightFace pretrained models are non-commercial. MuseTalk's face parser is tied to the non-commercial CelebAMask-HQ dataset. SadTalker relies on a dlib model that excludes commercial use.
