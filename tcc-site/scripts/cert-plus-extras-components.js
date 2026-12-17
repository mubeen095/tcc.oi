'use strict';
/* Shared chrome and UI pieces for the CERT+ extras pages. */

const BASE = 'https://thecodingcompany.io';
const EMAIL = 'hello@thecodingcompany.io';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

const ICONS = {
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/>',
  users: '<path d="M16 11a4 4 0 1 0-8 0M4 21v-1a6 6 0 0 1 12 0v1M17 7a3 3 0 0 1 0 6M21 21v-1a5 5 0 0 0-3-4.6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  badge: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5 10.5 15l5.5-6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.4 4 5.6 4 9s-1.5 6.6-4 9c-2.5-2.4-4-5.6-4-9s1.5-6.6 4-9Z"/>',
  lock: '<path d="M6 10V8a6 6 0 0 1 12 0v2"/><rect x="5" y="10" width="14" height="10" rx="2"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 0-2 2V5Z"/><path d="M8 7h8M8 11h6"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13 5l-2 14"/>',
  building: '<path d="M4 21V5l8-3v19M12 21h8V9l-8-3"/><path d="M7 8v.01M7 12v.01M7 16v.01M16 12v.01M16 16v.01"/>',
  doc: '<path d="M6 2h9l4 4v16H6z"/><path d="M14 2v5h5M9 12h6M9 16h6"/>',
  plug: '<path d="M9 7V3M15 7V3M7 7h10v4a5 5 0 0 1-10 0V7ZM12 16v5"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 19h2"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z"/><path d="M9 12.5 11 15l4-5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 18 9 5 9-5"/>',
  flow: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M10 6.5h4a3 3 0 0 1 3 3V14"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.6"/>',
  scale: '<path d="M12 3v18M5 7h14M7 7l-3 7h6L7 7ZM17 7l-3 7h6l-3-7Z"/>'
};

function icon(name) {
  return '<span class="x-icon" aria-hidden="true"><svg viewBox="0 0 24 24">' + (ICONS[name] || ICONS.spark) + '</svg></span>';
}

function seal(initials, level, sizeClass, label) {
  return '<span class="cp-seal ' + (sizeClass || '') + '" data-level="' + esc(level) + '" aria-hidden="true"><span class="cp-seal-initials">' + esc(initials) + '</span><span class="cp-seal-label">' + esc(label || 'CERT+') + '</span></span>';
}

function head(title, description, canonical, opts) {
  opts = opts || {};
  const noindex = opts.noindex ? '\n  <meta name="robots" content="noindex, follow" />' : '';
  const extra = opts.extraHead || '';
  return '<!doctype html>\n<html lang="en">\n<head>\n' +
    '  <meta charset="utf-8" />\n' +
    '  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />\n' +
    '  <meta name="color-scheme" content="dark" />\n' +
    '  <title>' + esc(title) + '</title>\n' +
    '  <meta name="description" content="' + esc(description) + '" />\n' +
    '  <link rel="canonical" href="' + canonical + '" />\n' +
    '  <meta property="og:title" content="' + esc(title) + '" />\n' +
    '  <meta property="og:description" content="' + esc(description) + '" />\n' +
    '  <meta property="og:type" content="website" />\n' +
    '  <meta property="og:url" content="' + canonical + '" />' + noindex + '\n' +
    '  <link rel="icon" type="image/x-icon" href="/favicon.ico" />\n' +
    '  <link rel="preconnect" href="https://fonts.googleapis.com" />\n' +
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n' +
    '  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..700&family=Inter:wght@400;500;600;700;800&display=swap" />\n' +
    '  <link rel="stylesheet" href="/cert-plus/assets/css/cert-plus.css" />\n' +
    '  <link rel="stylesheet" href="/cert-plus/assets/css/certifications.css" />\n' +
    '  <link rel="stylesheet" href="/cert-plus/assets/css/extras.css" />\n' +
    '  <link rel="stylesheet" href="/cert-plus/assets/css/dark.css" />' + extra + '\n' +
    '</head>';
}

