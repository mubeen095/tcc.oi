const r = require('../_resume');

function schemaError(err) {
  return err && (err.code === '42P01' || /relation .* does not exist/i.test(String(err.message || '')));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'PUT') return r.json(res, 405, { error: 'Method not allowed' });

  const member = await r.getSessionMember(req);
  if (!member) {
    return r.json(res, 401, { error: 'Not signed in', meta: r.templates.publicMeta() });
  }

  try {
    if (req.method === 'GET') {
      const state = await r.getMemberState(member);
      return r.json(res, 200, { ok: true, ...state, meta: r.templates.publicMeta() });
    }

    let body;
    try { body = await r.readJson(req); } catch (_) { return r.json(res, 400, { error: 'Invalid JSON' }); }
    const draft = await r.saveDraft(member, body);
    const certificates = await r.getMemberCertificates(member);
    const check = r.dataUtil.portfolioCheck(draft.data, certificates);
    return r.json(res, 200, { ok: true, draft, check, certificates });
  } catch (err) {
    if (schemaError(err)) {
      return r.json(res, 503, {
        error: 'Portfolio storage is not ready. Run npm run db:setup:resume and npm run db:setup:lms on the production database.',
        code: 'schema_missing',
      });
    }
    return r.json(res, 500, { error: 'Could not load or save your portfolio draft.' });
  }
};
