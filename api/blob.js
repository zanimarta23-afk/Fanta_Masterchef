const crypto = require('crypto');
const { cmd } = require('../lib/redis');
const { isAdmin, okPhoto } = require('../lib/auth');

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    const id = String(req.query.id || '');
    if (!/^[a-f0-9]{16}$/.test(id)) return res.status(404).end();
    const d = await cmd('HGET', 'fanta:blobs', id);
    if (!d) return res.status(404).end();
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.status(200).send(Buffer.from(d.split(',')[1], 'base64'));
  }
  if (req.method === 'POST') {
    if (!isAdmin(req)) return res.status(403).json({ error: 'no' });
    const data = req.body && req.body.data;
    if (!okPhoto(data, 250000)) return res.status(400).json({ error: 'bad' });
    const id = crypto.randomBytes(8).toString('hex');
    await cmd('HSET', 'fanta:blobs', id, data);
    return res.status(200).json({ id });
  }
  res.status(405).end();
};
