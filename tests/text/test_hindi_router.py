"""Stage 4: hindi_router.py ties script detection + normalization + chunking + style
together into the two entry points ConversationEngine actually calls. Written before
server/text/hindi_router.py exists."""
from server.text.hindi_router import TTSChunk, process_llm_reply, process_stt_output


class TestProcessSttOutput:
    def test_detects_hindi(self):
        result = process_stt_output("नमस्ते, आप कैसे हैं?")
        assert result.detected_language == "hi"
        assert result.display_text == "नमस्ते, आप कैसे हैं?"

    def test_detects_hinglish(self):
        result = process_stt_output("kya haal hai bhai")
        assert result.detected_language == "hinglish"

    def test_detects_english(self):
        result = process_stt_output("How are you today?")
        assert result.detected_language == "en"

    def test_strips_surrounding_whitespace_but_keeps_display_text_otherwise_intact(self):
        result = process_stt_output("  नमस्ते  ")
        assert result.display_text == "नमस्ते"


class TestProcessLlmReply:
    def test_returns_list_of_tts_chunks(self):
        chunks = process_llm_reply("मैं ठीक हूँ। आप कैसे हैं?", target_lang="hi")
        assert all(isinstance(c, TTSChunk) for c in chunks)
        assert len(chunks) == 2

    def test_first_chunk_flagged_is_first(self):
        chunks = process_llm_reply("पहला वाक्य। दूसरा वाक्य।", target_lang="hi")
        assert chunks[0].is_first is True
        assert chunks[1].is_first is False

    def test_strips_markdown_before_chunking(self):
        chunks = process_llm_reply("**Great!** That sounds good.", target_lang="en")
        assert all("*" not in c.tts_text for c in chunks)

    def test_normalizes_currency_in_tts_text_but_not_display_text(self):
        chunks = process_llm_reply("यह ₹500 का है।", target_lang="hi")
        assert chunks[0].tts_text == "यह 500 रुपये का है।"
        assert chunks[0].display_text == "यह ₹500 का है।"

    def test_long_first_sentence_gets_short_first_chunk(self):
        text = (
            "यह एक बहुत लंबा पहला वाक्य है, जिसमें कई शब्द हैं, "
            "ताकि हम देख सकें कि चंकिंग सही तरीके से काम करती है।"
        )
        chunks = process_llm_reply(text, target_lang="hi", first_chunk_max_chars=40)
        assert len(chunks[0].tts_text) <= 45

    def test_empty_reply_returns_empty_list(self):
        assert process_llm_reply("", target_lang="hi") == []
