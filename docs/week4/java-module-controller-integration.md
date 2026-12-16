# Weeks 4–5: Java module and the execution controller

**Group 3 · M2 (Java execution engine)** · Gantt task: *Integrate with execution controller (Group 2)* (W4–W5, with M4)

## 1. How the controller calls the Java module

Back in Week 1 we gave Group 2 two options. Their controller isn't written in Java, so it will use the HTTP one:

| Item | Value |
|---|---|
| Address on the VM | `http://127.0.0.1:8083` (only reachable from the VM itself) |
| Run one program | `POST /api/execute`, with the request and response format we agreed on |
| Run one program on many inputs | `POST /api/execute/batch`, added this week (see §2) |
| Examples for the Examples menu | `GET /api/examples/java` |
| Is the module up? | `GET /api/health` returns `{"status":"ok","module":"java","version":"javac 21.x","sandbox":"docker"}` |

For `language == "java"` the controller just forwards the request body as it is and passes our answer back without changing it. Our HTTP status codes already follow the proposal: 200 for any program result (compile and runtime errors included), 400 for a bad request or an unknown language, and 500 if something goes wrong on the server.

Group 2's controller isn't ready yet, so we test this same path with `frontend/tools/mock_controller.py`, which forwards Java requests to port 8083 in the same way.

## 2. New: batch execution (compile once, run many)

Automated assessment (Group 5) runs each submission against several test cases. With `/api/execute` the Java code gets recompiled for every single test, and compiling is the slow part. The new endpoint compiles once and then runs the program once per input:

```json
POST /api/execute/batch
{ "language": "java", "source_code": "...", "inputs": ["3 4\n", "10 -2\n", "1000000 2000000\n"] }
```

Example answer (shortened, the times are just examples):

```json
{
  "status": "success",
  "message": "Compiled once, ran 3 inputs",
  "compile_time_ms": 310,
  "results": [
    { "status": "success", "stdout": "7\n", "stderr": "", "exit_code": 0, "execution_time_ms": 64, ... },
    { "status": "success", "stdout": "8\n", ... },
    { "status": "success", "stdout": "3000000\n", ... }
  ]
}
```

- `status` is the result of compiling. If the code doesn't compile you get the normal `compile_error` result and `results` is empty.
- Each item in `results` is a normal execution result, so if one input crashes the others still run.
- A request can have at most 50 inputs, and each one has the usual 64 KB stdin limit.
- Other languages answer `unsupported_language` (400), so the controller can tell which modules support batching.

**Measured:** with the batch endpoint three inputs took 529 ms, compared to about 1.1 s for three separate `/api/execute` calls. The more test cases there are, the bigger the difference.

The Exercises and Lecturer pages already use it. They try the batch endpoint first and go back to one call per test if a language doesn't have it.

## 3. Code changes

| File | Change |
|---|---|
| `JavaExecutor.java` | Split `compileAndRun` into `compile()` and `runOnce()`, added `executeBatch()` |
| `ApiServer.java` | New handler for `/api/execute/batch` |
| `ModuleTests.java` | 6 new tests: batch success, one input crashing, compile error, empty list rejected, and two over HTTP |

## 4. Tests

`languages/java/scripts/test.ps1`: 33 passed, 0 failed (the 27 from before plus 6 new batch tests).

| New test | Result |
|---|---|
| batch: compiles once and runs every input (`8 2`, `9 3`, `100 10`) | PASS, outputs 4, 3, 10 |
| batch: one crashing input (`1 0`) doesn't stop the others | PASS, `runtime_error` then `success` |
| batch: compile error returns no results | PASS |
| batch: empty input list is rejected | PASS, `invalid_request` |
| http: `POST /api/execute/batch` java | PASS |
| http: batch with another language gives 400 | PASS |

The cross-group test tool (`tools/integration-test.mjs`, see Week 6) also checks the batch endpoint through the controller path, and it passes.

## 5. Still needed from Group 2

- The real controller, forwarding `java` to `http://127.0.0.1:8083`.
- A decision on whether the controller exposes `/api/execute/batch` to Group 5, or whether Group 5 calls each module's batch endpoint directly.
- The final API wording from Group 1. In the meantime we've added the batch endpoint to our own proposal (`docs/week1/04-api-proposal.md`, §7).