function header(active) {
  const links = [
    ['Certifications', '/cert-plus/certifications/'],
    ['Role Guides', '/cert-plus/roles/'],
    ['Courses', '/cert-plus/courses/'],
    ['Guides', '/cert-plus/blogs/'],
    ['For Business', '/cert-plus/business-home/'],
    ['About', '/cert-plus/about-us/']
  ];
  const nav = links.map(function (l) {
    return '        <a href="' + l[1] + '"' + (active === l[0] ? ' class="active"' : '') + '>' + l[0] + '</a>';
  }).join('\n');
  const drawer = links.map(function (l) { return '    <a href="' + l[1] + '">' + l[0] + '</a>'; }).join('\n');
  return '<header class="site-header">\n' +
    '    <div class="header-inner">\n' +
    '      <a class="brand" href="/cert-plus/">TCC <span>CERT+</span></a>\n' +
    '      <nav class="nav-links" aria-label="Primary">\n' + nav + '\n      </nav>\n' +
    '      <div class="nav-cta">\n' +
    '        <a class="btn btn-primary-outline btn-ghost-head" href="/cert-plus/ai-score/" style="padding:10px 18px;font-size:14px">AI Readiness Check</a>\n' +
    '        <a class="btn btn-primary" href="/cert-plus/certifications/" style="padding:10px 18px;font-size:14px">Get Certified</a>\n' +
    '        <button class="mobile-menu-btn" data-menu-btn aria-label="Open menu" aria-expanded="false" aria-controls="mobile-drawer">\n' +
    '          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M4 12h16M4 17h16"/></svg>\n' +
    '        </button>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '  </header>\n' +
    '  <div class="mobile-drawer" id="mobile-drawer" data-mobile-drawer>\n' + drawer + '\n' +
    '    <a href="/cert-plus/certifications/" style="color:#7fb4ff">Get Certified →</a>\n' +
    '  </div>';
}

function footer() {
  return '<footer class="site-footer">\n' +
    '    <div class="container">\n' +
    '      <div class="footer-grid">\n' +
    '        <div class="footer-about-col">\n' +
    '          <a class="footer-brand" href="/cert-plus/">TCC <span>CERT+</span></a>\n' +
    '          <p class="footer-about">Role-based AI credentials from The Coding Company. Industry credentials designed to show what you can do — not a government licence or a job guarantee.</p>\n' +
    '        </div>\n' +
    '        <div class="footer-col">\n' +
    '          <h4>Certifications</h4>\n' +
    '          <a href="/cert-plus/certifications/">All Certifications</a>\n' +
    '          <a href="/cert-plus/certifications/essentials/">AI Essentials</a>\n' +
    '          <a href="/cert-plus/certifications/business/">Business</a>\n' +
    '          <a href="/cert-plus/certifications/executive/">Executive</a>\n' +
    '          <a href="/cert-plus/certifications/security/">Security</a>\n' +
    '          <a href="/cert-plus/certifications/data-robotics/">Data &amp; Robotics</a>\n' +
    '          <a href="/cert-plus/roles/">Role Guides</a>\n' +
    '          <a href="/cert-plus/courses/">Short Courses</a>\n' +
    '        </div>\n' +
    '        <div class="footer-col">\n' +
    '          <h4>Programmes</h4>\n' +
    '          <a href="/cert-plus/business-home/">For Business</a>\n' +
    '          <a href="/cert-plus/ai-score/">AI Readiness Check</a>\n' +
    '          <a href="/cert-plus/ai-score-tool/">Readiness Self-Assessment</a>\n' +
    '          <a href="/cert-plus/roi/">ROI Calculator</a>\n' +
    '          <a href="/cert-plus/ai-certs-labs/">CERT+ Labs</a>\n' +
    '          <a href="/diagnostic/">Placement Diagnostic</a>\n' +
    '          <a href="/placement/">Placement Partner</a>\n' +
    '          <a href="/prep+/">Prep+ Practice</a>\n' +
    '        </div>\n' +
    '        <div class="footer-col">\n' +
    '          <h4>Resources</h4>\n' +
    '          <a href="/cert-plus/blogs/">Guides</a>\n' +
    '          <a href="/cert-plus/insights/">Insights</a>\n' +
    '          <a href="/cert-plus/tag/">Topics</a>\n' +
    '          <a href="/blog/">TCC Blog</a>\n' +
    '          <a href="/roadmaps/">Roadmaps</a>\n' +
    '          <a href="/projects/">Projects</a>\n' +
    '          <a href="/ai-courses-for/">AI Courses by Industry</a>\n' +
    '          <a href="/verify/">Verify Our Claims</a>\n' +
    '        </div>\n' +
    '        <div class="footer-col">\n' +
    '          <h4>Company</h4>\n' +
    '          <a href="/cert-plus/about-us/">About TCC CERT+</a>\n' +
    '          <a href="/contact/">Contact</a>\n' +
    '          <a href="/careers/">Careers</a>\n' +
    '          <a href="/partners/">Partners</a>\n' +
    '          <a href="/outcomes/">Outcomes</a>\n' +
    '          <a href="/cert-plus/recertification/">Credential Validity</a>\n' +
    '          <a href="/cert-plus/recertification-request-form/">Credential Request</a>\n' +
    '        </div>\n' +
    '        <div class="footer-col">\n' +
    '          <h4>Legal</h4>\n' +
    '          <a href="/privacy-policy/">Privacy Policy</a>\n' +
    '          <a href="/terms-of-service/">Terms of Service</a>\n' +
    '          <a href="/refund-policy/">Refund Policy</a>\n' +
    '          <a href="/verify/what-we-dont-claim/">What We Do Not Claim</a>\n' +
    '          <a href="/verify/rubric/">Marking Rubric</a>\n' +
    '          <a href="/verify/exam/">Assessment Format</a>\n' +
    '          <a href="/cert-plus/token/">Credential Record</a>\n' +
    '        </div>\n' +
    '      </div>\n' +
    '      <div class="footer-bottom">\n' +
    '        <p>© 2026 The Coding Company. TCC CERT+ is an industry credential, not a government licence or regulated qualification.</p>\n' +
    '        <div class="footer-bottom-links">\n' +
    '          <a href="/privacy-policy/">Privacy</a>\n' +
    '          <a href="/terms-of-service/">Terms</a>\n' +
    '          <a href="/refund-policy/">Refunds</a>\n' +
    '          <a href="/contact/">Contact</a>\n' +
    '        </div>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '  </footer>';
}

