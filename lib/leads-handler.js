// POST /api/leads — stores one founding-list signup.
// Used by the Vercel function (api/leads.js) and by the local test server (server.js).
// There is deliberately no way to read, update or delete leads over HTTP.
import { createHash } from 'node:crypto';
import { getPool, ensureSchema, SOURCES, TIERS, EMAIL_RE } from './db.js';

const WINDOW_MIN = 10;
const MAX_PER_WINDOW = 8;
const MAX_BODY_BYTES = 2048;

function clientIp(req) {
  const h = req.headers;
  return String(h['x-real-ip'] || (h['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress || '').trim();
}

// Only a salted hash of the IP is stored, for rate limiting; never the address itself.
function ipHash(ip) {
  const salt = process.env.IP_HASH_SALT || 'chaselist-founding-list';
  return createHash('sha256').update(salt + ip).digest('hex').slice(0, 32);
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { ok: false, error: 'method_not_allowed' });
  }
  if (Number(req.headers['content-length'] || 0) > MAX_BODY_BYTES) {
    return send(res, 413, { ok: false, error: 'too_large' });
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; // Vercel throws on bad JSON here
  } catch {
    return send(res, 400, { ok: false, error: 'bad_request' });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return send(res, 400, { ok: false, error: 'bad_request' });
  }

  // Honeypot: bots fill the hidden "website" field. Pretend success, store nothing.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return send(res, 201, { ok: true });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const source = typeof body.source === 'string' ? body.source : '';
  const tier = typeof body.tier === 'string' && body.tier ? body.tier : 'none';
  if (email.length < 6 || email.length > 254 || !EMAIL_RE.test(email)) {
    return send(res, 400, { ok: false, error: 'invalid_email' });
  }
  if (!SOURCES.includes(source) || !TIERS.includes(tier)) {
    return send(res, 400, { ok: false, error: 'invalid_field' });
  }

  try {
    await ensureSchema();
    const db = getPool();
    const hash = ipHash(clientIp(req));
    const { rows } = await db.query(
      `SELECT count(*)::int AS n FROM leads WHERE ip_hash = $1 AND created_at > now() - make_interval(mins => $2)`,
      [hash, WINDOW_MIN]
    );
    if (rows[0].n >= MAX_PER_WINDOW) {
      return send(res, 429, { ok: false, error: 'rate_limited' });
    }
    // Same email + same tier twice is stored once; still reported as success.
    await db.query(
      `INSERT INTO leads (email, source, tier, ip_hash) VALUES ($1, $2, $3, $4)
       ON CONFLICT (email, tier) DO NOTHING`,
      [email, source, tier, hash]
    );
    return send(res, 201, { ok: true });
  } catch (err) {
    console.error('lead insert failed:', err.message);
    return send(res, 500, { ok: false, error: 'server_error' });
  }
}
