"""
Stage 2 TTS benchmark: Kokoro-82M, Hindi voices (hf_alpha, hf_beta female; hm_omega, hm_psi male control).

Run inside the dedicated venv:
    C:\\ai-voice\\venvs\\kokoro\\Scripts\\python.exe A:\\voice-chat\\benchmarks\\tts_kokoro_bench.py

Writes one JSON line per (voice, sentence) to benchmarks/results/kokoro_<timestamp>.jsonl
and one WAV per sample to benchmarks/audio/kokoro/ (gitignored) for the blind listening test.

Measures wall-clock synthesis time and RTF (synth_seconds / audio_seconds) per gates.yaml.
Does not judge quality -- that needs native Hindi listeners (see TESTING_STRATEGY.md).
"""
import json
import sys
import time
import wave
from pathlib import Path

# Windows console defaults to cp1252, which can't print Devanagari; force utf-8.
sys.stdout.reconfigure(encoding="utf-8", errors="replace")

from kokoro_onnx import Kokoro

MODEL_DIR = Path("C:/ai-voice/models/kokoro")
ONNX_PATH = MODEL_DIR / "kokoro-v1.0.onnx"
VOICES_PATH = MODEL_DIR / "voices-v1.0.bin"

OUT_AUDIO = Path("A:/voice-chat/benchmarks/audio/kokoro")
OUT_RESULTS = Path("A:/voice-chat/benchmarks/results")
OUT_AUDIO.mkdir(parents=True, exist_ok=True)
OUT_RESULTS.mkdir(parents=True, exist_ok=True)

# 10 fixed test sentences: short, medium, long; Hindi (Devanagari), English, and
# Hinglish code-switching, since the gate requires both Hindi and Hinglish MOS.
# A larger 80-sentence set is drawn up only for whichever candidate(s) clear this
# first pass -- no point running the full set on a model likely to fail outright.
SENTENCES = {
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

# Hindi voices only, per MODEL_COMPARISON.md. hm_* are male controls to confirm
# the pipeline and lang_code work at all, not candidates for the product.
VOICES = ["hf_alpha", "hf_beta", "hm_omega", "hm_psi"]

LANG_CODE = "hi"  # kokoro_onnx passes this straight to phonemizer-fork/espeak-ng,
# which uses the real locale code "hi", not the single-letter "h" scheme the
# original kokoro PyPI package's misaki G2P library uses internally.


def wav_duration_seconds(path: Path) -> float:
    with wave.open(str(path), "rb") as w:
        return w.getnframes() / w.getframerate()


def main():
    print(f"Loading Kokoro from {ONNX_PATH} ...")
    t0 = time.perf_counter()
    kokoro = Kokoro(str(ONNX_PATH), str(VOICES_PATH))
    load_s = time.perf_counter() - t0
    print(f"Model loaded in {load_s:.2f}s")

    ts = time.strftime("%Y%m%dT%H%M%S")
    results_path = OUT_RESULTS / f"kokoro_{ts}.jsonl"
    rows = []

    for voice in VOICES:
        for key, text in SENTENCES.items():
            wav_path = OUT_AUDIO / f"{voice}_{key}.wav"
            try:
                t0 = time.perf_counter()
                samples, sample_rate = kokoro.create(text, voice=voice, speed=1.0, lang=LANG_CODE)
                synth_s = time.perf_counter() - t0

                import soundfile as sf  # kokoro_onnx dep; import lazily for clear error if missing
                sf.write(str(wav_path), samples, sample_rate)
                audio_s = len(samples) / sample_rate
                rtf = synth_s / audio_s if audio_s > 0 else None

                row = {
                    "model": "kokoro-82m-onnx",
                    "voice": voice,
                    "sentence_key": key,
                    "text": text,
                    "synth_seconds": round(synth_s, 4),
                    "audio_seconds": round(audio_s, 4),
                    "rtf": round(rtf, 4) if rtf is not None else None,
                    "sample_rate": sample_rate,
                    "wav_path": str(wav_path),
                    "status": "ok",
                }
            except Exception as e:  # noqa: BLE001 -- record the failure, don't hide it
                row = {
                    "model": "kokoro-82m-onnx",
                    "voice": voice,
                    "sentence_key": key,
                    "text": text,
                    "status": "error",
                    "error": f"{type(e).__name__}: {e}",
                }
            rows.append(row)
            print(json.dumps(row, ensure_ascii=False))

    with open(results_path, "w", encoding="utf-8") as f:
        for row in rows:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")

    ok_rows = [r for r in rows if r["status"] == "ok"]
    if ok_rows:
        rtfs = [r["rtf"] for r in ok_rows if r["rtf"] is not None]
        rtfs.sort()
        p50 = rtfs[len(rtfs) // 2] if rtfs else None
        p95 = rtfs[int(len(rtfs) * 0.95)] if rtfs else None
        print(f"\n{len(ok_rows)}/{len(rows)} succeeded. RTF p50={p50}, p95={p95}")
        print(f"Gate (gates.yaml tts_speed.rtf_max_with_llm_running): 0.7 -- note: LLM NOT running yet in this test")
    else:
        print(f"\nAll {len(rows)} attempts failed. See {results_path}")

    print(f"Results written to {results_path}")
    print(f"Audio samples in {OUT_AUDIO} (gitignored; for blind listening test only)")


if __name__ == "__main__":
    main()
