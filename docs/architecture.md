# CareerFlow source architecture

CareerFlow stays a local-first FastAPI/vanilla JavaScript application. There is one server package and one browser implementation, both packaged together. HTTP URLs, `careerflow.api:app`, SQLite schema ownership and default runtime data locations remain stable.

## Project map and ownership

```text
run.py                   direct launcher for an installed environment
start.sh / start.cmd     Unix / Windows interpreter-selection adapters
setup/bootstrap.py       shared venv creation, install, argument/exit forwarding
scripts/                 automated checks and distribution verification
careerflow/
  api.py                 application composition, local request protection, static mount
  cli.py                 server CLI, environment defaults, one browser-opening timer
  config.py              .env loading and centralized runtime paths
  db.py                  sqlite3 connection/transactions, schema and additive migrations
  http/uploads.py        shared bounded HTTP upload reader
  documents/
    models.py            import records, limits, exception
    text.py              pure normalization
    storage.py           filenames and local writes
    html.py              visible-text and structured vacancy HTML parsing
    extraction.py        local TXT/Markdown/HTML/PDF/DOCX extraction
    url_import.py        public-host validation, bounded HTTP fetch, safe redirects
  integrations/
    codex.py             validated, explicit read-only Codex CLI adapter
    routes_codex.py      model catalog HTTP endpoint
  features/
    vacancies/           CRUD, archival/deletion policy, import/cleaning review
    resumes/             immutable versions, source lineage, submission, deletion/redaction
    ats/                 pure scoring, persisted provenance/history, explicit AI assessment
    tracking/            status, timeline, interviews, notes, attachments
    analytics/           read-only funnel/activity aggregation
    reports/             Markdown report composition/persistence and HTTP download
    ai/                  curated context and explicit AI run execution/history
  static/
    index.html           document shell and ordered classic defer script manifest
    app.js               startup composition only
    app.css              ordered @import stylesheet manifest
    js/core/             state, API client, rendering safety, locale, appearance, shell/events
    js/features/         domain views/templates and their local event handlers
    css/                 ordered existing cascade layers
    assets/icons/        shared locale SVG flags
 tests/
  api/                   domain HTTP/security and integration contracts
  domain/                analytics and schema foundations
  integration/           concurrency, recursive static assets, fixture product scenario
  tooling/               launcher and runtime path edge cases
  ui/                    four Node browser contracts/workflow suites
  helpers/               temporary settings and actual browser-asset loader
  fixtures/              fictional resume and vacancy inputs
 docs/                   maintained architecture and historical feature specifications
 docs/reports/           explicitly dated results of particular validation runs
 examples/               fictional user-facing demo documents
 data/, storage/         ignored, user-owned runtime state
 .venv/, build/, dist/   ignored local environment and generated distributions
 temporary/             locally excluded progress/diagnostics; never shipped or committed
```

Each feature has `routes_*.py` for HTTP and `service.py` for domain operations. ATS also has `scoring.py` (pure lexical scoring) and `review_service.py` (manager audit/match contracts and provenance). AI has `service.py` for curated resume context and `execution.py` for user-triggered runs, result parsing, persistence and timeline effects. `__init__.py` files establish packages without re-export facades.

There were no production compatibility shims or parallel frontend/backend implementations in the tracked tree. Ignored local comparison checkouts under `temporary/` are not application sources, are not imported, and are deliberately left alone.

## Original map, problems and moves

Before reorganization, all server domains and routes were siblings in `careerflow/`. Their implementations were already unique, but ownership required searching a flat list of about two dozen files. The browser's `app.js` (1,846 lines) combined localStorage state, API calls, translation dictionaries, templates, all domain screens, delegated events and startup. `app.css` (967 lines) accumulated successive cascade/viewport layers. `files.py` (535 lines) combined URL security, network fetch, HTML parsing, document libraries, models and file persistence. `routes_ai_reports.py` combined two feature APIs and AI execution logic. All tests occupied a flat `tests/` directory, and Node checks read only the monolithic app files. The package-data pattern `static/*` did not express nested assets. `start.sh` installed the environment itself, while `run.py` combined launch policy and server startup.

