#!/usr/bin/env python3
"""Build the TCC CERT+ role catalogue (262 role tracks) and role pages.

Source of truth: public/certs-data.js (262 roles x 4 tiers = 1,048 credentials).
Outputs:
  public/cert-plus/certifications/index.html      rebuilt catalogue
  public/cert-plus/certifications/<role>/         one page per role
  public/cert-plus/assets/tcc/catalog.css         catalogue + role page styles
  public/cert-plus/assets/tcc/catalog.js          search / industry filters
"""
from __future__ import annotations

import html
import json
import re
import subprocess
from collections import Counter
from pathlib import Path

ROOT = Path('/Users/mubeen/Desktop/tcc.oi/tcc-site')
PUBLIC = ROOT / 'public'
CERT_PLUS = PUBLIC / 'cert-plus'
SHELL = (ROOT / 'scripts' / 'cert-plus-shell-partial.html').read_text(encoding='utf-8')
FOOTER = (ROOT / 'scripts' / 'cert-plus-footer-partial.html').read_text(encoding='utf-8')
CATALOG = CERT_PLUS / 'certifications'
ASSETS = CERT_PLUS / 'assets' / 'tcc'
TIERS = ['Foundation', 'Practitioner', 'Strategist', 'Executive']
TIER_BLURB = {
    'Foundation': 'Build AI literacy and use the tools safely in everyday work. No coding assumed.',
    'Practitioner': 'Apply AI to the real workflows of the role and ship an artifact you can defend.',
    'Strategist': 'Design the operating model, controls and adoption plan for a team or function.',
    'Executive': 'Set AI direction, investment and risk appetite across the organisation.',
}
TIER_BULLETS = {
    'Foundation': ['Core concepts, prompting and responsible use', 'Practical tasks drawn from the role', 'A verified credential you can share'],
    'Practitioner': ['Role-specific AI workflow design', 'A portfolio artifact with a live URL or repo', 'Assessment against a published rubric'],
    'Strategist': ['AI policy, governance and risk controls', 'Adoption plan with measurable outcomes', 'Team-level operating model you can present'],
    'Executive': ['AI investment and portfolio decisions', 'Board-level risk, compliance and assurance', 'An executive brief tied to the role'],
}


def load_roles() -> list[dict]:
    src = PUBLIC / 'certs-data.js'
    script = r"""
const fs = require('fs');
const vm = require('vm');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[1], 'utf8'), ctx);
const tiers = ['Foundation', 'Practitioner', 'Strategist', 'Executive'];
const map = new Map();
for (const c of ctx.CERT.roster) {
  const key = c.role + '|' + c.industryId;
  if (!map.has(key)) map.set(key, {
    role: c.role, industry: c.industry, industryId: c.industryId,
    base: c.base, levels: [], keywords: c.keywords || []
  });
  map.get(key).levels.push(c);
}
const out = [...map.values()];
for (const r of out) r.levels.sort((a, b) => tiers.indexOf(a.tier) - tiers.indexOf(b.tier));
process.stdout.write(JSON.stringify(out));
"""
    raw = subprocess.check_output(['node', '-e', script, str(src)], text=True)
    return json.loads(raw)


def slugify(value: str) -> str:
    value = re.sub(r'[^a-z0-9]+', '-', value.lower()).strip('-')
    return value


def build_slugs(roles: list[dict]) -> dict[str, str]:
    base = {r['role'] + '|' + r['industryId']: slugify(r['role']) for r in roles}
    counts: dict[str, int] = {}
    for s in base.values():
        counts[s] = counts.get(s, 0) + 1
    out = {}
    for key, s in base.items():
        out[key] = s if counts[s] == 1 else f"{s}-{key.split('|')[1]}"
    return out


