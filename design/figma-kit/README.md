# The Coding Company — Figma Card Kit

24 production-ready cards that match the live dark site: pure black canvas, faint 64 px grid, TCC blue gradient glow, serif display headlines, Gilroy labels. Typographic and abstract-gradient only — no photography, no emoji.

Figma cannot be driven directly from this environment, so the kit ships as SVG masters, outlined SVG fallbacks and PNG exports. Every SVG uses native `<text>`, `<rect>`, `<circle>`, `<line>`, `<path>` and explicit `<linearGradient>` / `<radialGradient>` elements — no `foreignObject`, `<pattern>` or `<filter>` — so it imports cleanly into Figma via **File → Place image** or drag-and-drop.

## What's in here

```
design/figma-kit/
├── contact-sheet.html          Visual index of all 24 cards with links to every asset
├── tokens.json                 Colors, typography, spacing, radii and format sizes
├── generate.mjs                Single-source generator (copy → SVG → PNG)
├── fonts/                      Gilroy + Instrument Serif TTFs for Figma text editing
├── svg/
│   ├── editable/{og,square,portrait}/   Live text, editable in Figma (install fonts first)
│   └── outlined/{og,square,portrait}/   Text converted to paths; zero font dependencies
└── png/{og,square,portrait}/   @1x and @2x renders from the outlined SVGs
```

### Card manifest (24)

| # | Family | File stem | Size | Title |
|---|--------|-----------|------|-------|
| 1 | OG | `og/tcc-og-01-home` | 1200×630 | Home — “Your unfair advantage.” |
| 2 | OG | `og/tcc-og-02-certplus` | 1200×630 | CERT+ catalogue — “262 roles. Four levels. One standard.” |
| 3 | OG | `og/tcc-og-03-projects` | 1200×630 | Projects directory — “Find the tools. Build the thing.” |
| 4 | OG | `og/tcc-og-04-roadmaps` | 1200×630 | Roadmaps — “Every path. One place.” |
| 5 | OG | `og/tcc-og-05-100club` | 1200×630 | 100 Club — “Your E-Cell deserves better than pizza money.” |
| 6 | OG | `og/tcc-og-06-verify` | 1200×630 | Verify — “Everything we claim, and how to check it.” |
| 7 | Square | `square/tcc-square-01-brand` | 1080×1080 | Brand statement — “Learn the work. Prove the skill.” |
| 8 | Square | `square/tcc-square-02-certplus-stats` | 1080×1080 | CERT+ stats — 262 / 32 / 4 / 100% |
| 9 | Square | `square/tcc-square-03-projects-stats` | 1080×1080 | Projects stats — 144 projects |
| 10 | Square | `square/tcc-square-04-verify` | 1080×1080 | Verify — “Proof, not promises.” |
| 11 | Square | `square/tcc-square-05-stats` | 1080×1080 | TCC in numbers — 262 / 144 / 100 / 24 |
| 12 | Square | `square/tcc-square-06-quote` | 1080×1080 | Learner story template (placeholder copy) |
| 13 | Portrait | `portrait/tcc-portrait-certplus-01-foundation` | 1080×1350 | CERT+ Level 01 — Foundation |
| 14 | Portrait | `portrait/tcc-portrait-certplus-02-practitioner` | 1080×1350 | CERT+ Level 02 — Practitioner |
| 15 | Portrait | `portrait/tcc-portrait-certplus-03-strategist` | 1080×1350 | CERT+ Level 03 — Strategist |
| 16 | Portrait | `portrait/tcc-portrait-certplus-04-executive` | 1080×1350 | CERT+ Level 04 — Executive |
| 17 | Portrait | `portrait/tcc-portrait-project-01-ai-ml` | 1080×1350 | Project spotlight — AI & Machine Learning |
| 18 | Portrait | `portrait/tcc-portrait-project-02-web` | 1080×1350 | Project spotlight — Web Development |
| 19 | Portrait | `portrait/tcc-portrait-project-03-security` | 1080×1350 | Project spotlight — Security |
| 20 | Portrait | `portrait/tcc-portrait-project-04-devtools` | 1080×1350 | Project spotlight — Developer Tools |
| 21 | Portrait | `portrait/tcc-portrait-role-01-cyber-security` | 1080×1350 | Role track — Cyber Security Analyst |
| 22 | Portrait | `portrait/tcc-portrait-role-02-ai-systems` | 1080×1350 | Role track — AI Systems Engineer |
| 23 | Portrait | `portrait/tcc-portrait-roadmap-01-react` | 1080×1350 | Roadmap — React |
| 24 | Portrait | `portrait/tcc-portrait-roadmap-02-system-design` | 1080×1350 | Roadmap — System Design |

