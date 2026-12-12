"""HTTP API for portable Markdown reports."""

from pathlib import Path
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse
from .service import get_report, save_report

router = APIRouter(prefix="/api/vacancies/{vacancy_id}", tags=["reports"])


@router.post("/reports", status_code=201)
def generate_report(request: Request, vacancy_id: int, include_raw: bool = False) -> dict:
    try:
        return save_report(
            request.app.state.db,
            request.app.state.settings.storage_dir,
            vacancy_id,
            include_raw=include_raw,
        )
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/reports/{report_id}/download")
def download_report(request: Request, vacancy_id: int, report_id: int) -> FileResponse:
    try:
        report = get_report(request.app.state.db, vacancy_id, report_id)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    path = Path(report["stored_path"])
    return FileResponse(path, media_type="text/markdown", filename=path.name)
