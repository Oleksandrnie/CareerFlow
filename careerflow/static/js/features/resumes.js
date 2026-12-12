// features / resumes: classic script; dependencies and order are declared in index.html.
function resumeOrigin(item) {
  if (item.source_deleted_at) return "Source version deleted";
  if (!item.source_resume_id || !item.source_kind || !item.source_version) return "Created independently";
  return `Based on ${item.source_kind === "master" ? "Master Resume" : "Vacancy Resume"} v${item.source_version}`;
}

function resumeDisplayTitle(item) {
  if (item.kind === "master") return item.label?.trim() || translateText("Master Resume");
  return "Vacancy Resume";
}

function resumeVersionLabel(version) {
  return `${translateText("Version")} ${version}`;
}

function resumePreviewTitle(item) {
  if (item.kind === "master") return `${resumeDisplayTitle(item)} · ${resumeVersionLabel(item.version)}`;
  return `${resumeDisplayTitle(item)} v${item.version}`;
}

function resumeItem(item, { masterWorkspace = false } = {}) {
  const title = masterWorkspace && item.kind === "master"
    ? resumeDisplayTitle(item)
    : `${resumeDisplayTitle(item)} v${item.version}`;
  const metadata = masterWorkspace && item.kind === "master"
    ? `${resumeVersionLabel(item.version)} · ${new Date(item.created_at + "Z").toLocaleString()}`
    : `${item.label || "No label"} · ${new Date(item.created_at + "Z").toLocaleString()}`;
  return `<article class="item-row resume-version-row"><div><strong>${escapeHtml(title)}</strong><p class="muted">${escapeHtml(metadata)}</p><p class="muted resume-origin">${escapeHtml(resumeOrigin(item))}</p></div><div class="actions"><button class="secondary" type="button" data-preview-resume="${item.id}">Preview</button><button class="secondary" type="button" data-use-resume="${item.id}">${masterWorkspace ? "Create next version" : "Create new version from this"}</button><a class="secondary link-button" href="/api/resumes/${item.id}/markdown" download>Download Markdown</a>${item.original_filename ? `<a class="secondary link-button" href="/api/resumes/${item.id}/download" download>Download original</a>` : ""}${item.is_submitted ? `<span class="badge success">Submitted</span>` : item.kind === "vacancy" ? `<button class="secondary" type="button" data-submit-resume="${item.id}">Mark submitted</button>` : ""}<button class="danger" type="button" data-delete-resume="${item.id}">Delete</button></div></article>`;
}

function bindResumeDelete(panel, refresh, viewCheck, view = null) {
  document.querySelectorAll("[data-delete-resume]").forEach(button => button.onclick = () => runAction(button, async () => {
    if (!window.confirm("Permanently delete this resume version? Its stored text and original files will be permanently removed. ATS history and existing copied child versions will remain, and any submitted marker will be cleared. Saved AI/Codex run history and copies already returned or exported outside CareerFlow are not scrubbed automatically.")) return;
    await api(`/api/resumes/${button.dataset.deleteResume}`, { method: "DELETE" });
    if (viewCheck()) { toast("Resume version deleted"); await refresh(); }
  }, null, view));
}

function bindResumePreview(panel, viewCheck) {
  document.querySelectorAll("[data-preview-resume]").forEach(button => button.onclick = () => runAction(button, async () => {
    const resume = await api(`/api/resumes/${button.dataset.previewResume}`);
    if (!viewCheck()) return;
    panel.querySelector("#resume-preview").innerHTML = `<hr><h4>${escapeHtml(resumePreviewTitle(resume))}</h4><div class="markdown-preview">${renderSafeMarkdown(resume.content_text)}</div>`;
  }));
}

function fillResumeDraft(panel, resume, label) {
  const resumeForm = panel.querySelector("#resume-form");
  const textArea = resumeForm.querySelector("textarea[name=text]");
  textArea.value = resume.content_text;
  resumeForm.querySelector("input[name=file]").value = "";
  resumeForm.querySelector("input[name=label]").value = label;
  resumeForm.querySelector("input[name=source_resume_id]").value = resume.id;
  textArea.focus();
}

