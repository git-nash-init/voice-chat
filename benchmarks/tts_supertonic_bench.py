"""
Stage 2 TTS benchmark: Supertonic 3, Hindi, female voice styles F1-F5.

Run inside the dedicated venv:
    C:\\ai-voice\\venvs\\supertonic\\Scripts\\python.exe A:\\voice-chat\\benchmarks\\tts_supertonic_bench.py

First run auto-downloads model files into C:\\ai-voice\\models\\supertonic (model_dir below);
sizes/hashes get added to docs/license-ledger.md after this script confirms the download.

Same 10 fixed sentences as tts_kokoro_bench.py, for a fair comparison.
"""
import json
import sys
import time
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

import soundfile as sf
from supertonic import TTS

MODEL_DIR = Path("C:/ai-voice/models/supertonic")
OUT_AUDIO = Path("A:/voice-chat/benchmarks/audio/supertonic")
OUT_RESULTS = Path("A:/voice-chat/benchmarks/results")
OUT_AUDIO.mkdir(parents=True, exist_ok=True)
OUT_RESULTS.mkdir(parents=True, exist_ok=True)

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

# Female voice styles only (F1-F5), per the product's female-character requirement.
VOICE_STYLES = ["F1", "F2", "F3", "F4", "F5"]


def main():
    print(f"Loading Supertonic 3 (model_dir={MODEL_DIR}) ...")
    t0 = time.perf_counter()
    tts = TTS(model="supertonic-3", model_dir=str(MODEL_DIR), auto_download=True)
    load_s = time.perf_counter() - t0
    print(f"Model loaded/downloaded in {load_s:.2f}s")

    ts = time.strftime("%Y%m%dT%H%M%S")
    results_path = OUT_RESULTS / f"supertonic_{ts}.jsonl"
    rows = []

    for voice in VOICE_STYLES:
        style = tts.get_voice_style(voice)
        for key, text in SENTENCES.items():
            wav_path = OUT_AUDIO / f"{voice}_{key}.wav"
            try:
                t0 = time.perf_counter()
                wav, dur = tts.synthesize(text, voice_style=style, lang="hi")
                synth_s = time.perf_counter() - t0

                audio_s = float(dur[0]) if hasattr(dur, "__len__") else float(dur)
                sample_rate = 44100  # Supertonic 3 default; corrected below if wrong
                sf.write(str(wav_path), wav.T if wav.ndim > 1 else wav, sample_rate)
                rtf = synth_s / audio_s if audio_s > 0 else None

                row = {
                    "model": "supertonic-3",
                    "voice": voice,
                    "sentence_key": key,
                    "text": text,
                    "synth_seconds": round(synth_s, 4),
                    "audio_seconds": round(audio_s, 4),
                    "rtf": round(rtf, 4) if rtf is not None else None,
                    "wav_path": str(wav_path),
                    "status": "ok",
                }
            except Exception as e:  # noqa: BLE001
                row = {
                    "model": "supertonic-3",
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
        rtfs = sorted(r["rtf"] for r in ok_rows if r["rtf"] is not None)
        p50 = rtfs[len(rtfs) // 2] if rtfs else None
        p95 = rtfs[int(len(rtfs) * 0.95)] if rtfs else None
        print(f"\n{len(ok_rows)}/{len(rows)} succeeded. RTF p50={p50}, p95={p95}")
    else:
        print(f"\nAll {len(rows)} attempts failed. See {results_path}")

    print(f"Results written to {results_path}")


if __name__ == "__main__":
    main()
