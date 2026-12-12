// features / imports: classic script; dependencies and order are declared in index.html.
function importSignature(data, useCodex) {
  const file = data.get("file");
  return JSON.stringify({
    text: data.get("text") || "",
    file: file?.name ? { name: file.name, size: file.size ?? null, type: file.type || "", lastModified: file.lastModified ?? null } : null,
    url: data.get("url") || "",
    useCodex,
  });
}

function applyImportPreviewFields(preview) {
  for (const name of ["title", "company", "salary", "source"]) {
    const value = preview?.inferred_fields?.[name];
    const input = form.querySelector(`[name="${name}"]`);
    if (input && value && !String(input.value || "").trim()) input.value = value;
  }
}

function resetImportReview() {
  state.importPreview = null;
  delete form.dataset.urlImportToken;
  const review = document.querySelector("#import-review");
  if (review) review.innerHTML = "";
  const submit = form.querySelector("button[type=submit]");
  submit.hidden = false;
  submit.disabled = false;
  submit.textContent = "Review description";
}

function openDialog() { resetImportReview(); dialog.showModal(); }
function closeDialog() { dialog.close(); form.reset(); resetImportReview(); selectedFile.textContent = ""; document.querySelector("#import-error").textContent = ""; }


function bindImportForm() {
  fileInput.onchange = () => { selectedFile.textContent = fileInput.files[0]?.name || ""; };
  form?.querySelector?.('input[name="url"]')?.addEventListener("input", event => {
    const submit = form.querySelector("button[type=submit]");
    if (!state.importPreview) submit.textContent = event.target.value.trim() ? "Parse vacancy" : "Review description";
  });
  for (const eventName of ["dragenter", "dragover"]) dropZone.addEventListener(eventName, event => { event.preventDefault(); dropZone.classList.add("dragging"); });
  for (const eventName of ["dragleave", "drop"]) dropZone.addEventListener(eventName, event => { event.preventDefault(); dropZone.classList.remove("dragging"); });
  dropZone.addEventListener("drop", event => { fileInput.files = event.dataTransfer.files; selectedFile.textContent = fileInput.files[0]?.name || ""; });
  form.onsubmit = async event => {
    event.preventDefault();
    const error = document.querySelector("#import-error");
    const review = document.querySelector("#import-review");
    error.textContent = "";
    const submit = form.querySelector("button[type=submit]");
    if (submit.disabled) return;
    if (state.importPreview) return;
    submit.disabled = true;
    try {
      if (!state.importPreview) {
        submit.textContent = "Preparing preview…";
        const useCodex = form.querySelector('input[name="use_codex"]')?.checked || false;
        const previewData = new FormData(form);
        if (useCodex) previewData.set("use_codex", "true");
        else previewData.delete?.("use_codex");
        if (useCodex) previewData.set("codex_profile", "primary");
        else previewData.delete?.("codex_profile");
        const initialPreview = await api("/api/vacancies/import-preview", { method: "POST", body: previewData });
        const preview = useCodex
          ? await retryWithCodexEscalation(initialPreview, profile => {
            previewData.set("codex_profile", profile);
            return api("/api/vacancies/import-preview", { method: "POST", body: previewData });
          })
          : initialPreview;
        applyImportPreviewFields(preview);
        const snapshot = { preview, input: importSignature(previewData, useCodex) };
        state.importPreview = snapshot;
        if (preview.url_import_token) form.dataset.urlImportToken = preview.url_import_token;
        review.innerHTML = renderCleaningReview(preview, "import-review-error");
        submit.hidden = true;
        const confirm = review.querySelector("[data-confirm-cleaning]");
        confirm.onclick = async () => {
          if (confirm.disabled) return;
          confirm.disabled = true;
          const confirmError = review.querySelector("#import-review-error");
          confirmError.textContent = "";
          try {
            const currentInput = new FormData(form);
            const currentUseCodex = form.querySelector('input[name="use_codex"]')?.checked || false;
            const currentSignature = importSignature(currentInput, currentUseCodex);
            if (currentSignature !== snapshot.input) throw new Error("Import details changed after preview. Go back and review the updated description.");
            const data = currentInput;
            data.delete?.("use_codex");
            data.delete?.("codex_profile");
            data.set("cleaned_description", review.querySelector("[data-cleaned-description]").value);
            data.set("cleaning_method", preview.method);
            if (preview.url_import_token) data.set("url_import_token", preview.url_import_token);
            const vacancy = await api("/api/vacancies", { method: "POST", body: data });
            closeDialog(); await loadVacancies(); renderVacancy(vacancy); toast("Vacancy imported");
          } catch (exception) { confirmError.textContent = exception.message; }
          finally { confirm.disabled = false; }
        };
        review.querySelector("[data-cancel-cleaning]").onclick = resetImportReview;
      }
    } catch (exception) { error.textContent = exception.message; }
    finally { submit.disabled = false; if (!state.importPreview) submit.textContent = "Review description"; }
  };
}
