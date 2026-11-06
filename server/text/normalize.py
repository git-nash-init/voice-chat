"""TTS-text normalization: currency and percent symbols, whitespace cleanup.

Deliberately narrow scope. This does NOT attempt full numeral-to-words conversion
(e.g. "1200" -> "बारह सौ"), because a correct Hindi number-to-words implementation needs
either a vetted library or non-trivial grammar rules (large numbers, ordinals, dates all
differ) that haven't been researched yet. espeak-ng (the phonemizer behind Kokoro) already
handles reading bare digit sequences aloud per its target locale, so the real pronunciation
risk this module addresses is symbols a phonemizer may not expand correctly on its own:
the rupee sign and percent sign.
"""

import re

_RUPEE_RE = re.compile(r"₹\s*(\d+(?:\.\d+)?)")
_PERCENT_RE = re.compile(r"(\d+(?:\.\d+)?)%")

_CURRENCY_WORD = {"hi": "रुपये"}
_PERCENT_WORD = {"hi": "प्रतिशत"}
_DEFAULT_CURRENCY_WORD = "rupees"
_DEFAULT_PERCENT_WORD = "percent"


def normalize_for_tts(text: str, lang: str) -> str:
    currency_word = _CURRENCY_WORD.get(lang, _DEFAULT_CURRENCY_WORD)
    percent_word = _PERCENT_WORD.get(lang, _DEFAULT_PERCENT_WORD)

    text = _RUPEE_RE.sub(lambda m: f"{m.group(1)} {currency_word}", text)
    text = _PERCENT_RE.sub(lambda m: f"{m.group(1)} {percent_word}", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text
