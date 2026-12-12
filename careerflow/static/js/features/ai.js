// features / ai: classic script; dependencies and order are declared in index.html.
const AI_PROMPT_CATALOG = {
  "Analyze vacancy": {
    en: "Analyze the role, prioritize its requirements, and identify questions I should clarify.",
    ru: "Проанализируй роль, расставь требования по приоритету и выдели вопросы, которые мне стоит уточнить.",
  },
  "Improve resume": {
    en: "Suggest truthful improvements to the selected resume using only evidence already present in the context. For every suggestion, cite the supporting resume lines and do not invent achievements, metrics, skills, dates, or responsibilities.",
    ru: "Предложи правдивые улучшения выбранного резюме, используя только сведения из контекста. Для каждого предложения укажи подтверждающие строки резюме. Не придумывай достижения, метрики, навыки, даты или обязанности.",
  },
  "Review ATS analysis": {
    en: "Review the local ATS comparison. Flag false positives, weak evidence, and requirements that are not evidenced. Cite the relevant resume lines. Missing evidence does not mean the candidate lacks the skill. Suggest truthful wording improvements only.",
    ru: "Проверь локальное сравнение ATS. Отметь ложные совпадения, слабые подтверждения и требования, для которых нет свидетельств. Ссылайся на соответствующие строки резюме. Отсутствие подтверждения не означает отсутствия навыка. Предлагай только правдивые улучшения формулировок.",
  },
  "Create tailored resume": {
    en: "Create a vacancy-tailored Markdown resume from the selected source resume and confirmed vacancy description. Use only candidate facts present in the source. Keep claims, metrics, skills, dates, and responsibilities truthful; never invent or infer them. Preserve the source resume's language unless I explicitly request another language.",
    ru: "Создай Markdown-резюме под подтверждённое описание вакансии на основе выбранного исходного резюме. Используй только факты о кандидате из исходника. Не выдумывай и не додумывай достижения, метрики, навыки, даты или обязанности. Сохрани язык исходного резюме, если я явно не попрошу другой.",
  },
  "Prepare for interview": {
    en: "Create a focused interview preparation plan with likely questions and evidence-backed talking points. Cite relevant resume evidence and clearly label any uncertainty.",
    ru: "Составь план подготовки к собеседованию: вероятные вопросы и тезисы, подтверждённые резюме. Приведи релевантные факты из резюме и явно отмечай неопределённость.",
  },
  "Analyze interview notes": {
    en: "Analyze the interview notes, separate recorded facts from interpretation, and extract follow-ups, risks, and suggested next actions.",
    ru: "Проанализируй заметки собеседования, отдели записанные факты от интерпретаций и выдели дальнейшие действия, риски и предлагаемые следующие шаги.",
  },
  "Custom request": { en: "", ru: "" },
};

function builtInAiPrompt(action, locale = state.locale) {
  return AI_PROMPT_CATALOG[action]?.[locale === "ru" ? "ru" : "en"] ?? "";
}

function aiHistoryItem(run) {
  return `<article class="item-row ai-history-row"><div><strong class="ai-history-title">${escapeHtml(run.action || shortAiPrompt(run.prompt))}</strong><p class="muted">${new Date(run.created_at + "Z").toLocaleString()} · ${escapeHtml(run.model || "Legacy model unknown")} · ${escapeHtml(run.reasoning_effort || "effort unknown")} · ${escapeHtml(responseLanguageLabel(run.response_language))}</p></div><div class="actions"><span class="badge ${run.status === "completed" ? "success" : ""}">${escapeHtml(run.status)}</span><button class="secondary" type="button" data-open-ai-run="${run.id}" data-vacancy-id="${run.vacancy_id || ""}" aria-expanded="false" aria-controls="ai-inline-${run.id}" aria-label="View saved response ${run.id}">View response</button></div><div id="ai-inline-${run.id}" class="ai-inline-result" hidden></div></article>`;
}

function responseLanguageLabel(value) {
  const label = value === "russian" ? "Russian" : value === "english" ? "English" : "Auto";
  return state.locale === "ru" ? RU[label] : label;
}

async function openSavedAiRun(button, vacancy, view, panel) {
  const row = button.closest?.(".ai-history-row");
  const inline = row?.querySelector(".ai-inline-result");
  if (inline?.dataset.loaded === "true") {
    inline.hidden = !inline.hidden;
    button.setAttribute("aria-expanded", String(!inline.hidden));
    button.textContent = inline.hidden ? "View response" : "Hide response";
    return;
  }
  await runAction(button, async () => {
    const run = await api(`/api/vacancies/${vacancy.id}/ai-runs/${button.dataset.openAiRun}`);
    if (!isCurrentView(view)) return;
    const result = aiResponseBlock(run, `Saved ${run.status === "completed" ? "response" : "error"}`);
    if (inline) { inline.innerHTML = result; inline.dataset.loaded = "true"; inline.hidden = false; button.setAttribute("aria-expanded", "true"); }
  }, null, view);
  if (inline?.dataset.loaded === "true") { button.setAttribute("aria-expanded", String(!inline.hidden)); button.textContent = inline.hidden ? "View response" : "Hide response"; }
}

