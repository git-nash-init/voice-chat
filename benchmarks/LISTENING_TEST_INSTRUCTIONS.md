# Running the Stage 2 listening test

This gathers the native-Hindi-speaker judgment the gates in `gates.yaml` require
(`tts_quality.mos_hindi_min`, `heard_as_female_min`) — something an AI cannot
assess on its own. See TESTING_STRATEGY.md.

## For the owner, to set up for listeners

1. From the `benchmarks/` folder, start a local web server:
   ```bash
   cd A:\voice-chat\benchmarks
   python -m http.server 8787
   ```
2. On the same machine or over your LAN, open `http://localhost:8787/listening_test.html`
   (or `http://<this-pc's-LAN-IP>:8787/listening_test.html` for another device on the same network).
3. Send that URL to at least 5 native Hindi speakers (per the gate's listener minimum).
4. Each listener downloads a `listening_results_*.json` file at the end — collect these
   and send them back; they do not get uploaded anywhere automatically.

## For each listener

Just open the link, use headphones if possible, and answer two short questions per clip
(about 35 clips, roughly 10-15 minutes). No names or other identifying information are collected.

## Scoring (after collecting results files)

Each listener's file has one entry per sample `id`. Match `id` against
`listening_key.json` (kept locally, not committed — it reveals which model/voice each
sample is) to compute, per candidate: the female-perception rate and a naturalness
score. Both get written into `benchmarks/results/` once scoring runs, replacing the
placeholder quality numbers in MODEL_COMPARISON.md.
