const r = require('../_resume');

function schemaError(err) {
  return err && (err.code === '42P01' || /relation .* does not exist/i.test(String(err.message || '')));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return r.json(res, 405, { error: 'Method not allowed' });
  const member = await r.getSessionMember(req);
  if (!member) return r.json(res, 401, { error: 'Not signed in' });

  let body;
  try { body = await r.readJson(req); } catch (_) { return r.json(res, 400, { error: 'Invalid JSON' }); }
  const action = String(body.action || 'publish').trim().toLowerCase();

  try {
    if (action === 'publish') {
      const result = await r.publishPortfolio(member, body);
      return r.json(res, 200, result);
    }
    if (action === 'unpublish') {
      return r.json(res, 200, await r.unpublishPortfolio(member));
    }
    if (action === 'restore') {
      return r.json(res, 200, await r.restoreRevision(member, body.revision_id || body.id));
    }
    return r.json(res, 400, { error: `Unknown action: ${action}` });
  } catch (err) {
    if (err instanceof r.HttpError) return r.json(res, err.status, { error: err.message });
    if (schemaError(err)) {
      return r.json(res, 503, {
        error: 'Portfolio storage is not ready. Run npm run db:setup:resume on the production database.',
        code: 'schema_missing',
      });
    }
    return r.json(res, 500, { error: 'Could not update your portfolio.' });
  }
};
