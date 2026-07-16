import re
import spacy

nlp = spacy.load("en_core_web_sm")


def clean_text(text: str) -> str:
    """Remove special characters, extra whitespace."""
    text = re.sub(r'\s+', ' ', text)
    text = re.sub(r'[^\w\s@.+#/-]', '', text)
    return text.strip()


def tokenize_and_lemmatize(text: str) -> list[str]:
    """Lowercase, lemmatize, remove stopwords."""
    doc = nlp(text.lower())
    tokens = [
        token.lemma_
        for token in doc
        if not token.is_stop and token.is_alpha and len(token.text) > 2
    ]
    return tokens


def preprocess(text: str) -> tuple[str, list[str]]:
    """Returns (cleaned_text, tokens)."""
    cleaned = clean_text(text)
    tokens = tokenize_and_lemmatize(cleaned)
    return cleaned, tokens
