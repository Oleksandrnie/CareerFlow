"""Synthetic test settings; callers always supply a temporary or test-only root."""

from pathlib import Path

from careerflow.config import Settings


def test_settings(root: Path, binary: str = "codex", timeout: int = 10) -> Settings:
    return Settings(
        root, root / "data", root / "storage", root / "data" / "test.db", binary, timeout
    )
