"""Local server command shared by direct and managed-environment launchers."""

from __future__ import annotations

import argparse
import ipaddress
import os
import threading
import webbrowser

import uvicorn

from careerflow.config import default_project_root, load_project_env


def _browser_host(host: str) -> str:
    try:
        address = ipaddress.ip_address(host.strip("[]"))
    except ValueError:
        return host
    return "127.0.0.1" if address.is_unspecified else host


def main(argv: list[str] | None = None) -> int:
    load_project_env(default_project_root())
    parser = argparse.ArgumentParser(description="Run CareerFlow locally")
    parser.add_argument("--host", default=os.getenv("CAREERFLOW_HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=os.getenv("CAREERFLOW_PORT", "8000"))
    parser.add_argument(
        "--reload", action="store_true", default=os.getenv("CAREERFLOW_RELOAD", "0") == "1"
    )
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args(argv)
    if not 1 <= args.port <= 65535:
        parser.error("--port must be between 1 and 65535")
    open_browser = os.getenv("CAREERFLOW_OPEN_BROWSER", "1").strip().lower()
    if not args.no_browser and open_browser not in {"0", "false", "no", "off"}:
        browser_host = _browser_host(args.host)
        if ":" in browser_host and not browser_host.startswith("["):
            browser_host = f"[{browser_host}]"
        timer = threading.Timer(
            1.0,
            webbrowser.open,
            args=(f"http://{browser_host}:{args.port}",),
            kwargs={"new": 2},
        )
        timer.daemon = True
        timer.start()
    uvicorn.run("careerflow.api:app", host=args.host, port=args.port, reload=args.reload)
    return 0