function shortAiPrompt(prompt) {
  const value = String(prompt || "").trim();
  if (/^compare the selected resume/i.test(value)) return "Match resume to vacancy";
  if (/^review the heuristic ats/i.test(value)) return "Review ATS analysis";
  if (/^suggest truthful improvements/i.test(value)) return "Improve resume";
  if (/^analyze the role/i.test(value)) return "Analyze vacancy";
  if (/^prepare a focused interview/i.test(value)) return "Prepare for interview";
  if (/^analyze the interview notes/i.test(value)) return "Analyze interview notes";
  return value.length > 92 ? `${value.slice(0, 89)}…` : value;
}

function formatAiMatchResponse(response) {
  let payload;
  try { payload = JSON.parse(response); } catch { return `<pre class="ai-response">${escapeHtml(response)}</pre>`; }
  if (!payload || typeof payload !== "object") return `<pre class="ai-response">${escapeHtml(response)}</pre>`;
  const list = (value) => Array.isArray(value) && value.length ? `<ul>${value.map(item => `<li>${escapeHtml(String(item))}</li>`).join("")}</ul>` : `<p class="muted">—</p>`;
  return `<div class="ai-readable"><div class="ai-readable-score"><strong>${escapeHtml(String(payload.match_percent ?? "—"))}%</strong><span>AI resume-to-vacancy score</span></div><h4>Summary</h4><p>${escapeHtml(String(payload.summary || "—"))}</p><div class="ai-readable-columns"><div><h4>Strengths</h4>${list(payload.strengths)}</div><div><h4>Gaps</h4>${list(payload.gaps)}</div></div></div>`;
}

function renderAiMarkdown(response) {
  const lines = String(response || "").split(/\r?\n/);
  const html = [];
  let list = [];
  const flushList = () => { if (list.length) { html.push(`<ul>${list.join("")}</ul>`); list = []; } };
  const inline = value => escapeHtml(value).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/`(.+?)`/g, "<code>$1</code>");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) { flushList(); continue; }
    const heading = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (heading) { flushList(); html.push(`<h4>${inline(heading[1])}</h4>`); continue; }
    const bullet = trimmed.match(/^(?:[-*•]|\d+[.)])\s+(.+)$/);
    if (bullet) { list.push(`<li>${inline(bullet[1])}</li>`); continue; }
    flushList(); html.push(`<p>${inline(trimmed)}</p>`);
  }
  flushList();
  return `<div class="ai-readable markdown-readable">${html.join("")}</div>`;
}

function isMatchPrompt(prompt) { return /^compare the selected resume/i.test(String(prompt || "")); }

function formatAiResponse(response, prompt = "") {
  if (isMatchPrompt(prompt)) {
    try { const parsed = JSON.parse(response); if (parsed && typeof parsed === "object") return formatAiMatchResponse(response); } catch (_) { /* Fall through to readable text. */ }
  }
  return renderAiMarkdown(response);
}

function aiResponseBlock(run, title = "Saved response") {
  const response = run.status === "completed" ? run.response : run.error;
  const draftAction = run.status === "completed" && run.action === "Create tailored resume"
    ? `<div class="actions"><button class="primary" type="button" data-create-ai-draft="${run.id}">Create editable resume draft</button></div>`
    : "";
  const requestDisclosure = run.prompt
    ? `<details class="ai-prompt-disclosure"><summary>${escapeHtml(translateText("Show request"))}</summary><div class="ai-prompt-text">${escapeHtml(run.prompt)}</div></details>`
    : "";
  const result = run.status === "completed" ? formatAiResponse(response, run.prompt) : `<p class="error">${escapeHtml(response || "Codex request failed")}</p>`;
  return `<h4>${title} · ${escapeHtml(run.model || "Legacy model unknown")} · ${escapeHtml(run.reasoning_effort || "effort unknown")} · ${escapeHtml(responseLanguageLabel(run.response_language))}</h4>${result}${draftAction}${requestDisclosure}`;
}

