"""Ties script detection, style enforcement, chunking and TTS normalization together
into the two entry points ConversationEngine actually calls:

- process_stt_output: what to do with a just-transcribed user utterance.
- process_llm_reply: what to do with a (possibly streaming-complete) LLM reply before
  it reaches TTS.

Display text (what the user sees in the transcript) and TTS text (what is actually fed
to the speech synthesizer) are kept separate throughout, per TECHNICAL_ARCHITECTURE.md.
"""

from dataclasses import dataclass

from server.text.chunker import chunk_for_streaming
from server.text.normalize import normalize_for_tts
from server.text.script import classify_language
from server.text.style import enforce_spoken_style


@dataclass(frozen=True)
class SttResult:
    display_text: str
    detected_language: str


@dataclass(frozen=True)
class TTSChunk:
    display_text: str
    tts_text: str
    is_first: bool


def process_stt_output(raw_text: str) -> SttResult:
    display_text = raw_text.strip()
    return SttResult(display_text=display_text, detected_language=classify_language(display_text))


def process_llm_reply(
    raw_reply: str, target_lang: str, first_chunk_max_chars: int = 60
) -> list[TTSChunk]:
    spoken = enforce_spoken_style(raw_reply)
    display_chunks = chunk_for_streaming(spoken, first_chunk_max_chars=first_chunk_max_chars)

    return [
        TTSChunk(
            display_text=display_chunk,
            tts_text=normalize_for_tts(display_chunk, target_lang),
            is_first=(i == 0),
        )
        for i, display_chunk in enumerate(display_chunks)
    ]
