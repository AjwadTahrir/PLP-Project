# Logbook entries: M4, Weeks 4 to 6

**Group 3 · Tiew Yi Xu, web interface lead**

My rows for the group logbook (`docs/logbook.md`, which the group leader keeps). I still need to fill in the dates, attendance and links.

---

## Week 4: Connecting the UI to the execution controller

**Dates:** ____ to ____

| Planned | Done | Notes |
|---|---|---|
| Make the API address configurable for the VM | Yes | `env.js` + `?api=` for testing |
| Handle small differences in the controller's answers | Yes | `normalizeResult()` in `api.js`, with warnings |
| Test the full path (browser -> controller -> Java module) | Yes | with a mock controller until Group 2's is ready |
| Page that checks every language against the API | Yes | `#/api-check` |

**Intergroup work**

| Date | With | Topic | Outcome |
|---|---|---|---|
| | Group 2 | Controller URL, `/api` prefix, `/languages` endpoint | |
| | M2 (our group) | Java module behind the controller on port 8083 | Works through the mock controller |

**Issues and solutions**

| Issue | What I did |
|---|---|
| Group 2's controller isn't ready yet | Wrote `tools/mock_controller.py` so we could still test the full request path |
| Another group might use different field names (`output`, `exitCode`) | The UI accepts them but shows them as warnings on the API check page |

**Evidence:** commits / PR link: ____

---

## Week 5: All ten languages in the UI

**Dates:** ____ to ____

| Planned | Done | Notes |
|---|---|---|
| Check highlighting, starter code and file names for all 10 languages | Yes | table in `docs/week5/all-languages-and-deployment.md` |
| Group the language menu by paradigm | Yes | with M5 |
| Editor works without internet on the VM | Yes | CodeMirror copied into `frontend/vendor/` |
| Deployment notes and nginx example for Group 10 | Yes | `frontend/deploy/nginx-mplab.conf` |

**Intergroup work**

| Date | With | Topic | Outcome |
|---|---|---|---|
| | Group 10 | Serving the UI with nginx, `/api` proxy | |
| | Groups 6, 9, 10 | Please run the Go / Haskell / Prolog test programs | |
| | Group 8 | PHP also prints errors on stdout | |

**Issues and solutions**

| Issue | What I did |
|---|---|
| Lab network or VM might block cdnjs | Put a copy of CodeMirror 5.65.16 in the project (with its MIT licence) |
| No Go, GHC or SWI-Prolog on my laptop | Tested the samples for the other 7 languages myself, asked the owning groups to test theirs |

**Evidence:** commits / PR link: ____

---

## Week 6: Hosting the lecturer and submission pages

**Dates:** ____ to ____

| Planned | Done | Notes |
|---|---|---|
| One place for other groups to add their pages | Yes | `js/pages.js` + `pages/` folder with a template |
| Shared components (tables, forms, badges, dialogs) | Yes | `js/ui.js`, shown at `#/ui-kit` |
| Editor + submit box for exercise pages | Yes | `js/code-panel.js` |
| A broken page must not break the site | Yes | router shows a "crashed" message instead |

**Intergroup work**

| Date | With | Topic | Outcome |
|---|---|---|---|
| | Groups 4, 5, 6 | How to add pages; which components exist | Shared `frontend/pages/README.md` |
| | Group 9 | Compare page can reuse the code panel and `PARADIGMS` | |

**Issues and solutions**

| Issue | What I did |
|---|---|
| A page's own title was renaming the menu item | Menu labels now always come from `pages.js` |
| CSS class `.panel` was already used by the playground | Named the new card style `.box` |
| Opening `#/exercises` directly sent you back to the playground | Pages now get registered before the router starts |
| `=>` showed up as an arrow symbol in code snippets | Turned off font ligatures for code text |

**Evidence:** commits / PR link: ____

**Next week (Week 7):** review the other groups' page PRs, agree on the submission and result endpoints with Groups 5 and 6, and do an accessibility check.

---

## Suggested commits

Planned commits, one change each. A few files depend on each other (e.g. `app.js` imports the new pages), so they need to go in this order for the site to keep working after every commit:

| # | Commit message | Files |
|---|---|---|
| 1 | `Add env.js so the API address can be set per server` | `frontend/env.js`, `frontend/js/config.js` |
| 2 | `Load CodeMirror from the project instead of a CDN` | `frontend/vendor/`, `frontend/index.html` |
| 3 | `Accept small differences in controller responses` | `frontend/js/api.js` |
| 4 | `Add shared UI components and status labels` | `frontend/js/ui.js`, `frontend/js/status.js`, `frontend/css/styles.css` |
| 5 | `Add code panel for exercise and submission pages` | `frontend/js/code-panel.js` |
| 6 | `Group the language menu by paradigm` | `frontend/js/languages.js`, `frontend/js/views/playground.js` |
| 7 | `Add API check page with test programs for all languages` | `frontend/js/samples.js`, `frontend/js/views/api-check.js` |
| 8 | `Add UI kit page` | `frontend/js/views/ui-kit.js` |
| 9 | `Load other groups' pages from pages.js, keep site up if one crashes` | `frontend/js/pages.js`, `frontend/js/router.js`, `frontend/js/app.js`, remove `frontend/js/views/placeholders.js` |
| 10 | `Add page template and guide for other groups` | `frontend/pages/`, `frontend/README.md` |
| 11 | `Add mock controller for local testing` | `frontend/tools/mock_controller.py` |
| 12 | `Add nginx example for the faculty VM` | `frontend/deploy/nginx-mplab.conf` |
| 13 | `Add M4 notes for weeks 4-6` | `docs/week4/`, `docs/week5/`, `docs/week6/`, `docs/logbook-m4-weeks4-6.md`, `docs/word/` |
