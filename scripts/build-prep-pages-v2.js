/* ============================================================================
 * TCC PREP+ — company-paper generator v2 (multi-round, live compiler)
 * ---------------------------------------------------------------------------
 *   node scripts/build-prep-pages-v2.js
 *
 * Emits the full company roster onto the same TCC shell:
 *   /prep+/companies/                  logo wall (all companies)
 *   /prep+/companies/<id>/             pattern + year papers
 *   /prep+/companies/<id>/<year>/      multi-round paper:
 *                                        Aptitude -> Technical -> Coding
 *                                      with a live compiler and a scored result
 *                                      plus a readiness report.
 *
 * The coding round runs real code via the Piston execution API
 * (https://github.com/engineer-man/piston). If that API is unreachable at run
 * time the page falls back to offline sample-test comparison against the
 * expected output, so the round is never a dead end.
 *
 * All questions, coding problems and explanations are ORIGINAL TCC writing.
 * No third-party logo artwork is shipped — tiles are brand-safe wordmarks.
 * ==========================================================================*/

'use strict';

const fs = require('fs');
const path = require('path');
const {
  ROOT,
  BASE,
  esc,
  relPrefix,
  page,
  withAssets,
  breadcrumb,
  webPage,
  ctaBand,
  write,
  PREP_CSS
} = require('./build-prep-pages.js');

const { COMPANIES_V3, validateCompaniesV3 } = require('../data/companies-v3.js');
const { buildPaper, companyPapers, YEARS } = require('../data/prep-papers-v2.js');
const { PREP_TOPICS, PREP_MCQ } = require('../data/prep.js');

const BUILD_DATE = new Date().toISOString().slice(0, 10);

const TOPIC_LINKS = new Map();
for (const topic of PREP_TOPICS) TOPIC_LINKS.set(topic.name.toLowerCase(), `/prep+/aptitude/${topic.id}/`);
for (const set of PREP_MCQ) TOPIC_LINKS.set(set.name.toLowerCase(), `/prep+/mcq/${set.id}/`);
TOPIC_LINKS.set('numerical ability', '/prep+/aptitude/');
TOPIC_LINKS.set('reasoning ability', '/prep+/aptitude/logical-reasoning/');
TOPIC_LINKS.set('verbal ability', '/prep+/aptitude/verbal-ability/');
TOPIC_LINKS.set('data interpretation', '/prep+/aptitude/data-interpretation/');
TOPIC_LINKS.set('algorithms', '/prep+/dsa/dynamic-programming/');
TOPIC_LINKS.set('complexity', '/prep+/dsa/');
TOPIC_LINKS.set('data structures', '/prep+/dsa/trees-graphs/');
TOPIC_LINKS.set('programming', '/prep+/programming/');
TOPIC_LINKS.set('networking', '/prep+/mcq/networking/');
TOPIC_LINKS.set('oop', '/prep+/mcq/oops/');
TOPIC_LINKS.set('systems', '/prep+/mcq/');
TOPIC_LINKS.set('technical (cs fundamentals)', '/prep+/mcq/');

function topicHref(topic) {
  return TOPIC_LINKS.get(String(topic).toLowerCase()) || '/prep+/aptitude/';
}

