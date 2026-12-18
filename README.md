# ChaseList — founding-list landing page

A one-page React (Vite) site that collects early-access signups.
Hosting: **Vercel** (free). Database: **Neon Postgres** (free). Domain: your own.

## How signups are stored
- The page posts to `POST /api/leads` (a Vercel function in `api/leads.js`) with `email`, `source` (`hero`, `how-it-works`, `final-cta`, `pricing`) and `tier` (`none`, `Solo`, `Firm`).
- The function validates the email and drops honeypot (bot) submissions silently. It allows 8 signups per visitor per 10 minutes, counted in the database using a salted hash of the IP address, never the address itself.
- The `leads` table is created automatically on the first signup. It enforces the same rules with CHECK constraints, and `(email, tier)` is unique.
- **There is no public read, update or delete.** Only you can see leads: Neon's Tables view, or `npm run leads` with your connection string.

## Deploy (one time)
1. **Vercel:** sign up at vercel.com with GitHub → **Add New → Project** → import this repo → **Deploy** (the defaults are right: framework Vite, build `npm run build`, output `dist`).
2. **Database:** in the project, open **Storage → Create Database → Neon** (free plan) → connect it to the project. This adds `DATABASE_URL`.
3. **Environment variables** (Settings → Environment Variables, all environments):
   - `VITE_SITE_URL` = `https://yourdomain.com` (no trailing slash; used for link previews)
   - `IP_HASH_SALT` = any long random string
4. **Redeploy:** Deployments → ⋯ → Redeploy, so the new variables take effect.
5. **Domain:** Settings → Domains → add `yourdomain.com` and `www.yourdomain.com`, then copy the DNS records Vercel shows into your domain registrar. HTTPS is automatic.

## Commands
| Command | What it does |
|---|---|
| `npm run build` | Build the page into `dist/` |
| `npm run dev` | Vite dev server (run `npm run serve` alongside for `/api`) |
| `npm run serve` | Local stand-in for Vercel: serves `dist/` and `/api/leads` (needs `DATABASE_URL`) |
| `npm run leads` | Print stored signups (needs `DATABASE_URL`) |
| `npm run test:api` | Check the signup endpoint (`BASE_URL`, default `http://localhost:3000`) |
