"""Stage 4: TTS-text normalization (currency, percent, whitespace). Written before
server/text/normalize.py exists. Scope is deliberately narrow -- see module docstring
in server/text/normalize.py for what this does NOT attempt (e.g. full numeral-to-words
conversion, which needs a proper Hindi number-to-words library we have not vetted)."""
from server.text.normalize import normalize_for_tts


class TestCurrency:
    def test_rupee_symbol_hindi(self):
        assert normalize_for_tts("₹500 है", "hi") == "500 रुपये है"

    def test_rupee_symbol_english(self):
        assert normalize_for_tts("It costs ₹500", "en") == "It costs 500 rupees"

    def test_rupee_symbol_no_space_before_number(self):
        assert normalize_for_tts("कीमत ₹1200", "hi") == "कीमत 1200 रुपये"

    def test_rupee_decimal_amount(self):
        assert normalize_for_tts("₹49.99 only", "en") == "49.99 rupees only"

    def test_multiple_rupee_amounts(self):
        assert normalize_for_tts("₹100 ya ₹200", "hi") == "100 रुपये ya 200 रुपये"


class TestPercent:
    def test_percent_hindi(self):
        assert normalize_for_tts("50% छूट", "hi") == "50 प्रतिशत छूट"

    def test_percent_english(self):
        assert normalize_for_tts("50% off", "en") == "50 percent off"


class TestWhitespace:
    def test_collapses_multiple_spaces(self):
        assert normalize_for_tts("hello    world", "en") == "hello world"

    def test_strips_leading_trailing_whitespace(self):
        assert normalize_for_tts("  hello world  ", "en") == "hello world"

    def test_collapses_internal_newlines_to_space(self):
        assert normalize_for_tts("line one\nline two", "en") == "line one line two"


class TestPassthrough:
    def test_plain_text_unchanged_besides_whitespace(self):
        assert normalize_for_tts("यह एक सामान्य वाक्य है", "hi") == "यह एक सामान्य वाक्य है"

    def test_unknown_lang_defaults_to_english_forms(self):
        assert normalize_for_tts("₹10", "unknown") == "10 rupees"
