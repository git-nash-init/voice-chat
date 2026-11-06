# Stage 4: Hindi text layer (built test-first)

64 unit tests in `tests/text/`, all passing, written before the corresponding module in
`server/text/` existed. Run with:

```
C:\ai-voice\venvs\backend\Scripts\python.exe -m pytest tests/text -v
```

(A new general-purpose `backend` venv was created at `C:\ai-voice\venvs\backend` for
pure-Python backend/text work — no model weights involved, so it's separate from the
per-model venvs used in Stages 2-3.)

## What was built

| Module | Responsibility |
|---|---|
| `server/text/script.py` | Unicode-range script counting (`script_breakdown`) and language classification (`classify_language` -> `hi`/`en`/`hinglish`/`ur`/`unknown`) |
| `server/text/normalize.py` | TTS-text normalization: `₹` and `%` expansion, whitespace cleanup |
| `server/text/chunker.py` | Sentence splitting on `।`/`.`/`!`/`?` (decimal-point-safe), with a short first chunk (split at a comma) so TTS can start before the full reply finishes |
| `server/text/style.py` | Strips markdown (bold/italic/code/headers/lists/links) and emoji, flattens paragraph breaks, for spoken-style LLM output |
| `server/text/hindi_router.py` | The two entry points `ConversationEngine` will actually call: `process_stt_output` and `process_llm_reply`, composing the four modules above and keeping display text separate from TTS text |

## Known limitation, logged honestly rather than glossed over

**`classify_language` cannot reliably tell romanized Hindi from English when the text is
entirely in Latin script**, because that needs a trained language-ID model, not Unicode
ranges. The current fix is a fixed list of ~45 common romanized Hindi words
(`_ROMANIZED_HINDI_WORDS` in `script.py`); if none of them appear, the text is classified
as English. This will misclassify Hindi sentences that happen to avoid all of those
words, and will not scale to real conversational variety. It is good enough to route
STT/TTS language hints for the Stage 2-3 style benchmark sentences, but **this is the
single most likely place Stage 5/6 testing finds a real bug** — watch for Hinglish
utterances silently routed to the English TTS/STT path. The real fix, if this proves too
lossy, is a small trained classifier (e.g. fastText language-ID with a Hinglish-aware
training set), not a bigger word list.

**Numeral-to-words conversion was deliberately not built.** `normalize_for_tts` only
expands `₹` and `%`; bare digit sequences are left for the TTS engine's own phonemizer
(espeak-ng, behind Kokoro) to read aloud, which it already does per-locale. A correct
Hindi numeral-to-words function (handling large numbers, ordinals, dates) needs either a
vetted library or real grammar research that hasn't been done — building a half-correct
version would be worse than not building it, per the "no half-finished implementations"
rule.

## Correction to TESTING_STRATEGY.md

That doc previously bundled "crisis-detection routing" into the Stage 4 test-first
bullet, which didn't match DEVELOPMENT_ROADMAP.md (crisis routing is Stage 8, alongside
auth and data isolation). Fixed in this commit — crisis-phrase matching stays test-first,
just at the stage the roadmap actually puts it.
