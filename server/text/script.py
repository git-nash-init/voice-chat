"""Script detection and language classification for Hindi/English/Hinglish/Urdu text.

This is deliberately rule-based, not an ML language-ID model: counting Unicode script
ranges is reliable and cheap, but classifying text that is entirely in Latin script as
"English" vs. "romanized Hindi" is a genuinely hard problem without a trained model. The
heuristic here (a fixed list of common romanized Hindi words) will misclassify unusual
sentences; it exists only to route STT/TTS language hints, not as a linguistic ground
truth. If this proves too lossy in Stage 5/6 testing, the fix is a small trained
classifier, not a bigger word list.
"""

import unicodedata

_DEVANAGARI_RANGE = (0x0900, 0x097F)
_DEVANAGARI_PUNCTUATION = {0x0964, 0x0965}  # danda, double danda
_ARABIC_RANGES = ((0x0600, 0x06FF), (0x0750, 0x077F), (0xFB50, 0xFDFF), (0xFE70, 0xFEFF))
_DEVANAGARI_DIGITS = set("०१२३४५६७८९")

# Common romanized Hindi/Hindi-English code-switch words, lowercase. Not exhaustive by
# design -- see module docstring.
_ROMANIZED_HINDI_WORDS = {
    "hai", "haan", "nahi", "nahin", "kya", "kyun", "kyon", "mera", "meri", "mere",
    "tera", "teri", "tere", "accha", "acha", "theek", "thik", "kaise", "bhai", "yaar",
    "matlab", "bahut", "thoda", "abhi", "kal", "aaj", "ghar", "paani", "khana", "sab",
    "haal", "chalo", "arre", "bas", "aur", "lekin", "magar", "zaroor", "shukriya",
    "dhanyawad", "namaste", "kahan", "kidhar", "kaun", "kuch", "koi", "hoga", "hogi",
    "karo", "karna", "kar", "diya", "liya", "gaya", "gayi",
}


def script_breakdown(text: str) -> dict[str, int]:
    """Count letters by script, ignoring whitespace and punctuation. Digits (ASCII and
    Devanagari) are counted separately from letters, since a number alone is not
    evidence of either script being the written language."""
    counts = {"devanagari": 0, "latin": 0, "arabic": 0, "digit": 0}
    for ch in text:
        if ch.isspace():
            continue
        if ch in _DEVANAGARI_DIGITS or ch.isdigit():
            counts["digit"] += 1
            continue
        code = ord(ch)
        if code in _DEVANAGARI_PUNCTUATION:
            continue
        if _DEVANAGARI_RANGE[0] <= code <= _DEVANAGARI_RANGE[1]:
            counts["devanagari"] += 1
        elif any(lo <= code <= hi for lo, hi in _ARABIC_RANGES):
            counts["arabic"] += 1
        elif ch.isalpha() and unicodedata.name(ch, "").startswith("LATIN"):
            counts["latin"] += 1
        # Punctuation and anything else is ignored.
    return counts


def _has_romanized_hindi_word(text: str) -> bool:
    words = {w.strip(".,!?;:\"'").lower() for w in text.split()}
    return not _ROMANIZED_HINDI_WORDS.isdisjoint(words)


def classify_language(text: str) -> str:
    """Return one of "hi", "en", "hinglish", "ur", "unknown"."""
    counts = script_breakdown(text)
    devanagari, latin, arabic = counts["devanagari"], counts["latin"], counts["arabic"]

    if arabic > 0 and arabic >= devanagari and arabic >= latin:
        return "ur"
    if devanagari > 0 and latin > 0:
        return "hinglish"
    if devanagari > 0:
        return "hi"
    if latin > 0:
        return "hinglish" if _has_romanized_hindi_word(text) else "en"
    return "unknown"
