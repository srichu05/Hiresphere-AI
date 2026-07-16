import io
import pdfplumber


def extract_text(file_bytes: bytes, content_type: str) -> str:
    """Extract raw text from PDF or TXT resume."""
    if "pdf" in content_type:
        text_parts = []
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                t = page.extract_text()
                if t:
                    text_parts.append(t)
        return " ".join(text_parts)
    else:
        # .txt or plain text
        return file_bytes.decode("utf-8", errors="ignore")
