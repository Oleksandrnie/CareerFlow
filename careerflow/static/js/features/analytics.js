// features / analytics: classic script; dependencies and order are declared in index.html.
const ANALYTICS_LABELS = {
  en: {
    added: "Added",
    application_submitted: "Application submitted",
    interview_invited: "Interview invitation",
    interview_completed: "Interview completed",
    offer_received: "Offer received",
    offer_accepted: "Offer accepted",
    added_to_application: "Added → application",
    application_to_interview: "Application → interview",
    interview_to_completed: "Interview invitation → completed interview",
    completed_to_offer: "Completed interview → offer",
    offer_to_accepted: "Offer → accepted",
    added_to_accepted: "Added → accepted offer",
    offer_declined: "Offer declined",
    employer_rejected: "Employer rejection",
    candidate_withdrew: "Candidate withdrew",
    vacancy_closed: "Vacancy closed or frozen",
    no_response: "No response",
    successful: "Successful outcomes",
    unsuccessful: "Unsuccessful outcomes",
    active: "Active processes",
  },
  ru: {
    added: "Добавлено",
    application_submitted: "Отклик отправлен",
    interview_invited: "Приглашение на интервью",
    interview_completed: "Интервью проведено",
    offer_received: "Оффер получен",
    offer_accepted: "Оффер принят",
    added_to_application: "Добавлено → отклик",
    application_to_interview: "Отклик → приглашение на интервью",
    interview_to_completed: "Приглашение → проведённое интервью",
    completed_to_offer: "Проведённое интервью → оффер",
    offer_to_accepted: "Оффер → принят",
    added_to_accepted: "Добавлено → принятый оффер",
    offer_declined: "Оффер отклонён кандидатом",
    employer_rejected: "Отказ работодателя",
    candidate_withdrew: "Кандидат прекратил процесс",
    vacancy_closed: "Вакансия закрыта или заморожена",
    no_response: "Нет ответа",
    successful: "Успешные исходы",
    unsuccessful: "Неуспешные исходы",
    active: "Активные процессы",
  },
};

function analyticsLabel(code) {
  return ANALYTICS_LABELS[state.locale]?.[code] || ANALYTICS_LABELS.en[code] || code;
}

