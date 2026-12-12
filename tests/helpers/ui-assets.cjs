// Read the actual browser entry points so tests cannot silently omit a new asset.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const staticRoot = path.resolve(__dirname, "../../careerflow/static");
const index = fs.readFileSync(path.join(staticRoot, "index.html"), "utf8");
const scripts = [...index.matchAll(/<script\b[^>]*src="(\/static\/[^"?]+)(?:\?[^" ]*)?"[^>]*>/g)].map(([tag, url]) => {
  assert.match(tag, /\bdefer\b/, "Classic scripts must preserve index order with defer");
  const filename = path.join(staticRoot, url.slice("/static/".length));
  return { filename, source: fs.readFileSync(filename, "utf8") };
});
assert.ok(scripts.length > 1, "Entry point must load all feature scripts");
assert.equal(scripts.at(-1).filename, path.join(staticRoot, "app.js"));
function readCss(filename) {
  return fs.readFileSync(filename, "utf8").replace(/@import url\("([^"]+)"\);/g, (_, relative) => readCss(path.resolve(path.dirname(filename), relative)));
}
const css = [...index.matchAll(/<link\b[^>]*href="(\/static\/[^"?]+\.css)(?:\?[^" ]*)?"[^>]*>/g)]
  .map(([, url]) => readCss(path.join(staticRoot, url.slice("/static/".length)))).join("\n");
module.exports = {
  index, css, source: scripts.map(script => script.source).join("\n"),
  evaluate(context) {
    // Separate script evaluation catches dependencies on cross-file hoisting.
    for (const script of scripts) vm.runInContext(script.source, context, { filename: script.filename });
  },
};
