"""Sentence chunking for streaming TTS: split LLM output on sentence boundaries
(Devanagari danda `।` and Latin `.`/`!`/`?`), and if the first sentence is long, split it
again at a comma so the first audio chunk is short and playback can start quickly.
"""

import re

_SENTENCE_BOUNDARY_RE = re.compile(r"(?<=[।.!?])\s+")
_DECIMAL_POINT_RE = re.compile(r"(?<=\d)\.(?=\d)")
_PLACEHOLDER = ""


def split_sentences(text: str) -> list[str]:
    text = text.strip()
    if not text:
        return []

    # Protect decimal points (digit.digit) from being treated as sentence terminators.
    protected = _DECIMAL_POINT_RE.sub(_PLACEHOLDER, text)
    pieces = _SENTENCE_BOUNDARY_RE.split(protected)
    sentences = [p.replace(_PLACEHOLDER, ".").strip() for p in pieces if p.strip()]
    return sentences


def chunk_for_streaming(text: str, first_chunk_max_chars: int = 60) -> list[str]:
    sentences = split_sentences(text)
    if not sentences:
        return []

    chunks: list[str] = []
    first = sentences[0]
    if len(first) > first_chunk_max_chars and "," in first:
        split_at = first.rfind(",", 0, first_chunk_max_chars)
        if split_at == -1:
            split_at = first.find(",")
        head = first[: split_at + 1].strip()
        tail = first[split_at + 1 :].strip()
        chunks.append(head)
        if tail:
            chunks.append(tail)
    else:
        chunks.append(first)

    chunks.extend(sentences[1:])
    return chunks
