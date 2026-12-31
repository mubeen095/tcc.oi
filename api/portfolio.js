const crypto = require('crypto');
const r = require('./_resume');

function extractSlug(req) {
  const q = req.query && typeof req.query === 'object' ? req.query : {};
  if (q.slug) return String(Array.isArray(q.slug) ? q.slug[0] : q.slug);
  const url = String(req.url || '');
  const pathOnly = url.split('?')[0];
  const m = /^\/api\/portfolio\/([^/]+)\/?$/.exec(pathOnly);
  if (!m) return '';
  try {
    return decodeURIComponent(m[1]);
  } catch (_) {
    return '';
  }
}

function scriptHash(html) {
  const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  if (!m) return '';
  return crypto.createHash('sha256').update(m[1], 'utf8').digest('base64');
}

function sendHtml(req, res, status, html, { noindex = false } = {}) {
  const hash = scriptHash(html);
  const csp = [
    "default-src 'none'",
    "style-src 'self' 'unsafe-inline'",
    `script-src ${hash ? `'sha256-${hash}'` : "'none'"}`,
    "img-src 'self' data:",
    "font-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join('; ');
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Security-Policy', csp);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', status === 200 ? 'public, max-age=0, must-revalidate' : 'no-store');
  if (noindex) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (req.method === 'HEAD') return res.end();
  return res.end(html);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET, HEAD');
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }
  const origin = r.siteOrigin(req);
  const slug = extractSlug(req);
  if (!slug) return sendHtml(req, res, 404, r.renderPortfolioNotFound(origin), { noindex: true });

  try {
    const portfolio = await r.getPublishedPortfolio(slug);
    if (!portfolio) return sendHtml(req, res, 404, r.renderPortfolioNotFound(origin), { noindex: true });
    const rendered = r.renderPortfolio({ portfolio, preview: false, origin });
    return sendHtml(req, res, 200, rendered.html, { noindex: rendered.noindex });
  } catch (_) {
    const html = r.renderPortfolioNotFound(origin);
    return sendHtml(req, res, 503, html, { noindex: true });
  }
};
