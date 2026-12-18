// Hero illustration: over-the-shoulder view of a tidy accountant's desk in morning light.
// Laptop shows a checklist dashboard; manila folders sit beside it. Colors come only from tokens.
const rows = [
  { name: 'Dana M. · 1040 + Sch C', count: '3 of 5', done: false },
  { name: 'Weaver LLC · S-corp', count: '9 of 9', done: true },
  { name: 'R. Patel · 1040', count: '6 of 6', done: true },
  { name: 'Lopez & Co. · Books', count: '2 of 4', done: false },
  { name: 'T. Nguyen · Sch C', count: '7 of 7', done: true },
];

function Check({ x, y }) {
  return <path d={`M${x} ${y + 4}l3 3 6-7`} stroke="var(--accent)" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
}

export default function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 520 470" role="img"
      aria-label="An accountant's desk in morning light: a laptop showing a client checklist dashboard with green checkmarks, beside a short stack of manila client folders.">
      {/* wall + morning light */}
      <rect x="0" y="0" width="520" height="300" rx="8" fill="var(--border)" opacity=".45" />
      <polygon points="300,0 400,0 250,300 150,300" fill="var(--surface)" opacity=".75" />
      <polygon points="420,0 470,0 320,300 270,300" fill="var(--surface)" opacity=".6" />
      {/* desk */}
      <rect x="0" y="292" width="520" height="178" rx="8" fill="var(--border)" />
      <polygon points="170,292 300,292 230,470 60,470" fill="var(--surface)" opacity=".35" />

      {/* folder stack */}
      <g>
        <path d="M372 318h34l8 -8h70a6 6 0 0 1 6 6v56H372z" fill="var(--border)" stroke="var(--muted)" strokeOpacity=".45" />
        <rect x="366" y="326" width="128" height="58" rx="4" fill="var(--border)" stroke="var(--muted)" strokeOpacity=".45" />
        <rect x="360" y="338" width="132" height="60" rx="4" fill="var(--border)" stroke="var(--muted)" strokeOpacity=".5" />
        <path d="M354 350a4 4 0 0 1 4-4h36l8 8h84a4 4 0 0 1 4 4v52a4 4 0 0 1-4 4H358a4 4 0 0 1-4-4z" fill="var(--border)" stroke="var(--muted)" strokeOpacity=".6" />
        <rect x="372" y="368" width="54" height="10" rx="2" fill="var(--surface)" />
        <rect x="376" y="372" width="36" height="2" rx="1" fill="var(--muted)" opacity=".5" />
      </g>

      {/* mug */}
      <g>
        <path d="M483 252h10a12 12 0 0 1 0 24h-10" fill="none" stroke="var(--muted)" strokeOpacity=".55" strokeWidth="5" />
        <rect x="442" y="240" width="44" height="54" rx="6" fill="var(--surface)" stroke="var(--muted)" strokeOpacity=".4" />
        <rect x="446" y="244" width="36" height="5" rx="2.5" fill="var(--text)" opacity=".55" />
      </g>

      {/* laptop */}
      <g>
        <rect x="70" y="58" width="320" height="216" rx="8" fill="var(--text)" />
        <rect x="80" y="68" width="300" height="196" rx="4" fill="var(--surface)" />
        <polygon points="40,274 420,274 438,300 22,300" fill="var(--muted)" />
        <rect x="190" y="276" width="80" height="5" rx="2.5" fill="var(--text)" opacity=".35" />
        {/* dashboard */}
        <text x="96" y="92" fontFamily="Source Serif 4, Georgia, serif" fontWeight="600" fontSize="12" fill="var(--text)">Busy season</text>
        <text x="364" y="92" textAnchor="end" fontFamily="Inter, sans-serif" fontSize="8.5" fill="var(--muted)">3 of 5 clients done</text>
        <line x1="96" y1="102" x2="364" y2="102" stroke="var(--border)" />
        {rows.map((r, i) => {
          const y = 112 + i * 28;
          return (
            <g key={r.name}>
              <rect x="96" y={y} width="268" height="22" rx="4" fill="var(--surface)" stroke="var(--border)" />
              {r.done ? <Check x={103} y={y + 6} /> : <circle cx="108" cy={y + 11} r="4.5" fill="none" stroke="var(--muted)" strokeWidth="1.2" />}
              <text x="120" y={y + 14.5} fontFamily="Inter, sans-serif" fontSize="8.5" fill="var(--text)">{r.name}</text>
              <text x="356" y={y + 14.5} textAnchor="end" fontFamily="Inter, sans-serif" fontSize="8.5" fill="var(--muted)">{r.count}</text>
            </g>
          );
        })}
      </g>

      {/* over-the-shoulder: the preparer, out of focus in the foreground */}
      <g opacity=".92" transform="translate(-28 14)">
        <path d="M-20 470c2-58 26-92 70-104 20 14 52 16 74 0 44 12 70 50 74 104z" fill="var(--muted)" />
        <path d="M58 360c8 10 52 12 64-2" fill="none" stroke="var(--surface)" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
        <rect x="70" y="330" width="40" height="34" rx="8" fill="var(--border)" />
        <ellipse cx="90" cy="300" rx="50" ry="56" fill="var(--text)" />
      </g>
    </svg>
  );
}
