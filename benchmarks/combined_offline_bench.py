"""Stage 5: combined offline run. File-in, file-out, through STT + LLM + TTS together
(not in isolation, unlike Stages 2-3), measuring the gates that only matter under
contention: tts_speed.rtf_max_with_llm_running and end_to_end.first_audio_*.

Requires llama-server already running (see STAGE5_NOTES.md for the exact command) and
the `combined` venv (faster-whisper + supertonic + requests + psutil), since this script
needs both STT and TTS packages in one process to measure real CPU contention between
them and the concurrently-running LLM.

Input: a subset of Stage 2's own Supertonic-synthesized WAVs (ground truth = the text
that was fed to TTS), same documented limitation as Stage 3's STT test -- this is not
real human speech. Output: WAVs + a JSONL record per sample in benchmarks/results/.
"""

import json
import statistics
import sys
import time
import wave
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

import numpy as np
import requests
import soundfile as sf
from faster_whisper import WhisperModel
from supertonic import TTS

SUPERTONIC_SAMPLE_RATE = 44100  # per tts_supertonic_bench.py; empirically assumed, see Stage 2 notes

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from server.text.hindi_router import process_llm_reply, process_stt_output  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
SUPERTONIC_WAV_DIR = ROOT / "benchmarks" / "audio" / "supertonic"
OUT_DIR = ROOT / "benchmarks" / "audio" / "combined"
RESULTS_DIR = ROOT / "benchmarks" / "results"
OUT_DIR.mkdir(parents=True, exist_ok=True)

LLAMA_SERVER_URL = "http://127.0.0.1:8793/v1/chat/completions"

# A small, fixed sample set: 2 Hindi, 1 Hinglish-labeled, 1 English, one per length
# bucket we already have ground-truth text for, reusing Stage 2's own synthesized audio
# as simulated "incoming user speech" (same confound Stage 3 already documented).
SAMPLES = [
    ("F2", "hi_short"),
    ("F2", "hi_medium"),
    ("F3", "hinglish_medium"),
    ("F1", "en_short"),
    ("F4", "hi_long"),
]

SYSTEM_PROMPT = (
    "You are Saanvi, a warm, caring companion. Reply in short, natural spoken "
    "sentences only. Never use markdown, lists, or emoji. Mirror the user's language "
    "(Hindi, English, or Hinglish)."
)


def wav_duration_seconds(path: Path) -> float:
    with wave.open(str(path), "rb") as f:
        return f.getnframes() / float(f.getframerate())


def load_ground_truth_text(voice: str, sentence_key: str) -> str:
    jsonl_candidates = sorted((RESULTS_DIR).glob("supertonic_*.jsonl"))
    for jf in jsonl_candidates:
        for line in jf.read_text(encoding="utf-8").splitlines():
            rec = json.loads(line)
            if rec.get("voice") == voice and rec.get("sentence_key") == sentence_key:
                return rec["text"]
    raise RuntimeError(f"No ground-truth text found for {voice}/{sentence_key}")


def run_stt(stt_model: WhisperModel, wav_path: Path) -> tuple[str, float]:
    t0 = time.perf_counter()
    segments, _info = stt_model.transcribe(
        str(wav_path), language="hi", task="transcribe", vad_filter=True
    )
    text = " ".join(seg.text for seg in segments).strip()
    return text, time.perf_counter() - t0


def run_llm(user_text: str) -> tuple[str, float, float, int]:
    """Returns (reply_text, first_token_seconds, tokens_per_second, token_count)."""
    payload = {
        "model": "qwen3.5-2b",
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_text},
        ],
        "max_tokens": 120,
        "stream": True,
        # Qwen3.5 defaults to emitting hidden <reasoning_content> tokens before any
        # actual reply; without this, a 120-token budget is spent entirely on
        # reasoning and "content" stays empty (confirmed via a manual curl test
        # against this llama-server instance -- see STAGE5_NOTES.md).
        "chat_template_kwargs": {"enable_thinking": False},
    }
    t0 = time.perf_counter()
    first_token_time = None
    chunks = []
    token_count = 0
    # decode_unicode=True on iter_lines can split multi-byte UTF-8 (Devanagari)
    # sequences across network-chunk boundaries and corrupt the JSON; decode raw
    # bytes ourselves instead.
    with requests.post(LLAMA_SERVER_URL, json=payload, stream=True, timeout=60) as resp:
        resp.raise_for_status()
        for raw_line in resp.iter_lines(decode_unicode=False):
            if not raw_line:
                continue
            line = raw_line.decode("utf-8")
            if not line.startswith("data: "):
                continue
            data = line[len("data: "):]
            if data.strip() == "[DONE]":
                break
            obj = json.loads(data)
            delta = obj["choices"][0]["delta"].get("content", "")
            if delta:
                if first_token_time is None:
                    first_token_time = time.perf_counter() - t0
                chunks.append(delta)
                token_count += 1
    total_time = time.perf_counter() - t0
    reply = "".join(chunks).strip()
    tok_per_sec = token_count / total_time if total_time > 0 else 0.0
    return reply, (first_token_time or total_time), tok_per_sec, token_count


