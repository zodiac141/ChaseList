import pg from 'pg';

export const SOURCES = ['hero', 'how-it-works', 'final-cta', 'pricing'];
export const TIERS = ['none', 'Solo', 'Firm'];
export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Vercel's Neon integration sets DATABASE_URL (older setups use POSTGRES_URL).
const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;

let pool;
export function getPool() {
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set. Connect a Neon database to this Vercel project.');
  }
  if (!pool) pool = new pg.Pool({ connectionString, max: 3, idleTimeoutMillis: 10000 });
  return pool;
}

// The database itself also enforces the rules, so bad rows can't get in by any path.
let schemaReady;
export function ensureSchema() {
  schemaReady ??= getPool().query(`
    CREATE TABLE IF NOT EXISTS leads (
      id          BIGSERIAL PRIMARY KEY,
      email       TEXT NOT NULL CHECK (char_length(email) BETWEEN 6 AND 254
                                       AND email = lower(email)
                                       AND email ~ '^[^@[:space:]]+@[^@[:space:]]+\\.[^@[:space:]]+$'),
      source      TEXT NOT NULL CHECK (source IN ('hero', 'how-it-works', 'final-cta', 'pricing')),
      tier        TEXT NOT NULL DEFAULT 'none' CHECK (tier IN ('none', 'Solo', 'Firm')),
      ip_hash     TEXT,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (email, tier)
    );
    CREATE INDEX IF NOT EXISTS leads_ip_recent ON leads (ip_hash, created_at);
  `).catch((err) => { schemaReady = undefined; throw err; });
  return schemaReady;
}
