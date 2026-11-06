"""Stage 4: sentence chunking on Devanagari danda (।) and Latin sentence boundaries,
with a short first clause so TTS can start before the full reply is generated.
Written before server/text/chunker.py exists."""
from server.text.chunker import chunk_for_streaming, split_sentences


class TestSplitSentences:
    def test_splits_on_devanagari_danda(self):
        assert split_sentences("नमस्ते। आप कैसे हैं।") == ["नमस्ते।", "आप कैसे हैं।"]

    def test_splits_on_latin_terminators(self):
        assert split_sentences("Hello there. How are you? Great!") == [
            "Hello there.",
            "How are you?",
            "Great!",
        ]

    def test_does_not_split_on_decimal_point(self):
        assert split_sentences("The price is 3.14 rupees.") == ["The price is 3.14 rupees."]

    def test_does_not_split_on_abbreviation_like_dot(self):
        # A lone trailing period after a number should not create a spurious empty sentence.
        result = split_sentences("It is 100.")
        assert result == ["It is 100."]

    def test_single_sentence_no_terminator_returned_whole(self):
        assert split_sentences("no terminator here") == ["no terminator here"]

    def test_empty_string_returns_empty_list(self):
        assert split_sentences("") == []

    def test_mixed_hindi_english_sentence_boundaries(self):
        assert split_sentences("मैं ठीक हूँ। How about you?") == ["मैं ठीक हूँ।", "How about you?"]


class TestChunkForStreaming:
    def test_short_reply_is_single_chunk(self):
        assert chunk_for_streaming("ठीक है।") == ["ठीक है।"]

    def test_long_first_sentence_splits_at_comma_for_fast_first_audio(self):
        text = (
            "यह एक बहुत लंबा पहला वाक्य है, जिसमें कई शब्द हैं, "
            "ताकि हम देख सकें कि चंकिंग सही तरीके से काम करती है।"
        )
        chunks = chunk_for_streaming(text, first_chunk_max_chars=40)
        assert len(chunks) > 1
        # The first chunk must be short enough to start TTS quickly.
        assert len(chunks[0]) <= 45

    def test_chunks_reassemble_to_original_text_modulo_whitespace(self):
        text = "पहला वाक्य। दूसरा वाक्य। तीसरा वाक्य।"
        chunks = chunk_for_streaming(text)
        assert " ".join(chunks).replace("  ", " ") == text

    def test_multi_sentence_reply_each_sentence_its_own_chunk(self):
        text = "First sentence here. Second sentence here. Third one."
        chunks = chunk_for_streaming(text, first_chunk_max_chars=1000)
        assert chunks == ["First sentence here.", "Second sentence here.", "Third one."]

    def test_empty_input_returns_empty_list(self):
        assert chunk_for_streaming("") == []