| Original | Canonical destination | Purpose |
| --- | --- | --- |
| `vacancies.py`, `routes_vacancies.py`, `cleaning.py` | `features/vacancies/{service,routes_vacancies,cleaning}.py` | Keep import review and vacancy lifecycle together. |
| `resumes.py`, `routes_resumes.py` | `features/resumes/{service,routes_resumes}.py` | Keep immutable version lifecycle and HTTP together. |
| `ats.py` | `features/ats/scoring.py`, `features/ats/service.py` | Separate pure scoring from persisted results and source provenance. |
| `ats_review.py`, `routes_ats.py` | `features/ats/{review_service,routes_ats}.py` | Keep both explicitly different assessment types beside ATS. |
| `tracking.py`, `routes_tracking.py` | `features/tracking/{service,routes_tracking}.py` | Keep event/note/attachment behavior together. |
| `analytics.py`, `routes_analytics.py` | `features/analytics/{service,routes_analytics}.py` | Keep read-only analytics independent. |
| `reports.py`, report endpoints from `routes_ai_reports.py` | `features/reports/{service,routes_reports}.py` | Separate portable local reports from AI execution. |
| `ai_resume.py`, AI part of `routes_ai_reports.py` | `features/ai/{service,execution,routes_ai}.py` | Separate HTTP validation, curated context and explicit command execution. |
| `codex.py`, `routes_codex.py` | `integrations/{codex,routes_codex}.py` | Isolate the external CLI boundary. |
| `routes_utils.py` | `http/uploads.py` | Share actual bounded-upload logic across routes. |
| `files.py` | six `documents/` modules listed above | Separate network security, parsing, extraction and persistence without cycles. |
| `static/app.js` implementation | `static/js/core/`, `static/js/features/` | Keep shared browser infrastructure distinct from feature views; retain a small startup entry. |
| `static/app.css` rules | `static/css/` layers | Preserve cascade order while separating layout and later overrides. |
| duplicated locale SVG markup | `static/assets/icons/flag-{ru,us}.svg` | One reusable local asset per flag. |
| `run.py` implementation | `cli.py` | One server CLI shared by direct and managed launchers. |
| venv/install code in `start.sh` | `setup/bootstrap.py` | Share setup with `start.cmd`; keep shell-specific interpreter discovery in adapters. |
| `tests/test_*.py`, `tests/test_*.cjs` | `tests/{api,domain,integration,tooling,ui}/` | Separate check types, preserve recursive discovery and all existing scenarios. |

`api.py`, `config.py`, `db.py`, `README*`, dependency manifests, examples and runtime directories stay in place. `db.py` is large but cohesive: splitting schema migration order by file size would add risk without clarifying ownership. Transaction-heavy resume deletion and version creation likewise remain together. Feature specs and workflow tests may be long because they intentionally describe/test an entire scenario; they are not duplicate application implementations.

## Allowed dependency direction

Composition (`api.py`, `cli.py`) may import routes and infrastructure. Routes validate/translate HTTP and call services. Services may use `db.py`, `documents/` and `integrations/`; those lower-level modules must not import routes, `api.py`, or feature services. Domain services can use another domain's explicit read/operation interface when needed: tracking reads vacancies; reports composes vacancy/resume/tracking/ATS reads; AI composes reports and resume context. This graph has no module import cycles. Pure scoring uses vacancy text-cleaning rules; it does not persist results or execute Codex.

Shared code exists only for actual reuse: settings, database transactions, document normalization/storage, bounded HTTP uploads, browser API/errors, safe markup and locale handling. No generic repository/service base class or duplicate SQLite store is introduced. Master resumes and vacancy versions remain logical kinds in the same store; manager audit and vacancy matching remain distinct kinds with their existing provenance in the same database.

## Browser load and state contract

