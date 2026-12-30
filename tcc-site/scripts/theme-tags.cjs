/* ============================================================================
 * theme-tags.cjs — the single source of truth for the TCC theme <head> tags.
 *
 * Used by scripts/inject-theme.mjs (the codemod that patches built pages) and
 * by every page generator, so a rebuild can never drop the theme.
 * ==========================================================================*/
'use strict';

const BOOT_MARKER = 'tcc-theme:boot';

const boot = `<!-- ${BOOT_MARKER}: dark-only, applied before first paint -->
    <script>
      (function () {
        var root = document.documentElement;
        root.setAttribute('data-theme', 'dark');
        root.style.colorScheme = 'dark';
        var meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute('name', 'theme-color');
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', '#050505');
      })();
    </script>`;

const colorScheme = '<meta name="color-scheme" content="dark" />';

const ogImage = '<meta property="og:image" content="https://thecodingcompany.io/tcc-og.png" />';
const twitterCard = '<meta name="twitter:card" content="summary_large_image" />';

const cssMain = '/assets/css/tcc-theme.css?v=20261229e';
const cssPages = '/assets/css/tcc-theme-pages.css';
const cssBundle = '/assets/index-bfd4cdcf.css?v=20261229e';
const jsBundle = '/assets/index-9c8563fc.js?v=20261229e';
const cssDesign = '/assets/css/tcc-design-system.css?v=20261227b';
const cssGold = '/assets/css/tcc-gold-theme.css?v=20261229e';
const cssSidebar = '/assets/css/tcc-sidebar.css?v=20261229e';

const cssLinks = `<!-- TCC theme: tokens, shell chrome, diagrams and light-mode overrides -->
    <link rel="stylesheet" href="${cssMain}" />
    <link rel="stylesheet" href="${cssPages}" />
    <link rel="stylesheet" href="${cssDesign}" />
    <link rel="stylesheet" href="${cssGold}" />`;

const jsTheme = '/assets/js/tcc-theme.js';
const jsDesign = '/assets/js/tcc-design-system.js?v=20261227b';
const jsGold = '/assets/js/tcc-gold-theme.js?v=20261221h';
const jsSidebar = '/assets/js/tcc-sidebar.js?v=20261228a';

const sidebarCssComment = '<!-- TCC unified sidebar -->';
const sidebarJsComment = '<!-- TCC unified sidebar: active state, collapse and React rail -->';

