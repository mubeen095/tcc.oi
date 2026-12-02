/* Homepage JSON-LD maintenance.
   - Replace the Organization/WebSite graph with one @graph
     (Organization + EducationalOrganization + WebSite + WebPage).
   - Rebuild FAQPage from the questions visible on the homepage only.
   - Ensure head discovery links for the machine-readable artifacts exist.
   Safe to run again: it replaces the existing graph instead of appending.
*/
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const file = path.join(ROOT, 'public/index.html');
const E = require('./ai-entities.json');
let html = fs.readFileSync(file, 'utf8');

/* ── 1. Replace the first three JSON-LD blocks (Organization / WebSite /
      EducationalOrganization) with one Organization @graph ─────────── */
const orgGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://thecodingcompany.io/#organization',
      name: E.organization.name,
      alternateName: E.organization.alternateName,
      url: E.organization.url,
      logo: {
        '@type': 'ImageObject',
        url: E.organization.logo
      },
      description: E.organization.description,
      slogan: E.organization.slogan,
      foundingLocation: { '@type': 'Place', name: 'India' },
      areaServed: { '@type': 'Place', name: 'Worldwide' },
      knowsAbout: E.organization.knowsAbout,
      audience: E.organization.audience,
      sameAs: E.organization.sameAs,
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'hello@thecodingcompany.io',
        telephone: '+91-91821-60152',
        areaServed: 'Worldwide',
        availableLanguage: ['en']
      }
    },
    {
      '@type': 'EducationalOrganization',
      '@id': 'https://thecodingcompany.io/#educational',
      name: E.organization.name,
      alternateName: E.organization.alternateName,
      url: E.organization.url,
      parentOrganization: { '@id': 'https://thecodingcompany.io/#organization' },
      description:
        'AI courses, role-based AI certifications (TCC CERT+), internships and a placement program for global learners.',
      hasCredential: {
        '@type': 'EducationalOccupationalCredential',
        name: 'TCC CERT+',
        credentialCategory: 'certification',
        description:
          '1,048 role-based AI certifications across 262 job roles and 32 industries, issued in four tiers: Foundation, Practitioner, Strategist and Executive.'
      }
    },
    {
      '@type': 'WebSite',
      '@id': 'https://thecodingcompany.io/#website',
      name: E.organization.name,
      alternateName: 'TCC',
      url: 'https://thecodingcompany.io',
      publisher: { '@id': 'https://thecodingcompany.io/#organization' },
      inLanguage: 'en',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: 'https://thecodingcompany.io/bootcamps/?q={search_term_string}'
        },
        'query-input': 'required name=search_term_string'
      }
    },
    {
      '@type': 'WebPage',
      '@id': 'https://thecodingcompany.io/#webpage',
      url: 'https://thecodingcompany.io/',
      name: 'The Coding Company | AI Certifications & Interview Prep',
      isPartOf: { '@id': 'https://thecodingcompany.io/#website' },
      about: { '@id': 'https://thecodingcompany.io/#organization' },
      inLanguage: 'en',
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: 'https://thecodingcompany.io/tcc-og.png'
      }
    }
  ]
};

function block(obj) {
  return '<script type="application/ld+json">' + JSON.stringify(obj, null, 2) + '</script>';
}

/* Find the run of the first three JSON-LD blocks and swap them out. */
const blocksRe = /[ \t]*<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g;
const found = [];
let m;
while ((m = blocksRe.exec(html)) !== null) {
  const body = m[0].replace(/^[\s\S]*?<script[^>]*>/, '').replace(/<\/script>[\s\S]*$/, '');
  let parsed = null;
  try { parsed = JSON.parse(body); } catch (e) { parsed = null; }
  const type = parsed && parsed['@type'] ? parsed['@type'] : '';
  const graphTypes = parsed && Array.isArray(parsed['@graph'])
    ? parsed['@graph'].map(function (node) { return node['@type']; })
    : [];
  const isOrgGraph = type === 'Organization' || type === 'WebSite' || type === 'EducationalOrganization' ||
    graphTypes.indexOf('Organization') !== -1 || graphTypes.indexOf('WebSite') !== -1 ||
    graphTypes.indexOf('EducationalOrganization') !== -1;
  found.push({ index: m.index, length: m[0].length, type: type, isOrgGraph: isOrgGraph, full: m[0] });
}

