# AI Voice Companion (working title)

A commercial, India-first web platform for natural voice conversation with AI female characters, in Hindi, English and Hinglish, using self-hosted open models wherever that proves viable.

**Status: Stage 1 of the build plan — research complete, foundation being laid. No voice pipeline has been proven on this machine yet.** Nothing has been published or paid for.

## Why this README is short right now

The approved plan deliberately proves the riskiest part — whether an open, commercially-licensed model can produce natural Hindi female speech in real time on this machine — before any product code is written. See:

- [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) for the stage-by-stage plan and where we are now.
- [TECHNICAL_DECISION_LOG.md](TECHNICAL_DECISION_LOG.md) for why each major choice was made.
- [HARDWARE_COMPATIBILITY.md](HARDWARE_COMPATIBILITY.md) for what this dev machine actually is.
- [MODEL_LICENSES.md](MODEL_LICENSES.md) and [docs/license-ledger.md](docs/license-ledger.md) for what's allowed commercially.
- [benchmarks/gates.yaml](benchmarks/gates.yaml) for the pass/fail bar, frozen before any test ran.

## Principles

- No mandatory paid AI API. Self-hosted, open-weight models first; a paid fallback is only ever offered as an option, never defaulted to.
- No fabricated benchmarks. Every number in these docs is tagged `[V]` (verified/measured), `[R]` (third-party report) or `[E]` (estimate).
- Nothing destructive, paid, or published happens without explicit approval — see "Actions this approval covers" in the plan.

## Repository layout (as it fills in)

```
benchmarks/   gate definitions and bake-off results
docs/         license ledger and supporting notes
server/       FastAPI backend, voice engines, Hindi text layer
web/          Next.js frontend (added at Stage 10)
public/assets/ image placeholders and generated assets (added at Stage 10)
```

## Running this project

Setup instructions will be added once Stage 2 (TTS bake-off) produces a working venv. There is nothing runnable yet.
