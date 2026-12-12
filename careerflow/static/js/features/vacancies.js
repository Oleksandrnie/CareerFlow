// features / vacancies: classic script; dependencies and order are declared in index.html.
async function showVacancies() {
  const returningFromAnotherSection = state.section !== "vacancies";
  const rememberedVacancy = state.lastSelectedVacancy;
  const rememberedTab = state.lastSelectedVacancyTab;
  setSection("vacancies");
  state.viewEpoch++;
  if (returningFromAnotherSection && rememberedVacancy) {
    state.selected = rememberedVacancy;
    renderVacancy(rememberedVacancy);
    if (VACANCY_TABS.includes(rememberedTab) && rememberedTab !== "Overview") {
      await openTab(rememberedTab, rememberedVacancy);
    }
  } else if (state.selected) {
    renderEmpty();
  }
  else renderEmpty();
}

async function loadVacancies() {
  const epoch = ++state.listEpoch;
  const archived = archivedToggle.checked;
  const selectionEpoch = state.selectionEpoch;
  const vacancies = await api(`/api/vacancies?archived=${archived}`);
  if (epoch !== state.listEpoch || archived !== archivedToggle.checked) return;
  state.vacancies = vacancies;
  renderList();
  if (!state.selected && state.pendingVacancyId && state.section === "vacancies") {
    const restoreId = state.pendingVacancyId;
    const restoreTab = state.pendingVacancyTab;
    state.pendingVacancyId = null;
    state.pendingVacancyTab = null;
    const restoreEpoch = ++state.selectionEpoch;
    if (state.vacancies.some(item => item.id === restoreId)) {
      try {
        const vacancy = await api(`/api/vacancies/${restoreId}`);
        if (restoreEpoch === state.selectionEpoch && state.section === "vacancies" && !state.selected) {
          renderVacancy(vacancy);
          if (VACANCY_TABS.includes(restoreTab) && restoreTab !== "Overview") await openTab(restoreTab, vacancy);
        }
      } catch (_) { clearSavedVacancyNavigation(); }
    } else {
      clearSavedVacancyNavigation();
    }
  }
  if (state.selected && selectionEpoch === state.selectionEpoch) {
    const current = state.vacancies.find(item => item.id === state.selected.id);
    if (!current) { state.selected = null; state.lastSelectedVacancy = null; state.lastSelectedVacancyTab = null; renderEmpty(); }
  }
}

function renderList() {
  if (!state.vacancies.length) {
    listEl.innerHTML = `<p class="muted">${archivedToggle.checked ? "No archived vacancies." : "No vacancies yet."}</p>`;
    return;
  }
    listEl.innerHTML = state.vacancies.map(item => `
      <button class="vacancy-card ${state.selected?.id === item.id ? "active" : ""}" data-id="${item.id}" aria-pressed="${state.selected?.id === item.id}">
      <strong class="vacancy-title" title="${escapeAttr(item.title)}">${escapeHtml(compactVacancyTitle(item.title))}</strong>
      <span>${escapeHtml(item.company || "Company not set")}</span>
      <span class="vacancy-meta">${escapeHtml(item.salary || "Salary not specified")} · Added ${new Date(`${item.created_at}Z`).toLocaleDateString()}</span>
      <span class="vacancy-summary">${escapeHtml(item.summary || "No summary yet")}</span>
      <span class="card-meta"><span class="badge ${statusTone(item.status)}">${escapeHtml(item.status)}</span><span class="score-group"><span title="Heuristic ATS text-match score, not a probability of getting the job">${item.match_percent == null ? "—" : `ATS ${item.match_percent}%`}</span>${item.ai_match_percent == null ? "" : `<span title="AI resume-to-vacancy score">AI ${item.ai_match_percent}%</span>`}</span></span>
    </button>`).join("");
}

function compactVacancyTitle(title) {
  return String(title || "").trim();
}

function statusTone(status) {
  return ({ Saved: "status-saved", Applied: "status-applied", Interview: "status-interview", Waiting: "status-waiting", Offer: "status-offer", Rejected: "status-rejected" })[status] || "status-neutral";
}

function renderEmpty({ preserveSidebar = false } = {}) {
  const keepSidebarOpen = preserveSidebar && state.sidebarOpen;
  state.selected = null;
  state.lastSelectedVacancy = null;
  state.lastSelectedVacancyTab = null;
  state.pendingVacancyId = null;
  state.pendingVacancyTab = null;
  setSection("vacancies");
  clearSavedVacancyNavigation();
  state.activeTab = null;
  state.viewEpoch++;
  state.selectionEpoch++;
  workspace.innerHTML = `<div class="empty-state"><span class="empty-icon">↗</span><h2>Build your job-search workspace</h2><p>Add a vacancy by pasting its text or dropping a TXT, HTML, PDF, or DOCX file.</p><button class="primary" data-open-import>Add your first vacancy</button></div>`;
  if (keepSidebarOpen) setSidebarOpen(true);
}

