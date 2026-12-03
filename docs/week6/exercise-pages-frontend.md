# Week 6 – Exercises, Lecturer and Compare pages (frontend)

**Group 3 · M4 (web interface lead)**

The brief's Week 6 milestone is a working question, submission and testing workflow. The backend for that belongs to Groups 4 (questions), 5 (automated assessment) and 6 (submissions and results), and the language comparison to Group 9. To make sure the shared interface is ready when their services are, Group 3 built the **frontend** for all three pages. The backend is not ours, so this document also lists the endpoints the pages expect. That's our proposal for Groups 4–6 to confirm or change.

## 1. What the pages do

### Exercises (students) – `#/exercises`

- A list of exercises as cards: language, difficulty, number of tests, and your best score so far. Search, plus filters for language and difficulty.
- "Submitting as": a name or matric number field. There's no login (outside the project scope), so this name goes with each submission.
- One exercise (`#/exercises?id=3`): task text, worked examples from the test cases that aren't hidden, a note saying how many hidden tests there are, and the editor with the starter code in the required language.
- **Run** tries the code with your own input; **Submit solution** sends it to be checked.
- The result shows points, a score bar, and one row per test. Hidden tests show only pass or fail, never their input or expected output.
- "Your submissions" lists earlier attempts, which can be opened again, with an option to load that code back into the editor.
- Lecturer feedback and grade appear under the result once they're given.
- Your draft code is kept in the browser when you leave the page.

### Lecturer – `#/lecturer`

- **Exercises tab:** every exercise with its number of tests and submissions, and buttons to Edit, see its Submissions, or Delete (with a confirmation).
- **New / edit exercise:**
  - title, language (any of the ten), difficulty and description;
  - starter code in a real editor;
  - test cases, each with input, expected output, a "Hidden" option and points, which can be added and removed;
  - an optional **reference solution**: "Check test cases" runs it on every test, fills in any expected outputs that are empty, and warns about tests it fails.
- **Submissions tab:** all submissions, filtered by exercise, by student, or "only without feedback".
- **Review a submission:**
  - every test including hidden ones, with the expected and actual output side by side;
  - **Run tests again**;
  - the student's code in an editor the lecturer can run with their own input;
  - a grade and comments, which the student then sees.

### Compare – `#/compare`

- Two problems, written in all ten languages in each language's normal style:
  - *Factorial* (recursion): C/Java use the ternary operator; Haskell uses pattern matching; Prolog uses a relation, not a function; JavaScript needs BigInt.
  - *Sum of a list* (loops vs folds): C changes a variable in a loop; JavaScript uses `reduce`; Haskell uses `sum . map read . words`; Prolog uses two recursive rules.
- Pick up to four languages, grouped by paradigm, plus one shared input, then **Run all**. Each program is in its own editor and can be changed.
- The results table shows status, output, run time and number of lines. It also says whether all the languages printed the same answer.
- This page only uses `/api/execute`, so it needs no extra backend. Group 9 can extend it with more problems in `pages/compare/programs.js`.

## 2. Demo mode until the backends exist

The Exercises and Lecturer pages need somewhere to store exercises and submissions, which is Groups 4–6's job. So the pages first check whether `GET /api/exercises` exists:

- **It exists:** everything goes to the backend.
- **It doesn't (404 or no answer):** a yellow *Demo data* banner appears, and exercises and submissions are kept in the browser (localStorage). Test cases are run by calling the normal `/api/execute` once per test, so **the grading is real** wherever the language module is real (Java today). A **Reset demo data** button clears it.

Five starter exercises are included: three in Java (fully gradable now), one in Python and one in Haskell. You can force either mode with `demoData: true` / `false` in `env.js`.

All of this sits in `pages/shared/data.js`. If Groups 4–6 choose different URLs, only the `ENDPOINTS` list at the top of that file needs to change.

## 3. Endpoints the pages expect (proposal for Groups 4, 5, 6)

All JSON, under `/api`. Errors may return `{ "message": "..." }`, which the pages display.

