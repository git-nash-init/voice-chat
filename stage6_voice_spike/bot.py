"""Stage 6: live voice spike. Pipecat + SmallWebRTC on Pipecat's built-in browser test
UI (the "bare HTML page" DEVELOPMENT_ROADMAP.md asks for -- Pipecat Prebuilt is exactly
that, maintained by the framework rather than hand-rolled WebRTC signaling code, which
is itself a lower-risk way to prove the transport than writing our own JS). Goal: prove
SmallWebRTC + Silero VAD + real barge-in actually work on Windows (D-003's open risk),
using our own chosen engines (Qwen3.5-2B via llama-server, Supertonic 3) end-to-end.

Run (llama-server must already be running on 127.0.0.1:8793 -- see STAGE6_NOTES.md):
    C:\\ai-voice\\venvs\\pipecat\\Scripts\\python.exe bot.py --transport smallwebrtc --port 7860
Then open http://localhost:7860 in a browser and allow microphone access.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from loguru import logger
from pipecat.audio.vad.silero import SileroVADAnalyzer
from pipecat.frames.frames import LLMRunFrame
from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.task import PipelineParams
from pipecat.processors.aggregators.llm_context import LLMContext
from pipecat.processors.aggregators.llm_response_universal import (
    LLMContextAggregatorPair,
    LLMUserAggregatorParams,
)
from pipecat.runner.types import RunnerArguments
from pipecat.runner.utils import create_transport
from pipecat.services.openai.base_llm import BaseOpenAILLMService
from pipecat.services.openai.llm import OpenAILLMService
from pipecat.services.whisper.stt import Model as WhisperModelEnum
from pipecat.services.whisper.stt import WhisperSTTService
from pipecat.transports.base_transport import TransportParams

from supertonic_tts_service import SupertonicTTSService

LLAMA_SERVER_BASE_URL = "http://127.0.0.1:8793/v1"

SYSTEM_PROMPT = (
    "You are Saanvi, a warm, caring companion. Reply in short, natural spoken "
    "sentences only. Never use markdown, lists, or emoji. Keep replies under two "
    "sentences -- this is a live spoken conversation."
)

transport_params = {
    "webrtc": lambda: TransportParams(
        audio_in_enabled=True,
        audio_out_enabled=True,
    ),
}


async def run_bot(transport, runner_args: RunnerArguments) -> None:
    logger.info("Stage 6 voice spike starting")

    stt = WhisperSTTService(model=WhisperModelEnum.SMALL, device="cpu")

    tts = SupertonicTTSService(voice_style="F2")

    llm = OpenAILLMService(
        model="qwen3.5-2b",
        api_key="not-needed-for-local-llama-server",
        base_url=LLAMA_SERVER_BASE_URL,
        params=BaseOpenAILLMService.InputParams(
            max_tokens=80,
            # Must be nested under extra_body, not passed as a top-level key --
            # InputParams.extra is merged straight into the openai SDK's
            # AsyncCompletions.create(**params) call, which rejects any key it
            # doesn't recognize (confirmed by the crash this fixes: "got an
            # unexpected keyword argument 'chat_template_kwargs'").
            extra={"extra_body": {"chat_template_kwargs": {"enable_thinking": False}}},
        ),
    )

    context = LLMContext([{"role": "system", "content": SYSTEM_PROMPT}])
    user_aggregator, assistant_aggregator = LLMContextAggregatorPair(
        context,
        user_params=LLMUserAggregatorParams(vad_analyzer=SileroVADAnalyzer()),
    )

    pipeline = Pipeline(
        [
            transport.input(),
            stt,
            user_aggregator,
            llm,
            tts,
            transport.output(),
            assistant_aggregator,
        ]
    )

    from pipecat.pipeline.task import PipelineTask
    from pipecat.pipeline.runner import PipelineRunner

    task = PipelineTask(pipeline, params=PipelineParams(enable_metrics=True))
    runner = PipelineRunner()

    @transport.event_handler("on_client_connected")
    async def on_client_connected(transport, client):
        logger.info("Client connected -- queuing greeting")
        # Qwen3.5's chat template raises a Jinja exception ("No user query found
        # in messages") if asked to generate with only a system message in
        # context -- it requires at least one user-role turn to exist first.
        # Without this, every call crashed on connect, before any audio played.
        context.add_message(
            {"role": "user", "content": "(the call just connected, say hello)"}
        )
        await task.queue_frames([LLMRunFrame()])

    @transport.event_handler("on_client_disconnected")
    async def on_client_disconnected(transport, client):
        logger.info("Client disconnected")
        await task.cancel()

    await runner.run(task)


async def bot(runner_args: RunnerArguments) -> None:
    transport = await create_transport(runner_args, transport_params)
    await run_bot(transport, runner_args)


if __name__ == "__main__":
    from pipecat.runner.run import main

    main()
