// core / appearance: classic script; dependencies and order are declared in index.html.
let uiTransitionTimer = null;

function runUiTransition(action) {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    action();
    return;
  }

  window.clearTimeout?.(uiTransitionTimer);
  document.querySelector(".ui-transition-skeleton")?.remove();
  const skeleton = document.createElement?.("div");
  if (!skeleton?.classList || !skeleton.style || typeof document.body?.append !== "function") {
    action();
    return;
  }
  const bounds = typeof workspace?.getBoundingClientRect === "function" ? workspace.getBoundingClientRect() : null;
  skeleton.className = "ui-transition-skeleton";
  skeleton.setAttribute("aria-hidden", "true");
  if (bounds) {
    skeleton.style.top = `${Math.max(0, bounds.top)}px`;
    skeleton.style.left = `${Math.max(0, bounds.left)}px`;
    skeleton.style.width = `${Math.max(0, bounds.width)}px`;
    skeleton.style.height = `${Math.max(0, bounds.height)}px`;
  }
  skeleton.innerHTML = '<span class="transition-skeleton-shape transition-skeleton-heading"></span><span class="transition-skeleton-shape transition-skeleton-line"></span><span class="transition-skeleton-shape transition-skeleton-card"></span><span class="transition-skeleton-shape transition-skeleton-card transition-skeleton-card-secondary"></span>';
  document.body.append(skeleton);
  document.documentElement.classList.add("ui-transitioning");
  void document.documentElement.offsetWidth;
  skeleton.classList.add("is-active");

  const startedAt = performance.now();
  const finishTransition = () => {
    uiTransitionTimer = window.setTimeout(() => {
      document.documentElement.classList.remove("ui-transitioning");
      skeleton.classList.remove("is-active");
      uiTransitionTimer = window.setTimeout(() => skeleton.remove(), 180);
    }, Math.max(0, 460 - (performance.now() - startedAt)));
  };
  try {
    Promise.resolve(action()).finally(finishTransition).catch(() => {});
  } catch (error) {
    finishTransition();
    throw error;
  }
}

function setTheme(theme) {
  state.theme = theme === "dark" ? "dark" : "light";
  // Update only the theme surface and control so open work, drafts, and scroll state stay in place.
  if (document.documentElement) {
    document.documentElement.dataset.theme = state.theme;
    if (document.documentElement.style) document.documentElement.style.colorScheme = state.theme;
  }
  if (themeToggle) {
    const darkTheme = state.theme === "dark";
    themeToggle.innerHTML = darkTheme
      ? '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'
      : '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z"/></svg>';
    const label = darkTheme ? "Switch to light theme" : "Switch to dark theme";
    themeToggle.setAttribute?.("aria-label", translateText(label));
    themeToggle.setAttribute?.("title", translateText(label));
    themeToggle.setAttribute?.("aria-pressed", String(darkTheme));
  }
  try { localStorage.setItem("careerflow-theme", state.theme); } catch (_) { /* Ignore unavailable storage. */ }
}

const RU_LOCALE_FLAG = '<img class="locale-flag" aria-hidden="true" alt="" src="/static/assets/icons/flag-ru.svg">';
const US_LOCALE_FLAG = '<img class="locale-flag" aria-hidden="true" alt="" src="/static/assets/icons/flag-us.svg">';

function setLocale(locale) {
  const analyticsContext = state.section === "analytics" ? {
    period: workspace.querySelector("#analytics-period")?.value || "",
    bucket: workspace.querySelector("#analytics-bucket")?.value || "month",
    from: workspace.querySelector("#analytics-from")?.value || "",
    to: workspace.querySelector("#analytics-to")?.value || "",
    scrollTop: workspace.scrollTop,
  } : null;
  state.locale = locale === "ru" ? "ru" : "en";
  try { localStorage.setItem("careerflow-locale", state.locale); } catch (_) { /* Ignore unavailable storage. */ }
  if (document.documentElement) document.documentElement.lang = state.locale;
  applyLocale();
  refreshAssessmentProse();
  const promptField = document.querySelector("#ai-prompt");
  const actionField = document.querySelector("#ai-action");
  if (promptField && actionField && promptField.dataset.dirty !== "true") {
    promptField.value = builtInAiPrompt(actionField.value, state.locale);
  }
  if (localeToggle) {
    const nextLocaleLabel = state.locale === "ru" ? "Переключить язык на английский (США)" : "Switch language to Russian";
    localeToggle.innerHTML = state.locale === "ru" ? RU_LOCALE_FLAG : US_LOCALE_FLAG;
    localeToggle.setAttribute("aria-label", nextLocaleLabel);
    localeToggle.setAttribute("title", nextLocaleLabel);
  }
  if (analyticsContext) {
    return renderAnalytics(analyticsContext)
      .then(() => { workspace.scrollTop = analyticsContext.scrollTop; })
      .catch(error => showError(error));
  }
  return Promise.resolve();
}

function bindAppearance() {
  localeToggle?.addEventListener("click", () => runUiTransition(() => setLocale(state.locale === "ru" ? "en" : "ru")));
  themeToggle?.addEventListener("click", () => runUiTransition(() => setTheme(state.theme === "dark" ? "light" : "dark")));
  if (typeof MutationObserver !== "undefined") new MutationObserver(() => applyLocale()).observe(document.body, { childList: true, subtree: true });
}
