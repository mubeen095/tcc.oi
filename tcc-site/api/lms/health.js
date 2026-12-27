const { json, requireAdmin, verifySignedRequest } = require('../_lms');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  const service = await verifySignedRequest(req, '');
  if (!service) {
    const admin = await requireAdmin(req, res);
    if (!admin) return;
  }
  return json(res, 200, {
    ok: true,
    service,
    components: {
      tcc_site: 'ok',
      tcc_db: process.env.POSTGRES_URL ? 'configured' : 'not_configured',
      moodle: process.env.MOODLE_BASE_URL ? 'configured' : 'not_configured',
      moodle_ws_token: process.env.MOODLE_WS_TOKEN ? 'configured' : 'not_configured',
      lms_service_token: process.env.TCC_LMS_SERVICE_TOKEN ? 'configured' : 'not_configured',
      evidence_storage: process.env.R2_BUCKET ? 'configured' : 'not_configured',
    },
    notes: [
      'Moodle must be deployed separately (VPS/Docker).',
      'Run npm run db:setup:lms before certificate/admin operations.',
      'No privileged tokens are exposed to the browser.',
    ],
  });
};