workspace?.addEventListener?.("scroll", updateHeaderOnScroll, { passive: true });
if (typeof window !== "undefined") window.addEventListener?.("scroll", updateHeaderOnScroll, { passive: true });
async function renderAnalytics(savedFilters = null) {
  setSection("analytics");
  state.viewEpoch++;
  const epoch = state.viewEpoch;
  workspace.innerHTML = `<div class="workspace-head analytics-head"><div><p class="eyebrow">LOCAL PROCESS ANALYTICS</p><h2>Analytics</h2><p class="muted">Activity uses event dates; funnel uses vacancies added in the selected period.</p></div><button class="icon-button help-button" type="button" aria-label="How analytics works" title="How analytics works">?</button></div><section class="analytics-filters panel"><label>Period<select id="analytics-period"><option value="">All time</option><option value="month">Current month</option><option value="3months">Last 3 months</option><option value="year">Current year</option><option value="custom">Custom range</option></select></label><label>Grouping<select id="analytics-bucket"><option value="month">By month</option><option value="week">By week</option></select></label><label class="analytics-date">From<input id="analytics-from" type="date"></label><label class="analytics-date">To<input id="analytics-to" type="date"></label></section><div id="analytics-content"><p class="muted">Loading analytics…</p></div>`;
  const period = workspace.querySelector("#analytics-period");
  const bucket = workspace.querySelector("#analytics-bucket");
  const fromInput = workspace.querySelector("#analytics-from");
  const toInput = workspace.querySelector("#analytics-to");
  period.value = savedFilters?.period || "";
  bucket.value = savedFilters?.bucket || "month";
  fromInput.value = savedFilters?.from || "";
  toInput.value = savedFilters?.to || "";
  const updateCustomVisibility = () => { const visible = period.value === "custom"; fromInput.closest(".analytics-date").hidden = !visible; toInput.closest(".analytics-date").hidden = !visible; };
  const load = async () => {
    const params = new URLSearchParams({ bucket: bucket.value });
    const now = new Date();
    if (period.value === "month") { params.set("from", new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)); params.set("to", now.toISOString().slice(0, 10)); }
    if (period.value === "3months") { params.set("from", new Date(now.getFullYear(), now.getMonth() - 2, 1).toISOString().slice(0, 10)); params.set("to", now.toISOString().slice(0, 10)); }
    if (period.value === "year") { params.set("from", `${now.getFullYear()}-01-01`); params.set("to", now.toISOString().slice(0, 10)); }
    if (period.value === "custom" && fromInput.value && toInput.value) { params.set("from", fromInput.value); params.set("to", toInput.value); }
    try { const data = await api(`/api/analytics?${params}`); if (epoch === state.viewEpoch) renderAnalyticsData(data); }
    catch (error) { if (epoch === state.viewEpoch) workspace.querySelector("#analytics-content").innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`; }
  };
  period.onchange = () => { updateCustomVisibility(); load(); }; bucket.onchange = load; fromInput.onchange = load; toInput.onchange = load; updateCustomVisibility(); await load();
  if (savedFilters) workspace.scrollTop = savedFilters.scrollTop;
}

function renderAnalyticsData(data) {
  const labels = { vacancies_added: "Vacancies added", applications_submitted: "Applications sent", vacancies_with_interview: "Vacancies with interview", interviews_completed: "Interviews completed", offers_received: "Offers received", rejections_received: "Rejections received", active_processes: "Active processes", completed_successfully: "Successfully completed" };
  const cards = Object.entries(labels).map(([key, label]) => `<article class="analytics-card"><span>${label}</span><strong>${data.activity_metrics[key] ?? 0}</strong></article>`).join("");
  const funnel = data.funnel.map(item => `<div class="funnel-row"><span>${escapeHtml(analyticsLabel(item.stage))}</span><strong>${item.count}</strong></div>`).join("");
  const conversions = data.conversions.map(item => `<tr><td>${escapeHtml(analyticsLabel(item.transition))}</td><td>${item.base}</td><td>${item.reached}</td><td>${item.percent == null ? "—" : `${item.percent}%`}</td></tr>`).join("");
  const outcomes = Object.entries(data.outcomes).map(([key, value]) => `<div class="result-row"><span>${escapeHtml(analyticsLabel(key))}</span><strong>${value}</strong></div>`).join("");
  const incomplete = data.incomplete_records?.length ? `<section class="panel incomplete-panel"><h3>Incomplete data</h3>${data.incomplete_records.map(item => `<div class="result-row"><span>${escapeHtml(item.title)}${item.company ? ` · ${escapeHtml(item.company)}` : ""}</span><strong>${escapeHtml(item.status || "Review")}</strong></div>`).join("")}</section>` : "";
  const series = data.series.map(item => `<div class="result-row"><span>${item.period}</span><strong>${item.vacancies_added} / ${item.applications_submitted} / ${item.interviews_completed}</strong></div>`).join("") || `<p class="muted">No activity in this period.</p>`;
  const chart = renderAnalyticsChart(data.series);
  document.querySelector("#analytics-content").innerHTML = `<section class="analytics-cards">${cards}</section><div class="analytics-grid"><section class="panel"><h3>Job-search funnel</h3>${funnel}</section><section class="panel"><h3>Conversions</h3><div class="table-scroll"><table><thead><tr><th>Transition</th><th>Base</th><th>Reached</th><th>Conversion</th></tr></thead><tbody>${conversions}</tbody></table></div></section><section class="panel"><h3>Final outcomes</h3>${outcomes}</section><section class="panel"><h3>Activity trend</h3><p class="muted">Added / applications / interviews</p>${chart}${series}</section></div>${incomplete}`;
  const help = document.querySelector(".help-button");
  help?.addEventListener("click", () => { analyticsHelp?.showModal(); analyticsHelp?.querySelector("[data-close-analytics-help]")?.focus(); });
}

function renderAnalyticsChart(series) {
  if (!series.length) return "";
  const width = 640, height = 180, pad = 24;
  const max = Math.max(1, ...series.flatMap(item => [item.vacancies_added, item.applications_submitted, item.interviews_completed]));
  const point = (key, index) => { const x = pad + (index * (width - pad * 2)) / Math.max(1, series.length - 1); const y = height - pad - (series[index][key] * (height - pad * 2)) / max; return `${x},${y}`; };
  const line = key => series.map((_, index) => point(key, index)).join(" ");
  return `<svg class="analytics-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Activity trend: vacancies, applications and interviews"><polyline class="chart-line vacancies" points="${line("vacancies_added")}"/><polyline class="chart-line applications" points="${line("applications_submitted")}"/><polyline class="chart-line interviews" points="${line("interviews_completed")}"/></svg><div class="chart-legend"><span class="vacancies">Vacancies</span><span class="applications">Applications</span><span class="interviews">Interviews</span></div>`;
}
