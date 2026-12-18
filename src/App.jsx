import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons.jsx';
import HeroArt from './HeroArt.jsx';
import { saveLead, EMAIL_RE } from './leads.js';

const SUCCESS = "You're on the founding list. You'll get one email from us when early access opens — with your 25 free client checklists already attached to your account. Nothing else lands in your inbox before then.";
const PRIVACY = 'One launch email. No spam, no list-selling — we know whose inbox this is.';

/* ---------- Email capture ---------- */
function LeadForm({ source, tier, idPrefix, autoFocus, buttonLabel = 'Get early access' }) {
  const [email, setEmail] = useState('');
  const [hp, setHp] = useState('');
  const [state, setState] = useState('idle'); // idle | sending | done | error
  const [msg, setMsg] = useState('');
  const inputRef = useRef(null);

  useEffect(() => { if (autoFocus) inputRef.current?.focus(); }, [autoFocus]);

  async function onSubmit(e) {
    e.preventDefault();
    if (state === 'sending') return;
    const value = email.trim().toLowerCase();
    if (!EMAIL_RE.test(value) || value.length < 6 || value.length > 254) {
      setState('error'); setMsg('Please enter a valid email address.');
      inputRef.current?.focus();
      return;
    }
    if (hp) { setState('done'); return; } // honeypot filled: drop silently
    setState('sending'); setMsg('');
    try {
      await saveLead({ email: value, source, tier });
      setState('done');
    } catch (err) {
      setState('error');
      setMsg(err?.code === 'rate_limited'
        ? 'Too many tries from this connection. Please wait a few minutes and try again.'
        : 'Something went wrong saving your email. Please try again in a moment.');
    }
  }

  if (state === 'done') {
    return (
      <div className="success" role="status">
        <Icon name="check" className="icon success-icon" />
        <p>{SUCCESS}</p>
      </div>
    );
  }

  return (
    <form className="lead-form" onSubmit={onSubmit} noValidate>
      <div className="form-row">
        <label htmlFor={`${idPrefix}-email`} className="sr-only">Work email</label>
        <input ref={inputRef} id={`${idPrefix}-email`} name="email" type="email" inputMode="email"
          autoComplete="email" placeholder="you@yourfirm.com" value={email}
          aria-invalid={state === 'error' ? 'true' : undefined}
          aria-describedby={`${idPrefix}-note`}
          onChange={(e) => { setEmail(e.target.value); if (state === 'error') setState('idle'); }} />
        <button className="btn btn-primary" type="submit" disabled={state === 'sending'} aria-busy={state === 'sending'}>
          {state === 'sending' ? 'Saving…' : buttonLabel}
        </button>
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${idPrefix}-website`}>Website</label>
        <input id={`${idPrefix}-website`} name="website" type="text" tabIndex={-1} autoComplete="off"
          value={hp} onChange={(e) => setHp(e.target.value)} />
      </div>
      {state === 'error'
        ? <p className="form-error" role="alert"><Icon name="alert" size={20} />{msg}</p>
        : <p className="small muted" id={`${idPrefix}-note`}>{PRIVACY}</p>}
    </form>
  );
}

/* ---------- Pricing dialog ---------- */
function TierDialog({ tier, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (tier && d && !d.open) { d.showModal(); d.querySelector('input[type=email]')?.focus(); }
    if (!tier && d?.open) d.close();
  }, [tier]);
  return (
    <dialog ref={ref} className="dialog" onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }} aria-labelledby="dlg-title">
      {tier && (
        <div className="dialog-body">
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close">
            <Icon name="x" />
          </button>
          <h3 id="dlg-title">Get early access — {tier.name}</h3>
          <p className="muted">Join the founding list for the {tier.name} plan ({tier.price}/mo). You won't be charged anything today.</p>
          <LeadForm key={tier.name} source="pricing" tier={tier.name} idPrefix={`dlg-${tier.name}`} autoFocus />
        </div>
      )}
    </dialog>
  );
}

/* ---------- Content (verbatim from the brief) ---------- */
const pains = [
  { icon: 'mail', text: <>You've sent the same “just checking in on those W-2s” email five times this week.</> },
  { icon: 'hourglass', text: <>The client said “on it” two weeks ago. Your deadline stack didn't wait.</> },
  { icon: 'message', text: <>Your portal is so clunky clients email you the files anyway — or text you photos at 11 PM.</> },
  { icon: 'trendingUp', text: <>And now your practice suite wants per-client pricing. One solo practitioner's renewal went from $1,300 to $13,450.</> },
];

const steps = [
  { title: 'Pick a checklist.', body: 'Choose a template — 1040, Schedule C, S-corp, monthly books — tweak it, and send the client their link. Under two minutes.' },
  { title: 'Clients upload, no login.', body: 'They tap the link on their phone, snap photos or attach files, and watch items check off. No portal, no password.' },
  { title: "ChaseList nudges until it's done.", body: "Automatic reminders go out on your schedule and stop the second the last item lands. Your dashboard shows who's done, who's stuck, and who never opened the link." },
];

const benefits = [
  { icon: 'clock', title: 'Get your hours back', body: 'The 5–10 weekly hours you spend on reminders go back to billable work.' },
  { icon: 'smartphone', title: 'Clients actually use it', body: 'One link, no login. If they can answer a text, they can finish the list.' },
  { icon: 'bellOff', title: 'Reminders that know when to quit', body: 'Nudges stop automatically the moment the list is complete. No over-pestering your best clients.' },
  { icon: 'grid', title: 'See the whole season at a glance', body: 'One dashboard: complete, stuck, or never opened. Know who to call before the deadline does.' },
  { icon: 'tag', title: 'Flat price, no per-client math', body: '$49 or $149 a month for the whole firm. Your client count never changes your bill.' },
  { icon: 'folder', title: 'Keeps your stack intact', body: 'Works alongside Drake, Lacerte, or ProSeries. Files export to your own Google Drive.' },
];

const tiers = [
  {
    name: 'Solo', price: '$49', recommended: true,
    best: 'one-preparer firms done chasing by email.',
    features: ['Up to 150 active client checklists', 'All US-tax templates (1040, Sch C, S-corp, 1099, bookkeeping)', 'Automatic email reminders + live dashboard', 'Export files to your Google Drive'],
  },
  {
    name: 'Firm', price: '$149',
    best: '2–9-staff firms replacing a per-client renewal quote.',
    features: ['Unlimited active client checklists', 'Everything in Solo, at firm volume', 'Priority support during filing season', 'Free setup help moving your client list over'],
  },
];

const faqs = [
  { q: 'Is ChaseList available yet?', a: "Not yet — this page is for founding early access. Sign up and you'll get one email when early access opens, aimed at before the 2027 filing season, plus your first 25 client checklists free. No charge until you choose a plan." },
  { q: 'Is it secure enough for tax documents?', a: "Yes — that's non-negotiable. Files are encrypted in transit and at rest, links are unique per client, and documents export to your own Google Drive. We're building to the FTC Safeguards Rule obligations tax preparers carry." },
  { q: 'Will my clients actually use it?', a: "That's the whole design. No account, no password, no app. They tap a link, snap a photo of a W-2, and the item checks off. If they can answer a text, they can finish the list." },
  { q: 'How is this different from TaxDome or Canopy?', a: 'Those are full suites — CRM, billing, signatures, workflows — with pricing and setup to match. ChaseList does one job: get documents in without you chasing. You keep your tax engine and your files.' },
  { q: 'Why pay for this when email is free?', a: "Email is free; your hours aren't. If follow-ups eat even five hours a week at your billing rate, $49 a month pays for itself in the first morning of tax season." },
  { q: 'How long does setup take?', a: 'An afternoon. Templates for 1040, Schedule C, and S-corp returns are built in — add your client names, send links, done. No migration project, no training videos.' },
];

const demoItems = [
  { done: true, name: 'W-2', status: 'uploaded Jan 28, 9:14 PM' },
  { done: true, name: '1099-NEC (×2)', status: 'uploaded Jan 28' },
  { done: true, name: "Driver's license", status: 'uploaded Jan 28' },
  { done: false, name: '1098 mortgage interest', status: 'nudge scheduled Fri 10:00 AM' },
  { done: false, name: 'Prior-year return', status: 'nudge scheduled Fri 10:00 AM' },
];

/* ---------- Reveal-on-scroll (transform + opacity only) ---------- */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}
const d = (i) => ({ '--d': `${i * 60}ms` });

/* ---------- Page ---------- */
export default function App() {
  const [tier, setTier] = useState(null);
  useReveal();

  function goToSignup(e) {
    e.preventDefault();
    const target = document.getElementById('signup');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => document.getElementById('hero-email')?.focus({ preventScroll: true }), reduce ? 0 : 450);
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <div className="wrap nav-inner">
          <a href="#top" className="brand" aria-label="ChaseList home">
            <img src="/logo.svg" alt="" width="28" height="28" />
            <span>ChaseList</span>
          </a>
          <nav aria-label="Primary" className="nav-links">
            <a href="#how">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a href="#signup" className="btn btn-primary btn-nav" onClick={goToSignup}>Get early access</a>
        </div>
      </header>

      <main id="main">
        {/* 1. HERO */}
        <section className="hero band-bg" id="top">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1 className="rv" style={d(0)}>Stop chasing client documents. Start finishing returns.</h1>
              <p className="lede rv" style={d(1)}>One checklist link per client, automatic nudges until every item lands — built for solo tax pros and small firms.</p>
              <div className="rv" style={d(2)} id="signup">
                <LeadForm source="hero" idPrefix="hero" />
              </div>
              <p className="small muted cred rv" style={d(3)}>Tax pros report spending 5–10 hours a week on hand-typed reminder emails during busy season.</p>
            </div>
            <div className="hero-visual rv" style={d(2)}>
              <HeroArt />
            </div>
          </div>
        </section>

        {/* 2. PROBLEM */}
        <section className="band-surface" aria-labelledby="problem-h">
          <div className="wrap narrow">
            <h2 id="problem-h" className="rv">The follow-up loop is eating your season</h2>
            <ul className="pains">
              {pains.map((p, i) => (
                <li key={i} className="rv" style={d(i)}>
                  <Icon name={p.icon} />
                  <span>{p.text}</span>
                </li>
              ))}
            </ul>
            <p className="closing rv">You didn't become a tax pro to write reminder emails. There's a simpler fix than another suite.</p>
          </div>
        </section>

        {/* 3. HOW IT WORKS + DEMO */}
        <section className="band-bg" id="how" aria-labelledby="how-h">
          <div className="wrap">
            <h2 id="how-h" className="rv">Three steps. Zero follow-up emails.</h2>
            <ol className="steps">
              {steps.map((s, i) => (
                <li key={i} className="rv" style={d(i)}>
                  <span className="step-num" aria-hidden="true">{i + 1}</span>
                  <h3><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                  <p className="muted">{s.body}</p>
                </li>
              ))}
            </ol>

            <p className="demo-intro rv">Here's what one client looks like in ChaseList.</p>
            <div className="demo">
              <figure className="card demo-card rv" style={d(0)}>
                <figcaption className="demo-label">What your client gets</figcaption>
                <div className="phone">
                  <div className="phone-bar" aria-hidden="true"><span /></div>
                  <div className="msg">
                    <p className="msg-subject">Subject: 2 items left on your tax checklist</p>
                    <p>Hi Dana — your checklist for Weaver CPA has 2 items left:</p>
                    <ul className="msg-list">
                      <li>1098 mortgage interest statement</li>
                      <li>Last year's tax return</li>
                    </ul>
                    <p>Tap to snap a photo or upload a file: <span className="msg-link">Open your checklist</span></p>
                    <p>Takes about two minutes.</p>
                    <p className="small muted msg-sig">— Sent automatically. Reminders stop when your list is done.</p>
                  </div>
                </div>
                <p className="small muted demo-foot">Nudge #2 of a schedule you set. No account, no password, no app for Dana to install.</p>
              </figure>

              <figure className="card demo-card rv" style={d(1)}>
                <figcaption className="demo-label">What you see</figcaption>
                <div className="dash">
                  <div className="dash-head">
                    <p className="dash-client">Dana M. — 1040 + Schedule C</p>
                    <p className="dash-count">3 of 5 in</p>
                  </div>
                  <ul className="dash-items">
                    {demoItems.map((it) => (
                      <li key={it.name} className={it.done ? 'done' : 'open'}>
                        <Icon name={it.done ? 'check' : 'circle'} size={20} className={`icon ${it.done ? 'ok' : 'pending'}`} />
                        <span className="sr-only">{it.done ? 'Uploaded: ' : 'Missing: '}</span>
                        <span className="item-name">{it.name}</span>
                        <span className="item-status small">— {it.status}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="dash-foot small muted">Last opened: yesterday · Reminders: active</p>
                </div>
              </figure>
            </div>
            <p className="demo-caption rv">When Dana uploads the last two items, her reminders stop and her card turns green. You never typed a word.</p>

            <div className="inline-cta rv">
              <p className="offer">Founding-user early access before the 2027 filing season, plus your first 25 client checklists free when ChaseList launches.</p>
              <LeadForm source="how-it-works" idPrefix="how" />
            </div>
          </div>
        </section>

        {/* 4. BENEFITS */}
        <section className="band-surface" aria-labelledby="benefits-h">
          <div className="wrap">
            <h2 id="benefits-h" className="rv">What changes when the chase runs itself</h2>
            <div className="benefits">
              {benefits.map((b, i) => (
                <article key={b.title} className="card benefit rv" style={d(i % 3)}>
                  <Icon name={b.icon} />
                  <h3>{b.title}</h3>
                  <p className="muted">{b.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. PRICING */}
        <section className="band-bg" id="pricing" aria-labelledby="pricing-h">
          <div className="wrap">
            <h2 id="pricing-h" className="rv center">Flat pricing. No per-client fees. No annual contract.</h2>
            <div className="tiers">
              {tiers.map((t, i) => (
                <article key={t.name} className={`card tier rv ${t.recommended ? 'tier-rec' : ''}`} style={d(i)}>
                  {t.recommended && <span className="badge">Recommended</span>}
                  <h3>{t.name}</h3>
                  <p className="price"><span className="amount">{t.price}</span><span className="per">/mo</span></p>
                  <p className="muted best"><strong>Best for:</strong> {t.best}</p>
                  <ul className="features">
                    {t.features.map((f) => (
                      <li key={f}><Icon name="check" size={20} />{f}</li>
                    ))}
                  </ul>
                  <button type="button" className={`btn ${t.recommended ? 'btn-primary' : 'btn-secondary'} btn-block`}
                    onClick={() => setTier(t)}>
                    Get early access — {t.name}
                  </button>
                </article>
              ))}
            </div>
            <p className="small muted center tier-note rv">Clicking a tier joins the founding list for that plan — you won't be charged anything today.</p>
          </div>
        </section>

        {/* 6. FAQ */}
        <section className="band-surface" id="faq" aria-labelledby="faq-h">
          <div className="wrap narrow">
            <h2 id="faq-h" className="rv">Questions tax pros ask first</h2>
            <dl className="faq">
              {faqs.map((f) => (
                <div key={f.q} className="faq-item rv">
                  <dt>{f.q}</dt>
                  <dd className="muted">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 7. FINAL CTA */}
        <section className="band-bg final" aria-labelledby="final-h">
          <div className="wrap final-inner">
            <h2 id="final-h" className="rv">Get every document in before the deadline — without writing one more reminder email.</h2>
            <p className="lede rv" style={d(1)}>Founding users get early access before filing season and their first 25 client checklists free. No card, no commitment.</p>
            <div className="rv" style={d(2)}>
              <LeadForm source="final-cta" idPrefix="final" />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner small muted">
          <span className="brand brand-sm"><img src="/logo.svg" alt="" width="20" height="20" />ChaseList</span>
          <span>© 2026 ChaseList · Document chasing for small tax firms</span>
        </div>
      </footer>

      <TierDialog tier={tier} onClose={() => setTier(null)} />
    </>
  );
}
