#!/usr/bin/env python3
"""Build the TCC CERT+ role catalogue (262 role tracks) and role pages.

Source of truth: public/certs-data.js (262 roles x 4 tiers = 70+ certifications).
Outputs:
  public/cert-plus/certifications/index.html      rebuilt catalogue
  public/cert-plus/certifications/<role>/         one page per role
  public/cert-plus/assets/tcc/catalog.css         catalogue + role page styles
  public/cert-plus/assets/tcc/catalog.js          search / filters / pagination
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
CATALOG_CSS = (ROOT / 'scripts' / 'cert-plus-catalog.css').read_text(encoding='utf-8')
CATALOG_JS = (ROOT / 'scripts' / 'cert-plus-catalog.js').read_text(encoding='utf-8')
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
TIER_SHORT = {
    'Foundation': 'AI literacy and safe, everyday use. No coding assumed.',
    'Practitioner': 'Apply AI to the workflows of the role and ship a real artifact.',
    'Strategist': 'Design the operating model, controls and adoption plan.',
    'Executive': 'Set direction, investment and risk appetite.',
}

# One inline line icon per industry, drawn on a 24x24 grid.
ICON_PATHS = {
    'all': '<path d="M3 3h7v7H3z"/><path d="M14 3h7v7h-7z"/><path d="M14 14h7v7h-7z"/><path d="M3 14h7v7H3z"/>',
    'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    'foundation': '<path d="m12 2 10 5-10 5L2 7l10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    'software': '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    'data': '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M20 15h2M9 2v2M9 20v2M2 9h2M20 9h2"/>',
    'security': '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    'healthcare': '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/><path d="M3.2 12H9l.5-1 2 4.5 2-7 1.5 3.5h5.3"/>',
    'pharma': '<path d="M10 2v7.5a2 2 0 0 1-.2.9L4.7 20.6a1 1 0 0 0 .9 1.4h12.8a1 1 0 0 0 .9-1.4l-5.1-10.2a2 2 0 0 1-.2-.9V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
    'finance': '<path d="M3 21h18"/><path d="M3 10h18"/><path d="m5 6 7-3 7 3"/><path d="M4 10v11M20 10v11"/><path d="M8 14v3M12 14v3M16 14v3"/>',
    'insurance': '<path d="M22 12a10 10 0 0 0-20 0Z"/><path d="M12 12v8a2 2 0 0 0 4 0"/><path d="M12 2v1"/>',
    'legal': '<path d="M12 3v18M8 21h8M3 7h18"/><path d="m6 7-3 6a3 3 0 0 0 6 0L6 7Z"/><path d="m18 7-3 6a3 3 0 0 0 6 0l-3-6Z"/>',
    'government': '<path d="M3 22h18"/><path d="M6 18v-7M10 18v-7M14 18v-7M18 18v-7"/><path d="m12 2 9 5v2H3V7l9-5Z"/>',
    'defence': '<path d="M20 13c0 5-3.5 7.5-7.7 8.9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1 1 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1Z"/>',
    'education': '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 1 2 3 6 3s6-2 6-3v-5"/>',
    'marketing': '<path d="m3 11 18-5v12L3 14v-3Z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    'sales': '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    'hr': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
    'design': '<path d="m12 19 7-7 3 3-7 7-3-3Z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5Z"/><path d="m2 2 7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
    'media': '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2"/><path d="M12 19v3"/>',
    'gaming': '<path d="M6 11h4M8 9v4"/><path d="M15 12h.01M18 10h.01"/><path d="M17.3 5H6.7a4 4 0 0 0-4 3.6C2.6 9.4 2 14.5 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.4-1.4A2 2 0 0 1 9.8 16h4.4a2 2 0 0 1 1.4.6L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.5-.6-6.6-.7-7.4a4 4 0 0 0-4-3.6Z"/>',
    'manufacturing': '<path d="M2 20h20"/><path d="M4 20V8l6 3V8l6 3V8l4 2v10"/><path d="M7 16h.01M12 16h.01M17 16h.01"/>',
    'construction': '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4M10 10h4M10 14h4M10 18h4"/>',
    'retail': '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.1 2.1h2l2.6 12.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 1.9-1.6l1.7-7.4H5.1"/>',
    'supplychain': '<path d="M14 18V6a1 1 0 0 0-1-1H2v12h12Z"/><path d="M14 9h4l3 3v6h-7"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/>',
    'agriculture': '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8Z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2Z"/>',
    'energy': '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>',
    'telecom': '<path d="M4.9 19.1a10 10 0 0 1 0-14.2"/><path d="M7.8 16.2a6 6 0 0 1 0-8.4"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4"/><path d="M19.1 4.9a10 10 0 0 1 0 14.2"/>',
    'transport': '<path d="M2 22h20"/><path d="M6.4 17.4 4 15l2-2 3 1 6-6-4-4 2-2 6 4 2-2 3 3-9 9-1 3Z"/>',
    'hospitality': '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M2 17h20"/>',
    'mining': '<path d="M15 12 6.5 20.5a2.1 2.1 0 1 1-3-3L12 9"/><path d="M17.6 15 22 10.6"/><path d="m20.9 11.7-1.3-1.3a2.1 2.1 0 0 1-.9-2.2v-.9L16 4.6a5.6 5.6 0 0 0-3.9-1.6H9l.9.8A6.2 6.2 0 0 1 12 8.4v1.6l2 2h2.5l2.3 1.9"/>',
    'consulting': '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    'blockchain': '<path d="M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    'nonprofit': '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/><path d="M12 5 9 8a2.2 2.2 0 0 0 0 3.1c.8.8 2.1.9 3 .1l2.1-1.9a2.8 2.8 0 0 1 3.8 0l3 2.7"/><path d="m18 15-2-2"/><path d="m15 18-2-2"/>',
    'executive': '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7Z"/><path d="M5 20h14"/>',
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


def icon(key: str, cls: str = '') -> str:
    klass = f' class="{cls}"' if cls else ''
    return f'<svg{klass} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#tcc-i-{key}"></use></svg>'


def icon_sprite() -> str:
    symbols = ''.join(
        f'<symbol id="tcc-i-{key}" viewBox="0 0 24 24">{paths}</symbol>'
        for key, paths in ICON_PATHS.items()
    )
    return f'<svg class="tcc-icon-sprite" aria-hidden="true" focusable="false" width="0" height="0">{symbols}</svg>'


def role_levels(role: dict, slug: str) -> str:
    return ''.join(
        f'<a class="tcc-level-pill" data-tier="{lvl["tier"].lower()}" '
        f'href="/cert-plus/certifications/{slug}/#{lvl["tier"].lower()}">{lvl["tier"]}</a>'
        for lvl in role['levels']
    )


def initials(value: str) -> str:
    words = [w for w in re.split(r'[^A-Za-z0-9]+', value) if w]
    if not words:
        return 'AI'
    if len(words) == 1:
        return words[0][:2].upper()
    return (words[0][0] + words[1][0]).upper()


def card_html(role: dict, slug: str) -> str:
    industry = html.escape(role['industry'])
    title = html.escape(role['role'])
    cert = html.escape(role['base'])
    search = html.escape(
        re.sub(r'[^a-z0-9+]+', ' ', ' '.join(
            [role['role'], role['base'], role['industry'], ' '.join(role.get('keywords') or [])]
        ).lower()).strip(),
        quote=True,
    )
    return f'''
        <article class="tcc-cred-card" data-industry="{role['industryId']}" data-industry-name="{industry}" data-role="{title}" data-href="/cert-plus/certifications/{slug}/" data-search="{search}">
          <div class="tcc-cred-cover" aria-hidden="true">
            <span class="tcc-cred-cover-mark">{initials(role['role'])}</span>
            {icon(role['industryId'], 'tcc-cred-cover-icon')}
            <span class="tcc-cred-cover-label">{industry}</span>
            <span class="tcc-cred-cover-badge">4 levels</span>
          </div>
          <div class="tcc-cred-body">
            <h3 class="tcc-cred-title"><a href="/cert-plus/certifications/{slug}/">{title}</a></h3>
            <dl class="tcc-cred-meta">
              <div><dt>Credential</dt><dd>{cert}</dd></div>
              <div><dt>Industry</dt><dd>{industry}</dd></div>
            </dl>
            <div class="tcc-cred-levels">{role_levels(role, slug)}</div>
            <a class="tcc-cred-cta" href="/cert-plus/certifications/{slug}/"><span class="tcc-cred-cta-label">View role path</span> <span aria-hidden="true">&rarr;</span></a>
          </div>
        </article>'''


def tile_html(industry: str, industry_id: str, total: int, active: bool = False) -> str:
    return f'''
          <button class="tcc-tile{' is-active' if active else ''}" type="button" data-industry="{industry_id}" aria-pressed="{'true' if active else 'false'}">
            <span class="tcc-tile-icon">{icon(industry_id)}</span>
            <span class="tcc-tile-body"><strong>{html.escape(industry)}</strong><small>{total} role{'s' if total != 1 else ''}</small></span>
          </button>'''


def level_tile(tier: str) -> str:
    return f'''
        <article>
          <span>{TIERS.index(tier) + 1:02d}</span>
          <h3>{tier}</h3>
          <p>{html.escape(TIER_SHORT[tier])}</p>
          <a href="?level={tier.lower()}">Start at {tier} <span aria-hidden="true">&rarr;</span></a>
        </article>'''


def catalog_page(roles: list[dict], slugs: dict[str, str]) -> str:
    by_industry: list[tuple[str, str, list[dict]]] = []
    seen = {}
    for role in roles:
        key = role['industryId']
        if key not in seen:
            seen[key] = len(by_industry)
            by_industry.append((role['industry'], key, []))
        by_industry[seen[key]][2].append(role)
    by_industry.sort(key=lambda item: item[0].lower())

    tiles = [tile_html('All industries', 'all', len(roles), active=True)]
    tiles += [tile_html(industry, industry_id, len(group)) for industry, industry_id, group in by_industry]

    industry_options = ''.join(
        f'<option value="{industry_id}">{html.escape(industry)} ({len(group)})</option>'
        for industry, industry_id, group in by_industry
    )
    level_options = ''.join(f'<option value="{tier.lower()}">{tier}</option>' for tier in TIERS)

    ordered = sorted(roles, key=lambda r: (r['industry'].lower(), r['role'].lower()))
    cards = ''.join(card_html(role, slugs[role['role'] + '|' + role['industryId']]) for role in ordered)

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
<!-- TCC unified sidebar -->
<link rel="stylesheet" href="/assets/css/tcc-sidebar.css?v=20261227a" />
</head>
<body class="certplus-shell catalog-page" data-theme="dark" id="main">
{icon_sprite()}
{SHELL}

  <main class="tcc-catalog" id="main-content" tabindex="-1">
    <section class="tcc-catalog-hero">
      <p class="tcc-eyebrow">TCC CERT+ &middot; Catalogue</p>
      <h1>262 roles.<br /><span>Four levels. One standard.</span></h1>
      <p class="tcc-catalog-lede">Each track below is built around a real role in a real industry. Pick your role, start at the level that matches your experience, and finish with a credential you can verify.</p>
      <div class="tcc-catalog-stats">
        <div><strong>32</strong><span>industries</span></div>
        <div><strong>32</strong><span>industries</span></div>
        <div><strong>4</strong><span>levels per role</span></div>
        <div><strong>100%</strong><span>verifiable credentials</span></div>
      </div>
    </section>

    <section class="tcc-cat" aria-labelledby="catalog-title">
      <header class="tcc-cat-head">
        <div>
          <p class="tcc-eyebrow">Certifications</p>
          <h2 id="catalog-title">Explore the CERT+ catalogue</h2>
          <p class="tcc-cat-lede">Browse by industry, search for your role, or start at the level that matches your experience. Every track runs Foundation, Practitioner, Strategist and Executive.</p>
        </div>
        <div class="tcc-cat-search">
          <label class="tcc-sr" for="tccCatalogSearch">Search roles, industries or credentials</label>
          {icon('search')}
          <input id="tccCatalogSearch" type="search" placeholder="Search roles, industries or credentials&hellip;" autocomplete="off" />
        </div>
      </header>

      <div class="tcc-tile-wrap">
        <button class="tcc-tile-nav prev" type="button" data-scroll="-1" aria-label="Scroll industries left">&#8249;</button>
        <div class="tcc-tile-rail" id="tccIndustryTiles" role="group" aria-label="Filter by industry">{''.join(tiles)}
        </div>
        <button class="tcc-tile-nav next" type="button" data-scroll="1" aria-label="Scroll industries right">&#8250;</button>
      </div>

      <div class="tcc-cat-bar">
        <p class="tcc-cat-summary" id="tccCatalogCount" aria-live="polite">262 roles</p>
        <div class="tcc-cat-controls">
          <label class="tcc-select"><span>Industry</span>
            <select id="tccIndustrySelect">
              <option value="all">All industries ({len(roles)})</option>
              {industry_options}
            </select>
          </label>
          <label class="tcc-select"><span>Start at</span>
            <select id="tccLevelSelect">
              <option value="all">All four levels</option>
              {level_options}
            </select>
          </label>
          <label class="tcc-select"><span>Sort</span>
            <select id="tccSortSelect">
              <option value="industry">Industry A&ndash;Z</option>
              <option value="role-asc">Role A&ndash;Z</option>
              <option value="role-desc">Role Z&ndash;A</option>
            </select>
          </label>
          <button class="tcc-cat-reset" id="tccCatalogReset" type="button">Reset</button>
        </div>
      </div>

      <div class="tcc-cat-chips" id="tccCatalogChips" hidden></div>

      <div class="tcc-cred-grid" id="tccCatalogGrid">{cards}
      </div>
      <p class="tcc-catalog-empty" id="tccCatalogEmpty" hidden>No roles match that search. Try a job title, an industry or a credential name.</p>

      <nav class="tcc-pagination" id="tccPagination" aria-label="Catalogue pages" hidden></nav>
    </section>

    <section class="tcc-levels-strip" aria-label="The four CERT+ levels">{''.join(level_tile(tier) for tier in TIERS)}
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
<!-- TCC unified sidebar: active state, collapse and React rail -->
<script src="/assets/js/tcc-sidebar.js?v=20261227a"></script>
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
<!-- TCC unified sidebar -->
<link rel="stylesheet" href="/assets/css/tcc-sidebar.css?v=20261227a" />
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
<!-- TCC unified sidebar: active state, collapse and React rail -->
<script src="/assets/js/tcc-sidebar.js?v=20261227a"></script>
</body>
</html>
'''


def write_if_changed(path: Path, content: str) -> bool:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        try:
            current = path.read_text(encoding='utf-8')
        except UnicodeDecodeError:
            current = ''
        if current.rstrip('\n') == content.rstrip('\n'):
            return False
    path.write_text(content, encoding='utf-8')
    return True


def main():
    roles = load_roles()
    slugs = build_slugs(roles)
    roles.sort(key=lambda r: (r['industry'].lower(), r['role'].lower()))

    CATALOG.mkdir(parents=True, exist_ok=True)
    ASSETS.mkdir(parents=True, exist_ok=True)

    changed = 0
    if write_if_changed(CATALOG / 'index.html', catalog_page(roles, slugs)):
        changed += 1
    if write_if_changed(ASSETS / 'catalog.css', CATALOG_CSS):
        changed += 1
    if write_if_changed(ASSETS / 'catalog.js', CATALOG_JS):
        changed += 1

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
        if write_if_changed(folder / 'index.html', role_page(role, slug, siblings, seo_name)):
            changed += 1
        written += 1

    print(json.dumps({
        'roles': len(roles),
        'detail_pages': written,
        'files_changed': changed,
        'catalog': str(CATALOG / 'index.html'),
    }, indent=2))


if __name__ == '__main__':
    main()
