// Student side: list of exercises, then one exercise with the editor, Submit and test results.
//   #/exercises          -> list
//   #/exercises?id=3     -> exercise 3
// Data comes from pages/shared/data.js (Groups 4-6's backend, or demo data until it exists).
import { h, store } from "../../js/dom.js";
import { navigate } from "../../js/router.js";
import { LANGUAGES, languageById } from "../../js/languages.js";
import { createCodePanel } from "../../js/code-panel.js";
import { button, card, emptyState, errorBox, field, input, loading, pageHeader, select, table, toast } from "../../js/ui.js";
import { dataMode, getExercise, listExercises, listSubmissions, resetDemoData, submitSolution } from "../shared/data.js";
import { demoBanner, difficultyBadge, formatDate, languageBadge, resultsTable, scoreBar } from "../shared/results.js";

export default {
  render(container, params) {
    const id = params.get("id");
    return id ? renderExercise(container, id) : renderList(container);
  },
};

const studentName = () => (store.get("studentName", "") || "").trim();

/** "Submitting as ___" box, shared by both views. */
function nameBox() {
  const box = input({ value: studentName(), placeholder: "e.g. Ali bin Ahmad (or your matric number)", autocomplete: "name" });
  box.addEventListener("input", () => store.set("studentName", box.value.trim()));
  return h("div.name-box", field("Submitting as", box, "No login yet - this name is attached to your submissions."));
}

async function addBanner(container, refresh) {
  if ((await dataMode()) === "demo") {
    container.prepend(demoBanner(() => { resetDemoData(); toast("Demo data reset"); refresh(); }));
  }
}

// ---- list ---------------------------------------------------------------------------------------

function renderList(container) {
  let gone = false;
  const search = input({ type: "search", placeholder: "Search exercises" });
  const langFilter = select([{ value: "", label: "All languages" }, ...LANGUAGES.map((l) => ({ value: l.id, label: l.name }))], "");
  const levelFilter = select([{ value: "", label: "Any difficulty" }, "Easy", "Medium", "Hard"], "");
  const grid = h("div.exercise-grid");

  container.append(
    pageHeader("Exercises", { subtitle: "Pick an exercise, write your solution and submit it. It's checked against the lecturer's test cases." }),
    nameBox(),
    h("div.filters", search, langFilter, levelFilter),
    grid);
  addBanner(container, () => { container.replaceChildren(); renderList(container); });

  let exercises = [];
  let best = new Map(); // exercise id -> best submission of this student

  function draw() {
    const q = search.value.trim().toLowerCase();
    const shown = exercises.filter((e) =>
      (!q || e.title.toLowerCase().includes(q) || (e.description || "").toLowerCase().includes(q)) &&
      (!langFilter.value || e.language === langFilter.value) &&
      (!levelFilter.value || e.difficulty === levelFilter.value));

    if (shown.length === 0) {
      grid.replaceChildren(emptyState(exercises.length ? "No exercise matches the filters." : "No exercises yet.",
        exercises.length ? null : "Your lecturer adds them from the Lecturer page."));
      return;
    }
    grid.replaceChildren(...shown.map((e) => {
      const mine = best.get(e.id);
      return h("button.exercise-card", { type: "button", onclick: () => navigate("exercises", { id: e.id }) },
        h("div.row", languageBadge(e.language), difficultyBadge(e.difficulty)),
        h("h3", e.title),
        h("p.muted", (e.description || "").split("\n")[0]),
        h("div.exercise-card-foot",
          h("span.muted", `${e.test_case_count ?? (e.test_cases || []).length} test cases`),
          mine ? h("span.mine." + (mine.score === mine.max_score ? "done" : "partial"), `Your best: ${mine.score}/${mine.max_score}`)
            : h("span.muted", "Not tried yet")));
    }));
  }

  async function load() {
    grid.replaceChildren(loading("Loading exercises..."));
    const res = await listExercises();
    if (gone) return;
    if (!res.ok) {
      grid.replaceChildren(errorBox("Could not load the exercises: " + res.error, load));
      return;
    }
    exercises = res.data;
    best = new Map();
    if (studentName()) {
      const subs = await listSubmissions({ student: studentName() });
      for (const s of subs.data || []) {
        const prev = best.get(s.exercise_id);
        if (!prev || s.score > prev.score) best.set(s.exercise_id, s);
      }
    }
    if (!gone) draw();
  }

  for (const el of [search, langFilter, levelFilter]) el.addEventListener("input", draw);
  load();
  return () => { gone = true; };
}

// ---- one exercise -------------------------------------------------------------------------------

