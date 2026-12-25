#!/usr/bin/env node
/**
 * Builds the eleven editorial illustration plates used by the CERT+ "Guides and
 * practical next steps" resource cards on /cert-plus/.
 *
 * Each plate is a bespoke specimen illustration (documents, annotated sheets,
 * route maps and loops) drawn from the guide or programme it belongs to. The
 * shared system lives in scripts/cert-plus-resources/kit.js: warm dark ground,
 * cream paper specimens, Instrument Serif display type and one restrained
 * accent per group (Guides gold, Sessions steel, Proof sage).
 *
 * No stock photography, fake screenshots of real products, invented metrics or
 * generic AI artwork is used.
 *
 * Re-run: node scripts/build-cert-plus-resources.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const { frame } = require('./cert-plus-resources/kit');
const groups = [
  require('./cert-plus-resources/guides'),
  require('./cert-plus-resources/sessions'),
  require('./cert-plus-resources/proof')
];

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'public/assets/gold/resources');

fs.mkdirSync(OUT, { recursive: true });

const manifest = [];
for (const plates of groups) {
  for (const spec of plates) {
    const svg = `${frame(spec).replace(/[ \t]+$/gm, '')}\n`;
    fs.writeFileSync(path.join(OUT, spec.file), svg);
    manifest.push({
      file: spec.file,
      group: spec.group,
      index: spec.index,
      title: spec.title.map((segs) => segs.map(([t]) => t).join('')).join(' '),
      aria: spec.aria
    });
    console.log(`wrote ${spec.file}  (${(svg.length / 1024).toFixed(1)} kB)`);
  }
}

fs.writeFileSync(
  path.join(OUT, 'manifest.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), count: manifest.length, plates: manifest }, null, 2) + '\n'
);
console.log(`done — ${manifest.length} plates`);