function hasSidebar(html) {
  return (
    /<aside\b[^>]*class=["'][^"']*(?:\bsidebar\b|\btcc-sidebar\b|\btcc-site-sidebar\b)[^"']*["']/i.test(html) ||
    /\bid=["']root["']/i.test(html)
  );
}

function stripSidebarAssets(html) {
  return html
    .replace(/[ \t]*<!--\s*TCC unified sidebar[^>]*-->\r?\n?/gi, '')
    .replace(/[ \t]*<link\b[^>]*href=["']\/assets\/css\/tcc-sidebar\.css(?:\?[^"']*)?["'][^>]*>\r?\n?/gi, '')
    .replace(/[ \t]*<script\b[^>]*src=["']\/assets\/js\/tcc-sidebar\.js(?:\?[^"']*)?["'][^>]*>\s*<\/script>\r?\n?/gi, '');
}

function insertBeforeClosingTag(html, closeTag, renderBlock) {
  const lower = html.toLowerCase();
  const at = lower.lastIndexOf(closeTag);
  if (at === -1) return html;
  const lineStart = html.lastIndexOf('\n', at) + 1;
  const prefix = html.slice(lineStart, at);
  if (/^[ \t]*$/.test(prefix)) {
    return html.slice(0, lineStart) + renderBlock(prefix) + html.slice(lineStart);
  }
  return html.slice(0, at) + renderBlock('') + html.slice(at);
}

/**
 * Put the unified sidebar stylesheet last in <head> and behaviour script last
 * before </body> on every page that has a sidebar (static or React). No-op on
 * pages without a sidebar. Idempotent.
 */
function withSidebarAssets(html) {
  if (!hasSidebar(html)) return html;
  let next = stripSidebarAssets(html);
  next = insertBeforeClosingTag(next, '</head>', (pad) =>
    `${pad}${sidebarCssComment}\n${pad}<link rel="stylesheet" href="${cssSidebar}" />\n`
  );
  next = insertBeforeClosingTag(next, '</body>', (pad) =>
    `${pad}${sidebarJsComment}\n${pad}<script src="${jsSidebar}"></script>\n`
  );
  return next;
}

/**
 * Disable scroll/reveal animations globally and keep all reveal-targeted
 * content visible. Emitted as a real <style> element (never raw text in <head>,
 * which browsers render as visible page text).
 */
const motionOverrideId = 'tcc-no-motion-override';
const motionOverrideCss = `/* TCC: disable scroll/reveal animations globally and keep content visible */
html { scroll-behavior: auto !important; }
.tcc-ds-reveal-pending, .tcc-ds-reveal-in,
.tcc-pj-reveal-pending, .tcc-pj-reveal-in,
.assess-reveal-pending, .assess-reveal-in,
.reveal-pending, .reveal-in, .reveal,
[data-aos] {
  opacity: 1 !important;
  visibility: visible !important;
  transform: none !important;
  translate: none !important;
  scale: 1 !important;
  transition: none !important;
  animation: none !important;
}`;

/**
 * Remove leaked raw CSS text and/or any previous motion-override <style> block.
 */
function stripMotionOverride(html) {
  let next = html.replace(
    /[ \t]*<style[^>]*id=["']tcc-no-motion-override["'][^>]*>[\s\S]*?<\/style>[ \t]*\r?\n?/gi,
    ''
  );
  next = next.replace(
    /[ \t]*\/\*\s*──\s*TCC:\s*disable all scroll\/reveal animations globally\s*──\s*\*\/[\s\S]*?\.reveal-pending,\s*\.reveal-in\s*\{[\s\S]*?\}\s*(?:\r?\n)?/g,
    ''
  );
  return next;
}

function withMotionOverride(html) {
  let next = stripMotionOverride(html);
  if (next.toLowerCase().indexOf('</head>') === -1) return next;
  next = insertBeforeClosingTag(next, '</head>', (pad) =>
    `${pad}<style id="${motionOverrideId}">\n${motionOverrideCss}\n${pad}</style>\n`
  );
  return next;
}

const jsTag = `<!-- TCC theme: toggle, persistence and cross-tab sync -->
    <script src="${jsTheme}" defer></script>
    <!-- TCC design system: connected-dot rail, reveal and card motion -->
    <script src="${jsDesign}" defer></script>
    <!-- TCC gold theme: live counter, course filters and gold constellation motion -->
    <script src="${jsGold}" defer></script>`;

/**
 * Insert the theme head tags into a complete HTML document string.
 * Idempotent: pieces already present are left untouched.
 */
function withTheme(html) {
  // Normalize theme and shared-asset cache versions.
  html = html
    .replace(/\/assets\/css\/tcc-design-system\.css(?:\?v=[^"'\s>]*)?/g, cssDesign)
    .replace(/\/assets\/js\/tcc-design-system\.js(?:\?v=[^"'\s>]*)?/g, jsDesign)
    .replace(/\/assets\/css\/tcc-theme\.css(?:\?v=[^"'\s>]*)?/g, cssMain)
    .replace(/\/assets\/css\/tcc-gold-theme\.css(?:\?v=[^"'\s>]*)?/g, cssGold)
    .replace(/\/assets\/css\/tcc-sidebar\.css(?:\?v=[^"'\s>]*)?/g, cssSidebar)
    .replace(/\/assets\/index-bfd4cdcf\.css(?:\?v=[^"'\s>]*)?/g, cssBundle)
    .replace(/\/assets\/index-9c8563fc\.js(?:\?v=[^"'\s>]*)?/g, jsBundle)
    .replace(/<meta name="theme-color" content="(?:#000000|#0B0D12)"\s*\/?\s*>/gi, '<meta name="theme-color" content="#050505" />');

  if (!html.includes(BOOT_MARKER)) {
    const vp = /<meta[^>]*name=["']viewport["'][^>]*>/i.exec(html);
    if (vp) {
      const at = vp.index + vp[0].length;
      html = html.slice(0, at) + '\n    ' + boot + html.slice(at);
    }
  }

  if (!/<meta[^>]*name=["']color-scheme["']/i.test(html)) {
    const vp = /<meta[^>]*name=["']viewport["'][^>]*>/i.exec(html);
    const at = vp ? vp.index + vp[0].length : 0;
    html = html.slice(0, at) + '\n    ' + colorScheme + html.slice(at);
  }

  if (!/property="og:image"/i.test(html)) {
    const vp = /<meta[^>]*name=["']viewport["'][^>]*>/i.exec(html);
    const at = vp ? vp.index + vp[0].length : 0;
    html = html.slice(0, at) + '\n    ' + ogImage + html.slice(at);
  }

  if (!/name="twitter:card"/i.test(html)) {
    const vp = /<meta[^>]*name=["']viewport["'][^>]*>/i.exec(html);
    const at = vp ? vp.index + vp[0].length : 0;
    html = html.slice(0, at) + '\n    ' + twitterCard + html.slice(at);
  }

  const needMain = !html.includes(cssMain);
  const needPages = !html.includes(cssPages);
  const needDesign = !html.includes('/assets/css/tcc-design-system.css');
  if (needMain || needPages || needDesign) {
    const headClose = html.toLowerCase().indexOf('</head>');
    if (headClose !== -1) {
      const links = [];
      if (needMain) links.push(`<link rel="stylesheet" href="${cssMain}" />`);
      if (needPages) links.push(`<link rel="stylesheet" href="${cssPages}" />`);
      if (needDesign) links.push(`<link rel="stylesheet" href="${cssDesign}" />`);
      const block = `<!-- TCC theme: tokens, shell chrome, diagrams and light-mode overrides -->\n    ${links.join('\n    ')}`;
      html = html.slice(0, headClose) + block + '\n  ' + html.slice(headClose);
    }
  }

  if (!html.includes('/assets/css/tcc-gold-theme.css')) {
    const headClose = html.toLowerCase().indexOf('</head>');
    if (headClose !== -1) {
      const block = `<!-- TCC gold theme: complete-site golden palette, course covers, hero motion and live counter -->\n    <link rel="stylesheet" href="${cssGold}" />`;
      html = html.slice(0, headClose) + block + '\n  ' + html.slice(headClose);
    }
  }

  const needJsDesign = !html.includes(jsDesign);
  if (!html.includes(jsTheme) || needJsDesign) {
    const bodyClose = html.toLowerCase().lastIndexOf('</body>');
    if (bodyClose !== -1) {
      const tags = [];
      if (!html.includes(jsTheme)) tags.push(`<script src="${jsTheme}" defer></script>`);
      if (needJsDesign) tags.push(`<script src="${jsDesign}" defer></script>`);
      const comment = !html.includes(jsTheme)
        ? '<!-- TCC theme: toggle, persistence and cross-tab sync -->'
        : '<!-- TCC design system: connected-dot rail, reveal and card motion -->';
      const block = `${comment}\n    ${tags.join('\n    ')}`;
      html = html.slice(0, bodyClose) + '    ' + block + '\n  ' + html.slice(bodyClose);
    }
  }

  if (!html.includes('/assets/js/tcc-gold-theme.js')) {
    const bodyClose = html.toLowerCase().lastIndexOf('</body>');
    if (bodyClose !== -1) {
      const block = `<!-- TCC gold theme: live counter, course filters and gold constellation motion -->\n    <script src="${jsGold}" defer></script>`;
      html = html.slice(0, bodyClose) + '    ' + block + '\n  ' + html.slice(bodyClose);
    }
  }

  return withMotionOverride(withSidebarAssets(html));
}

module.exports = {
  BOOT_MARKER,
  boot,
  colorScheme,
  cssMain,
  cssPages,
  cssDesign,
  cssGold,
  cssBundle,
  jsBundle,
  cssLinks,
  jsTheme,
  jsDesign,
  jsGold,
  jsTag,
  cssSidebar,
  jsSidebar,
  hasSidebar,
  withSidebarAssets,
  withMotionOverride,
  motionOverrideId,
  motionOverrideCss,
  withTheme,
};
