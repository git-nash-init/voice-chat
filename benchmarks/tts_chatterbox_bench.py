"""
Stage 2 TTS benchmark: Chatterbox Multilingual, Hindi (language_id='hi').

Run inside the dedicated venv:
    C:\\ai-voice\\venvs\\chatterbox\\Scripts\\python.exe A:\\voice-chat\\benchmarks\\tts_chatterbox_bench.py

NOTE: Chatterbox needs a reference voice clip (it is a voice-cloning model, not a
fixed-preset model like Kokoro/Supertonic). No bundled female Hindi reference clip
was found on ResembleAI/chatterbox or ResembleAI/Chatterbox-Multilingual-hi -- this
script uses a short synthesized placeholder reference via Kokoro's hf_beta Hindi
female voice (already benchmarked) as a stand-in reference, purely to get a speed
number. This is NOT a licensed voice for production -- see docs/license-ledger.md
open questions on consented cloning.
"""
import json
import sys
import time
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

import torch
import soundfile as sf
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

OUT_AUDIO = Path("A:/voice-chat/benchmarks/audio/chatterbox")
OUT_RESULTS = Path("A:/voice-chat/benchmarks/results")
OUT_AUDIO.mkdir(parents=True, exist_ok=True)
OUT_RESULTS.mkdir(parents=True, exist_ok=True)

REFERENCE_WAV = Path("A:/voice-chat/benchmarks/audio/kokoro/hf_beta_hi_medium.wav")

SENTENCES = {
    "hi_short": "नमस्ते, आप कैसे हैं?",
    "hi_medium": "आज मौसम बहुत अच्छा है, चलिए बाहर घूमने चलते हैं।",
    "hinglish_short": "Hi, kaise ho aaj?",
    "en_short": "Hello, how are you today?",
}  # Reduced set: this is a slow CPU model, confirm it's even viable before running all 10.


def main():
    if not REFERENCE_WAV.exists():
        print(f"ERROR: reference clip {REFERENCE_WAV} not found. Run tts_kokoro_bench.py first.")
        sys.exit(1)

    print("Loading ChatterboxMultilingualTTS on CPU (this downloads the base model on first run)...")
    t0 = time.perf_counter()
    model = ChatterboxMultilingualTTS.from_pretrained(device=torch.device("cpu"))
    load_s = time.perf_counter() - t0
    print(f"Model loaded in {load_s:.2f}s")

    ts = time.strftime("%Y%m%dT%H%M%S")
    results_path = OUT_RESULTS / f"chatterbox_{ts}.jsonl"
    rows = []

    for key, text in SENTENCES.items():
        wav_path = OUT_AUDIO / f"{key}.wav"
        try:
            t0 = time.perf_counter()
            wav = model.generate(text, language_id="hi", audio_prompt_path=str(REFERENCE_WAV))
            synth_s = time.perf_counter() - t0

            sample_rate = getattr(model, "sr", 24000)
            wav_np = wav.squeeze(0).cpu().numpy() if hasattr(wav, "squeeze") else wav
            sf.write(str(wav_path), wav_np, sample_rate)
            audio_s = len(wav_np) / sample_rate
            rtf = synth_s / audio_s if audio_s > 0 else None

            row = {
                "model": "chatterbox-multilingual-hi",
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
                "model": "chatterbox-multilingual-hi",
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
        print(f"\n{len(ok_rows)}/{len(rows)} succeeded. RTFs: {rtfs}")
    else:
        print(f"\nAll {len(rows)} attempts failed.")
    print(f"Results written to {results_path}")


if __name__ == "__main__":
    main()
