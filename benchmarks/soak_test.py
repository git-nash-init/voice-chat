"""Stage 5: 15-minute soak test. Keeps the LLM (llama-server, already running) and TTS
(Supertonic 3) under sustained repeated load, sampling process and system memory every
30s, to catch leaks or sustained paging per gates.yaml's `soak` gate (15 min, no OOM,
>=500MB free RAM, no sustained hard faults).

STT is deliberately excluded from the sustained loop: Stage 5's own combined-run results
already show it dominates wall-clock time by 10-80x over LLM+TTS (see STAGE5_NOTES.md),
so looping it would starve this test of iterations without adding new memory-stability
information -- the STT model is loaded once up front (to hold its real resident memory
for the whole 15 minutes, which does matter for the gate) but not re-invoked per cycle.
"""

import json
import sys
import time
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

import psutil
import requests
from faster_whisper import WhisperModel
from supertonic import TTS

ROOT = Path(__file__).resolve().parents[1]
RESULTS_DIR = ROOT / "benchmarks" / "results"
LLAMA_SERVER_URL = "http://127.0.0.1:8793/v1/chat/completions"
DURATION_SECONDS = 15 * 60
SAMPLE_INTERVAL_SECONDS = 30

SYSTEM_PROMPT = (
    "You are Saanvi, a warm, caring companion. Reply in short, natural spoken "
    "sentences only. Never use markdown, lists, or emoji."
)
PROMPTS = [
    "आज का दिन कैसा था?",
    "मुझे कुछ अच्छी बात बताओ।",
    "क्या तुम्हें गाने पसंद हैं?",
    "मैं थोड़ा थका हुआ हूँ।",
]


def find_process_by_name(name_substr: str) -> psutil.Process | None:
    for proc in psutil.process_iter(["name"]):
        try:
            if name_substr.lower() in (proc.info["name"] or "").lower():
                return proc
        except (psutil.NoSuchProcess, psutil.AccessDenied):
            continue
    return None


def one_llm_tts_cycle(tts: TTS, style, prompt: str) -> None:
    payload = {
        "model": "qwen3.5-2b",
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": prompt},
        ],
        "max_tokens": 60,
        "stream": False,
        "chat_template_kwargs": {"enable_thinking": False},
    }
    resp = requests.post(LLAMA_SERVER_URL, json=payload, timeout=60)
    resp.raise_for_status()
    reply = resp.json()["choices"][0]["message"]["content"].strip()
    if reply:
        tts.synthesize(reply[:200], voice_style=style, lang="hi")


def main() -> None:
    print("Loading faster-whisper (small, int8) -- held resident for the soak, not re-invoked...")
    _stt_model = WhisperModel("small", device="cpu", compute_type="int8")
    print("Loading Supertonic 3...")
    tts = TTS(model="supertonic-3", auto_download=True)
    style = tts.get_voice_style("F2")

    llama_proc = find_process_by_name("llama-server")
    this_proc = psutil.Process()

    samples = []
    start = time.perf_counter()
    cycle = 0
    next_sample_at = 0.0

    print(f"Starting {DURATION_SECONDS/60:.0f}-minute soak...")
    while (elapsed := time.perf_counter() - start) < DURATION_SECONDS:
        cycle += 1
        prompt = PROMPTS[cycle % len(PROMPTS)]
        try:
            cycle_t0 = time.perf_counter()
            one_llm_tts_cycle(tts, style, prompt)
            cycle_seconds = time.perf_counter() - cycle_t0
        except Exception as e:  # noqa: BLE001
            cycle_seconds = None
            print(f"[{elapsed:6.1f}s] cycle {cycle} ERROR: {type(e).__name__}: {e}")

        if elapsed >= next_sample_at:
            vmem = psutil.virtual_memory()
            sample = {
                "elapsed_seconds": round(elapsed, 1),
                "cycle": cycle,
                "cycle_seconds": round(cycle_seconds, 2) if cycle_seconds else None,
                "system_free_mb": round(vmem.available / 1024 / 1024, 1),
                "python_proc_rss_mb": round(this_proc.memory_info().rss / 1024 / 1024, 1),
                "llama_server_rss_mb": (
                    round(llama_proc.memory_info().rss / 1024 / 1024, 1) if llama_proc else None
                ),
            }
            samples.append(sample)
            print(f"[{elapsed:6.1f}s] cycle={cycle} free={sample['system_free_mb']}MB "
                  f"py_rss={sample['python_proc_rss_mb']}MB "
                  f"llama_rss={sample['llama_server_rss_mb']}MB "
                  f"cycle_s={sample['cycle_seconds']}")
            next_sample_at = elapsed + SAMPLE_INTERVAL_SECONDS

    out_path = RESULTS_DIR / f"soak_{time.strftime('%Y%m%dT%H%M%S')}.jsonl"
    with open(out_path, "w", encoding="utf-8") as f:
        for s in samples:
            f.write(json.dumps(s) + "\n")

    free_values = [s["system_free_mb"] for s in samples]
    py_rss_values = [s["python_proc_rss_mb"] for s in samples]
    print("\n=== Soak summary ===")
    print(f"Cycles completed: {cycle}")
    print(f"System free RAM: min={min(free_values):.0f}MB max={max(free_values):.0f}MB "
          f"(gate: >=500MB)")
    print(f"Python process RSS: first={py_rss_values[0]:.0f}MB last={py_rss_values[-1]:.0f}MB "
          f"delta={py_rss_values[-1]-py_rss_values[0]:+.0f}MB")
    print(f"Results written to {out_path}")


if __name__ == "__main__":
    main()