/* ── extra CSS for the multi-round engine ──────────────────────────────── */
const ROUND_CSS = `
      /* ═══ multi-round paper engine ═══ */
      :root { --logo-tile: 100px; }

      /* ── company roster: white logo tiles ──
         The PNGs are pre-normalised to an opaque white square canvas by
         scripts/build-company-logo-tiles.js, so object-fit:contain never crops
         and every mark has the same optical size. The white artwork fills the
         tile, which keeps brand colours exact in both themes. Never invert or
         cover these files. */
      .roster-grid { display: flex; flex-wrap: wrap; gap: 14px; margin: 34px 0 0; }
      .roster-card { display: block; width: var(--logo-tile); height: var(--logo-tile); border-radius: 22px; text-decoration: none; color: inherit; -webkit-tap-highlight-color: transparent; }
      .roster-card:focus-visible { outline: 2px solid rgba(140,185,255,0.85); outline-offset: 4px; }
      .rc-mark { position: relative; display: flex; align-items: center; justify-content: center; width: var(--logo-tile); height: var(--logo-tile); border-radius: 22px; overflow: hidden; background: linear-gradient(155deg, rgba(255,255,255,0.11), rgba(255,255,255,0.035)); border: 1px solid rgba(255,255,255,0.14); box-shadow: 0 10px 26px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.18); backdrop-filter: blur(18px) saturate(150%); -webkit-backdrop-filter: blur(18px) saturate(150%); transition: transform 0.28s cubic-bezier(0.2,0.9,0.3,1), border-color 0.28s ease, box-shadow 0.28s ease; }
      .rc-mark::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(125% 95% at 20% 0%, rgba(255,255,255,0.20), rgba(255,255,255,0) 62%); pointer-events: none; }
      .rc-mark--logo img { position: relative; z-index: 1; display: block; width: 100%; height: 100%; object-fit: contain; object-position: center; background: #fff; transition: transform 0.3s cubic-bezier(0.2,0.9,0.3,1); }
      .roster-card:hover .rc-mark { transform: translateY(-5px); border-color: rgba(255,255,255,0.34); box-shadow: 0 22px 44px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.30); }
      .roster-card:hover .rc-mark--logo img { transform: scale(1.04); }
      .roster-card:active .rc-mark { transform: translateY(-1px); }

      /* ── sector filter: glass pills ── */
      .sect-filter { display: flex; flex-wrap: wrap; gap: 10px; margin: 26px 0 0; }
      .sect-filter button { position: relative; display: inline-flex; align-items: center; gap: 9px; overflow: hidden; font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.72); background: linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.035)); border: 1px solid rgba(255,255,255,0.14); border-radius: 999px; padding: 11px 8px 11px 18px; cursor: pointer; min-height: 44px; backdrop-filter: blur(16px) saturate(150%); -webkit-backdrop-filter: blur(16px) saturate(150%); box-shadow: 0 6px 18px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.16); transition: transform 0.22s cubic-bezier(0.2,0.9,0.3,1), color 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease, background 0.22s ease; }
      .sect-filter button::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(115deg, transparent 22%, rgba(255,255,255,0.24) 48%, transparent 74%); transform: translateX(-130%); transition: transform 0.6s cubic-bezier(0.2,0.9,0.3,1); pointer-events: none; }
      .sect-filter .sf-n { display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 22px; padding: 0 8px; border-radius: 999px; font-size: 10.5px; letter-spacing: 0.04em; color: rgba(255,255,255,0.8); background: rgba(255,255,255,0.10); border: 1px solid rgba(255,255,255,0.14); transition: background 0.22s ease, color 0.22s ease, border-color 0.22s ease; }
      .sect-filter button:hover { color: #fff; border-color: rgba(255,255,255,0.34); transform: translateY(-2px); box-shadow: 0 12px 26px rgba(0,0,0,0.44), inset 0 1px 0 rgba(255,255,255,0.26); }
      .sect-filter button:hover::after { transform: translateX(130%); }
      .sect-filter button:hover .sf-n { background: rgba(255,255,255,0.18); color: #fff; }
      .sect-filter button:focus-visible { outline: 2px solid rgba(140,185,255,0.85); outline-offset: 3px; }
      .sect-filter button[aria-pressed="true"] { color: #05070c; background: linear-gradient(160deg, #ffffff, #dde4ef); border-color: rgba(255,255,255,0.85); box-shadow: 0 10px 26px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.22), inset 0 1px 0 rgba(255,255,255,0.9); }
      .sect-filter button[aria-pressed="true"] .sf-n { color: #05070c; background: rgba(5,7,12,0.10); border-color: rgba(5,7,12,0.14); }
      .sect-filter button[aria-pressed="true"]::after { display: none; }

      .round-strip { display: grid; gap: 12px; margin-top: 30px; }
      .round-chip { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; padding: 16px 20px; border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; background: rgba(255,255,255,0.03); }
      .round-chip .rn-num { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.18); font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 13px; color: #fff; flex-shrink: 0; }
      .round-chip.locked { opacity: 0.55; }
      .round-chip.done .rn-num { background: #fff; color: #000; border-color: #fff; }
      .round-chip .rn-t { font-weight: 700; color: #fff; font-size: 15px; }
      .round-chip .rn-s { font-size: 13px; color: rgba(255,255,255,0.6); flex: 1 1 240px; }
      .round-chip .rn-state { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 10.5px; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.5); }

      .code-editor { width: 100%; min-height: 300px; background: #0b0d12; color: #e8e8e8; border: 1px solid rgba(255,255,255,0.14); border-radius: 14px; padding: 16px; font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 13.5px; line-height: 1.6; resize: vertical; tab-size: 2; }
      .code-editor:focus { outline: 2px solid rgba(124, 150, 255,0.6); outline-offset: 1px; }
      .code-bar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-top: 14px; }
      .lang-select { background: #0b0d12; color: #fff; border: 1px solid rgba(255,255,255,0.16); border-radius: 10px; padding: 11px 14px; font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 12.5px; min-height: 44px; }
      .code-out { margin-top: 14px; padding: 16px 18px; border-radius: 12px; background: #0b0d12; border: 1px solid rgba(255,255,255,0.12); font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 12.5px; color: rgba(255,255,255,0.82); white-space: pre-wrap; word-break: break-word; min-height: 48px; }
      .code-out.ok { border-color: rgba(63,220,140,0.5); }
      .code-out.bad { border-color: rgba(255,120,120,0.5); }

      .cpu-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 20px; border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; background: #12151D; position: sticky; top: 0; z-index: 40; }
      /* The bar is sticky, so it must be opaque or the gate heading bleeds
         through it. Light mode needs a matching solid tint. */
      html[data-theme="light"] .cpu-bar.cpu-bar { background: #f3f3f1; }
      /* .btn sets display:inline-flex, which beats the UA [hidden] rule. */
      .btn[hidden] { display: none !important; }
      .cpu-clock { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 22px; color: #fff; }
      .cpu-prog { font-size: 13.5px; color: rgba(255,255,255,0.62); }
      /* Land below the sticky bar when the result or paper is scrolled to. */
      .result-hero, #cpu { scroll-margin-top: 92px; }

      /* ── local resume and score status ── */
      .cpu-resume { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-top: 14px; padding: 14px 18px; border-radius: 12px; border: 1px solid rgba(124, 150, 255,0.34); background: rgba(60,120,255,0.10); color: rgba(255,255,255,0.84); font-size: 13.5px; line-height: 1.55; }
      .cpu-resume[hidden] { display: none; }
      .cpu-resume button { flex-shrink: 0; background: none; border: 1px solid rgba(255,255,255,0.22); color: #fff; border-radius: 999px; padding: 8px 14px; font-size: 12.5px; cursor: pointer; }
      .cpu-resume button:hover { border-color: rgba(255,255,255,0.45); }
      .cpu-save { margin: 18px 0 0; font-size: 13px; color: rgba(255,255,255,0.62); }
      .cpu-save.ok { color: #8fe8b6; }
      .cpu-save.bad { color: #ff9a9a; }
      .cpu-sum-sub { margin-top: 10px; color: rgba(255,255,255,0.7); }
      .cpu-band-text { margin-top: 16px; max-width: 70ch; line-height: 1.65; color: rgba(255,255,255,0.72); }
      .cpu-disclaimer { margin-top: 22px; font-size: 13px; line-height: 1.6; color: rgba(255,255,255,0.5); }
      .cpu-code-label { color: rgba(255,255,255,0.6); font-size: 13px; }
      /* Light-mode accents: the dark-theme pastels do not reach AA on white. */
      html[data-theme="light"] .cpu-sum-sub,
      html[data-theme="light"] .cpu-band-text { color: rgba(10,10,10,0.72); }
      html[data-theme="light"] .cpu-disclaimer { color: rgba(10,10,10,0.58); }
      html[data-theme="light"] .cpu-code-label { color: rgba(10,10,10,0.68); }
      html[data-theme="light"] .cpu-save.ok { color: #0f7a44; }
      html[data-theme="light"] .cpu-save.bad { color: #b42318; }
      html[data-theme="light"] .band-strong { background: rgba(15,122,68,0.10); border-color: rgba(15,122,68,0.45); color: #0f7a44; }
      html[data-theme="light"] .band-competitive { background: rgba(91, 124, 250,0.10); border-color: rgba(91, 124, 250,0.45); color: #8AA4FF; }
      html[data-theme="light"] .band-borderline { background: rgba(91, 124, 250,0.10); border-color: rgba(91, 124, 250,0.45); color: #2A3142; }
      html[data-theme="light"] .band-work { background: rgba(180,35,24,0.10); border-color: rgba(180,35,24,0.45); color: #b42318; }

      .result-hero { margin-top: 26px; padding: 34px 30px; border-radius: 20px; }
      .result-score { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: clamp(46px, 8vw, 74px); line-height: 1; color: #fff; }
      .result-band { display: inline-flex; align-items: center; gap: 8px; margin-top: 14px; padding: 9px 18px; border-radius: 999px; font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; }
      .band-strong { background: rgba(63,220,140,0.12); border: 1px solid rgba(63,220,140,0.5); color: #8fe8b6; }
      .band-competitive { background: rgba(124, 150, 255,0.12); border: 1px solid rgba(124, 150, 255,0.5); color: #8AA4FF; }
      .band-borderline { background: rgba(124, 150, 255,0.12); border: 1px solid rgba(124, 150, 255,0.5); color: #C7D6FF; }
      .band-work { background: rgba(255,120,120,0.12); border: 1px solid rgba(255,120,120,0.5); color: #ff9a9a; }
      .improve-list { display: grid; gap: 10px; margin-top: 18px; }
      .improve-item { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: baseline; padding: 14px 16px; border: 1px solid rgba(255,255,255,0.09); border-radius: 12px; background: rgba(255,255,255,0.03); }
      .improve-item .ii-t { font-weight: 700; color: #fff; font-size: 14.5px; }
      .improve-item .ii-s { color: rgba(255,255,255,0.62); font-size: 13.5px; flex: 1 1 220px; }
      .improve-item a { color: #8AA4FF; font-size: 13px; }

      @media (max-width: 767px) {
        .round-chip, .improve-item { padding: 16px; }
        .cpu-bar { position: static; }
        .result-hero, #cpu { scroll-margin-top: 76px; }
        .code-editor { min-height: 240px; font-size: 13px; }
        .code-bar .btn { width: 100%; }
      }
      @media (max-width: 640px) {
        :root { --logo-tile: 86px; }
        .roster-grid { gap: 12px; }
      }

      /* ── company discovery, local save and compare ── */
      .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
      .company-tools { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-top: 18px; }
      .company-search { flex: 1 1 260px; min-width: 220px; min-height: 44px; padding: 11px 15px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.16); background: rgba(255,255,255,0.04); color: #fff; font: 13px 'Gilroy', 'Inter', system-ui, sans-serif; }
      .company-search::placeholder { color: rgba(255,255,255,0.46); }
      .company-search:focus-visible { outline: 2px solid rgba(140,185,255,0.85); outline-offset: 3px; }
      html[data-theme="light"] .company-search { color: #12151D; background: #fff; border-color: rgba(10,10,10,0.18); }
      html[data-theme="light"] .company-search::placeholder { color: rgba(10,10,10,0.5); }

      .roster-item { display: flex; flex-direction: column; align-items: center; gap: 8px; width: var(--logo-tile); }
      .rc-save { min-height: 32px; padding: 5px 11px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.16); background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.7); font: 10px 'Gilroy', 'Inter', system-ui, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; }
      .rc-save:hover { color: #fff; border-color: rgba(255,255,255,0.4); }
      .rc-save[aria-pressed="true"] { color: #05070c; background: #fff; border-color: #fff; }
      .rc-save:focus-visible { outline: 2px solid rgba(140,185,255,0.85); outline-offset: 3px; }
      html[data-theme="light"] .rc-save { color: rgba(10,10,10,0.7); border-color: rgba(10,10,10,0.2); background: #fff; }
      html[data-theme="light"] .rc-save[aria-pressed="true"] { color: #fff; background: #5B7CFA; border-color: #5B7CFA; }

      .starter-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-top: 22px; }
      .starter-card { display: flex; flex-direction: column; gap: 8px; padding: 18px; border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; background: rgba(255,255,255,0.03); text-decoration: none; color: inherit; transition: transform 0.28s cubic-bezier(0.2,0.9,0.3,1), border-color 0.28s ease; }
      .starter-card:hover { transform: translateY(-3px); border-color: rgba(255,255,255,0.34); }
      .starter-card:focus-visible { outline: 2px solid rgba(140,185,255,0.85); outline-offset: 3px; }
      .starter-card .sc-sector { font: 10px 'Gilroy', 'Inter', system-ui, sans-serif; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.5); }
      .starter-card .sc-name { font-size: 17px; font-weight: 700; color: #fff; }
      html[data-theme="light"] .starter-card .sc-name { color: #12151D; }

      .compare-panel { margin-top: 26px; padding: 22px; border: 1px solid rgba(255,255,255,0.1); border-radius: 18px; background: rgba(255,255,255,0.025); }
      .compare-panel[hidden] { display: none; }
      .compare-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
      .compare-head h3 { margin: 0; font-size: 19px; }
      .clear-saved { min-height: 40px; padding: 8px 14px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.18); background: none; color: #fff; cursor: pointer; }
      .clear-saved:focus-visible { outline: 2px solid rgba(140,185,255,0.85); outline-offset: 3px; }
      html[data-theme="light"] .clear-saved { color: #12151D; border-color: rgba(10,10,10,0.24); }
      .compare-scroll { overflow-x: auto; margin-top: 16px; }
      .compare-table { width: 100%; border-collapse: collapse; min-width: 560px; font-size: 13.5px; }
      .compare-table th, .compare-table td { padding: 12px 14px; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.1); vertical-align: top; }
      .compare-table th { font: 10.5px 'Gilroy', 'Inter', system-ui, sans-serif; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(255,255,255,0.52); }
      html[data-theme="light"] .compare-table th { color: rgba(10,10,10,0.56); }
      html[data-theme="light"] .compare-table th, html[data-theme="light"] .compare-table td { border-color: rgba(10,10,10,0.12); }

      .fact-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 12px; margin-top: 22px; }
      .fact-card { padding: 18px; border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; background: rgba(255,255,255,0.03); }
      .fact-card .fk { font: 10.5px 'Gilroy', 'Inter', system-ui, sans-serif; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.5); }
      .fact-card .fv { margin-top: 8px; font-size: 16px; font-weight: 700; color: #fff; }
      .fact-card .fn { margin-top: 8px; font-size: 12.5px; line-height: 1.55; color: rgba(255,255,255,0.58); }
      html[data-theme="light"] .fact-card .fv { color: #12151D; }
      html[data-theme="light"] .fact-card .fn { color: rgba(10,10,10,0.64); }
      .status-pill { display: inline-flex; padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.18); font: 10px 'Gilroy', 'Inter', system-ui, sans-serif; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.66); }
      html[data-theme="light"] .status-pill { color: rgba(10,10,10,0.66); border-color: rgba(10,10,10,0.2); }
      .source-note { margin-top: 16px; font-size: 12.5px; line-height: 1.6; color: rgba(255,255,255,0.52); }
      html[data-theme="light"] .source-note { color: rgba(10,10,10,0.58); }

      .eligibility-check { margin-top: 24px; padding: 22px; border: 1px solid rgba(255,255,255,0.1); border-radius: 18px; background: rgba(255,255,255,0.025); }
      .eligibility-check h3 { margin: 0 0 6px; font-size: 19px; }
      .eligibility-check p { margin: 0; color: rgba(255,255,255,0.62); font-size: 13.5px; line-height: 1.6; }
      .eligibility-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-top: 18px; }
      .eligibility-form label { display: flex; flex-direction: column; gap: 6px; font-size: 11.5px; color: rgba(255,255,255,0.64); }
      .eligibility-form input, .eligibility-form select { min-height: 44px; padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.04); color: #fff; }
      .eligibility-form button { align-self: end; }
      .eligibility-result { margin-top: 14px; padding: 13px 15px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.04); font-size: 13.5px; line-height: 1.6; }
      .eligibility-result[hidden] { display: none; }
      html[data-theme="light"] .eligibility-check p { color: rgba(10,10,10,0.66); }
      html[data-theme="light"] .eligibility-form label { color: rgba(10,10,10,0.68); }
      html[data-theme="light"] .eligibility-form input, html[data-theme="light"] .eligibility-form select { color: #12151D; background: #fff; border-color: rgba(10,10,10,0.18); }
`;

