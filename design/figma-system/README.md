# TCC Design System · Figma builder

A self-contained Figma Desktop plugin that generates the complete TCC design system from the live site output in `tcc-site/public`.

There is no Figma connector in this environment, so the design system ships as an importable plugin package. Running it once creates every page, component, section frame, route frame, programme card and prototype link inside your own Figma file.

## 1. Build the plugin bundle

```bash
node design/figma-system/build.mjs
```

This scans the live site (761 routes, 57 published certification cards, 12 categories) and writes:

| File | Purpose |
| --- | --- |
| `dist/code.js` | Main-thread builder with the scanned site data embedded |
| `dist/ui.html` | Plugin window with options and progress |
| `manifest.json` | Figma plugin manifest |
| `data/routes.json` | Readable copy of every scanned route and card |

## 2. Import in Figma Desktop

1. Open any Figma design file (or a new blank one).
2. Go to **Plugins → Development → Import plugin from manifest…**
3. Select `design/figma-system/manifest.json`.
4. Run **Plugins → Development → TCC Design System Builder**.
5. Leave the three options checked and press **Build Figma file**.

The build takes roughly 5–10 minutes in Figma Desktop (761 route frames, 594 card instances, 955 prototype links). Every programme card carries the real cover code, initials and per-domain gold gradient from `public/assets/gold/courses/manifest.json`. Use a dedicated Figma file: Figma Starter caps a file at 3 pages, so the plugin packs all 37 logical pages into 3 physical pages and reuses/clears those pages on re-run.

## What gets created

Figma Starter files are limited to 3 pages, so the 37 logical pages below are arranged as non-overlapping named frame groups on three physical pages:

- `TCC · Design System` — Cover, Foundations, Motion & Journey Map, Shell & Navigation, Components, Prototype Flows, Responsive Boards.
- `TCC · Site Sections` — Homepage through Diagnostic & Utility (logical pages `05`–`15`).
- `TCC · Routes & Cards` — all `Routes · *` family boards and all `Cards · *` boards.

Every route/section frame remains a top-level frame on its physical page, so prototype links and presentation flows work normally. The table lists the logical page groups:

| Logical page group | Contents |
| --- | --- |
| `00 · Cover & Principles` | Cover, meta, design principles, file map |
| `01 · Foundations` | Colour, type specimens, spacing, radius, elevation, motion table, accessibility rules |
| `02 · Motion & Journey Map` | Motion tokens, dot-rail states, card → detail shared element, clickable journey constellation |
| `03 · Shell & Navigation` | Desktop shell anatomy, mobile, drawer overlay, collapsed rail |
| `04 · Components` | Shell, buttons (4 kinds × 4 states), level chips, 13 card masters, controls, mobile masters |
| `05 · Homepage` | Full restored homepage plus each of the 9 sections (hero, partners, practice, growth loop, community, guides, ecosystem, FAQ, final CTA) as its own frame |
| `06 · CERT+ Hub` | Full CERT+ hub plus each of its 9 sections as its own frame |
| `07 · Catalogue & Category` | Search/filter anatomy, full catalogue, all 57 cards, 12 category cards, category template |
| `08 · Credential Detail` | Full credential template + all 57 programme cards |
| `09 · Industry Pages` | Industry template + all 32 industry cards |
| `10 · Prep+` | Prep+ hub, mock-test question / review / results states, all 323 Prep+ cards |
| `11 · Roadmaps & Domains` | Roadmap hub, roadmap detail with node rail, domains hub, domain detail, 100 roadmap + 67 domain cards |
| `12 · Guides & Articles` | Guide hub, article template, 15 guide cards |
| `13 · Verify, Standards & Legal` | Claim register, rubric, legal reading layout |
| `14 · Business, Partners & Careers` | Business form, careers, enrolment |
| `15 · Diagnostic & Utility` | Diagnostic intro / question / result, 404, login |
| `16 · Prototype Flows` | Four end-to-end clickable journeys |
| `17 · Responsive Boards` | 1440 / 1024 / 768 / 390 frames |
| `Routes · *` | All 761 routes as named frames grouped by family |
| `Cards · *` | A component instance for every programme / page card |

