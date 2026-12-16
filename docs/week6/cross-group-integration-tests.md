# Week 6: Cross-group integration tests

**Group 3 · M3 (testing)** · Gantt task: *Cross-group integration tests* (W6–W7)

## The tool

`tools/integration-test.mjs` tests any MPLab backend against our API proposal from the command line. All it needs is Node 18+, no packages. It sends the same three programs per language as the `#/api-check` page (from `frontend/js/samples.js`): one that works, one with a syntax error and one that crashes. It also tries the batch endpoint.

```powershell
node tools/integration-test.mjs --api http://127.0.0.1:8000/api --report docs/week6/integration-test-report.md
```

- It checks `/health`, `/languages`, an unknown language, 3 programs for each of the 10 languages, and the Java batch endpoint.
- Each result is either **pass**, **pass\*** (right result, but some fields from the agreed format are missing), **FAIL**, **mock** (answered by our mock controller, so nothing actually ran) or **skipped** (the backend says that module isn't available).
- If anything fails it exits with code 1, so Group 7 can use it in their QA runs or in CI.
- `--report` writes the results as a Markdown table that can be pasted into the logbook or a report.

## Results this week

| Run against | Endpoints | Java | Java batch | Other 9 languages |
|---|---|---|---|---|
| Mock controller, then Java module (`:8000`) | 3/3 OK | 3/3 pass | pass (3 inputs, one compile, 529 ms) | 27 × mock |
| Java module directly (`:8083`) | 3/3 OK | 3/3 pass | pass (550 ms) | skipped (not available) |

The full table is in [integration-test-report.md](integration-test-report.md), which the tool generated. Nothing failed, but keep in mind that only Java was really tested, because the other modules and Group 2's controller aren't connected yet.

## What we checked by hand this week

| Area | Check | Result |
|---|---|---|
| Error lines (M5) | `node frontend/tests/diagnostics.test.mjs`: real error output from 7 compilers | 14/14 pass |
| Java module (M2/M3) | `scripts/test.ps1` | 33/33 pass |
| Exercise pages (M4) | Submit, grade, feedback and reference solution, through the mock controller | all worked (see `exercise-pages-frontend.md`) |

## Plan for Week 7 (with Group 7, QA)

1. Run the tool against Group 2's real controller as soon as it exists, and again each time a group connects its module.
2. Ask Groups 6, 9 and 10 to check the Go, Haskell and Prolog test programs, since we couldn't run those toolchains ourselves.
3. Put the report from the faculty VM into the final Group Technical Report.
