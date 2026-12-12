// Application composition: dependencies load in index.html order before startup.
bindAppearance();
bindResponsiveSidebar();
bindApplicationEvents();
bindImportForm();
document.addEventListener?.("scroll", updateHeaderOnScroll, { passive: true, capture: true });
if (document.documentElement) document.documentElement.lang = state.locale;
setTheme(state.theme);
if (state.locale === "ru") {
  setLocale("ru");
  applyLocale();
}
setSection("vacancies");
loadVacancies().catch(error => { workspace.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`; });
