"""Verify recursive static resources and the local synthetic product scenario."""

from pathlib import Path
import re
import tempfile
import unittest
from urllib.parse import urljoin

from fastapi.testclient import TestClient

from careerflow.api import create_app
from tests.helpers.settings import test_settings

FIXTURES = Path(__file__).resolve().parents[1] / "fixtures"


class StaticAssetsTest(unittest.TestCase):
    def test_browser_entry_points_and_nested_assets_are_served(self):
        with tempfile.TemporaryDirectory() as directory:
            with TestClient(create_app(test_settings(Path(directory)))) as client:
                index = client.get("/")
                self.assertEqual(index.status_code, 200)
                pending = re.findall(r'(?:src|href)="(/static/[^"?]+)', index.text)
                visited = set()
                while pending:
                    url = pending.pop()
                    if url in visited:
                        continue
                    visited.add(url)
                    response = client.get(url)
                    self.assertEqual(response.status_code, 200, url)
                    if url.endswith(".css"):
                        pending.extend(
                            urljoin(url, relative)
                            for relative in re.findall(r'@import url\("([^"]+)"\)', response.text)
                        )
                    if url.endswith(".js"):
                        pending.extend(re.findall(r'src="(/static/[^"?]+)', response.text))
                self.assertIn("/static/js/features/ats.js", visited)
                self.assertIn("/static/css/ats.css", visited)
                self.assertIn("/static/assets/icons/flag-ru.svg", visited)

    def test_synthetic_fixture_workflow(self):
        with tempfile.TemporaryDirectory() as directory:
            with TestClient(create_app(test_settings(Path(directory)))) as client:
                vacancy = client.post(
                    "/api/vacancies", data={"text": (FIXTURES / "vacancy.txt").read_text()}
                )
                self.assertEqual(vacancy.status_code, 201)
                vacancy_id = vacancy.json()["id"]
                resume = client.post(
                    "/api/resumes",
                    data={
                        "kind": "vacancy",
                        "vacancy_id": vacancy_id,
                        "text": (FIXTURES / "resume.md").read_text(),
                    },
                )
                self.assertEqual(resume.status_code, 201)
                analysis = client.post(
                    f"/api/vacancies/{vacancy_id}/ats",
                    json={"resume_version_id": resume.json()["id"]},
                )
                self.assertEqual(analysis.status_code, 201)
                report = client.post(f"/api/vacancies/{vacancy_id}/reports")
                self.assertEqual(report.status_code, 201)
