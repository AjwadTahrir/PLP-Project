// Lecturer side: manage exercises and test cases, look at submissions, give feedback.
//   #/lecturer                      -> exercise list
//   #/lecturer?tab=submissions      -> all submissions (optionally &exercise=3)
//   #/lecturer?edit=new | edit=3    -> create / edit an exercise
//   #/lecturer?submission=7         -> review one submission
// No login yet (out of scope for the project), so anyone can open this page.
import { h } from "../../js/dom.js";
import { navigate } from "../../js/router.js";
import { LANGUAGES, languageById } from "../../js/languages.js";
import { createCodePanel } from "../../js/code-panel.js";
import {
  button, card, confirmDialog, emptyState, errorBox, field, input, loading, pageHeader, select, table, textarea, toast,
} from "../../js/ui.js";
import {
  dataMode, deleteExercise, getExercise, getSubmission, listExercises, listSubmissions, rerunSubmission,
  resetDemoData, saveExercise, saveFeedback,
} from "../shared/data.js";
import { runTests } from "../shared/demo.js";
import { demoBanner, difficultyBadge, formatDate, languageBadge, resultsTable, scoreBar } from "../shared/results.js";

export default {
  render(container, params) {
    const state = { gone: false };
    const top = h("div");
    container.append(top);
    dataMode().then((mode) => {
      if (mode === "demo" && !state.gone) {
        top.append(demoBanner(() => { resetDemoData(); toast("Demo data reset"); navigate("lecturer", { r: Date.now() }); }));
      }
    });

    const view = h("div");
    container.append(view);
    let cleanup = null;
    if (params.get("edit")) cleanup = renderEditor(view, params.get("edit"), state);
    else if (params.get("submission")) renderSubmission(view, params.get("submission"), state);
    else renderTabs(view, params, state);

    return () => {
      state.gone = true;
      if (cleanup) cleanup();
    };
  },
};

function tabs(active) {
  const tab = (id, label) => h("a.tab" + (active === id ? ".active" : ""), { href: id === "exercises" ? "#/lecturer" : "#/lecturer?tab=" + id }, label);
  return h("div.tabs.page-tabs", tab("exercises", "Exercises"), tab("submissions", "Submissions"));
}

// ---- lists -------------------------------------------------------------------------------------

function renderTabs(view, params, state) {
  const active = params.get("tab") === "submissions" ? "submissions" : "exercises";
  view.append(
    pageHeader("Lecturer", {
      subtitle: "Create exercises with test cases, then check what students submitted.",
      actions: [button("New exercise", { variant: "primary", onClick: () => navigate("lecturer", { edit: "new" }) })],
    }),
    tabs(active));
  const body = h("div.tab-body", loading());
  view.append(body);
  if (active === "exercises") loadExercises(body, state);
  else loadSubmissions(body, params, state);
}

async function loadExercises(body, state) {
  const [exRes, subRes] = await Promise.all([listExercises(), listSubmissions()]);
  if (state.gone) return;
  if (!exRes.ok) {
    body.replaceChildren(errorBox("Could not load exercises: " + exRes.error, () => loadExercises(body, state)));
    return;
  }
  const counts = new Map();
  for (const s of subRes.data || []) counts.set(s.exercise_id, (counts.get(s.exercise_id) || 0) + 1);

  body.replaceChildren(table({
    columns: [
      { key: "title", label: "Exercise", render: (e) => h("strong", e.title) },
      { key: "language", label: "Language", render: (e) => languageBadge(e.language) },
      { key: "difficulty", label: "Level", render: (e) => difficultyBadge(e.difficulty) },
      { key: "tests", label: "Tests", align: "right", render: (e) => String(e.test_case_count ?? (e.test_cases || []).length) },
      { key: "subs", label: "Submissions", align: "right", render: (e) => String(counts.get(e.id) || 0) },
      {
        key: "actions", label: "", align: "right",
        render: (e) => h("span.row.end",
          button("Edit", { variant: "ghost", onClick: () => navigate("lecturer", { edit: e.id }) }),
          button("Submissions", { variant: "ghost", onClick: () => navigate("lecturer", { tab: "submissions", exercise: e.id }) }),
          button("Delete", {
            variant: "ghost",
            onClick: async () => {
              const yes = await confirmDialog({ title: `Delete "${e.title}"?`, text: "Students won't see it any more. This can't be undone.", confirmLabel: "Delete", danger: true });
              if (!yes) return;
              const res = await deleteExercise(e.id);
              if (!res.ok) return toast("Could not delete: " + res.error, "bad");
              toast("Exercise deleted");
              loadExercises(body, state);
            },
          })),
      },
    ],
    rows: exRes.data,
    empty: "No exercises yet. Press “New exercise” to add the first one.",
  }));
}

