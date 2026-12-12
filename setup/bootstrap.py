"""Create/reuse the checkout environment and forward arguments to CareerFlow.

Uses only the standard library, so a fresh Python installation can run it.
"""

from __future__ import annotations

from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
MIN_PYTHON = (3, 11)


def environment_python(root: Path = ROOT) -> Path:
    return root / ".venv" / ("Scripts/python.exe" if sys.platform == "win32" else "bin/python")


def main(argv: list[str] | None = None) -> int:
    if sys.version_info < MIN_PYTHON:
        print("CareerFlow requires Python 3.11 or newer.", file=sys.stderr)
        return 1
    python = environment_python()
    try:
        if not python.is_file():
            subprocess.run([sys.executable, "-m", "venv", str(ROOT / ".venv")], check=True)
        version = subprocess.run(
            [str(python), "-c", "import sys; sys.exit(0 if sys.version_info >= (3, 11) else 1)"],
            check=False,
        )
        if version.returncode:
            print("The existing .venv needs Python 3.11 or newer; recreate it.", file=sys.stderr)
            return 1
        subprocess.run(
            [str(python), "-m", "pip", "install", "--disable-pip-version-check", "-e", str(ROOT)],
            check=True,
        )
        return subprocess.run(
            [str(python), str(ROOT / "run.py"), *(sys.argv[1:] if argv is None else argv)],
            cwd=ROOT,
            check=False,
        ).returncode
    except subprocess.CalledProcessError as error:
        print(f"CareerFlow setup failed (exit {error.returncode}).", file=sys.stderr)
        return error.returncode
    except OSError as error:
        print(f"CareerFlow could not start: {error}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        return 130


if __name__ == "__main__":
    raise SystemExit(main())
