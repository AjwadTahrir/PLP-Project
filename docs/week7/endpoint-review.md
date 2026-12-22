# Week 7: endpoint review (Groups 4, 5 and 6 against our pages)

Checked on 22 December 2026 by reading the other groups' code and documents on GitHub. Groups 4 and 6 have no running server yet, so nothing here has been tried against their real services. The pages were tested against `frontend/tools/mock_backend.py`, which follows the same documents.

## Where each group is

| Group | What exists | Missing before the pages can use real data |
|---|---|---|
| 4 - Questions | Storage is merged; validation and queries are on `group4/lecturer-questions` | HTTP endpoints (`question_service.py` is empty) |
| 5 - Assessment | Assessment core is merged; connecting it to the platform is open (PR 40) | `POST /api/assess` on the platform |
| 6 - Submissions | Database schema and endpoint description (PR 22, open) | The endpoints themselves |

## Endpoints the pages call

| Page action | Call | Owner |
|---|---|---|
| List questions | `GET /api/questions?include_archived=true` | 4 |
| Open a question as student / lecturer | `GET /api/questions/{id}` / `?include_hidden=true` | 4 |
| Create / change / delete | `POST /api/questions`, `PUT` / `DELETE /api/questions/{id}` | 4 |
| Archive / unarchive | `POST /api/questions/{id}/archive`, `/unarchive` | 4 |
| Submit | `POST /api/submissions` | 6 (calls 5) |
| List / open submissions | `GET /api/submissions?...`, `GET /api/submissions/{id}?role=` | 6 |
| Run tests again | `POST /api/submissions/{id}/retest` | 6 (calls 5) |
| Save mark and feedback | `PATCH /api/submissions/{id}/feedback` | 6 |

## Differences found, fixed on our side

| Difference | What the page does now |
|---|---|
| Group 6's `overall_status` is only `graded`, `compile_error` or `not_tested`; our filter used `passed`, `partial`, `timeout` | Works out passed / partial / failed from `passed` and `total` |
| Group 4 names test-case errors `test_cases[1].is_hidden` | Shown next to the test cases as "Test case 2: is_hidden ..." |
| Group 4 requires a description | Checked in the form before saving |
| Group 4 removes `expected_stdout` for students, also on visible tests | Shows "Not provided" instead of "(empty)" |
| Group 4's list has no test count, and a question has no hidden-test count | The count is left out instead of showing 0 |
| Group 6 requires `student_id` | Submitting asks for a name first; without a name the page no longer lists everyone's submissions |
| A backend that answers with a 5xx error made the pages switch to demo data | The error is shown, so work isn't saved in the browser by mistake |

## Still to agree with the groups

1. **Group 4:** how does a lecturer ask for hidden tests? Our page sends `?include_hidden=true`. There is no login, so students could send it too.
2. **Group 4:** can students see the expected output of *visible* tests? The page has a place for it.
3. **Group 4:** could the student view include `hidden_test_count`?
4. **Group 4:** `PUT` sends the full list of test cases; storage has no single call to replace them yet.
5. **Group 6:** hidden results keep `stderr`, which can reveal the hidden input (for example in an exception message). Our page doesn't show it, but the API should remove it.
6. **Groups 4 and 6:** what should deleting a question with submissions return? The page shows whatever `message` comes back.

## Switching from demo to real data

No code change is needed. When `GET /api/questions` answers with a list, the pages use the real API. Set `demoData: false` in `env.js` on the VM so they can never fall back to demo data.
