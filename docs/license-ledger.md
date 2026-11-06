# License ledger

One row per artifact actually downloaded. Fill in size and license **before** download and the
SHA-256 **after**. A model that is not in this table must not ship.

Status: `screen` (license read, not downloaded), `downloaded`, `rejected`, `approved-for-production`.
"Approved" requires counsel sign-off. Nothing here is legal advice.

| Artifact | Source (repo + revision) | Size | License as read | Voice/data provenance | SHA-256 | Status |
|---|---|---|---|---|---|---|

## Open license questions for counsel

1. espeak-ng is GPL and is used as Kokoro's Hindi phonemizer fallback. Does server-side use create obligations for us?
2. Do Llama terms flow through to Llama-derived TTS (Svara, Orpheus, Veena, Indic-Speak)?
3. IndicTTS, SPICOR and LIMMITS dataset terms were unreadable or unconfirmed. Do they restrict models trained on them?
4. Supertonic 3 OpenRAIL-M use limits: do they permit a companion product?
5. Is a Hugging Face voice's training-speaker consent adequate where the model card does not state it?