def run_tts(tts: TTS, style, text: str) -> tuple[np.ndarray, float, float]:
    """Returns (wav_array, synthesis_seconds, audio_seconds)."""
    t0 = time.perf_counter()
    wav, dur = tts.synthesize(text, voice_style=style, lang="hi")
    synth_seconds = time.perf_counter() - t0
    audio_seconds = float(dur[0]) if hasattr(dur, "__len__") else float(dur)
    return wav, synth_seconds, audio_seconds


def main() -> None:
    print("Loading faster-whisper (small, int8)...")
    stt_model = WhisperModel("small", device="cpu", compute_type="int8")
    print("Loading Supertonic 3...")
    tts = TTS(model="supertonic-3", auto_download=True)
    style = tts.get_voice_style("F2")

    records = []
    for voice, sentence_key in SAMPLES:
        wav_in = SUPERTONIC_WAV_DIR / f"{voice}_{sentence_key}.wav"
        if not wav_in.exists():
            print(f"SKIP missing input {wav_in}")
            continue
        ground_truth = load_ground_truth_text(voice, sentence_key)
        print(f"\n--- {voice}_{sentence_key} ---")
        print(f"ground truth: {ground_truth!r}")

        transcript, stt_seconds = run_stt(stt_model, wav_in)
        stt_result = process_stt_output(transcript)
        print(f"STT ({stt_seconds:.2f}s): {stt_result.display_text!r} "
              f"[{stt_result.detected_language}]")

        reply, llm_first_token_s, llm_tok_per_s, token_count = run_llm(stt_result.display_text)
        print(f"LLM ({llm_first_token_s:.2f}s first token, {llm_tok_per_s:.1f} tok/s): "
              f"{reply!r}")

        tts_chunks = process_llm_reply(reply, target_lang=stt_result.detected_language
                                        if stt_result.detected_language in ("hi", "hinglish")
                                        else "hi")
        if not tts_chunks:
            print("LLM reply produced no TTS chunks; skipping sample")
            continue

        first_chunk_audio, first_chunk_synth_s, first_chunk_audio_s = run_tts(
            tts, style, tts_chunks[0].tts_text
        )
        end_to_end_first_audio_s = stt_seconds + llm_first_token_s + first_chunk_synth_s

        total_synth_s = first_chunk_synth_s
        total_audio_s = first_chunk_audio_s or 0.0
        all_audio = [first_chunk_audio]
        for chunk in tts_chunks[1:]:
            audio, synth_s, audio_s = run_tts(tts, style, chunk.tts_text)
            total_synth_s += synth_s
            total_audio_s += audio_s or 0.0
            all_audio.append(audio)

        rtf_with_llm_running = total_synth_s / total_audio_s if total_audio_s > 0 else None

        out_wav = OUT_DIR / f"{voice}_{sentence_key}_combined.wav"
        combined_wav = np.concatenate(all_audio, axis=-1 if all_audio[0].ndim > 1 else 0)
        sf.write(str(out_wav), combined_wav.T if combined_wav.ndim > 1 else combined_wav,
                  SUPERTONIC_SAMPLE_RATE)

        record = {
            "sample": f"{voice}_{sentence_key}",
            "ground_truth_text": ground_truth,
            "stt_transcript": stt_result.display_text,
            "stt_detected_language": stt_result.detected_language,
            "stt_seconds": round(stt_seconds, 3),
            "llm_reply": reply,
            "llm_first_token_seconds": round(llm_first_token_s, 3),
            "llm_tokens_per_second": round(llm_tok_per_s, 2),
            "llm_token_count": token_count,
            "tts_chunk_count": len(tts_chunks),
            "tts_total_synth_seconds": round(total_synth_s, 3),
            "tts_total_audio_seconds": round(total_audio_s, 3) if total_audio_s else None,
            "tts_rtf_with_llm_running": round(rtf_with_llm_running, 3) if rtf_with_llm_running else None,
            "end_to_end_first_audio_seconds": round(end_to_end_first_audio_s, 3),
        }
        records.append(record)
        print(json.dumps(record, ensure_ascii=False, indent=2))

    out_jsonl = RESULTS_DIR / f"combined_offline_{time.strftime('%Y%m%dT%H%M%S')}.jsonl"
    with open(out_jsonl, "w", encoding="utf-8") as f:
        for r in records:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")

    e2e = [r["end_to_end_first_audio_seconds"] for r in records]
    rtfs = [r["tts_rtf_with_llm_running"] for r in records if r["tts_rtf_with_llm_running"]]
    print("\n=== Summary ===")
    if e2e:
        e2e_sorted = sorted(e2e)
        print(f"end_to_end_first_audio: p50={statistics.median(e2e_sorted):.2f}s "
              f"max={e2e_sorted[-1]:.2f}s (gate: p50<=3.5, p95<=5.0)")
    if rtfs:
        print(f"tts_rtf_with_llm_running: mean={statistics.mean(rtfs):.2f} "
              f"max={max(rtfs):.2f} (gate: <=0.7)")
    print(f"Results written to {out_jsonl}")


if __name__ == "__main__":
    main()
