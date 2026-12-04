# Week 4: Connecting the web interface to the execution controller

**Group 3 · Tiew Yi Xu (web interface lead)** · Gantt tasks: *Connect UI to the execution controller* (W4) and *Integrate with execution controller (Group 2)* (W4–W5, with M2)

## What this week was about

Up to Week 3 the web interface sent its requests directly to our own Java module. That changes in the final system: the UI talks to Group 2's execution controller, and the controller decides which language module gets each request. So this week was mostly about getting the UI ready for that, plus building two tools so we could test it before Group 2's controller is done.

```
Browser (our UI) --/api--> Execution controller (Group 2) --> Java module (Group 3)
                                                          \--> the other nine modules
```

## 1. Telling the UI where the controller is

The backend address used to be hardcoded. Now the UI looks for it in this order:

1. `?api=...` in the page address. Useful when testing against someone else's laptop.
2. `frontend/env.js`, a small settings file that whoever deploys the site can edit.
3. If neither is set, `/api`.

On the faculty VM, nginx will serve the UI and forward `/api` to the controller on the same host. So `/api` works there without any changes, and because everything comes from one origin we avoid CORS issues.

`env.js` also has the version text for the footer (`v0.6 (Week 6)`). Small thing, but during a demo it's nice to see right away which version is actually running.

## 2. Coping with small differences in the controller's answers

The response format is fixed in our API proposal, but realistically another group could send `"OK"` instead of `"success"`, or `exitCode` instead of `exit_code`. I didn't want something like that to break the page, so `api.js` now passes every response through `normalizeResult()`, which:

- accepts a few obvious alternative spellings (`ok`, `passed`, `syntax_error`, `time_limit_exceeded`, `output`, `exitCode` ...)
- turns any status we don't recognise into `internal_error` with a readable message, so the user doesn't just get a blank screen
- records each difference it finds in `contract_warnings`, and the API check page shows them. This way we can tell Group 2 exactly what's wrong instead of just "it doesn't work".

To test it I gave it a response with `"status": "OK"`, `"output"` and `"exitCode"`. The result displayed fine and it listed four warnings.

I also added `api.get/post/put/del` for the other groups' endpoints. They share the same timeout and error handling, so the other groups don't have to write their own.

## 3. A mock controller for testing

We needed to test before Group 2's controller was ready, so I wrote `frontend/tools/mock_controller.py`. It's a short Python script that doesn't need any extra packages. It:

- serves the web interface on port 8000
- forwards Java requests to our actual Java module on port 8083
- answers every other language with a fake result marked `"mock": true` and the message *"Mock response - the code was not actually run"*.

With this we could test the real request path (browser, then controller, then module) for Java, and also check how the UI handles all ten languages. It's only meant for local testing, and the example nginx config blocks the `tools/` folder so it can't end up being served on the VM.

## 4. The API check page

`#/api-check` is a page that isn't in the menu. It sends three small programs to each language:

| Check | Program | Expected status |
|---|---|---|
| Runs a correct program | reads `42` from stdin and prints `MPLab OK 42` | `success`, and the output must contain `MPLab OK 42` |
| Reports a syntax error | for example a missing `;` or bracket | `compile_error` (interpreted languages can also answer `runtime_error`) |
| Reports a runtime error | division by zero, `exit(3)`, `panic`, an uncaught exception ... | `runtime_error` |

It also checks that `/health` responds, that `/languages` comes back in the agreed format, and that asking for an unknown language gives `unsupported_language`.

Each result is shown as **Pass**, `Pass*` (it worked, but the response doesn't completely follow the agreed format), **Fail**, or **Mock**. Mock answers are never counted as passes. You can click any result to see the raw response from the server.

The test programs are in `frontend/js/samples.js`. Before relying on them I ran each one on my own machine with the real compilers, for the seven languages I have installed:

| Language | Correct program | Syntax error | Runtime error |
|---|---|---|---|
| C (gcc 16.2) | prints `MPLab OK 42` | fails to compile, exit 1 | exit code 3 |
| C++ (g++ 16.2) | prints `MPLab OK 42` | fails to compile, exit 1 | uncaught exception, exit 3 |
| Java (JDK 27) | prints `MPLab OK 42` | `';' expected`, exit 1 | `ArithmeticException`, exit 1 |
| Python 3.14 | prints `MPLab OK 42` | `SyntaxError`, exit 1 | `ZeroDivisionError`, exit 1 |
| JavaScript (Node 24) | prints `MPLab OK 42` | `SyntaxError`, exit 1 | `TypeError`, exit 1 |
| Ruby 4.0 | prints `MPLab OK 42` | syntax error, exit 1 | `RuntimeError`, exit 1 |
| PHP 8.2 | prints `MPLab OK 42` | `Parse error`, exit 255 | uncaught `Exception`, exit 255 |

Go, Haskell and Prolog aren't installed on my laptop, so I couldn't try those programs. Groups 6, 9 and 10 should run them once their modules are up.

## 5. Results this week

| Setup | Endpoints | Java | Other nine languages |
|---|---|---|---|
| UI -> mock controller -> Java module | 3/3 OK | 3/3 Pass (about 1.1 s for all three) | answered by the mock (27 "Mock" results, none counted as passes) |
| UI -> Java module directly | 3/3 OK | 3/3 Pass | skipped, marked "not available yet" |

The normal playground worked through the mock controller as well: Java runs, the seven concept examples load, and the other languages show the "not available yet" message.

## 6. What we still need from Group 2

- Keep the `/api` prefix on the controller (`/api/execute`, `/api/languages`, `/api/health`). Then neither the nginx config nor the UI has to change.
- A `GET /api/languages` endpoint that says which modules are available. The UI uses it to label languages "coming soon".
- If the controller runs on a different host or port than the UI while testing, it needs to send CORS headers (our Java module already does this).
- Responses within 30 seconds. After that the UI gives up and shows "The server did not answer in time".

## Files changed this week

`frontend/env.js` (new), `frontend/js/config.js`, `frontend/js/api.js`, `frontend/js/samples.js` (new), `frontend/js/views/api-check.js` (new), `frontend/js/app.js`, `frontend/index.html`, `frontend/tools/mock_controller.py` (new).