def card_html(role: dict, slug: str) -> str:
    industry = html.escape(role['industry'])
    title = html.escape(role['role'])
    cert = html.escape(role['base'])
    levels = ''.join(
        f'<a class="tcc-level-pill" href="/cert-plus/certifications/{slug}/#{lvl["tier"].lower()}">{lvl["tier"]}</a>'
        for lvl in role['levels']
    )
    search = html.escape(
        ' '.join([role['role'], role['base'], role['industry'], ' '.join(role.get('keywords') or [])]).lower(),
        quote=True,
    )
    return f'''
        <article class="tcc-cred-card" data-industry="{role['industryId']}" data-search="{search}">
          <div class="tcc-cred-top">
            <span class="tcc-cred-industry">{industry}</span>
            <span class="tcc-cred-levelcount">4 levels</span>
          </div>
          <h3 class="tcc-cred-title"><a href="/cert-plus/certifications/{slug}/">{title}</a></h3>
          <p class="tcc-cred-cert">{cert}</p>
          <div class="tcc-cred-levels">{levels}</div>
          <a class="tcc-cred-link" href="/cert-plus/certifications/{slug}/">View role path <span aria-hidden="true">&rarr;</span></a>
        </article>'''


def group_html(industry: str, industry_id: str, roles: list[dict], slugs: dict[str, str]) -> str:
    cards = ''.join(card_html(r, slugs[r['role'] + '|' + r['industryId']]) for r in roles)
    return f'''
      <section class="tcc-cred-group" data-industry="{industry_id}">
        <div class="tcc-group-head">
          <h2>{html.escape(industry)}</h2>
          <span>{len(roles)} role{'s' if len(roles) != 1 else ''}</span>
        </div>
        <div class="tcc-cred-grid">{cards}
        </div>
      </section>'''


def catalog_page(roles: list[dict], slugs: dict[str, str]) -> str:
    by_industry: list[tuple[str, str, list[dict]]] = []
    seen = {}
    for role in roles:
        key = role['industryId']
        if key not in seen:
            seen[key] = len(by_industry)
            by_industry.append((role['industry'], key, []))
        by_industry[seen[key]][2].append(role)

    chips = [f'<button class="tcc-filter-chip is-active" type="button" data-industry="all" aria-pressed="true">All <span>{len(roles)}</span></button>']
    for industry, industry_id, group in by_industry:
        chips.append(
            f'<button class="tcc-filter-chip" type="button" data-industry="{industry_id}" aria-pressed="false">'
            f'{html.escape(industry)} <span>{len(group)}</span></button>'
        )
    groups = ''.join(group_html(industry, industry_id, group, slugs) for industry, industry_id, group in by_industry)

    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="color-scheme" content="dark" />
  <title>All 262 CERT+ role-based credentials | The Coding Company</title>
  <meta name="description" content="Browse all 262 TCC CERT+ role tracks across 32 industries. Each role is published in four levels: Foundation, Practitioner, Strategist and Executive." />
  <link rel="canonical" href="https://thecodingcompany.io/cert-plus/certifications/" />
  <meta property="og:title" content="All 262 CERT+ role-based credentials" />
  <meta property="og:description" content="Find your role, choose a level and see the credential path. 262 roles, 32 industries, four levels." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://thecodingcompany.io/cert-plus/certifications/" />
  <meta property="og:site_name" content="The Coding Company" />
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/tcc-favicon-32.png" />
  <link rel="icon" type="image/png" sizes="96x96" href="/assets/img/tcc-favicon-96.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/img/tcc-apple-touch.png" />
  <link rel="stylesheet" href="/cert-plus/assets/tcc/shell.css" />
  <link rel="stylesheet" href="/cert-plus/assets/tcc/catalog.css" />
  <script type="application/ld+json">
  {{"@context":"https://schema.org","@type":"CollectionPage","name":"TCC CERT+ catalogue","url":"https://thecodingcompany.io/cert-plus/certifications/","description":"262 role-based AI credentials across 32 industries, each in four levels.","isPartOf":{{"@type":"WebSite","name":"The Coding Company","url":"https://thecodingcompany.io/"}}}}
  </script>
