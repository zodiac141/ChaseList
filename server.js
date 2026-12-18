// Local server for development and testing only. On Vercel, dist/ is served as static files
// and api/leads.js runs as a serverless function; this file mimics that setup.
//   DATABASE_URL=postgres://... npm run serve
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import leadsHandler from './lib/leads-handler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.disable('x-powered-by');

// Hand the raw body to the handler as a string, as Vercel does before parsing.
app.all('/api/leads', (req, res) => {
  let data = '';
  req.setEncoding('utf8');
  req.on('data', (c) => { if (data.length < 8192) data += c; });
  req.on('end', () => { req.body = data || undefined; leadsHandler(req, res); });
});
app.all('/api/*', (req, res) => res.status(404).json({ ok: false, error: 'not_found' }));

const dist = path.join(__dirname, 'dist');
app.use(express.static(dist));
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));

app.listen(PORT, () => console.log(`ChaseList (local) on http://localhost:${PORT}`));