async function renderAi(vacancy, view = null) {
  const panel = document.querySelector("#content-panel");
  const [history, catalog] = await Promise.all([
    api(`/api/vacancies/${vacancy.id}/ai-runs`),
    api("/api/codex/models"),
  ]);
  if (!isCurrentView(view)) return;
  const actions = Object.keys(AI_PROMPT_CATALOG);
  panel.innerHTML = `<div class="section-head"><div><p class="eyebrow">READ-ONLY CLI ASSISTANT</p><h3>AI / Codex</h3></div></div>
    <p class="callout">CareerFlow sends the generated vacancy Markdown context to <code>codex exec</code> in a read-only, ephemeral session. The response is shown here and never changes your CV or vacancy automatically.</p>
    <form id="ai-form" class="stack"><div class="form-grid ai-controls"><label>Action<select name="action" id="ai-action">${actions.map(action => `<option value="${escapeAttr(action)}">${action}</option>`).join("")}</select></label><label>Model<select name="model" id="ai-model">${catalog.models.map(model => `<option value="${escapeAttr(model.id)}" ${model.id === catalog.default_model ? "selected" : ""}>${escapeHtml(model.name)} (${escapeHtml(model.id)})</option>`).join("")}</select></label><label>Reasoning effort<select name="reasoning_effort" id="ai-effort"></select></label><label>Response language<select name="response_language" id="ai-response-language"><option value="auto" selected>Auto</option><option value="russian">Russian</option><option value="english">English</option></select></label></div>${catalog.source !== "codex-cli" ? `<p class="callout">${escapeHtml(catalog.warning || "Codex CLI catalog unavailable; using configured fallback.")}</p>` : ""}<label>Request<textarea name="prompt" id="ai-prompt" rows="6" required>${escapeHtml(builtInAiPrompt("Analyze vacancy"))}</textarea></label><p class="muted">Model and effort are validated against the local Codex CLI catalog.</p><p class="error" id="ai-error"></p><button class="primary" type="submit">Run Codex</button></form>
    <div id="ai-result" aria-live="polite"></div><hr><div class="section-head ai-history-head"><h4>Saved responses</h4><input id="ai-history-filter" type="search" placeholder="Filter saved responses…" aria-label="Filter saved responses"></div><div id="ai-history-list" class="item-list">${history.length ? history.map(aiHistoryItem).join("") : `<p class="muted">No saved responses yet.</p>`}</div>`;
  document.querySelector("#ai-action").onchange = event => {
    const prompt = document.querySelector("#ai-prompt");
    prompt.value = builtInAiPrompt(event.target.value);
    prompt.dataset.dirty = "false";
    if (event.target.value === "Create tailored resume") {
      const preferredModel = catalog.models.find(model => model.id === "gpt-5.6-sol" && model.efforts.includes("medium"));
      if (preferredModel) {
        modelSelect.value = preferredModel.id;
        updateEfforts("medium");
      }
    }
  };
  panel.querySelector("#ai-prompt").oninput = event => {
    event.target.dataset.dirty = String(event.target.value !== builtInAiPrompt(document.querySelector("#ai-action").value));
  };
  const modelSelect = panel.querySelector("#ai-model");
  const effortSelect = panel.querySelector("#ai-effort");
  const updateEfforts = preferred => {
    const selected = catalog.models.find(model => model.id === modelSelect.value) || catalog.models[0];
    effortSelect.innerHTML = selected.efforts.map(effort => `<option value="${escapeAttr(effort)}">${escapeHtml(effort)}</option>`).join("");
    effortSelect.value = selected.efforts.includes(preferred) ? preferred : selected.id === catalog.default_model && selected.efforts.includes(catalog.default_effort) ? catalog.default_effort : selected.efforts[0];
  };
  updateEfforts(catalog.default_effort);
  modelSelect.onchange = () => updateEfforts("");
  panel.querySelector("#ai-history-filter").oninput = event => {
    const query = event.target.value.trim().toLowerCase();
    panel.querySelectorAll(".ai-history-row").forEach(row => { row.hidden = query !== "" && !row.textContent.toLowerCase().includes(query); });
  };
  document.querySelectorAll("[data-open-ai-run]").forEach(button => button.onclick = () => openSavedAiRun(button, vacancy, view, panel));
  document.querySelector("#ai-form").onsubmit = async event => {
    event.preventDefault();
    const aiForm = event.currentTarget;
    const button = aiForm.querySelector("button[type=submit]");
    const errorEl = panel.querySelector("#ai-error");
    errorEl.textContent = "";
    await runAction(button, async () => {
      button.textContent = "Codex is working…";
      const payload = Object.fromEntries(new FormData(aiForm));
      const run = await api(`/api/vacancies/${vacancy.id}/ai-runs`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (isCurrentView(view)) {
        if (run.status === "failed") {
          errorEl.textContent = run.error || "Codex could not complete this request.";
        } else {
          panel.querySelector("#ai-result").innerHTML = `<p class="success-message">Codex response saved below. Open it when you are ready to review.</p>`;
          const historyList = panel.querySelector("#ai-history-list");
          if (historyList) {
            historyList.querySelector(".muted")?.remove();
            historyList.insertAdjacentHTML("afterbegin", aiHistoryItem({ ...run, action: run.action || payload.action, prompt: payload.prompt, model: run.model || payload.model, reasoning_effort: run.reasoning_effort || payload.reasoning_effort, response_language: run.response_language || payload.response_language }));
            const savedButton = historyList.querySelector(`[data-open-ai-run="${run.id}"]`);
            if (savedButton) savedButton.onclick = () => openSavedAiRun(savedButton, vacancy, view, panel);
          }
          if (run.ai_match_percent != null) { await loadVacancies(); state.selected = state.vacancies.find(item => item.id === vacancy.id) || state.selected; toast("AI match score updated"); }
          toast("Codex response received");
        }
      }
    }, errorEl, view);
  };
}
