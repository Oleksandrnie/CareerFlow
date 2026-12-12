// features / tracking: classic script; dependencies and order are declared in index.html.
async function renderTimeline(vacancy, view = null) {
  const panel = document.querySelector("#content-panel");
  const [events, interviews] = await Promise.all([
    api(`/api/vacancies/${vacancy.id}/timeline`),
    loadInterviews(vacancy.id),
  ]);
  if (!isCurrentView(view)) return;
  panel.innerHTML = `<div class="section-head"><div><p class="eyebrow">EVENT LOG</p><h3>Timeline</h3></div></div>
    <div class="split-grid"><section><div class="timeline">${events.map(event => `<article><span></span><div><strong>${escapeHtml(event.title)}</strong><time>${new Date(event.event_at + (event.event_at.includes("T") ? "" : "Z")).toLocaleString()}</time>${event.details ? `<p>${escapeHtml(event.details)}</p>` : ""}</div></article>`).join("")}</div></section>
    <section><h4>Add interview #${interviews.length + 1}</h4><form id="interview-form" class="stack"><label>Date and time<input name="interview_at" type="datetime-local" required></label><label>Type<input name="interview_type" value="Interview" placeholder="HR, Technical, Hiring manager…"></label><label>Notes<textarea name="note" rows="4"></textarea></label><label>Result<input name="result" placeholder="Scheduled, passed, follow-up…"></label><p class="error" id="interview-error"></p><button class="primary" type="submit">Add interview</button></form></section></div>`;
  document.querySelector("#interview-form").onsubmit = async event => {
    event.preventDefault();
    const interviewForm = event.currentTarget;
    const errorTarget = panel.querySelector("#interview-error");
    errorTarget.textContent = "";
    await runAction(interviewForm.querySelector("button[type=submit]"), async () => {
      const payload = Object.fromEntries(new FormData(interviewForm));
      await api(`/api/vacancies/${vacancy.id}/interviews`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const countEpoch = invalidateInterviewCount(vacancy.id);
      updateInterviewCount(vacancy.id, interviews.length + 1, countEpoch);
      const updated = await api(`/api/vacancies/${vacancy.id}`);
      await loadVacancies();
      if (isCurrentView(view)) { renderVacancy(updated); await openTab("Timeline", updated); toast("Interview added"); }
    }, errorTarget, view);
  };
}

async function renderNotes(vacancy, view = null) {
  const panel = document.querySelector("#content-panel");
  const notes = await api(`/api/vacancies/${vacancy.id}/notes`);
  if (!isCurrentView(view)) return;
  panel.innerHTML = `<div class="section-head"><div><p class="eyebrow">DATED NOTES</p><h3>Notes</h3></div></div>
    <form id="note-form" class="stack"><label>New note<textarea name="body" rows="4" placeholder="Interview preparation, company research, impressions…" required></textarea></label><p class="error" id="note-error"></p><button class="primary" type="submit">Add note</button></form><hr>
    <div class="item-list">${notes.length ? notes.map(note => `<form class="note-card" data-note-id="${note.id}"><textarea name="body" rows="4">${escapeHtml(note.body)}</textarea><p class="error" data-note-error></p><div class="card-meta"><time>${new Date(note.created_at + "Z").toLocaleString()}</time><div class="actions"><button class="secondary" type="submit">Save</button><button class="danger" type="button" data-delete-note>Delete</button></div></div></form>`).join("") : `<p class="muted">No notes yet.</p>`}</div>`;
  document.querySelector("#note-form").onsubmit = async event => {
    event.preventDefault();
    const noteForm = event.currentTarget;
    const errorTarget = panel.querySelector("#note-error");
    errorTarget.textContent = "";
    await runAction(noteForm.querySelector("button[type=submit]"), async () => {
      const payload = Object.fromEntries(new FormData(noteForm));
      await api(`/api/vacancies/${vacancy.id}/notes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (isCurrentView(view)) { toast("Note added"); await renderNotes(vacancy, view); }
    }, errorTarget, view);
  };
  document.querySelectorAll(".note-card").forEach(noteForm => {
    const errorTarget = noteForm.querySelector("[data-note-error]");
    noteForm.onsubmit = async event => {
      event.preventDefault();
      errorTarget.textContent = "";
      await runAction(noteForm.querySelector("button[type=submit]"), async () => {
        await api(`/api/vacancies/${vacancy.id}/notes/${noteForm.dataset.noteId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(noteForm))) });
        if (isCurrentView(view)) toast("Note saved");
      }, errorTarget, view);
    };
    noteForm.querySelector("[data-delete-note]").onclick = async event => {
      if (!window.confirm("Delete this note?")) return;
      errorTarget.textContent = "";
      await runAction(event.currentTarget, async () => {
        await api(`/api/vacancies/${vacancy.id}/notes/${noteForm.dataset.noteId}`, { method: "DELETE" });
        if (isCurrentView(view)) { toast("Note deleted"); await renderNotes(vacancy, view); }
      }, errorTarget, view);
    };
  });
}

async function renderFiles(vacancy, view = null) {
  const panel = document.querySelector("#content-panel");
  const attachments = await api(`/api/vacancies/${vacancy.id}/attachments`);
  if (!isCurrentView(view)) return;
  const formatSize = bytes => bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;
  panel.innerHTML = `<div class="section-head"><div><p class="eyebrow">LOCAL STORAGE</p><h3>Files</h3></div></div>
    <form id="attachment-form" class="inline-form"><input name="file" type="file" required><button class="primary" type="submit">Attach file</button></form><p class="error" id="attachment-error"></p><p class="muted file-hint">Up to 100 MB. Audio is stored as-is; automatic transcription is outside the MVP.</p><hr>
    <div class="item-list">${attachments.length ? attachments.map(file => `<article class="item-row"><div><strong>${escapeHtml(file.filename)}</strong><p class="muted">${formatSize(file.size_bytes)} · ${escapeHtml(file.media_type)}</p></div><div class="actions"><a class="secondary link-button" href="/api/vacancies/${vacancy.id}/attachments/${file.id}/download">Download</a><button class="danger" data-delete-file="${file.id}">Delete</button></div></article>`).join("") : `<p class="muted">No attachments yet.</p>`}</div>`;
  document.querySelector("#attachment-form").onsubmit = async event => {
    event.preventDefault();
    const attachmentForm = event.currentTarget;
    const errorTarget = panel.querySelector("#attachment-error");
    errorTarget.textContent = "";
    await runAction(attachmentForm.querySelector("button[type=submit]"), async () => {
      await api(`/api/vacancies/${vacancy.id}/attachments`, { method: "POST", body: new FormData(attachmentForm) });
      if (isCurrentView(view)) { toast("File attached"); await renderFiles(vacancy, view); }
    }, errorTarget, view);
  };
  document.querySelectorAll("[data-delete-file]").forEach(button => button.onclick = async () => {
    if (!window.confirm("Remove this attachment?")) return;
    await runAction(button, async () => {
      await api(`/api/vacancies/${vacancy.id}/attachments/${button.dataset.deleteFile}`, { method: "DELETE" });
      if (isCurrentView(view)) { toast("File removed"); await renderFiles(vacancy, view); }
    }, null, view);
  });
}
