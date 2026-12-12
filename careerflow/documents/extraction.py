"""Local text/PDF/DOCX extraction with bounded uploads."""

from __future__ import annotations
from pathlib import Path
from io import BytesIO
from docx import Document
from pypdf import PdfReader
from .models import ImportError, VacancyExtraction, MAX_UPLOAD_BYTES, SUPPORTED_EXTENSIONS
from .text import normalize_text
from .html import _VisibleTextParser, extract_vacancy_html


def extract_text(filename: str, content: bytes) -> tuple[str, str]:
    if len(content) > MAX_UPLOAD_BYTES:
        raise ImportError("File is larger than the 25 MB MVP limit")
    extension = Path(filename).suffix.lower()
    if extension not in SUPPORTED_EXTENSIONS:
        supported = ", ".join(sorted(SUPPORTED_EXTENSIONS))
        raise ImportError(f"Unsupported file type. Supported: {supported}")
    try:
        if extension in {".txt", ".md"}:
            text = content.decode("utf-8-sig")
        elif extension in {".html", ".htm"}:
            parser = _VisibleTextParser()
            parser.feed(content.decode("utf-8-sig", errors="replace"))
            text = parser.text()
        elif extension == ".pdf":
            reader = PdfReader(BytesIO(content))
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
        else:
            document = Document(BytesIO(content))
            parts = [paragraph.text for paragraph in document.paragraphs]
            for table in document.tables:
                for row in table.rows:
                    parts.append(" | ".join(cell.text for cell in row.cells))
            text = "\n".join(parts)
    except Exception as exc:
        raise ImportError(f"Could not extract text from {extension} document") from exc
    normalized = normalize_text(text)
    if not normalized:
        raise ImportError("No readable text was found in the document")
    return normalized, extension.lstrip(".")


def extract_vacancy_text(filename: str, content: bytes) -> VacancyExtraction:
    extension = Path(filename).suffix.lower()
    if len(content) > MAX_UPLOAD_BYTES:
        raise ImportError("File is larger than the 25 MB MVP limit")
    if extension in {".html", ".htm"}:
        return extract_vacancy_html(content)
    text, source_type = extract_text(filename, content)
    return VacancyExtraction(text, text, source_type, f"{source_type}-text")
