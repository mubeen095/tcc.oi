const r = require('../_resume');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return r.json(res, 405, { error: 'Method not allowed' });
  const member = await r.getSessionMember(req);
  if (!member) return r.json(res, 401, { error: 'Not signed in' });

  let body;
  try { body = await r.readJson(req); } catch (_) { return r.json(res, 400, { error: 'Invalid JSON' }); }

  try {
    const data = r.dataUtil.sanitizeData(body.data);
    const config = r.templates.sanitizeConfig(body.config);
    const certificates = await r.getMemberCertificates(member);
    const rendered = r.renderPortfolio({
      portfolio: { slug: '', data, config, certificates },
      preview: true,
      origin: r.siteOrigin(req),
    });
    const check = r.dataUtil.portfolioCheck(data, certificates);
    return r.json(res, 200, { ok: true, html: rendered.html, check, certificates });
  } catch (_) {
    return r.json(res, 500, { error: 'Could not build the preview.' });
  }
};
