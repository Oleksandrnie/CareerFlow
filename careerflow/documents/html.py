"""Visible text and structured vacancy extraction from static HTML."""

from __future__ import annotations
import json
import re
from html.parser import HTMLParser
from .models import ImportError, VacancyMetadata, VacancyExtraction
from .text import normalize_text


class _VisibleTextParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.parts: list[str] = []
        self.hidden_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag.lower() in {"script", "style", "noscript", "svg"}:
            self.hidden_depth += 1
        elif tag.lower() in {"p", "div", "br", "li", "h1", "h2", "h3", "tr"}:
            self.parts.append("\n")

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() in {"script", "style", "noscript", "svg"}:
            self.hidden_depth = max(0, self.hidden_depth - 1)
        elif tag.lower() in {"p", "div", "li", "h1", "h2", "h3", "tr"}:
            self.parts.append("\n")

    def handle_data(self, data: str) -> None:
        if self.hidden_depth == 0:
            self.parts.append(data)

    def text(self) -> str:
        return normalize_text(" ".join(self.parts))


class _VacancyHTMLParser(HTMLParser):
    """Collect generic visible text and site-independent structured candidates."""

    _BLOCK_TAGS = {"p", "div", "br", "li", "h1", "h2", "h3", "h4", "tr", "section"}
    _VOID_TAGS = {
        "area",
        "base",
        "br",
        "col",
        "embed",
        "hr",
        "img",
        "input",
        "link",
        "meta",
        "param",
        "source",
        "track",
        "wbr",
    }
    _HIDDEN_TAGS = {"script", "style", "noscript", "svg"}
    _SUPPRESSED_TAGS = {"header", "footer", "nav", "aside", "form", "button"}
    _SUPPRESSED_HINT = re.compile(
        r"(?i)(cookie|consent|breadcrumb|recommend|related.jobs|social|advert|login|search|menu|toolbar)"
    )
    _CONTAINER_HINT = re.compile(
        r"(?i)(job.?description|vacancy.?description|description|job.?details|posting.?content|vacancy.?content)"
    )

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.visible: list[str] = []
        self.candidates: dict[str, list[str]] = {
            "microdata": [],
            "rdfa": [],
            "main": [],
            "article": [],
            "container": [],
        }
        self._stack: list[dict[str, object]] = []
        self._active = {key: 0 for key in self.candidates}
        self._hidden_depth = 0
        self._suppressed_depth = 0
        self._micro_job_depth = 0
        self._rdfa_job_depth = 0
        self._json_script: list[str] | None = None
        self._json_script_kind = ""
        self.json_ld_payloads: list[str] = []
        self.spa_payloads: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag = tag.lower()
        if tag in self._VOID_TAGS:
            if tag in self._BLOCK_TAGS:
                self._append_boundary()
            return
        attributes = {key.lower(): value or "" for key, value in attrs}
        combined_hint = " ".join(
            (attributes.get("id", ""), attributes.get("class", ""), attributes.get("role", ""))
        )
        hidden = tag in self._HIDDEN_TAGS
        suppressed = tag in self._SUPPRESSED_TAGS or bool(
            self._SUPPRESSED_HINT.search(combined_hint)
        )
        micro_job = "schema.org/jobposting" in attributes.get("itemtype", "").lower()
        rdfa_job = "jobposting" in attributes.get("typeof", "").lower()
        keys: list[str] = []
        if tag == "main":
            keys.append("main")
        if tag == "article":
            keys.append("article")
        if self._CONTAINER_HINT.search(combined_hint):
            keys.append("container")
        if attributes.get("itemprop", "").lower() in {"description", "jobdescription"} and (
            self._micro_job_depth or micro_job
        ):
            keys.append("microdata")
        if attributes.get("property", "").lower() in {"description", "schema:description"} and (
            self._rdfa_job_depth or rdfa_job
        ):
            keys.append("rdfa")
        frame = {
            "tag": tag,
            "hidden": hidden,
            "suppressed": suppressed,
            "micro_job": micro_job,
            "rdfa_job": rdfa_job,
            "keys": keys,
        }
        self._stack.append(frame)
        self._hidden_depth += int(hidden)
        self._suppressed_depth += int(suppressed)
        self._micro_job_depth += int(micro_job)
        self._rdfa_job_depth += int(rdfa_job)
        for key in keys:
            self._active[key] += 1
        if tag == "script":
            script_type = attributes.get("type", "").lower()
            script_id = attributes.get("id", "").lower()
            if script_type in {"application/ld+json", "application/json"} or script_id in {
                "__next_data__",
                "__nuxt_data__",
                "initial_state",
                "preloaded_state",
            }:
                self._json_script = []
                self._json_script_kind = (
                    "json-ld" if script_type == "application/ld+json" else "spa"
                )
        if tag in self._BLOCK_TAGS:
            self._append_boundary()

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag.lower() in self._BLOCK_TAGS:
            self._append_boundary()

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag in self._BLOCK_TAGS:
            self._append_boundary()
        if tag == "script" and self._json_script is not None:
            payload = "".join(self._json_script).strip()
            if payload:
                target = (
                    self.json_ld_payloads
                    if self._json_script_kind == "json-ld"
                    else self.spa_payloads
                )
                target.append(payload)
            self._json_script = None
            self._json_script_kind = ""
        if not self._stack:
            return
        frame = self._stack.pop()
        self._hidden_depth = max(0, self._hidden_depth - int(bool(frame["hidden"])))
        self._suppressed_depth = max(0, self._suppressed_depth - int(bool(frame["suppressed"])))
        self._micro_job_depth = max(0, self._micro_job_depth - int(bool(frame["micro_job"])))
        self._rdfa_job_depth = max(0, self._rdfa_job_depth - int(bool(frame["rdfa_job"])))
        for key in frame["keys"]:
            self._active[str(key)] = max(0, self._active[str(key)] - 1)

    def handle_data(self, data: str) -> None:
        if self._json_script is not None:
            self._json_script.append(data)
        if self._hidden_depth:
            return
        self.visible.append(data)
        if self._suppressed_depth:
            return
        for key, depth in self._active.items():
            if depth:
                self.candidates[key].append(data)

    def _append_boundary(self) -> None:
        if not self._hidden_depth:
            self.visible.append("\n")
        if not self._hidden_depth and not self._suppressed_depth:
            for key, depth in self._active.items():
                if depth:
                    self.candidates[key].append("\n")