function renderExercise(container, id) {
  let gone = false;
  let panel = null;
  const draftKey = `draft.exercise.${id}`;

  const body = h("div", loading("Loading exercise..."));
  container.append(
    h("a.back-link", { href: "#/exercises" }, "← All exercises"),
    body);

  async function load() {
    const res = await getExercise(id);
    if (gone) return;
    if (!res.ok) {
      body.replaceChildren(errorBox("Could not load this exercise: " + res.error, load));
      return;
    }
    show(res.data);
    addBanner(container, () => navigate("exercises"));
  }

  function show(ex) {
    const examples = (ex.test_cases || []).filter((t) => !t.hidden);
    const hiddenCount = (ex.test_cases || []).length - examples.length;

    const resultArea = h("div.result-area");
    const historyArea = h("div");
    const editorHost = h("div");

    body.replaceChildren(
      pageHeader(ex.title, { subtitle: `${languageById(ex.language).name} · ${(ex.test_cases || []).length} test cases` }),
      h("div.exercise-layout",
        h("div.exercise-side",
          card({ title: "Task", body: [h("div.row", languageBadge(ex.language), difficultyBadge(ex.difficulty)), h("p.task-text", ex.description || "")] }),
          card({
            title: "Examples",
            body: examples.length
              ? examples.map((t, i) => h("div.example",
                h("div", h("span.muted", `Example ${i + 1} - input`), h("pre.cell-pre", t.input || "(empty)")),
                h("div", h("span.muted", "Expected output"), h("pre.cell-pre", t.expected_output))))
                .concat(hiddenCount ? [h("p.muted", `+ ${hiddenCount} hidden test case${hiddenCount > 1 ? "s" : ""} checked when you submit.`)] : [])
              : [h("p.muted", "No examples for this exercise.")],
          }),
          card({ title: "Your submissions", body: [historyArea] })),
        h("div.exercise-main", nameBox(), editorHost, resultArea)));

    panel = createCodePanel(editorHost, {
      language: ex.language,
      code: store.get(draftKey, null) ?? ex.starter_code ?? languageById(ex.language).template,
      height: 340,
      submitLabel: "Submit solution",
      onSubmit: async (code, language) => {
        if (!studentName()) {
          toast("Type your name in “Submitting as” first", "warn");
          container.querySelector(".name-box input").focus();
          return;
        }
        store.set(draftKey, code);
        resultArea.replaceChildren(card({ title: "Checking your solution", body: [loading("Running the test cases...")] }));
        const res = await submitSolution({ exercise: ex, student: studentName(), language, source_code: code },
          (done, total) => {
            const l = resultArea.querySelector(".loading");
            if (l) l.lastChild.textContent = `Running test ${Math.min(done + 1, total)} of ${total}...`;
          });
        if (gone) return;
        if (!res.ok) {
          resultArea.replaceChildren(errorBox("Your solution was not submitted: " + res.error));
          return;
        }
        showResult(res.data, resultArea);
        loadHistory();
        const s = res.data;
        toast(s.score === s.max_score ? "All tests passed!" : `Submitted: ${s.score}/${s.max_score} points`,
          s.score === s.max_score ? "ok" : "warn");
      },
    });

    async function loadHistory() {
      if (!studentName()) {
        historyArea.replaceChildren(h("p.muted", "Type your name above to see your earlier submissions."));
        return;
      }
      const res = await listSubmissions({ exercise_id: ex.id, student: studentName() });
      if (gone) return;
      if (!res.ok) {
        historyArea.replaceChildren(errorBox(res.error));
        return;
      }
      historyArea.replaceChildren(table({
        columns: [
          { key: "when", label: "When", render: (s) => formatDate(s.submitted_at) },
          { key: "score", label: "Score", align: "right", render: (s) => `${s.score}/${s.max_score}` },
          { key: "open", label: "", render: (s) => button("Show", { variant: "ghost", onClick: () => showResult(s, resultArea, true) }) },
        ],
        rows: res.data,
        empty: "Nothing submitted yet.",
      }));
    }
    loadHistory();
  }

  function showResult(sub, area, fromHistory = false) {
    area.replaceChildren(card({
      title: fromHistory ? `Submission from ${formatDate(sub.submitted_at)}` : "Result",
      actions: fromHistory ? [button("Load this code", { variant: "ghost", onClick: () => panel && panel.setCode(sub.source_code) })] : [],
      body: [
        scoreBar(sub),
        resultsTable(sub.results),
        sub.feedback || sub.grade
          ? h("div.feedback", h("strong", "Lecturer feedback" + (sub.grade ? ` · grade ${sub.grade}` : "")), h("p", sub.feedback || ""))
          : null,
      ],
    }));
    area.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  load();
  return () => {
    gone = true;
    if (panel) store.set(draftKey, panel.getCode());
  };
}
