// features / ats: classic script; dependencies and order are declared in index.html.
function atsResult(analysis, vacancy = null) {
  if (!analysis) return "";
  const result = analysis.result;
  const resumeLabel = analysis.resume_kind_at_analysis && analysis.resume_version_at_analysis
    ? `${analysis.resume_kind_at_analysis === "master" ? "Master" : "Vacancy"} Resume v${analysis.resume_version_at_analysis}`
    : "legacy resume version";
  return `<div class="score-row"><div class="score" aria-label="${escapeHtml(translateText("ATS text-match score"))} ${analysis.match_percent}%">${analysis.match_percent}%</div><div><h3>${escapeHtml(translateText(analysis.is_stale ? "Historical ATS text match — rerun analysis" : "ATS text-match score"))}</h3><p class="muted">${escapeHtml(translateText("Analysis #"))}${analysis.id} · ${escapeHtml(translateText(resumeLabel))} (ID ${analysis.resume_version_id})</p>${vacancy?.ai_match_percent != null ? `<p class="score-inline"><strong>AI ${vacancy.ai_match_percent}%</strong> <span class="muted">${escapeHtml(translateText("AI resume-to-vacancy score"))}</span></p>` : ""}<p class="muted">${escapeHtml(translateText("Heuristic comparison of vacancy wording with resume text. It is not a probability of getting the job or a definitive assessment of suitability."))}</p><p class="muted">${escapeHtml(translateText(result.disclaimer || ""))}</p>${analysis.is_stale ? `<p class="error">${escapeHtml(translateText(analysis.resume_deleted ? "The resume version used for this analysis was deleted. This result remains historical; create or select a current resume and run ATS again." : "The confirmed vacancy description changed after this run. This result is historical; run ATS again for a current score."))}</p>` : ""}</div></div>
    <div class="metric-grid"><div><strong>${result.counts.covered}</strong><span>${escapeHtml(translateText("Covered"))}</span></div><div><strong>${result.counts.partial}</strong><span>${escapeHtml(translateText("Partial"))}</span></div><div><strong>${result.counts.missing}</strong><span>${escapeHtml(translateText("Missing"))}</span></div></div>
    <h4>${escapeHtml(translateText("Requirements and evidence"))}</h4><div class="item-list">${result.requirements.map(item => `<article class="requirement ${item.classification}"><span class="badge">${escapeHtml(translateText(item.classification))}</span><strong>${escapeHtml(item.requirement)}</strong><p>${escapeHtml(translateText(item.interpretation || ""))}</p>${item.evidence ? `<blockquote>${escapeHtml(item.evidence)}</blockquote>` : ""}</article>`).join("")}</div>
    <h4>${escapeHtml(translateText("Keywords"))}</h4><div class="tag-list">${result.keywords.map(word => `<span class="tag ${result.covered_keywords.includes(word) ? "hit" : ""}">${escapeHtml(word)}</span>`).join("")}</div>`;
}

function assessmentFormatError(kind) {
  return translateText(kind === "manager_audit"
    ? "Codex returned an invalid format for the resume audit. Try running the audit again."
    : "Codex returned an invalid format for the vacancy match. Try running the match again.");
}

