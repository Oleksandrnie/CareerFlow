"""Explicit read-only Codex execution and persisted run provenance."""

from __future__ import annotations
from dataclasses import dataclass
import json
import re
from careerflow.config import Settings
from careerflow.db import Database
from careerflow.integrations.codex import (
    CodexError,
    build_prompt,
    load_model_catalog,
    run_codex,
    validate_model_effort,
)
from careerflow.features.ai.service import (
    TAILORED_RESUME_ACTION,
    build_tailored_resume_context,
    tailored_resume_instructions,
)
from careerflow.db import insert_and_get_id
from careerflow.features.reports.service import build_report_with_sources
from careerflow.features.vacancies.service import get_vacancy


AI_MATCH_ACTION = "Match resume to vacancy"
TAILORED_RESUME_MODEL = "gpt-5.6-sol"
TAILORED_RESUME_EFFORT = "medium"


class AiRunFailed(RuntimeError):
    """The failed run was saved; the route should report integration failure."""


@dataclass(frozen=True, slots=True)
class AiCommand:
    prompt: str
    action: str = ""
    model: str = ""
    reasoning_effort: str = ""
    response_language: str = "auto"


def parse_ai_match_response(response: str) -> int | None:
    """Read a valid JSON score, tolerating harmless CLI prose/fences around it."""
    # Codex/terminal wrappers may add a BOM, ANSI color codes, or harmless
    # control characters before the JSON payload.
    text = re.sub(r"\x1b\[[0-?]*[ -/]*[@-~]", "", response).lstrip("\ufeff").strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text, flags=re.I | re.S).strip()
    try:
        payload = json.loads(text)
    except json.JSONDecodeError:
        payload = None
        decoder = json.JSONDecoder()
        for match in re.finditer(r"\{", text):
            try:
                candidate, _ = decoder.raw_decode(text[match.start() :])
            except json.JSONDecodeError:
                continue
            if isinstance(candidate, dict) and "match_percent" in candidate:
                payload = candidate
                break
        if payload is None:
            return None
    if not isinstance(payload, dict) or isinstance(payload.get("match_percent"), bool):
        return None
    value = payload.get("match_percent")
    if isinstance(value, float) and not value.is_integer():
        return None
    if not isinstance(value, (int, float)) or not 0 <= value <= 100:
        return None
    return int(value)


def execute_ai(database: Database, settings: Settings, vacancy_id: int, payload: AiCommand) -> dict:
    if get_vacancy(database, vacancy_id) is None:
        raise LookupError("Vacancy not found")
    context_sources: dict = {}
    source_resume_id: int | None = None
    try:
        if payload.action == TAILORED_RESUME_ACTION:
            context, context_sources = build_tailored_resume_context(database, vacancy_id)
            source_resume_id = context_sources["resume_version_id"]
        else:
            context, context_sources = build_report_with_sources(database, vacancy_id)
            source_resume_id = context_sources["resume_version_id"]
    except (LookupError, ValueError) as exc:
        raise ValueError(str(exc)) from exc
    try:
        prompt = build_prompt(
            payload.prompt,
            context,
            payload.action,
            payload.response_language,
        )
    except ValueError as exc:
        raise ValueError(str(exc)) from exc
    if payload.action == AI_MATCH_ACTION:
        prompt += (
            "\n\nReturn JSON only with this exact shape: "
            '{"match_percent": 0, "summary": "short explanation", '
            '"strengths": ["..."], "gaps": ["..."]}. '
            "match_percent must be an integer from 0 to 100. "
            "Compare only the vacancy requirements with the selected resume evidence; "
            "ignore page navigation, company marketing, salary and generic wording."
        )
    elif payload.action == TAILORED_RESUME_ACTION:
        prompt += f"\n\n{tailored_resume_instructions()}"
    try:
        requested_model = (
            TAILORED_RESUME_MODEL if payload.action == TAILORED_RESUME_ACTION else payload.model
        )
        requested_effort = (
            TAILORED_RESUME_EFFORT
            if payload.action == TAILORED_RESUME_ACTION
            else payload.reasoning_effort
        )
        selected_model, selected_effort = validate_model_effort(
            load_model_catalog(settings),
            requested_model,
            requested_effort,
        )
    except ValueError as exc:
        raise ValueError(str(exc)) from exc
    response = ""
    error = ""
    status = "completed"
    ai_match_percent: int | None = None
    try:
        result = run_codex(
            settings,
            prompt,
            model=selected_model,
            reasoning_effort=selected_effort,
        )
        response = result.response
        if payload.action == AI_MATCH_ACTION:
            ai_match_percent = parse_ai_match_response(response)
    except (CodexError, ValueError) as exc:
        status = "failed"
        error = str(exc)
    with database.transaction() as connection:
        run_id = insert_and_get_id(
            connection,
            """
            INSERT INTO ai_runs(
                vacancy_id, prompt, action, model, reasoning_effort, response_language, source_resume_id,
                context_sources_json, response, status, error
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                vacancy_id,
                payload.prompt,
                payload.action,
                selected_model,
                selected_effort,
                payload.response_language,
                source_resume_id,
                json.dumps(context_sources, ensure_ascii=False),
                response,
                status,
                error,
            ),
        )
        connection.execute(
            "INSERT INTO timeline_events(vacancy_id, event_type, title, details) VALUES (?, 'codex_run', ?, ?)",
            (
                vacancy_id,
                "Codex request completed" if status == "completed" else "Codex request failed",
                " · ".join(
                    part
                    for part in (
                        payload.action,
                        f"Model: {selected_model}",
                        f"Effort: {selected_effort}",
                    )
                    if part
                ),
            ),
        )
        if ai_match_percent is not None:
            connection.execute(
                "UPDATE vacancies SET ai_match_percent = ?, ai_match_updated_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                (ai_match_percent, vacancy_id),
            )
    row = database.fetch_one("SELECT * FROM ai_runs WHERE id = ?", (run_id,)) or {}
    if payload.action == AI_MATCH_ACTION:
        row["ai_match_percent"] = ai_match_percent
    if status == "failed":
        raise AiRunFailed(error)
    return row