`index.html` is the authoritative dependency manifest. All scripts are classic scripts with `defer`, so they execute in document order and share the existing lexical state. Order: core state/API/rendering/i18n/appearance/feedback/shell; analytics/vacancy/cleaning/resume/ATS/tracking/report/AI/import feature definitions; core delegated events; `app.js` startup. Definitions may refer to later functions but must not call them during module loading. Registration functions run once from startup, after all definitions exist. UI rendering stays with each feature (including its HTML template strings); static dialogs and navigation remain in `index.html`. There is no bundler, dynamic fetch of source, generated JS duplicate or new framework.

`core/state.js` owns mutable state and navigation persistence. `core/api.js` is the shared HTTP client. `core/rendering.js` owns escaping/safe Markdown. `core/feedback.js` owns busy/error handling and stale-view guards. Feature modules keep existing epoch checks and explicit user-save boundaries. Cross-feature navigation is coordinated through the shell/workspace functions; it must not create parallel feature state stores.

`app.css` imports `foundation`, `components`, `workspace`, `responsive`, `operations`, `appearance`, `ats`, in that order. These are existing contiguous cascade layers, not a new CSS design system. Responsive rules intentionally occur in later feature/override layers as well as `responsive.css`. Their concatenation preserves the original rules byte for byte. Do not reorder rules by selector alone. New visual work can consolidate a component's overrides separately with visual checks; that is outside this structural task.

Flags are local reusable assets. Button symbols that depend on `currentColor` remain small inline SVGs inside their owning component. There are no external fonts, raster images or downloaded media requiring empty asset categories.

## Paths, dependencies and operations

`config.py` owns default roots and runtime overrides. Default `data/`, `storage/`, database filename and storage subdirectories have not moved. Relative overrides now resolve against the project root, not the shell's working directory; use absolute existing locations if upgrading from an installation that relied on a different CWD. No user-data migration or recreation is performed by this reorganization. Stop the app and back up data and storage together before an upgrade. Logs, build outputs, environments and local diagnostics are excluded from Git and distributions.

`pyproject.toml` is the only dependency declaration; the `dev` extra contains check/build tools. `requirements-dev.lock` is the hash-locked resolver output, consumed by CI and development setup, not a competing list to edit independently. No dependency versions or Python support range changed here. Application-only setup installs `-e .`; development setup installs the lock then the project with `--no-deps --no-build-isolation`. Node 24+ is required only by checks; the browser application needs no Node installation.

`start.sh` and `start.cmd` select Python and call `setup/bootstrap.py`. The bootstrap validates Python, creates/reuses `.venv`, validates its interpreter, installs the checkout and executes `run.py` with argument and exit forwarding. `run.py` is the documented direct entry for an already installed environment. `cli.main` reads defaults and accepts `--host`, `--port`, `--reload`, `--no-browser`. Platform-specific environment creation paths stay in the bootstrap. Setup errors stop before serving; the application does not silently replace an incompatible environment.

`setup/` is installation-only; `scripts/` is repeatable automation. There is no manual diagnostic tool yet, so no empty `tools/` directory. CI invokes the same `scripts/check.py` groups and distribution check as local development, while retaining lint, formatting, security scanning and locked dependencies. Packaging includes nested static files and the source distribution includes launch/setup/check files.

## Validation and documentation contract

Run `.venv/bin/python scripts/check.py` for compilation, all recursively discovered Python tests, syntax checks for every JS file, and all four UI suites. `--group python` or `--group ui` narrows iteration. Python discovery relies on package `__init__.py` files in test subdirectories; do not remove them. Shared test helpers construct isolated synthetic settings; fixtures contain fictional public demo material. The Node helper loads actual HTML script order and CSS imports, evaluating scripts separately to catch cross-file hoisting assumptions.

Build with `.venv/bin/python -m build --no-isolation`; run `.venv/bin/python scripts/check_distribution.py dist/*.whl` to import the wheel outside the checkout and check health plus every packaged resource with temporary data. Browser checks should use a separate temporary database/storage, never working `data/` or `storage/`. Codex integration remains mock-tested unless a user explicitly starts a live action.

README files are the canonical user setup/commands; this document owns source structure and dependencies. Feature specifications retain their historical scope with current implementation links. Dated reports under `docs/reports/` describe a particular run and its limits, not permanent promises about test counts. Temporary progress and raw logs stay local and out of Git.