/* ── companies hub: one page gutter and steady rhythm from header to footer ── */
const HUB_CSS = `
      /* Companies hub: align breadcrumbs, hero, sections and footer to the
         same 18px phone / 40px tablet-and-desktop gutter, and trim the stacked
         header offset and hero top padding. */
      .main-scroll > .content-wrap.prep-companies-hub {
        padding-bottom: 0;
      }
      .main-scroll > .mobile-header {
        padding-left: max(18px, env(safe-area-inset-left, 0px)) !important;
        padding-right: max(18px, env(safe-area-inset-right, 0px)) !important;
      }
      .prep-companies-hub .prep-crumbs {
        max-width: 1436px;
        padding: 16px 18px 0;
      }
      .prep-companies-hub .prep-hero {
        padding: 24px 18px 32px;
      }
      .prep-companies-hub + .footer {
        padding: 32px 18px calc(84px + env(safe-area-inset-bottom, 0px));
      }
      .prep-companies-hub + .footer > * {
        max-width: 1400px;
        margin-left: auto;
        margin-right: auto;
      }
      @media (min-width: 768px) {
        .prep-companies-hub .prep-crumbs {
          max-width: 1480px;
          padding: 32px 40px 0;
        }
        .prep-companies-hub .prep-hero {
          padding: 32px 40px 48px;
        }
        .prep-companies-hub + .footer {
          padding: 40px 40px 30px;
        }
      }
`;

/* ── nominative company mark renderer ────────────────────────────────────
 * Company marks are identification only. TCC is unaffiliated with every
 * employer listed and no endorsement is implied. Logos are rendered as-is in
 * a fixed-size, object-fit-contained container and never distorted or
 * recoloured. If a file is missing, fall back to a typographic mark. */
const CLEAN_LOGO_DIR = path.join(ROOT, 'assets', 'img', 'company', 'clean');
const CLEAN_LOGOS = new Map();
try {
  for (const f of fs.readdirSync(CLEAN_LOGO_DIR)) {
    if (f.endsWith('.png')) CLEAN_LOGOS.set(path.basename(f, '.png'), `assets/img/company/clean/${f}`);
  }
} catch (err) { /* no processed tiles yet - fall back to the source artwork */ }

function logoSrc(c) {
  return (c && CLEAN_LOGOS.get(c.id)) || (c && c.logo && c.logo.file) || '';
}

function mark(c, size) {
  const px = size === 'lg' ? 'font-size:24px' : 'font-size:22px';
  const sizeCls = size === 'lg' ? ' rc-mark-lg' : '';
  if (c.logo && c.logo.file) {
    return `<span class="rc-mark rc-mark--logo${sizeCls}"><img src="/${esc(logoSrc(c))}" alt="${esc(c.logo.alt)}" loading="lazy" decoding="async"></span>`;
  }
  return `<span class="rc-mark${sizeCls}" style="color:${esc(c.tint)};${px}">${esc(c.mark)}</span>`;
}

/* ───────────────────────────────────────────────────────────────────────── *
 *  ROSTER (logo wall) — all companies, filterable by sector
 * ──────────────────────────────────────────────────────────────────────── */
function rosterIndex() {
  const url = '/prep+/companies/';
  const sectors = [...new Set(COMPANIES_V3.map((c) => c.sector))];
  const title = 'Company Practice Hubs | TCC Prep+';
  const desc = `Original TCC practice editions for ${COMPANIES_V3.length} companies, with topic counts and timed papers. Official eligibility, dates and salary are marked not published until verified.`;

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Companies', href: url }
    ]),
    {
      '@type': 'ItemList',
      name: 'TCC company practice editions',
      numberOfItems: COMPANIES_V3.length,
      itemListElement: COMPANIES_V3.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        url: BASE + `/prep+/companies/${c.id}/`
      }))
    }
  ], BUILD_DATE);

  const cards = COMPANIES_V3.map((c) => {
    return `              <div class="roster-item reveal" data-sector="${esc(c.sector)}" data-name="${esc(c.name.toLowerCase())}">
                <a class="roster-card" href="/prep+/companies/${c.id}/" title="${esc(c.name)} practice papers" aria-label="${esc(c.name)} practice papers">
                  ${mark(c)}
                </a>
                <button class="rc-save" type="button" data-save="${esc(c.id)}" aria-pressed="false" aria-label="Save ${esc(c.name)} for comparison">Save</button>
              </div>`;
  }).join('\n');

  const sectorCount = {};
  for (const c of COMPANIES_V3) sectorCount[c.sector] = (sectorCount[c.sector] || 0) + 1;

  const heroCompany = COMPANIES_V3.find((c) => c.id === 'tcs') || COMPANIES_V3[0];
  const starter = sectors
    .map((sector) => COMPANIES_V3.find((c) => c.sector === sector && c.id !== heroCompany.id))
    .filter(Boolean);
  const starterCards = starter.map((c) => `              <a class="starter-card reveal" href="/prep+/companies/${c.id}/${YEARS[0]}/">
                <span class="sc-sector">${esc(c.sector)}</span>
                <span class="sc-name">${esc(c.name)}</span>
                <span class="section-sub">${esc(c.practice.years[0].rounds.map((r) => r.name).join(' → '))}</span>
              </a>`).join('\n');

  const compareData = COMPANIES_V3.map((c) => ({
    id: c.id,
    name: c.name,
    sector: c.sector,
    rounds: c.practice.years[0].rounds.map((r) => r.name).join(' → '),
    editions: c.practice.years.length
  }));

  const body = `        <div class="content-wrap prep-companies-hub">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><span>Companies</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <div class="prep-pill"><span class="dot"></span> ${COMPANIES_V3.length} companies · ${YEARS.length} practice editions each</div>
              <h1 class="prep-h1">Company practice <span class="accent">hubs.</span></h1>
              <p class="prep-sub">${COMPANIES_V3.length} companies. Original TCC practice editions with topic counts and timed papers. Official eligibility, dates and salary are marked 'not published' until sourced and verified.</p>
              <div class="prep-ctas">
                <a class="btn" href="/prep+/companies/${heroCompany.id}/${YEARS[0]}/">Start a practice paper</a>
                <a class="btn btn-ghost" href="/prep+/mock-tests/">Browse general mock tests</a>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Start by category</h2>
              <p class="section-sub reveal">One practice starting point from each sector. This is a navigation aid, not a ranking.</p>
              <div class="starter-grid">
${starterCards}
              </div>
              <div class="source-note">Company names and marks belong to their respective owners. TCC is independent and not affiliated with, endorsed by or sponsored by any employer named on Prep+. Logos identify the companies; no endorsement is implied.</div>
            </div>
          </section>
          <section class="section band">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">All companies</h2>
              <p class="section-sub reveal">Search by name, or filter by the kind of employer you are targeting. The filter stays in the URL so you can share it.</p>
              <div class="company-tools">
                <label class="sr-only" for="company-search">Search companies by name</label>
                <input class="company-search" id="company-search" type="search" placeholder="Search a company name" autocomplete="off" />
              </div>
              <div class="sect-filter" role="group" aria-label="Filter companies by sector">
                <button type="button" data-filter="all" aria-pressed="true">All <span class="sf-n">${COMPANIES_V3.length}</span></button>
${sectors.map((s) => `                <button type="button" data-filter="${esc(s)}" aria-pressed="false">${esc(s)} <span class="sf-n">${sectorCount[s]}</span></button>`).join('\n')}
              </div>
              <div class="roster-grid" id="roster">
${cards}
              </div>
              <p class="section-sub" id="roster-count" style="margin-top:20px"></p>
              <div class="compare-panel" id="compare-panel" hidden>
                <div class="compare-head">
                  <h3>Saved companies</h3>
                  <button class="clear-saved" type="button" id="clear-saved">Clear saved companies</button>
                </div>
                <div class="compare-scroll">
                  <table class="compare-table">
                    <thead><tr><th>Company</th><th>Sector</th><th>TCC practice rounds</th><th>Editions</th><th>Official facts</th></tr></thead>
                    <tbody id="compare-rows"></tbody>
                  </table>
                </div>
                <div class="source-note">Saved and compared locally on this device. No account, email or phone number is required.</div>
              </div>
            </div>
          </section>
          <section class="section">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Public-sector past papers</h2>
              <p class="section-sub reveal">These are separate government recruitment papers with published sources. They are not company tests and are not part of the TCC practice editions above.</p>
              <div class="ref-list">
${require('../data/prep-papers.js').REFERENCE_PAPERS.map(
  (r) => `                <div class="ref-item reveal"><div class="rb">${esc(r.body)}</div><div class="rw">${esc(r.what)}</div><div class="rn">${esc(r.note)} <a href="${esc(r.url)}" target="_blank" rel="noopener nofollow">Open the ${esc(r.body)} source &rarr;</a></div></div>`
).join('\n')}
              </div>
            </div>
          </section>
        </div>`;

  const extraScript = `    <script>
      (function () {
        var SAVE_KEY = 'tcc_companies_saved_v1';
        var DATA = ${JSON.stringify(compareData)};
        var byId = {};
        DATA.forEach(function (c) { byId[c.id] = c; });
        var items = Array.prototype.slice.call(document.querySelectorAll('#roster .roster-item'));
        var saveButtons = Array.prototype.slice.call(document.querySelectorAll('.rc-save'));
        var buttons = Array.prototype.slice.call(document.querySelectorAll('.sect-filter button'));
        var search = document.getElementById('company-search');
        var count = document.getElementById('roster-count');
        var panel = document.getElementById('compare-panel');
        var rows = document.getElementById('compare-rows');
        var params = new URLSearchParams(location.search);
        var filter = params.get('sector') || 'all';
        var query = params.get('q') || '';
        if (!buttons.some(function (b) { return b.getAttribute('data-filter') === filter; })) filter = 'all';
        search.value = query;

        function syncUrl() {
          var next = new URLSearchParams();
          if (filter !== 'all') next.set('sector', filter);
          if (query.trim()) next.set('q', query.trim());
          var qs = next.toString();
          history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
        }
        function apply() {
          var needle = query.trim().toLowerCase();
          var shown = 0;
          items.forEach(function (item) {
            var sectorOk = filter === 'all' || item.getAttribute('data-sector') === filter;
            var nameOk = !needle || item.getAttribute('data-name').indexOf(needle) !== -1;
            item.hidden = !(sectorOk && nameOk);
            if (sectorOk && nameOk) shown++;
          });
          count.textContent = 'Showing ' + shown + ' of ' + items.length + ' companies.';
          buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === filter)); });
        }
        function saved() {
          try {
            var value = JSON.parse(localStorage.getItem(SAVE_KEY) || '[]');
            return Array.isArray(value) ? value.filter(function (id) { return !!byId[id]; }).slice(0, 3) : [];
          } catch (e) { return []; }
        }
        function persist(ids) {
          try { localStorage.setItem(SAVE_KEY, JSON.stringify(ids)); } catch (e) {}
          renderSaved();
        }
        function renderSaved() {
          var ids = saved();
          saveButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(ids.indexOf(b.getAttribute('data-save')) !== -1)); });
          panel.hidden = ids.length === 0;
          rows.innerHTML = ids.map(function (id) {
            var c = byId[id];
            return '<tr><td>' + c.name + '</td><td>' + c.sector + '</td><td>' + c.rounds + '</td><td>' + c.editions + '</td><td><span class="status-pill">not published</span></td></tr>';
          }).join('');
        }
        buttons.forEach(function (b) {
          b.addEventListener('click', function () { filter = b.getAttribute('data-filter'); syncUrl(); apply(); });
        });
        search.addEventListener('input', function () { query = search.value; syncUrl(); apply(); });
        saveButtons.forEach(function (b) {
          b.addEventListener('click', function () {
            var id = b.getAttribute('data-save');
            var ids = saved();
            var at = ids.indexOf(id);
            if (at !== -1) ids.splice(at, 1);
            else if (ids.length >= 3) ids.shift();
            ids.push(id);
            persist(ids);
          });
        });
        document.getElementById('clear-saved').addEventListener('click', function () { persist([]); });
        apply();
        renderSaved();
      })();
    </script>`;

  return withAssets(page({ url, title, description: desc, graph, body, extraScript, extraCss: ROUND_CSS + HUB_CSS, activeNav: 'prep', ogImage: '/assets/img/og/companies/index.svg', dateModified: BUILD_DATE }), url);
}

