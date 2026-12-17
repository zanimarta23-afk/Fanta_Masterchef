const crypto = require('crypto');

exports.isAdmin = (req) => {
  const pw = process.env.ADMIN_PASSWORD || '';
  const h = String(req.headers['x-admin'] || '');
  if (!pw || !h) return false;
  const a = Buffer.from(h), b = Buffer.from(pw);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
exports.okPhoto = (p, max) =>
  typeof p === 'string' && p.length < max && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p);
