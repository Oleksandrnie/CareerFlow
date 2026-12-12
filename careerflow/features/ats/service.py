"""Persistence and source provenance for deterministic ATS analysis."""

from __future__ import annotations
import json
from careerflow.db import Database, insert_and_get_id
from .scoring import analyze


def run_analysis(database: Database, vacancy_id: int, resume_id: int) -> dict:
    with database.transaction(immediate=True) as connection:
        vacancy = connection.execute(
            "SELECT * FROM vacancies WHERE id = ?", (vacancy_id,)
        ).fetchone()
        if vacancy is None:
            raise LookupError("Vacancy not found")
        if not vacancy["description_confirmed_at"]:
            raise ValueError(
                "Review and confirm the cleaned vacancy description before running ATS"
            )
        resume = connection.execute(
            "SELECT * FROM resume_versions WHERE id = ? AND deleted_at IS NULL",
            (resume_id,),
        ).fetchone()
        if resume is None:
            raise LookupError("Resume not found")
        if resume["kind"] == "vacancy" and resume["vacancy_id"] != vacancy_id:
            raise ValueError("This resume belongs to a different vacancy")
        result = analyze(vacancy["description"], resume["content_text"])
        analysis_id = insert_and_get_id(
            connection,
            """
            INSERT INTO ats_analyses(
                vacancy_id, resume_version_id, match_percent, result_json,
                description_snapshot, description_revision,
                resume_kind_at_analysis, resume_version_at_analysis
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                vacancy_id,
                resume_id,
                result["match_percent"],
                json.dumps(result, ensure_ascii=False),
                vacancy["description"],
                vacancy["description_revision"],
                resume["kind"],
                resume["version"],
            ),
        )
        connection.execute(
            "UPDATE vacancies SET match_percent = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            (result["match_percent"], vacancy_id),
        )
        connection.execute(
            """
            INSERT INTO timeline_events(vacancy_id, event_type, title, details)
            VALUES (?, 'ats_completed', 'ATS analysis completed', ?)
            """,
            (vacancy_id, f"Match: {result['match_percent']}% · Resume v{resume['version']}"),
        )
    return get_analysis(database, analysis_id) or {}


def _load_analysis(database: Database, query: str, params: tuple[int, ...]) -> dict | None:
    row = database.fetch_one(query, params)
    if row:
        current_revision = row.pop("current_description_revision")
        current_description = row.pop("current_description")
        row["resume_deleted"] = row.pop("referenced_resume_deleted_at") is not None
        row["is_stale"] = (
            row["description_revision"] is None
            or row["description_revision"] != current_revision
            or row["description_snapshot"] != current_description
            or row["resume_deleted"]
        )
        row["result"] = json.loads(row.pop("result_json"))
    return row


def get_analysis(database: Database, analysis_id: int) -> dict | None:
    return _load_analysis(
        database,
        """
        SELECT a.*, v.description_revision AS current_description_revision,
               v.description AS current_description,
               r.deleted_at AS referenced_resume_deleted_at
        FROM ats_analyses AS a JOIN vacancies AS v ON v.id = a.vacancy_id
        LEFT JOIN resume_versions AS r ON r.id = a.resume_version_id
        WHERE a.id = ?
        """,
        (analysis_id,),
    )


def latest_analysis(database: Database, vacancy_id: int) -> dict | None:
    return _load_analysis(
        database,
        """
        SELECT a.*, v.description_revision AS current_description_revision,
               v.description AS current_description,
               r.deleted_at AS referenced_resume_deleted_at
        FROM ats_analyses AS a JOIN vacancies AS v ON v.id = a.vacancy_id
        LEFT JOIN resume_versions AS r ON r.id = a.resume_version_id
        WHERE a.vacancy_id = ? ORDER BY a.created_at DESC, a.id DESC LIMIT 1
        """,
        (vacancy_id,),
    )
