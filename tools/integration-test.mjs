// Cross-group integration test for MPLab (Task E, Week 6).
// Sends the same three programs per language as the #/api-check page to whatever backend you
// point it at (Group 2's controller, our mock, or a single module) and can write a report.
//
// Only needs Node 18+ (uses the built-in fetch), no npm packages.
//
//   node tools/integration-test.mjs                                   # http://127.0.0.1:8000/api
//   node tools/integration-test.mjs --api http://10.0.0.5/api
//   node tools/integration-test.mjs --report docs/week6/integration-test-report.md
//
// Exits with 1 if any check fails. Mock answers aren't counted as failures.
import fs from "node:fs";
import { LANGUAGES } from "../frontend/js/languages.js";
import { checksFor } from "../frontend/js/samples.js";

const args = process.argv.slice(2);
const arg = (name, def) => (args.includes(name) ? args[args.indexOf(name) + 1] : def);
const API = arg("--api", "http://127.0.0.1:8000/api").replace(/\/$/, "");
const REPORT = arg("--report", null);
const STATUSES = ["success", "compile_error", "runtime_error", "timeout", "memory_limit_exceeded",
  "unsupported_language", "invalid_request", "internal_error"];

async function call(method, path, body) {
  const started = Date.now();
  try {
    const res = await fetch(API + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(60000),
    });
    let json = null;
    try { json = await res.json(); } catch { /* not JSON */ }
    return { http: res.status, json, ms: Date.now() - started };
  } catch (err) {
    return { http: 0, json: null, ms: Date.now() - started, error: String(err.message || err) };
  }
}

/** Required fields from our API proposal. Missing ones get reported. */
function contractProblems(r) {
  const problems = [];
  if (!r || typeof r !== "object") return ["answer is not JSON"];
  for (const f of ["status", "stdout", "stderr", "exit_code"]) if (!(f in r)) problems.push(`missing "${f}"`);
  if ("status" in r && !STATUSES.includes(r.status)) problems.push(`unknown status "${r.status}"`);
  return problems;
}

const rows = [];
const endpointRows = [];
let failed = 0, passed = 0, mocked = 0, skipped = 0;
const log = (s) => process.stdout.write(s + "\n");

log(`MPLab integration test against ${API}\n`);

// ---- endpoints -----------------------------------------------------------------------------------
const health = await call("GET", "/health");
endpointRows.push(["GET /health", health.http === 200, `HTTP ${health.http || "no answer"}`]);
const langs = await call("GET", "/languages");
const list = Array.isArray(langs.json) ? langs.json : langs.json?.languages;
endpointRows.push(["GET /languages", Array.isArray(list), Array.isArray(list) ? `${list.length} languages` : `HTTP ${langs.http}`]);
const unknown = await call("POST", "/execute", { language: "cobol", source_code: "x", stdin: "" });
endpointRows.push(["Unknown language", unknown.json?.status === "unsupported_language", `status "${unknown.json?.status}"`]);
for (const [name, ok, note] of endpointRows) {
  log(`${ok ? "OK     " : "PROBLEM"} ${name.padEnd(18)} ${note}`);
  if (!ok) failed++;
}
log("");

const available = new Map((list || []).map((l) => [l.id, l]));

// ---- languages -----------------------------------------------------------------------------------
for (const lang of LANGUAGES) {
  const meta = available.get(lang.id);
  if (meta && !meta.available) {
    rows.push({ lang, verdicts: ["skipped", "skipped", "skipped"], notes: "module not available yet", ms: 0 });
    skipped++;
    log(`${lang.name.padEnd(11)} skipped (not available yet)`);
    continue;
  }
  const verdicts = [];
  const notes = [];
  let ms = 0;
  for (const check of checksFor(lang.id)) {
    const r = await call("POST", "/execute", { language: lang.id, source_code: check.code, stdin: check.stdin });
    ms += r.ms;
    const body = r.json || {};
    if (body.mock) {
      verdicts.push("mock");
      mocked++;
      continue;
    }
    const problems = contractProblems(body);
    const statusOk = check.expect.includes(body.status);
    const outOk = !check.stdoutIncludes || String(body.stdout || "").includes(check.stdoutIncludes);
    if (statusOk && outOk) {
      verdicts.push(problems.length ? "pass*" : "pass");
      passed++;
      if (problems.length) notes.push(`${check.name}: ${problems.join(", ")}`);
    } else {
      verdicts.push("FAIL");
      failed++;
      notes.push(`${check.name}: expected ${check.expect.join("/")}, got ${body.status ?? (r.error || "HTTP " + r.http)}`);
    }
  }
  rows.push({ lang, verdicts, notes: notes.join("; "), ms });
  log(`${lang.name.padEnd(11)} ${verdicts.map((v) => v.padEnd(7)).join(" ")} ${(ms / 1000).toFixed(1)} s ${notes.join("; ")}`);
}

// ---- batch endpoint (compile once, run many) -----------------------------------------------------
const batch = await call("POST", "/execute/batch", {
  language: "java",
  source_code: "import java.util.Scanner;\npublic class Main { public static void main(String[] a) { Scanner s = new Scanner(System.in); System.out.println(s.nextInt() + s.nextInt()); } }",
  inputs: ["3 4\n", "10 -2\n", "1000000 2000000\n"],
});
const batchOk = batch.json?.status === "success" && batch.json.results?.map((x) => String(x.stdout).trim()).join(",") === "7,8,3000000";
const batchNote = batch.http === 404 ? "not offered by this backend" : batchOk ? `3 inputs, one compile, ${batch.ms} ms` : `unexpected answer (HTTP ${batch.http})`;
log(`\nJava batch  ${batch.http === 404 ? "n/a" : batchOk ? "pass" : "FAIL"}  ${batchNote}`);
if (batch.http !== 404 && !batchOk) failed++;

log(`\n${passed} passed, ${failed} failed, ${mocked} answered by a mock, ${skipped} languages skipped`);

// ---- markdown report -----------------------------------------------------------------------------
if (REPORT) {
  const stamp = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";
  const md = [
    "# MPLab integration test report",
    "",
    `Generated by \`tools/integration-test.mjs\` on ${stamp}, against \`${API}\`.`,
    "",
    "**Pass** = right status and output · **pass\\*** = right result but the answer is missing fields from the agreed API · " +
      "**mock** = answered by the mock controller, the code was not really run · **skipped** = the backend says the module isn't available.",
    "",
    "## Endpoints",
    "",
    "| Check | Result | Note |",
    "|---|---|---|",
    ...endpointRows.map(([n, ok, note]) => `| ${n} | ${ok ? "OK" : "**Problem**"} | ${note} |`),
    `| Java batch (\`POST /execute/batch\`) | ${batch.http === 404 ? "n/a" : batchOk ? "OK" : "**Problem**"} | ${batchNote} |`,
    "",
    "## Languages",
    "",
    "| Language | Owner | Correct program | Syntax error | Runtime error | Time | Notes |",
    "|---|---|---|---|---|---|---|",
    ...rows.map((r) => `| ${r.lang.name} | Group ${r.lang.group} | ${r.verdicts.join(" | ")} | ${(r.ms / 1000).toFixed(1)} s | ${r.notes || ""} |`),
    "",
    `**Total:** ${passed} passed, ${failed} failed, ${mocked} answered by a mock, ${skipped} languages skipped.`,
    "",
  ].join("\n");
  fs.writeFileSync(REPORT, md);
  log(`Report written to ${REPORT}`);
}

process.exit(failed ? 1 : 0);
