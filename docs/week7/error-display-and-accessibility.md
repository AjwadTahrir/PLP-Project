# Week 7: error display with Group 8, and accessibility check

## Error display

Group 8's `describeExecution()` was only used in the playground. `js/error-display.js` now combines it with the line numbers from `parseDiagnostics()`, and every page that shows a failed run uses it:

- **Playground:** same behaviour, but the logic is shared and the run time also shows when it is 0 ms.
- **Editor on the Exercises page:** error box, highlighted line, and a link that jumps to the line.
- **Latest submission, My submissions, Lecturer review:** the compile error, or the first test that crashed or timed out. For students, hidden tests are skipped because the error text can reveal their input.

## Bugs found while testing the pages in PR 34

PR 34 rewrote the Exercises and Lecturer pages to match Groups 4 and 6. These bugs were in that version:

| Bug | Cause |
|---|---|
| The exercise description, latest submission and submission details were empty | `card()` was called with elements instead of `{ body }` |
| The lecturer's question editor stayed on "Loading question..." | Same |
| Changing "Visible to students" was not saved | `select()` was given a function instead of `{ onchange }` |
| Editing a question emptied its description, and saved feedback was not shown | A `<textarea>` ignores the `value` attribute |
| Changing the name on My submissions did nothing | It navigated to the address that was already open |
| Tables, stacks and the last column had no styling | The CSS classes did not exist |

## Merged with our own version

The class repository's files were merged into this repository. These parts exist only here and were kept: the Java batch endpoint (used by demo mode, with a fallback when it is missing), the error-line fixes for Python, PHP and Node, the mock controller, and our side-by-side page, now at `#/run-side-by-side` because Group 9's page has the Compare menu item.

## Accessibility

| Problem | Fix |
|---|---|
| Keyboard users could not leave the code editor (Tab always indents) | Esc, then Tab. A hint is shown while the editor has focus |
| Table rows could only be clicked | The first cell is a button; focus stays on it when the table is redrawn |
| Result tabs did not work with arrow keys | Arrow keys, Home, End; tabs and panel are linked with ARIA |
| "Skip to content" went to the playground | It now moves the focus to the page content |
| Inputs without a label (filters, test cases, stdin) | Labelled; validation errors are linked to their field, and the first wrong one gets the focus |
| The run timer was announced ten times a second | Not announced any more |
| Choosing a language with the arrow keys moved the focus to the editor | Focus stays on the menu |
| Grey text was too light in the light theme (3.4-3.9 : 1) and on selected items in the dark theme (4.2 : 1) | Darker / lighter grey, at least 4.5 : 1 |
| Animations ignored "reduce motion" | Turned off when the system asks for it |

Not checked: a real screen reader (NVDA or VoiceOver), and Group 9's Compare page.
