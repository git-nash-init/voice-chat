"""
Stage 3 STT speed/sanity check: faster-whisper on Hindi/Hinglish/English.

IMPORTANT CAVEAT: there is no real human Hindi speech on this machine yet.
This script transcribes our OWN Stage 2 TTS output (Supertonic 3 samples) as
input. That means:
  - Speed (latency) numbers below ARE real and usable.
  - WER/accuracy numbers below are NOT a real-world benchmark -- they only
    show whether Whisper can transcribe clean synthetic speech, which is
    much easier than real human speech with accent, noise and disfluency.
Real WER against gates.yaml's wer_hindi_max/wer_hinglish_max requires the
owner's 20 real recordings (Stage 5), per DEVELOPMENT_ROADMAP.md.

Run inside the dedicated venv:
    C:\\ai-voice\\venvs\\stt\\Scripts\\python.exe A:\\voice-chat\\benchmarks\\stt_fasterwhisper_bench.py
"""
import json
import sys
import time
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

from faster_whisper import WhisperModel

AUDIO_DIR = Path("A:/voice-chat/benchmarks/audio/supertonic")
OUT_RESULTS = Path("A:/voice-chat/benchmarks/results")
OUT_RESULTS.mkdir(parents=True, exist_ok=True)

# Ground truth = the text we asked Supertonic to say (see tts_supertonic_bench.py).
GROUND_TRUTH = {
    "hi_short": "नमस्ते, आप कैसे हैं?",
    "hi_medium": "आज मौसम बहुत अच्छा है, चलिए बाहर घूमने चलते हैं।",
    "hi_long": "मुझे आपसे बात करके बहुत खुशी हुई, और मुझे उम्मीद है कि हम फिर से बात करेंगे।",
    "hinglish_short": "Hi, kaise ho aaj?",
    "hinglish_medium": "Mujhe aapki baat sunke accha laga, thank you so much.",
    "hinglish_long": "Aaj ka din bahut busy tha, lekin ab relax karne ka time hai, chalo kuch baat karte hain.",
    "en_short": "Hello, how are you today?",
    "en_medium": "I had a wonderful time talking with you this evening.",
    "numbers": "मेरे पास 25 रुपये हैं और आज की तारीख 6 नवंबर है।",
    "question": "क्या तुम मुझे अपनी पसंदीदा किताब के बारे में बता सकती हो?",
}

MODEL_SIZES = ["base", "small"]
VOICE_FOR_TEST = "F1"  # one Supertonic voice is enough for a speed/sanity check


def main():
    ts = time.strftime("%Y%m%dT%H%M%S")
    results_path = OUT_RESULTS / f"stt_fasterwhisper_{ts}.jsonl"
    rows = []

    for model_size in MODEL_SIZES:
        print(f"\n=== Loading faster-whisper '{model_size}' (int8, CPU) ===")
        t0 = time.perf_counter()
        model = WhisperModel(model_size, device="cpu", compute_type="int8")
        load_s = time.perf_counter() - t0
        print(f"Loaded in {load_s:.2f}s")

        for key, truth in GROUND_TRUTH.items():
            wav_path = AUDIO_DIR / f"{VOICE_FOR_TEST}_{key}.wav"
            if not wav_path.exists():
                continue
            try:
                t0 = time.perf_counter()
                # task="transcribe" + explicit language to avoid Whisper's documented
                # behavior of translating code-switched audio to English otherwise.
                lang_hint = "hi" if key.startswith("hi") or key == "numbers" or key == "question" else (
                    "en" if key.startswith("en") else "hi"  # treat Hinglish as hi for this pass
                )
                segments, info = model.transcribe(
                    str(wav_path), language=lang_hint, task="transcribe", vad_filter=True
                )
                text = "".join(seg.text for seg in segments).strip()
                transcribe_s = time.perf_counter() - t0

                row = {
                    "model": f"faster-whisper-{model_size}-int8",
                    "sentence_key": key,
                    "lang_hint": lang_hint,
                    "ground_truth": truth,
                    "transcribed": text,
                    "transcribe_seconds": round(transcribe_s, 4),
                    "detected_language": info.language,
                    "detected_language_probability": round(info.language_probability, 4),
                    "status": "ok",
                    "note": "input is our own TTS output, not real human speech -- see module docstring",
                }
            except Exception as e:  # noqa: BLE001
                row = {
                    "model": f"faster-whisper-{model_size}-int8",
                    "sentence_key": key,
                    "status": "error",
                    "error": f"{type(e).__name__}: {e}",
                }
            rows.append(row)
            print(json.dumps(row, ensure_ascii=False))

    with open(results_path, "w", encoding="utf-8") as f:
        for row in rows:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")

    ok_rows = [r for r in rows if r["status"] == "ok"]
    print(f"\n{len(ok_rows)}/{len(rows)} transcriptions succeeded.")
    print(f"Results written to {results_path}")
    print("REMINDER: these are speed/sanity numbers on synthetic audio, not a WER benchmark.")


if __name__ == "__main__":
    main()
