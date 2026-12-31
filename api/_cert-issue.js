const {
  sql, safeText, publicId, verificationHash, audit, ISSUER, publicCertificate,
} = require('./_lms');
const { queueAndAnchor } = require('./_chain-store');

function chainStatus(result) {
  if (!result || result.reason === 'chain disabled') return 'disabled';
  if (result.ok && !result.queued) return 'anchored';
  return 'pending';
}

/**
 * Issue a TCC certificate from verified eligibility data.
 * Source of truth is tcc_certificates; public verification reads only this table.
 * Idempotent by (member, course, certificate title, issue date) while active.
 */
async function issueCertificateRecord(input, actor) {
  const recipientName = safeText(input.recipient_name || input.name, 160);
  const courseTitle = safeText(input.course_title || input.course, 160);
  const certificateTitle = safeText(input.certificate_title || `${courseTitle} Certificate`, 160);
  const recipientEmail = safeText(input.recipient_email || input.email, 254).toLowerCase() || null;
  if (!recipientName || !courseTitle) {
    return { status: 400, body: { error: 'recipient_name and course_title are required' } };
  }

  const issueDate = safeText(input.issue_date, 20) || new Date().toISOString().slice(0, 10);
  const expiryDate = safeText(input.expiry_date, 20) || null;
  const finalScore = input.final_score == null || input.final_score === '' ? null : Number(input.final_score);
  if (finalScore != null && !Number.isFinite(finalScore)) {
    return { status: 400, body: { error: 'final_score must be a number' } };
  }

  const existing = await sql`
    SELECT id, public_id, recipient_name, recipient_email, course_title, certificate_title,
           issuer_name, issue_date, expiry_date, status, final_score
    FROM tcc_certificates
    WHERE LOWER(recipient_email) IS NOT DISTINCT FROM ${recipientEmail}
      AND recipient_name = ${recipientName}
      AND course_title = ${courseTitle}
      AND certificate_title = ${certificateTitle}
      AND issue_date = ${issueDate}::date
      AND status IN ('active', 'issued')
    ORDER BY created_at DESC
    LIMIT 1
  `;
  if (existing.rows[0]) {
    const chain = await queueAndAnchor(existing.rows[0], { inline: false });
    return { status: 200, body: { ok: true, certificate: publicCertificate(existing.rows[0]), idempotent: true, chain_status: chainStatus(chain) } };
  }

  const issuerName = safeText(input.issuer_name, 120) || ISSUER;
  for (let i = 0; i < 5; i += 1) {
    const pid = publicId();
    const hash = verificationHash({ pid, recipientName, courseTitle, certificateTitle, issueDate, issuer: issuerName });
    try {
      const { rows } = await sql`
        INSERT INTO tcc_certificates (
          public_id, member_id, course_id, template_id, exam_attempt_id,
          recipient_name, recipient_email, course_title, certificate_title, issuer_name,
          issue_date, expiry_date, final_score, status, verification_hash, pdf_url, metadata, issued_by
        ) VALUES (
          ${pid}, ${input.member_id || null}, ${input.course_id || null}, ${input.template_id || null},
          ${input.exam_attempt_id || null}, ${recipientName}, ${recipientEmail}, ${courseTitle},
          ${certificateTitle}, ${issuerName}, ${issueDate}::date,
          ${expiryDate ? expiryDate : null}::date, ${finalScore}, 'active', ${hash},
          ${safeText(input.pdf_url, 500) || null}, ${JSON.stringify(input.metadata || {})}::jsonb,
          ${actor && actor.id ? actor.id : null}
        )
        RETURNING id, public_id, recipient_name, course_title, certificate_title, issuer_name,
                  issue_date, expiry_date, status, final_score
      `;
      const row = rows[0];
      await sql`
        INSERT INTO tcc_certificate_status_history (certificate_id, old_status, new_status, reason, actor_member_id)
        VALUES (${row.id}, NULL, 'active', ${safeText(input.reason || 'issued after verified eligibility', 240)}, ${actor && actor.id ? actor.id : null})
      `;
      await audit({
        actorMemberId: actor && actor.id ? actor.id : null,
        actorRole: actor && actor.role ? actor.role : 'service',
        action: 'certificate.issue.eligibility',
        targetType: 'certificate',
        targetId: row.public_id,
        details: { course_title: courseTitle, member_id: input.member_id || null, exam_attempt_id: input.exam_attempt_id || null },
      });
      const chain = await queueAndAnchor(row, { inline: process.env.CHAIN_ANCHOR_INLINE !== '0' });
      return {
        status: 201,
        body: {
          ok: true,
          certificate: publicCertificate(row),
          chain_status: chainStatus(chain),
        },
      };
    } catch (e) {
      if (i === 4) throw e;
    }
  }
  return { status: 500, body: { error: 'Failed to issue certificate' } };
}

module.exports = { issueCertificateRecord };
