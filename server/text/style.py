"""Enforce short, spoken-style LLM output: strip markdown formatting and emoji, and
flatten paragraph breaks into a single spoken flow (a TTS voice has no notion of a new
paragraph)."""

import re

_EMOJI_RE = re.compile(
    "["
    "\U0001F300-\U0001FAFF"
    "\U00002600-\U000027BF"
    "\U0001F1E6-\U0001F1FF"
    "]+",
    flags=re.UNICODE,
)
_HEADER_RE = re.compile(r"^#{1,6}\s*", flags=re.MULTILINE)
_BULLET_RE = re.compile(r"^[ \t]*[-*]\s+", flags=re.MULTILINE)
_NUMBERED_LIST_RE = re.compile(r"^[ \t]*\d+[.)]\s+", flags=re.MULTILINE)
_LINK_RE = re.compile(r"\[([^\]]+)\]\([^)]+\)")
_BOLD_RE = re.compile(r"\*\*([^*]+)\*\*")
_ITALIC_ASTERISK_RE = re.compile(r"\*([^*]+)\*")
_EMPHASIS_UNDERSCORE_RE = re.compile(r"_([^_]+)_")
_INLINE_CODE_RE = re.compile(r"`([^`]+)`")


def enforce_spoken_style(text: str) -> str:
    text = _LINK_RE.sub(r"\1", text)
    text = _BOLD_RE.sub(r"\1", text)
    text = _ITALIC_ASTERISK_RE.sub(r"\1", text)
    text = _EMPHASIS_UNDERSCORE_RE.sub(r"\1", text)
    text = _INLINE_CODE_RE.sub(r"\1", text)
    text = _HEADER_RE.sub("", text)
    text = _BULLET_RE.sub("", text)
    text = _NUMBERED_LIST_RE.sub("", text)
    text = _EMOJI_RE.sub("", text)

    # Flatten paragraph/line breaks into a single spoken flow.
    text = re.sub(r"\s*\n\s*", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text
