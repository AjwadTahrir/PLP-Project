"""Mock of the questions and submissions backend, for testing the frontend only. Never deploy this.

    python frontend/tools/mock_backend.py            (then open http://127.0.0.1:8001)

mock_controller.py stands in for Group 2 only, so the Exercises and Lecturer pages stay in demo mode
there. This script also answers /api/questions and /api/submissions, following what those groups wrote:
  - services/lecturer/INTERFACE.md and question_queries.py  (Group 4)
  - services/submissions/README.md and schema.sql           (Group 6)

Java really runs, through the Java module on port 8083. Other languages get a fake answer marked
"mock": true. Everything is kept in memory and is gone when the script stops.
Only the Python standard library is used.
"""

import argparse
import json
import re
import urllib.error
import urllib.request
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import RLock
from urllib.parse import parse_qs, urlsplit

FRONTEND_FOLDER = Path(__file__).resolve().parent.parent
LANGUAGES = {
    "c": "C", "cpp": "C++", "java": "Java", "python": "Python", "javascript": "JavaScript",
    "go": "Go", "ruby": "Ruby", "php": "PHP", "haskell": "Haskell", "prolog": "Prolog",
}
MAX_BODY_BYTES = 300 * 1024  # same limit as deploy/nginx-mplab.conf
EXECUTE_TIMEOUT_SECONDS = 65


class ApiError(Exception):
    """Turned into a JSON error response by the request handler."""

    def __init__(self, http_status, status, message, **extra_fields):
        super().__init__(message)
        self.http_status = http_status
        self.body = {"status": status, "message": message, **extra_fields}


def current_time():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


# ---- running code (Group 2's part) ---------------------------------------------------------------

class CodeRunner:
    def __init__(self, java_module_url):
        self.java_module_url = java_module_url

    def ask_java_module(self, path, request_body=None, timeout=EXECUTE_TIMEOUT_SECONDS):
        data = None if request_body is None else json.dumps(request_body).encode()
        request = urllib.request.Request(
            self.java_module_url + path, data=data, headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request, timeout=timeout) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            return json.load(error)  # the module explains its errors in JSON too

    def execute(self, request_body):
        language = request_body.get("language")
        if language not in LANGUAGES:
            return {"status": "unsupported_language", "stdout": "", "stderr": "", "exit_code": None,
                    "message": f"Unknown language: {language}"}
        if language != "java":
            return {"status": "success", "stdout": f"[mock] {LANGUAGES[language]} code was not run\n",
                    "stderr": "", "exit_code": 0, "execution_time_ms": 0, "mock": True}
        try:
            return self.ask_java_module("/api/execute", request_body)
        except (OSError, ValueError) as error:
            return {"status": "internal_error", "stdout": "", "stderr": "", "exit_code": None,
                    "message": f"The Java module at {self.java_module_url} did not answer ({error})"}

    def list_languages(self):
        try:
            self.ask_java_module("/api/languages", timeout=3)
            java_is_running = True
        except (OSError, ValueError):
            java_is_running = False
        return [{"id": language_id, "value": language_id, "name": name,
                 "available": java_is_running if language_id == "java" else True,
                 "version": None if language_id == "java" else "mock"}
                for language_id, name in LANGUAGES.items()]


# ---- questions (Group 4's part) ------------------------------------------------------------------

def validate_question(question):
    """The rules and field names of Group 4's question_validation.py."""
    errors = []

    def check(field, is_valid, message):
        if not is_valid:
            errors.append({"field": field, "message": message})

    for field in ("title", "description"):
        value = question.get(field)
        check(field, isinstance(value, str) and value.strip(), "must not be empty")
    check("language", question.get("language") in LANGUAGES, "must be one of: " + ", ".join(LANGUAGES))
    max_mark = question.get("max_mark")
    check("max_mark", type(max_mark) is int and max_mark > 0, "must be a positive integer")

    test_cases = question.get("test_cases")
    if not isinstance(test_cases, list) or not test_cases:
        check("test_cases", False, "must contain at least one test case")
        test_cases = []
    for index, test_case in enumerate(test_cases):
        prefix = f"test_cases[{index}]"
        if not isinstance(test_case, dict):
            check(prefix, False, "must be an object")
            continue
        check(f"{prefix}.stdin", isinstance(test_case.get("stdin"), str), "must be a string")
        check(f"{prefix}.expected_stdout", isinstance(test_case.get("expected_stdout"), str), "must be a string")
        check(f"{prefix}.is_hidden", isinstance(test_case.get("is_hidden"), bool), "must be a boolean")
        sort_order = test_case.get("sort_order")
        check(f"{prefix}.sort_order", type(sort_order) is int and sort_order > 0, "must be a positive integer")
    if errors:
        raise ApiError(400, "error", "Validation failed", errors=errors)