const STAGES = ["Saved", "Applied", "Interview", "Waiting", "Offer", "Rejected"];

function stageBar(vacancy, interviewCount = state.interviewCounts.get(vacancy.id) ?? 0) {
  return `<div class="stage-scroll" role="group" aria-label="Vacancy stage"><div class="stage-bar">${STAGES.map(status => `<button type="button" class="stage-step ${status === vacancy.status ? "active" : ""}" data-stage="${status}" aria-pressed="${status === vacancy.status}">${status === "Interview" ? `Interview · <span data-interview-count>${interviewCount}</span>` : status}</button>`).join("")}</div></div>`;
}

function bindStageBar(vacancy) {
  document.querySelectorAll("[data-stage]").forEach(button => {
    button.onclick = async () => {
      if (button.dataset.stage === vacancy.status || button.disabled) return;
      const buttons = [...document.querySelectorAll("[data-stage]")];
      const previous = vacancy.status;
      buttons.forEach(item => {
        item.disabled = true;
        item.classList.toggle("active", item.dataset.stage === button.dataset.stage);
        item.setAttribute?.("aria-pressed", String(item.dataset.stage === button.dataset.stage));
      });
      try {
        const updated = await api(`/api/vacancies/${vacancy.id}/status`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: button.dataset.stage }),
        });
        [vacancy, state.selected, state.lastSelectedVacancy, ...state.vacancies]
          .forEach(item => { if (item?.id === updated.id) Object.assign(item, updated); });
        document.querySelectorAll(".vacancy-card").forEach(card => {
          if (String(card.dataset.id) !== String(updated.id)) return;
          const statusChip = card.querySelector(".card-meta .badge");
          if (statusChip) {
            statusChip.className = `badge ${statusTone(updated.status)}`;
            statusChip.textContent = updated.status;
          }
        });
        if (state.section === "vacancies" && state.selected?.id === updated.id) {
          document.querySelectorAll("[data-stage]").forEach(item => {
            const isActive = item.dataset.stage === updated.status;
            item.classList.toggle("active", isActive);
            item.setAttribute?.("aria-pressed", String(isActive));
          });
          const statusBadge = document.querySelector(".workspace-status");
          if (statusBadge) {
            statusBadge.className = `workspace-status badge ${statusTone(updated.status)}`;
            statusBadge.textContent = updated.status;
          }
        }
        toast(`Status changed to ${updated.status}`);
      } catch (error) {
        buttons.forEach(item => {
          item.classList.toggle("active", item.dataset.stage === previous);
          item.setAttribute?.("aria-pressed", String(item.dataset.stage === previous));
        });
        showError(error);
      } finally {
        buttons.forEach(item => { item.disabled = false; });
      }
    };
  });
}

function interviewCountEpoch(vacancyId) {
  return state.interviewCountEpochs.get(vacancyId) || 0;
}

function updateInterviewCount(vacancyId, count, epoch = interviewCountEpoch(vacancyId)) {
  if (interviewCountEpoch(vacancyId) !== epoch) return;
  state.interviewCounts.set(vacancyId, count);
  if (state.section !== "vacancies" || state.selected?.id !== vacancyId) return;
  const counter = document.querySelector("[data-interview-count]");
  if (counter) counter.textContent = String(count);
}

function invalidateInterviewCount(vacancyId) {
  const epoch = interviewCountEpoch(vacancyId) + 1;
  state.interviewCountEpochs.set(vacancyId, epoch);
  state.interviewRequests.delete(vacancyId);
  return epoch;
}

function loadInterviews(vacancyId) {
  const epoch = interviewCountEpoch(vacancyId);
  const current = state.interviewRequests.get(vacancyId);
  if (current?.epoch === epoch) return current.promise;

  const request = { epoch, promise: null };
  request.promise = api(`/api/vacancies/${vacancyId}/interviews`)
    .then(interviews => {
      updateInterviewCount(vacancyId, interviews.length, epoch);
      return interviews;
    })
    .finally(() => {
      if (state.interviewRequests.get(vacancyId) === request) state.interviewRequests.delete(vacancyId);
    });
  state.interviewRequests.set(vacancyId, request);
  return request.promise;
}