def _html_fragment_text(value: str) -> str:
    parser = _VisibleTextParser()
    parser.feed(re.sub(r"\\([\"'])", r"\1", value))
    return parser.text()


def _job_postings(value: object) -> list[dict]:
    results: list[dict] = []
    if isinstance(value, list):
        for item in value:
            results.extend(_job_postings(item))
    elif isinstance(value, dict):
        raw_type = value.get("@type")
        types = raw_type if isinstance(raw_type, list) else [raw_type]
        if any(str(item).lower() == "jobposting" for item in types):
            results.append(value)
        for item in value.values():
            results.extend(_job_postings(item))
    return results


def _format_salary(value: object) -> str:
    if not isinstance(value, dict):
        return normalize_text(str(value)) if value is not None and value != "" else ""
    currency = normalize_text(str(value.get("currency") or ""))
    amount = value.get("value")
    if isinstance(amount, dict):
        minimum = amount.get("minValue")
        maximum = amount.get("maxValue")
        exact = amount.get("value")
        unit = normalize_text(str(amount.get("unitText") or ""))
        if minimum not in {None, ""} and maximum not in {None, ""}:
            result = f"{minimum}–{maximum}"
        elif exact not in {None, ""}:
            result = str(exact)
        else:
            result = str(minimum or maximum or "")
        return " ".join(part for part in (result, currency, unit) if part).strip()
    return " ".join(part for part in (str(amount or ""), currency) if part).strip()


