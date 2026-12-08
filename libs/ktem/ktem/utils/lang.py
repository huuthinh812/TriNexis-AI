from unicodedata import normalize

AUTO_LANGUAGE = "auto"

SUPPORTED_LANGUAGE_MAP = {
    AUTO_LANGUAGE: "the language of the latest user question",
    "en": "English",
    "ja": "Japanese",
    "vi": "Vietnamese",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "zh": "Chinese",
    "ru": "Russian",
    "ar": "Arabic",
    "pt": "Portuguese",
    "hi": "Hindi",
    "bn": "Bengali",
    "pa": "Punjabi",
    "ko": "Korean",
    "it": "Italian",
    "nl": "Dutch",
    "tr": "Turkish",
    "pl": "Polish",
    "uk": "Ukrainian",
    "ro": "Romanian",
    "el": "Greek",
    "hu": "Hungarian",
    "sv": "Swedish",
    "cs": "Czech",
    "fi": "Finnish",
    "da": "Danish",
    "no": "Norwegian",
    "he": "Hebrew",
    "th": "Thai",
    "id": "Indonesian",
    "ms": "Malay",
}

ANSWER_LANGUAGE_CHOICES = [
    ("Match the question" if code == AUTO_LANGUAGE else name, code)
    for code, name in SUPPORTED_LANGUAGE_MAP.items()
]


def resolve_question_language(mode: str, question: str) -> str:
    """Resolve automatic mode from the question alone."""
    if mode != AUTO_LANGUAGE:
        return mode

    text = normalize("NFC", " ".join(question.split()))
    if not any(character.isalpha() for character in text):
        return AUTO_LANGUAGE

    from fast_langdetect import FastLangdetectError, detect

    try:
        candidates = detect(text, model="lite", k=1, threshold=0.7)
    except (
        FastLangdetectError, OSError, ValueError, RuntimeError, MemoryError
    ):
        return AUTO_LANGUAGE
    if candidates:
        code = candidates[0]["lang"]
        if code in SUPPORTED_LANGUAGE_MAP:
            return code
    return AUTO_LANGUAGE