</head>
<body class="certplus-shell catalog-page" data-theme="dark" id="main">
{SHELL}

  <main class="tcc-catalog" id="main-content" tabindex="-1">
    <section class="tcc-catalog-hero">
      <p class="tcc-eyebrow">TCC CERT+ &middot; Catalogue</p>
      <h1>262 roles.<br /><span>Four levels. One standard.</span></h1>
      <p class="tcc-catalog-lede">Every role below is a real job title in a real industry. Pick your role, start at the level that matches your experience, and finish with a credential you can verify.</p>
      <div class="tcc-catalog-stats">
        <div><strong>262</strong><span>role tracks</span></div>
        <div><strong>32</strong><span>industries</span></div>
        <div><strong>4</strong><span>levels per role</span></div>
        <div><strong>100%</strong><span>verifiable credentials</span></div>
      </div>
    </section>

    <section class="tcc-catalog-body" aria-label="Credential catalogue">
      <div class="tcc-catalog-toolbar">
        <label class="tcc-catalog-search">
          <span class="tcc-catalog-search-icon" aria-hidden="true">&#8981;</span>
          <span class="sr-only">Search roles, industries or credentials</span>
          <input id="tccCatalogSearch" type="search" placeholder="Search your role, industry or credential&hellip;" autocomplete="off" />
        </label>
        <p class="tcc-catalog-count" id="tccCatalogCount" aria-live="polite">262 roles</p>
      </div>

      <div class="tcc-filter-scroll" aria-label="Filter by industry">
        <div class="tcc-filter-row" id="tccIndustryFilters">{''.join(chips)}</div>
      </div>

      <div id="tccCatalogGroups">{groups}
      </div>
      <p class="tcc-catalog-empty" id="tccCatalogEmpty" hidden>No roles match that search. Try a job title, an industry or a credential name.</p>
    </section>

    <section class="tcc-catalog-cta">
      <div>
        <p class="tcc-eyebrow">Not sure where to start?</p>
        <h2>Find the level that fits your work.</h2>
        <p>Foundation assumes no coding background. Practitioner is for people already using AI at work. Strategist and Executive are for people who lead adoption.</p>
      </div>
      <div class="tcc-catalog-cta-actions">
        <a class="tcc-btn tcc-btn-primary" href="/contact/">Talk to admissions</a>
        <a class="tcc-btn tcc-btn-ghost" href="/cert-plus/">Back to CERT+</a>
      </div>
    </section>
  </main>

{FOOTER}
  <script src="/cert-plus/assets/tcc/shell.js"></script>
  <script src="/cert-plus/assets/tcc/catalog.js"></script>
