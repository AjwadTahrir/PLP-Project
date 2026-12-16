# Group 3 – Project Logbook (Weeks 1–6)

**Group 3** · Java (OpenJDK) · Shared web interface and code editor
Updated weekly by the group leader with contributions from all members (Brief §5.2). Weeks 7–8 use the same template.

> There are five of us: M1 [Member 1] (leader), M2 [Member 2], M3 [Member 3], M4 Tiew Yi Xu, M5 [Member 5]. `[Member N]`, dates and attendance are placeholders. Fill them in from your real meetings, and link GitHub commits/PRs as evidence in the *Individual contributions* tables.

---

## Week 1 – Requirements, architecture and API agreement

**Dates:** ____ to ____

### Weekly activities

| Planned | Completed | Notes |
|---|---|---|
| Form group, choose leader, sign contract | ✔ | `docs/week1/02-group-contract.md` |
| Record language/group/members in the Student Information sheet | ✔ / ☐ | |
| Project plan and Gantt chart | ✔ | `01-project-plan.md`, `05-gantt-chart.md` |
| Architecture for Java module + web UI | ✔ | `03-architecture.md` |
| API proposal for Group 1 | ✔ | `04-api-proposal.md` |
| Repository structure agreed (`languages/java`, `frontend/`) | ✔ | |

### Intragroup meeting

| Date / time | Venue | Attendance | Absent (reason) |
|---|---|---|---|
| | | [Member 1–5] | |

**Key decisions**
1. Leader: [Member 1]. Integration committee representative: [Member 1].
2. Java module written in plain Java 17 with no external libraries, so it builds on the VM without internet.
3. Front end: vanilla JS + CodeMirror, no build step, so every group can contribute.
4. Separate `javac` and `java` steps to distinguish compile and runtime errors.

**Assigned actions:** see the project plan's roles table.

### Intergroup collaboration

| Date | With | Topic | Outcome |
|---|---|---|---|
| | Integration Committee | API contract, status values | Group 3 submitted its proposal; final version owned by Group 1 |
| | Group 2 | How the controller calls modules | Java supports both HTTP and in-process; decision pending |
| | Group 10 | VM access, reverse proxy | Waiting for FSKTM approval |

### Individual contributions

| Member | Work done | Evidence |
|---|---|---|
| [Member 1] | Contract, plan, Gantt, committee meeting | commit/PR link |
| [Member 2] | API proposal, module architecture | |
| [Member 3] | Toolchain research | |
| Tiew Yi Xu | UI architecture, wireframe | |
| [Member 5] | UI requirements from the brief §5; started Java language investigation | |

### Issues and solutions

| Issue | Action |
|---|---|
| API not yet final | Proposal written so implementation can start, and fields isolated in one class |
| VM access not yet granted | Develop and test locally; scripts work on Windows and Linux |

### Next week's plan

| Task | Responsible | Deliverable |
|---|---|---|
| Java investigation | [Member 5] | Task A summary |
| Install JDK, CLI experiments, guide | [Member 3] | Installation guide + experiment log |
| UI shell and editor prototype | Tiew Yi Xu, [Member 5] | Running page |

---

## Week 2 – Toolchain installation and command-line experiments

**Dates:** ____ to ____

### Weekly activities

| Planned | Completed | Notes |
|---|---|---|
| Task A – Java language investigation | ✔ | `docs/week2/01-java-language-investigation.md` |
| Install JDK on laptops | ✔ | Temurin 21 / other JDK ≥ 17 |
| Install JDK on faculty VM | ☐ | Waiting for access; commands ready in the guide |
| CLI experiments: success, syntax error, type error, runtime error, exit code, timeout, `javap` | ✔ | `docs/week2/03-cli-experiments.md` |
| Installation guide | ✔ | `docs/week2/02-installation-guide.md` |
| UI shell, router, editor prototype | ✔ | |

### Intragroup meeting

| Date / time | Venue | Attendance | Absent (reason) |
|---|---|---|---|
| | | | |

**Key decisions**
1. Target OpenJDK 21 LTS on the VM, and compile the module with `--release 17`.
2. Docker image `eclipse-temurin:21-jdk` proposed for the sandbox.
3. Use CodeMirror 5 (no bundler needed) with a textarea fallback.

### Intergroup collaboration

| Date | With | Topic | Outcome |
|---|---|---|---|
| | Group 1 | Status values / HTTP codes | |
| | Group 8 | Error display format | Agreed to share `diagnostics.js` |
| | All groups | Language ids and starter templates for the editor | |

