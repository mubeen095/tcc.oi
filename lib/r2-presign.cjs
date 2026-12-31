/* Minimal AWS SigV4 presigner for S3-compatible private object storage
 * (Cloudflare R2 by default, or MinIO / any S3 endpoint via R2_ENDPOINT).
 * Zero dependencies. Generates short-TTL signed URLs for private objects;
 * never returns bucket credentials to the browser. */
'use strict';

const crypto = require('crypto');

function hmac(key, data) {
  return crypto.createHmac('sha256', key).update(data).digest();
}

function sha256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function amzDate(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function r2Configured(env = process.env) {
  return Boolean(
    (env.R2_ENDPOINT || env.R2_ACCOUNT_ID) && env.R2_ACCESS_KEY_ID &&
    env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET
  );
}

function presignR2({ method = 'GET', key, expiresSeconds = 300, contentType = '', env = process.env }) {
  if (!r2Configured(env)) throw new Error('R2 storage is not configured');
  const account = String(env.R2_ACCOUNT_ID).trim();
  const bucket = String(env.R2_BUCKET).trim();
  const accessKey = String(env.R2_ACCESS_KEY_ID).trim();
  const secretKey = String(env.R2_SECRET_ACCESS_KEY).trim();
  const endpoint = String(env.R2_ENDPOINT || '').trim();
  const origin = endpoint
    ? new URL(endpoint).origin
    : `https://${account}.r2.cloudflarestorage.com`;
  const host = new URL(origin).host;
  const region = String(env.R2_REGION || 'auto').trim();
  const service = 's3';
  const now = new Date();
  const stamp = amzDate(now);
  const dateStamp = stamp.slice(0, 8);
  const expires = Math.max(30, Math.min(900, Math.trunc(Number(expiresSeconds) || 300)));
  const safeKey = String(key || '').replace(/^\/+/, '');
  if (!safeKey || safeKey.includes('..') || safeKey.includes('?') || safeKey.includes('#')) {
    throw new Error('Invalid object key');
  }

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const canonicalUri = '/' + encodeURIComponent(bucket) + '/' + safeKey.split('/').map(encodeURIComponent).join('/');
  const signedHeaders = 'host';
  const params = new URLSearchParams({
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${accessKey}/${credentialScope}`,
    'X-Amz-Date': stamp,
    'X-Amz-Expires': String(expires),
    'X-Amz-SignedHeaders': signedHeaders,
  });
  if (method.toUpperCase() === 'PUT' && contentType) {
    params.set('X-Amz-SignedHeaders', 'content-type;host');
  }

  const canonicalQuery = [...params.entries()].sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  const canonicalHeaders = method.toUpperCase() === 'PUT' && contentType
    ? `content-type:${contentType.trim()}\nhost:${host}\n`
    : `host:${host}\n`;

  const canonicalRequest = [
    method.toUpperCase(),
    canonicalUri,
    canonicalQuery,
    canonicalHeaders,
    signedHeaders,
    sha256(''),
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    stamp,
    credentialScope,
    sha256(canonicalRequest),
  ].join('\n');

  const kDate = hmac(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  const url = new URL(`${origin}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`);
  return { url: url.toString(), key: safeKey, expiresSeconds: expires, host };
}

module.exports = { r2Configured, presignR2 };
