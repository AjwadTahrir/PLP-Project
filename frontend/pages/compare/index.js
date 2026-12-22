// Run side by side (Group 3): run the same problem in several languages side by side.
// Uses the normal execution API only, so it needs no extra backend.
//   #/run-side-by-side?problem=sum&langs=java,python,haskell
import { h } from "../../js/dom.js";
import { navigate } from "../../js/router.js";
import { LANGUAGES, PARADIGMS, languageById } from "../../js/languages.js";
import { createCodePanel } from "../../js/code-panel.js";
import { badge, button, card, field, formatMs, pageHeader, select, statusBadge, table, textarea, toast } from "../../js/ui.js";
import { PROBLEMS } from "./programs.js";

const MAX_LANGUAGES = 4;
const paradigmOf = (languageId) => (PARADIGMS.find((paradigm) => paradigm.ids.includes(languageId)) || { name: "" }).name;

export default {
  render(container, params) {
    const problem = PROBLEMS.find((problemOption) => problemOption.id === params.get("problem")) || PROBLEMS[0];
    const chosenLanguageIds = (params.get("langs") || "java,python,haskell,prolog")
      .split(",").filter((languageId) => LANGUAGES.some((language) => language.id === languageId)).slice(0, MAX_LANGUAGES);

    const problemSelect = select(PROBLEMS.map((problemOption) => ({ value: problemOption.id, label: problemOption.title })), problem.id);
    problemSelect.addEventListener("change", () => navigate("run-side-by-side", { problem: problemSelect.value, langs: chosenLanguageIds.join(",") }));

    // language picker, grouped by paradigm
    const languagePicker = h("div.lang-picker", PARADIGMS.map((problemOption) =>
      h("div.lang-group",
        h("span.muted", problemOption.name),
        problemOption.ids.map((languageId) => {
          const checkbox = h("input", { type: "checkbox", value: languageId });
          checkbox.checked = chosenLanguageIds.includes(languageId);
          checkbox.addEventListener("change", () => {
            const nextLanguageIds = checkbox.checked ? [...chosenLanguageIds, languageId] : chosenLanguageIds.filter((chosenId) => chosenId !== languageId);
            if (nextLanguageIds.length > MAX_LANGUAGES) {
              checkbox.checked = false;
              return toast(`Pick at most ${MAX_LANGUAGES} languages`, "warn");
            }
            if (nextLanguageIds.length === 0) {
              checkbox.checked = true;
              return toast("Pick at least one language", "warn");
            }
            navigate("run-side-by-side", { problem: problem.id, langs: nextLanguageIds.join(",") });
          });
          return h("label.inline-check", checkbox, " " + languageById(languageId).name);
        }))));

    const stdinInput = textarea({ rows: 2 });
    stdinInput.value = problem.stdin;
    const runAllButton = button("Run all", { variant: "primary", onClick: () => runAll() });
    const summaryHost = h("div");
    const panelGrid = h("div.compare-grid");

    container.append(
      pageHeader("Compare languages", {
        subtitle: "Run the same problem in up to four languages and compare how each paradigm solves it.",
        actions: [runAllButton],
      }),
      card({
        title: "Setup",
        body: [
          h("div.two-cols", field("Problem", problemSelect), field("Input for every program", stdinInput)),
          h("p.muted", problem.question),
          languagePicker,
        ],
      }),
      summaryHost,
      panelGrid);

    const panels = chosenLanguageIds.map((languageId) => {
      const program = problem.programs[languageId];
      const panelSlot = h("div.compare-slot",
        h("div.compare-slot-head", h("strong", languageById(languageId).name), h("span.pill", paradigmOf(languageId))),
        h("p.muted.compare-note", program ? program.note : ""));
      panelGrid.append(panelSlot);
      const panel = createCodePanel(panelSlot, { language: languageId, code: program ? program.code : languageById(languageId).template, stdin: false, height: 240 });
      return { id: languageId, panel };
    });

    async function runAll() {
      runAllButton.disabled = true;
      summaryHost.replaceChildren(card({ title: "Results", body: [h("p.muted", "Running...")] }));
      for (const { panel } of panels) panel.setStdin(stdinInput.value);
      // run them at the same time; each panel also shows its own output
      const runs = await Promise.all(panels.map(async ({ id: languageId, panel }) => ({ id: languageId, code: panel.getCode(), result: await panel.run() })));
      runAllButton.disabled = false;

      const realRuns = runs.filter((run) => run.result.status === "success" && !run.result.mock);
      const outputs = new Set(realRuns.map((run) => run.result.stdout.trim()));
      summaryHost.replaceChildren(card({
        title: "Results",
        body: [
          table({
            columns: [
              { key: "lang", label: "Language", render: (run) => h("strong", languageById(run.id).name) },
              { key: "paradigm", label: "Paradigm", render: (run) => paradigmOf(run.id) },
              { key: "status", label: "Result", render: (run) => (run.result.mock ? badge("Mock", "muted") : statusBadge(run.result.status)) },
              { key: "out", label: "Output", render: (run) => h("pre.cell-pre", (run.result.stdout || run.result.message || "").trim()) },
              { key: "time", label: "Run time", align: "right", render: (run) => h("span.num", formatMs(run.result.execution_time_ms || run.result.round_trip_ms)) },
              { key: "lines", label: "Lines", align: "right", render: (run) => String(run.code.trim().split("\n").length) },
            ],
            rows: runs,
          }),
          realRuns.length > 1
            ? h("p", outputs.size === 1 ? h("span.good", "All languages that ran printed the same answer.") : h("span.weak", "The answers are different - look for overflow or rounding."))
            : h("p.muted", "Run time includes compiling for compiled languages. Languages whose module isn't connected yet show “Mock” or “Language not available”."),
        ],
      }));
    }
  },
};