### Individual contributions

| Member | Work done | Evidence |
|---|---|---|
| [Member 1] | Logbook, committee | |
| [Member 2] | Prototype executor | |
| [Member 3] | Installation, experiments, guide | |
| Tiew Yi Xu | Shell, router, editor component | |
| [Member 5] | Investigation report, styles, dark mode | |

### Issues and solutions

| Issue | Action |
|---|---|
| PowerShell adds a BOM when piping stdin, which broke `Scanner` | Documented; test stdin with Bash or MPLab instead |
| Lab machines have different JDK versions | Module compiled for Java 17 bytecode |

### Next week's plan

| Task | Responsible | Deliverable |
|---|---|---|
| Java execution module + tests | [Member 2], [Member 3] | v0.3 |
| Playground page | Tiew Yi Xu, [Member 5] | v0.3 |
| Concept examples | [Member 1] | ≥ 5 programs |

---

## Week 3 – Initial module implementation

**Dates:** ____ to ____

### Weekly activities

| Planned | Completed | Notes |
|---|---|---|
| `JavaExecutor`, `SourceAnalyzer`, `ProcessRunner`, `Sandbox` | ✔ | |
| HTTP API (`/execute`, `/languages`, `/examples/java`, `/health`) | ✔ | |
| Test suite | ✔ | 27/27 passing |
| Playground UI (editor, stdin, run, output/errors/details) | ✔ | |
| 5+ concept examples | ✔ | 7 programs |
| Docker sandbox test on VM | ☐ | Waiting for VM |

### Intragroup meeting

| Date / time | Venue | Attendance | Absent (reason) |
|---|---|---|---|
| | | | |

**Key decisions**
1. Results with compile/runtime errors return HTTP 200; request problems return 400.
2. Output normalised to `\n` line endings.
3. Other groups add pages through `registerView()`.

### Intergroup collaboration

| Date | With | Topic | Outcome |
|---|---|---|---|
| | Group 2 | Plugging the Java module into the controller | Planned for Week 4 |
| | Groups 4/5/6/9 | How to add pages to the shared UI | Shared `frontend/README.md` |
| | Group 5 | Batch test-case execution | Proposal raised |

### Individual contributions

| Member | Work done | Evidence |
|---|---|---|
| [Member 1] | Concept examples + README, reviews, logbook, integration | |
| [Member 2] | Executor, API server | |
| [Member 3] | Tests, CLI experiments in repo | |
| Tiew Yi Xu | Editor, router, API client | |
| [Member 5] | Playground UI, responsive fixes | |

### Issues and solutions

| Issue | Action |
|---|---|
| Error-line highlight hidden by active-line style | CSS specificity fix |
| Footer overlapped output on phones | Flexible height below 980 px |
| Timeout took 3 s longer than the limit | Grace period only for container sandboxes |
| `<=` displayed as `≤` by font ligatures | Ligatures disabled in the editor |

### Next week's plan (Week 4)

| Task | Responsible | Deliverable |
|---|---|---|
| Integrate with execution controller | [Member 2], Tiew Yi Xu | Java runs through the shared backend |
| VM deployment test with Docker sandbox | [Member 3] | VM output in the installation guide |
| Language module demonstration | All | Live demo |
| Help other groups add their pages | Tiew Yi Xu, [Member 5] | First external view merged |

---

## Week 4 – Module testing and first integration with the shared website

**Dates:** ____ to ____

### Weekly activities

| Planned | Completed | Notes |
|---|---|---|
| Connect the UI to the execution controller | ✔ | `env.js` for the API address, and `api.js` now accepts small format differences (shown as warnings) |
| Test the path browser -> controller -> Java module | ✔ | Used our mock controller (`frontend/tools/mock_controller.py`) since Group 2's isn't ready |
| Java module behind the controller over HTTP (port 8083) | ✔ | `docs/week4/java-module-controller-integration.md` |
| Page that checks every language against the API | ✔ | `#/api-check`, Java passes 3/3 |
| Task D: demonstrate the 7 concept examples through MPLab | ✔ | All 7 ran through the controller path, `docs/week4/task-d-demonstration.md` |
| Language module demonstration to the lecturer | ☐ / ✔ | Ready, tick after the class demo |
| Real controller from Group 2 | ☐ | Waiting for Group 2 |