class QuestionStore:
    def __init__(self):
        self.questions = {}
        self.next_test_case_id = 1
        self.save(None, {
            "title": "Sum of two numbers", "language": "java", "max_mark": 10,
            "description": "Read two whole numbers and print their sum.",
            "test_cases": [
                {"stdin": "3 4\n", "expected_stdout": "7\n", "is_hidden": False, "sort_order": 1},
                {"stdin": "10 -2\n", "expected_stdout": "8\n", "is_hidden": False, "sort_order": 2},
                {"stdin": "0 0\n", "expected_stdout": "0\n", "is_hidden": True, "sort_order": 3},
            ],
        })

    def get(self, question_id):
        if question_id not in self.questions:
            raise ApiError(404, "not_found", f"Question {question_id} not found")
        return self.questions[question_id]

    def list(self, include_archived):
        # Like Group 4's list_questions(): no test cases and no test count.
        return [{key: value for key, value in question.items() if key != "test_cases"}
                for question in self.questions.values() if include_archived or not question["is_archived"]]

    def for_student(self, question_id):
        """Like get_question_for_student(): no hidden tests, and no expected output on the visible ones."""
        question = self.get(question_id)
        visible_test_cases = [{key: value for key, value in test_case.items() if key != "expected_stdout"}
                              for test_case in question["test_cases"] if not test_case["is_hidden"]]
        return {**question, "test_cases": visible_test_cases}

    def save(self, question_id, question):
        validate_question(question)
        if question_id is None:
            question_id = max(self.questions, default=0) + 1
            stored = {"id": question_id, "is_archived": False, "created_at": current_time()}
        else:
            stored = self.get(question_id)
        stored.update({field: question[field] for field in ("title", "description", "language", "max_mark")})
        stored["updated_at"] = current_time()
        stored["test_cases"] = []
        for test_case in sorted(question["test_cases"], key=lambda item: item["sort_order"]):
            stored["test_cases"].append({
                "id": self.next_test_case_id, "question_id": question_id,
                **{field: test_case[field] for field in ("stdin", "expected_stdout", "is_hidden", "sort_order")}})
            self.next_test_case_id += 1
        self.questions[question_id] = stored
        return stored


# ---- submissions (Group 6's part, with Group 5's grading) ----------------------------------------

def normalize_output(text):
    return "\n".join(line.rstrip() for line in text.replace("\r", "").split("\n")).rstrip()