async function loadSubmissions(body, params, state) {
  const [exRes, subRes] = await Promise.all([listExercises(), listSubmissions()]);
  if (state.gone) return;
  if (!subRes.ok) {
    body.replaceChildren(errorBox("Could not load submissions: " + subRes.error, () => loadSubmissions(body, params, state)));
    return;
  }
  const exerciseFilter = select([{ value: "", label: "All exercises" }, ...(exRes.data || []).map((e) => ({ value: String(e.id), label: e.title }))],
    params.get("exercise") || "");
  const studentFilter = input({ type: "search", placeholder: "Filter by student" });
  const onlyUnmarked = h("input", { type: "checkbox" });
  const listArea = h("div");

  function draw() {
    const q = studentFilter.value.trim().toLowerCase();
    const rows = subRes.data
      .filter((s) => !exerciseFilter.value || String(s.exercise_id) === exerciseFilter.value)
      .filter((s) => !q || s.student.toLowerCase().includes(q))
      .filter((s) => !onlyUnmarked.checked || !(s.feedback || s.grade));
    listArea.replaceChildren(table({
      columns: [
        { key: "student", label: "Student", render: (s) => h("strong", s.student) },
        { key: "exercise", label: "Exercise", render: (s) => s.exercise_title || `#${s.exercise_id}` },
        { key: "language", label: "Language", render: (s) => languageBadge(s.language) },
        { key: "score", label: "Score", align: "right", render: (s) => h("span." + (s.score === s.max_score ? "good" : "weak"), `${s.score}/${s.max_score}`) },
        { key: "when", label: "Submitted", render: (s) => h("span.num", formatDate(s.submitted_at)) },
        { key: "marked", label: "Feedback", render: (s) => (s.feedback || s.grade ? h("span.good", s.grade ? `Grade ${s.grade}` : "Given") : h("span.muted", "Not yet")) },
        { key: "open", label: "", align: "right", render: (s) => button("Review", { onClick: () => navigate("lecturer", { submission: s.id }) }) },
      ],
      rows,
      empty: subRes.data.length ? "No submission matches the filters." : "No submissions yet. They appear here when students submit on the Exercises page.",
    }));
  }

  for (const el of [exerciseFilter, studentFilter, onlyUnmarked]) el.addEventListener("input", draw);
  body.replaceChildren(
    h("div.filters", exerciseFilter, studentFilter, h("label.inline-check", onlyUnmarked, " Only without feedback")),
    listArea);
  draw();
}

// ---- create / edit an exercise ------------------------------------------------------------------

