const { sql, json, readJson, hashIp, safeText, publicCertificate, audit } = require('../_lms');
const { blockchainView } = require('../_chain-store');

async function lookup(publicId) {
  const { rows } = await sql`
    SELECT id, public_id, recipient_name, course_title, certificate_title, issuer_name, issue_date, expiry_date, status
    FROM tcc_certificates
    WHERE public_id = ${publicId}
    LIMIT 1
  `;
  return rows[0] || null;
}

async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return json(res, 405, { error: 'Method not allowed' });
  }

  let publicId = '';
  if (req.method === 'GET') {
    publicId = safeText((req.query || {}).id || (req.query || {}).certificate_id || '', 80);
  } else {
    let body;
    try { body = await readJson(req); } catch { return json(res, 400, { error: 'Invalid JSON' }); }
    publicId = safeText(body.id || body.certificate_id || body.public_id || '', 80);
  }

  if (!publicId) return json(res, 400, { error: 'certificate_id is required' });
  if (!/^TCC-CERT-[A-Z0-9-]{8,40}$/i.test(publicId)) {
    return json(res, 400, { error: 'Invalid certificate ID format' });
  }
  publicId = publicId.toUpperCase();

  try {
    const row = await lookup(publicId);
    const result = row ? (publicCertificate(row).valid ? 'valid' : publicCertificate(row).status) : 'not_found';

    try {
      await sql`
        INSERT INTO tcc_verification_events (certificate_id, public_id, result, source_ip_hash, user_agent)
        VALUES (${row ? row.id || null : null}, ${publicId}, ${result}, ${hashIp(req)}, ${safeText(req.headers['user-agent'] || '', 255)})
      `;
    } catch (e) {
      // Log table may not exist yet in fresh env; verification should still work.
    }

    if (!row) {
      return json(res, 404, { ok: false, valid: false, status: 'not_found', certificate_id: publicId });
    }

    const cert = publicCertificate(row);
    await audit({
      action: 'certificate.verify.public',
      targetType: 'certificate',
      targetId: publicId,
      details: { result: cert.status },
      ipHash: hashIp(req),
    });
    let blockchain = { enabled: false, anchored: false };
    try { blockchain = await blockchainView(row, { live: true }); } catch { /* chain outage never breaks verification */ }
    return json(res, 200, { ok: true, ...cert, blockchain });
  } catch (e) {
    return json(res, 503, { ok: false, error: 'Verification service unavailable' });
  }
}

module.exports = handler;
