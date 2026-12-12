"""Pure normalization shared by local extraction and HTML parsing."""

import re


def normalize_text(value: str) -> str:
    lines = []
    for raw_line in value.replace("\r\n", "\n").replace("\r", "\n").split("\n"):
        line = re.sub(r"[ \t]+", " ", raw_line.replace("\u00a0", " ")).strip()
        line = re.sub(r"\s+([:;,!?])", r"\1", line)
        if line:
            lines.append(line)
    return "\n".join(lines).strip()
