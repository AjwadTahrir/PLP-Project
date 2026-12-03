// Compare page: run the same problem in several languages side by side.
// Uses the normal execution API only, so it needs no extra backend.
//   #/compare?problem=sum&langs=java,python,haskell
import { h } from "../../js/dom.js";
import { navigate } from "../../js/router.js";
import { LANGUAGES, PARADIGMS, languageById } from "../../js/languages.js";
import { createCodePanel } from "../../js/code-panel.js";
import { badge, button, card, field, formatMs, pageHeader, select, statusBadge, table, textarea, toast } from "../../js/ui.js";
import { PROBLEMS } from "./programs.js";

const MAX_LANGS = 4;
const paradigmOf = (id) => (PARADIGMS.find((p) => p.ids.includes(id)) || { name: "" }).name;

export default {
  render(container, params) {
    const problem = PROBLEMS.find((p) => p.id === params.get("problem")) || PROBLEMS[0];
    const chosen = (params.get("langs") || "java,python,haskell,prolog")
      .split(",").filter((id) => LANGUAGES.some((l) => l.id === id)).slice(0, MAX_LANGS);

    const problemSelect = select(PROBLEMS.map((p) => ({ value: p.id, label: p.title })), problem.id);
    problemSelect.addEventListener("change", () => navigate("compare", { problem: problemSelect.value, langs: chosen.join(",") }));

    // language picker, grouped by paradigm
    const picker = h("div.lang-picker", PARADIGMS.map((p) =>
      h("div.lang-group",
        h("span.muted", p.name),
        p.ids.map((id) => {
          const box = h("input", { type: "checkbox", value: id });
          box.checked = chosen.includes(id);
          box.addEventListener("change", () => {
            const next = box.checked ? [...chosen, id] : chosen.filter((x) => x !== id);
            if (next.length > MAX_LANGS) {
              box.checked = false;
              return toast(`Pick at most ${MAX_LANGS} languages`, "warn");
            }
            if (next.length === 0) {
              box.checked = true;
              return toast("Pick at least one language", "warn");
            }
            navigate("compare", { problem: problem.id, langs: next.join(",") });
          });
          return h("label.inline-check", box, " " + languageById(id).name);
        }))));

    const stdin = textarea({ rows: 2 });
    stdin.value = problem.stdin;
    const runAllBtn = button("Run all", { variant: "primary", onClick: () => runAll() });
    const summary = h("div");
    const grid = h("div.compare-grid");

    container.append(
      pageHeader("Compare languages", {
        subtitle: "Run the same problem in up to four languages and compare how each paradigm solves it.",
        actions: [runAllBtn],
      }),
      card({
        title: "Setup",
        body: [
          h("div.two-cols", field("Problem", problemSelect), field("Input for every program", stdin)),
          h("p.muted", problem.question),
          picker,
        ],
      }),
      summary,
      grid);

    const panels = chosen.map((id) => {
      const prog = problem.programs[id];
      const slot = h("div.compare-slot",
        h("div.compare-slot-head", h("strong", languageById(id).name), h("span.pill", paradigmOf(id))),
        h("p.muted.compare-note", prog ? prog.note : ""));
      grid.append(slot);
      const panel = createCodePanel(slot, { language: id, code: prog ? prog.code : languageById(id).template, stdin: false, height: 240 });
      return { id, panel };
    });

    async function runAll() {
      runAllBtn.disabled = true;
      summary.replaceChildren(card({ title: "Results", body: [h("p.muted", "Running...")] }));
      for (const { panel } of panels) panel.setStdin(stdin.value);
      // run them at the same time; each panel also shows its own output
      const results = await Promise.all(panels.map(async ({ id, panel }) => ({ id, code: panel.getCode(), result: await panel.run() })));
      runAllBtn.disabled = false;

      const real = results.filter((r) => r.result.status === "success" && !r.result.mock);
      const outputs = new Set(real.map((r) => r.result.stdout.trim()));
      summary.replaceChildren(card({
        title: "Results",
        body: [
          table({
            columns: [
              { key: "lang", label: "Language", render: (r) => h("strong", languageById(r.id).name) },
              { key: "paradigm", label: "Paradigm", render: (r) => paradigmOf(r.id) },
              { key: "status", label: "Result", render: (r) => (r.result.mock ? badge("Mock", "muted") : statusBadge(r.result.status)) },
              { key: "out", label: "Output", render: (r) => h("pre.cell-pre", (r.result.stdout || r.result.message || "").trim()) },
              { key: "time", label: "Run time", align: "right", render: (r) => h("span.num", formatMs(r.result.execution_time_ms || r.result.round_trip_ms)) },
              { key: "lines", label: "Lines", align: "right", render: (r) => String(r.code.trim().split("\n").length) },
            ],
            rows: results,
          }),
          real.length > 1
            ? h("p", outputs.size === 1 ? h("span.good", "All languages that ran printed the same answer.") : h("span.weak", "The answers are different - look for overflow or rounding."))
            : h("p.muted", "Run time includes compiling for compiled languages. Languages whose module isn't connected yet show “Mock” or “Language not available”."),
        ],
      }));
    }
  },
};
