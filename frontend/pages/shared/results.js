// Bits of UI shared by the Exercises and Lecturer pages.
import { h } from "../../js/dom.js";
import { languageById } from "../../js/languages.js";
import { badge, button, formatMs, statusBadge, table } from "../../js/ui.js";

export function languageBadge(id) {
  return h("span.pill.lang-pill", languageById(id).name);
}

export function difficultyBadge(level) {
  const tone = { Easy: "ok", Medium: "warn", Hard: "bad" }[level] || "muted";
  return level ? badge(level, tone) : null;
}

export function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) + " " +
    d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

/** Yellow strip shown while the pages run on demo data. */
export function demoBanner(onReset) {
  return h("div.demo-banner", { role: "note" },
    h("strong", "Demo data. "),
    "The exercise and submission services (Groups 4–6) aren't connected yet, so everything here is saved " +
    "in this browser only. Code is still really run by the execution API.",
    onReset ? button("Reset demo data", { variant: "ghost", onClick: onReset }) : null);
}

/** "4 / 5 points" with a coloured bar. */
export function scoreBar(sub) {
  const pct = sub.max_score ? Math.round((sub.score / sub.max_score) * 100) : 0;
  const passed = (sub.results || []).filter((r) => r.passed).length;
  const total = (sub.results || []).length;
  const mocked = (sub.results || []).some((r) => r.mock);
  const tone = mocked ? "muted" : pct === 100 ? "ok" : pct >= 50 ? "warn" : "bad";
  return h("div.score",
    h("div.score-text",
      h("strong", `${sub.score} / ${sub.max_score} points`),
      h("span.muted", ` · ${passed} of ${total} tests passed`),
      mocked ? h("span.muted", " · some tests were answered by a mock, so they can't pass") : null),
    h("div.score-track", h("div.score-fill." + tone, { style: `width:${pct}%` })));
}

/** One row per test case. Hidden tests only show pass/fail unless showHidden is true (lecturer). */
export function resultsTable(results, { showHidden = false } = {}) {
  const verdict = (r) => (r.mock ? badge("Mock", "muted") : r.passed ? badge("Pass", "ok") : badge("Fail", "bad"));
  const secret = (r) => r.hidden && !showHidden;
  const pre = (text, cls = "") => h("pre.cell-pre" + cls, text === "" ? "(empty)" : text);

  return table({
    columns: [
      { key: "n", label: "#", render: (r) => String(r.n) },
      { key: "verdict", label: "Result", render: (r) => h("span.row", verdict(r), r.status !== "success" ? statusBadge(r.status) : null) },
      { key: "input", label: "Input", render: (r) => (secret(r) ? h("span.muted", "Hidden test") : pre(r.input)) },
      { key: "expected", label: "Expected", render: (r) => (secret(r) ? h("span.muted", "-") : pre(r.expected_output)) },
      {
        key: "got", label: "Output",
        render: (r) => (secret(r) && !r.stderr ? h("span.muted", "-")
          : pre((r.stdout || "") + (r.stderr && !secret(r) ? (r.stdout ? "\n" : "") + r.stderr : ""), r.passed ? "" : ".bad")),
      },
      { key: "points", label: "Points", align: "right", render: (r) => `${r.passed ? r.points : 0}/${r.points}` },
      { key: "time", label: "Time", align: "right", render: (r) => h("span.num", formatMs(r.time_ms)) },
    ],
    rows: (results || []).map((r, i) => ({ ...r, n: i + 1 })),
    empty: "This exercise has no test cases yet.",
  });
}
