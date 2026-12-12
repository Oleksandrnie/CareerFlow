"""Check launch failures and forwarding without installing or starting real services."""

from __future__ import annotations

import importlib.util
import json
import shutil
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from careerflow import cli
from careerflow.config import Settings

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("careerflow_bootstrap", ROOT / "setup/bootstrap.py")
bootstrap = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bootstrap)


class LauncherTest(unittest.TestCase):
    def test_cli_arguments_override_environment_and_disable_browser(self):
        with (
            patch.dict(os.environ, {"CAREERFLOW_PORT": "8123"}),
            patch.object(cli, "load_project_env"),
            patch.object(cli.uvicorn, "run") as run,
            patch.object(cli.threading, "Timer") as timer,
        ):
            self.assertEqual(
                cli.main(["--host", "127.0.0.2", "--port", "8124", "--no-browser", "--reload"]), 0
            )
        run.assert_called_once_with("careerflow.api:app", host="127.0.0.2", port=8124, reload=True)
        timer.assert_not_called()

    def test_cli_help_from_other_directory_never_creates_data(self):
        with tempfile.TemporaryDirectory() as directory:
            result = subprocess.run(
                [sys.executable, str(ROOT / "run.py"), "--help"],
                cwd=directory,
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("--no-browser", result.stdout)
            self.assertEqual(list(Path(directory).iterdir()), [])

    def test_missing_environment_is_created_and_arguments_exit_code_forwarded(self):
        with (
            patch.object(bootstrap.Path, "is_file", return_value=False),
            patch.object(bootstrap.subprocess, "run") as run,
        ):
            run.side_effect = [subprocess.CompletedProcess([], 0)] * 3 + [
                subprocess.CompletedProcess([], 17)
            ]
            self.assertEqual(bootstrap.main(["--port", "8125", "--no-browser"]), 17)
        self.assertIn("venv", run.call_args_list[0].args[0])
        self.assertEqual(run.call_args.args[0][-3:], ["--port", "8125", "--no-browser"])
        self.assertEqual(run.call_args.kwargs["cwd"], ROOT)

    def test_unsupported_python_stops_before_install(self):
        with (
            patch.object(bootstrap.sys, "version_info", (3, 10)),
            patch.object(bootstrap.subprocess, "run") as run,
        ):
            self.assertEqual(bootstrap.main([]), 1)
        run.assert_not_called()

    def test_incompatible_existing_environment_stops_before_install(self):
        with (
            patch.object(bootstrap.Path, "is_file", return_value=True),
            patch.object(
                bootstrap.subprocess, "run", return_value=subprocess.CompletedProcess([], 1)
            ) as run,
        ):
            self.assertEqual(bootstrap.main([]), 1)
        self.assertEqual(run.call_count, 1)

    def test_missing_pip_or_install_failure_propagates_exit(self):
        with (
            patch.object(bootstrap.Path, "is_file", return_value=True),
            patch.object(bootstrap.subprocess, "run") as run,
        ):
            run.side_effect = [
                subprocess.CompletedProcess([], 0),
                subprocess.CalledProcessError(7, ["pip"]),
            ]
            self.assertEqual(bootstrap.main([]), 7)
        self.assertEqual(run.call_count, 2)

    def test_unavailable_executable_is_reported(self):
        with (
            patch.object(bootstrap.Path, "is_file", return_value=True),
            patch.object(
                bootstrap.subprocess, "run", side_effect=FileNotFoundError("missing Python")
            ),
        ):
            self.assertEqual(bootstrap.main([]), 1)

    def test_relative_runtime_paths_are_anchored_to_project(self):
        with (
            tempfile.TemporaryDirectory() as directory,
            patch.dict(
                os.environ,
                {
                    "CAREERFLOW_DATA_DIR": "custom-data",
                    "CAREERFLOW_STORAGE_DIR": "custom-storage",
                    "CAREERFLOW_DATABASE": "db/test.db",
                },
                clear=True,
            ),
        ):
            settings = Settings.from_env(Path(directory))
            self.assertEqual(settings.data_dir, Path(directory).resolve() / "custom-data")
            self.assertEqual(settings.storage_dir, Path(directory).resolve() / "custom-storage")
            self.assertEqual(settings.database_path, Path(directory).resolve() / "db/test.db")
            self.assertFalse(settings.data_dir.exists())


@unittest.skipIf(sys.platform == "win32", "POSIX shell adapter")
class ShellAdapterTest(unittest.TestCase):
    def test_adapter_forwards_arguments_and_exit_from_another_directory(self):
        with tempfile.TemporaryDirectory(prefix="careerflow path with spaces ") as directory:
            root = Path(directory)
            (root / "setup").mkdir()
            shutil.copyfile(ROOT / "start.sh", root / "start.sh")
            (root / "setup/bootstrap.py").write_text(
                "import json, sys; print(json.dumps(sys.argv[1:])); sys.exit(17)"
            )
            result = subprocess.run(
                ["sh", str(root / "start.sh"), "--port", "8125", "value with spaces"],
                env={**os.environ, "PYTHON_BIN": sys.executable},
                cwd=root.parent,
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(result.returncode, 17, result.stderr)
            self.assertEqual(json.loads(result.stdout), ["--port", "8125", "value with spaces"])

    def test_invalid_python_selection_fails_before_bootstrap(self):
        with tempfile.TemporaryDirectory() as directory:
            result = subprocess.run(
                ["sh", str(ROOT / "start.sh")],
                env={**os.environ, "PYTHON_BIN": str(Path(directory) / "missing-python")},
                cwd=directory,
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(result.returncode, 1)
            self.assertIn("PYTHON_BIN", result.stderr)
