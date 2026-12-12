"""Shared document import limits, errors and immutable extraction records."""

from __future__ import annotations
from dataclasses import dataclass, field

MAX_UPLOAD_BYTES = 25 * 1024 * 1024
MAX_URL_HTML_BYTES = 5 * 1024 * 1024
URL_FETCH_TIMEOUT_SECONDS = 15
MAX_URL_REDIRECTS = 5
SUPPORTED_EXTENSIONS = {".txt", ".md", ".html", ".htm", ".pdf", ".docx"}


class ImportError(ValueError):
    """Raised when an uploaded document cannot be safely imported."""


@dataclass(frozen=True, slots=True)
class VacancyMetadata:
    title: str = ""
    company: str = ""
    salary: str = ""
    date_posted: str = ""
    locations: tuple[str, ...] = ()

    def as_dict(self) -> dict[str, str | list[str]]:
        return {
            "title": self.title,
            "company": self.company,
            "salary": self.salary,
            "date_posted": self.date_posted,
            "locations": list(self.locations),
        }


@dataclass(frozen=True, slots=True)
class VacancyExtraction:
    raw_text: str
    candidate_text: str
    source_type: str
    method: str
    metadata: VacancyMetadata = field(default_factory=VacancyMetadata)