/* ───────────────────────────────────────────────────────────────────────── *
 *  COMPANY PAGE — pattern + year papers
 * ──────────────────────────────────────────────────────────────────────── */
function companyPage(c) {
  const url = `/prep+/companies/${c.id}/`;
  const papers = companyPapers(c.id);
  const years = papers.map((p) => p.year).join(', ');
  const title = `${c.name} Practice Papers | TCC Prep+`;
  const desc = `Original ${c.name} TCC practice editions for ${years}. Official hiring facts on this page are not published until a source is verified.`;

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Companies', href: '/prep+/companies/' },
      { name: c.name, href: url }
    ])
  ], BUILD_DATE);

  const factLabels = [
    ['Roles', c.facts.roles],
    ['Salary', c.facts.salary],
    ['Eligibility', c.facts.eligibility],
    ['Registration', c.facts.registration],
    ['Reported process', c.facts.reportedProcess],
    ['Syllabus', c.facts.syllabus],
    ['Exam dates', c.facts.dates],
    ['Interview questions', c.facts.interviewQuestions]
  ];
  const factCards = factLabels.map(([label, fact]) => `              <div class="fact-card reveal">
                <div class="fk">${esc(label)}</div>
                <div class="fv"><span class="status-pill">${esc(fact.status)}</span></div>
                <div class="fn">${esc(fact.note)}</div>
              </div>`).join('\n');

  const practiceRounds = c.practice.years[0].rounds.map((round, i) => `                <li><span class="rn">${String(i + 1).padStart(2, '0')}</span><span>${esc(round.name)} · ${round.questionCount} task${round.questionCount === 1 ? '' : 's'} · TCC practice time ${round.generatedMinutes} min</span></li>`).join('\n');
  const topicTags = c.content.topics.map((topic) => `                <a class="tag high" style="padding:9px 16px" href="${esc(topicHref(topic.name))}">${esc(topic.name)} · ${topic.questions} Q</a>`).join('\n');

  const extraScript = `    <script>
      (function () {
        var form = document.getElementById('eligibility-form');
        var result = document.getElementById('eligibility-result');
        var name = ${JSON.stringify(c.name)};
        form.addEventListener('submit', function (event) {
          event.preventDefault();
          result.hidden = false;
          result.textContent = 'Unknown for ' + name + '. No official eligibility rule is published on this page, so this checker cannot mark you eligible or ineligible. Nothing you entered was sent or stored.';
        });
      })();
    </script>`;

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><a href="/prep+/companies/">Companies</a><span class="sep">/</span><span>${esc(c.name)}</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <div class="prep-pill">${esc(c.sector)}</div>
              ${mark(c, 'lg')}
              <h1 class="prep-h1">${esc(c.name)} practice papers</h1>
              <p class="prep-sub">Practice the rounds and topics in TCC's original ${esc(c.name)} editions. These papers are written by TCC for practice and do not represent official exam content. Official hiring facts are marked 'not published' unless an official source is recorded.</p>
              <div class="prep-ctas">
                <a class="btn" href="#editions">Browse practice editions</a>
                <a class="btn btn-ghost" href="#facts">See official facts</a>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">TCC practice rounds</h2>
              <p class="section-sub reveal">These are TCC study rounds, not a claim about ${esc(c.name)}&rsquo;s hiring process. Rounds unlock in order inside the paper.</p>
              <ul class="rounds reveal">
${practiceRounds}
              </ul>
              <div class="fact-row">
                <div class="card fact reveal"><div class="fk">Practice editions</div><div class="fv">${papers.length} (${years})</div></div>
                <div class="card fact reveal"><div class="fk">Questions</div><div class="fv">Original TCC writing</div></div>
              </div>
              <div class="source-note">${esc(c.practice.disclaimer)}</div>
            </div>
          </section>
          <section class="section band" id="facts">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Official facts</h2>
              <p class="section-sub reveal">A fact appears here only after its official source and verification date are recorded. Until then, the page says not published rather than guessing.</p>
              <div class="fact-grid">
${factCards}
              </div>
              <div class="source-note">Sources: none verified for this page · Last verified: not published · Logos identify the company; TCC is unaffiliated and no endorsement is implied.</div>
            </div>
          </section>
          <section class="section">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Eligibility check</h2>
              <p class="section-sub reveal">This checker works only from published official rules. With no rule verified for ${esc(c.name)}, every input returns an unknown result.</p>
              <form class="eligibility-form" id="eligibility-form" novalidate>
                <label>Highest qualification
                  <select name="qualification"><option>Class 12</option><option>Diploma</option><option>Graduation</option><option>Postgraduation</option></select>
                </label>
                <label>Percentage or CGPA
                  <input name="score" type="number" min="0" max="100" step="0.01" placeholder="e.g. 70" />
                </label>
                <label>Active backlogs
                  <select name="backlogs"><option value="no">No</option><option value="yes">Yes</option></select>
                </label>
                <button class="btn btn-sm" type="submit">Check eligibility</button>
              </form>
              <div class="eligibility-result" id="eligibility-result" role="status" hidden></div>
            </div>
          </section>
          <section class="section" id="editions">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Practice editions by year</h2>
              <p class="section-sub reveal">Each edition uses the TCC round split shown above and unlocks rounds in order. Scores and readiness bands update in your browser.</p>
              <div class="year-row">
