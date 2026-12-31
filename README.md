<a href="https://roshantrivedi.co.in"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/banner-dark.svg"><img src=".github/banner-light.svg" width="100%" alt="roshantrivedi.co.in. Identity security, tested in public. Six labs, six free books, 22 case studies. 398 results from four labs checked against a guess written first; 29 were wrong and stand up as red towers."></picture></a>

<p align="center">
  <a href="https://roshantrivedi.co.in"><img alt="Website" src="https://img.shields.io/badge/website-roshantrivedi.co.in-4de2ff?style=flat-square"></a>
  <a href="https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/actions/workflows/links.yml"><img alt="Checks" src="https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/actions/workflows/links.yml/badge.svg"></a>
  <img alt="Jekyll on GitHub Pages" src="https://img.shields.io/badge/Jekyll-GitHub%20Pages-8b5cf6?style=flat-square">
  <img alt="Strict CSP" src="https://img.shields.io/badge/CSP-no%20inline%20scripts-34d399?style=flat-square">
  <img alt="Licence" src="https://img.shields.io/badge/code-MIT%20·%20writing%20CC%20BY%204.0-f7c873?style=flat-square">
</p>

The source of [roshantrivedi.co.in](https://roshantrivedi.co.in), Roshan Trivedi's site on privileged access, machine identity, sign-in and AI agents. It holds six public labs, six free books, 22 case studies and the writing. Every lab follows the same rule: the guess is written down and committed before the test runs, and the wrong guesses stay on the page.

## Ask the vault for access

<a href="https://roshantrivedi.co.in/#st-door"><picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset=".github/vault-night-still.webp"><source media="(prefers-reduced-motion: reduce)" srcset=".github/vault-day-still.webp"><source media="(prefers-color-scheme: dark)" srcset=".github/vault-night.webp"><img src=".github/vault-day.webp" width="100%" alt="A vault door in a 3D city, with a clock beside it. Just looking is refused and the door flashes red. Patch a server opens the door for 15 minutes, then it shuts."></picture></a>

The home page has a clock shaped like a vault door. Pick a task and the vault in the city opens for the minutes that task needs, then shuts by itself, even if you have moved to another page. "Just looking" is refused. It is a small, working picture of just-in-time access. [Try it](https://roshantrivedi.co.in/#st-door).

## Turn it yourself

<p align="center">
  <a href="models/gate.stl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="models/gate-still.webp"><img src="models/gate.webp" width="18%" alt="The gate: who are you? Turn the 3D model"></picture></a>
  <a href="models/machines.stl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="models/machines-still.webp"><img src="models/machines.webp" width="18%" alt="The machines: service accounts, keys and tokens. Turn the 3D model"></picture></a>
  <a href="models/vault-door.stl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="models/vault-door-still.webp"><img src="models/vault-door.webp" width="18%" alt="The vault door: privileged access. Turn the 3D model"></picture></a>
  <a href="models/approval.stl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="models/approval-still.webp"><img src="models/approval.webp" width="18%" alt="The crossing: a person says yes to an AI agent. Turn the 3D model"></picture></a>
  <a href="models/ring.stl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="models/ring-still.webp"><img src="models/ring.webp" width="18%" alt="The ring: governance. Turn the 3D model"></picture></a>
</p>

These are real 3D models. Click one, then turn it with your finger or your mouse. There are nine, with the whole city, the vault with its door open, the clock and a board of all 398 results: [see them all](models/README.md).

## What is in it

| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; | Where | What it is |
|---|---|---|
| <img src="assets/emblems/mcp.webp" width="44" alt=""> | [`agent-token-lab/`](agent-token-lab/) | Agent token lab: 45 cases on AI agents, tokens and stop buttons, 15 of them questions from readers. 334 guesses locked first, 84 held. The lab you can run is in [`lab/`](agent-token-lab/lab/), guesses and results in [`evidence/`](agent-token-lab/evidence/), and every command and value in the [lab record](agent-token-lab/record/). |
| <a href="models/vault-door.stl"><img src="models/vault-door-still.webp" width="44" alt="3D model"></a> | [`pam-lab/`](pam-lab/) | Privileged access lab: 31 cases, 60 guesses, 47 held. Rule models, real open-source software and two AI approvers. Code and logs in [`evidence/`](pam-lab/evidence/). |
| <a href="models/gate.stl"><img src="models/gate-still.webp" width="44" alt="3D model"></a> | [`ca-mfa-lab/`](ca-mfa-lab/) | Conditional access, MFA and AI agent lab: 130 cases, 124 run, 6 wrong guesses. Runs in the browser. |
| <a href="models/machines.stl"><img src="models/machines-still.webp" width="44" alt="3D model"></a> | [`nhi-lab/`](nhi-lab/) | Machine identity lab: 67 cases on service accounts, keys, tokens and break-glass. 10 wrong guesses. |
| <a href="models/ring.stl"><img src="models/ring-still.webp" width="44" alt="3D model"></a> | [`ai-governance-lab/`](ai-governance-lab/) | AI governance lab: 13 rounds, 164 cases on made-up Indian data. |
| <a href="models/approval.stl"><img src="models/approval-still.webp" width="44" alt="3D model"></a> | [`mcp-lab/`](mcp-lab/) | HumanGate MCP lab: a human approval gate for AI tool calls, 81 use cases and 210 scripted checks. |
| <img src="assets/emblems/book.webp" width="44" alt=""> | [`book/`](book/), the lab folders | Six free books, 71 to 250 pages, as PDFs, some also as web pages or EPUB. The newest is [*The Agent That Kept Working*](agent-token-lab/book/). |
| <img src="assets/emblems/paper.webp" width="44" alt=""> | [`case-studies/`](case-studies/) | 21 practitioner guides, written without employer or client data. With the exam security research in [`secure-india-exams/`](secure-india-exams/), they make the 22 case studies. |
| <img src="assets/emblems/writing.webp" width="44" alt=""> | [`_posts/`](_posts/) | The writing, built by Jekyll and served under `/writing/`. |
| <img src="assets/emblems/implement.webp" width="44" alt=""> | [`scripts/`](scripts/) | The Python that builds pages, books, share images, bundles and checks. |
| <img src="assets/emblems/method.webp" width="44" alt=""> | [`data/`](data/) | `stats.json` (every number the site quotes) and `catalogue.json` (every lab case and whether the guess held). |
| <a href="models/clock.stl"><img src="models/clock-still.webp" width="44" alt="3D model"></a> | [`models/`](models/) | Nine 3D models of the city and its parts. GitHub lets you turn them. |

Every case in every lab is in one filterable list at [/labs/cases/](https://roshantrivedi.co.in/labs/cases/).

<details>
<summary><b>How it is built</b></summary>
<br>

- **Plain HTML first.** Most pages are hand-editable HTML. Only the posts go through Jekyll, which GitHub Pages runs on every push to `main`.
- **Generated parts are marked.** Anything a script writes sits between comment markers, for example `<!-- cs-glance:start -->`. Edit the script or its data, not the marked block.
- **Stylesheets are bundled.** Each page's stylesheets are joined into one `assets/b-HASH.css` file. Edit the source CSS or the commented link list at the top of the page, then run `python3 scripts/bundle-css.py`.
- **One 3D city sits behind every page.** The model, the light and the camera are in `assets/world.js` (WebGL 2, no library). `scripts/set-places.py` decides where on the map a page stands: gate for sign-in, vault for privileged access, machine for machine identity, ring for governance, human for agent approval. After changing the city, run `scripts/build-world-stills.py` to redraw the pictures used where the live view cannot run. The 3D emblems come from `scripts/build-emblems.py`.
- **The vault clock** is `assets/vault-clock.js` and `assets/vault-clock.css`. It uses the visitor's own time. When someone gets access, the end time is kept in that browser tab only, and `world.js` opens the door until then. `scripts/build-clock.py` draws the clock's parts from scenes 30 to 36 in `scripts/emblems/render.c`.
- **The 3D models** in `models/` are for GitHub only and are not on the website. `scripts/build-models.py` builds them from the city, the emblems and the case list. Add the word `pictures` to redraw the turning pictures too.
- **The home page CSS is inline** for a fast first paint on phones. Edit `assets/home2.css`, `fonts.css` or `chatbot-widget.css`, then run `python3 scripts/inline-home-css.py`.
- **Cloudflare sits in front.** It serves the security headers (the source copy is `_headers`) and a managed robots.txt that blocks AI training crawlers and AI assistants. Search engines are allowed.
- **Light on readers.** Page counts come from Cloudflare Web Analytics, which sets no cookies; the [privacy page](https://roshantrivedi.co.in/privacy/) says what it records. There are no ad or social scripts. The chat helper answers from the site's own pages in the browser, with no API behind it.

</details>

<details>
<summary><b>Checks on every pull request</b></summary>
<br>

[`.github/workflows/links.yml`](.github/workflows/links.yml) runs these. The same scripts run locally from the repo root.

| Check | Script |
|---|---|
| Internal links point at real files | `scripts/check-links.py` |
| Every number agrees with `data/stats.json` | `scripts/check-numbers.py` |
| Every public page is in the sitemap | `scripts/build-sitemap.py --check` |
| No key-shaped secrets in tracked files | `scripts/check-secrets.py` |
| No new raw colours outside `assets/tokens.css` | `scripts/check-colours.py` |
| Stylesheet bundles and the home page's inline CSS are current | `scripts/bundle-css.py --check`, `scripts/inline-home-css.py --check` |
| The Python that runs in the browser matches its recorded hashes | `assets/pyodide/SHA256SUMS` |
| Every page has its place in the 3D city | `scripts/set-places.py --check` |
| Diagrams carry their depth and a moving marker | `scripts/depth-diagrams.py --check` |
| The results board and the lab strips match the case list | `scripts/build-result-field.py --check`, `scripts/build-results-strip.py --check` |
| Page emblems are current, and no page skips a heading level | `scripts/add-page-emblems.py --check`, `scripts/fix-heading-levels.py` |
| Case study flows and callouts are current, and quote the study word for word | `scripts/case-glance.py --check` |
| Videos have a size, a name and structured data; every page shows a date | `scripts/fix-video-tags.py --check`, `scripts/add-reviewed.py --check` |
| Pages lay out at 320, 390 and 1280 px with no new problems | `scripts/check-pages.py` (Playwright) |
| The Jekyll build works, and every article reads well by day and by night | `jekyll build`, then `scripts/check-pages.py --site _site` |

</details>

<details>
<summary><b>Editing the site</b></summary>
<br>

- **Change words on a page:** edit the HTML and commit. Pages redeploys in a minute or two.
- **Add a post:** add `_posts/YYYY-MM-DD-slug.md` with a `description:` line, then run `python3 scripts/build-sitemap.py`.
- **Change a lab number:** change `data/stats.json` first, then the pages. `check-numbers.py` fails until they agree.
- **After a content change, run these in order:** `add-structured-data.py`, `set-security-meta.py`, `inline-home-css.py`, `build-chat-index.py`, `build-sitemap.py`, then `bundle-css.py`.
- **When `chatbot-widget.js` or `nav.js` changes,** bump its `?v=` stamp on every page so browsers fetch the new file.

</details>

## Found a mistake?

[Report a mistake on the site](https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/issues/new/choose) or read [how to contribute](CONTRIBUTING.md). For a security problem, see [SECURITY.md](SECURITY.md).

## Licence

The code (HTML, CSS, JavaScript and the Python scripts) is under the [MIT licence](LICENSE). The writing, books, diagrams and videos are under [CC BY 4.0](LICENSE-CONTENT.md). Credit "Roshan Trivedi, roshantrivedi.co.in".

## Contact

[LinkedIn](https://www.linkedin.com/in/roshan-trivedi-ciam/) · [Newsletter](https://buttondown.com/trivedi) · [Contact page](https://roshantrivedi.co.in/contact/)

<sub>All lab data is made up. Nothing here describes any employer's or client's systems.</sub>
