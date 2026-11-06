# Hardware compatibility

Inspected 2026-11-06 with read-only commands. Values below are measured facts unless marked as an estimate.

| Item | Result |
|---|---|
| CPU | Intel Core i3-10110U, 2 cores / 4 threads, 2.1 GHz base, 4 MB L3 |
| Instructions | AVX, AVX2, FMA yes; AVX-512 no |
| RAM | 11.85 GB usable; 4 GB SK Hynix + 8 GB Crucial, 2667 MT/s, 2 of 2 slots used |
| GPU | Intel UHD Graphics, integrated, Vulkan 1.3; no NVIDIA, shares system RAM |
| OS | Windows 11 Home Single Language, build 26300, 64-bit |
| Disks | A: 6.6 GB free (NVMe partition); C: 43.5 GB free (NVMe); D: 356 GB and F: 325 GB free (HDD) |
| Pagefile | 25.6 GB on D: (HDD), so swapping is slow |
| Power | High performance plan; battery present |
| Python, Node | 3.11.4; 24.19.0, npm 11.17.0 |
| Git | 2.55.0 |
| WSL | 3.0.3 with Ubuntu, Ubuntu-24.04 and kali-linux, all stopped |
| Docker | **Not real.** `docker` resolves to a local shim that prints a hard-coded version |
| Missing | PostgreSQL, Redis, ffmpeg, cmake, Ollama, pnpm, MSVC |

The brief listed a Ryzen 5 and 16 GB. The figures above replace that.

## Consequences

- **Storage:** source on `A:\voice-chat`; models, venvs and binaries on `C:\ai-voice`.
- **Testing:** close browsers before measuring, since only 1.65 GB was free at inspection. Stay on mains. Keep WSL2 stopped during voice runs.
- **Memory bandwidth:** mismatched sticks likely run partly in single channel, which can slow llama.cpp (inference, to be measured).
- **Concurrency:** one user at most (estimate).
- **Containers:** Docker files can be written but not tested here.

## RAM budget (estimate)

| Component | GB |
|---|---|
| Windows + one tab | 3.5-4.5 |
| Pipecat + Silero | 0.5 |
| STT | 0.5-1.5 |
| LLM | 1.6-2 |
| TTS | 0.3-1.5 |
| `next start` | 0.2 |
| Postgres | 0.1 |
| **Total** | **6.7-10.3** |

Measured results will replace this table after Stage 5.
