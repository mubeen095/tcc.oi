/* ============================================================================
 * TCC SEO flywheel — generates industry hub pages from certs-data.js
 *
 *   node scripts/build-industry-pages.js
 *
 * Each industry page targets long-tail queries such as
 *   "AI certification for nurses", "AI courses for finance professionals"
 * and links to the CERT+ catalogue and the diagnostic. Copy follows
 * docs/content-transformation/07-complete-website-copy.md §15.
 * ========================================================================== */
const fs = require('fs');
const path = require('path');
const { withTheme } = require('./theme-tags.cjs');

const ROOT = path.join(__dirname, '..', 'public');
const BASE = 'https://thecodingcompany.io';
const TODAY = '2026-10-19';

global.window = {};
eval(fs.readFileSync(path.join(ROOT, 'certs-data.js'), 'utf8'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* Industry descriptions used in the template lede. Plain, factual framing —
   no market-size, salary or adoption claims. */
const INDUSTRY_DESCRIPTIONS = {
  foundation: 'AI literacy is becoming a baseline expectation across roles, whatever your job title.',
  software: 'Software teams use AI across coding, testing, review and delivery.',
  data: 'Data and emerging-technology teams use AI to analyse, model and build with data.',
  security: 'Security teams use AI in detection, response and the security of AI systems themselves.',
  healthcare: 'Healthcare teams use AI in documentation, operations and clinical decision support.',
  pharma: 'Pharma and biotech teams use AI in research, trials and regulated delivery.',
  finance: 'Finance and banking teams use AI in analysis, reporting, controls and operations.',
  insurance: 'Insurance and risk teams use AI in underwriting, claims and risk assessment.',
  legal: 'Legal teams use AI in research, drafting, review and legal operations.',
  government: 'Public-sector teams use AI in service delivery, analysis and administration.',
  defence: 'Defence and military teams use AI in analysis, planning and cyber operations.',
  education: 'Educators and academic teams use AI in teaching, learning design and administration.',
  marketing: 'Marketing and PR teams use AI in campaign planning, content and creative testing.',
  sales: 'Sales and customer-success teams use AI in prospecting, outreach and account support.',
  hr: 'HR and recruiting teams use AI in screening, onboarding and policy drafting.',
  design: 'Design and creative teams use AI in research, prototyping and creative production.',
  media: 'Media and journalism teams use AI in research, production and distribution.',
  gaming: 'Gaming and esports teams use AI in design, development, testing and player experience.',
  manufacturing: 'Manufacturing teams use AI in production, quality and maintenance.',
  construction: 'Construction and real-estate teams use AI in planning, design and project delivery.',
  retail: 'Retail and e-commerce teams use AI in merchandising, forecasting and customer experience.',
  supplychain: 'Supply-chain and logistics teams use AI in planning, forecasting and procurement.',
  agriculture: 'Agriculture and food teams use AI in crop planning, quality and supply operations.',
  energy: 'Energy and sustainability teams use AI in forecasting, operations and reporting.',
  telecom: 'Telecom and networking teams use AI in network operations, service and field planning.',
  transport: 'Transport and aviation teams use AI in planning, safety and autonomous systems.',
  hospitality: 'Hospitality and travel teams use AI in guest experience, pricing and operations.',
  mining: 'Mining and resources teams use AI in exploration, safety and productivity.',
  consulting: 'Consulting and strategy teams use AI in analysis, delivery and client problem-solving.',
  blockchain: 'Blockchain and Web3 teams use AI in research, risk and on-chain analysis.',
  nonprofit: 'Non-profit, sports and service organisations use AI in programmes, fundraising and operations.',
  executive: 'Executives and leaders use AI to set direction, allocate investment and govern risk.',
};

// Group certs by industry
const industries = {};
for (const c of CERT.roster) {
  if (!industries[c.industryId]) {
    industries[c.industryId] = { id: c.industryId, name: c.industry, roles: {}, count: 0 };
  }
  const ind = industries[c.industryId];
  ind.count++;
  if (!ind.roles[c.role]) ind.roles[c.role] = {};
  ind.roles[c.role][c.level] = c.id;
}

const TIER_ORDER = ['Foundation', 'Practitioner', 'Strategist', 'Executive'];

const LEVEL_COPY = [
  ['Foundation', 'If you need practical AI literacy for your role.'],
  ['Practitioner', 'If you already use AI and need applied role workflows.'],
  ['Strategist', 'If you design initiatives or lead adoption.'],
  ['Executive', 'If you set direction and governance.'],
];

function page(ind) {
  const roles = Object.keys(ind.roles).sort();
  const roleCount = roles.length;
  const title = `${ind.name} AI Courses & Certifications | TCC`;
  const desc = `Explore ${roleCount} AI roles in ${ind.name} and their TCC CERT+ credentials across four levels. Find the role track for your work.`;
  const url = `${BASE}/ai-courses-for/${ind.id}/`;
  const descText = INDUSTRY_DESCRIPTIONS[ind.id] || '';
  const h1 = ind.id === 'foundation'
    ? 'AI courses and certifications for every professional.'
    : `AI courses and certifications for ${ind.name} professionals.`;
  const lede = `${descText} TCC CERT+ maps ${roleCount} validated roles in this industry to four levels — Foundation, Practitioner, Strategist and Executive — so you can build and prove AI capability for the work you do.`;

  const roleCards = roles.map((role) => {
    const tiers = ind.roles[role];
    const chips = TIER_ORDER.filter((t) => tiers[t]).map((t) =>
      `<a class="chip" href="/cert-plus/certifications/" title="Find ${esc(role)} credentials in the CERT+ catalogue">${t}</a>`
    ).join('');
    return `      <div class="role">
        <div class="role-name">AI for ${esc(role)}</div>
        <div class="chips">${chips}</div>
      </div>`;
  }).join('\n');

  const faqs = [
    {
      q: 'Are these credentials government-recognised?',
      a: 'No. TCC CERT+ is an industry credential issued by The Coding Company. It is not a government licence or regulated qualification.',
    },
    {
      q: 'How do I choose a level?',
      a: 'Start with Foundation if you need practical AI literacy; Practitioner if you already use AI and need applied role workflows; Strategist if you design initiatives or lead adoption; Executive if you set direction and governance. If you are unsure, take the 15-minute diagnostic.',
    },
    {
      q: 'Which role should I choose if my job title is different?',
      a: 'Start with the closest role track in the catalogue, or contact the CERT+ team and we will help you find the nearest validated role.',
    },
  ];

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url: url,
        name: title,
        description: desc,
        inLanguage: 'en',
        isPartOf: { '@id': `${BASE}/#website` },
        about: { '@type': 'Thing', name: `AI education for ${ind.name} professionals` },
        mentions: [
          { '@type': 'WebPage', name: 'TCC CERT+ catalogue', url: `${BASE}/cert-plus/certifications/` },
          { '@type': 'WebPage', name: 'AI Courses by Industry', url: `${BASE}/ai-courses-for/` },
          { '@type': 'WebPage', name: 'TCC Placement Partner', url: `${BASE}/placement/` },
        ],
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE}/` },
          { '@type': 'ListItem', position: 2, name: 'AI Courses by Industry', item: `${BASE}/ai-courses-for/` },
          { '@type': 'ListItem', position: 3, name: ind.name, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return withTheme(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..700&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700;800&display=swap" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${url}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="The Coding Company" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">
    ${JSON.stringify(graph, null, 2)}
    </script>
    <style>
      *{margin:0;padding:0;box-sizing:border-box}
      body{background:#000000;color:#fff;font-family: 'Gilroy', 'Inter', system-ui, sans-serif;line-height:1.6}
      .wrap{max-width:1080px;margin:0 auto;padding:clamp(56px,8vw,100px) clamp(20px,6vw,40px)}
      h1{font-size:clamp(28px,5vw,46px);font-weight:800;letter-spacing:-.04em;line-height:1.1}
      h2{font-size:clamp(22px,4vw,32px);font-weight:800;letter-spacing:-.03em;margin-top:56px;line-height:1.2}
      .sub{color:rgba(255,255,255,.72);margin-top:14px;max-width:820px}
      .crumbs{font-size:13px;color:rgba(255,255,255,.62);margin-bottom:20px}
      .crumbs a{color:rgba(255,255,255,.72);text-decoration:none}
      .roles{display:grid;gap:14px;margin-top:26px;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr))}
      .role{padding:20px 22px;border:1px solid rgba(255,255,255,.08);border-radius:16px;background:rgba(255,255,255,.03)}
      .role-name{font-weight:700;font-size:16px}
      .chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .chip{font-size:12px;font-family:'Gilroy', 'Inter', system-ui, sans-serif;letter-spacing:.04em;padding:5px 12px;border:1px solid rgba(255,255,255,.16);border-radius:999px;color:rgba(255,255,255,.72);text-decoration:none}
      .chip:hover{border-color:rgba(138, 164, 255,.7);color:#fff}
      .cta-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
      .cta{display:inline-block;padding:14px 28px;border-radius:999px;background:#fff;color:#000000;font-weight:700;text-decoration:none}
      .cta.ghost{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.25)}
      .levels{display:grid;gap:14px;margin-top:24px;grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr))}
      .level{padding:20px 22px;border:1px solid rgba(255,255,255,.08);border-radius:16px;background:rgba(255,255,255,.03)}
      .level strong{display:block;margin-bottom:6px}
      .level span{color:rgba(255,255,255,.7);font-size:15px}
      .links{margin-top:20px;display:flex;flex-wrap:wrap;gap:14px}
      .links a{color:#8AA4FF;text-decoration:none;font-weight:600}
      .faq{margin-top:22px;display:grid;gap:12px;max-width:900px}
      .faq details{border:1px solid rgba(255,255,255,.1);border-radius:14px;background:rgba(255,255,255,.03);padding:0}
      .faq summary{cursor:pointer;padding:18px 22px;font-weight:700;font-size:16px;list-style:none}
      .faq summary::-webkit-details-marker{display:none}
      .faq summary::after{content:"+";float:right;color:rgba(255,255,255,.45);font-weight:400}
      .faq details[open] summary::after{content:"–"}
      .faq p{padding:0 22px 20px;color:rgba(255,255,255,.72);font-size:15px}
      .faq a{color:#8AA4FF}
      footer{padding:44px 20px;text-align:center;color:rgba(255,255,255,.62);border-top:1px solid rgba(255,255,255,.05);margin-top:60px;font-size:13px;line-height:1.7}
      footer a,a:not([class]){color:#8AA4FF}
      footer .legal{max-width:860px;margin:14px auto 0;color:rgba(255,255,255,.5)}
      @media (max-width: 1024px) {
        .chip,
        .links a{display:inline-flex;align-items:center;min-height:44px}
      }
    </style>
  </head>
  <body>
    <main class="wrap">
      <div class="crumbs"><a href="/">Home</a> / <a href="/ai-courses-for/">AI Courses by Industry</a> / <span>${esc(ind.name)}</span></div>
      <h1>${esc(h1)}</h1>
      <p class="sub">${esc(lede)}</p>
      <div class="cta-row">
        <a class="cta" href="/diagnostic/">Take the diagnostic</a>
        <a class="cta ghost" href="/cert-plus/certifications/">Explore the full catalogue</a>
      </div>

      <h2>Role tracks in ${esc(ind.name)}</h2>
      <div class="roles">
${roleCards}
      </div>

      <h2>What each level covers</h2>
      <div class="levels">
${LEVEL_COPY.map(([name, text]) => `        <div class="level"><strong>${name}</strong><span>${esc(text)}</span></div>`).join('\n')}
      </div>

      <h2>How assessment works</h2>
      <p class="sub">Each credential ends in an assessment at the level shown. Pass requires 60/100 overall with no criterion below 40% of its weight. Read the published <a href="/cert-plus/certifications/" style="color:#8AA4FF">assessment rubric</a> and <a href="/assessment/" style="color:#8AA4FF">assessment format</a> on the Verify pages.</p>

      <h2>Related guides</h2>
      <div class="links">
        <a href="/blog/how-to-get-ai-internship-2026.html">How to get an AI internship</a>
        <a href="/blog/role-based-ai-certifications-vs-generic.html">Role-based certifications vs generic certificates</a>
        <a href="/blog/ai-placement-programs.html">How placement programmes work</a>
        <a href="/diagnostic/">take the 15-minute diagnostic</a>
      </div>

      <h2>Frequently asked questions</h2>
      <div class="faq">
${faqs.map((f) => `        <details>
          <summary>${esc(f.q)}</summary>
          <p>${esc(f.a)}</p>
        </details>`).join('\n')}
      </div>

      <div class="cta-row">
        <a class="cta" href="/diagnostic/">Take the diagnostic</a>
        <a class="cta ghost" href="/cert-plus/certifications/">Explore the full catalogue</a>
      </div>
    </main>
    <footer>
      The Coding Company · Learn AI. Get Certified. Get Placed. · <a href="/worksim/">WorkSim (pilot)</a>
      <p class="legal">The Coding Company is an independent education company. We are not affiliated with, endorsed by or sponsored by any of the employers named on this site. TCC CERT+ is an industry credential issued by The Coding Company; it is not a government licence or a regulated professional qualification. Employer names identify practice contexts only. Placement support is not a job guarantee.</p>
    </footer>
  </body>
</html>
`);
}

let written = 0;
for (const id of Object.keys(industries)) {
  const dir = path.join(ROOT, 'ai-courses-for', id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(industries[id]));
  written++;
}
console.log('Generated', written, 'industry hub pages under /ai-courses-for/<industry>/');
