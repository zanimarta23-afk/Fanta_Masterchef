const { cmd } = require('../lib/redis');
const { isAdmin } = require('../lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  if (!isAdmin(req)) return res.status(403).json({ error: 'no' });
  const g = req.body && req.body.game;
  if (!g || typeof g !== 'object') return res.status(400).json({ error: 'bad' });
  const s = JSON.stringify(g);
  if (s.length > 400000) return res.status(413).json({ error: 'big' });
  await cmd('SET', 'fanta:game', s);
  res.status(200).json({ ok: true });
};
