/* Shared HMAC-SHA256 signer for TCC service-to-server requests.
 * Signature = hex(HMAC_SHA256(secret, METHOD \n PATH \n TIMESTAMP \n SHA256(rawBody)))
 * Usage in Node: const { signedHeaders } = require('./scripts/tcc-service-sign.cjs');
 */
'use strict';

const crypto = require('crypto');

function signedHeaders({ method = 'GET', path = '/api/lms/health', body = '', token = process.env.TCC_LMS_SERVICE_TOKEN || '', timestamp = Date.now() }) {
  if (!token) throw new Error('TCC_LMS_SERVICE_TOKEN is required');
  const ts = String(timestamp);
  const bodyHash = crypto.createHash('sha256').update(String(body)).digest('hex');
  const signature = crypto
    .createHmac('sha256', token)
    .update(`${String(method).toUpperCase()}\n${path}\n${ts}\n${bodyHash}`)
    .digest('hex');
  return {
    'Content-Type': 'application/json',
    'x-tcc-service-token': token,
    'x-tcc-timestamp': ts,
    'x-tcc-signature': signature,
  };
}

async function callTcc(baseUrl, method, path, payload) {
  const body = payload == null ? '' : JSON.stringify(payload);
  const url = `${String(baseUrl).replace(/\/+$/, '')}${path}`;
  const res = await fetch(url, {
    method,
    headers: signedHeaders({ method, path, body }),
    body: method.toUpperCase() === 'GET' ? undefined : body,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text.slice(0, 500) }; }
  return { status: res.status, ok: res.ok, data };
}

module.exports = { signedHeaders, callTcc };
