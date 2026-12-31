'use strict';

/**
 * TCC certificate badge tiles shown in the tray of each CERT+ industry card
 * on /cert-plus/. Cream top with the TCC mark, gold lower band with the role
 * title and level — the TCC counterpart of the AICerts certificate covers,
 * sized to sit at 100x100 on desktop and 62x62 on phones.
 */

const W = 160;
const H = 160;

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const badges = [
  { file: 'ai-software-engineer', title: 'AI Software Engineer', lines: ['AI Software', 'Engineer'], level: 'Practitioner' },
  { file: 'ai-full-stack-developer', title: 'AI Full-Stack Developer', lines: ['AI Full-Stack', 'Developer'], level: 'Practitioner' },
  { file: 'ai-frontend-developer', title: 'AI Frontend Developer', lines: ['AI Frontend', 'Developer'], level: 'Practitioner' },
  { file: 'ai-data-scientist', title: 'AI Data Scientist', lines: ['AI Data', 'Scientist'], level: 'Practitioner' },
  { file: 'ai-data-analyst', title: 'AI Data Analyst', lines: ['AI Data', 'Analyst'], level: 'Practitioner' },
  { file: 'ai-ml-engineer', title: 'AI ML Engineer', lines: ['AI ML', 'Engineer'], level: 'Strategist' },
  { file: 'ai-security-analyst', title: 'AI Security Analyst', lines: ['AI Security', 'Analyst'], level: 'Practitioner' },
  { file: 'ai-ethical-hacker', title: 'AI Ethical Hacker', lines: ['AI Ethical', 'Hacker'], level: 'Strategist' },
  { file: 'ai-security-architect', title: 'AI Security Architect', lines: ['AI Security', 'Architect'], level: 'Strategist' },
  { file: 'ai-doctor', title: 'AI Doctor', lines: ['AI Doctor'], level: 'Practitioner' },
  { file: 'ai-nurse', title: 'AI Nurse', lines: ['AI Nurse'], level: 'Practitioner' },
  { file: 'ai-pharmacist', title: 'AI Pharmacist', lines: ['AI', 'Pharmacist'], level: 'Practitioner' },
  { file: 'ai-financial-analyst', title: 'AI Financial Analyst', lines: ['AI Financial', 'Analyst'], level: 'Practitioner' },
  { file: 'ai-accountant', title: 'AI Accountant', lines: ['AI', 'Accountant'], level: 'Practitioner' },
  { file: 'ai-auditor', title: 'AI Auditor', lines: ['AI Auditor'], level: 'Practitioner' },
  { file: 'ai-marketing-manager', title: 'AI Marketing Manager', lines: ['AI Marketing', 'Manager'], level: 'Practitioner' },
  { file: 'ai-digital-marketer', title: 'AI Digital Marketer', lines: ['AI Digital', 'Marketer'], level: 'Practitioner' },
  { file: 'ai-seo-specialist', title: 'AI SEO Specialist', lines: ['AI SEO', 'Specialist'], level: 'Practitioner' },
  { file: 'ai-ceo', title: 'AI CEO', lines: ['AI CEO'], level: 'Executive' },
  { file: 'ai-cfo', title: 'AI CFO', lines: ['AI CFO'], level: 'Executive' },
  { file: 'ai-cto', title: 'AI CTO', lines: ['AI CTO'], level: 'Executive' },
  { file: 'ai-foundation', title: 'AI Foundation', lines: ['AI Foundation'], level: 'Foundation' },
  { file: 'ai-for-everyone', title: 'AI for Everyone', lines: ['AI for', 'Everyone'], level: 'Foundation' },
  { file: 'prompting-fundamentals', title: 'Prompting Fundamentals', lines: ['Prompting', 'Fundamentals'], level: 'Foundation' }
];

function badgeSvg(b) {
  const lines = b.lines;
  const maxLen = Math.max(...lines.map((l) => l.length));
  const factor = lines.length === 1 ? 19.5 : 21.5;
  const fit = (lines.length === 1 ? 126 : 138) / (0.6 * maxLen);
  const fs = Math.min(factor, fit);
  const baselines = lines.length === 1 ? [127] : [113, 135.5];
  const title = lines
    .map((l, i) => `<text x="80" y="${baselines[i]}" class="t" font-size="${fs.toFixed(1)}" font-weight="800" fill="#1C1405" text-anchor="middle">${esc(l)}</text>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(b.title)} certificate badge">
  <title>${esc(b.title)} — CERT+ ${esc(b.level)}</title>
  <style>.t{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif}</style>
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="0.85" y2="1">
      <stop offset="0" stop-color="#DCE5FF"/>
      <stop offset="0.55" stop-color="#7C96FF"/>
      <stop offset="1" stop-color="#5B7CFA"/>
    </linearGradient>
    <clipPath id="badge"><rect width="${W}" height="${H}" rx="13"/></clipPath>
  </defs>
  <g clip-path="url(#badge)">
    <rect width="${W}" height="${H}" fill="#FCF8EF"/>
    <circle cx="150" cy="8" r="42" fill="#E8EDFF" fill-opacity="0.6"/>
    <text x="12" y="31" class="t" font-size="22.5" font-weight="800" letter-spacing="-0.6" fill="#1D160C">TCC</text>
    <text x="65" y="25" class="t" font-size="9.6" font-weight="800" letter-spacing="0.9" fill="#4A6AE6">CERT+</text>
    <text x="65" y="35.5" class="t" font-size="5.3" font-weight="700" letter-spacing="0.45" fill="#222735">THE CODING COMPANY</text>
    <g transform="translate(139 23)" fill="none" stroke="#5B7CFA" stroke-width="1.7">
      <circle r="9.6" fill="#E8EDFF"/>
      <path d="M -4.4 0.3 l 3.1 3.3 l 6 -7" stroke="#4A6AE6" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <line x1="12" y1="47" x2="148" y2="47" stroke="#7C96FF" stroke-width="1.2" stroke-opacity="0.65"/>
    <rect x="0" y="76" width="${W}" height="84" fill="url(#gold)"/>
    <circle cx="150" cy="154" r="44" fill="none" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="1.6"/>
    <circle cx="150" cy="154" r="27" fill="none" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1.4"/>
    <circle cx="9" cy="78" r="30" fill="none" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1.4"/>
    <line x1="0" y1="76.8" x2="${W}" y2="76.8" stroke="#4A6AE6" stroke-width="1.4" stroke-opacity="0.45"/>
    <text x="80" y="93.5" class="t" font-size="6.8" font-weight="700" letter-spacing="1.7" fill="#4B360D" fill-opacity="0.86" text-anchor="middle">${esc(b.level.toUpperCase())}</text>
    ${title}
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="12.4" fill="none" stroke="#5B7CFA" stroke-width="1.5"/>
</svg>
`;
}

module.exports = { badges, badgeSvg, W, H };
