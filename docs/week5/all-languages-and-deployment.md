# Week 5: All ten languages in the web interface, and getting it ready for the VM

**Group 3 · Tiew Yi Xu (web interface lead)** · Gantt task: *All 10 languages in the UI* (W5, with M5)

The Week 5 goal in the brief is to integrate all ten languages and deploy to the faculty VM. On the web interface side that came down to two things: every language has to work properly in the editor, and the interface has to run on the VM without relying on anything outside it.

## 1. Language menu grouped by paradigm

This is a Programming Language Paradigms course, so it made sense to group the language menu by each language's main paradigm rather than showing one long list:

| Group in the menu | Languages |
|---|---|
| Procedural | C, Go |
| Object-oriented | C++, Java |
| Scripting (multi-paradigm) | Python, JavaScript, Ruby, PHP |
| Functional | Haskell |
| Logic | Prolog |

It's a simplification, since most of these languages mix several paradigms, but it matches how they're presented in the course. The groups are defined once, in `PARADIGMS` in `js/languages.js`, so Group 9 can reuse them on the Compare page.

## 2. Checklist per language

| Language | Highlighting | Starter code | File name in editor | Errors linked to lines | Test programs | Module |
|---|---|---|---|---|---|---|
| C | yes (`text/x-csrc`) | yes | `main.c` | yes (`main.c:3:`) | ran locally: OK | Group 1 |
| C++ | yes (`text/x-c++src`) | yes | `main.cpp` | yes | ran locally: OK | Group 2 |
| Java | yes (`text/x-java`) | yes, reads a name | `Main.java` / public class name | yes, incl. stack traces | ran locally and through the API: OK | ours (working) |
| Python | yes | yes, reads a name | `main.py` | yes (`File "...", line 3`) | ran locally: OK | Group 4 |
| JavaScript | yes | yes | `main.js` | yes | ran locally: OK | Group 5 |
| Go | yes (`text/x-go`) | yes | `main.go` | yes (`main.go:3:5`) | not tested (no Go here) | Group 6 |
| Ruby | yes | yes | `main.rb` | yes | ran locally: OK | Group 7 |
| PHP | yes (needs the HTML/XML/CSS modes too) | yes | `main.php` | yes (`on line 3`) | ran locally: OK | Group 8 |
| Haskell | yes | yes | `main.hs` | yes (`main.hs:3:5:`) | not tested (no GHC here) | Group 9 |
| Prolog | yes, our own simple mode | yes | `main.pl` | yes | not tested (no SWI-Prolog here) | Group 10 |

"Errors linked to lines" means `diagnostics.js` knows that compiler's error format, so it can point at the right line. Only Java has been checked against real error output in the UI so far. The rest will be checked once their modules are connected.

"Ran locally" means I ran the three API check programs with the real compiler or interpreter on my laptop (details in the Week 4 notes). The last column is only about whether the module answers through the API, and that's up to each group.

**Note for Group 8 (error reporting):** PHP prints parse errors and fatal errors to stdout as well as stderr, so they can also show up in our Output tab. We need to agree on whether the PHP module turns off `display_errors` or the UI filters them out.

## 3. No internet needed: CodeMirror stored in the project

Up to now the editor was loaded from cdnjs.com. If the faculty VM or the lab network blocks outside sites, students would just get a plain text box. So I copied the same version (CodeMirror 5.65.16) into `frontend/vendor/codemirror-5.65.16/` (16 files, roughly 330 KB, plus its MIT licence) and changed `index.html` to load the local copies.

After the change I checked that the editor still loads with syntax highlighting, both when served from the Java module and from the mock controller.

## 4. Deployment notes for Group 10

The web interface is only static files, so the VM doesn't need Node, npm or any build step. I wrote an example nginx config, `frontend/deploy/nginx-mplab.conf`, that:

- serves the `frontend` folder at `/`
- forwards `/api/` to the execution controller (Group 2) with a 60 second timeout, because compiling can be slow
- never caches `env.js`, so settings changes apply immediately
- caches the `vendor/` files for 30 days since they don't change
- blocks `tools/` (the mock controller is only for our own testing)

Steps on the VM:

1. Copy `frontend/` to `/srv/mplab/frontend`.
2. Check the controller's address in `proxy_pass`.
3. Leave `apiBase: "/api"` in `env.js`.
4. Install the site and reload nginx (the commands are at the top of the config file).
5. Open `http://<vm>/#/api-check` and press **Run checks**. Every available language should get three passes.

## 5. Results this week

- Checked menu grouping, highlighting and starter code for all ten languages in the browser.
- Test programs confirmed for 7 of the 10 languages on real toolchains. Go, Haskell and Prolog still need to be checked by their groups.
- The editor works without internet access (local CodeMirror).
- API check: Java passes 3/3, both through the mock controller and directly. The other nine show up as mock or "not available yet" until their modules are connected.

## Files changed this week

`frontend/index.html`, `frontend/vendor/codemirror-5.65.16/` (new), `frontend/js/languages.js` (PARADIGMS, together with M5), `frontend/js/views/playground.js` (menu groups, together with M5), `frontend/deploy/nginx-mplab.conf` (new).