</body>
</html>
'''


def level_card(role: dict, level: dict) -> str:
    tier = level['tier']
    bullets = ''.join(f'<li>{html.escape(x)}</li>' for x in TIER_BULLETS[tier])
    return f'''
        <article class="tcc-level-card" id="{tier.lower()}">
          <div class="tcc-level-card-top">
            <span class="tcc-level-card-num">{TIERS.index(tier) + 1:02d}</span>
            <span class="tcc-level-card-name">{tier}</span>
          </div>
          <h2>{html.escape(level['cert'])}</h2>
          <p>{html.escape(TIER_BLURB[tier])}</p>
          <ul>{bullets}</ul>
          <a href="/contact/?credential={html.escape(level['id'], quote=True)}">Enquire about this level <span aria-hidden="true">&rarr;</span></a>
        </article>'''


def role_page(role: dict, slug: str, siblings: list[tuple[dict, str]], seo_name: str) -> str:
    title = html.escape(role['role'])
    seo_title = html.escape(seo_name)
    industry = html.escape(role['industry'])
    base = html.escape(role['base'])
    levels = ''.join(level_card(role, lvl) for lvl in role['levels'])
    related = ''.join(
        f'<a class="tcc-related-card" href="/cert-plus/certifications/{sib_slug}/"><span>{html.escape(sib["industry"])}</span><strong>{html.escape(sib["role"])}</strong><em>View role path &rarr;</em></a>'
        for sib, sib_slug in siblings
        if sib['role'] != role['role']
    )
    if not related:
        related = '<p class="tcc-related-empty">Explore the full catalogue for related roles.</p>'

    schema_levels = ','.join(
        f'{{"@type":"EducationalOccupationalCredential","name":{json.dumps(lvl["cert"])},"credentialCategory":"Professional certification","educationalLevel":{json.dumps(lvl["tier"])}}}'
        for lvl in role['levels']
    )
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="color-scheme" content="dark" />
  <title>{seo_title} AI certification | TCC CERT+</title>
  <meta name="description" content="TCC CERT+ credentials for {title} in {industry}. Compare Foundation, Practitioner, Strategist and Executive levels." />
  <link rel="canonical" href="https://thecodingcompany.io/cert-plus/certifications/{slug}/" />
  <meta property="og:title" content="{seo_title} AI certification | TCC CERT+" />
  <meta property="og:description" content="Four CERT+ levels for {title} in {industry}: Foundation, Practitioner, Strategist and Executive." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://thecodingcompany.io/cert-plus/certifications/{slug}/" />
  <meta property="og:site_name" content="The Coding Company" />
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/tcc-favicon-32.png" />
  <link rel="icon" type="image/png" sizes="96x96" href="/assets/img/tcc-favicon-96.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/img/tcc-apple-touch.png" />
  <link rel="stylesheet" href="/cert-plus/assets/tcc/shell.css" />
  <link rel="stylesheet" href="/cert-plus/assets/tcc/catalog.css" />
  <script type="application/ld+json">
  {{"@context":"https://schema.org","@type":"ItemList","name":{json.dumps(seo_name + " CERT+ credentials")},"itemListElement":[{schema_levels}]}}
  </script>
</head>
<body class="certplus-shell role-page" data-theme="dark" id="main">
{SHELL}

  <main class="tcc-role" id="main-content" tabindex="-1">
    <nav class="tcc-role-crumbs" aria-label="Breadcrumb">
      <a href="/">Home</a><span aria-hidden="true">/</span>
      <a href="/cert-plus/">CERT+</a><span aria-hidden="true">/</span>
      <a href="/cert-plus/certifications/">Catalogue</a><span aria-hidden="true">/</span>
      <span aria-current="page">{title}</span>
    </nav>

    <header class="tcc-role-hero">
      <div class="tcc-role-hero-main">
        <p class="tcc-eyebrow">{industry} &middot; TCC CERT+</p>
        <h1>{title}</h1>
        <p class="tcc-role-cert">{base}</p>
        <p class="tcc-role-lede">A four-level credential path for {title} work in {industry}. Start with the level that matches your experience and build proof you can defend in an interview.</p>
        <div class="tcc-role-actions">
          <a class="tcc-btn tcc-btn-primary" href="#foundation">Start at Foundation</a>
          <a class="tcc-btn tcc-btn-ghost" href="/cert-plus/certifications/">All 262 roles</a>
        </div>
      </div>
      <aside class="tcc-role-summary" aria-label="Credential summary">
        <div><strong>4</strong><span>levels</span></div>
        <div><strong>32</strong><span>industries</span></div>
        <div><strong>1</strong><span>verification standard</span></div>
      </aside>
    </header>

    <section class="tcc-role-levels" aria-labelledby="levels-title">
      <div class="tcc-role-section-head">
        <h2 id="levels-title">Choose your level</h2>
        <p>Each level stands on its own. You can enter at Foundation, Practitioner, Strategist or Executive.</p>
      </div>
      <div class="tcc-level-grid">{levels}
      </div>
    </section>

    <section class="tcc-role-outcomes" aria-labelledby="outcomes-title">
      <div>
        <p class="tcc-eyebrow">What this path proves</p>
        <h2 id="outcomes-title">Evidence, not attendance.</h2>
      </div>
      <ul>
        <li><strong>Role-specific judgement.</strong> You apply AI to {title} work, not generic demos.</li>
        <li><strong>A defensible artifact.</strong> The Practitioner and Strategist levels ask for work you can show and explain.</li>
        <li><strong>Risk and responsibility.</strong> Every level covers the limits, controls and disclosure rules that apply to the role.</li>
        <li><strong>A public standard.</strong> Credentials are issued against a published rubric and can be checked through TCC.</li>
      </ul>
    </section>

    <section class="tcc-role-related" aria-labelledby="related-title">
      <div class="tcc-role-section-head">
        <h2 id="related-title">Other roles in {industry}</h2>
        <p>Same industry, different scope. Compare the path before you choose.</p>
      </div>
      <div class="tcc-related-grid">{related}
      </div>
    </section>
  </main>

{FOOTER}
  <script src="/cert-plus/assets/tcc/shell.js"></script>
</body>
</html>
'''


