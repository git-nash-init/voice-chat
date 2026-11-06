# Stage 3: LLM benchmark (llama.cpp b12144, this machine)

Measured 2026-11-06 on i3-10110U (2C/4T, 11.85 GB RAM, Intel UHD Graphics). Raw `llama-bench`
output in `llm_bench_raw.txt`. `pp128` = prompt-processing throughput for a 128-token prompt;
`tg64` = token-generation throughput for 64 generated tokens. Gate (`gates.yaml`):
`tokens_per_second_min: 8`, `first_token_seconds_max: 1.5`.

## Results

| Model | Backend | Threads | pp128 (t/s) | tg64 (t/s) | Gate (tg ≥ 8)? |
|---|---|---|---|---|---|
| **Qwen3.5-2B Q4_K_M** | CPU | 2 | 49.70 | 9.19 | **Pass** |
| **Qwen3.5-2B Q4_K_M** | CPU | 4 | 50.74 | 8.86 | **Pass** |
| Qwen3.5-2B Q4_K_M | Vulkan (ngl=99) | 4 | 23.57 | 5.99 | Fail |
| Nemotron Hindi 4B Q4_K_M | CPU | 2 | 23.89 | 5.82 | **Fail** |
| Nemotron Hindi 4B Q4_K_M | CPU | 4 | 27.59 | 6.10 | **Fail** |
| Nemotron Hindi 4B Q4_K_M | Vulkan (ngl=99) | 4 | 14.58 | 3.76 | Fail |

## Findings

1. **Qwen3.5-2B clears the tok/s gate on CPU** (~9 t/s), and threads 2 vs 4 make almost no
   difference for generation (expected: this is a 2-physical-core CPU, so 4 threads on 2 cores
   mostly helps prompt processing, not the memory-bound generation step).
2. **Nemotron Hindi 4B fails the tok/s gate on every configuration tried**, including its best
   case (CPU, 4 threads: 6.10 t/s, 24% short of the 8 t/s minimum). Its MT-Bench-Hi score was
   the reason it was shortlisted (see MODEL_COMPARISON.md), but a better Hindi score is moot if
   the model can't keep up in a live conversation on this hardware.
3. **Vulkan (the Intel UHD iGPU) makes both models slower, not faster** — roughly half the
   CPU backend's generation speed for Qwen, and a third for Nemotron. `llama-bench`'s own device
   report explains why: `matrix cores: none` — this iGPU has no dedicated matrix/tensor hardware,
   so Vulkan compute shaders add overhead without a real throughput benefit. **Recommendation:
   run `-ngl 0` (CPU only) in production on hardware like this; do not assume "has a GPU" implies
   "offload to it" without measuring.**
4. **First-token latency, estimated from pp128 throughput:** Qwen3.5-2B needs ~2.5s to process a
   full 128-token prompt (128 / 50.7 t/s) before generation starts — over the gate's 1.5s limit
   *for a 128-token prompt specifically*. This is why TECHNICAL_ARCHITECTURE.md's decision to keep
   the character-card system prompt as a stable, cacheable prefix matters: a cached prefix plus a
   short new turn should land well under 1.5s, but this needs a dedicated prompt-caching test
   (not yet run) rather than assuming it from this raw-prompt number.

## Decision

**Qwen3.5-2B is the sole LLM candidate carried forward.** Nemotron Hindi 4B is set aside — not
rejected outright (it could still matter if GPU hosting becomes available later, or if Qwen's
Hindi quality fails the Stage 4/6 conversation review), but it does not meet the speed gate on
this CPU and there is no point tuning its Hindi prompting further until that changes.

## Also discovered: Hugging Face large-file downloads are unreliable from this network

Three separate incidents today: Chatterbox's model download stalled 22 minutes then failed;
two plain-`curl` downloads of the Qwen GGUF were silently truncated (once at ~81% of the
expected size with a TLS "server closed abruptly" error, once earlier at a much smaller size
with no error at all). Switching to `huggingface_hub`'s Python downloader (which retries and
validates size) fixed both LLM downloads on the first attempt with exactly the expected byte
count. **Going forward, always use `huggingface_hub.hf_hub_download` (or `snapshot_download`)
for any file over ~500 MB from HF, never raw `curl`, on this network.** Logged as
TECHNICAL_DECISION_LOG D-012.
