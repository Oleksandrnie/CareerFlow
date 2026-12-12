// Shell navigation and responsive drawer.
function setSection(section) {
  state.section = section;
  lastWorkspaceScrollTop = 0;
  topbar?.classList?.remove?.("header-nav-hidden");
  document.querySelectorAll("button[data-section]").forEach(button => {
    const isCurrent = button.dataset.section === section;
    button.classList.toggle("active", isCurrent);
    if (isCurrent) button.setAttribute?.("aria-current", "page");
    else button.removeAttribute?.("aria-current");
  });
  appLayout.classList.toggle("master-mode", section !== "vacancies");
  syncResponsiveSidebar();
  newVacancyButton.hidden = false;
}

function updateHeaderOnScroll() {
  if (typeof window !== "undefined" && window.matchMedia?.("(max-width: 600px)").matches) {
    topbar?.classList?.remove?.("header-nav-hidden");
    lastWorkspaceScrollTop = 0;
    return;
  }
  const documentScrollTop = document.documentElement?.scrollTop || document.body?.scrollTop || 0;
  const windowScrollTop = typeof window !== "undefined" ? window.scrollY || 0 : 0;
  const scrollTop = Math.max(0, workspace?.scrollTop || 0, documentScrollTop, windowScrollTop);
  const delta = scrollTop - lastWorkspaceScrollTop;
  if (scrollTop <= 8 || delta < -3) topbar?.classList?.remove?.("header-nav-hidden");
  else if (scrollTop > 28 && delta > 3) topbar?.classList?.add?.("header-nav-hidden");
  lastWorkspaceScrollTop = scrollTop;
}

function setSidebarOpen(open) {
  const isOpen = Boolean(open);
  state.sidebarOpen = isOpen;
  appLayout.classList.toggle("sidebar-open", isOpen);
  sidebarToggle?.setAttribute?.("aria-expanded", String(isOpen));
  sidebarToggle?.setAttribute?.("aria-label", translateText(isOpen ? "Close vacancy list" : "Open vacancy list"));
  appLayout.classList.toggle("sidebar-collapsed", !isOpen);
  vacancySidebar?.setAttribute?.("aria-hidden", String(!isOpen));
  if (vacancySidebar && "inert" in vacancySidebar) vacancySidebar.inert = !isOpen;
}

function syncResponsiveSidebar() {
  const isCompactViewport = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 900px)").matches;
  if (sidebarToggle) {
    sidebarToggle.hidden = false;
    sidebarToggle.disabled = false;
  }
  setSidebarOpen(state.section === "vacancies" && !state.selected && !isCompactViewport);
}

function bindResponsiveSidebar() {
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    const sidebarViewport = window.matchMedia("(max-width: 900px)");
    if (typeof sidebarViewport.addEventListener === "function") {
      sidebarViewport.addEventListener("change", syncResponsiveSidebar);
    } else {
      sidebarViewport.addListener?.(syncResponsiveSidebar);
    }
  }
}