CATALOG_CSS = r'''/* TCC CERT+ catalogue + role pages. Loaded after shell.css. */
.tcc-catalog, .tcc-role { max-width: 1280px; margin: 0 auto; padding: 0 clamp(20px, 4vw, 56px) 72px; }
.tcc-eyebrow { margin: 0 0 14px; color: var(--cp-accent); font-size: 11px; font-weight: 700; letter-spacing: .18em; text-transform: uppercase; }
.tcc-catalog-hero { padding: clamp(56px, 8vw, 104px) 0 32px; max-width: 980px; }
.tcc-catalog-hero h1 { margin: 0 0 22px; font-size: clamp(42px, 6.4vw, 82px); line-height: .98; letter-spacing: -.05em; font-weight: 800; color: #fff; }
.tcc-catalog-hero h1 span { color: var(--cp-accent); }
.tcc-catalog-lede { max-width: 760px; margin: 0; color: rgba(255,255,255,.68); font-size: clamp(15px, 1.5vw, 18px); line-height: 1.65; }
.tcc-catalog-stats { display: flex; flex-wrap: wrap; gap: 28px 54px; margin-top: 38px; padding-top: 26px; border-top: 1px solid rgba(255,255,255,.1); }
.tcc-catalog-stats div { display: flex; flex-direction: column; gap: 4px; }
.tcc-catalog-stats strong { color: #fff; font-size: clamp(24px, 2.8vw, 34px); line-height: 1; letter-spacing: -.03em; }
.tcc-catalog-stats span { color: rgba(255,255,255,.5); font-size: 11px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; }

.tcc-catalog-body { padding-top: 22px; }
.tcc-catalog-toolbar { display: flex; align-items: center; gap: 18px; justify-content: space-between; }
.tcc-catalog-search { position: relative; display: flex; align-items: center; flex: 1; max-width: 560px; }
.tcc-catalog-search-icon { position: absolute; left: 18px; color: rgba(255,255,255,.45); font-size: 20px; pointer-events: none; }
.tcc-catalog-search input { width: 100%; height: 52px; padding: 0 18px 0 50px; border: 1px solid rgba(255,255,255,.14); border-radius: 999px; background: #0b0b0b; color: #fff; font: inherit; font-size: 14px; outline: none; transition: border-color .2s, box-shadow .2s; }
.tcc-catalog-search input::placeholder { color: rgba(255,255,255,.38); }
.tcc-catalog-search input:focus { border-color: rgba(127,180,255,.6); box-shadow: 0 0 0 4px rgba(0,87,222,.16); }
.tcc-catalog-count { margin: 0; color: rgba(255,255,255,.48); font-size: 12px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; white-space: nowrap; }

.tcc-filter-scroll { margin: 20px -4px 8px; padding: 4px; overflow-x: auto; scrollbar-width: none; }
.tcc-filter-scroll::-webkit-scrollbar { display: none; }
.tcc-filter-row { display: flex; gap: 8px; width: max-content; min-width: 100%; }
.tcc-filter-chip { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 8px; min-height: 38px; padding: 0 14px; border: 1px solid rgba(255,255,255,.12); border-radius: 999px; background: transparent; color: rgba(255,255,255,.62); font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all .2s; }
.tcc-filter-chip span { color: rgba(255,255,255,.36); font-size: 11px; }
.tcc-filter-chip:hover { color: #fff; border-color: rgba(255,255,255,.28); }
.tcc-filter-chip.is-active { background: var(--cp-accent-deep); border-color: var(--cp-accent-deep); color: #fff; }
.tcc-filter-chip.is-active span { color: rgba(255,255,255,.72); }

.tcc-cred-group { padding-top: 34px; }
.tcc-group-head { display: flex; align-items: baseline; justify-content: space-between; gap: 18px; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,.09); margin-bottom: 18px; }
.tcc-group-head h2 { margin: 0; color: #fff; font-size: clamp(20px, 2.2vw, 28px); letter-spacing: -.03em; }
.tcc-group-head span { color: rgba(255,255,255,.42); font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; white-space: nowrap; }
.tcc-cred-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 14px; }
.tcc-cred-card { display: flex; flex-direction: column; min-height: 236px; padding: 20px; border: 1px solid rgba(255,255,255,.1); border-radius: 16px; background: linear-gradient(160deg, rgba(255,255,255,.045), rgba(255,255,255,.012)); transition: border-color .22s, transform .22s, background .22s; }
.tcc-cred-card:hover { border-color: rgba(127,180,255,.45); background: linear-gradient(160deg, rgba(0,87,222,.12), rgba(255,255,255,.014)); transform: translateY(-2px); }
.tcc-cred-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
.tcc-cred-industry { color: var(--cp-accent); font-size: 10px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
.tcc-cred-levelcount { color: rgba(255,255,255,.34); font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; white-space: nowrap; }
.tcc-cred-title { margin: 0 0 6px; font-size: 20px; line-height: 1.15; letter-spacing: -.025em; color: #fff; }
.tcc-cred-title a { color: inherit; text-decoration: none; }
.tcc-cred-title a:hover { color: var(--cp-accent); }
.tcc-cred-cert { margin: 0 0 16px; color: rgba(255,255,255,.46); font-size: 12.5px; line-height: 1.45; }
.tcc-cred-levels { display: flex; flex-wrap: wrap; gap: 5px; margin-top: auto; }
.tcc-level-pill { display: inline-flex; align-items: center; min-height: 27px; padding: 0 9px; border: 1px solid rgba(255,255,255,.13); border-radius: 999px; color: rgba(255,255,255,.62); font-size: 10.5px; font-weight: 500; text-decoration: none; transition: all .18s; }
.tcc-level-pill:hover { border-color: var(--cp-accent); color: var(--cp-accent); }
.tcc-cred-link { display: inline-flex; align-items: center; gap: 6px; margin-top: 16px; color: var(--cp-accent); font-size: 12px; font-weight: 600; text-decoration: none; }
.tcc-cred-link span { transition: transform .18s; }
.tcc-cred-link:hover span { transform: translateX(3px); }
.tcc-catalog-empty { padding: 60px 0; text-align: center; color: rgba(255,255,255,.55); font-size: 15px; }

.tcc-catalog-cta { display: flex; align-items: center; justify-content: space-between; gap: 32px; margin-top: 64px; padding: clamp(28px, 4vw, 44px); border: 1px solid rgba(127,180,255,.28); border-radius: 20px; background: radial-gradient(80% 140% at 100% 0%, rgba(0,87,222,.24), transparent 60%), #090909; }
.tcc-catalog-cta h2 { margin: 0 0 10px; color: #fff; font-size: clamp(24px, 3vw, 38px); letter-spacing: -.035em; }
.tcc-catalog-cta p:last-child { max-width: 660px; margin: 0; color: rgba(255,255,255,.6); font-size: 14.5px; line-height: 1.65; }
.tcc-catalog-cta-actions { display: flex; flex-wrap: wrap; gap: 10px; flex-shrink: 0; }
.tcc-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 22px; border-radius: 999px; font-size: 13px; font-weight: 600; text-decoration: none; transition: all .2s; }
.tcc-btn-primary { background: var(--cp-accent-deep); color: #fff; }
.tcc-btn-primary:hover { background: var(--cp-accent-bright); color: #fff; }
.tcc-btn-ghost { border: 1px solid rgba(255,255,255,.2); color: #fff; }
.tcc-btn-ghost:hover { border-color: var(--cp-accent); color: var(--cp-accent); }

/* role pages */
.tcc-role { padding-top: 30px; }
.tcc-role-crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: rgba(255,255,255,.38); font-size: 12px; }
.tcc-role-crumbs a { color: rgba(255,255,255,.58); text-decoration: none; }
.tcc-role-crumbs a:hover { color: var(--cp-accent); }
.tcc-role-hero { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(250px, .55fr); gap: 36px; align-items: end; padding: clamp(40px, 6vw, 76px) 0 44px; border-bottom: 1px solid rgba(255,255,255,.1); }
.tcc-role-hero h1 { margin: 0 0 12px; font-size: clamp(42px, 6vw, 76px); line-height: .98; letter-spacing: -.055em; }
.tcc-role-cert { margin: 0 0 18px; color: var(--cp-accent); font-size: 15px; font-weight: 600; letter-spacing: .01em; }
.tcc-role-lede { max-width: 700px; margin: 0 0 24px; color: rgba(255,255,255,.64); font-size: 16px; line-height: 1.68; }
.tcc-role-actions { display: flex; flex-wrap: wrap; gap: 10px; }
.tcc-role-summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; overflow: hidden; border: 1px solid rgba(255,255,255,.1); border-radius: 16px; background: rgba(255,255,255,.1); }
.tcc-role-summary div { padding: 18px 12px; background: #080808; text-align: center; }
.tcc-role-summary strong { display: block; color: #fff; font-size: 28px; line-height: 1; letter-spacing: -.03em; }
.tcc-role-summary span { display: block; margin-top: 7px; color: rgba(255,255,255,.42); font-size: 9.5px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; line-height: 1.3; }

.tcc-role-levels, .tcc-role-outcomes, .tcc-role-related { padding-top: 54px; }
.tcc-role-section-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; margin-bottom: 22px; }
.tcc-role-section-head h2 { margin: 0; color: #fff; font-size: clamp(26px, 3vw, 40px); letter-spacing: -.04em; }
.tcc-role-section-head p { max-width: 560px; margin: 0; color: rgba(255,255,255,.5); font-size: 13.5px; line-height: 1.55; }
.tcc-level-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.tcc-level-card { padding: 24px; border: 1px solid rgba(255,255,255,.1); border-radius: 16px; background: linear-gradient(160deg, rgba(255,255,255,.04), rgba(255,255,255,.01)); }
.tcc-level-card:target { border-color: var(--cp-accent); box-shadow: 0 0 0 4px rgba(0,87,222,.18); }
.tcc-level-card-top { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.tcc-level-card-num { color: var(--cp-accent); font-size: 12px; font-weight: 700; letter-spacing: .14em; }
.tcc-level-card-name { color: rgba(255,255,255,.5); font-size: 10.5px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
.tcc-level-card h2 { margin: 0 0 10px; color: #fff; font-size: 21px; line-height: 1.2; letter-spacing: -.025em; }
.tcc-level-card p { margin: 0 0 14px; color: rgba(255,255,255,.58); font-size: 13.5px; line-height: 1.6; }
.tcc-level-card ul { margin: 0 0 18px; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 7px; }
.tcc-level-card li { position: relative; padding-left: 16px; color: rgba(255,255,255,.62); font-size: 12.5px; line-height: 1.45; }
.tcc-level-card li::before { content: ""; position: absolute; left: 0; top: .5em; width: 5px; height: 5px; border-radius: 50%; background: var(--cp-accent); }
.tcc-level-card a { color: var(--cp-accent); font-size: 12px; font-weight: 600; text-decoration: none; }
.tcc-level-card a:hover { color: var(--cp-accent-strong); }

.tcc-role-outcomes { display: grid; grid-template-columns: minmax(220px, .5fr) minmax(0, 1fr); gap: 36px; border-top: 1px solid rgba(255,255,255,.09); margin-top: 54px; }
.tcc-role-outcomes h2 { margin: 0; font-size: clamp(26px, 3vw, 40px); letter-spacing: -.04em; }
.tcc-role-outcomes ul { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 18px 24px; }
.tcc-role-outcomes li { color: rgba(255,255,255,.58); font-size: 13.5px; line-height: 1.6; }
.tcc-role-outcomes strong { display: block; margin-bottom: 3px; color: #fff; font-size: 14px; }

.tcc-related-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
.tcc-related-card { display: flex; flex-direction: column; gap: 6px; padding: 18px; border: 1px solid rgba(255,255,255,.1); border-radius: 14px; background: rgba(255,255,255,.025); text-decoration: none; transition: border-color .2s, transform .2s; }
.tcc-related-card:hover { border-color: rgba(127,180,255,.45); transform: translateY(-2px); }
.tcc-related-card span { color: var(--cp-accent); font-size: 9.5px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
.tcc-related-card strong { color: #fff; font-size: 16px; line-height: 1.3; letter-spacing: -.02em; }
.tcc-related-card em { margin-top: 4px; color: rgba(255,255,255,.42); font-size: 11px; font-style: normal; }

@media (max-width: 900px) {
  .tcc-role-hero { grid-template-columns: 1fr; align-items: start; }
  .tcc-role-summary { max-width: 420px; }
  .tcc-role-outcomes { grid-template-columns: 1fr; gap: 24px; }
}
@media (max-width: 767px) {
  .tcc-catalog, .tcc-role { padding-left: 16px; padding-right: 16px; padding-bottom: 88px; }
  .tcc-catalog-hero { padding-top: 44px; }
  .tcc-catalog-toolbar { align-items: stretch; flex-direction: column; gap: 10px; }
  .tcc-catalog-search { max-width: none; }
  .tcc-catalog-count { text-align: right; }
  .tcc-catalog-cta { align-items: flex-start; flex-direction: column; }
  .tcc-cred-grid { grid-template-columns: 1fr; }
  .tcc-cred-card { min-height: 0; }
  .tcc-level-grid { grid-template-columns: 1fr; }
  .tcc-role-outcomes ul { grid-template-columns: 1fr; }
  .tcc-role-section-head { align-items: flex-start; flex-direction: column; gap: 8px; }
}
@media (max-width: 520px) {
  .tcc-catalog-hero h1 { font-size: 38px; }
  .tcc-catalog-stats { gap: 20px 28px; }
  .tcc-role-hero h1 { font-size: 38px; }
  .tcc-role-summary { grid-template-columns: 1fr; }
  .tcc-role-summary div { display: flex; align-items: baseline; justify-content: space-between; padding: 12px 16px; text-align: left; }
  .tcc-role-summary strong { font-size: 20px; }
  .tcc-role-summary span { margin-top: 0; }
}
'''