function scripts() {
  return '  <script src="/cert-plus/assets/js/cert-plus.js"></script>\n' +
    '  <script src="/cert-plus/assets/js/certifications.js"></script>\n' +
    '  <script src="/cert-plus/assets/js/extras.js"></script>';
}

function shell(o) {
  return head(o.title, o.description, o.canonical, o) + '\n' +
    '<body class="cp-page">\n' +
    '  ' + header(o.active || '') + '\n' +
    '  <main>\n' + o.body + '\n  </main>\n' +
    '  ' + footer() + '\n' +
    scripts() + '\n' +
    '</body>\n</html>\n';
}

function crumbs(items) {
  const parts = items.map(function (it, i) {
    if (i === items.length - 1) return '<span aria-current="page">' + esc(it[0]) + '</span>';
    return '<a href="' + it[1] + '">' + esc(it[0]) + '</a><span>/</span>';
  }).join('');
  return '<nav class="cp-crumb" aria-label="Breadcrumb">' + parts + '</nav>';
}

function btn(label, href, kind) {
  return '<a class="btn ' + (kind === 'outline' ? 'btn-primary-outline' : 'btn-primary') + '" href="' + href + '">' + label + '</a>';
}

function actions() {
  return '<div class="cp-actions">' + Array.prototype.join.call(arguments, '') + '</div>';
}

function pageHero(o) {
  const art = o.art ? '<div class="x-hero-art">' + o.art + '</div>' : '';
  return '<section class="x-hero"><div class="container">' +
    (o.crumb ? crumbs(o.crumb) : '') +
    '<div class="x-hero-grid' + (o.art ? '' : ' x-hero-grid--single') + '">' +
    '<div>' +
    (o.eyebrow ? '<span class="cp-eyebrow">' + esc(o.eyebrow) + '</span>' : '') +
    '<h1 class="cp-title">' + o.title + '</h1>' +
    '<p class="cp-lede">' + o.lede + '</p>' +
    (o.actions || '') +
    '</div>' + art + '</div></div></section>';
}

function headBlock(label, title, sub) {
  return '<div class="cp-head">' +
    (label ? '<span class="cp-eyebrow">' + esc(label) + '</span>' : '') +
    '<h2 class="cp-h2">' + title + '</h2>' +
    (sub ? '<p class="cp-sub">' + sub + '</p>' : '') +
    '</div>';
}

function section(inner, opts) {
  opts = opts || {};
  return '<section class="cp-section' + (opts.cream ? ' cp-section--cream' : '') + '">' +
    (opts.id ? '<span id="' + opts.id + '" aria-hidden="true"></span>' : '') +
    '<div class="container">' + inner + '</div></section>';
}

function cards(items, cols) {
  const gridClass = 'x-grid x-grid--' + (cols || 3);
  return '<div class="' + gridClass + '">' + items.map(function (it) {
    const tag = it.href ? 'a' : 'div';
    const href = it.href ? ' href="' + it.href + '"' : '';
    return '<' + tag + ' class="x-card"' + href + '>' +
      (it.kicker ? '<span class="x-kicker">' + esc(it.kicker) + '</span>' : '') +
      (it.icon ? icon(it.icon) : '') +
      '<h3>' + it.title + '</h3>' +
      '<p>' + it.text + '</p>' +
      (it.href ? '<span class="x-link">' + esc(it.link || 'Learn more') + ' ' + ARROW + '</span>' : '') +
      '</' + tag + '>';
  }).join('') + '</div>';
}

