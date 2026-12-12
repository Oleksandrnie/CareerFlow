// core / state: classic script; dependencies and order are declared in index.html.
const VACANCY_NAVIGATION_STORAGE_KEY = "careerflow-last-vacancy-navigation";

function readSavedVacancyNavigation() {
  try {
    if (typeof localStorage === "undefined") return null;
    const saved = JSON.parse(localStorage.getItem(VACANCY_NAVIGATION_STORAGE_KEY) || "null");
    const vacancyId = Number(saved?.vacancyId);
    return Number.isInteger(vacancyId) && vacancyId > 0
      ? { vacancyId, tab: typeof saved.tab === "string" ? saved.tab : "Overview" }
      : null;
  } catch (_) { return null; }
}

function saveVacancyNavigation(vacancyId, tab) {
  try { localStorage.setItem(VACANCY_NAVIGATION_STORAGE_KEY, JSON.stringify({ vacancyId, tab })); }
  catch (_) { /* Storage can be unavailable in private browsing or embedded contexts. */ }
}

function clearSavedVacancyNavigation() {
  try { localStorage.removeItem(VACANCY_NAVIGATION_STORAGE_KEY); }
  catch (_) { /* Storage can be unavailable in private browsing or embedded contexts. */ }
}

const savedVacancyNavigation = readSavedVacancyNavigation();
const state = {
  section: "vacancies",
  vacancies: [],
  selected: null,
  lastSelectedVacancy: null,
  lastSelectedVacancyTab: null,
  pendingVacancyId: savedVacancyNavigation?.vacancyId || null,
  pendingVacancyTab: savedVacancyNavigation?.tab || null,
  activeTab: null,
  viewEpoch: 0,
  selectionEpoch: 0,
  listEpoch: 0,
  importPreview: null,
  pendingResumeDraft: null,
  interviewCounts: new Map(),
  interviewCountEpochs: new Map(),
  interviewRequests: new Map(),
  sidebarOpen: false,
  locale: (() => {
    try { return localStorage.getItem("careerflow-locale") === "ru" ? "ru" : "en"; }
    catch (_) { return "en"; }
  })(),
  theme: (() => {
    try { return localStorage.getItem("careerflow-theme") === "dark" ? "dark" : "light"; }
    catch (_) { return "light"; }
  })(),
};
const listEl = document.querySelector("#vacancy-list");
const workspace = document.querySelector("#workspace");
const topbar = document.querySelector(".topbar");
const appLayout = document.querySelector("#app-layout");
const newVacancyButton = document.querySelector("#new-vacancy");
const themeToggle = document.querySelector("#theme-toggle");
const dialog = document.querySelector("#import-dialog");
const deleteVacancyDialog = document.querySelector("#delete-vacancy-dialog");
const analyticsHelp = document.querySelector("#analytics-help");
const form = document.querySelector("#import-form");
const fileInput = document.querySelector("#vacancy-file");
const dropZone = document.querySelector("#drop-zone");
const selectedFile = document.querySelector("#selected-file");
const archivedToggle = document.querySelector("#show-archived");
const localeToggle = document.querySelector("#locale-toggle");
const sidebarToggle = document.querySelector("#sidebar-toggle");
const vacancySidebar = document.querySelector("#vacancy-sidebar");
const VACANCY_TABS = ["Overview", "Resume", "ATS", "AI / Codex", "Timeline", "Notes", "Files"];
let lastWorkspaceScrollTop = 0;
