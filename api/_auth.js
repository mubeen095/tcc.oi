const crypto = require('crypto');

const PASS = (pass, salt) => crypto.scryptSync(String(pass), salt, 64).toString('hex');
const genSalt = () => crypto.randomBytes(16).toString('hex');
const verifyPassword = (pass, stored) => {
  if (!stored || !stored.password_hash) return false;
  const [salt, hash] = String(stored.password_hash).split(':');
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(String(pass), salt, 64).toString('hex');
  const expected = Buffer.from(hash, 'hex');
  const actual = Buffer.from(candidate, 'hex');
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
};

module.exports = { PASS, genSalt, verifyPassword };