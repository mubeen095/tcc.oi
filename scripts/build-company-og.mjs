/* ─────────────────────────────────────────────────────────────────────────
   scripts/build-company-og.mjs

   Generates absolute, company-aware social artwork for the company section.
   The artwork uses the existing TCC dark grid and Gilroy / Inter stack; it
   does not introduce a new visual language. Company marks are identification
   only and carry the same unaffiliated notice as the pages.
   ───────────────────────────────────────────────────────────────────────── */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { COMPANIES_V3 } = require('../data/companies-v3.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'assets', 'img', 'og', 'companies');
fs.mkdirSync(OUT, { recursive: true });

const escXml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

function svg({ mark, name, sector, tint, kicker, footer }) {
  const safeTint = /^#[0-9a-f]{6}$/i.test(tint) ? tint : '#7f9dff';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${escXml(name)} practice papers">
  <defs>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>
    </pattern>
    <linearGradient id="wash" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${safeTint}" stop-opacity="0.28"/>
      <stop offset="1" stop-color="${safeTint}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#05070c"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <circle cx="980" cy="120" r="380" fill="url(#wash)"/>
  <text x="72" y="86" fill="rgba(255,255,255,0.58)" font-family="Gilroy, Inter, sans-serif" font-size="24" letter-spacing="6">${escXml(kicker)}</text>
  <rect x="72" y="132" width="84" height="84" rx="22" fill="rgba(255,255,255,0.06)" stroke="${safeTint}" stroke-width="2"/>
  <text x="114" y="188" fill="#ffffff" font-family="Inter, sans-serif" font-size="30" font-weight="700" text-anchor="middle">${escXml(mark)}</text>
  <text x="72" y="300" fill="#ffffff" font-family="Inter, sans-serif" font-size="76" font-weight="800" letter-spacing="-3">${escXml(name)}</text>
  <text x="72" y="356" fill="rgba(255,255,255,0.68)" font-family="Inter, sans-serif" font-size="30">${escXml(sector)}</text>
  <text x="72" y="438" fill="${safeTint}" font-family="Gilroy, Inter, sans-serif" font-size="25" letter-spacing="2">ORIGINAL TCC PRACTICE EDITIONS</text>
  <line x1="72" y1="486" x2="1128" y2="486" stroke="rgba(255,255,255,0.14)" stroke-width="2"/>
  <text x="72" y="540" fill="rgba(255,255,255,0.72)" font-family="Inter, sans-serif" font-size="24">${escXml(footer)}</text>
  <text x="1128" y="588" fill="rgba(255,255,255,0.44)" font-family="Gilroy, Inter, sans-serif" font-size="19" text-anchor="end">thecodingcompany.io</text>
</svg>
`;
}

function writeSvg(file, content) {
  fs.writeFileSync(path.join(OUT, file), content, 'utf8');
}

writeSvg(
  'index.svg',
  svg({
    mark: 'TCC',
    name: 'Company practice',
    sector: '71 companies · 213 original practice editions',
    tint: '#7f9dff',
    kicker: 'TCC PREP+ / COMPANIES',
    footer: 'Marks identify employers. TCC is unaffiliated; no endorsement is implied.'
  })
);

for (const company of COMPANIES_V3) {
  writeSvg(
    `${company.id}.svg`,
    svg({
      mark: company.mark,
      name: company.name,
      sector: company.sector,
      tint: company.tint,
      kicker: 'TCC PREP+ / COMPANY PRACTICE',
      footer: 'Unaffiliated with ' + company.name + '. No endorsement is implied.'
    })
  );
}

console.log(`Generated ${COMPANIES_V3.length + 1} company social images in public/assets/img/og/companies/`);