def _job_location_names(value: object) -> tuple[str, ...]:
    items = value if isinstance(value, list) else [value]
    locations: list[str] = []
    for item in items:
        if isinstance(item, str):
            location = normalize_text(item)
        elif isinstance(item, dict):
            address = item.get("address")
            if isinstance(address, str):
                location = normalize_text(address)
            elif isinstance(address, dict):
                location = ", ".join(
                    normalize_text(str(address.get(key) or ""))
                    for key in ("addressLocality", "addressRegion", "addressCountry")
                    if address.get(key)
                )
            else:
                location = normalize_text(str(item.get("name") or ""))
        else:
            location = ""
        if location and location not in locations:
            locations.append(location)
    return tuple(locations)


def _job_posting_metadata(value: dict) -> VacancyMetadata:
    organization = value.get("hiringOrganization")
    if isinstance(organization, dict):
        company = normalize_text(str(organization.get("name") or ""))
    else:
        company = normalize_text(str(organization or ""))
    return VacancyMetadata(
        title=normalize_text(str(value.get("title") or "")),
        company=company,
        salary=_format_salary(value.get("baseSalary")),
        date_posted=normalize_text(str(value.get("datePosted") or "")),
        locations=_job_location_names(value.get("jobLocation")),
    )


def _spa_descriptions(value: object) -> list[str]:
    results: list[str] = []
    if isinstance(value, list):
        for item in value:
            results.extend(_spa_descriptions(item))
    elif isinstance(value, dict):
        for key, item in value.items():
            normalized_key = re.sub(r"[^a-z]", "", str(key).lower())
            if normalized_key in {"jobdescription", "vacancydescription"} and isinstance(item, str):
                results.append(_html_fragment_text(item))
            else:
                results.extend(_spa_descriptions(item))
    return results


def extract_vacancy_html(content: bytes) -> VacancyExtraction:
    parser = _VacancyHTMLParser()
    try:
        parser.feed(content.decode("utf-8-sig", errors="replace"))
    except Exception as exc:
        raise ImportError("Could not extract text from HTML document") from exc
    raw_text = normalize_text(" ".join(parser.visible))
    structured: list[tuple[str, str, VacancyMetadata]] = []
    for payload in parser.json_ld_payloads:
        try:
            for posting in _job_postings(json.loads(payload)):
                description = posting.get("description")
                if isinstance(description, str):
                    structured.append(
                        (
                            "json-ld",
                            _html_fragment_text(description),
                            _job_posting_metadata(posting),
                        )
                    )
        except (json.JSONDecodeError, TypeError, ValueError):
            continue
    if structured:
        method, value, metadata = max(structured, key=lambda item: len(normalize_text(item[1])))
        candidate = normalize_text(value)
        if candidate:
            return VacancyExtraction(raw_text or candidate, candidate, "html", method, metadata)
    for method in ("microdata", "rdfa"):
        candidate = normalize_text(" ".join(parser.candidates[method]))
        if candidate:
            return VacancyExtraction(raw_text or candidate, candidate, "html", method)
    spa_values: list[str] = []
    for payload in parser.spa_payloads:
        try:
            spa_values.extend(_spa_descriptions(json.loads(payload)))
        except (json.JSONDecodeError, TypeError, ValueError):
            continue
    if spa_values:
        candidate = max((normalize_text(item) for item in spa_values), key=len, default="")
        if candidate:
            return VacancyExtraction(raw_text or candidate, candidate, "html", "spa-state")
    for method in ("main", "article"):
        candidate = normalize_text(" ".join(parser.candidates[method]))
        if candidate:
            return VacancyExtraction(raw_text or candidate, candidate, "html", method)
    container_candidate = normalize_text(" ".join(parser.candidates["container"]))
    candidate = container_candidate or raw_text
    if not candidate:
        raise ImportError("No readable text was found in the document")
    method = "probable-container" if container_candidate else "visible-text"
    return VacancyExtraction(raw_text or candidate, candidate, "html", method)
