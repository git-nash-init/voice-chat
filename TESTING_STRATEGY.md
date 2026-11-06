# Testing strategy

## Bake-off and gate testing (Stages 2-5)

- Gate thresholds are frozen in [benchmarks/gates.yaml](benchmarks/gates.yaml) **before** any measurement, per TECHNICAL_DECISION_LOG D-009.
- Each candidate model is run against 80 fixed sentences plus 20 real recordings, on mains power, with all pipeline models loaded simultaneously (not in isolation), reporting p50 and p95.
- Results are written to `benchmarks/results/` and committed, including failing results — a model that fails is recorded as failing, not omitted.
- Voice **quality** cannot be judged by an AI; it requires at least 5 native Hindi listeners doing a blind comparison. The owner recruits listeners; a blind listening page is prepared by Stage 2.
- A 15-minute soak test checks for memory leaks and sustained paging before any model is called "stable."

## Unit and integration tests

- **Hindi text layer (Stage 4):** test-first. Script/language classification, number/currency normalization for TTS, sentence chunking for streaming, and spoken-style enforcement (markdown/emoji stripping) all got unit tests before the feature was considered done — 64 tests, `tests/text/`, all passing. This bullet previously also listed crisis-detection routing at Stage 4, which did not match DEVELOPMENT_ROADMAP.md (crisis routing is Stage 8); corrected here, and crisis-phrase matching moves to the Stage 8 bullet below, test-first the same way.
- **Barge-in (Stage 6):** golden WAV replay for regression, plus a live manual test of real interruption timing in a browser.
- **Auth, data isolation, and crisis-detection routing (Stage 8):** tests for cross-user access attempts (one user must never read another's conversations, memory, or account data), session revocation, the erasure job actually removing rows across all tables listed in DATABASE_SCHEMA.md, and deterministic (non-LLM) crisis-phrase matching in Hindi/English/Hinglish, built test-first per SECURITY_CHECKLIST.md.
- **API contract:** standard FastAPI test-client tests for each endpoint in API_DOCUMENTATION.md as it's built.

## Frontend and browser testing (Stage 10)

- Playwright flows against stub engines (no real models needed) for page navigation, forms, and the call UI's controls.
- chrome-devtools MCP for console errors, network inspection, responsive layout, and Lighthouse audits (per the user's standing preference for chrome-devtools over other browser tools when it's available).
- Manual microphone testing on Chrome, Edge, and at least one real phone — automated tools cannot verify real-world mic/AEC behavior.

## What cannot be verified on this machine

- **Docker builds** — `docker` here is a non-functional shim; Compose files are reviewed for correctness but not run until a real environment is available.
- **Multi-user load** — this laptop supports one test session at a time; concurrency claims must wait for real hosting and a real load test.
- **GPU-accelerated models** — no NVIDIA GPU is present; any GPU-dependent candidate is deferred and untested until infrastructure exists.

Every report will say plainly which of the above wasn't verified, rather than imply it was.