async function refreshInterviewCount(vacancy) {
  try {
    await loadInterviews(vacancy.id);
  } catch (error) { /* The stage remains usable if the count cannot be refreshed. */ }
}

function renderVacancy(vacancy) {
  state.selected = vacancy;
  state.lastSelectedVacancy = vacancy;
  state.lastSelectedVacancyTab = "Overview";
  setSection("vacancies");
  state.selectionEpoch++;
  state.viewEpoch++;
  state.activeTab = "Overview";
  saveVacancyNavigation(vacancy.id, "Overview");
  renderList();
  workspace.innerHTML = `
    <div class="workspace-head">
      <div><p class="workspace-status badge ${statusTone(vacancy.status)}">${escapeHtml(vacancy.status)}</p><h2 class="vacancy-title" tabindex="-1">${escapeHtml(compactVacancyTitle(vacancy.title))}</h2><p class="muted">${escapeHtml(vacancy.company || "Company not set")} · Added ${new Date(vacancy.created_at + "Z").toLocaleDateString()}</p></div>
      <div class="actions"><button id="export-report" class="secondary">Export .md</button><button id="edit-overview" class="secondary">Edit</button><button id="archive-vacancy" class="secondary">${vacancy.archived_at ? "Restore" : "Archive"}</button><button id="delete-vacancy" class="danger">Delete</button></div>
    </div>
    ${stageBar(vacancy)}
    <nav class="tabs" aria-label="Vacancy sections">${VACANCY_TABS.map((tab, i) => `<button class="tab ${i === 0 ? "active" : ""}" data-tab="${tab}"${i === 0 ? ' aria-current="page"' : ""}>${tab}</button>`).join("")}</nav>
    <section class="panel" id="content-panel" aria-live="polite"></section>`;
  document.querySelector("#edit-overview").onclick = () => renderEdit(vacancy);
  document.querySelector("#archive-vacancy").onclick = event => runAction(event.currentTarget, () => toggleArchive(vacancy));
  document.querySelector("#delete-vacancy").onclick = event => runAction(event.currentTarget, () => removeVacancy(vacancy));
  document.querySelector("#export-report").onclick = () => exportReport(vacancy);
  bindStageBar(vacancy);
  document.querySelectorAll("[data-tab]").forEach(button => button.onclick = () => openTab(button.dataset.tab, vacancy));
  renderOverview(vacancy);
  refreshInterviewCount(vacancy);
}

function activateTab(name) {
  document.querySelectorAll("[data-tab]").forEach(button => {
    const isCurrent = button.dataset.tab === name;
    button.classList.toggle("active", isCurrent);
    if (isCurrent) button.setAttribute?.("aria-current", "page");
    else button.removeAttribute?.("aria-current");
  });
}

