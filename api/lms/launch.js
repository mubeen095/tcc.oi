const { sql, json, getSessionMember, safeText } = require('../_lms');

function baseUrl() {
  return String(process.env.MOODLE_BASE_URL || process.env.TCC_LMS_URL || '').replace(/\/+$/, '');
}

function targetForMember() {
  const base = baseUrl();
  if (!base) {
    // VPS not connected yet: keep the member on-site with a clear status page.
    return '/lms/?status=coming-soon';
  }
  // OIDC path is the preferred SSO entry; when OIDC is not configured Moodle
  // still shows a login page on the same host. The TCC account email is the
  // join key (tcc_member_id profile field / sync mapping).
  const provider = safeText(process.env.MOODLE_OIDC_ISSUER || '', 20);
  if (provider) return `${base}/auth/oidc/`;
  return `${base}/login/index.php`;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return json(res, 405, { error: 'Method not allowed' });
  }

  const member = await getSessionMember(req);
  if (!member) {
    const next = encodeURIComponent('/api/lms/launch');
    res.statusCode = 302;
    res.setHeader('Location', `/login/?next=${next}`);
    res.setHeader('Cache-Control', 'no-store');
    res.end();
    return;
  }

  // Best-effort: record that the member launched LMS (no secrets, no PII beyond member_id).
  try {
    await sql`
      INSERT INTO tcc_audit_logs (actor_member_id, actor_role, action, target_type, target_id, details)
      VALUES (${member.id}, ${member.role || 'member'}, 'lms.launch', 'member', ${String(member.id)}, ${JSON.stringify({ destination: baseUrl() })}::jsonb)
    `;
  } catch (_) {
    // Audit table may not exist in local/mock mode.
  }

  const url = targetForMember();
  res.statusCode = 302;
  res.setHeader('Location', url);
  res.setHeader('Cache-Control', 'no-store');
  res.end();
};
