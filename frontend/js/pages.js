// Pages made by other groups that we host inside MPLab.
//
// A group puts its page in frontend/pages/<folder>/index.js (see frontend/pages/README.md),
// then switches `enabled` to true here in their PR. Until then the menu item is there but
// the page is blank.

export const EXTERNAL_PAGES = [
  { id: "exercises", title: "Exercises", owner: "Groups 4 & 6", module: "../pages/exercises/index.js", enabled: false },
  { id: "lecturer", title: "Lecturer", owner: "Groups 4, 5 & 6", module: "../pages/lecturer/index.js", enabled: false },
  { id: "compare", title: "Compare", owner: "Group 9", module: "../pages/compare/index.js", enabled: false },
];

/**
 * Registers all pages up front, then imports the enabled ones.
 * If a module fails to load the page just stays blank and the error is logged.
 */
export async function loadExternalPages(registerView) {
  for (const page of EXTERNAL_PAGES) {
    registerView({ id: page.id, title: page.title, owner: page.owner, render: () => {} });
  }

  for (const page of EXTERNAL_PAGES.filter((p) => p.enabled)) {
    try {
      const mod = await import(page.module);
      const view = mod.default;
      if (!view || typeof view.render !== "function") {
        console.warn(`[MPLab] ${page.module} has no default export with a render() function`);
        continue;
      }
      // Take id/title/owner from our list. The template's own title was overwriting the menu label.
      registerView({ ...view, id: page.id, title: page.title, owner: page.owner });
    } catch (err) {
      console.warn(`[MPLab] Could not load the ${page.title} page (${page.owner}):`, err);
    }
  }
}