function formatAssessmentObject(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(String(value || "—"))}</p>`;
  const rows = Object.entries(value).map(([key, item]) => {
    const displayed = Array.isArray(item) ? item.join(", ") : item && typeof item === "object" ? [item.line_ref, item.quote].filter(Boolean).join(" — ") : String(item ?? "—");
    return `<div class="assessment-detail"><dt>${escapeHtml(translateText(key))}</dt><dd>${escapeHtml(displayed)}</dd></div>`;
  }).join("");
  return `<section class="assessment-details"><h4>${escapeHtml(label)}</h4><dl>${rows}</dl></section>`;
}

function weightedScoreDetails(result) {
  const weights = result.weighted_sum?.weights;
  if (!weights || typeof weights !== "object") return "";
  const rows = Object.entries(weights).map(([axis, weight]) => `<div class="assessment-weight"><span>${escapeHtml(translateText(axis))}</span><span>${escapeHtml(Number(weight).toFixed(2))} × ${escapeHtml(Number(result.scores?.[axis] ?? 0).toFixed(2))}</span></div>`).join("");
  return `<section class="assessment-details"><h4>${escapeHtml(translateText("Score calculation"))}</h4><div class="assessment-weight-list">${rows}</div><p class="muted">${escapeHtml(translateText("Weighted total"))}: ${escapeHtml(Number(result.weighted_sum.total ?? 0).toFixed(4))}</p></section>`;
}

function assessmentProse(value) {
  const text = String(value ?? "");
  if (!/[A-Za-z]/.test(text) || /[А-Яа-яЁё]/.test(text)) return escapeHtml(text);
  return `<div class="assessment-prose" data-assessment-original="${escapeHtml(text)}">${assessmentProseContent(text)}</div>`;
}

function assessmentProseContent(text) {
  if (state.locale !== "ru") return escapeHtml(text);
  return `<p class="muted">${escapeHtml(translateText("This explanation is in English."))}</p><details class="original-assessment-text"><summary>${escapeHtml(translateText("Show original text"))}</summary><div>${escapeHtml(text)}</div></details>`;
}

function refreshAssessmentProse(root = document) {
  root.querySelectorAll?.(".assessment-prose[data-assessment-original]").forEach(node => {
    node.innerHTML = assessmentProseContent(node.dataset.assessmentOriginal || "");
  });
}

function renderAssessmentResult(assessment) {
  if (assessment.redacted_at) return `<p class="muted">Resume content was deleted; assessment evidence was removed.</p>`;
  const result = assessment.result || {};
  if (result.response_format_error) return `<p class="error">${escapeHtml(assessmentFormatError(assessment.assessment_kind))}</p>`;
  const refs = value => Array.isArray(value) ? value.join(", ") : String(value || "");
  const list = value => Array.isArray(value) && value.length
    ? `<ul>${value.map(item => `<li>${assessmentProse(item)}</li>`).join("")}</ul>`
    : `<p class="muted">—</p>`;
  const summary = result.overall_summary ? assessmentProse(result.overall_summary) : "";
  if (assessment.assessment_kind === "vacancy_match" && Array.isArray(result.requirements)) {
    return `${summary}<div class="item-list">${result.requirements.map(item => {
      const status = item.status || "not_evidenced";
      const statusClass = ({ covered: "covered", partial: "partial", not_evidenced: "missing" })[status] || "";
      return `<article class="requirement ${statusClass}"><span class="badge">${escapeHtml(translateText(status))}</span><strong>${escapeHtml(item.requirement || "Requirement")}</strong>${item.vacancy_quote ? `<blockquote>${escapeHtml(item.vacancy_quote)}</blockquote>` : ""}${assessmentProse(item.explanation || "")}${refs(item.resume_line_refs) ? `<small class="muted">${escapeHtml(translateText("Resume evidence:"))} ${escapeHtml(refs(item.resume_line_refs))}</small>` : ""}</article>`;
    }).join("")}</div><div class="ai-readable-columns"><div><h4>${escapeHtml(translateText("Strengths"))}</h4>${list(result.strengths)}</div><div><h4>${escapeHtml(translateText("Gaps"))}</h4>${list(result.gaps)}</div></div>${Array.isArray(result.limitations) && result.limitations.length ? `<h4>${escapeHtml(translateText("Limitations"))}</h4>${list(result.limitations)}` : ""}`;
  }
  if (assessment.assessment_kind === "manager_audit") {
    const flags = Array.isArray(result.anti_persona_flags) ? result.anti_persona_flags : [];
    const improvements = Array.isArray(result.priority_improvements) ? result.priority_improvements : [];
    const evidence = Array.isArray(result.evidence_review) ? result.evidence_review : [];
    const quickRead = Array.isArray(result.ten_second_read) ? result.ten_second_read : [];
    const family = result.role_family;
    const familyText = family && typeof family === "object"
      ? `${family.claimed_family || "—"} (${family.claimed_grade || "—"}) → ${family.supported_family || "—"} (${family.supported_grade || "—"})${family.mismatch ? " · mismatch" : ""}`
      : String(family || "—");
    const scores = result.scores && typeof result.scores === "object"
      ? Object.entries(result.scores).map(([axis, score]) => `<div><span>${escapeHtml(translateText(axis))}</span><strong>${escapeHtml(Number(score).toFixed(2))}</strong></div>`).join("")
      : "";
    const verdictLabel = item => {
      const candidate = [item?.xyz_verdict, item?.category].find(value => typeof value === "string" && value.trim());
      return translateText(candidate || "evidence");
    };
    const flagRows = flags.map(item => `<article class="item-row"><div><span class="badge">${escapeHtml(translateText(item.status || "unrated"))}</span><strong>${escapeHtml(translateText(item.name || "Check"))}</strong>${assessmentProse(item.explanation || "")}<small class="muted">${escapeHtml(refs(item.line_refs))}</small></div></article>`).join("");
    const evidenceRows = evidence.map(item => `<article class="item-row"><div><strong>${escapeHtml(item.line_ref || "Resume line")} · ${escapeHtml(verdictLabel(item))}</strong><p>${escapeHtml(item.quote || "")}</p><div>${assessmentProse(item.xyz_assessment || "")}${item.attribution ? ` · ${assessmentProse(item.attribution)}` : ""}</div></div></article>`).join("");
    const quickReadRows = quickRead.map(item => `<article class="item-row"><div><strong>${escapeHtml(translateText(item.check || "Check"))}</strong>${assessmentProse(item.result || "")}<small class="muted">${escapeHtml(refs(item.line_refs))}</small></div></article>`).join("");
    const improvementRows = improvements.map(item => `<article class="item-row"><div><div class="assessment-issue">${assessmentProse(item.issue || "Improvement")}</div>${assessmentProse(item.direction || item.recommendation || "")}<small class="muted">${escapeHtml(refs(item.line_refs))}</small></div></article>`).join("");
    return `${summary}<p><strong>${escapeHtml(translateText("Role family"))}:</strong> ${escapeHtml(familyText)}</p>${formatAssessmentObject(result.grade_inflation, translateText("Grade support"))}<h4>${escapeHtml(translateText("Overall resume score"))} · ${escapeHtml(result.overall_score_percent ?? "—")}%</h4>${scores ? `<div class="metric-grid ats-score-grid">${scores}</div>${weightedScoreDetails(result)}` : ""}<h4>${escapeHtml(translateText("Resume risk checks"))}</h4><p class="muted">${escapeHtml(translateText("CLEAR means no signal found; PARTIAL means some evidence or uncertainty; NONE means the signal is not supported. L1, L2, etc. point to numbered lines in the resume text used for this audit."))}</p><div class="item-list">${flagRows}</div><h4>${escapeHtml(translateText("Evidence and achievement review"))}</h4><div class="item-list">${evidenceRows || `<p class="muted">—</p>`}</div><h4>${escapeHtml(translateText("10-second recruiter read"))}</h4><div class="item-list">${quickReadRows}</div><h4>${escapeHtml(translateText("Priority improvements"))}</h4><div class="item-list">${improvementRows || `<p class="muted">—</p>`}</div>${Array.isArray(result.limitations) && result.limitations.length ? `<h4>${escapeHtml(translateText("Limitations"))}</h4>${list(result.limitations)}` : ""}`;
  }
  return `<pre class="ai-response">${escapeHtml(JSON.stringify(result, null, 2))}</pre>`;
}

async function renderAts(vacancy, view = null) {
  const panel = document.querySelector("#content-panel");
  panel.innerHTML = `<p class="muted">Loading ATS workspace…</p>`;
  try {
    const [vacancyVersions, masterVersions, latest] = await Promise.all([
      api(`/api/resumes?kind=vacancy&vacancy_id=${vacancy.id}`),
      api("/api/resumes?kind=master"),
      api(`/api/vacancies/${vacancy.id}/ats`),
    ]);
    if (!isCurrentView(view)) return;
    const versions = [...vacancyVersions, ...masterVersions];
    const selectedResumeId = latest?.resume_version_id || versions[0]?.id;
    let emptyState = "";
    if (!vacancy.description_confirmed_at) {
      emptyState = `<div class="empty-inline"><h3>Review the cleaned vacancy description before running ATS.</h3><button type="button" class="secondary" data-review-description>Review description</button></div>`;
    } else if (!versions.length) {
      emptyState = `<div class="empty-inline"><h3>ATS analysis requires a resume.</h3><p>Create a resume for this vacancy or use a Master Resume version.</p><div class="actions centered"><button type="button" class="secondary" data-open-resume>Create from Master Resume</button><button type="button" class="primary" data-open-resume>Add resume</button></div></div>`;
    } else if (!latest) {
      emptyState = `<div class="empty-inline"><h3>Select a resume version and run ATS analysis.</h3><p>ATS is a local text comparison, not an employer decision and not a Codex analysis.</p></div>`;
    }
    panel.innerHTML = `<div class="section-head ats-head"><div><p class="eyebrow">EVIDENCE-BASED REVIEW</p><h3>ATS and resume review</h3></div>${versions.length ? `<div class="actions"><select id="ats-resume" aria-label="Resume version">${versions.map(item => `<option value="${item.id}" data-resume-kind="${item.kind}" ${item.id === selectedResumeId ? "selected" : ""}>${item.kind === "master" ? "Master Resume" : "Vacancy Resume"} v${item.version} — ${escapeHtml(item.label || "Untitled")}</option>`).join("")}</select><button id="run-ats" class="secondary" ${vacancy.description_confirmed_at ? "" : "disabled"}>${latest?.is_stale ? "Run local comparison again" : "Run local comparison"}</button></div>` : ""}</div><p class="muted">Local keyword coverage is a limited text comparison. Codex review is explicit, uses only the selected resume and confirmed vacancy text for matching, and does not change a resume automatically.</p><p class="error" id="ats-error"></p>${emptyState}<div id="ats-result">${atsResult(latest, vacancy)}</div>${versions.length ? `<section class="ats-manager-review"><h3>Evidence-based Codex review</h3><p>Manager audit checks role clarity, evidence, seniority signals, and common resume risk patterns. Vacancy match cites resume lines against this vacancy. Neither produces a hiring probability.</p><div class="actions"><button class="secondary" type="button" data-run-assessment="manager_audit">Audit this resume</button><button class="primary" type="button" data-run-assessment="vacancy_match" ${vacancy.description_confirmed_at ? "" : "disabled"}>Match against vacancy</button></div><p class="error" id="assessment-error"></p><div id="ats-assessment-history" class="item-list"></div></section>` : ""}`;
    document.querySelectorAll("[data-open-resume]").forEach(button => button.onclick = () => openTab("Resume", vacancy));
    const reviewButton = document.querySelector("[data-review-description]");
    if (reviewButton) reviewButton.onclick = () => openTab("Overview", vacancy);
    const runButton = document.querySelector("#run-ats");
    if (runButton) runButton.onclick = async () => {
      const button = document.querySelector("#run-ats");
      const errorTarget = document.querySelector("#ats-error");
      errorTarget.textContent = "";
      await runAction(button, async () => {
        const resumeId = Number(document.querySelector("#ats-resume").value);
        const analysis = await api(`/api/vacancies/${vacancy.id}/ats`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resume_version_id: resumeId }) });
        await loadVacancies();
        if (isCurrentView(view)) { document.querySelector("#ats-result").innerHTML = atsResult(analysis); toast("ATS analysis completed"); }
      }, errorTarget, view);
    };
    const resumeSelect = panel.querySelector("#ats-resume");
    const assessmentHistory = panel.querySelector("#ats-assessment-history");
    const refreshAssessmentHistory = async () => {
      if (!resumeSelect || !assessmentHistory) return;
      const resumeId = Number(resumeSelect.value);
      const assessments = await api(`/api/ats/assessments?resume_version_id=${resumeId}`);
      if (!isCurrentView(view)) return;
      if (Number(resumeSelect.value) !== resumeId) return;
      assessmentHistory.innerHTML = assessments.length ? assessments.map(item => {
        const title = translateText(item.assessment_kind === "manager_audit" ? "Manager resume audit" : "Vacancy requirement match");
        const vacancyLabel = item.assessment_kind === "vacancy_match"
          ? ` · ${item.vacancy_title ? escapeHtml(item.vacancy_title) : `Vacancy #${item.vacancy_id}`}${item.vacancy_company ? ` — ${escapeHtml(item.vacancy_company)}` : ""}`
          : "";
        return `<article class="ats-assessment"><div class="section-head"><div><strong>${title} · ${escapeHtml(item.model)}</strong><p class="muted">${escapeHtml(translateText(item.resume_kind))} ${escapeHtml(translateText("Resume"))} v${item.resume_version}${vacancyLabel} · ${escapeHtml(translateText(item.locale))} · ${escapeHtml(item.rubric_version)} · ${escapeHtml(item.created_at)}${item.is_stale ? ` · ${escapeHtml(translateText("Historical result; source changed or was deleted"))}` : ""}</p></div></div>${renderAssessmentResult(item)}</article>`;
      }).join("") : `<p class="muted">No Codex assessments for this resume version yet.</p>`;
    };
    if (resumeSelect) {
      resumeSelect.onchange = () => refreshAssessmentHistory().catch(error => { assessmentHistory.textContent = error.message; });
      refreshAssessmentHistory().catch(error => { assessmentHistory.textContent = error.message; });
    }
    panel.querySelectorAll("[data-run-assessment]").forEach(button => {
      button.onclick = async () => {
        const errorTarget = panel.querySelector("#assessment-error");
        errorTarget.textContent = "";
        await runAction(button, async () => {
          const assessment = await api("/api/ats/assessments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              assessment_kind: button.dataset.runAssessment,
              resume_version_id: Number(resumeSelect.value),
              vacancy_id: vacancy.id,
              locale: state.locale,
            }),
          });
          if (!isCurrentView(view)) return;
          await refreshAssessmentHistory();
          if (!isCurrentView(view)) return;
          if (assessment.status === "invalid_response") {
            errorTarget.textContent = assessmentFormatError(button.dataset.runAssessment);
            return;
          }
          if (button.dataset.runAssessment === "vacancy_match") toast("Vacancy review saved as historical assessment");
          else toast("Resume audit saved as historical assessment");
        }, errorTarget, view);
      };
    });
  } catch (error) { if (isCurrentView(view)) panel.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`; }
}
