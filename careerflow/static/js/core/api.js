// core / api: classic script; dependencies and order are declared in index.html.
async function api(url, options = {}) {
  const response = await fetch(url, options);
  const payload = response.headers.get("content-type")?.includes("json") ? await response.json() : await response.text();
  if (!response.ok) throw new Error(apiErrorMessage(payload, response.status));
  return payload;
}

function apiErrorMessage(payload, status) {
  const detail = payload && typeof payload === "object" && "detail" in payload ? payload.detail : payload;
  if (Array.isArray(detail)) {
    return detail.map(item => {
      const field = Array.isArray(item.loc) ? item.loc.filter(part => part !== "body").join(".") : "";
      return `${field ? `${field}: ` : ""}${item.msg || "Invalid value"}`;
    }).join("; ") || `Request failed (${status})`;
  }
  if (typeof detail === "string" && detail.trim()) return detail;
  return `Request failed (${status})`;
}
