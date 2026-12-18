// Sends a signup to the ChaseList server (POST /api/leads), which stores it in Postgres.
export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function saveLead({ email, source, tier, website = '' }) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, source, tier: tier || 'none', website }),
      signal: ctrl.signal,
    });
    if (res.status === 429) throw Object.assign(new Error('rate_limited'), { code: 'rate_limited' });
    if (!res.ok) throw new Error(`Save failed (${res.status})`);
  } finally {
    clearTimeout(timer);
  }
}
