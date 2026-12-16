# Group 3 – Gantt Chart (8 weeks)

Prepared in Week 1 and updated weekly (Brief §5.3). **Last update: Week 6 (14–20 Dec 2026).** Week 1 started on **Monday 9 November 2026**, so the eight weeks run to **Sunday 3 January 2027**.

> GitHub renders the Mermaid chart below; `docs/diagrams/05-gantt-chart-1.png` is the same chart as an image for the report. The Excel version (`docs/G3_Gantt_Chart.xlsx`) has the same tasks with editable dates and statuses.
>
> Colours in the image: light grey = done, white = in progress, dark grey = planned. The red line marks today.

```mermaid
gantt
    title MPLab – Group 3 (Java + Shared Web Interface) – status in Week 6 (14–20 Dec 2026)
    dateFormat  YYYY-MM-DD
    axisFormat  %d %b
    tickInterval 1week
    weekday monday
    %% Week 1 starts Monday 9 Nov 2026 (Week 6 = 14-20 Dec 2026)
    section Management
    Group contract, roles, leader          :done,    m1, 2026-11-09, 3d
    Project plan + Gantt                   :done,    m2, 2026-11-09, 5d
    Weekly logbook                         :active,  m3, 2026-11-09, 56d
    Integration committee meetings         :active,  m4, 2026-11-09, 56d

    section Task A – Investigation
    Java language investigation            :done,    a1, 2026-11-11, 10d

    section Task B – Installation
    OpenJDK install (local)                :done,    b1, 2026-11-16, 5d
    CLI experiments + installation guide   :done,    b2, 2026-11-16, 5d
    OpenJDK + module on the faculty VM     :active,  b3, 2026-12-07, 5d

    section Task C – Java module
    API proposal to Group 1                :done,    c0, 2026-11-09, 5d
    Executor, sandbox, HTTP adapter        :done,    c1, 2026-11-23, 5d
    Integrate with controller (mock)       :done,    c2, 2026-11-30, 10d
    Batch execution (compile once)         :done,    c4, 2026-12-07, 5d
    Docker sandbox test on the VM          :active,  c3, 2026-12-07, 12d

    section Shared web interface
    Architecture + wireframe               :done,    w0, 2026-11-09, 5d
    Shell, router, editor, playground      :done,    w1, 2026-11-16, 12d
    Connect UI to controller               :done,    w2, 2026-11-30, 5d
    All 10 languages in UI                 :done,    w3, 2026-12-07, 5d
    Exercises, Lecturer, Compare pages     :done,    w4, 2026-12-14, 5d
    Error display (G8) + accessibility     :         w5, 2026-12-21, 5d

    section Task D – Examples
    7 Java concept programs                :done,    d1, 2026-11-18, 8d
    Demonstrate via MPLab                  :done,    d2, 2026-11-30, 5d

    section Task E – Testing
    Unit + HTTP tests                      :done,    e1, 2026-11-23, 5d
    Error-line tests (7 compilers)         :done,    e3, 2026-12-07, 5d
    Cross-group integration tests          :active,  e2, 2026-12-14, 12d

    section Reports
    Technical report + presentation        :         r1, 2026-12-21, 12d

    section Milestones
    W1 API agreed                          :milestone, ms1, 2026-11-13, 0d
    W3 Initial implementation              :milestone, ms3, 2026-11-27, 0d
    W4 Language module demo                :milestone, ms4, 2026-12-04, 0d
    W5 Integrated platform on VM           :milestone, ms5, 2026-12-11, 0d
    W6 Assessment workflow (frontend)      :milestone, ms6, 2026-12-18, 0d
    W8 Final demo                          :milestone, ms8, 2027-01-01, 0d
```

## 2. Table version

Weeks start on Monday: **W1** 9 Nov · **W2** 16 Nov · **W3** 23 Nov · **W4** 30 Nov · **W5** 7 Dec · **W6** 14 Dec (this week) · **W7** 21 Dec · **W8** 28 Dec 2026 (ends 3 Jan 2027).

| Task | Owner | W1 | W2 | W3 | W4 | W5 | W6 | W7 | W8 | Status (Week 6) |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Group contract, roles, plan, Gantt | M1 | ■ | | | | | | | | Done |
| API proposal / architecture | M2, M4 | ■ | | | | | | | | Done |
| Task A – Java investigation | M5 | ■ | ■ | | | | | | | Done |
| Task B – Install OpenJDK + guide (local) | M3 | | ■ | | | | | | | Done |
| Task B – CLI experiments | M5 | | ■ | | | | | | | Done |
| Task C – Java module v0.3 | M2, M3 | | | ■ | | | | | | Done |
| Shared UI v0.3 (editor, run, output) | M4, M5 | | ■ | ■ | | | | | | Done |
| Task D – 7 concept examples | M1 | | ■ | ■ | | | | | | Done |
| Task D – demonstrate via MPLab | M1 | | | | ■ | | | | | Done |
| Connect UI to controller + API check page | M4 | | | | ■ | | | | | Done (mock controller) |
| Integration with Group 2's controller | M2, M4 | | | | ■ | ■ | | | | Done on our side; **waiting for Group 2** |
| All 10 languages in UI (paradigm menu, offline editor) | M4, M5 | | | | | ■ | | | | Done |
| Error lines checked for 7 compilers | M5 | | | | | ■ | | | | Done (14/14 tests) |
| Batch execution `/api/execute/batch` | M2 | | | | | ■ | | | | Done (33/33 tests) |
| VM deployment script + service | M3 | | | | | ■ | | | | In progress (script written; waiting for VM access) |
| Docker sandbox test | M3, M2 | | | | | ■ | ■ | | | In progress (script ready; waiting for Docker/VM) |
| Exercises, Lecturer, Compare pages (frontend) | M4, M5 | | | | | | ■ | | | Done (demo data until Groups 4–6's backend) |
| Task E – cross-group integration tests | M3 | | | | | | ■ | ■ | | In progress (tool + first report done) |
| Error display with G8, accessibility | M5, M4 | | | | | | | ■ | | Planned |
| Technical report + presentation | All | | | | | | | ■ | ■ | Planned |
| Logbook | M1 | ■ | ■ | ■ | ■ | ■ | ■ | ■ | ■ | Ongoing (up to date to W6) |

Legend: M1–M5 = members as listed in the project plan (M4 = Tiew Yi Xu).
