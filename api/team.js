const { cmd, pipe } = require('../lib/redis');
const { isAdmin, okPhoto } = require('../lib/auth');

const TEAM_MAX = 5;

module.exports = async (req, res) => {
  const admin = isAdmin(req);
  if (req.method === 'DELETE') {
    if (!admin) return res.status(403).json({ error: 'no' });
    await cmd('HDEL', 'fanta:teams', String(req.query.id || ''));
    return res.status(200).json({ ok: true });
  }
  if (req.method !== 'POST') return res.status(405).end();

  const { id, tok, data } = req.body || {};
  if (!/^[a-z0-9]{8,40}$/i.test(id || '') || !/^[a-z0-9]{8,64}$/i.test(tok || '') || !data)
    return res.status(400).json({ error: 'bad' });

  const [gRaw, curRaw] = await pipe([['GET', 'fanta:game'], ['HGET', 'fanta:teams', id]]);
  const game = gRaw ? JSON.parse(gRaw) : { open: true, cs: [] };
  const cs = game.cs || [];
  const old = curRaw ? JSON.parse(curRaw) : null;
  if (old && old.tok !== tok && !admin) return res.status(403).json({ error: 'owner' });
  const photo = okPhoto(data.photo, 60000) ? data.photo : '';

  let doc;
  if (!old) {
    if (!game.open) return res.status(403).json({ error: 'closed' });
    const need = Math.min(TEAM_MAX, cs.length);
    const ids = (Array.isArray(data.ids) ? data.ids : []).filter(
      (x, i, a) => a.indexOf(x) === i && cs.some((c) => c.id === x));
    const name = String(data.name || '').trim().slice(0, 30);
    if (!name || ids.length !== need || !ids.includes(data.cap))
      return res.status(400).json({ error: 'invalid' });
    doc = { name, ids, cap: data.cap, rep: [], t: Date.now(), photo, tok };
  } else {
    // dopo la conferma la squadra e fissa: cambiano solo la foto e i ripescaggi (una volta)
    doc = { ...old, photo };
    if (!(old.rep || []).length && Array.isArray(data.rep) && data.rep.length === 2) {
      const out = new Set(cs.filter((c) => c.o).map((c) => c.id));
      const [a, b] = data.rep;
      const valid = a !== b && [a, b].every(
        (x) => cs.some((c) => c.id === x) && !out.has(x) && !old.ids.includes(x));
      if (old.ids.every((x) => out.has(x)) && valid) doc.rep = [a, b];
    }
  }
  await cmd('HSET', 'fanta:teams', id, JSON.stringify(doc));
  res.status(200).json({ ok: true });
};
