"""HTTP request validation and read-only Codex run endpoints."""

from __future__ import annotations
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field, field_validator
from careerflow.integrations.codex import ALLOWED_EFFORTS, ALLOWED_RESPONSE_LANGUAGES, MODEL_PATTERN
from careerflow.features.vacancies.service import get_vacancy
from .execution import AiCommand, AiRunFailed, execute_ai as execute_command

router = APIRouter(prefix="/api/vacancies/{vacancy_id}", tags=["ai"])


class AiRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=10_000)
    action: str = Field(default="", max_length=120)
    model: str = Field(default="", max_length=80)
    reasoning_effort: str = Field(default="", max_length=20)
    response_language: str = Field(default="auto", max_length=20)

    @field_validator("prompt")
    @classmethod
    def require_nonempty_prompt(cls, value: str) -> str:
        trimmed = value.strip()
        if not trimmed:
            raise ValueError("A prompt is required")
        return trimmed

    @field_validator("model")
    @classmethod
    def validate_model(cls, value: str) -> str:
        trimmed = value.strip()
        if trimmed and not MODEL_PATTERN.fullmatch(trimmed):
            raise ValueError("Model name contains unsupported characters")
        return trimmed

    @field_validator("reasoning_effort")
    @classmethod
    def validate_effort(cls, value: str) -> str:
        trimmed = value.strip()
        if trimmed and trimmed not in ALLOWED_EFFORTS:
            raise ValueError("Unsupported Codex reasoning effort")
        return trimmed

    @field_validator("response_language")
    @classmethod
    def validate_response_language(cls, value: str) -> str:
        trimmed = value.strip().lower()
        if trimmed not in ALLOWED_RESPONSE_LANGUAGES:
            raise ValueError("Unsupported response language")
        return trimmed


@router.get("/ai-runs")
def ai_history(request: Request, vacancy_id: int) -> list[dict]:
    if get_vacancy(request.app.state.db, vacancy_id) is None:
        raise HTTPException(status_code=404, detail="Vacancy not found")
    return request.app.state.db.fetch_all(
        "SELECT * FROM ai_runs WHERE vacancy_id = ? ORDER BY created_at DESC, id DESC",
        (vacancy_id,),
    )


@router.get("/ai-runs/{run_id}")
def get_ai_run(request: Request, vacancy_id: int, run_id: int) -> dict:
    row = request.app.state.db.fetch_one(
        "SELECT * FROM ai_runs WHERE id = ? AND vacancy_id = ?",
        (run_id, vacancy_id),
    )
    if row is None:
        raise HTTPException(status_code=404, detail="AI run not found")
    return row


@router.post("/ai-runs", status_code=201)
def execute_ai(request: Request, vacancy_id: int, payload: AiRequest) -> dict:
    try:
        return execute_command(
            request.app.state.db,
            request.app.state.settings,
            vacancy_id,
            AiCommand(**payload.model_dump()),
        )
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except AiRunFailed as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