| Method & path | Used for | Owner |
|---|---|---|
| `GET /exercises` | Exercise list (array, or `{ "exercises": [...] }`) | Group 4 |
| `GET /exercises/{id}` | One exercise with its test cases | Group 4 |
| `POST /exercises` | Create | Group 4 |
| `PUT /exercises/{id}` | Update | Group 4 |
| `DELETE /exercises/{id}` | Delete | Group 4 |
| `POST /submissions` | Submit `{ exercise_id, student, language, source_code }`; answer is the graded submission | Groups 6 + 5 |
| `GET /submissions?exercise_id=&student=` | Submission list (array, or `{ "submissions": [...] }`) | Group 6 |
| `GET /submissions/{id}` | One submission | Group 6 |
| `POST /submissions/{id}/run` | Run the test cases again | Group 5 |
| `PUT /submissions/{id}/feedback` | Save `{ feedback, grade }` | Group 6 |

**Exercise**

```json
{
  "id": 1,
  "title": "Sum of two numbers",
  "language": "java",
  "difficulty": "Easy",
  "description": "Read two numbers and print their sum.",
  "starter_code": "public class Main { ... }",
  "reference_solution": "...",
  "test_case_count": 3,
  "test_cases": [
    { "id": 1, "input": "3 4", "expected_output": "7", "hidden": false, "points": 1 }
  ]
}
```

The list endpoint may leave out `test_cases` and send `test_case_count` instead. When students load an exercise, the backend should **not** send `reference_solution`, or the input and expected output of hidden tests. The UI already hides them, but data sent to the browser can always be read.

**Submission**

```json
{
  "id": 7,
  "exercise_id": 1,
  "exercise_title": "Sum of two numbers",
  "student": "Ali bin Ahmad",
  "language": "java",
  "source_code": "...",
  "submitted_at": "2026-12-04T03:20:00Z",
  "score": 2,
  "max_score": 3,
  "feedback": "",
  "grade": "",
  "results": [
    {
      "test_case_id": 1, "hidden": false, "points": 1,
      "input": "3 4", "expected_output": "7",
      "status": "success", "stdout": "7\n", "stderr": "",
      "time_ms": 77, "passed": true
    }
  ]
}
```

`status` uses the same values as `/api/execute`. In demo mode, outputs are compared after removing `\r`, spaces at line ends and blank lines at the end. We suggest Group 5 compares the same way, so students get the same result.

## 4. Testing

Run in the browser through the mock controller, with the real Java module behind it:

| Test | Result |
|---|---|
| Exercise list: 5 cards, demo banner, filters | ✔ |
| Correct Java solution for "Sum of two numbers" | 3/3 points, all tests pass (≈70 ms per test) |
| Wrong solution (`a * b`) | 0/3; visible tests show expected vs actual; the hidden test shows only "Fail" |
| Earlier submissions listed, can be reopened | ✔ |
| Lecturer list shows 2 submissions for that exercise | ✔ |
| Review shows hidden tests' input; Run tests again works | ✔ |
| Grade "B" + comment saved; student sees it under the result | ✔ |
| New exercise with an empty expected output + reference solution → "Check test cases" | filled in `-10` for input `-5`; "The reference solution passes every test" |
| New exercise appears on the student page | ✔ |
| Compare factorial: Java, Python, Haskell, Prolog | Java prints 3628800; the other three show "Mock" until their modules are connected |
| All seven views at phone width, light and dark | no sideways scrolling, nothing crashed |

The 20 comparison programs were also run with real compilers for C, C++, Java, Python, JavaScript, Ruby and PHP. All 14 print the right answer: 3628800 for factorial of 10 and 108 for the sum. The Go, Haskell and Prolog versions still need checking by Groups 6, 9 and 10.

## 5. Files

`frontend/pages/exercises/index.js`, `frontend/pages/lecturer/index.js`, `frontend/pages/compare/index.js`, `frontend/pages/compare/programs.js`, `frontend/pages/shared/data.js`, `frontend/pages/shared/demo.js`, `frontend/pages/shared/results.js` (all new); `frontend/js/pages.js` (pages switched on); `frontend/js/code-panel.js` (`setStdin`); `frontend/css/styles.css`.
