"""Run repository checks from any working directory using this Python environment."""

from __future__ import annotations

import argparse
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--group", choices=("all", "python", "ui"), default="all")
    args = parser.parse_args(argv)
    commands = []
    if args.group in {"all", "python"}:
        commands.extend(
            [
                [
                    sys.executable,
                    "-m",
                    "compileall",
                    "-q",
                    "careerflow",
                    "tests",
                    "setup",
                    "scripts",
                    "run.py",
                ],
                [sys.executable, "-m", "unittest", "discover", "-s", "tests", "-v"],
            ]
        )
    if args.group in {"all", "ui"}:
        node = shutil.which("node")
        if node is None:
            print("Node.js 24 or newer is required for UI checks.", file=sys.stderr)
            return 1
        version = subprocess.run(
            [node, "-p", "process.versions.node.split('.')[0]"],
            capture_output=True,
            text=True,
            check=False,
        )
        if version.returncode or int(version.stdout.strip() or "0") < 24:
            print("Node.js 24 or newer is required for UI checks.", file=sys.stderr)
            return 1
        suites = sorted((ROOT / "tests/ui").glob("test_*.cjs"))
        if not suites:
            print("UI test discovery found no suites.", file=sys.stderr)
            return 1
        commands.extend(
            [
                [node, "--check", str(path)]
                for path in sorted((ROOT / "careerflow/static").rglob("*.js"))
            ]
        )
        commands.extend([[node, str(path)] for path in suites])
    for command in commands:
        result = subprocess.run(command, cwd=ROOT, check=False)
        if result.returncode:
            return result.returncode
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
