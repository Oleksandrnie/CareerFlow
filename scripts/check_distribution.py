"""Check every packaged static asset and smoke-test the wheel outside the checkout."""

from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: python scripts/check_distribution.py dist/careerflow-*.whl", file=sys.stderr)
        return 2
    with zipfile.ZipFile(sys.argv[1]) as wheel, tempfile.TemporaryDirectory() as directory:
        expected = {
            str(path.relative_to(ROOT))
            for path in (ROOT / "careerflow/static").rglob("*")
            if path.is_file()
        }
        missing = expected - set(wheel.namelist())
        if missing:
            print(f"Wheel is missing assets: {sorted(missing)}", file=sys.stderr)
            return 1
        sources = {str(path.relative_to(ROOT)) for path in (ROOT / "careerflow").rglob("*.py")}
        packaged = {
            name
            for name in wheel.namelist()
            if name.startswith("careerflow/") and name.endswith(".py")
        }
        if sources != packaged:
            print(
                "Wheel Python inventory differs from source; remove stale build outputs and rebuild.",
                file=sys.stderr,
            )
            return 1
        wheel.extractall(directory)
        code = """
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
sys.path.insert(0, sys.argv[1])
from careerflow.api import create_app
from careerflow.config import Settings
from fastapi.testclient import TestClient
assert Path(__import__('careerflow').__file__).is_relative_to(Path(sys.argv[1]))
with TemporaryDirectory() as runtime:
    root = Path(runtime)
    settings = Settings(root, root / "data", root / "storage", root / "data/test.db", "codex", 10)
    with TestClient(create_app(settings)) as client:
        assert client.get('/api/health').json()['status'] == 'ok'
        assert client.get('/').status_code == 200
        for asset in sys.argv[2:]:
            assert client.get('/static/' + asset).status_code == 200, asset
print('Wheel imports, health and all static assets passed outside checkout')
"""
        assets = [path.removeprefix("careerflow/static/") for path in sorted(expected)]
        return subprocess.run(
            [sys.executable, "-c", code, directory, *assets], cwd=directory, check=False
        ).returncode


if __name__ == "__main__":
    raise SystemExit(main())