function statRow(items) {
  return '<div class="x-stats">' + items.map(function (it) {
    const val = it[2] ? '<strong data-count="' + it[0] + '">0</strong>' : '<strong>' + it[0] + '</strong>';
    return '<div class="x-stat">' + val + '<span>' + it[1] + '</span></div>';
  }).join('') + '</div>';
}

function steps(items) {
  return '<div class="x-steps">' + items.map(function (it) {
    return '<div class="x-step"><div><h3>' + it[0] + '</h3><p>' + it[1] + '</p></div></div>';
  }).join('') + '</div>';
}

function faq(items) {
  return '<div class="faq-list">' + items.map(function (it) {
    return '<div class="faq-item"><button class="faq-q" type="button" aria-expanded="false">' + it[0] + '</button><div class="faq-a">' + it[1] + '</div></div>';
  }).join('') + '</div>';
}

function ctaBand(o) {
  return '<section class="cta-band section-space-y"><div class="container"><div class="inner reveal">' +
    (o.label ? '<div class="section-label">' + esc(o.label) + '</div>' : '') +
    '<h2>' + o.title + '</h2>' +
    '<p>' + o.text + '</p>' +
    '<div class="cta-actions">' +
    '<a class="btn btn-primary btn-with-icon hvr-arrow" href="' + o.primary[1] + '">' + esc(o.primary[0]) +
    '<span class="btn-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>' +
    (o.secondary ? '<a class="btn btn-primary-outline" href="' + o.secondary[1] + '">' + esc(o.secondary[0]) + '</a>' : '') +
    '</div></div></div></section>';
}

function callout(text) {
  return '<div class="x-callout"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><p>' + text + '</p></div>';
}

function note(text) {
  return '<p class="x-note">' + text + '</p>';
}

function credentialCard(o) {
  return '<div class="x-cred">' +
    '<div class="x-cred-top"><span class="x-cred-brand">TCC <span>CERT+</span></span><span class="x-cred-level">' + esc(o.level) + '</span></div>' +
    '<h3>' + esc(o.title) + '</h3><p class="x-cred-role">' + esc(o.role) + '</p>' +
    '<div class="x-cred-meta">' +
    '<div><span>Credential ID</span><strong>' + esc(o.code) + '</strong></div>' +
    '<div><span>Issued</span><strong>' + esc(o.date) + '</strong></div>' +
    '<div><span>Assessment</span><strong>Rubric-based · Passed</strong></div>' +
    '<div><span>Status</span><strong>Active</strong></div>' +
    '</div>' +
    '<div class="x-cred-foot"><span class="x-cred-id">Record ' + esc(o.code) + '</span><span class="x-cred-qr" aria-hidden="true"></span></div>' +
    '</div>';
}

function sealArt(initials, level, chips) {
  return '<div class="x-orbit" aria-hidden="true"></div><div class="cp-hero-ring">' + seal(initials, level, 'cp-seal--xl') + '</div>' +
    (chips && chips.length ? '<div class="x-hero-badges">' + chips.map(function (c, i) {
      return '<span class="cp-chip cp-chip--' + (i === 0 ? 'tl' : i === 1 ? 'tr' : i === 2 ? 'bl' : 'br') + '">' + c + '</span>';
    }).join('') + '</div>' : '');
}

function phoneMockup() {
  return '<div class="x-phone" aria-hidden="true"><div class="x-phone-screen">' +
    '<div class="x-phone-notch"></div>' +
    '<div class="x-phone-top"><span>9:41</span><span>TCC CERT+</span></div>' +
    '<div class="x-phone-card"><b>Today · 12 min</b><strong>Prompt review drill</strong><small>5 scenarios · 1 retry</small><div class="x-phone-progress"><i></i></div></div>' +
    '<div class="x-phone-card"><b>In progress</b><strong>AI Marketing</strong><small>Practitioner · Module 3</small></div>' +
    '<div class="x-phone-card"><b>Credential</b><strong>AI Foundation</strong><small>Verified · Active</small></div>' +
    '<div class="x-phone-nav"><span>Learn</span><span><b>Practice</b></span><span>Wallet</span></div>' +
    '</div></div>';
}

module.exports = { BASE, EMAIL, esc, ARROW, ICONS, icon, seal, head, header, footer, scripts, shell, crumbs, btn, actions, pageHero, headBlock, section, cards, statRow, steps, faq, ctaBand, callout, note, credentialCard, sealArt, phoneMockup };
