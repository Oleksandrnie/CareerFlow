// core / feedback: classic script; dependencies and order are declared in index.html.
function isCurrentMasterView(epoch, panel = workspace) {
  return state.section === "master-resume" && state.viewEpoch === epoch && workspace === panel;
}

function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = translateText(message);
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2200);
}

function showError(error, target = null) {
  const message = error?.message || String(error);
  if (target) target.textContent = message;
  else toast(`Error: ${message}`);
}

async function runAction(control, action, errorTarget = null, view = null) {
  if (control.disabled) return;
  control.disabled = true;
  const originalText = control.tagName === "BUTTON" ? control.textContent : null;
  try {
    await action();
  } catch (error) {
    if (!view || isCurrentView(view)) showError(error, errorTarget);
  } finally {
    control.disabled = false;
    if (originalText !== null) control.textContent = originalText;
  }
}

function currentView(vacancy, tab, panel = document.querySelector("#content-panel")) {
  return { vacancyId: vacancy.id, tab, panel, epoch: state.viewEpoch };
}

function isCurrentView(view) {
  return !view || (
    state.section === "vacancies"
    &&
    state.selected?.id === view.vacancyId
    && state.activeTab === view.tab
    && state.viewEpoch === view.epoch
    && document.querySelector("#content-panel") === view.panel
  );
}
