// Demo mode for the Exercises and Lecturer pages, used until the backends from Groups 4-6 exist.
// Exercises and submissions are saved in this browser (localStorage). Test cases are run by calling
// the normal /api/execute endpoint once per test, so the results are real wherever the language
// module is real (Java today).
import { store } from "../../js/dom.js";
import { execute, executeBatch } from "../../js/api.js";

const EXERCISES_KEY = "demo.exercises";
const SUBMISSIONS_KEY = "demo.submissions";

// ---- starter exercises -------------------------------------------------------------------------

const SEED = [
  {
    id: 1,
    title: "Sum of two numbers",
    language: "java",
    difficulty: "Easy",
    description: "Read two whole numbers from standard input (on one line, separated by a space) and print their sum.\n\nExample: for the input 3 4 the program prints 7.",
    starter_code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        // read the two numbers and print their sum
    }
}
`,
    test_cases: [
      { id: 1, input: "3 4", expected_output: "7", hidden: false, points: 1 },
      { id: 2, input: "10 -2", expected_output: "8", hidden: false, points: 1 },
      { id: 3, input: "1000000 2000000", expected_output: "3000000", hidden: true, points: 1 },
    ],
  },
  {
    id: 2,
    title: "Factorial with recursion",
    language: "java",
    difficulty: "Easy",
    description: "Read a number n (0 ≤ n ≤ 20) and print n! using a recursive method.\n\nRemember the base case: 0! = 1.",
    starter_code: `import java.util.Scanner;

public class Main {
    static long factorial(int n) {
        // write the recursive version here
        return 0;
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        System.out.println(factorial(n));
    }
}
`,
    test_cases: [
      { id: 1, input: "5", expected_output: "120", hidden: false, points: 1 },
      { id: 2, input: "0", expected_output: "1", hidden: false, points: 1 },
      { id: 3, input: "20", expected_output: "2432902008176640000", hidden: true, points: 2 },
    ],
  },
  {
    id: 3,
    title: "Count the vowels",
    language: "java",
    difficulty: "Medium",
    description: "Read one line of text and print how many vowels (a, e, i, o, u) it contains. Upper and lower case both count.",
    starter_code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        String line = new Scanner(System.in).nextLine();
        int count = 0;
        // count the vowels in line
        System.out.println(count);
    }
}
`,
    test_cases: [
      { id: 1, input: "hello world", expected_output: "3", hidden: false, points: 1 },
      { id: 2, input: "MPLab", expected_output: "1", hidden: false, points: 1 },
      { id: 3, input: "Programming Language Paradigms", expected_output: "10", hidden: true, points: 1 },
    ],
  },
  {
    id: 4,
    title: "FizzBuzz",
    language: "python",
    difficulty: "Easy",
    description: "Read n and print the numbers from 1 to n, one per line. For multiples of 3 print Fizz, for multiples of 5 print Buzz, and for multiples of both print FizzBuzz.",
    starter_code: `n = int(input())
for i in range(1, n + 1):
    # print Fizz, Buzz, FizzBuzz or the number
    pass
`,
    test_cases: [
      { id: 1, input: "5", expected_output: "1\n2\nFizz\n4\nBuzz", hidden: false, points: 1 },
      { id: 2, input: "15", expected_output: "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz", hidden: true, points: 2 },
    ],
  },
  {
    id: 5,
    title: "Reverse a list",
    language: "haskell",
    difficulty: "Medium",
    description: "Read a line of numbers separated by spaces and print them in reverse order, on one line, separated by spaces. Try writing your own reverse function instead of using the built-in one.",
    starter_code: `myReverse :: [a] -> [a]
myReverse [] = []
myReverse (x:xs) = undefined  -- finish this

main :: IO ()
main = do
  line <- getLine
  putStrLn (unwords (myReverse (words line)))
`,
    test_cases: [
      { id: 1, input: "1 2 3", expected_output: "3 2 1", hidden: false, points: 1 },
      { id: 2, input: "42", expected_output: "42", hidden: true, points: 1 },
    ],
  },
];

// ---- storage -----------------------------------------------------------------------------------

