"""Stage 4: script detection / language classification. Written before server/text/script.py exists."""
import pytest

from server.text.script import classify_language, script_breakdown


class TestScriptBreakdown:
    def test_pure_devanagari(self):
        counts = script_breakdown("नमस्ते आप कैसे हैं")
        assert counts["devanagari"] > 0
        assert counts["latin"] == 0

    def test_pure_latin(self):
        counts = script_breakdown("hello how are you")
        assert counts["latin"] > 0
        assert counts["devanagari"] == 0

    def test_mixed_devanagari_and_latin(self):
        counts = script_breakdown("मैं ठीक हूँ, thank you")
        assert counts["devanagari"] > 0
        assert counts["latin"] > 0

    def test_digits_counted_separately_from_letters(self):
        counts = script_breakdown("मेरे पास 500 रुपये हैं")
        assert counts["digit"] >= 3
        assert counts["devanagari"] > 0

    def test_devanagari_digits_counted_as_digit(self):
        counts = script_breakdown("२०२६")
        assert counts["digit"] == 4
        assert counts["devanagari"] == 0

    def test_punctuation_and_whitespace_ignored(self):
        counts = script_breakdown("   ... ,, ।।  ")
        assert counts["devanagari"] == 0
        assert counts["latin"] == 0
        assert counts["digit"] == 0

    def test_urdu_script_counted(self):
        counts = script_breakdown("ہیلو")
        assert counts["arabic"] > 0


class TestClassifyLanguage:
    def test_pure_devanagari_is_hindi(self):
        assert classify_language("नमस्ते, आप कैसे हैं?") == "hi"

    def test_pure_english_is_en(self):
        assert classify_language("Hello, how are you today?") == "en"

    def test_mixed_script_is_hinglish(self):
        assert classify_language("मैं ठीक हूँ, thank you so much") == "hinglish"

    def test_romanized_hindi_only_is_hinglish(self):
        # No Devanagari at all, but recognizably romanized Hindi, not English.
        assert classify_language("kya haal hai bhai, sab theek?") == "hinglish"

    def test_urdu_script_is_ur(self):
        assert classify_language("ہیلو، آپ کیسے ہیں؟") == "ur"

    def test_digits_and_punctuation_only_is_unknown(self):
        assert classify_language("123, 456!") == "unknown"

    def test_empty_string_is_unknown(self):
        assert classify_language("") == "unknown"

    def test_single_common_english_word_is_not_misflagged_as_hinglish(self):
        # "is" must not spuriously match a Hindi roman-word list.
        assert classify_language("This is a normal English sentence.") == "en"
