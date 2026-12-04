// Entry point of the shared MPLab web interface.
import { registerView, startRouter, navigate } from "./router.js";
import { renderPlayground } from "./views/playground.js";
import { renderApiCheck } from "./views/api-check.js";
import { renderUiKit } from "./views/ui-kit.js";
import { loadExternalPages } from "./pages.js";
import { health } from "./api.js";
import { config } from "./config.js";
import { store } from "./dom.js";

registerView({ id: "playground", title: "Playground", owner: "Group 3", render: renderPlayground });

// Dev tools. Not in the menu, open them by URL (#/api-check, #/ui-kit).
registerView({ id: "api-check", title: "API check", owner: "Group 3", nav: false, render: renderApiCheck });
registerView({ id: "ui-kit", title: "UI kit", owner: "Group 3", nav: false, render: renderUiKit });

// Exercises, Lecturer and Compare belong to Groups 4, 5, 6 and 9. They start as blank pages (so
// #/exercises etc. still open) and get swapped for the real page once its module has loaded.
loadExternalPages(registerView);

// Lets other groups register pages from their own script without touching this file.
window.MPLab = { registerView, navigate, config };

startRouter({
  nav: document.getElementById("nav"),
  container: document.getElementById("view"),
  fallback: "playground",
});

document.getElementById("build-tag").textContent = config.buildTag;

// ---- theme toggle -------------------------------------------------------------------------------
document.getElementById("theme-toggle").addEventListener("click", () => {
  const root = document.documentElement;
  const isDark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = isDark ? "light" : "dark";
  store.set("theme", root.dataset.theme);
});

// ---- API status dot -----------------------------------------------------------------------------
const statusEl = document.getElementById("api-status");

async function pollHealth() {
  const { up, info } = await health();
  statusEl.classList.toggle("up", up);
  statusEl.classList.toggle("down", !up);
  const extra = info && info.sandbox ? ` · sandbox: ${info.sandbox}` : "";
  statusEl.title = up ? `API online (${config.apiBase})${extra}` : `API offline - cannot reach ${config.apiBase}`;
  statusEl.querySelector(".label").textContent = up ? "API online" : "API offline";
}
pollHealth();
setInterval(pollHealth, config.healthPollMs);

if (!window.CodeMirror) {
  console.warn("CodeMirror did not load. Using the plain text editor instead.");
}