### Intragroup meeting

| Date / time | Venue | Attendance | Absent (reason) |
|---|---|---|---|
| | | | |

**Key decisions**
1. The controller will call our module over HTTP on `127.0.0.1:8083` (their controller isn't written in Java).
2. Until Group 2 is ready we test with our own mock controller, which actually runs Java and marks every other language as "mock".
3. The demo script for Task D follows `docs/week4/task-d-demonstration.md`.

### Intergroup collaboration

| Date | With | Topic | Outcome |
|---|---|---|---|
| | Group 2 | Controller URL, `/api` prefix, `/languages` endpoint, HTTP forwarding to port 8083 | |
| | Group 1 | Final API wording | Still waiting for the final version |

### Individual contributions

| Member | Work done | Evidence |
|---|---|---|
| [Member 1] | Task D demo (ran all 7 examples through MPLab, wrote the demo script), logbook, committee | |
| [Member 2] | Controller integration notes, checked the module gives the right answers through the mock controller | |
| [Member 3] | Kept all the tests passing, checked the module through the controller path | |
| Tiew Yi Xu | `env.js`, tolerant API client, mock controller, API check page with test programs for 10 languages | |
| [Member 5] | Tested the playground through the controller path, prepared the error-line checks for Week 5 | |

### Issues and solutions

| Issue | Action |
|---|---|
| Group 2's controller not ready | Wrote a mock controller so the full request path could be tested |
| Other groups may name fields differently (`output`, `exitCode`) | The UI accepts them and shows warnings on the API check page |

### Next week's plan

| Task | Responsible | Deliverable |
|---|---|---|
| All 10 languages in the UI | Tiew Yi Xu, [Member 5] | Paradigm menu, offline editor, error lines checked |
| Batch execution for test cases | [Member 2] | `/api/execute/batch` + tests |
| VM deployment + Docker sandbox | [Member 3] | Install script and service, sandbox test |

---

## Week 5 – All ten languages and deployment to the faculty VM

**Dates:** ____ to ____

### Weekly activities

| Planned | Completed | Notes |
|---|---|---|
| Language menu grouped by paradigm, highlighting and starter code for all 10 languages | ✔ | `docs/week5/all-languages-and-deployment.md` |
| Editor works without internet (CodeMirror stored in the project) | ✔ | `frontend/vendor/` |
| Error lines checked against real output from 7 compilers | ✔ | 14/14 tests pass after fixing Python and PHP, `docs/week5/error-lines-all-languages.md` |
| Batch execution: compile once, run many inputs | ✔ | `/api/execute/batch`, 33/33 Java tests pass |
| VM install script and systemd service | ✔ | `languages/java/deploy/` (not run yet) |
| Deploy to the faculty VM | ☐ | No VM access yet |
| Test the Docker sandbox | ☐ | Script is ready (`scripts/test-docker.ps1`) but Docker isn't available yet |
| nginx example for Group 10 | ✔ | `frontend/deploy/nginx-mplab.conf` |

### Intragroup meeting

| Date / time | Venue | Attendance | Absent (reason) |
|---|---|---|---|
| | | | |

**Key decisions**
1. The batch endpoint is optional and separate, so the agreed `/execute` format doesn't change.
2. The VM setup is one script plus a service, so we can run it as soon as we get access.
3. Error lines: one entry per line number, and Python `File` lines only count as a trace when there is a traceback.

### Intergroup collaboration

| Date | With | Topic | Outcome |
|---|---|---|---|
| | Group 10 | VM access, nginx, Docker on the VM | |
| | Groups 6, 9, 10 | Please run the Go / Haskell / Prolog test programs | |
| | Group 8 | PHP prints errors on stdout too | Suggested `display_errors=stderr` |
| | Groups 1, 5 | Batch endpoint for test cases | Added to our API proposal (§7) |

### Individual contributions

| Member | Work done | Evidence |
|---|---|---|
| [Member 1] | Logbook, Gantt chart update, committee | |
| [Member 2] | `executeBatch` + `/api/execute/batch`, 6 new tests, API proposal addendum | |
| [Member 3] | `install-on-vm.sh`, `mplab-java.service`, `test-docker` scripts, deployment notes | |
| Tiew Yi Xu | Paradigm menu (with M5), offline CodeMirror, nginx example | |
| [Member 5] | Error-line check against 7 compilers, Python/PHP/JS fixes, `diagnostics.test.mjs` | |

### Issues and solutions

| Issue | Action |
|---|---|
| No VM access | Put everything into scripts so we can run them the day we get access |
| Python syntax errors weren't highlighted, PHP errors were listed 2–3 times | Fixed in `diagnostics.js`, with tests |
| Recompiling Java for every test case is slow | Batch endpoint: 3 inputs in 529 ms instead of about 1.1 s |

### Next week's plan

| Task | Responsible | Deliverable |
|---|---|---|
| Exercises, Lecturer and Compare pages | Tiew Yi Xu, [Member 5] | Frontend for the assessment workflow |
| Cross-group integration test tool | [Member 3] | `tools/integration-test.mjs` + report |
| Use batch execution for grading | [Member 2], Tiew Yi Xu | Faster test runs on the Exercises page |

---

## Week 6 – Lecturer assessment workflow

**Dates:** ____ to ____

### Weekly activities

| Planned | Completed | Notes |
|---|---|---|
| Pages for other groups' features hosted in the shared UI | ✔ | `js/pages.js`, `frontend/pages/`, shared components in `js/ui.js`, code panel |
| Exercises page (students): solve, submit, see test results and feedback | ✔ | Frontend only, runs on demo data until Groups 4–6's backend exists |
| Lecturer page: exercises, test cases, reference solution, submissions, feedback | ✔ | Same |
| Compare page: two problems in all 10 languages | ✔ | 14 of 20 programs checked with real compilers |
| Endpoint proposal for Groups 4, 5, 6 | ✔ | `docs/week6/exercise-pages-frontend.md` |
| Grading uses the batch endpoint when available | ✔ | Falls back to one run per test |
| Cross-group integration test tool and first report | ✔ | `tools/integration-test.mjs`, `docs/week6/integration-test-report.md` |
| Backend for exercises and submissions | ☐ | Groups 4, 5, 6 |

### Intragroup meeting

| Date / time | Venue | Attendance | Absent (reason) |
|---|---|---|---|
| | | | |

**Key decisions**
1. We built the frontend for the Exercises, Lecturer and Compare pages ourselves, so Groups 4–6 only need to build the backend.
2. Until their endpoints exist, the pages run on demo data stored in the browser, with a banner saying so.
3. Hidden test cases never show their input or expected output to students.

### Intergroup collaboration

| Date | With | Topic | Outcome |
|---|---|---|---|
| | Groups 4, 5, 6 | Endpoints for exercises and submissions | Proposal sent: `docs/week6/exercise-pages-frontend.md` |
| | Group 9 | Compare page | Built; they can add problems in `pages/compare/programs.js` |
| | Group 7 | Integration tests | Shared `tools/integration-test.mjs` |

### Individual contributions

| Member | Work done | Evidence |
|---|---|---|
| [Member 1] | Logbook, Gantt chart (Markdown + Excel) updated to Week 6, project plan status | |
| [Member 2] | Batch endpoint used for grading, checked the results on the Exercises page | |
| [Member 3] | `tools/integration-test.mjs`, integration report, cross-group test plan | |
| Tiew Yi Xu | Exercises, Lecturer and Compare pages, data layer with demo mode, shared components, page hosting, endpoint proposal | |
| [Member 5] | Code panel use on the pages, Compare page programs checked with 7 compilers | |

### Issues and solutions

| Issue | Action |
|---|---|
| Groups 4–6's backend isn't ready | Demo mode: data is kept in the browser, but code still really runs and gets graded |
| Demo data is per browser (not shared between devices) | The banner says so, and it goes away once the backend exists |
| A page's own title renamed the menu item | Menu labels now come from `pages.js` |

**Results this week:** Java module 33/33 tests, error-line tests 14/14, integration test 3/3 for Java plus batch (other languages mock). The exercise flow works end to end: a correct solution scores 3/3, a wrong one 0/3, and the student sees the feedback.

### Next week's plan (Week 7)

| Task | Responsible | Deliverable |
|---|---|---|
| Run integration tests against Group 2's real controller and other modules | [Member 3] | Updated report |
| Docker sandbox test (laptop, then VM) | [Member 3], [Member 2] | `test-docker` results |
| Error display with Group 8, accessibility check | [Member 5], Tiew Yi Xu | Fixes + notes |
| Review other groups' backend endpoints against the pages | Tiew Yi Xu | Pages switch from demo to real data |
| Start the Group Technical Report | [Member 1] + all | Outline and first sections |