class SubmissionStore:
    def __init__(self, question_store, code_runner):
        self.question_store = question_store
        self.code_runner = code_runner
        self.submissions = {}
        self.lock = RLock()

    def get(self, submission_id):
        if submission_id not in self.submissions:
            raise ApiError(404, "not_found", f"Submission {submission_id} not found")
        return self.submissions[submission_id]

    def create(self, request_body):
        student_id = request_body.get("student_id")
        if not isinstance(student_id, str) or not student_id.strip():
            raise ApiError(400, "error", "student_id is required")
        if request_body.get("language") not in LANGUAGES or not isinstance(request_body.get("source_code"), str):
            raise ApiError(400, "error", "language and source_code are required")
        question = self.question_store.get(request_body.get("question_id"))
        if question["is_archived"]:
            raise ApiError(400, "error", "This question is archived")
        with self.lock:
            earlier_attempts = [submission for submission in self.submissions.values()
                                if (submission["student_id"], submission["question_id"]) == (student_id, question["id"])]
            submission = {
                "id": len(self.submissions) + 1, "student_id": student_id, "question_id": question["id"],
                "attempt_number": len(earlier_attempts) + 1, "language": request_body["language"],
                "source_code": request_body["source_code"], "mark": None, "feedback": None,
                "review_status": "not_reviewed", "submitted_at": current_time(), "reviewed_at": None,
                "overall_status": "not_tested", "passed": None, "total": None, "score": None,
                "max_mark": question["max_mark"], "compile_stderr": None, "graded_at": None, "results": [],
            }
            self.submissions[submission["id"]] = submission
        return self.grade(submission)

    def grade(self, submission):
        question = self.question_store.get(submission["question_id"])
        results, compile_stderr = [], None
        for test_index, test_case in enumerate(question["test_cases"], start=1):
            execution = self.code_runner.execute({
                "language": submission["language"], "source_code": submission["source_code"],
                "stdin": test_case["stdin"]})
            output_matches = normalize_output(execution["stdout"]) == normalize_output(test_case["expected_stdout"])
            results.append({
                "test_case_id": test_case["id"], "test_index": test_index,
                "passed": execution["status"] == "success" and output_matches,
                "execute_status": execution["status"], "exit_code": execution.get("exit_code"),
                "execution_time_ms": execution.get("execution_time_ms"),
                "visible_to_student": not test_case["is_hidden"], "stdin": test_case["stdin"],
                "expected_stdout": test_case["expected_stdout"], "actual_stdout": execution["stdout"],
                "stderr": execution["stderr"], "message": execution.get("message"),
            })
            if execution["status"] == "compile_error":
                compile_stderr = execution["stderr"]
                break
        total = len(question["test_cases"])
        passed = sum(result["passed"] for result in results)
        submission.update(
            overall_status="compile_error" if compile_stderr is not None else "graded",
            passed=passed, total=total, max_mark=question["max_mark"], compile_stderr=compile_stderr,
            score=round(passed / total * question["max_mark"], 2), graded_at=current_time(), results=results)
        return submission

    def list(self, filters):
        rows = sorted(self.submissions.values(), key=lambda submission: -submission["id"])
        for field in ("student_id", "question_id"):
            if filters.get(field):
                rows = [row for row in rows if str(row[field]) == filters[field]]
        if filters.get("status"):
            rows = [row for row in rows if row["overall_status"] == filters["status"]]
        if filters.get("latest_only") == "true":
            latest_attempts = {}
            for row in rows:
                latest_attempts.setdefault((row["student_id"], row["question_id"]), row)
            rows = list(latest_attempts.values())
        if filters.get("include_results") == "false":
            return [{key: value for key, value in row.items() if key != "results"} for row in rows]
        return [self.for_student(row) for row in rows]

    @staticmethod
    def for_student(submission):
        """Hidden tests keep their verdict but lose the input and outputs."""
        concealed_fields = ("stdin", "expected_stdout", "actual_stdout")
        return {**submission, "results": [
            result if result["visible_to_student"]
            else {key: value for key, value in result.items() if key not in concealed_fields}
            for result in submission["results"]]}

    def save_feedback(self, submission_id, request_body):
        submission = self.get(submission_id)
        mark = request_body.get("mark")
        if mark is not None and (type(mark) not in (int, float) or not 0 <= mark <= submission["max_mark"]):
            raise ApiError(400, "error", f"mark must be between 0 and {submission['max_mark']}")
        submission.update(mark=mark, feedback=request_body.get("feedback"), review_status="reviewed",
                          reviewed_at=current_time())
        return submission


# ---- HTTP ----------------------------------------------------------------------------------------