function renderEditor(view, editId, state) {
  const isNew = editId === "new";
  const panels = [];
  view.append(h("a.back-link", { href: "#/lecturer" }, "← All exercises"));
  const body = h("div", loading());
  view.append(body);

  (async () => {
    let ex = { title: "", language: "java", difficulty: "Easy", description: "", starter_code: "", test_cases: [{ input: "", expected_output: "", hidden: false, points: 1 }] };
    if (!isNew) {
      const res = await getExercise(editId);
      if (state.gone) return;
      if (!res.ok) return body.replaceChildren(errorBox("Could not load the exercise: " + res.error));
      ex = structuredClone(res.data);
    }
    build(ex);
  })();

  function build(ex) {
    const title = input({ value: ex.title, placeholder: "e.g. Sum of two numbers", required: true });
    const language = select(LANGUAGES.map((l) => ({ value: l.id, label: l.name })), ex.language);
    const difficulty = select(["Easy", "Medium", "Hard"], ex.difficulty || "Easy");
    const description = textarea({ rows: 6, placeholder: "What should the program read and print? Students see this text." });
    description.value = ex.description || "";

    const starterHost = h("div");
    const referenceHost = h("div");
    const testsArea = h("div.test-list");
    const checkArea = h("div");

    body.replaceChildren(
      pageHeader(isNew ? "New exercise" : `Edit: ${ex.title}`, { subtitle: "Students see the title, description, starter code and the test cases that aren't hidden." }),
      h("div.editor-layout",
        h("div",
          card({ title: "Details", body: [field("Title", title), h("div.two-cols", field("Language", language), field("Difficulty", difficulty)), field("Description", description)] }),
          card({
            title: "Test cases",
            actions: [button("Add test case", { variant: "ghost", onClick: () => { ex.test_cases.push({ input: "", expected_output: "", hidden: false, points: 1 }); drawTests(); } })],
            body: [h("p.muted", "The program gets the input on stdin; its output must match the expected output (spaces at line ends are ignored). Hidden tests don't show their input or expected output to students."), testsArea],
          })),
        h("div",
          card({ title: "Starter code (what students start with)", body: [starterHost] }),
          card({
            title: "Reference solution (optional, never shown to students)",
            actions: [button("Check test cases", { variant: "ghost", onClick: () => checkWithReference() })],
            body: [h("p.muted", "Paste a working solution to check your test cases. Empty expected outputs are filled in from its output."), referenceHost, checkArea],
          }))),
      h("div.form-actions",
        button("Cancel", { variant: "ghost", onClick: () => navigate("lecturer") }),
        button(isNew ? "Create exercise" : "Save changes", { variant: "primary", onClick: () => saveIt() })));

    const lang = () => languageById(language.value);
    const starter = createCodePanel(starterHost, { language: ex.language, code: ex.starter_code || lang().template, stdin: false, height: 200 });
    const reference = createCodePanel(referenceHost, { language: ex.language, code: ex.reference_solution || "", height: 200 });
    panels.push(starter, reference);

    language.addEventListener("change", () => {
      // swap in the new language's template if the starter code wasn't changed yet
      const old = LANGUAGES.find((l) => l.template === starter.getCode());
      if (old || !starter.getCode().trim()) starter.setCode(lang().template);
      starter.setLanguage(language.value);
      reference.setLanguage(language.value);
    });

    function drawTests() {
      testsArea.replaceChildren(...ex.test_cases.map((t, i) => {
        const inBox = textarea({ rows: 2, placeholder: "(no input)" });
        const outBox = textarea({ rows: 2, placeholder: "Expected output" });
        inBox.value = t.input;
        outBox.value = t.expected_output;
        inBox.addEventListener("input", () => { t.input = inBox.value; });
        outBox.addEventListener("input", () => { t.expected_output = outBox.value; });
        const hidden = h("input", { type: "checkbox" });
        hidden.checked = !!t.hidden;
        hidden.addEventListener("change", () => { t.hidden = hidden.checked; });
        const points = input({ type: "number", min: 1, max: 100, value: t.points ?? 1, style: "width:72px" });
        points.addEventListener("input", () => { t.points = Number(points.value) || 1; });

        return h("div.test-row",
          h("div.test-row-head",
            h("strong", `Test ${i + 1}`),
            h("label.inline-check", hidden, " Hidden"),
            h("label.inline-check", "Points ", points),
            h("span.spacer"),
            ex.test_cases.length > 1
              ? button("Remove", { variant: "ghost", onClick: () => { ex.test_cases.splice(i, 1); drawTests(); } })
              : null),
          h("div.two-cols", field("Input", inBox), field("Expected output", outBox)));
      }));
    }
    drawTests();

    async function checkWithReference() {
      const code = reference.getCode();
      if (!code.trim()) return toast("Paste a reference solution first", "warn");
      checkArea.replaceChildren(loading("Running the reference solution on every test..."));
      const results = await runTests({ test_cases: ex.test_cases.map((t, i) => ({ ...t, id: i + 1 })) }, language.value, code);
      if (state.gone) return;
      let filled = 0;
      results.forEach((r, i) => {
        const t = ex.test_cases[i];
        if (!t.expected_output.trim() && r.status === "success" && !r.mock) {
          t.expected_output = r.stdout.replace(/\s+$/, "");
          r.expected_output = t.expected_output;
          r.passed = true;
          filled++;
        }
      });
      drawTests();
      const failed = results.filter((r) => !r.passed && !r.mock).length;
      checkArea.replaceChildren(
        h("p", filled ? `Filled in ${filled} expected output${filled > 1 ? "s" : ""}. ` : "",
          failed ? h("span.weak", `${failed} test${failed > 1 ? "s don't" : " doesn't"} match the reference solution - check them.`)
            : h("span.good", "The reference solution passes every test.")),
        resultsTable(results, { showHidden: true }));
    }

    async function saveIt() {
      if (!title.value.trim()) {
        title.focus();
        return toast("Give the exercise a title", "warn");
      }
      if (ex.test_cases.some((t) => !t.expected_output.trim())) {
        const yes = await confirmDialog({ title: "Some tests have no expected output", text: "Those tests will only pass if the program prints nothing. Save anyway?", confirmLabel: "Save anyway" });
        if (!yes) return;
      }
      const res = await saveExercise({
        ...ex,
        title: title.value.trim(),
        language: language.value,
        difficulty: difficulty.value,
        description: description.value.trim(),
        starter_code: starter.getCode(),
        reference_solution: reference.getCode(),
      });
      if (!res.ok) return toast("Could not save: " + res.error, "bad");
      toast(isNew ? "Exercise created" : "Changes saved");
      navigate("lecturer");
    }
  }

  return () => panels.splice(0);
}