async function renderMasterResume() {
  setSection("master-resume");
  state.selected = null;
  state.activeTab = "Master Resume";
  state.selectionEpoch++;
  const epoch = ++state.viewEpoch;
  workspace.innerHTML = `<p class="muted">Loading Master Resume versions…</p>`;
  try {
    const masters = await api("/api/resumes?kind=master");
    if (!isCurrentMasterView(epoch)) return;
    workspace.innerHTML = `<div class="standalone-head"><div><p class="eyebrow">GLOBAL IMMUTABLE LIBRARY</p><h2>Master Resume</h2><p class="muted">Create a new version whenever your canonical resume changes.</p></div></div>
      <section class="panel master-panel"><div class="section-head master-list-head"><h3>Resume list</h3><button class="primary" type="button" id="open-master-resume-dialog">Add resume</button></div><div class="item-list">${masters.length ? masters.map(item => resumeItem(item, { masterWorkspace: true })).join("") : `<div class="empty-inline"><h3>Create a Master Resume version</h3><p>Upload PDF, DOCX, TXT, or MD, or paste Markdown. Existing history is retained when prior versions are deleted.</p></div>`}</div>
      <div id="resume-preview" aria-live="polite"></div></section>
      <dialog id="master-resume-dialog" aria-labelledby="master-resume-dialog-title"><form id="resume-form" class="stack"><div class="dialog-head"><div><p class="eyebrow">MASTER RESUME</p><h2 id="master-resume-dialog-title">${masters.length ? "Create a new version" : "Create a version"}</h2></div><button type="button" class="icon-button" data-close-master-resume aria-label="Close">×</button></div><input type="hidden" name="source_resume_id"><label>Resume name<input name="label" placeholder="e.g. Product Manager CV"></label><label>Resume file (PDF, DOCX, TXT, MD)<input name="file" type="file" accept=".pdf,.docx,.txt,.md"></label><label>Or edit Markdown<textarea name="text" rows="14"></textarea></label><p class="error" id="resume-error"></p><div class="dialog-actions"><button class="secondary" type="button" data-close-master-resume>Cancel</button><button class="primary" type="submit">Save Master Resume version</button></div></form></dialog>`;
    const panel = workspace.querySelector?.(".master-panel") || workspace;
    const resumeDialog = workspace.querySelector("#master-resume-dialog");
    const resumeForm = workspace.querySelector("#resume-form");
    const isCurrent = () => isCurrentMasterView(epoch);
    bindResumePreview(panel, isCurrent);
    bindResumeDelete(panel, renderMasterResume, isCurrent);
    const openResumeDialog = () => {
      resumeDialog.showModal();
    };
    workspace.querySelector("#open-master-resume-dialog").onclick = () => {
      resumeForm.reset();
      resumeForm.querySelector("input[name=source_resume_id]").value = "";
      openResumeDialog();
    };
    workspace.querySelectorAll?.("[data-close-master-resume]").forEach(button => button.onclick = () => resumeDialog.close());
    document.querySelectorAll("[data-use-resume]").forEach(button => button.onclick = () => runAction(button, async () => {
      const resume = await api(`/api/resumes/${button.dataset.useResume}`);
      if (!isCurrent()) return;
      fillResumeDraft(workspace, resume, `Based on Master Resume v${resume.version}`);
      resumeForm.querySelector("input[name=source_resume_id]").value = String(resume.id ?? button.dataset.useResume);
      openResumeDialog();
      toast("Master Resume copied into an editable new-version draft.");
    }));
    resumeForm.onsubmit = async event => {
      event.preventDefault();
      const submittedForm = event.currentTarget;
      await runAction(submittedForm.querySelector("button[type=submit]"), async () => {
        const formData = new FormData(submittedForm);
        formData.append("kind", "master");
        if (!formData.get("source_resume_id")) formData.delete?.("source_resume_id");
        await api("/api/resumes", { method: "POST", body: formData });
        if (isCurrent()) { toast("Master Resume version created"); await renderMasterResume(); }
      }, workspace.querySelector("#resume-error"));
    };
  } catch (error) {
    if (isCurrentMasterView(epoch)) workspace.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`;
  }
}

async function renderResumes(vacancy, view = null) {
  const panel = document.querySelector("#content-panel");
  panel.innerHTML = `<p class="muted">Loading resume versions…</p>`;
  try {
    const [masters, versions] = await Promise.all([
      api("/api/resumes?kind=master"),
      api(`/api/resumes?kind=vacancy&vacancy_id=${vacancy.id}`),
    ]);
    if (!isCurrentView(view)) return;
    panel.innerHTML = `<div class="section-head"><div><p class="eyebrow">VACANCY-SPECIFIC HISTORY</p><h3>Resume versions for this vacancy</h3></div></div>
      <div class="item-list">${versions.length ? versions.map(item => resumeItem(item)).join("") : `<p class="muted">No vacancy-specific versions yet.</p>`}</div><div id="resume-preview" aria-live="polite"></div><hr>
      <div class="source-picker"><h4>Create from Master Resume</h4>${masters.length ? `<div class="inline-form"><select id="master-source">${masters.map(item => `<option value="${item.id}">Master Resume v${item.version} — ${escapeHtml(item.label || "Untitled")}</option>`).join("")}</select><button class="secondary" type="button" id="create-from-master">Copy into draft</button></div>` : `<p class="muted">No Master Resume exists yet. <button class="text-button" type="button" data-go-master>Create one in the Master Resume section.</button></p>`}</div>
      <hr><h4>Add a vacancy-specific version</h4><form id="resume-form" class="stack"><input type="hidden" name="source_resume_id"><label>Version name<input name="label" placeholder="e.g. Backend-focused"></label><label>Resume file (PDF, DOCX, TXT, MD)<input name="file" type="file" accept=".pdf,.docx,.txt,.md"></label><label>Or edit Markdown<textarea name="text" rows="12"></textarea></label><p class="error" id="resume-error"></p><button class="primary" type="submit">Save vacancy resume version</button></form>`;
    const isCurrent = () => isCurrentView(view);
    bindResumePreview(panel, isCurrent);
    bindResumeDelete(panel, () => renderResumes(vacancy, view), isCurrent, view);
    document.querySelectorAll("[data-use-resume]").forEach(button => button.onclick = () => runAction(button, async () => {
      const resume = await api(`/api/resumes/${button.dataset.useResume}`);
      if (!isCurrent()) return;
      fillResumeDraft(panel, resume, `Based on Vacancy Resume v${resume.version}`);
      toast("Stored Markdown copied into the new-version draft.");
    }, null, view));
    const createFromMaster = panel.querySelector("#create-from-master");
    if (createFromMaster) createFromMaster.onclick = () => runAction(createFromMaster, async () => {
      const resume = await api(`/api/resumes/${panel.querySelector("#master-source").value}`);
      if (!isCurrent()) return;
      fillResumeDraft(panel, resume, `Based on Master Resume v${resume.version}`);
      toast("Master Resume copied into an editable draft. No AI generation was run.");
    }, null, view);
    const goMaster = panel.querySelector("[data-go-master]");
    if (goMaster) goMaster.onclick = () => renderMasterResume();
    panel.querySelector("#resume-form").onsubmit = async event => {
      event.preventDefault();
      const resumeForm = event.currentTarget;
      await runAction(resumeForm.querySelector("button[type=submit]"), async () => {
        const formData = new FormData(resumeForm);
        formData.append("kind", "vacancy");
        formData.append("vacancy_id", vacancy.id);
        if (!formData.get("source_resume_id")) formData.delete?.("source_resume_id");
        await api("/api/resumes", { method: "POST", body: formData });
        if (isCurrent()) { toast("Vacancy resume version created"); await renderResumes(vacancy, view); }
      }, panel.querySelector("#resume-error"), view);
    };
    const pendingDraft = state.pendingResumeDraft;
    if (pendingDraft?.vacancyId === vacancy.id) {
      fillResumeDraft(panel, {
        id: pendingDraft.sourceResumeId,
        content_text: pendingDraft.contentText,
      }, "AI tailored resume draft");
      state.pendingResumeDraft = null;
      toast("Tailored resume copied into an editable draft. Review it before saving a new version.");
    }
    document.querySelectorAll("[data-submit-resume]").forEach(button => button.onclick = () => runAction(button, async () => {
      await api(`/api/resumes/${button.dataset.submitResume}/submit`, { method: "POST" });
      if (isCurrent()) { toast("Submitted version recorded"); await renderResumes(vacancy, view); }
    }, null, view));
  } catch (error) { if (isCurrentView(view)) panel.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`; }
}
