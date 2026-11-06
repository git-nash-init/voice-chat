"""Stage 6: minimal custom Pipecat TTSService wrapping our local Supertonic 3 engine
(the Stage 2 bake-off leader). Deliberately bare -- this spike exists to prove the
Pipecat + SmallWebRTC transport and barge-in mechanics on Windows (DEVELOPMENT_ROADMAP.md
Stage 6), not to re-measure speed (already done in Stages 2 and 5) or to be the
production TTS adapter (that's Stage 9's job, per TECHNICAL_ARCHITECTURE.md's framework
boundary -- this class is disposable spike code, not the real adapter).
"""

import asyncio
from pathlib import Path
from typing import AsyncGenerator

import numpy as np
from pipecat.frames.frames import Frame, TTSAudioRawFrame
from pipecat.services.tts_service import TTSService
from supertonic import TTS

SUPERTONIC_MODEL_DIR = Path("C:/ai-voice/models/supertonic")
SUPERTONIC_SAMPLE_RATE = 44100  # per benchmarks/tts_supertonic_bench.py


class SupertonicTTSService(TTSService):
    def __init__(self, *, voice_style: str = "F2", **kwargs):
        super().__init__(sample_rate=SUPERTONIC_SAMPLE_RATE, **kwargs)
        self._voice_style_name = voice_style
        self._tts: TTS | None = None
        self._style = None

    async def start(self, frame):
        await super().start(frame)
        # Load (not re-download -- model_dir points at Stage 2's already-cached files)
        # off the event loop; this is a one-time blocking call at pipeline start.
        self._tts = await asyncio.to_thread(
            TTS, model="supertonic-3", model_dir=str(SUPERTONIC_MODEL_DIR), auto_download=True
        )
        self._style = self._tts.get_voice_style(self._voice_style_name)

    async def run_tts(self, text: str, context_id: str) -> AsyncGenerator[Frame | None, None]:
        wav, _dur = await asyncio.to_thread(
            self._tts.synthesize, text, voice_style=self._style, lang="hi"
        )
        pcm16 = np.clip(wav, -1.0, 1.0)
        pcm16 = (pcm16 * 32767.0).astype(np.int16)
        audio_bytes = pcm16.tobytes()

        # Yield in ~100ms chunks so playback can start before the whole utterance is
        # converted, and so an interruption mid-utterance has somewhere to cut in.
        chunk_samples = SUPERTONIC_SAMPLE_RATE // 10
        chunk_bytes = chunk_samples * 2  # int16 = 2 bytes/sample
        for i in range(0, len(audio_bytes), chunk_bytes):
            chunk = audio_bytes[i : i + chunk_bytes]
            if not chunk:
                break
            yield TTSAudioRawFrame(chunk, SUPERTONIC_SAMPLE_RATE, 1, context_id=context_id)