// ---- review one submission ------------------------------------------------------------------------

function renderSubmission(view, id, state) {
  view.append(h("a.back-link", { href: "#/lecturer?tab=submissions" }, "← All submissions"));
  const body = h("div", loading());
  view.append(body);

  async function load() {
    const res = await getSubmission(id);
    if (state.gone) return;
    if (!res.ok) return body.replaceChildren(errorBox("Could not load the submission: " + res.error, load));
    show(res.data);
  }

  function show(sub) {
    const resultsArea = h("div", scoreBar(sub), resultsTable(sub.results, { showHidden: true }));
    const grade = input({ value: sub.grade || "", placeholder: "e.g. A, 8/10", style: "max-width:160px" });
    const feedback = textarea({ rows: 5, placeholder: "Comments for the student" });
    feedback.value = sub.feedback || "";
    const codeHost = h("div");

    const rerunBtn = button("Run tests again", {
      variant: "ghost",
      onClick: async () => {
        rerunBtn.disabled = true;
        resultsArea.replaceChildren(loading("Running the test cases again..."));
        const res = await rerunSubmission(sub.id);
        rerunBtn.disabled = false;
        if (state.gone) return;
        if (!res.ok) {
          resultsArea.replaceChildren(errorBox(res.error));
          return;
        }
        resultsArea.replaceChildren(scoreBar(res.data), resultsTable(res.data.results, { showHidden: true }));
        toast("Tests run again");
      },
    });

    body.replaceChildren(
      pageHeader(`${sub.student} - ${sub.exercise_title || "Exercise " + sub.exercise_id}`, {
        subtitle: `Submitted ${formatDate(sub.submitted_at)} in ${languageById(sub.language).name}`,
      }),
      h("div.editor-layout",
        h("div",
          card({ title: "Test results", actions: [rerunBtn], body: [resultsArea] }),
          card({
            title: "Feedback",
            body: [
              field("Grade", grade),
              field("Comments", feedback, "The student sees this under their result."),
              h("div.row", button("Save feedback", {
                variant: "primary",
                onClick: async () => {
                  const res = await saveFeedback(sub.id, { feedback: feedback.value.trim(), grade: grade.value.trim() });
                  if (!res.ok) return toast("Could not save: " + res.error, "bad");
                  toast("Feedback saved");
                },
              })),
            ],
          })),
        h("div", card({ title: "Student's code (you can run it with your own input)", body: [codeHost] }))));

    createCodePanel(codeHost, { language: sub.language, code: sub.source_code, height: 360 });
  }

  load();
}
