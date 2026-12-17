const { pipe } = require('../lib/redis');

module.exports = async (req, res) => {
  try {
    const [g, t] = await pipe([['GET', 'fanta:game'], ['HGETALL', 'fanta:teams']]);
    const teams = [];
    for (let i = 0; i < (t || []).length; i += 2) {
      try {
        const d = JSON.parse(t[i + 1]);
        delete d.tok; // il segreto di ogni giocatore non esce mai dal server
        teams.push({ id: t[i], ...d });
      } catch (e) {}
    }
    res.setHeader('Cache-Control', 'public, s-maxage=4, stale-while-revalidate=8');
    res.status(200).json({ game: g ? JSON.parse(g) : null, teams });
  } catch (e) {
    res.status(500).json({ error: 'db' });
  }
};
