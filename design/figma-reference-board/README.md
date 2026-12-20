# TCC × Figma — Reference Board

A local, self-contained reference board for designing the full TCC site system in Figma. It keeps the restored TCC visual language (dark editorial, fixed sidebar shell, serif italic accent, restrained gold, cinematic people-first imagery) and maps seven live references to each page type.

## Open

Open [index.html](./index.html) directly in a browser, or run the local site (`node server.js` in `tcc-site/`) and visit:

- `http://localhost:3000/` — restored homepage baseline
- `http://localhost:3000/cert-plus/` — restored CERT+ hub baseline
- `http://localhost:3000/verify/` — trust / proof layer baseline
- `http://localhost:3000/blog/` — guides baseline

## What's inside

| Section | What it gives you |
| --- | --- |
| 01 · TCC now | Live captures of the restored homepage, CERT+ hub, Verify and Guides, plus four guardrails to keep |
| 02 · References | Seven live sites with captures, what to borrow, where it applies in TCC, and what to avoid |
| 03 · Page map | Nine page types mapped to their reference mix and component checklist |
| 04 · Foundations | Colour, typography, spacing, radii, effects and component cues |
| 05 · Figma setup | A twelve-page build order, frame parameters, design rules and a copyable checklist |

## References

1. **MasterClass** — https://www.masterclass.com/ — premium learning, cinematic single-promise hero, serif + sans pairing
2. **MUBI** — https://mubi.com/ — dark editorial curation, film-still hero, curated rows
3. **Linear** — https://linear.app/ — dark product craft, 8pt rhythm, one-idea bento cards
4. **Raycast** — https://www.raycast.com/ — sidebar/shell, 1px borders, chips and states
5. **Anthropic** — https://www.anthropic.com/ — editorial trust, serif long-form, calm hierarchy
6. **Stripe** — https://stripe.com/ — information architecture, pricing/FAQ/table blocks
7. **Runway** — https://runway.com/ — cinematic AI media, full-bleed motion, framed media cards

MasterClass blocks headless capture with a bot check, so its card shows a styled placeholder that explains the borrow notes; the "Open live site" link works in a normal browser.

## Tokens

- [tokens.json](./tokens.json) — Tokens Studio (Figma Tokens) compatible colour, type, spacing, radius and effect tokens
- Foundation values also match `tcc-site/public/assets/css/tcc-site-shell.css`, `tcc-site/public/assets/css/tcc-theme.css` and `tcc-site/public/cert-plus/assets/tcc/shell.css`

### Core values

| Token | Value |
| --- | --- |
| Void / canvas | `#000000` |
| Ink | `#050505` |
| Surface | `#0B0B0B` |
| Raised | `#111111` |
| Gold tint | `#16130A` |
| Gold | `#CFA935` |
| Gold light | `#E3C25C` |
| Gold deep | `#BA982F` |
| Muted text | `rgba(255,255,255,.68)` |
| Hairline | `rgba(255,255,255,.14)` |
| Display | Newsreader italic 400 · 64–84px · -3.5% |
| Heading | Inter 700 · 32–56px · -3.5% |
| Body | Inter 400 · 15–18px · 1.6 |
| Sidebar / rail | 200px / 64px |
| Mobile header / bottom nav | 52px / 56px |
| Content max | 1290px |
| Frames | 1440 desktop · 768 tablet · 390 mobile |

## Design rules

- Keep the fixed sidebar shell, black canvas, gold restraint and one serif italic accent per headline.
- Gold is for action, emphasis and small labels — never whole backgrounds.
- Do not add claims, logos, salaries or statistics without a source. Current verified facts: **1,048 credentials · 262 validated job roles · 32 industries · 4 levels**.
- Imagery stays people-first and role/work-focused; avoid generic robot/AI clichés.
- Build mobile after desktop, never as an afterthought.
