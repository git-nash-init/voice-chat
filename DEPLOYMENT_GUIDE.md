# Deployment guide (draft, Stage 11)

**Nothing described here is active. No deployment has happened. Publishing requires separate, explicit owner approval, per the Prohibited/Explicit-permission rules this project operates under.**

This is a plan for Stage 11, to be corrected once a real target environment exists — `docker` on the current dev machine is a non-functional shim, so none of this has been tested end-to-end (see HARDWARE_COMPATIBILITY.md).

## Target shape

- Docker Compose services: `backend` (FastAPI), `llm` (`llama-server`), `stt`, `tts`, `postgres`, `caddy` (TLS termination).
- Caddy for automatic HTTPS; no manual certificate management.
- TURN server if WebRTC needs to traverse restrictive NATs (mobile networks) in production — not needed for same-LAN development.

## Hosting tiers (see INFRASTRUCTURE_COSTS.md for current prices)

Pick the smallest tier that clears the Stage 6 measured latency with margin, then load-test before committing to a plan. None of the concurrency numbers in INFRASTRUCTURE_COSTS.md are measured; they are estimates pending a real load test.

## Secrets and configuration

- All secrets via environment variables, never committed (see `.gitignore`).
- `.env.example` to be added at Stage 8 listing required variables without values.
- No internal service (llama-server, STT/TTS workers) ever exposed outside the backend's private network.

## Monitoring (see INFRASTRUCTURE_COSTS.md)

- Caddy for TLS, Prometheus + Grafana (or Grafana Cloud Free tier) for metrics, GlitchTip for error tracking — chosen for low RAM footprint over self-hosted Sentry.

## Rollout

- Staging environment first, with the same gates from `benchmarks/gates.yaml` re-verified on the target hardware (laptop numbers do not transfer).
- India-only geofencing enabled from day one (see SECURITY_CHECKLIST.md).
- No production deployment, domain purchase, or public announcement without explicit owner sign-off at the time.
