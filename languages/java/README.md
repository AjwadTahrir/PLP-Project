# MPLab Java Module (Group 3)

Compiles and runs Java programs for MPLab through the shared execution API.

```
POST /api/execute         {"language":"java","source_code":"...","stdin":""}
→ {"status":"success","stdout":"30\n","stderr":"","exit_code":0, ...}

POST /api/execute/batch   {"language":"java","source_code":"...","inputs":["3 4\n","10 -2\n"]}
→ {"status":"success", "results":[ {...one result per input...} ]}     (compiles once, used for test cases)
```

## Quick start

Requirements: **JDK 17 or newer** (OpenJDK 21 recommended). Nothing else is needed: no Maven, no internet.

| | Windows (PowerShell) | Linux / macOS |
|---|---|---|
| Build | `.\scripts\build.ps1` | `sh scripts/build.sh` |
| Test (33 tests) | `.\scripts\test.ps1` | `sh scripts/test.sh` |
| Same tests inside Docker (sandbox) | `.\scripts\test-docker.ps1` | `sh scripts/test-docker.sh` |
| Run API + UI | `.\scripts\run-server.ps1` | `sh scripts/run-server.sh` |

Then open http://127.0.0.1:8080.

## Layout

```
languages/java/
├── src/main/java/mplab/javarunner/
│   ├── LanguageExecutor.java   interface shared by all language modules
│   ├── JavaExecutor.java       compile → run → classify
│   ├── SourceAnalyzer.java     file name + main class detection
│   ├── ProcessRunner.java      process, stdin, timeout, output cap
│   ├── Sandbox.java            local (dev) / docker (VM)
│   ├── ExecutionRequest.java   ┐
│   ├── ExecutionResult.java    ├ API types
│   ├── ExecutionStatus.java    ┘
│   ├── ExecutorConfig.java     limits from environment variables
│   ├── ApiServer.java          HTTP endpoints + static UI
│   └── Json.java               dependency-free JSON
├── src/test/java/.../ModuleTests.java
├── examples/          Task D concept programs (served at /api/examples/java)
├── cli-experiments/   Task B command-line demo programs
├── deploy/            faculty VM setup: install-on-vm.sh + mplab-java.service (not run on the VM yet)
└── scripts/           build / test / test-docker / run-server (.ps1 and .sh)
```

## Configuration

| Env variable | Default | |
|---|---|---|
| `MPLAB_SANDBOX` | `local` | `docker` on the VM |
| `MPLAB_DOCKER_IMAGE` | `eclipse-temurin:21-jdk` | |
| `MPLAB_JAVA_HOME` | `$JAVA_HOME` | |
| `MPLAB_JAVA_TIME_LIMIT_MS` | `5000` | |
| `MPLAB_JAVA_COMPILE_LIMIT_MS` | `20000` | |
| `MPLAB_JAVA_MEMORY_MB` | `256` | |
| `MPLAB_MAX_OUTPUT_BYTES` | `65536` | |
| `MPLAB_MAX_CONCURRENT` | `4` | |

Server flags: `--host 127.0.0.1 --port 8080 --static ../../frontend --examples examples`.

## Using it from the execution controller (Group 2)

* **Over HTTP (recommended):** forward requests with `language == "java"` to `http://127.0.0.1:8083/api/execute`. The response is already in the shared format. For test cases there's also `/api/execute/batch`, which compiles once and runs every input (see [`docs/week4/java-module-controller-integration.md`](../../docs/week4/java-module-controller-integration.md)).
* **In-process (if the controller is Java):** `new JavaExecutor(ExecutorConfig.fromEnvironment()).execute(new ExecutionRequest("java", code, stdin)).toJson()`. Only the *tooling* runs in-process; the submitted program still runs in a child process or container.

See [`docs/week1/04-api-proposal.md`](../../docs/week1/04-api-proposal.md) for every status value.

## On the faculty VM

`sudo bash languages/java/deploy/install-on-vm.sh` installs OpenJDK 21, pulls the Docker sandbox image and starts the module as the `mplab-java` service on `127.0.0.1:8083`. It hasn't been run on the VM yet because we don't have access so far (see [`docs/week5/vm-deployment-and-sandbox.md`](../../docs/week5/vm-deployment-and-sandbox.md)).
