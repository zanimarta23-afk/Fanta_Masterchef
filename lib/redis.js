const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function call(path, body) {
  const r = await fetch(URL_ + path, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error('redis ' + r.status);
  return r.json();
}
exports.cmd = async (...args) => {
  const j = await call('', args);
  if (j.error) throw new Error(j.error);
  return j.result;
};
exports.pipe = async (cmds) =>
  (await call('/pipeline', cmds)).map((x) => {
    if (x.error) throw new Error(x.error);
    return x.result;
  });
