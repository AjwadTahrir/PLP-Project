// Pages hosted inside MPLab under frontend/pages/.
// Group 9 registers Compare directly via frontend/js/views/compare.js.
// Our own page that runs one problem in several languages opens by URL: #/run-side-by-side

export const EXTERNAL_PAGES = [
  { id: "exercises", title: "Exercises", owner: "Groups 4 & 6", module: "../pages/exercises/index.js", enabled: true },
  { id: "lecturer", title: "Lecturer", owner: "Groups 4, 5 & 6", module: "../pages/lecturer/index.js", enabled: true },
  { id: "run-side-by-side", title: "Run side by side", owner: "Group 3", module: "../pages/compare/index.js", enabled: true, nav: false },
];

/**
 * Registers all pages up front, then imports the enabled ones.
 * If a module fails to load the page stays blank and the error is logged.
 */
export async function loadExternalPages(registerView) {
  for (const page of EXTERNAL_PAGES) {
    registerView({ id: page.id, title: page.title, owner: page.owner, nav: page.nav !== false, render: () => {} });
  }

  for (const page of EXTERNAL_PAGES.filter((page) => page.enabled)) {
    try {
      const pageModule = await import(page.module);
      const view = pageModule.default;
      if (!view || typeof view.render !== "function") {
        console.warn(`[MPLab] ${page.module} has no default export with a render() function`);
        continue;
      }
      registerView({ ...view, id: page.id, title: page.title, owner: page.owner, nav: page.nav !== false });
    } catch (error) {
      console.warn(`[MPLab] Could not load the ${page.title} page (${page.owner}):`, error);
    }
  }
}
