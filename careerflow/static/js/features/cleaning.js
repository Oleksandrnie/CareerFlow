// features / cleaning: classic script; dependencies and order are declared in index.html.
function renderCleaningReview(preview, errorId) {
  const removed = preview.removed_blocks || [];
  const uncertain = preview.uncertain_blocks || [];
  const diagnostics = preview.diagnostics || {};
  const codexProfile = diagnostics.codex_model
    ? ` <code>${escapeHtml(diagnostics.codex_model)} / ${escapeHtml(diagnostics.codex_effort || "unknown")}</code>`
    : "";
  const classificationNotice = diagnostics.classification_source === "codex"
    ? `<div class="callout"><span>Codex classification completed successfully.</span>${codexProfile}</div>`
    : diagnostics.codex_requested && diagnostics.fallback_used
      ? `<div class="callout"><span>${escapeHtml((preview.warnings || [])[0] || "Codex classification failed; local rules were used. Review uncertain blocks before confirmation.")}</span>${codexProfile}</div>`
      : "";
  const extracted = preview.extracted_fields || {};
  const extractedDetails = [
    extracted.title,
    extracted.company,
    extracted.salary,
    extracted.date_posted ? `${translateText("Posted")}: ${extracted.date_posted}` : "",
    Array.isArray(extracted.locations) && extracted.locations.length ? `${translateText("Locations")}: ${extracted.locations.join(", ")}` : "",
  ].filter(Boolean);
  const extractionNotice = extractedDetails.length
    ? `<div class="callout"><strong>${translateText("Detected fields")}:</strong> ${escapeHtml(extractedDetails.join(" · "))}</div>`
    : "";
  return `<section class="cleaning-review"><div class="callout">Review the proposed text before confirming. Original vacancy content remains unchanged.</div>
    ${classificationNotice}
    ${extractionNotice}
    <p class="muted">Cleaning method: ${escapeHtml(preview.method || "local")}</p>
    <div class="form-grid"><label>Original imported text<textarea rows="10" readonly>${escapeHtml(preview.raw_description || "")}</textarea></label><label>Cleaned draft (editable)<textarea rows="10" data-cleaned-description>${escapeHtml(preview.description || "")}</textarea></label></div>
    <div class="split-grid"><section><h4>Removed blocks (${removed.length})</h4><ul class="review-list">${removed.length ? removed.map(item => `<li><strong>${escapeHtml(item.text)}</strong><span class="muted">${escapeHtml(item.reason || "Removed")}</span></li>`).join("") : `<li class="muted">Nothing removed</li>`}</ul></section><section><h4>Needs review (${uncertain.length})</h4><ul class="review-list">${uncertain.length ? uncertain.map(item => `<li><strong>${escapeHtml(item.text)}</strong><span class="muted">${escapeHtml(item.reason || "Uncertain")}</span></li>`).join("") : `<li class="muted">No uncertain blocks</li>`}</ul></section></div>
    <p class="error" id="${errorId}"></p><div class="dialog-actions"><button type="button" class="secondary" data-cancel-cleaning>Back</button><button type="button" class="primary" data-confirm-cleaning>Confirm</button></div></section>`;
}

function codexEscalationPrompt(preview) {
  const diagnostics = preview?.diagnostics || {};
  if (!diagnostics.fallback_used || diagnostics.escalation_available !== true || !diagnostics.escalation_model || !diagnostics.escalation_effort) return false;
  const model = `${diagnostics.escalation_model} / ${diagnostics.escalation_effort}`;
  return window.confirm(`${translateText("The primary Codex model could not classify this description.")} ${translateText("Retry once with the stronger model")} ${model}?`);
}

async function retryWithCodexEscalation(preview, request) {
  if (!codexEscalationPrompt(preview)) return preview;
  return request("escalation");
}

async function renderExistingDescriptionReview(vacancy) {
  const panel = document.querySelector("#content-panel");
  const target = panel.querySelector("#cleaning-review");
  const button = panel.querySelector("#review-cleaning");
  if (button.disabled) return;
  button.disabled = true;
  const view = currentView(vacancy, "Overview", panel);
  try {
    const useCodex = panel.querySelector("#review-cleaning-codex").checked;
    const requestPreview = codexProfile => api(`/api/vacancies/${vacancy.id}/description/preview`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ use_codex: useCodex, ...(useCodex ? { codex_profile: codexProfile } : {}) }) });
    const initialPreview = await requestPreview(useCodex ? "primary" : undefined);
    const preview = useCodex ? await retryWithCodexEscalation(initialPreview, profile => requestPreview(profile)) : initialPreview;
    if (!isCurrentView(view)) return;
    target.innerHTML = renderCleaningReview(preview, "cleaning-error");
    target.querySelector("[data-cancel-cleaning]").onclick = () => { target.innerHTML = ""; };
    target.querySelector("[data-confirm-cleaning]").onclick = async event => {
      const confirm = event.currentTarget;
      await runAction(confirm, async () => {
        const description = target.querySelector("[data-cleaned-description]").value;
        const updated = await api(`/api/vacancies/${vacancy.id}/description/apply`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ description, method: preview.method }) });
        await loadVacancies();
        target.innerHTML = "";
        if (isCurrentView(view)) { renderVacancy(updated); toast("Cleaned description confirmed"); }
      }, target.querySelector("#cleaning-error"), view);
    };
  } catch (error) {
    if (isCurrentView(view)) target.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`;
  } finally { if (isCurrentView(view)) button.disabled = false; }
}