${papers.map((p) => `                <a class="year-card reveal" href="/prep+/companies/${c.id}/${p.year}/">
                  <span class="yc-y">${p.year}</span>
                  <span class="yc-info">
                    <span class="t">${p.rounds.length} rounds &middot; ${p.mcqTotal + p.codeTotal} tasks &middot; ~${p.minutes} min</span>
                    <span class="s">${p.rounds.map((r) => esc(r.name)).join(' → ')}</span>
                  </span>
                  <span class="yc-go">Start edition</span>
                </a>`).join('\n')}
              </div>
              <div class="disclaimer">${esc(c.practice.disclaimer)}</div>
            </div>
          </section>
          <section class="section band">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Topics in this practice set</h2>
              <p class="section-sub reveal">Counts come from the ${YEARS[0]} TCC question set for ${esc(c.name)}. They show what this practice edition contains, not an official syllabus.</p>
              <div class="nav-siblings reveal">
${topicTags}
              </div>
              <div class="qa-explain" style="margin-top:26px"><strong>Interview practice.</strong> Company-specific questions are not published on this page. Use the <a href="/prep+/interview/">general interview bank</a> for role-based practice.</div>
            </div>
          </section>
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, extraScript, extraCss: ROUND_CSS, activeNav: 'prep', ogImage: c.seo.ogImage, dateModified: BUILD_DATE }), url);
}

/* ───────────────────────────────────────────────────────────────────────── *
 *  PAPER PAGE — multi-round, live compiler, readiness report
 * ──────────────────────────────────────────────────────────────────────── */
function paperPage(paper) {
  const c = COMPANIES_V3.find((x) => x.id === paper.companyId);
  const url = `/prep+/companies/${c.id}/${paper.year}/`;
  const title = `${c.name} ${paper.year} Practice Edition | TCC Prep+`;
  const desc = `Original TCC practice edition for ${c.name}, ${paper.year}: ${paper.rounds.map((r) => r.name).join(' → ')}. Scored in your browser with a per-topic readiness report.`;
  const reviseTopic = c.content.topics[0];
  const reviseHref = TOPIC_LINKS.get(reviseTopic.name.toLowerCase()) || '/prep+/';

  /* Serialise rounds for the client engine. */
  const clientRounds = paper.rounds.map((r) => {
    if (r.kind === 'code') {
      return {
        kind: 'code',
        name: r.name,
        blurb: r.blurb,
        minutes: r.minutes,
        problems: r.problems.map((p) => ({
          id: p.id,
          title: p.title,
          difficulty: p.difficulty,
          topic: p.topic,
          statement: p.statement,
          examples: p.examples,
          approach: p.approach,
          complexity: p.complexity,
          goal: p.leaderboard_goal,
          cases: p.testcases,
          starter: p.starter
        }))
      };
    }
    return {
      kind: r.kind,
      name: r.name,
      blurb: r.blurb,
      minutes: r.minutes,
      sections: r.sections.map((s) => ({
        name: s.name,
        topic: s.topic,
        questions: s.questions.map((q) => ({ q: q.q, o: q.o, a: q.a, e: q.e, t: q.topic }))
      }))
    };
  });

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Companies', href: '/prep+/companies/' },
      { name: c.name, href: `/prep+/companies/${c.id}/` },
      { name: `${paper.year} paper`, href: url }
    ]),
    {
      '@type': 'Quiz',
      name: `${c.name} ${paper.year} practice paper`,
      about: paper.rounds.map((r) => r.name).join(', '),
      educationalLevel: 'Professional',
      numberOfQuestions: paper.mcqTotal + paper.codeTotal,
      timeRequired: `PT${paper.minutes}M`,
      provider: { '@type': 'Organization', name: 'The Coding Company', url: BASE }
    }
  ], BUILD_DATE);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><a href="/prep+/companies/">Companies</a><span class="sep">/</span><a href="/prep+/companies/${c.id}/">${esc(c.name)}</a><span class="sep">/</span><span>${paper.year}</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <div class="prep-pill">${esc(c.name)} &middot; TCC practice edition &middot; ${paper.year}</div>
              <h1 class="prep-h1">${esc(c.name)} ${paper.year} practice edition</h1>
              <p class="prep-sub">A timed, multi-round TCC practice paper (Aptitude &rarr; Technical &rarr; Coding). Your score and readiness report are for practice only.</p>
              <p class="prep-sub" style="margin-top:10px;font-size:15px">${paper.rounds.length} rounds, ${paper.mcqTotal + paper.codeTotal} tasks, about ${paper.minutes} minutes of TCC practice time. Clear each round to unlock the next; multiple-choice rounds are scored instantly and the coding round runs the visible test cases.</p>
              <div class="prep-meta-strip">
                <div class="m"><span class="k">Rounds</span><span class="v">${paper.rounds.length}</span></div>
                <div class="m"><span class="k">Tasks</span><span class="v">${paper.mcqTotal + paper.codeTotal}</span></div>
                <div class="m"><span class="k">Time</span><span class="v">~${paper.minutes} min</span></div>
              </div>
              <div class="prep-ctas">
                <a class="btn" href="#cpu">Go to the paper</a>
                <a class="btn btn-ghost" href="${reviseHref}">Revise ${esc(reviseTopic.name)}</a>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">How this edition works</h2>
              <p class="section-sub reveal">Rounds unlock in order for practice. Your score and readiness update at the end of every round.</p>
              <div class="round-strip" id="round-strip" aria-label="Round progress">
${paper.rounds.map((r, i) => `                <div class="round-chip reveal${i === 0 ? '' : ' locked'}" data-round="${i}">
                  <span class="rn-num">${i + 1}</span>
                  <span class="rn-t">${esc(r.name)}</span>
                  <span class="rn-s">${esc(r.blurb)}</span>
                  <span class="rn-state">${i === 0 ? 'Ready' : 'Locked'}</span>
                </div>`).join('\n')}
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:8px">
            <div class="container" id="cpu">
              <div class="cpu-bar">
                <span class="cpu-clock" id="cpu-clock">--:--</span>
                <span class="cpu-prog" id="cpu-prog">Round 1, ${esc(paper.rounds[0].name)}</span>
                <button class="btn btn-sm" type="button" id="cpu-next">Start round 1</button>
              </div>
              <div class="cpu-resume" id="cpu-resume" hidden></div>
              <div id="cpu-body" style="margin-top:22px"></div>
              <div class="result-hero card" id="cpu-result" hidden></div>
              <p class="mt-note">Everything runs in your browser. Your answers and score stay on this device, so you can close this tab and pick up where you left off. No account or contact details are required.</p>
            </div>
          </section>
          <section class="section">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Other editions</h2>
              <div class="nav-siblings reveal">
                <a href="/prep+/companies/${c.id}/" class="on">${esc(c.name)} practice rounds</a>