function load(key, fallback) {
  try {
    const raw = store.get(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const save = (key, value) => store.set(key, JSON.stringify(value));
const exercises = () => load(EXERCISES_KEY, null) ?? (save(EXERCISES_KEY, SEED), structuredClone(SEED));
const submissions = () => load(SUBMISSIONS_KEY, []);
const nextId = (items) => items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
const ok = (data) => ({ ok: true, http: 200, data, error: null });
const notFound = (what) => ({ ok: false, http: 404, data: null, error: `${what} not found` });

export function resetDemoData() {
  store.remove(EXERCISES_KEY);
  store.remove(SUBMISSIONS_KEY);
}

// ---- exercises ---------------------------------------------------------------------------------

export function listExercises() {
  return ok(exercises().map(({ test_cases, ...rest }) => ({ ...rest, test_case_count: test_cases.length })));
}

export function getExercise(id) {
  const found = exercises().find((e) => e.id === Number(id));
  return found ? ok(found) : notFound("Exercise");
}

export function saveExercise(exercise) {
  const all = exercises();
  const cleaned = {
    ...exercise,
    test_cases: (exercise.test_cases || []).map((t, i) => ({ ...t, id: i + 1, points: Number(t.points) || 1 })),
  };
  if (cleaned.id) {
    const i = all.findIndex((e) => e.id === cleaned.id);
    if (i < 0) return notFound("Exercise");
    all[i] = cleaned;
  } else {
    cleaned.id = nextId(all);
    all.push(cleaned);
  }
  save(EXERCISES_KEY, all);
  return ok(cleaned);
}

export function deleteExercise(id) {
  save(EXERCISES_KEY, exercises().filter((e) => e.id !== Number(id)));
  return ok(null);
}

// ---- running test cases ------------------------------------------------------------------------

/** Compare outputs the way most judges do: ignore \r, trailing spaces and blank lines at the end. */
export function sameOutput(actual, expected) {
  const clean = (s) => String(s ?? "").replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).join("\n").trimEnd();
  return clean(actual) === clean(expected);
}

/** Runs every test case one after the other. onProgress(done, total) is called after each one. */
export async function runTests(exercise, language, source_code, onProgress) {
  const results = [];
  const tests = exercise.test_cases || [];
  if (tests.length === 0) return results;

  // If the backend has a batch endpoint (our Java module does), compile once and run all the
  // tests in one request. If not, fall back to running them one at a time.
  const batch = await executeBatch({ language, source_code, inputs: tests.map((t) => t.input + "\n") });
  const runs = batch && batch.results && batch.results.length === tests.length ? batch.results
    : batch && batch.status === "compile_error" ? tests.map(() => batch)
    : null;
  if (runs && onProgress) onProgress(tests.length - 1, tests.length);

  for (const [i, test] of tests.entries()) {
    const run = runs ? runs[i] : await execute({ language, source_code, stdin: test.input + "\n" });
    results.push({
      test_case_id: test.id,
      hidden: !!test.hidden,
      points: Number(test.points) || 1,
      input: test.input,
      expected_output: test.expected_output,
      status: run.status,
      stdout: run.stdout,
      stderr: run.stderr,
      time_ms: run.execution_time_ms || run.round_trip_ms || null,
      mock: !!run.mock,
      passed: !run.mock && run.status === "success" && sameOutput(run.stdout, test.expected_output),
    });
    if (onProgress) onProgress(results.length, tests.length);
  }
  return results;
}

function score(results) {
  return {
    score: results.filter((r) => r.passed).reduce((sum, r) => sum + r.points, 0),
    max_score: results.reduce((sum, r) => sum + r.points, 0),
  };
}

// ---- submissions -------------------------------------------------------------------------------

export async function submitSolution({ exercise, student, language, source_code }, onProgress) {
  const results = await runTests(exercise, language, source_code, onProgress);
  const all = submissions();
  const submission = {
    id: nextId(all),
    exercise_id: exercise.id,
    exercise_title: exercise.title,
    student,
    language,
    source_code,
    submitted_at: new Date().toISOString(),
    results,
    ...score(results),
    feedback: "",
    grade: "",
  };
  all.push(submission);
  save(SUBMISSIONS_KEY, all);
  return ok(submission);
}

export function listSubmissions({ exercise_id, student } = {}) {
  const rows = submissions()
    .filter((s) => !exercise_id || s.exercise_id === Number(exercise_id))
    .filter((s) => !student || s.student.toLowerCase() === String(student).toLowerCase())
    .sort((a, b) => b.id - a.id);
  return ok(rows);
}

export function getSubmission(id) {
  const found = submissions().find((s) => s.id === Number(id));
  return found ? ok(found) : notFound("Submission");
}

export async function rerunSubmission(id, onProgress) {
  const all = submissions();
  const sub = all.find((s) => s.id === Number(id));
  if (!sub) return notFound("Submission");
  const exercise = exercises().find((e) => e.id === sub.exercise_id);
  if (!exercise) return { ok: false, http: 404, data: null, error: "The exercise was deleted" };
  sub.results = await runTests(exercise, sub.language, sub.source_code, onProgress);
  Object.assign(sub, score(sub.results));
  save(SUBMISSIONS_KEY, all);
  return ok(sub);
}

export function saveFeedback(id, { feedback, grade }) {
  const all = submissions();
  const sub = all.find((s) => s.id === Number(id));
  if (!sub) return notFound("Submission");
  Object.assign(sub, { feedback, grade });
  save(SUBMISSIONS_KEY, all);
  return ok(sub);
}