const targets = found.filter(function (b) { return b.isOrgGraph; });
if (targets.length === 0) {
  throw new Error('No Organization/WebSite JSON-LD block found');
}

/* replace from the first target to the last target (they are contiguous) */
const start = targets[0].index;
const end = targets[targets.length - 1].index + targets[targets.length - 1].length;
const replacement = '    ' + block(orgGraph) + '\n';
html = html.slice(0, start) + replacement + html.slice(end);

/* ── 2. Keep the FAQPage aligned with the visible homepage FAQ ──────── */
const faqRe = /(<script type="application\/ld\+json">)([\s\S]*?)<\/script>/g;
let faqBlock = null;
let mm;
while ((mm = faqRe.exec(html)) !== null) {
  if (/"FAQPage"/.test(mm[2])) { faqBlock = mm; break; }
}
if (!faqBlock) throw new Error('FAQPage block not found');

const faqObj = JSON.parse(faqBlock[2]);

/* Keep FAQPage exactly aligned with the questions visible on the homepage.
   Google's FAQ rich-result guidance does not allow markup for hidden Q&A. */
function faqText(value) {
  return value
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&mdash;/g, '\u2014')
    .replace(/&ndash;/g, '\u2013')
    .replace(/&middot;/g, '\u00b7')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
const visibleFaq = [];
const faqPairRe = /<button class="faq-q"[^>]*>([\s\S]*?)<span class="plus"[\s\S]*?<\/button>\s*<div class="faq-a"[^>]*><div class="faq-a-inner">([\s\S]*?)<\/div><\/div>/g;
let fq;
while ((fq = faqPairRe.exec(html)) !== null) {
  visibleFaq.push({
    '@type': 'Question',
    name: faqText(fq[1]),
    acceptedAnswer: { '@type': 'Answer', text: faqText(fq[2]) }
  });
}
if (visibleFaq.length === 0) throw new Error('No visible homepage FAQ found');
faqObj.mainEntity = visibleFaq;

const newFaq = '<script type="application/ld+json">' + JSON.stringify(faqObj, null, 2) + '</script>';
html = html.slice(0, faqBlock.index) + newFaq + html.slice(faqBlock.index + faqBlock[0].length);

/* ── 3. Head discovery links for the machine-readable artifacts ─────── */
const anchor = '<link rel="alternate" type="application/rss+xml" title="TCC Blog — AI Courses, Certifications & Placement" href="/feed.xml" />';
if (html.indexOf(anchor) === -1) throw new Error('RSS link anchor not found');
const discovery = [
  '    <link rel="alternate" type="text/plain" title="TCC facts for AI assistants (llms.txt)" href="/llms.txt" />',
  '    <link rel="alternate" type="application/json" title="TCC structured facts (llms.json)" href="/llms.json" />',
  '    <link rel="alternate" type="application/jsonl" title="TCC Q&A bank (faq.jsonl)" href="/faq.jsonl" />'
];
discovery.forEach(function (tag) {
  const href = tag.match(/href="([^"]+)"/)[1];
  if (html.indexOf('href="' + href + '"') === -1) {
    html = html.replace(anchor, anchor + '\n' + tag);
  }
});

fs.writeFileSync(file, html, 'utf8');

/* ── report ─────────────────────────────────────────────────────────── */
const after = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
console.log('JSON-LD blocks after:', after.length);
after.forEach(function (b, i) {
  try {
    const j = JSON.parse(b[1]);
    const g = j['@graph'] || [j];
    console.log('  [' + i + ']', g.map(function (x) { return x['@type']; }).join(', '));
  } catch (e) {
    console.log('  [' + i + '] INVALID:', e.message);
  }
});
console.log('FAQ questions:', faqObj.mainEntity.length);
console.log('discovery links added:', /title="TCC facts for AI assistants/.test(html));