Each card exists as:

- `svg/editable/<family>/<stem>.svg` — live `<text>` plus vector shapes
- `svg/outlined/<family>/<stem>.svg` — all text converted to `<path>` outlines
- `png/<family>/<stem>@1x.png` — exact nominal dimensions
- `png/<family>/<stem>@2x.png` — double resolution (2400×1260, 2160×2160, 2160×2700)

## Importing into Figma

### Editable master (recommended for edits)

1. Install the fonts in `fonts/` on the machine running Figma:
   - **Gilroy** — Light, Regular, Medium, SemiBold, Bold, ExtraBold (TTF)
   - **Instrument Serif** — Regular, Italic (TTF)
2. Open the Figma file, then drag `svg/editable/<family>/<stem>.svg` onto the canvas (or **File → Place image**).
3. The card imports as a frame at its exact pixel size with vector shapes and live text layers. Select any text layer to change copy, or select the frame and use **Export** for new PNGs.
4. For social/OG redesigns, keep the outer padding (64 px on OG, 80 px on square/portrait) and the bottom footer band clear.

### Outlined fallback (no font install needed)

Import `svg/outlined/<family>/<stem>.svg` when you only need pixel-perfect visuals or need to edit shape nodes. Text is paths, so it cannot be retyped; use the editable master for copy changes.

### PNG exports

`@1x` is ready for immediate upload (OG images 1200×630, social squares 1080×1080, portrait cards 1080×1350). Use `@2x` for retina, print or downscaled posting.

### Design tokens

`tokens.json` mirrors the live site tokens (`tcc-site/public/assets/css/tcc-theme.css` and `tcc-site/public/cert-plus/assets/css/dark.css`). Create Figma variables/styles from it:

- Canvas `#000000`; surfaces `#0a0a0a`, `#101010`, `#141414`; ink `#ffffff` with 0.72 / 0.55 opacity steps
- TCC blue `#0057de`, light blue `#7fb4ff`, deep blue `#0f2f66`
- CERT+ gold `#CFA935`, deep gold `#D9B84A`, light gold `#F1D98E`

## Brand rules baked into the kit

- **Gold is reserved for CERT+ credential assets.** Only the four `tcc-portrait-certplus-*` cards use the gold tokens, glows, medallion ring and active level rail. Every other card uses TCC blue on black. Never swap in gold for a non-CERT+ card.
- **No emoji.** Every glyph is either Gilroy, Instrument Serif or a stroked 24×24 vector icon in `generate.mjs`.
- **CERT+ gold is never the only signal.** Level names, numbering and rail labels carry meaning in white/blue-light text as well.
- **No fabricated proof.** `tcc-square-06-quote` is explicitly a template with placeholder attribution and a visible “Replace with a verified learner quote before publishing.” note. Do not publish it with the placeholder text.
- **Stats are dated.** Project cards carry “Reviewed 15 Dec 2026”; the stats square carries “Reviewed Dec 2026”. Update these when data changes.
- **Copy is drawn from live site content:** 262 role tracks, 32 industries, 4 CERT+ levels, 144 projects, 12 disciplines, 24 languages, 100 roadmaps, plus the published role descriptions and salaries for Cyber Security Analyst ($69k–$136k) and AI Systems Engineer ($101k–$206k).

## Regenerating

Requires Node 18+ and Google Chrome (falls back to Playwright Chromium if Chrome is absent).

```bash
cd design/figma-kit
npm install
npx playwright install chromium   # only needed if Chrome is not installed
npm run generate
```

`generate.mjs` is the single source of truth. Edit card copy, colors or layout there, then rerun. It:

1. Parses the bundled TTFs with `opentype.js` (used for text width measurement, fitting and outlining).
2. Emits the editable and outlined SVG pairs.
3. Renders PNGs at 1×/2× from the outlined SVGs with Playwright Chromium to avoid local font-loading drift.
4. Rewrites `tokens.json` and `contact-sheet.html`.

Fonts live in `fonts/` (the Gilroy TTFs are the same files served by the live site at `tcc-site/public/assets/fonts/gilroy/`). `node_modules/` is gitignored.

## Preview

Open `contact-sheet.html` in a browser for a dark-mode gallery of all 24 cards with direct links to the 1×/2× PNGs and both SVG variants. The sheet is self-contained and uses system serif/sans fallbacks so it works without installing fonts.