CATALOG_JS = r'''/* TCC CERT+ catalogue: search + industry filter. */
(function () {
  var search = document.getElementById('tccCatalogSearch');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.tcc-filter-chip'));
  var groups = Array.prototype.slice.call(document.querySelectorAll('.tcc-cred-group'));
  var count = document.getElementById('tccCatalogCount');
  var empty = document.getElementById('tccCatalogEmpty');
  if (!search || !groups.length) return;

  var active = 'all';

  function apply() {
    var q = search.value.trim().toLowerCase();
    var visible = 0;

    groups.forEach(function (group) {
      var groupMatches = active === 'all' || group.getAttribute('data-industry') === active;
      var cards = Array.prototype.slice.call(group.querySelectorAll('.tcc-cred-card'));
      var shown = 0;
      cards.forEach(function (card) {
        var text = card.getAttribute('data-search') || '';
        var match = groupMatches && (!q || text.indexOf(q) !== -1);
        card.hidden = !match;
        if (match) shown += 1;
      });
      group.hidden = shown === 0;
      visible += shown;
    });

    if (count) count.textContent = visible + (visible === 1 ? ' role' : ' roles');
    if (empty) empty.hidden = visible !== 0;
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      active = chip.getAttribute('data-industry') || 'all';
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      apply();
    });
  });

  search.addEventListener('input', apply);
  apply();
})();
'''


