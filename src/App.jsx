import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons.jsx';
import HeroArt from './HeroArt.jsx';
import { saveLead, EMAIL_RE } from './leads.js';
import { MARKETS, content, detectMarket } from './markets.jsx';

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

const d = (i) => ({ '--d': `${i * 60}ms` });

/* ---------- Page ---------- */
export default function App() {
  const [tier, setTier] = useState(null);
  const [market, setMarket] = useState(detectMarket);
  const m = MARKETS[market];
  const { steps, benefits, tiers, faqs, missing } = content(m);
  const demo = m.demo;

  useEffect(() => {
    document.documentElement.lang = m.lang;
    const url = new URL(location.href);
    url.searchParams.set('market', market);
    history.replaceState(null, '', url);
  }, [market, m.lang]);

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
          <div className="market" role="group" aria-label="Country">
            {Object.entries(MARKETS).map(([k, v]) => (
              <button key={k} type="button" aria-pressed={k === market} onClick={() => setMarket(k)}>{v.label}</button>
            ))}
          </div>
          <a href="#signup" className="btn btn-primary btn-nav" onClick={goToSignup}>Get early access</a>
        </div>
      </header>

      <main id="main">
        {/* 1. HERO */}
        <section className="hero band-bg" id="top">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1 className="rv" style={d(0)}>Stop chasing client documents. Start finishing returns.</h1>
              <p className="lede rv" style={d(1)}>{m.lede}</p>
              <div className="rv" style={d(2)} id="signup">
                <LeadForm source="hero" idPrefix="hero" />
              </div>
              <p className="small muted cred rv" style={d(3)}>{m.cred}</p>
            </div>
            <div className="hero-visual rv" style={d(2)}>
              <HeroArt rows={m.hero} />
            </div>
          </div>
        </section>

        {/* 2. PROBLEM */}
        <section className="band-surface" aria-labelledby="problem-h">
          <div className="wrap narrow">
            <h2 id="problem-h" className="rv">The follow-up loop is eating your {m.season}</h2>
            <ul className="pains">
              {m.pains.map((p, i) => (
                <li key={i} className="rv" style={d(i)}>
                  <Icon name={p.icon} />
                  <span>{p.text}</span>
                </li>
              ))}
            </ul>
            <p className="closing rv">You didn't become a {m.pro} to write reminder emails. There's a simpler fix than another suite.</p>
          </div>
        </section>

        {/* 3. HOW IT WORKS + DEMO */}
        <section className="band-bg" id="how" aria-labelledby="how-h">
          <div className="wrap">
            <h2 id="how-h" className="rv">Three steps. Zero follow-up emails from you.</h2>
            <ol className="steps">
              {steps.map((s, i) => (
                <li key={i} className="rv" style={d(i)}>
                  <span className="step-num" aria-hidden="true">{i + 1}</span>
                  <h3><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                  <p className="muted">{s.body}</p>
                </li>
              ))}
            </ol>

            <p className="demo-intro rv">Steps 2 and 3 for one client, {demo.first}:</p>
            <div className="demo">
              <figure className="card demo-card rv" style={d(0)}>
                <figcaption className="demo-label"><span className="step-num" aria-hidden="true">2</span>What your client gets</figcaption>
                <div className="phone">
                  <div className="phone-bar" aria-hidden="true"><span /></div>
                  <div className="msg">
                    <p className="msg-subject">Subject: {missing.length} items left on your tax checklist</p>
                    <p>Hi {demo.first}, your checklist for {demo.firm} has {missing.length} items left:</p>
                    <ul className="msg-list">
                      {missing.map((it) => <li key={it.name}>{it.name}</li>)}
                    </ul>
                    <p>Tap to snap a photo or upload a file:</p>
                    <span className="msg-link">Open your checklist</span>
                    <p>Takes about two minutes.</p>
                    <p className="small muted msg-sig">— Sent automatically. Reminders stop when your list is done.</p>
                  </div>
                </div>
                <p className="small muted demo-foot">Reminder #2 of a schedule you set. No account, no password, no app for {demo.first} to install.</p>
              </figure>

              <figure className="card demo-card rv" style={d(1)}>
                <figcaption className="demo-label"><span className="step-num" aria-hidden="true">3</span>What you see</figcaption>
                <div className="dash">
                  <div className="dash-head">
                    <p className="dash-client">{demo.client}</p>
                    <p className="dash-count">{demo.items.length - missing.length} of {demo.items.length} in</p>
                  </div>
                  <ul className="dash-items">
                    {demo.items.map((it) => (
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
            <p className="demo-caption rv">When {demo.first} uploads the last two items, {demo.her} reminders stop and {demo.her} card turns green. You never typed a word.</p>

            <div className="inline-cta rv">
              <p className="offer">Founding-user early access {m.launch}, plus your first 25 client checklists free when ChaseList launches.</p>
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
            <p className="small muted center tier-note rv">Founding users get their first 25 client checklists free. Clicking a plan joins the founding list — you won't be charged anything today.</p>
          </div>
        </section>

        {/* 6. FAQ */}
        <section className="band-surface" id="faq" aria-labelledby="faq-h">
          <div className="wrap narrow">
            <h2 id="faq-h" className="rv">Questions {m.pros} ask first</h2>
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
            <h2 id="final-h" className="rv">Get every document in before the deadline, without writing one more reminder email.</h2>
            <p className="lede rv" style={d(1)}>Founding users get early access {m.launch} and their first 25 client checklists free. No card, no commitment.</p>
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
