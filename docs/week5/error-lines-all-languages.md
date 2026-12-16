# Week 5: Error lines for all languages in the editor

**Group 3 · M5 (code editor & playground)** · Gantt task: *All 10 languages in the UI* (W5, with M4)

When a program fails, the playground marks the error line in red and lists it under **Errors** with a clickable "Line N". The line numbers come from `frontend/js/diagnostics.js`, which reads them out of the compiler or interpreter output. Up to Week 4 we had only checked this with Java, so this week we tested it against real error output from seven toolchains.

## How we tested it

1. Ran the syntax-error and runtime-error test programs (`frontend/js/samples.js`) with the real compilers on our laptop: gcc 16, g++ 16, javac 27, Python 3.14, Node 24, Ruby 4.0 and PHP 8.2.
2. Saved the exact error output in `frontend/tests/fixtures/error-output.json`, replacing our laptop's folder paths with `/code/` so it looks like it would in the sandbox on the VM.
3. Wrote `frontend/tests/diagnostics.test.mjs` to check that the right line gets picked up:

```powershell
node frontend/tests/diagnostics.test.mjs
```

## What we found and fixed

| Language | Before | Problem | Fix |
|---|---|---|---|
| Python, syntax error | line 1 was found, but as a *stack trace* line | The playground only highlights trace lines for runtime errors, so Python syntax errors weren't getting highlighted at all | `File "...", line N` now only counts as a trace when there's a `Traceback` |
| PHP, syntax error | line 3 showed up twice | PHP prints every message to both stdout and stderr | One entry per line number |
| PHP, runtime error | line 2 showed up three times | Same thing, plus the "thrown in ..." line | One entry per line number |
| JavaScript, runtime error | line 2 listed as an error and also as a trace | Node prints the line in the header and then again in the stack trace | One entry per line number |

## Results after the fix: 14/14 pass

| Language | Syntax error | Runtime error |
|---|---|---|
| C (gcc) | line 2, OK | no line (C's `exit(3)` doesn't print one), OK |
| C++ (g++) | line 2, OK | no line (an uncaught exception doesn't print one), OK |
| Java | line 3, OK | line 4, stack trace, OK |
| Python | line 1, now as an error, OK | line 1, traceback, OK |
| JavaScript | line 1, OK | line 2, OK |
| Ruby | line 1, OK | line 1, OK |
| PHP | line 3, once, OK | line 2, once, OK |

**Not tested yet:** Go, Haskell and Prolog, since none of us have those toolchains installed. `diagnostics.js` already has patterns for their usual formats (`main.go:3:5`, `main.hs:3:5:`, `main.pl:3:`), and we'll add their real output to the fixtures file once Groups 6, 9 and 10 connect their modules.

## Note for Group 8 (error reporting)

Because PHP also prints errors to stdout, they show up in the **Output** tab too. We've stopped them being listed twice under Errors, but it would be cleaner if the PHP module (Group 8) set `display_errors=stderr`.
