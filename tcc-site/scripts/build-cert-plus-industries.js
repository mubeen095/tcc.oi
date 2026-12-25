#!/usr/bin/env node
/**
 * Builds the eight editorial backdrop plates for the CERT+ industry catalogue
 * cards on /cert-plus/ ("70+ certifications. 32 industries. Four levels.").
 *
 * Each plate is a bold flat still life of the tools people in that industry
 * actually work with: a code editor and checks, a trend chart and magnifier,
 * a padlock and access card, a stethoscope and heart trace, and so on. They
 * use the CERT+ palette (warm dark ground, cream, one muted colour field,
 * gold accent) and replace the old stock-photo backdrops.
 *
 * Re-run: node scripts/build-cert-plus-industries.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const { plates, frame } = require('./cert-plus-industries/plates');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'public/assets/gold/industries');

fs.mkdirSync(OUT, { recursive: true });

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
    tracks: spec.tracks,
    aria: spec.aria
  });
  console.log(`wrote ${file}  (${(svg.length / 1024).toFixed(1)} kB)`);
}

fs.writeFileSync(
  path.join(OUT, 'manifest.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), count: manifest.length, plates: manifest }, null, 2) + '\n'
);
console.log(`done — ${manifest.length} plates`);
