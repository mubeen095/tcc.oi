/* Canonical certificate fingerprint shared by issuance, on-chain anchoring,
 * and public verification. Any change to a protected field changes the digest. */
'use strict';

const crypto = require('crypto');

function isoDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

function canonicalRecord(row) {
  return {
    public_id: String(row.public_id || '').trim().toUpperCase(),
    recipient_name: String(row.recipient_name || '').trim(),
    course_name: String(row.course_title ?? row.course_name ?? '').trim(),
    certification_title: String(row.certificate_title ?? row.certification_title ?? '').trim(),
    issuer_name: String(row.issuer_name || 'The Coding Company').trim(),
    issue_date: isoDate(row.issue_date),
    expiry_date: isoDate(row.expiry_date),
  };
}

function canonicalString(row) {
  return JSON.stringify(canonicalRecord(row));
}

function recordDigest(row) {
  return '0x' + crypto.createHash('sha256').update(canonicalString(row)).digest('hex');
}

module.exports = { isoDate, canonicalRecord, canonicalString, recordDigest };
