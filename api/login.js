const { isAdmin } = require('../lib/auth');

module.exports = async (req, res) => {
  const ok = isAdmin(req);
  if (!ok) await new Promise((r) => setTimeout(r, 600));
  res.status(200).json({ ok });
};
