// Copy that changes by country: tax forms, deadlines, software, currency, spelling.
// Everything else on the page is shared. 

const steps3 = "Automatic reminders go out on your schedule and stop the second the last item lands. Your dashboard shows who's done, who's stuck, and who never opened the link.";

export const MARKETS = {
  us: {
    label: 'US', lang: 'en-US',
    pro: 'tax pro', pros: 'tax pros',
    lede: 'One checklist link per client, automatic nudges until every item lands. Built for solo tax pros and small firms.',
    cred: 'Tax pros report spending 5–10 hours a week on hand-typed reminder emails during busy season.',
    season: 'season',
    launch: 'before the 2027 filing season',
    pains: [
      { icon: 'mail', text: <>You've sent the same “just checking in on those W-2s” email five times this week.</> },
      { icon: 'clock', text: <>The client said “on it” two weeks ago. Your deadline stack didn't wait.</> },
      { icon: 'message', text: <>Your client portal is so clunky that clients email you their files anyway, or text you photos at 11 PM.</> },
      { icon: 'trendingUp', text: <>And now your practice suite wants per-client pricing. One solo practitioner's renewal went from $1,300 to $13,450.</> },
    ],
    templates: '1040, Schedule C, S-corp, monthly books',
    tick: 'check off',
    textLike: 'answer a text',
    software: 'Works alongside Drake, Lacerte, or ProSeries. Files export to your own Google Drive.',
    security: "We're building to the FTC Safeguards Rule obligations tax preparers carry.",
    rivals: 'TaxDome or Canopy',
    solo: { price: '$20', best: 'one-preparer firms.' },
    firm: { price: '$59' },
    templateFeature: 'All US tax templates (1040, Schedule C, S-corp, 1099, bookkeeping)',
    setupTemplates: '1040, Schedule C, and S-corp returns',
    hero: [
      { name: 'Dana M. · 1040 + Sch C', count: '3 of 5', done: false },
      { name: 'Weaver LLC · S-corp', count: '9 of 9', done: true },
      { name: 'R. Patel · 1040', count: '6 of 6', done: true },
      { name: 'Lopez & Co. · Books', count: '2 of 4', done: false },
      { name: 'T. Nguyen · Sch C', count: '7 of 7', done: true },
    ],
    demo: {
      first: 'Dana', client: 'Dana M. — 1040 + Schedule C', firm: 'Okafor Tax & Books', her: 'her',
      items: [
        { done: true, name: 'W-2', status: 'uploaded Jan 28, 9:14 PM' },
        { done: true, name: '1099-NEC (×2)', status: 'uploaded Jan 28' },
        { done: true, name: "Driver's license", status: 'uploaded Jan 28' },
        { done: false, name: '1098 mortgage interest', status: 'nudge scheduled Fri 10:00 AM' },
        { done: false, name: 'Prior-year return', status: 'nudge scheduled Fri 10:00 AM' },
      ],
    },
  },


  in: {
    label: 'India', lang: 'en-IN',
    pro: 'CA', pros: 'CAs and tax consultants',
    lede: 'One checklist link per client, automatic reminders until every document lands. Built for CAs, tax consultants and small firms.',
    cred: 'CAs report spending 5–10 hours a week chasing documents in the run-up to the July ITR deadline.',
    season: 'July',
    launch: 'in time for ITR season, AY 2027–28',
    pains: [
      { icon: 'mail', text: <>You've sent the same “please share your Form 16” message five times this week.</> },
      { icon: 'clock', text: <>The client said “will send today” a fortnight ago. The 31 July due date didn't move.</> },
      { icon: 'message', text: <>Half your clients send documents on WhatsApp, the rest by email, and the AIS PDF arrives without its password.</> },
      { icon: 'trendingUp', text: <>And you still have to work out which client sent which document, and which version is the latest.</> },
    ],
    templates: 'ITR-1 to ITR-4, GST returns, TDS returns, company audit',
    tick: 'tick off',
    textLike: 'use WhatsApp',
    software: 'Works alongside Tally, Winman or CompuTax. Files export to your own Google Drive.',
    security: "We're building to the Digital Personal Data Protection Act, 2023 obligations CA firms carry.",
    rivals: 'a full practice-management suite',
    solo: { price: '₹299', best: 'individual CAs and tax consultants.' },
    firm: { price: '₹599' },
    templateFeature: 'All Indian templates (ITR-1 to ITR-4, GST, TDS, company audit)',
    setupTemplates: 'ITR, GST and TDS filings',
    hero: [
      { name: 'Ananya R. · ITR-2', count: '3 of 5', done: false },
      { name: 'Kaveri Foods · Audit', count: '9 of 9', done: true },
      { name: 'S. Iyer · ITR-1', count: '6 of 6', done: true },
      { name: 'Gupta Traders · GST', count: '2 of 4', done: false },
      { name: 'M. Khan · ITR-4', count: '7 of 7', done: true },
    ],
    demo: {
      first: 'Ananya', client: 'Ananya R. — ITR-2 (salary + capital gains)', firm: 'Mehta & Associates', her: 'her',
      items: [
        { done: true, name: 'Form 16', status: 'uploaded 12 Jul, 9:14 pm' },
        { done: true, name: 'AIS / Form 26AS', status: 'uploaded 12 Jul' },
        { done: true, name: 'Rent receipts (HRA)', status: 'uploaded 12 Jul' },
        { done: false, name: 'Capital gains statement', status: 'reminder scheduled Fri 10:00 am' },
        { done: false, name: 'Home loan interest certificate', status: 'reminder scheduled Fri 10:00 am' },
      ],
    },
  },
};

// Shared shape built from a market's specifics.
export function content(m) {
  const missing = m.demo.items.filter((i) => !i.done);
  return {
    steps: [
      { title: 'Pick a checklist.', body: `Choose a template (${m.templates}), adjust it, and send the client their link. Under two minutes.` },
      { title: 'Clients upload, no login.', body: `They tap the link on their phone, snap photos or attach files, and watch items ${m.tick}. No portal, no password.` },
      { title: "ChaseList reminds them until it's done.", body: steps3 },
    ],
    benefits: [
      { icon: 'clock', title: 'Get your hours back', body: 'The 5–10 weekly hours you spend on reminders go back to billable work.' },
      { icon: 'smartphone', title: 'Clients actually use it', body: `One link, no login. If they can ${m.textLike}, they can finish the list.` },
      { icon: 'bellOff', title: 'Reminders that know when to stop', body: 'Reminders stop automatically the moment the list is complete. No pestering your best clients.' },
      { icon: 'grid', title: 'See every client at a glance', body: 'One dashboard: complete, stuck, or never opened. Know who to call before the deadline does.' },
      { icon: 'tag', title: 'Flat price, no per-client fees', body: `${m.solo.price} or ${m.firm.price} a month for the whole firm. Your client count never changes your bill.` },
      { icon: 'folder', title: 'Keeps your software as it is', body: m.software },
    ],
    tiers: [
      { name: 'Solo', price: m.solo.price, recommended: true, best: m.solo.best,
        features: ['1 user', "Up to 150 open client checklists (finished ones don't count)", m.templateFeature, 'Automatic email reminders + live dashboard', 'Export files to your Google Drive'] },
      { name: 'Firm', price: m.firm.price, best: 'firms with 2–9 staff.',
        features: ['Up to 9 users', 'Unlimited open client checklists', 'Everything in Solo', 'Priority support in your busiest weeks', 'Free setup help moving your client list over'] },
    ],
    faqs: [
      { q: 'Is ChaseList available yet?', a: `Not yet. This page is for founding early access. Sign up and you'll get one email when early access opens, ${m.launch}, plus your first 25 client checklists free. No charge until you choose a plan.` },
      { q: 'Is it secure enough for tax documents?', a: `Yes, and that's non-negotiable. Files are encrypted in transit and at rest, links are unique per client, and documents export to your own Google Drive. ${m.security}` },
      { q: 'Will my clients actually use it?', a: `That's the whole design. No account, no password, no app. They tap a link, snap a photo of a document, and the item ticks off. If they can ${m.textLike}, they can finish the list.` },
      { q: `How is this different from ${m.rivals}?`, a: 'Practice-management suites cover CRM, billing, signatures and workflows, with pricing and setup to match. ChaseList does one job: gets documents in without you chasing. You keep your tax software and your files.' },
      { q: 'Why pay for this when email is free?', a: `Email is free; your hours aren't. If follow-ups take even five hours a week at your billing rate, ${m.solo.price} a month pays for itself on the first morning.` },
      { q: 'How long does setup take?', a: `An afternoon. Templates for ${m.setupTemplates} are built in. Add your client names, send the links, done. No migration project, no training videos.` },
    ],
    missing,
  };
}

// URL ?market= wins (for prospect links), then browser language, then time zone.
export function detectMarket() {
  const q = new URLSearchParams(location.search).get('market');
  if (q && MARKETS[q]) return q;
  const langs = navigator.languages || [navigator.language || ''];
  for (const l of langs) {
    if (/-IN$|^(hi|ta|te|mr|bn|gu|kn|ml)\b/i.test(l)) return 'in';
    if (/-US$/i.test(l)) return 'us';
  }
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'in';
  return 'us';
}
