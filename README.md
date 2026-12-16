# MPLab – Group 3 (Java · Shared Web Interface & Code Editor)

Group 3's part of **MPLab**, the Multi-Language Programming Lab (Programming Language Paradigms 2026).

* **Language module:** Java (OpenJDK) → [`languages/java/`](languages/java/)
* **Shared-platform responsibility:** web interface and code editor → [`frontend/`](frontend/)

## Run it

You need JDK 17+ and Python 3 (for the mock controller). Node 18+ is only needed for the extra test tools.

```powershell
cd languages\java
.\scripts\run-server.ps1 -Port 8083          # the Java module
```

In a second terminal, from the repository root:

```powershell
python frontend\tools\mock_controller.py      # replaces Group 2's controller for now, open http://127.0.0.1:8000
```

Java code really runs. The other nine languages get a fake answer marked "mock" until their groups connect their modules.

## Tests

| What | Command | Result (Week 6) |
|---|---|---|
| Java module (unit + HTTP, incl. batch) | `languages\java\scripts\test.ps1` | 33/33 pass |
| Same tests inside Docker (sandbox) | `languages\java\scripts\test-docker.ps1` | not run yet (needs Docker) |
| Error lines from 7 real compilers | `node frontend/tests/diagnostics.test.mjs` | 14/14 pass |
| Cross-group integration (any backend) | `node tools/integration-test.mjs --api http://127.0.0.1:8000/api` | Java 3/3 + batch pass; others mock |

## Deliverables up to Week 6

| Week | Brief requirement | Group 3 deliverable |
|---|---|---|
| **1** | Project plan, architecture and API specification; group contract; leader; Gantt chart | [Project plan](docs/week1/01-project-plan.md) · [API proposal](docs/week1/04-api-proposal.md) · [Gantt chart](docs/week1/05-gantt-chart.md) ([Excel](docs/G3_Gantt_Chart.xlsx)) |
| **2** | Working toolchain demonstration and installation guide | [Java language investigation (Task A)](docs/week2/01-java-language-investigation.md) · [Installation guide (Task B)](docs/week2/02-installation-guide.md) · [CLI experiments (Task B)](docs/week2/03-cli-experiments.md) |
| **3** | Initial module implementation | [Implementation report + test results](docs/week3/01-initial-implementation.md) · [Java module (Task C)](languages/java/) · [Web interface](frontend/) · [Concept examples (Task D)](languages/java/examples/) |
| **4** | Module testing and first integration with the shared website; language module demonstration | [UI and controller](docs/week4/ui-controller-integration.md) · [Java module and controller, batch endpoint](docs/week4/java-module-controller-integration.md) · [Task D demonstration](docs/week4/task-d-demonstration.md) |
| **5** | All ten languages integrated; deployment to the faculty VM | [All languages in the UI + nginx](docs/week5/all-languages-and-deployment.md) · [Error lines for all languages](docs/week5/error-lines-all-languages.md) · [VM deployment + sandbox](docs/week5/vm-deployment-and-sandbox.md) (ready, still waiting for VM access) |
| **6** | Question, submission and testing workflow | [Exercises, Lecturer, Compare pages](docs/week6/exercise-pages-frontend.md) · [Hosting other groups' pages](docs/week6/hosting-other-groups-pages.md) · [Cross-group integration tests](docs/week6/cross-group-integration-tests.md) ([report](docs/week6/integration-test-report.md)) |
| 1–6 | Weekly logbook | [Logbook](docs/logbook.md) |

Word copies of the documents are in [`docs/word/`](docs/word/).

## What's still waiting on others (end of Week 6)

| Waiting for | What |
|---|---|
| Group 2 | The real execution controller (we test with `frontend/tools/mock_controller.py`) |
| Groups 1, 2, 4–10 | Their language modules connected to the controller |
| Groups 4, 5, 6 | Backend for exercises and submissions (the pages use demo data until then) |
| Group 10 / Faculty IT | VM access and Docker, to run `languages/java/deploy/install-on-vm.sh` |

## Repository layout

```
├── docs/
│   ├── week1 … week6/   weekly deliverables
│   ├── diagrams/        images used in the Word documents
│   ├── word/            Word versions of the documents
│   ├── G3_Gantt_Chart.xlsx
│   └── logbook.md
├── languages/java/      Java execution module, tests, examples, VM deployment files
├── frontend/            shared MPLab web interface (HTML/CSS/JS, no build step) + its tests and mock controller
└── tools/               cross-group integration test
```

In the class-wide repository, `languages/java/` and `frontend/` go in the agreed project structure, and `docs/` goes under `docs/group3/`.
