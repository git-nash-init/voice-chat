"""Stage 4: enforce short, spoken-style LLM output (no markdown, no emoji).
Written before server/text/style.py exists."""
from server.text.style import enforce_spoken_style


class TestMarkdownStripping:
    def test_strips_bold(self):
        assert enforce_spoken_style("This is **bold** text") == "This is bold text"

    def test_strips_italic_asterisk(self):
        assert enforce_spoken_style("This is *italic* text") == "This is italic text"

    def test_strips_underscore_emphasis(self):
        assert enforce_spoken_style("This is _emphasis_ text") == "This is emphasis text"

    def test_strips_inline_code(self):
        assert enforce_spoken_style("Run `pytest` now") == "Run pytest now"

    def test_strips_headers(self):
        assert enforce_spoken_style("# Heading\nSome text") == "Heading Some text"

    def test_strips_bullet_markers(self):
        assert enforce_spoken_style("- first\n- second") == "first second"

    def test_strips_numbered_list_markers(self):
        assert enforce_spoken_style("1. first\n2. second") == "first second"

    def test_converts_markdown_links_to_plain_text(self):
        assert enforce_spoken_style("See [this link](https://example.com) here") == (
            "See this link here"
        )


class TestEmojiStripping:
    def test_strips_emoji(self):
        assert enforce_spoken_style("Great idea! \U0001F600") == "Great idea!"

    def test_strips_multiple_emoji(self):
        assert enforce_spoken_style("\U0001F600 hello \U0001F44D") == "hello"


class TestParagraphFlattening:
    def test_joins_paragraphs_with_space(self):
        assert enforce_spoken_style("Para one.\n\nPara two.") == "Para one. Para two."

    def test_collapses_multiple_blank_lines(self):
        assert enforce_spoken_style("A\n\n\n\nB") == "A B"


class TestPassthrough:
    def test_plain_spoken_text_unchanged(self):
        assert enforce_spoken_style("यह एक सामान्य जवाब है।") == "यह एक सामान्य जवाब है।"

    def test_strips_leading_trailing_whitespace(self):
        assert enforce_spoken_style("  hello  ") == "hello"

    def test_empty_string_stays_empty(self):
        assert enforce_spoken_style("") == ""
