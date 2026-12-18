// Prints stored signups, newest first.
//   DATABASE_URL="<your Neon connection string>" npm run leads
import { getPool, ensureSchema } from '../lib/db.js';

await ensureSchema();
const db = getPool();
const { rows } = await db.query(
  'SELECT id, email, source, tier, created_at FROM leads ORDER BY created_at DESC LIMIT 200'
);
console.log(`${rows.length} lead(s)`);
console.table(rows.map((r) => ({ ...r, created_at: r.created_at.toISOString() })));
await db.end();