## Prototype wiring

With **Connected-dot prototypes** on, the plugin attaches `ON_CLICK` reactions:

- Journey nodes navigate to the matching full screens (Home → Diagnostic → Result → CERT+ hub → Catalogue → Credential → Prep+ → Verify → Enrol).
- Every CTA on a route frame links to its destination route frame.
- Card instances link to their credential / industry / Prep+ / roadmap / domain / guide route frame.
- Primary buttons across the exemplar screens link by label to the right screen.

Transitions use Smart Animate at 500ms with ease-out; route CTAs use 300ms. If a particular transition is unsupported for a layer, Figma keeps the link and navigates instantly.

To play a flow: select a page with a start frame, press **Present ▶**, and click dots, cards, CTAs or nav items.

## Motion contract

The tokens in `tokens.json` and the Motion page are the source of truth for both Figma and the live CSS/JS:

| Token | Value | Used for |
| --- | --- | --- |
| `instant` | 0ms | Colour swap, focus ring |
| `fast` | 150ms | Chips, links, icon nudges |
| `base` | 300ms `cubic-bezier(.22,.61,.36,1)` | Cards, tabs, accordions |
| `slow` | 500ms `cubic-bezier(.22,.61,.36,1)` | Shared-element card → detail |
| `spring` | 620ms `cubic-bezier(.34,1.56,.64,1)` | Dot rail, journey nodes |
| `ambient` | 12s linear | Partner marquee, aurora drift |

Open `motion-preview.html` in a browser to see the connected-dot rail and shared-element card → detail interaction without Figma. On the live site, `tcc-design-system.js` builds the same rail from `[data-journey-step]` sections, tracks scroll with `requestAnimationFrame` and disables transforms under `prefers-reduced-motion`.

## Live site layer

The same tokens are shipped as an additive, idempotent layer on all 761 public routes (including the CERT+ / verify / careers pages that use their own shells):

- `tcc-site/public/assets/css/tcc-design-system.css` — `--tcc-ds-*` tokens, focus-visible rings, the connected-dot journey rail, section reveal, card micro-interactions and cross-document View Transitions. The full-site gold theme lives in `tcc-site/public/assets/css/tcc-gold-theme.css` and is wired after it on every route.
- `tcc-site/public/assets/js/tcc-design-system.js` — builds the rail from each page's real `<section>` headings (window scroll or the `.main-scroll` shell), tracks scroll with `requestAnimationFrame`, marks sections `data-journey-step`, and skips reveal/smooth scroll under `prefers-reduced-motion`.
- `tcc-site/scripts/inject-design-system.mjs` — wires the design-system and gold-theme tags into every page; run via `npm run inject:design`. It is part of `build:seo` and `build:full` so generator runs cannot drop the layer. Pages with fewer than three meaningful sections get no rail; the rail is hidden below 960px.
- `tcc-site/api/student-count.js` + `server.js` — server-backed live counter (`12,386` baseline, `13th cohort`) that increments once per visitor per UTC day; production uses Postgres (`student_counter`, `student_visits`) and falls back to local JSON in dev.
- `tcc-site/scripts/build-cert-plus-pages.js` + `build-home-courses.mjs` — generate the 57 unique gold course cover SVGs, catalogue cards and the filterable homepage course grid from one manifest.
- `design/figma-system/build.mjs` — consumes the course manifest, route data and gold tokens to rebuild `dist/code.js`; the Figma plugin mirrors the restored homepage, the 57 gold course cover cards and the updated cohort/outcome copy.

## Notes

- No network access: all frames, icons and components are native Figma nodes and vectors.
- Fonts: Gilroy across display, headings, UI and body, with Inter fallback if Gilroy is not installed in your Figma account.
- Variables collection: `TCC / Foundations` (colour, spacing, radius, motion).
- Styles: `TCC / *` paint, text and effect styles.
- Re-running the plugin rebuilds the TCC page groups. Because Starter files are capped at 3 pages, use a dedicated file; the plugin reuses the three physical pages and clears them before rebuilding.
