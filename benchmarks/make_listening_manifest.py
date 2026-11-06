"""
Builds a blinded manifest for the Stage 2 native-speaker listening test.

Selects a manageable subset (not all 90 samples -- too long for one sitting):
5 representative sentences x each female voice, for both surviving candidates
(Kokoro hf_alpha/hf_beta, Supertonic F1-F5). Magpie is excluded: it already
failed the speed gate outright (see results/magpie_20261106_screening.jsonl)
and produced truncated audio, so there is nothing meaningful to rate.
Chatterbox is added once/if its benchmark run completes.

Writes:
  benchmarks/listening_manifest.json   -- blinded, safe to open in the page
  benchmarks/listening_key.json        -- the answer key (model/voice per id);
                                           gitignored, kept only for scoring
"""
import json
import random
from pathlib import Path

random.seed(42)  # reproducible shuffle, not a security measure

ROOT = Path("A:/voice-chat/benchmarks")
AUDIO_ROOT = ROOT / "audio"

SENTENCE_SUBSET = ["hi_short", "hi_medium", "hi_long", "hinglish_medium", "en_short"]

CANDIDATES = [
    ("kokoro", ["hf_alpha", "hf_beta"]),
    ("supertonic", ["F1", "F2", "F3", "F4", "F5"]),
]


def main():
    items = []
    for model_dir, voices in CANDIDATES:
        folder = AUDIO_ROOT / model_dir
        if not folder.exists():
            print(f"Skipping {model_dir}: {folder} does not exist yet")
            continue
        for voice in voices:
            for key in SENTENCE_SUBSET:
                wav_name = f"{voice}_{key}.wav"
                wav_path = folder / wav_name
                if wav_path.exists():
                    items.append(
                        {
                            "model_dir": model_dir,
                            "voice": voice,
                            "sentence_key": key,
                            "wav_relpath": f"audio/{model_dir}/{wav_name}",
                        }
                    )
                else:
                    print(f"Missing: {wav_path}")

    random.shuffle(items)

    blinded = []
    key = {}
    for i, item in enumerate(items):
        anon_id = f"sample_{i:03d}"
        blinded.append({"id": anon_id, "wav_relpath": item["wav_relpath"], "sentence_key": item["sentence_key"]})
        key[anon_id] = {"model_dir": item["model_dir"], "voice": item["voice"]}

    (ROOT / "listening_manifest.json").write_text(
        json.dumps({"samples": blinded}, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (ROOT / "listening_key.json").write_text(json.dumps(key, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"{len(blinded)} samples written to listening_manifest.json (answer key in listening_key.json, gitignored)")


if __name__ == "__main__":
    main()
