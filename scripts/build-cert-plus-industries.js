#!/usr/bin/env node
/**
 * Builds the light TCC-branded artwork for the CERT+ industry catalogue on
 * /cert-plus/ ("70+ certifications. 32 industries. Four levels."):
 *
 *  - Eight cream-and-gold line-art backdrop plates (one per industry) used
 *    behind each catalogue card, in the spirit of the AICerts card wall.
 *  - Twenty-four TCC CERT+ role badges used as the certificate tiles inside
 *    each card's frosted tray.
 *
 * Re-run: node scripts/build-cert-plus-industries.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const { plates, frame } = require('./cert-plus-industries/plates');
const { badges, badgeSvg } = require('./cert-plus-industries/badges');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'public/assets/gold/industries');
const BADGE_DIR = path.join(OUT, 'badges');

fs.mkdirSync(BADGE_DIR, { recursive: true });

const manifest = [];
for (const spec of plates) {
  const file = `${spec.slug}.svg`;
  const svg = `${frame(spec).replace(/[ \t]+$/gm, '')}\n`;
  fs.writeFileSync(path.join(OUT, file), svg);
  manifest.push({
    file,
    slug: spec.slug,
    index: spec.index,
    industry: spec.industry,
    aria: spec.aria
  });
  console.log(`wrote ${file}  (${(svg.length / 1024).toFixed(1)} kB)`);
}

const badgeManifest = [];
for (const badge of badges) {
  const file = `${badge.file}.svg`;
  const svg = `${badgeSvg(badge).replace(/[ \t]+$/gm, '')}\n`;
  fs.writeFileSync(path.join(BADGE_DIR, file), svg);
  badgeManifest.push({
    file,
    slug: badge.file,
    title: badge.title,
    level: badge.level,
    lines: badge.lines
  });
}
console.log(`wrote ${badgeManifest.length} badges to badges/`);

fs.writeFileSync(
  path.join(OUT, 'manifest.json'),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      count: manifest.length,
      plates: manifest,
      badges: badgeManifest
    },
    null,
    2
  ) + '\n'
);
console.log(`done — ${manifest.length} plates, ${badgeManifest.length} badges`);