${companyPapers(c.id)
  .filter((p) => p.year !== paper.year)
  .map((p) => `                <a href="/prep+/companies/${c.id}/${p.year}/">${p.year} edition</a>`)
  .join('\n')}
                <a href="/prep+/companies/">All companies</a>
              </div>
              <div class="disclaimer">${esc(c.practice.disclaimer)} The readiness band is a study aid based on your score on TCC questions; it is not a prediction of any hiring outcome.</div>
            </div>
          </section>
        </div>`;

  const extraScript = paperScript(clientRounds, c.name, c.id, paper.year, Object.fromEntries(TOPIC_LINKS));

  return withAssets(page({ url, title, description: desc, graph, body, extraScript, extraCss: ROUND_CSS, activeNav: 'prep', ogImage: c.seo.ogImage, dateModified: BUILD_DATE }), url);
}

/* ── the client-side multi-round engine ─────────────────────────────────── */
function paperScript(rounds, companyName, companyId, year, topicLinks) {
  return `    <script>
      (function () {
        var ROUNDS = ${JSON.stringify(rounds)};
        var COMPANY = ${JSON.stringify(companyName)};
        var COMPANY_ID = ${JSON.stringify(companyId)};
        var YEAR = ${JSON.stringify(String(year))};
        var TOPIC_LINKS = ${JSON.stringify(topicLinks)};
        function topicHref(name) {
          return TOPIC_LINKS[String(name).toLowerCase()] || '/prep+/aptitude/';
        }

        /* Progress is local-first. The old gate keys are deliberately absent:
           a practice paper never asks for contact details or blocks a round. */
        var STORE_KEY = 'tcc_exam_' + COMPANY_ID + '_' + YEAR;
        var ATTEMPT_KEY = 'tcc_exam_attempts_' + COMPANY_ID + '_' + YEAR;
        var ATTEMPT = 1;
        var RESTORE = null;
        var STARTED_AT = Date.now();

        var clock = document.getElementById('cpu-clock');
        var prog = document.getElementById('cpu-prog');
        var bodyEl = document.getElementById('cpu-body');
        var resultEl = document.getElementById('cpu-result');
        var nextBtn = document.getElementById('cpu-next');

        /* state */
        var current = 0;               // index of the active round
        var results = [];              // per-round result objects
        var timer = null;
        var remaining = 0;

        function fmt(s) {
          var m = Math.floor(s / 60), x = s % 60;
          return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x;
        }
        function esc(s) {
          return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }

        /* ── shared helpers ────────────────────────────────────────────── */
        function $(id) { return document.getElementById(id); }

        /* ── persistence ───────────────────────────────────────────────── */
        function storeGet(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } }
        function storeSet(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

        /* Each tab claims the save slot when it boots. If another tab has
           written more recently, this one stands down instead of clobbering
           the newer progress (e.g. a finished paper in the other tab). */
        var TAB_ID = Math.random().toString(36).slice(2) + Date.now().toString(36);
        var LAST_WRITE = 0;

        function saveState(extra) {
          var s = storeGet(STORE_KEY) || {};
          if (s.tab && s.tab !== TAB_ID && (s.updated || 0) > LAST_WRITE) return;
          s.v = 1;
          s.company = COMPANY_ID;
          s.year = YEAR;
          s.tab = TAB_ID;
          s.results = results;
          s.current = current;
          s.phase = phase;
          s.attempt = ATTEMPT;
          s.remaining = remaining;
          s.startedAt = STARTED_AT;
          s.updated = Date.now();
          LAST_WRITE = s.updated;
          if (extra) Object.keys(extra).forEach(function (k) { s[k] = extra[k]; });
          storeSet(STORE_KEY, s);
        }

        /* ── clock (resumes the remaining time) ────────────────────────── */
        var tickSave = 0;
        function startClock(minutes, resumeSeconds) {
          if (timer) clearInterval(timer);
          remaining = (typeof resumeSeconds === 'number' && resumeSeconds > 0) ? resumeSeconds : minutes * 60;
          clock.textContent = fmt(remaining);
          timer = setInterval(function () {
            remaining--;
            if (remaining <= 0) { remaining = 0; clock.textContent = fmt(0); autoSubmit(); return; }
            clock.textContent = fmt(remaining);
            if (++tickSave % 5 === 0) saveState();
          }, 1000);
        }
        function stopClock() { if (timer) clearInterval(timer); timer = null; }

        var autoSubmitFn = null;
        function autoSubmit() { if (autoSubmitFn) autoSubmitFn(); }

        /* ── MCQ round (aptitude or technical) ─────────────────────────── */
        function renderMcq(round) {
          var flat = [];
          round.sections.forEach(function (sec) {
            sec.questions.forEach(function (q) { flat.push({ q: q.q, o: q.o, a: q.a, e: q.e, t: sec.name }); });
          });
          var restore = (RESTORE && RESTORE.current === current) ? RESTORE : null;
          var idx = (restore && typeof restore.idx === 'number') ? Math.min(Math.max(restore.idx, 0), flat.length - 1) : 0;
          var answers = (restore && restore.answers && restore.answers.length === flat.length)
            ? restore.answers
            : new Array(flat.length).fill(null);
          function persist() { saveState({ idx: idx, answers: answers }); }

          function paint() {
            var q = flat[idx];
            prog.textContent = 'Round ' + (current + 1) + ', ' + round.name + ' · Q' + (idx + 1) + '/' + flat.length;
            var html = '<div class="card mt-q"><div class="qa-q"><span class="qn">' + String(idx + 1).padStart(2, '0') +
              '</span><span>' + esc(q.q) + '</span><span class="tag easy" style="white-space:nowrap">' + esc(q.t) + '</span></div><ul class="mt-opts">';
            q.o.forEach(function (opt, oi) {
              var sel = answers[idx] === oi ? ' checked' : '';
              html += '<li class="mt-opt"><label style="display:flex;gap:12px;align-items:center;width:100%;cursor:pointer">' +
                '<input type="radio" name="cpu-opt" value="' + oi + '"' + sel + ' /><span class="ok">' +
                esc(String.fromCharCode(65 + oi)) + '. ' + esc(opt) + '</span></label></li>';
            });
            html += '</ul><div class="mt-actions">' +
              '<button class="btn btn-ghost btn-sm" type="button" id="cpu-prev"' + (idx === 0 ? ' disabled' : '') + '>Previous</button>' +
              '<button class="btn btn-sm" type="button" id="cpu-qnext">' + (idx === flat.length - 1 ? 'Finish round' : 'Next') + '</button></div></div>';
            bodyEl.innerHTML = html;
            bodyEl.querySelectorAll('input[name="cpu-opt"]').forEach(function (r) {
              r.addEventListener('change', function () { answers[idx] = parseInt(r.value, 10); persist(); });
            });
            var p = document.getElementById('cpu-prev');
            if (p) p.addEventListener('click', function () { if (idx > 0) { idx--; paint(); persist(); } });
            document.getElementById('cpu-qnext').addEventListener('click', function () {
              if (idx < flat.length - 1) {
                idx++; paint(); persist();
              } else { finishMcq(round, flat, answers); }
            });
          }
          autoSubmitFn = function () { finishMcq(round, flat, answers); };
          paint();
        }

        function finishMcq(round, flat, answers) {
          stopClock();
          var byTopic = {};
          var correct = 0;
          flat.forEach(function (q, i) {
            var ok = answers[i] === q.a;
            if (ok) correct++;
            if (!byTopic[q.t]) byTopic[q.t] = { c: 0, t: 0 };
            byTopic[q.t].t++;
            if (ok) byTopic[q.t].c++;
          });
          results.push({
            kind: round.kind,
            name: round.name,
            correct: correct,
            total: flat.length,
            pct: Math.round((correct / flat.length) * 100),
            byTopic: byTopic
          });
          bodyEl.innerHTML = '';
          roundComplete();
          prog.textContent = 'Round ' + (current + 1) + ' complete, ' + correct + '/' + flat.length + ' (' + Math.round((correct / flat.length) * 100) + '%)';
          clock.textContent = 'done';
          showRoundSummary(round, correct, flat.length, byTopic);
          saveState({ idx: null, answers: null });
          unlockNextChip();
        }

        function showRoundSummary(round, correct, total, byTopic) {
          var rows = Object.keys(byTopic).map(function (k) {
            return '<tr><td>' + esc(k) + '</td><td>' + byTopic[k].c + ' / ' + byTopic[k].t + '</td></tr>';
          }).join('');
          resultEl.hidden = false;
          resultEl.innerHTML = '<div class="result-score">' + correct + ' / ' + total + '</div>' +
            '<p class="cpu-sum-sub">' + round.name + ' complete, ' + Math.round((correct / total) * 100) + '%.</p>' +
            '<table class="pd-table"><thead><tr><th>Section</th><th>Score</th></tr></thead><tbody>' + rows + '</tbody></table>';
          resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        /* ── coding round ──────────────────────────────────────────────── */
        function renderCode(round) {
          var restore = (RESTORE && RESTORE.current === current) ? RESTORE : null;
          var pIdx = (restore && typeof restore.pIdx === 'number') ? Math.min(Math.max(restore.pIdx, 0), round.problems.length - 1) : 0;
          var solutions = (restore && restore.solutions) ? restore.solutions : {};

          function paint() {
            var p = round.problems[pIdx];
            prog.textContent = 'Round ' + (current + 1) + ', ' + round.name + ' · Problem ' + (pIdx + 1) + '/' + round.problems.length;
            var lang = 'python';
            var html =
              '<div class="card" style="padding:26px">' +
              '<div class="pc-eyebrow" style="font-family:\\'Gilroy\\',\\'Inter\\',system-ui,sans-serif;font-size:10.5px;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.45)">' +
                esc(p.difficulty) + ' · ' + esc(p.topic) + '</div>' +
              '<h3 style="font-size:20px;font-weight:700;color:#fff;margin-top:8px">' + esc(p.title) + '</h3>' +
              '<p style="color:rgba(255,255,255,0.7);font-size:15px;line-height:1.65;margin-top:12px">' + esc(p.statement) + '</p>' +
              '<div class="qa-explain" style="margin-top:16px"><strong>Example.</strong> Input: <code>' + esc(p.examples[0].input) +
                '</code> → Output: <code>' + esc(p.examples[0].output) + '</code>. ' + esc(p.examples[0].why) + '</div>' +
              '<div class="qa-explain" style="margin-top:10px"><strong>Approach.</strong> ' + esc(p.approach) + ' <em>' + esc(p.complexity) + '</em>.</div>' +
              '<div class="code-bar">' +
                '<label for="cpu-lang" class="cpu-code-label">Language</label>' +
                '<select class="lang-select" id="cpu-lang">' +
                  '<option value="python">Python</option><option value="javascript">JavaScript</option>' +
                  '<option value="java">Java</option><option value="cpp">C++</option>' +
                '</select>' +
                '<button class="btn btn-sm" type="button" id="cpu-run">Run on all visible cases</button>' +
                '<button class="btn btn-ghost btn-sm" type="button" id="cpu-nextq">' +
                  (pIdx === round.problems.length - 1 ? 'Finish coding round' : 'Next problem') +
                '</button>' +
              '</div>' +
              '<label for="cpu-code" class="cpu-code-label" style="display:block;margin-top:16px">Your code</label>' +
              '<textarea class="code-editor" id="cpu-code" spellcheck="false" aria-label="Code editor">' + esc(p.starter.python) + '</textarea>' +
              '<div class="code-out" id="cpu-out">Run your code to check it against every visible case below.</div>' +
              '<h4 style="margin-top:20px;color:#fff;font-size:15px">Visible test cases</h4>' +
              '<p class="cpu-code-label" style="margin:8px 0 10px">A problem passes when all of these cases pass.</p>' +
              '<table class="pd-table"><thead><tr><th>Input</th><th>Expected output</th></tr></thead><tbody>' +
                p.cases.map(function (tc) { return '<tr><td><code>' + esc(tc.input) + '</code></td><td><code>' + esc(tc.output) + '</code></td></tr>'; }).join('') +
              '</tbody></table>' +
              '</div>';
            bodyEl.innerHTML = html;

            var ta = document.getElementById('cpu-code');
            solutions[p.id] = solutions[p.id] || {};
            if (!solutions[p.id].code) solutions[p.id].code = { python: p.starter.python, javascript: p.starter.javascript, java: p.starter.java, cpp: p.starter.cpp };
            var sel = document.getElementById('cpu-lang');
            var savedLang = solutions[p.id].lang || lang;
            sel.value = savedLang;
            ta.value = solutions[p.id].code[savedLang];
            sel.addEventListener('change', function () {
              solutions[p.id].code[savedLang] = ta.value;
              savedLang = sel.value;
              solutions[p.id].lang = savedLang;
              ta.value = solutions[p.id].code[savedLang];
              saveState({ pIdx: pIdx, solutions: solutions });
            });
            ta.addEventListener('input', function () {
              solutions[p.id].code[savedLang] = ta.value;
              saveState({ pIdx: pIdx, solutions: solutions });
            });

            document.getElementById('cpu-run').addEventListener('click', function () {
              runCode(p, sel.value, ta.value);
            });
            document.getElementById('cpu-nextq').addEventListener('click', function () {
              solutions[p.id].attempted = true;
              nextProblem();
            });
          }

          function nextProblem() {
            if (pIdx < round.problems.length - 1) { pIdx++; paint(); saveState({ pIdx: pIdx, solutions: solutions }); }
            else { finishCode(round, solutions); }
          }

          /* Exact match or whitespace-insensitive match, applied to every case
             the page shows. */
          function outputMatches(got, expected) {
            got = String(got).trim();
            expected = String(expected).trim();
            if (got === expected) return true;
            return got.replace(/\s+/g, '') === expected.replace(/\s+/g, '');
          }

          var RUN_ENDPOINTS = ['https://emkc.org/api/v2/piston/execute'];
          var pistonLangFor = { python: 'python', javascript: 'javascript', java: 'java', cpp: 'c++' };

          function runCode(p, lang, code) {
            var out = document.getElementById('cpu-out');
            var cases = p.cases || [];
            var checks = [];
            var at = 0;
            out.className = 'code-out';
            out.textContent = 'Running visible case 1 of ' + cases.length + '…';
            runCurrent();

            function runCurrent() {
              if (at >= cases.length) return complete();
              var tc = cases[at];
              var payload = {
                language: pistonLangFor[lang] || 'python',
                version: '*',
                files: [{ name: guessFile(lang), content: code }],
                stdin: tc.input,
                compile_timeout: 10000,
                run_timeout: 8000
              };
              tryEndpoint(0, tc, payload);
            }

            function tryEndpoint(endpoint, tc, payload) {
              if (endpoint >= RUN_ENDPOINTS.length) {
                out.textContent = 'Live execution is unavailable, so this problem switches to the offline self-check.';
                offlineCheck(p);
                return;
              }
              var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
              var to = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;
              fetch(RUN_ENDPOINTS[endpoint], {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: ctrl ? ctrl.signal : undefined
              }).then(function (r) {
                if (to) clearTimeout(to);
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
              }).then(function (data) {
                var run = data && data.run;
                var stdout = (run && run.stdout) ? String(run.stdout).trim() : '';
                var stderr = (run && run.stderr) ? String(run.stderr).trim() : '';
                checks.push({
                  input: tc.input,
                  expected: tc.output,
                  got: stdout,
                  ok: !stderr && outputMatches(stdout, tc.output),
                  note: stderr ? 'runtime error: ' + stderr : ''
                });
                at++;
                out.textContent = at < cases.length
                  ? 'Running visible case ' + (at + 1) + ' of ' + cases.length + '…'
                  : 'Checking results…';
                runCurrent();
              }).catch(function () {
                if (to) clearTimeout(to);
                tryEndpoint(endpoint + 1, tc, payload);
              });
            }

            function complete() {
              var passed = checks.filter(function (c) { return c.ok; }).length;
              var allPassed = passed === cases.length;
              out.className = 'code-out ' + (allPassed ? 'ok' : 'bad');
              out.textContent = 'Live result: ' + passed + ' of ' + cases.length + ' visible cases passed.' +
                (allPassed ? '' : '\\n\\nOnly a problem that passes every visible case counts as solved.') +
                '\\n\\n' + checks.map(function (c, i) {
                  return 'Case ' + (i + 1) + ', ' + (c.ok ? 'passed' : 'failed') +
                    '\\nInput: ' + c.input +
                    '\\nYour output: ' + (c.got || '(empty)') +
                    '\\nExpected: ' + c.expected +
                    (c.note ? '\\n' + c.note : '');
                }).join('\\n\\n');
              solutions[p.id].casesPassed = passed;
              solutions[p.id].caseTotal = cases.length;
              solutions[p.id].passed = allPassed;
              solutions[p.id].mode = 'live';
              saveState({ pIdx: pIdx, solutions: solutions });
            }
          }

          /* Offline self-check: the learner runs their code elsewhere and pastes
             one output per visible case. It is counted only after every case
             matches, and the result is labelled self-checked. */
          function offlineCheck(p) {
            var out = document.getElementById('cpu-out');
            var cases = p.cases || [];
            out.className = 'code-out';
            out.textContent = 'Live execution is unavailable. Run your code on each visible case and paste each output below. This is a self-check, not a live grading result.';
            var boxes = [];
            cases.forEach(function (tc, i) {
              var label = document.createElement('label');
              label.className = 'cpu-code-label';
              label.style.display = 'block';
              label.style.marginTop = '12px';
              label.textContent = 'Case ' + (i + 1) + ' input: ' + tc.input;
              var box = document.createElement('textarea');
              box.className = 'code-editor';
              box.style.minHeight = '70px';
              box.setAttribute('aria-label', 'Paste output for visible case ' + (i + 1));
              box.value = (solutions[p.id].pasted || [])[i] || '';
              boxes.push(box);
              out.appendChild(label);
              out.appendChild(box);
            });
            var check = document.createElement('button');
            check.type = 'button';
            check.className = 'btn btn-sm';
            check.style.marginTop = '12px';
            check.textContent = 'Check all pasted outputs';
            out.appendChild(check);
            check.addEventListener('click', function () {
              var pasted = boxes.map(function (box) { return box.value; });
              solutions[p.id].pasted = pasted;
              var checks = cases.map(function (tc, i) { return outputMatches(pasted[i], tc.output); });
              var passed = checks.filter(Boolean).length;
              var allPassed = passed === cases.length;
              out.className = 'code-out ' + (allPassed ? 'ok' : 'bad');
              out.textContent = 'Self-check: ' + passed + ' of ' + cases.length + ' visible cases matched.' +
                (allPassed ? ' All pasted outputs matched.' : ' Every visible case must match before the problem counts as solved.');
              solutions[p.id].casesPassed = passed;
              solutions[p.id].caseTotal = cases.length;
              solutions[p.id].passed = allPassed;
              solutions[p.id].mode = 'self';
              saveState({ pIdx: pIdx, solutions: solutions });
            });
          }

          function guessFile(lang) {
            return { python: 'main.py', javascript: 'main.js', java: 'Main.java', cpp: 'main.cpp' }[lang] || 'main.py';
          }

          autoSubmitFn = function () { finishCode(round, solutions); };
          paint();
        }

        function finishCode(round, solutions) {
          stopClock();
          var passed = 0;
          var selfChecked = 0;
          round.problems.forEach(function (p) {
            var solution = solutions[p.id];
            if (solution && solution.passed) passed++;
            if (solution && solution.mode === 'self') selfChecked++;
          });
          results.push({
            kind: 'code',
            name: round.name,
            correct: passed,
            total: round.problems.length,
            pct: Math.round((passed / round.problems.length) * 100),
            byTopic: {},
            selfChecked: selfChecked
          });
          bodyEl.innerHTML = '';
          roundComplete();
          prog.textContent = 'Round ' + (current + 1) + ' complete, ' + passed + '/' + round.problems.length + ' coding problems passed';
          clock.textContent = 'done';
          saveState({ pIdx: null, solutions: null });
          unlockNextChip();
        }

        /* ── progress chips ────────────────────────────────────────────── */
        function unlockNextChip() {
          var chips = document.querySelectorAll('.round-chip');
          if (chips[current]) { chips[current].classList.remove('locked'); chips[current].classList.add('done'); var st = chips[current].querySelector('.rn-state'); if (st) st.textContent = 'Done'; }
          if (chips[current + 1]) { chips[current + 1].classList.remove('locked'); var st2 = chips[current + 1].querySelector('.rn-state'); if (st2) st2.textContent = 'Ready'; }
        }

        /* ── final result + readiness report ───────────────────────────── */
        function showFinal(silent) {
          stopClock();
          nextBtn.hidden = true;
          clock.textContent = 'done';
          prog.textContent = 'Paper complete';

          var mcqCorrect = 0, mcqTotal = 0, codeCorrect = 0, codeTotal = 0;
          var byTopic = {};
          results.forEach(function (r) {
            if (r.kind === 'code') { codeCorrect += r.correct; codeTotal += r.total; }
            else {
              mcqCorrect += r.correct; mcqTotal += r.total;
              Object.keys(r.byTopic).forEach(function (k) {
                if (!byTopic[k]) byTopic[k] = { c: 0, t: 0 };
                byTopic[k].c += r.byTopic[k].c; byTopic[k].t += r.byTopic[k].t;
              });
            }
          });
          var totalCorrect = mcqCorrect + codeCorrect;
          var totalTasks = mcqTotal + codeTotal;
          var pct = totalTasks ? Math.round((totalCorrect / totalTasks) * 100) : 0;

          var band, bandCls, bandText;
          if (pct >= 75) { band = 'Strong'; bandCls = 'band-strong'; bandText = 'You scored well across this TCC edition. Keep the pace and work on accuracy in your weaker topics.'; }
          else if (pct >= 60) { band = 'Competitive'; bandCls = 'band-competitive'; bandText = 'Your score is steady. The topics below are where this edition cost you the most marks.'; }
          else if (pct >= 45) { band = 'Developing'; bandCls = 'band-borderline'; bandText = 'You have part of the ground covered. Start with the lowest-scoring topic below, then retake the edition.'; }
          else { band = 'Needs work'; bandCls = 'band-work'; bandText = 'Give the fundamentals more time, work through the topics below, then sit this edition again.'; }

          var roundRows = results.map(function (r) {
            var suffix = r.selfChecked ? ' · ' + r.selfChecked + ' self-checked' : '';
            return '<tr><td>' + esc(r.name) + '</td><td>' + r.correct + ' / ' + r.total + ' (' + r.pct + '%)' + suffix + '</td></tr>';
          }).join('');

          var weak = Object.keys(byTopic).map(function (k) {
            return { name: k, c: byTopic[k].c, t: byTopic[k].t, pct: Math.round((byTopic[k].c / byTopic[k].t) * 100) };
          }).sort(function (a, b) { return a.pct - b.pct; }).slice(0, 5);

          var improve = weak.map(function (w) {
            return '<div class="improve-item"><span class="ii-t">' + esc(w.name) + '</span>' +
              '<span class="ii-s">You scored ' + w.c + '/' + w.t + ' (' + w.pct + '%). ' + (w.pct < 50 ? 'This is your biggest gap in this edition, revise it first.' : 'A short revision here would lift your total.') + '</span>' +
              '<a href="' + esc(topicHref(w.name)) + '">Revise &rarr;</a></div>';
          }).join('');

          resultEl.hidden = false;
          resultEl.innerHTML =
            '<div class="result-score">' + totalCorrect + ' / ' + totalTasks + '</div>' +
            '<div class="result-band ' + bandCls + '">' + band + ' · ' + pct + '%</div>' +
            '<p class="cpu-band-text">' + bandText + '</p>' +
            '<table class="pd-table" style="margin-top:22px"><thead><tr><th>Round</th><th>Score</th></tr></thead><tbody>' +
              roundRows +
              '<tr><td><strong>Overall</strong></td><td><strong>' + totalCorrect + ' / ' + totalTasks + '</strong></td></tr>' +
            '</tbody></table>' +
            (improve ? '<h3 style="color:#fff;font-size:17px;margin-top:28px">Where to improve</h3><div class="improve-list">' + improve + '</div>' : '') +
            '<p class="cpu-disclaimer">This readiness band is a study aid based only on your score on original TCC questions. It says nothing about ' + esc(COMPANY) + ' hiring or any real selection decision. Coding problems marked self-checked were graded from outputs you pasted, not run here.</p>' +
            '<div class="mt-actions"><button class="btn btn-sm" type="button" id="cpu-again">Retake paper</button>' +
            '<a class="btn btn-ghost btn-sm" href="/prep+/companies/' + COMPANY_ID + '/">Back to ' + esc(COMPANY) + '</a></div>' +
            '<p class="cpu-save" id="cpu-save">Saving your score on this device...</p>';

          var again = document.getElementById('cpu-again');
          if (again) again.addEventListener('click', resetPaper);
          var alreadySaved = !!(RESTORE && RESTORE.submitted);
          saveState({ complete: true, idx: null, answers: null, pIdx: null, solutions: null });
          if (alreadySaved) {
            var savedEl = document.getElementById('cpu-save');
            if (savedEl) { savedEl.className = 'cpu-save ok'; savedEl.textContent = 'Score saved on this device.'; }
          } else {
            saveResult(pct, band, function () { saveState({ submitted: true }); });
          }
          if (!silent) resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        /* ── round sequencing ──────────────────────────────────────────── */
        /* One handler, one meaning per state:
             idle    -> start round 0
             running -> current round's own controls advance it (nothing here)
             between -> advance to the next round, or show the final result */
        var phase = 'idle';

        function startRound(i, resumeSeconds) {
          var resumed = typeof resumeSeconds === 'number';
          current = i;
          phase = 'running';
          var round = ROUNDS[i];
          resultEl.hidden = true;
          nextBtn.hidden = true;
          prog.textContent = 'Round ' + (i + 1) + ', ' + round.name;
          startClock(round.minutes, resumeSeconds);
          if (!resumed) RESTORE = null;
          if (round.kind === 'code') renderCode(round);
          else renderMcq(round);
          if (!resumed) saveState({ idx: 0, answers: null, pIdx: 0, solutions: null });
        }

        nextBtn.addEventListener('click', function () {
          if (phase === 'idle') { STARTED_AT = Date.now(); startRound(0); return; }
          if (phase !== 'between') return;            /* ignore mid-round clicks */
          if (current < ROUNDS.length - 1) startRound(current + 1);
          else showFinal();
        });

        /* A round has finished: park on a "between" state so the next click
           advances cleanly, and relabel the button. */
        function roundComplete() {
          phase = 'between';
          nextBtn.hidden = false;
          nextBtn.textContent = current === ROUNDS.length - 1
            ? 'See final result'
            : 'Continue to ' + ROUNDS[current + 1].name;
        }

        nextBtn.textContent = 'Start round 1';

        /* ── local-only result save ────────────────────────────────────── */
        /* Nothing leaves the browser: no lead id, no contact details and no
           score endpoint are involved in a practice edition. */
        function saveResult(overall, band, onSaved) {
          var el = $('cpu-save');
          if (el) {
            el.className = 'cpu-save ok';
            el.textContent = 'Score saved on this device. No account or contact details were sent.';
          }
          storeSet(ATTEMPT_KEY, (storeGet(ATTEMPT_KEY) || 0) + 1);
          if (onSaved) onSaved();
        }

        /* ── resume / restart ──────────────────────────────────────────── */
        function resetPaper() {
          /* A retake clears the answers but keeps the attempt count on this
             device. There is no account or profile to carry across. */
          var saved = storeGet(STORE_KEY) || {};
          storeSet(STORE_KEY, {
            v: 1,
            company: COMPANY_ID,
            year: YEAR,
            tab: TAB_ID,
            results: [],
            current: 0,
            phase: 'idle',
            attempt: (saved.attempt || 1) + 1,
            remaining: 0,
            startedAt: Date.now(),
            updated: Date.now()
          });
          location.reload();
        }

        function showResumeBanner(saved) {
          var el = $('cpu-resume');
          if (!el) return;
          var label = saved.complete
            ? 'you finished this edition'
            : (saved.phase === 'between'
              ? 'Round ' + (saved.current + 1) + ' is complete'
              : 'Round ' + (saved.current + 1) + (typeof saved.idx === 'number' ? ', question ' + (saved.idx + 1) : ''));
          el.innerHTML = '<span>Welcome back, ' + label + '.</span>' +
            '<button type="button" id="cpu-restart">' + (saved.complete ? 'Retake paper' : 'Start over') + '</button>';
          el.hidden = false;
          $('cpu-restart').addEventListener('click', function () {
            if (saved.complete || confirm('Start this paper from the beginning? Your saved answers for this paper will be cleared.')) resetPaper();
          });
        }

        function boot() {
          ATTEMPT = (storeGet(ATTEMPT_KEY) || 0) + 1;
          var saved = storeGet(STORE_KEY);
          if (!saved || saved.company !== COMPANY_ID || saved.year !== YEAR) {
            nextBtn.textContent = 'Start round 1';
            return;
          }
          if (saved.attempt) ATTEMPT = saved.attempt;
          results = saved.results || [];
          current = saved.current || 0;
          phase = saved.phase || 'idle';
          RESTORE = saved;
          LAST_WRITE = saved.updated || 0;
          if (saved.startedAt) STARTED_AT = saved.startedAt;
          /* A retake has no progress yet: wait on the start button instead of
             announcing "welcome back" to question 1. */
          var hasProgress = saved.complete || phase !== 'idle' || results.length > 0;
          if (hasProgress) showResumeBanner(saved);

          if (saved.complete) {
            showFinal(true);
            /* A finished paper should reopen on the result, not the hero. */
            try { resultEl.scrollIntoView({ block: 'start' }); } catch (e) {}
            return;
          }
          if (phase === 'idle') {
            nextBtn.hidden = false;
            nextBtn.textContent = 'Start round 1';
            prog.textContent = 'Round 1, ' + ROUNDS[0].name;
            clock.textContent = fmt(ROUNDS[0].minutes * 60);
          } else if (phase === 'between') {
            nextBtn.hidden = false;
            nextBtn.textContent = current === ROUNDS.length - 1
              ? 'See final result'
              : 'Continue to ' + ROUNDS[current + 1].name;
            prog.textContent = 'Round ' + (current + 1) + ' complete';
            clock.textContent = 'paused';
          } else {
            startRound(current, typeof saved.remaining === 'number' ? saved.remaining : ROUNDS[current].minutes * 60);
            /* Resume on the paper, not on the hero above it. */
            try { document.getElementById('cpu').scrollIntoView({ block: 'start' }); } catch (e) {}
          }
        }

        boot();

      })();

    </script>`;
}

/* ── write everything ───────────────────────────────────────────────────── */
function buildAll() {
  const errors = validateCompaniesV3();
  if (errors.length) {
    throw new Error(`companies-v3 validation failed (${errors.length}): ${errors[0]}`);
  }
  const out = [];
  out.push(write('/prep+/companies/', rosterIndex()));
  for (const c of COMPANIES_V3) {
    out.push(write(`/prep+/companies/${c.id}/`, companyPage(c)));
    for (const p of companyPapers(c.id)) {
      out.push(write(`/prep+/companies/${c.id}/${p.year}/`, paperPage(p)));
    }
  }
  return out;
}

module.exports = { buildAll, rosterIndex, companyPage, paperPage, ROUND_CSS };

if (require.main === module) {
  const out = buildAll();
  console.log('Generated', out.length, 'company pages (roster + patterns + papers):');
  for (const u of out.slice(0, 6)) console.log('  ', u);
  console.log('   … and', out.length - 6, 'more');
}