class MockBackend:
    """Decides which function answers which address. Returns (HTTP status, JSON body)."""

    def __init__(self, java_module_url):
        self.code_runner = CodeRunner(java_module_url)
        self.question_store = QuestionStore()
        self.submission_store = SubmissionStore(self.question_store, self.code_runner)

    def answer(self, method, path, query, body):
        if (method, path) == ("POST", "/api/execute"):
            return 200, self.code_runner.execute(body)
        if (method, path) == ("GET", "/api/languages"):
            return 200, {"languages": self.code_runner.list_languages()}
        if method == "GET" and path.startswith("/api/examples/"):
            if path.endswith("/java"):
                try:
                    return 200, self.code_runner.ask_java_module(path, timeout=5)
                except (OSError, ValueError):
                    pass
            return 200, {"examples": []}
        match = re.fullmatch(r"/api/(questions|submissions)(?:/(\d+)(?:/(\w+))?)?", path)
        if match:
            resource, item_id, action = match.groups()
            item_id = int(item_id) if item_id else None
            answer = self.answer_questions if resource == "questions" else self.answer_submissions
            return answer(method, item_id, action, query, body)
        raise ApiError(404, "not_found", f"No such endpoint: {method} {path}")

    def answer_questions(self, method, question_id, action, query, body):
        store = self.question_store
        if question_id is None and method == "GET":
            return 200, {"questions": store.list(query.get("include_archived") == "true")}
        if question_id is None and method == "POST":
            return 201, store.save(None, body)
        if question_id is not None and action is None:
            if method == "GET":
                for_lecturer = query.get("include_hidden") == "true"
                return 200, store.get(question_id) if for_lecturer else store.for_student(question_id)
            if method == "PUT":
                store.get(question_id)
                return 200, store.save(question_id, body)
            if method == "DELETE":
                store.get(question_id)
                if any(row["question_id"] == question_id for row in self.submission_store.submissions.values()):
                    raise ApiError(409, "error", "This question has submissions. Archive it instead.")
                del store.questions[question_id]
                return 200, {"status": "ok"}
        if method == "POST" and action in ("archive", "unarchive"):
            question = store.get(question_id)
            question["is_archived"] = action == "archive"
            return 200, question
        raise ApiError(405, "error", "Method not allowed")

    def answer_submissions(self, method, submission_id, action, query, body):
        store = self.submission_store
        if submission_id is None and method == "GET":
            return 200, {"status": "ok", "submissions": store.list(query)}
        if submission_id is None and method == "POST":
            return 201, {"status": "ok", "submission": store.for_student(store.create(body))}
        if method == "GET" and action is None:
            submission = store.get(submission_id)
            return 200, {"status": "ok", "submission":
                         submission if query.get("role") == "lecturer" else store.for_student(submission)}
        if method == "POST" and action == "retest":
            return 200, {"status": "ok", "submission": store.grade(store.get(submission_id))}
        if method == "PATCH" and action == "feedback":
            return 200, {"status": "ok", "submission": store.save_feedback(submission_id, body)}
        raise ApiError(405, "error", "Method not allowed")


class RequestHandler(SimpleHTTPRequestHandler):
    backend = None  # set in main()

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(FRONTEND_FOLDER), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # always show the latest frontend files
        super().end_headers()

    def read_json_body(self):
        length = int(self.headers.get("Content-Length") or 0)
        if length > MAX_BODY_BYTES:
            raise ApiError(413, "error", "Request body is too large")
        if not length:
            return {}
        try:
            body = json.loads(self.rfile.read(length))
        except ValueError:
            raise ApiError(400, "error", "Request body is not valid JSON") from None
        if not isinstance(body, dict):
            raise ApiError(400, "error", "Request body must be a JSON object")
        return body

    def answer_api_request(self):
        address = urlsplit(self.path)
        query = {name: values[-1] for name, values in parse_qs(address.query).items()}
        try:
            http_status, body = self.backend.answer(self.command, address.path, query, self.read_json_body())
        except ApiError as error:
            http_status, body = error.http_status, error.body
        payload = json.dumps(body).encode()
        self.send_response(http_status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        if self.path.startswith("/api/"):
            self.answer_api_request()
        else:
            super().do_GET()

    do_POST = do_PUT = do_PATCH = do_DELETE = answer_api_request


def main():
    parser = argparse.ArgumentParser(description="Mock questions and submissions backend (testing only).")
    parser.add_argument("--port", type=int, default=8001)
    parser.add_argument("--java", default="http://127.0.0.1:8083", help="address of the Java module")
    options = parser.parse_args()
    RequestHandler.backend = MockBackend(options.java.rstrip("/"))
    server = ThreadingHTTPServer(("127.0.0.1", options.port), RequestHandler)
    print(f"MPLab mock backend on http://127.0.0.1:{options.port}  (Java module: {options.java})", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