async function openTab(name, vacancy) {
  if (state.selected?.id !== vacancy.id) return;
  state.activeTab = name;
  state.lastSelectedVacancyTab = name;
  saveVacancyNavigation(vacancy.id, name);
  state.viewEpoch++;
  const view = currentView(vacancy, name);
  activateTab(name);
  try {
    if (name === "Overview") renderOverview(vacancy);
    if (name === "Resume") await renderResumes(vacancy, view);
    if (name === "ATS") await renderAts(vacancy, view);
    if (name === "Timeline") await renderTimeline(vacancy, view);
    if (name === "Notes") await renderNotes(vacancy, view);
    if (name === "Files") await renderFiles(vacancy, view);
    if (name === "AI / Codex") await renderAi(vacancy, view);
  } catch (error) {
    if (isCurrentView(view)) view.panel.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`;
  }
}

function renderOverview(vacancy) {
  const panel = document.querySelector("#content-panel");
  const source = String(vacancy.source || "").trim();
  const sourceIsUrl = /^https?:\/\//i.test(source);
  const sourceValue = sourceIsUrl
    ? `<a class="source-link" href="${escapeAttr(source)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source)}</a>`
    : escapeHtml(source || vacancy.source_type || translateText("Not specified"));
  panel.innerHTML = `
    <div class="form-grid overview-meta"><div><p class="eyebrow">SALARY</p><p>${escapeHtml(vacancy.salary || "Not specified")}</p></div><div><p class="eyebrow">SOURCE</p><p>${sourceValue}</p></div></div>
    <h3>Summary</h3><p>${escapeHtml(vacancy.summary || "No summary")}</p>
    <div class="section-head description-head"><div class="description-intro"><h3>Confirmed vacancy description</h3><p class="muted">Used for ATS and Codex context. The original import remains preserved.</p></div><label class="check-row description-codex-toggle"><input id="review-cleaning-codex" type="checkbox"><span class="check-row-label">Use Codex for this review</span><span class="muted">Only when selected; vacancy text will be sent to the local Codex CLI.</span></label><button class="secondary description-clean-action" id="review-cleaning">Clean description</button></div>
    <div class="overview-text">${escapeHtml(vacancy.description)}</div><div id="cleaning-review" aria-live="polite"></div>`;
  panel.querySelector("#review-cleaning").onclick = () => renderExistingDescriptionReview(vacancy);
}

function renderEdit(vacancy) {
  state.activeTab = "Overview";
  state.viewEpoch++;
  const view = currentView(vacancy, "Overview");
  activateTab("Overview");
  document.querySelector("#content-panel").innerHTML = `
    <form id="edit-form" class="form-grid">
      <label>Title<input name="title" value="${escapeAttr(vacancy.title)}" required></label>
      <label>Company<input name="company" value="${escapeAttr(vacancy.company)}"></label>
      <label>Salary<input name="salary" value="${escapeAttr(vacancy.salary)}"></label>
      <label>Source<input name="source" value="${escapeAttr(vacancy.source)}"></label>
      <label style="grid-column:1/-1">Summary<textarea name="summary" rows="3">${escapeHtml(vacancy.summary)}</textarea></label>
      <label style="grid-column:1/-1">Description<textarea name="description" rows="14" required>${escapeHtml(vacancy.description)}</textarea></label>
      <div class="actions"><button class="primary" type="submit">Save changes</button><button class="secondary" type="button" id="cancel-edit">Cancel</button></div>
    </form>`;
  document.querySelector("#cancel-edit").onclick = () => openTab("Overview", vacancy);
  document.querySelector("#edit-form").onsubmit = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector("button[type=submit]");
    await runAction(button, async () => {
      const payload = Object.fromEntries(new FormData(form));
      const updated = await api(`/api/vacancies/${vacancy.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      await loadVacancies();
      if (isCurrentView(view)) renderVacancy(updated);
      toast("Vacancy updated");
    }, null, view);
  };
}

async function toggleArchive(vacancy) {
  const selectionEpoch = state.selectionEpoch;
  const action = vacancy.archived_at ? "restore" : "archive";
  await api(`/api/vacancies/${vacancy.id}/${action}`, { method: "POST" });
  if (selectionEpoch === state.selectionEpoch && state.selected?.id === vacancy.id) renderEmpty();
  await loadVacancies();
  toast(action === "archive" ? "Vacancy archived" : "Vacancy restored");
}

function chooseVacancyDeletionPolicy(resumeCount) {
  return new Promise(resolve => {
    const message = deleteVacancyDialog.querySelector("#delete-vacancy-message");
    const error = deleteVacancyDialog.querySelector("#delete-vacancy-error");
    const cancel = deleteVacancyDialog.querySelector("[data-delete-vacancy-cancel]");
    const keep = deleteVacancyDialog.querySelector("[data-delete-vacancy-keep]");
    const removeAll = deleteVacancyDialog.querySelector("[data-delete-vacancy-all]");
    let settled = false;
    const finish = policy => {
      if (settled) return;
      settled = true;
      deleteVacancyDialog.close();
      resolve(policy);
    };
    error.textContent = "";
    keep.hidden = resumeCount === 0;
    removeAll.textContent = translateText(resumeCount ? "Delete vacancy and CVs" : "Delete vacancy");
    message.textContent = resumeCount
      ? `${translateText("This vacancy has")} ${resumeCount} ${translateText("CV version(s). Choose whether to preserve them in the Master Resume library or delete them.")}`
      : translateText("This permanently deletes the vacancy, its history, and stored files.");
    cancel.onclick = () => finish(null);
    keep.onclick = () => finish("preserve_resumes");
    removeAll.onclick = () => finish("delete_all");
    deleteVacancyDialog.oncancel = event => { event.preventDefault(); finish(null); };
    deleteVacancyDialog.showModal();
  });
}

async function removeVacancy(vacancy) {
  const selectionEpoch = state.selectionEpoch;
  const versions = await api(`/api/resumes?kind=vacancy&vacancy_id=${vacancy.id}`);
  if (selectionEpoch !== state.selectionEpoch || state.selected?.id !== vacancy.id) return;
  const policy = await chooseVacancyDeletionPolicy(versions.length);
  if (!policy) { toast("Deletion cancelled"); return; }
  await api(`/api/vacancies/${vacancy.id}?resume_policy=${policy}`, { method: "DELETE" });
  if (selectionEpoch === state.selectionEpoch && state.selected?.id === vacancy.id) renderEmpty();
  await loadVacancies();
  toast("Vacancy deleted");
}
