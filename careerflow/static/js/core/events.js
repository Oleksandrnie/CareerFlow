// core / events: classic script; dependencies and order are declared in index.html.
function bindApplicationEvents() {
  document.addEventListener("click", async event => {
    if (event.target.closest("[data-close-analytics-help]")) { analyticsHelp?.close(); return; }
    const isCompactViewport = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 900px)").matches;
    if (isCompactViewport && state.sidebarOpen && !event.target.closest("#vacancy-sidebar") && !event.target.closest("#sidebar-toggle")) {
      setSidebarOpen(false);
    }
    if (event.target.closest("#sidebar-toggle")) {
      setSidebarOpen(!state.sidebarOpen);
      return;
    }
    if (event.target.closest("#home-link")) {
      event.preventDefault();
      await showVacancies();
      return;
    }
    const sectionButton = event.target.closest("button[data-section]");
    if (sectionButton) {
      if (sectionButton.dataset.section === "master-resume") await renderMasterResume();
      else if (sectionButton.dataset.section === "analytics") await renderAnalytics();
      else await showVacancies();
      return;
    }
    if (event.target.closest("[data-open-import]")) openDialog();
    if (event.target.closest("[data-close-dialog]")) closeDialog();
    const draftButton = event.target.closest("[data-create-ai-draft]");
    if (draftButton) {
      const vacancy = state.selected;
      if (!vacancy || state.activeTab !== "AI / Codex") return;
      await runAction(draftButton, async () => {
        const run = await api(`/api/vacancies/${vacancy.id}/ai-runs/${draftButton.dataset.createAiDraft}`);
        if (run.status !== "completed" || run.action !== "Create tailored resume" || !run.source_resume_id) {
          throw new Error("This saved response cannot be used as a tailored resume draft.");
        }
        state.pendingResumeDraft = {
          vacancyId: vacancy.id,
          sourceResumeId: run.source_resume_id,
          contentText: run.response,
        };
        await openTab("Resume", vacancy);
      });
      return;
    }
    const savedAiButton = event.target.closest("[data-open-ai-run]");
    if (savedAiButton && typeof savedAiButton.onclick !== "function") {
      const vacancy = state.selected;
      const panel = document.querySelector("#content-panel");
      if (vacancy && panel && state.activeTab === "AI / Codex") {
        openSavedAiRun(savedAiButton, vacancy, currentView(vacancy, "AI / Codex", panel), panel);
        return;
      }
    }
    const card = event.target.closest(".vacancy-card");
    if (card) {
      setSidebarOpen(false);
      const selectionEpoch = ++state.selectionEpoch;
      try {
        const vacancy = await api(`/api/vacancies/${card.dataset.id}`);
        if (selectionEpoch === state.selectionEpoch) {
          renderVacancy(vacancy);
          workspace.querySelector(".workspace-head .vacancy-title")?.focus?.();
        }
      } catch (error) { if (selectionEpoch === state.selectionEpoch) showError(error); }
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && state.sidebarOpen) {
      setSidebarOpen(false);
      sidebarToggle?.focus?.();
    }
  });
  newVacancyButton.onclick = openDialog;
  archivedToggle.onchange = async () => {
    renderEmpty({ preserveSidebar: true });
    try { await loadVacancies(); } catch (error) { showError(error); }
  };
}
