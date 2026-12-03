# Week 6: Hosting the exercise, lecturer and comparison pages

**Group 3 · Tiew Yi Xu (web interface lead)** · Gantt task: *Host lecturer/submission pages (Groups 4, 5, 6)* (W6, with M5)

In Week 6 the brief adds the lecturer side of MPLab: creating exercises and test cases, submitting solutions, running them against the test cases and showing the results. Groups 4, 5 and 6 are building those features, and Group 9 is doing the language comparison. Since we own the shared interface, our part is to give them one place to plug their pages in, and some ready-made components so all the pages look and behave the same.

The Exercises, Lecturer and Compare pages are left empty until the groups add their own pages.

## 1. How a group adds its page

1. Copy `frontend/pages/_template/` to `pages/exercises/` (or `lecturer/`, `compare/`).
2. Change the endpoint and the columns in `index.js`.
3. Set `enabled: true` for that page in `frontend/js/pages.js`.
4. Open a pull request so we can review it.

`pages.js` holds the list of all hosted pages:

| Menu item | Owner | Module | Enabled |
|---|---|---|---|
| Exercises | Groups 4 & 6 | `pages/exercises/index.js` | not yet |
| Lecturer | Groups 4, 5 & 6 | `pages/lecturer/index.js` | not yet |
| Compare | Group 9 | `pages/compare/index.js` | not yet |

When the site starts, all three menu items are added right away as empty pages, which means links like `#/exercises?id=3` always work. Any page marked as enabled is then loaded from its module and replaces the empty one. Pages that are still switched off don't make any network requests, so the console doesn't fill up with 404 errors.

The full guide for the other groups is in `frontend/pages/README.md`.

## 2. Keeping one broken page from breaking the site

With four groups adding code, something is going to break at some point, maybe even during the final demo. So I made the router a bit more defensive:

- If a page throws an error while it's being drawn, it shows *"The Exercises page crashed (owned by Groups 4 & 6). Details are in the browser console."* and the rest of the site carries on working.
- If a page's module fails to load, the menu item stays and the reason is logged to the console.
- The menu label always comes from `pages.js`, so a group can't accidentally rename its menu item. I ran into this one while testing: the template's own title replaced "Exercises" in the menu.

I tested this with a page that throws an error on purpose. The crash message showed up and the playground kept working afterwards.

## 3. Shared components (`js/ui.js`)

| Component | Typical use |
|---|---|
| `pageHeader(title, { subtitle, actions })` | Heading at the top of every page |
| `card({ title, body, actions })` | A box around a section |
| `table({ columns, rows, empty })` | Exercise lists, submission lists, test case results |
| `statusBadge(status)`, `badge(text, tone)` | "Runtime error", "3/3", "Late" ... |
| `button(label, { variant })` | `primary`, `ghost` and `danger` versions |
| `field`, `input`, `select`, `textarea` | Forms for creating exercises and test cases |
| `loading()`, `emptyState()`, `errorBox(text, retry)` | The three states every list page needs |
| `toast(text, tone)` | "Submission saved" |
| `confirmDialog({ title, danger })` | "Delete this exercise?" |
| `formatMs(ms)` | Showing run times |

All of them use our colour variables, so they work in both light and dark mode. `status.js` keeps the label and colour of each result status in one place, which means the playground, the API check page and the other groups' pages all show something like "Compilation error" the same way.

## 4. The code panel (`js/code-panel.js`)

The exercise page needs an editor where students can write and submit their solution. Instead of every group rebuilding the playground, `createCodePanel()` gives them the editor, an optional input box, a **Run** button, an optional **Submit** button and the result, all in one compact box:

```js
createCodePanel(host, {
  language: exercise.language,
  code: exercise.starter_code,
  submitLabel: "Submit solution",
  onSubmit: (code, language) =>
    api.post("/submissions", { exercise_id: exercise.id, language, source_code: code }),
});
```

Because it uses the same editor and API client as the playground, syntax highlighting, the textarea fallback and the error handling are already there. If `onSubmit` fails, the panel shows an error message rather than freezing.

## 5. The UI kit page

`#/ui-kit` (also not in the menu) shows every component with made-up data: buttons, all nine status badges, a form, a submissions table, the loading/empty/error states, messages, a confirm dialog and a working code panel. The code for each one is shown next to it, so the other groups can copy it straight from there.

## 6. Other additions for the hosted pages

- `navigate("exercises", { id: 3 })` in `router.js`, for moving between pages from code.
- `api.get/post/put/del` in `api.js` (added in Week 4). These always return `{ ok, http, data, error }` and never throw.
- `window.MPLab.registerView` and `window.MPLab.navigate`, for groups that would rather load their own script.
- The main area scrolls by itself now, so long pages like submission lists don't end up under the footer.

## 7. Testing

| Test | Result |
|---|---|
| Exercises, Lecturer, Compare are empty until enabled | OK |
| Template page enabled as "Exercises": loads, menu still says "Exercises" | OK (after the title fix above) |
| Template page calls an endpoint that doesn't exist yet | shows the error box with **Try again**, and retry works |
| A page that crashes | crash message shown, rest of the site still works |
| `navigate("exercises", { id: 3 })` | goes to `#/exercises?id=3` |
| Code panel: Run (Java) | "Success", output shown (around 375 ms) |
| Code panel: Submit | calls `onSubmit` |
| Message, confirm dialog | both work, dialog returns the right answer |
| UI kit and API check in light, dark and phone width | nothing overlaps, no sideways scrolling |

## 8. Still to do (Week 7)

- Review the first real pages from Groups 4, 5, 6 and 9 when their pull requests come in.
- Agree on the submission and result endpoints with Groups 5 and 6, so the table columns match.
- Do an accessibility check of the hosted pages (keyboard use, contrast).

## Files changed this week

`frontend/js/pages.js` (new), `frontend/js/ui.js` (new), `frontend/js/status.js` (new), `frontend/js/code-panel.js` (new), `frontend/js/views/ui-kit.js` (new), `frontend/js/router.js`, `frontend/js/app.js`, `frontend/css/styles.css`, `frontend/pages/README.md` and `frontend/pages/_template/index.js` (new). I removed `frontend/js/views/placeholders.js` since `pages.js` does its job now.
