// Data for the Exercises and Lecturer pages.
//
// The real data comes from Groups 4, 5 and 6 (exercises, test cases, submissions). Their endpoints
// aren't ready yet, so this file works in two modes:
//
//   "api"  - the endpoints below exist: everything goes to the backend.
//   "demo" - they don't exist yet (404 or no answer): exercises and submissions are kept in this
//            browser only, and test cases are run here through the normal /api/execute endpoint.
//
// The mode is picked automatically the first time a page asks for data. To force one, set
// demoData: true or false in env.js. Endpoint names are our proposal, see
// docs/week6/exercise-pages-frontend.md - if Groups 4-6 pick other paths, only ENDPOINTS changes.
import { api } from "../../js/api.js";
import * as demo from "./demo.js";

export const ENDPOINTS = {
  exercises: "/exercises",                      // GET list, POST create
  exercise: (id) => `/exercises/${id}`,         // GET one, PUT update, DELETE
  submissions: "/submissions",                  // GET list (?exercise_id=&student=), POST submit
  submission: (id) => `/submissions/${id}`,     // GET one
  rerun: (id) => `/submissions/${id}/run`,      // POST: run the test cases again (Group 5)
  feedback: (id) => `/submissions/${id}/feedback`, // PUT { feedback, grade }
};

let modePromise = null;

/** "api" or "demo" */
export function dataMode() {
  if (!modePromise) {
    const forced = (window.MPLAB_ENV || {}).demoData;
    if (forced === true) modePromise = Promise.resolve("demo");
    else if (forced === false) modePromise = Promise.resolve("api");
    else {
      modePromise = api.get(ENDPOINTS.exercises).then((res) =>
        res.ok && (Array.isArray(res.data) || Array.isArray(res.data?.exercises)) ? "api" : "demo");
    }
  }
  return modePromise;
}

const list = (data, key) => (Array.isArray(data) ? data : data?.[key] || []);

// Each function returns { ok, data, error }, same as api.get/post.

export async function listExercises() {
  if ((await dataMode()) === "demo") return demo.listExercises();
  const res = await api.get(ENDPOINTS.exercises);
  return { ...res, data: res.ok ? list(res.data, "exercises") : null };
}

export async function getExercise(id) {
  if ((await dataMode()) === "demo") return demo.getExercise(id);
  return api.get(ENDPOINTS.exercise(id));
}

export async function saveExercise(exercise) {
  if ((await dataMode()) === "demo") return demo.saveExercise(exercise);
  return exercise.id ? api.put(ENDPOINTS.exercise(exercise.id), exercise) : api.post(ENDPOINTS.exercises, exercise);
}

export async function deleteExercise(id) {
  if ((await dataMode()) === "demo") return demo.deleteExercise(id);
  return api.del(ENDPOINTS.exercise(id));
}

/** Send a solution. The answer is the submission with its test results (see demo.js for the shape). */
export async function submitSolution({ exercise, student, language, source_code }, onProgress) {
  if ((await dataMode()) === "demo") return demo.submitSolution({ exercise, student, language, source_code }, onProgress);
  return api.post(ENDPOINTS.submissions, { exercise_id: exercise.id, student, language, source_code });
}

export async function listSubmissions(filter = {}) {
  if ((await dataMode()) === "demo") return demo.listSubmissions(filter);
  const query = new URLSearchParams(Object.entries(filter).filter(([, v]) => v !== "" && v != null)).toString();
  const res = await api.get(ENDPOINTS.submissions + (query ? "?" + query : ""));
  return { ...res, data: res.ok ? list(res.data, "submissions") : null };
}

export async function getSubmission(id) {
  if ((await dataMode()) === "demo") return demo.getSubmission(id);
  return api.get(ENDPOINTS.submission(id));
}

export async function rerunSubmission(id, onProgress) {
  if ((await dataMode()) === "demo") return demo.rerunSubmission(id, onProgress);
  return api.post(ENDPOINTS.rerun(id));
}

export async function saveFeedback(id, { feedback, grade }) {
  if ((await dataMode()) === "demo") return demo.saveFeedback(id, { feedback, grade });
  return api.put(ENDPOINTS.feedback(id), { feedback, grade });
}

export { resetDemoData } from "./demo.js";