def main():
    roles = load_roles()
    slugs = build_slugs(roles)
    roles.sort(key=lambda r: (r['industryId'], r['role'].lower()))

    CATALOG.mkdir(parents=True, exist_ok=True)
    ASSETS.mkdir(parents=True, exist_ok=True)

    (CATALOG / 'index.html').write_text(catalog_page(roles, slugs), encoding='utf-8')
    (ASSETS / 'catalog.css').write_text(CATALOG_CSS, encoding='utf-8')
    (ASSETS / 'catalog.js').write_text(CATALOG_JS, encoding='utf-8')

    by_industry: dict[str, list[dict]] = {}
    for role in roles:
        by_industry.setdefault(role['industryId'], []).append(role)

    role_counts = Counter(r['role'] for r in roles)

    written = 0
    for role in roles:
        key = role['role'] + '|' + role['industryId']
        slug = slugs[key]
        siblings = [(s, slugs[s['role'] + '|' + s['industryId']]) for s in by_industry[role['industryId']]]
        folder = CATALOG / slug
        folder.mkdir(parents=True, exist_ok=True)
        seo_name = role['role']
        if role_counts[role['role']] > 1:
            seo_name = f"{role['role']} ({role['industry']})"
        (folder / 'index.html').write_text(role_page(role, slug, siblings, seo_name), encoding='utf-8')
        written += 1

    print(json.dumps({'roles': len(roles), 'detail_pages': written, 'catalog': str(CATALOG / 'index.html')}, indent=2))


if __name__ == '__main__':
    main()
