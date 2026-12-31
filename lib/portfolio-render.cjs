/* Shared server-side renderer for live preview and published TCC portfolios.
 * One deterministic HTML document, no client-side scripts, all user content escaped.
 * The preview endpoint and public /portfolio/<slug>/ page use this file. */
'use strict';

const { sanitizeData, safeHttpUrl } = require('./portfolio-data.cjs');
const { sanitizeConfig, findTemplate, findPalette } = require('./portfolio-templates.cjs');

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function escAttr(value) {
  return esc(value).replace(/`/g, '&#96;');
}

function safeHref(value) {
  return safeHttpUrl(value) || '';
}

function splitLines(value) {
  return String(value || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-*•]\s*/, '').trim())
    .filter(Boolean);
}

function dateLabel(value) {
  const s = String(value || '').trim();
  if (!s) return '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.slice(0, 30);
  const d = new Date(`${s}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function formatRange(start, end, current, preview) {
  const s = String(start || '').trim();
  const e = String(end || '').trim();
  if (!s && !e) return preview ? 'Dates' : '';
  if (current) return `${s || 'Start'} - Present`;
  if (s && e) return `${s} - ${e}`;
  return s || e;
}

function bulletList(lines, cls) {
  if (!lines.length) return '';
  return `<ul class="${cls}">${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`;
}

function collectLinks(d) {
  const out = [];
  const seen = new Set();
  const add = (label, url) => {
    const href = safeHref(url);
    if (!href || seen.has(href)) return;
    seen.add(href);
    out.push({ label, url: href });
  };
  add('Website', d.website);
  add('LinkedIn', d.linkedin);
  add('GitHub', d.github);
  for (const l of d.links) add(l.label || 'Link', l.url);
  return out;
}

function heroDecor(style) {
  if (style === 'floating-shapes') return '<div class="pf-deco pf-deco-shapes" aria-hidden="true"><span></span><span></span><span></span></div>';
  if (style === 'falling-snow') return '<div class="pf-deco pf-deco-snow" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>';
  if (style === 'interactive-boxes') return '<div class="pf-deco pf-deco-boxes" aria-hidden="true"><span></span><span></span><span></span><span></span></div>';
  return '';
}

function skillsHeroTags(d) {
  const items = [];
  for (const group of d.skills) for (const item of group.items) items.push(item);
  if (!items.length) return '';
  return `<div class="pf-hero-skills" aria-label="Skills">${items.slice(0, 10).map((s) => `<span>${esc(s)}</span>`).join('')}</div>`;
}

function renderHero(d, config, preview) {
  const cls = `pf-hero hero-${config.hero}`;
  const name = d.fullName || (preview ? 'Your Name' : '');
  const headline = d.headline || (preview ? 'Your professional headline' : '');
  const summary = d.summary || (preview ? 'Add a short professional summary so visitors understand what you do and what you want to build next.' : '');
  const emailVisible = d.email && !config.settings.hideEmail;
  const links = collectLinks(d);
  const primaryLinks = [];
  if (d.projects.length || preview) primaryLinks.push('<a class="pf-btn pf-btn-primary" href="#projects">View projects</a>');
  if (emailVisible) primaryLinks.push(`<a class="pf-btn" href="mailto:${encodeURIComponent(d.email)}">Contact</a>`);
  else if (links[0]) primaryLinks.push(`<a class="pf-btn" href="${escAttr(links[0].url)}" rel="noopener noreferrer" target="_blank">Connect</a>`);
  if (preview && !primaryLinks.length) primaryLinks.push('<a class="pf-btn pf-btn-primary" href="#projects">View projects</a>');
  const skills = config.skillsDisplay === 'hero' ? skillsHeroTags(d) : '';
  return `
  <section class="${esc(cls)}" id="top">
    ${heroDecor(config.hero)}
    <div class="pf-wrap pf-hero-inner">
      <p class="pf-eyebrow">Portfolio</p>
      <h1>${esc(name)}</h1>
      ${headline ? `<p class="pf-headline">${esc(headline)}</p>` : ''}
      ${summary ? `<p class="pf-lede">${esc(summary.split(/\n+/).join(' '))}</p>` : ''}
      ${primaryLinks.length ? `<div class="pf-actions">${primaryLinks.join('')}</div>` : ''}
      ${skills}
    </div>
  </section>`;
}

function renderAbout(d, config, preview) {
  if (!d.summary && !preview) return '';
  const summary = d.summary || 'Add a short summary to introduce your work, strengths and direction.';
  const meta = [];
  if (d.location) meta.push(`<span>${esc(d.location)}</span>`);
  if (d.headline) meta.push(`<span>${esc(d.headline)}</span>`);
  const paragraphs = summary.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const body = paragraphs.map((p) => `<p>${esc(p)}</p>`).join('');
  const cls = `pf-section pf-about about-${config.about}`;
  if (config.about === 'split') {
    return `<section class="${esc(cls)}" id="about"><div class="pf-wrap pf-split"><div><p class="pf-kicker">About</p><h2>${esc(d.fullName || 'About me')}</h2></div><div class="pf-about-body">${body}${meta.length ? `<div class="pf-meta">${meta.join('')}</div>` : ''}</div></div></section>`;
  }
  if (config.about === 'modern') {
    return `<section class="${esc(cls)}" id="about"><div class="pf-wrap"><p class="pf-kicker">About</p><blockquote class="pf-quote">${body}</blockquote>${meta.length ? `<div class="pf-meta">${meta.join('')}</div>` : ''}</div></section>`;
  }
  if (config.about === 'cards') {
    const cards = [`<article class="pf-card pf-about-card"><p class="pf-kicker">Profile</p>${body}</article>`];
    if (d.location) cards.push(`<article class="pf-card pf-about-card"><p class="pf-kicker">Based in</p><h3>${esc(d.location)}</h3></article>`);
    if (d.headline) cards.push(`<article class="pf-card pf-about-card"><p class="pf-kicker">Focus</p><h3>${esc(d.headline)}</h3></article>`);
    return `<section class="${esc(cls)}" id="about"><div class="pf-wrap"><p class="pf-kicker">About</p><div class="pf-about-cards">${cards.join('')}</div></div></section>`;
  }
  return `<section class="${esc(cls)}" id="about"><div class="pf-wrap"><p class="pf-kicker">About</p><h2>${esc(d.fullName || 'About me')}</h2><div class="pf-about-body">${body}</div>${meta.length ? `<div class="pf-meta">${meta.join('')}</div>` : ''}</div></section>`;
}

function experienceItem(e, index, style) {
  const dates = formatRange(e.start, e.end, e.current, false);
  const title = [e.role, e.company].filter(Boolean).join(' · ');
  const lines = splitLines(e.highlights);
  const body = `
      <div class="pf-item-head"><h3>${esc(title || 'Experience')}</h3>${dates ? `<span class="pf-dates">${esc(dates)}</span>` : ''}</div>
      ${e.location ? `<p class="pf-org">${esc(e.location)}</p>` : ''}
      ${bulletList(lines, 'pf-list')}`;
  if (style === 'accordion') {
    return `<details class="pf-exp-item pf-accordion"${index === 0 ? ' open' : ''}><summary><span>${esc(title || 'Experience')}</span>${dates ? `<em>${esc(dates)}</em>` : ''}</summary><div class="pf-accordion-body">${e.location ? `<p class="pf-org">${esc(e.location)}</p>` : ''}${bulletList(lines, 'pf-list')}</div></details>`;
  }
  return `<article class="pf-exp-item">${body}</article>`;
}

function renderExperience(d, config, preview) {
  if (!d.experience.length && !preview) return '';
  const list = d.experience.length ? d.experience : [{ role: 'Role or internship', company: 'Company', location: 'Location', start: '2025', end: '2026', current: false, highlights: 'Describe what you built, improved or delivered.\nAdd an outcome or number where you can.' }];
  const cls = `pf-section pf-experience exp-${config.experience}`;
  return `<section class="${esc(cls)}" id="experience"><div class="pf-wrap"><div class="pf-section-head"><p class="pf-kicker">Experience</p><h2>Where I have worked</h2></div><div class="pf-exp-list">${list.map((e, i) => experienceItem(e, i, config.experience)).join('')}</div></div></section>`;
}

function projectCard(p, style, index) {
  const tech = String(p.tech || '').split(',').map((s) => s.trim()).filter(Boolean);
  const actions = [];
  if (safeHref(p.link)) actions.push(`<a href="${escAttr(safeHref(p.link))}" rel="noopener noreferrer" target="_blank">Live project</a>`);
  if (safeHref(p.repo)) actions.push(`<a href="${escAttr(safeHref(p.repo))}" rel="noopener noreferrer" target="_blank">Source</a>`);
  const lines = splitLines(p.highlights);
  return `<article class="pf-card pf-project${index === 0 && style === 'featured' ? ' pf-project-featured' : ''}">
      <div class="pf-project-top"><span class="pf-project-num">${String(index + 1).padStart(2, '0')}</span>${tech.length ? `<div class="pf-tech">${tech.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}</div>
      <h3>${esc(p.name)}</h3>
      ${p.description ? `<p>${esc(p.description)}</p>` : ''}
      ${bulletList(lines, 'pf-list')}
      ${actions.length ? `<div class="pf-project-links">${actions.join('')}</div>` : ''}
    </article>`;
}

function renderProjects(d, config, preview) {
  if (!d.projects.length && !preview) return '';
  const list = d.projects.length ? d.projects : [
    { name: 'Featured project', description: 'Explain the problem, your approach and what the project does.', tech: 'Python, APIs', link: '', repo: '', highlights: '' },
    { name: 'Second project', description: 'Add a second piece of work that shows another skill.', tech: 'TypeScript, Web', link: '', repo: '', highlights: '' },
  ];
  const cls = `pf-section pf-projects proj-${config.projects}`;
  return `<section class="${esc(cls)}" id="projects"><div class="pf-wrap"><div class="pf-section-head"><p class="pf-kicker">Selected work</p><h2>Projects</h2></div><div class="pf-projects-grid">${list.map((p, i) => projectCard(p, config.projects, i)).join('')}</div></div></section>`;
}

function skillGroup(group) {
  return `<div class="pf-skill-group"><h3>${esc(group.category || 'Skills')}</h3><div class="pf-skill-items">${group.items.map((item) => `<span>${esc(item)}</span>`).join('')}</div></div>`;
}

function renderSkills(d, config, preview) {
  const hasSkills = d.skills.length > 0;
  if (config.skillsDisplay === 'hero' && !preview) return '';
  if (!hasSkills && !preview) return '';
  const groups = hasSkills ? d.skills : [{ category: 'Skills', items: ['Skill one', 'Skill two', 'Skill three'] }];
  const style = config.skills;
  let body = '';
  if (style === 'bars') {
    body = groups.map((g) => `<div class="pf-skill-group"><h3>${esc(g.category || 'Skills')}</h3><div class="pf-skill-bars">${g.items.map((item, i) => `<div class="pf-skill-bar" style="--i:${i}"><span>${esc(item)}</span><i aria-hidden="true"></i></div>`).join('')}</div></div>`).join('');
  } else if (style === 'circular') {
    body = groups.map((g) => `<div class="pf-skill-group"><h3>${esc(g.category || 'Skills')}</h3><div class="pf-skill-circles">${g.items.map((item) => `<span>${esc(item)}</span>`).join('')}</div></div>`).join('');
  } else if (style === 'grid') {
    body = `<div class="pf-skill-grid">${groups.flatMap((g) => g.items.map((item) => `<div class="pf-skill-tile"><span>${esc(item)}</span></div>`)).join('')}</div>`;
  } else if (style === 'minimal') {
    body = `<p class="pf-skill-inline">${groups.flatMap((g) => g.items).map((item) => esc(item)).join('<span aria-hidden="true"> / </span>')}</p>`;
  } else if (style === 'categories') {
    body = `<div class="pf-skill-categories">${groups.map(skillGroup).join('')}</div>`;
  } else {
    body = `<div class="pf-skill-tags">${groups.flatMap((g) => g.items).map((item) => `<span>${esc(item)}</span>`).join('')}</div>`;
  }
  return `<section class="pf-section pf-skills skills-${esc(style)}" id="skills"><div class="pf-wrap"><div class="pf-section-head"><p class="pf-kicker">Toolkit</p><h2>Skills</h2></div>${body}</div></section>`;
}

function renderEducation(d, config, preview) {
  if (!d.education.length && !preview) return '';
  const list = d.education.length ? d.education : [{ degree: 'Degree or programme', institution: 'Institution', location: '', start: '', end: '2026', details: '' }];
  return `<section class="pf-section pf-education" id="education"><div class="pf-wrap"><div class="pf-section-head"><p class="pf-kicker">Education</p><h2>Learning</h2></div><div class="pf-edu-list">${list.map((e) => `
      <article class="pf-card pf-edu-item">
        <div class="pf-item-head"><h3>${esc(e.degree || 'Education')}</h3>${(e.start || e.end) ? `<span class="pf-dates">${esc(formatRange(e.start, e.end, false, false))}</span>` : ''}</div>
        <p class="pf-org">${esc([e.institution, e.location].filter(Boolean).join(' · '))}</p>
        ${e.details ? `<p>${esc(e.details)}</p>` : ''}
      </article>`).join('')}</div></div></section>`;
}

function renderCertificates(certs, preview, origin) {
  if (!certs.length) return '';
  return `<section class="pf-section pf-certificates" id="certificates"><div class="pf-wrap"><div class="pf-section-head"><p class="pf-kicker">Verified credentials</p><h2>Certificates</h2></div><div class="pf-cert-grid">${certs.map((c) => {
    const fallbackVerify = c.public_id ? `${origin}/verify/?id=${encodeURIComponent(c.public_id)}` : '';
    const verify = c.verify_url || fallbackVerify;
    const date = dateLabel(c.issue_date);
    return `<article class="pf-card pf-cert">
        <span class="pf-verified">Verified by ${esc(c.issuer_name || 'The Coding Company')}</span>
        <h3>${esc(c.certificate_title || c.course_title || 'Certificate')}</h3>
        ${c.course_title && c.certificate_title && c.course_title !== c.certificate_title ? `<p class="pf-org">${esc(c.course_title)}</p>` : ''}
        ${date ? `<p class="pf-dates">Issued ${esc(date)}</p>` : ''}
        ${verify ? `<a class="pf-cert-link" href="${escAttr(verify)}" rel="noopener noreferrer" target="_blank">Verify credential ${esc(c.public_id || '')}</a>` : ''}
      </article>`;
  }).join('')}</div></div></section>`;
}

function renderContact(d, config, links, preview) {
  const emailVisible = d.email && !config.settings.hideEmail;
  const phoneVisible = d.phone && !config.settings.hidePhone;
  if (!emailVisible && !phoneVisible && !d.location && !links.length) {
    if (!preview) return '';
    return `<section class="pf-section pf-contact contact-${esc(config.contact)}" id="contact"><div class="pf-wrap"><div class="pf-contact-box"><p class="pf-kicker">Contact</p><h2>Let us talk</h2><p>Add your email, phone or profile links so visitors can reach you.</p></div></div></section>`;
  }
  const items = [];
  if (emailVisible) items.push(`<a class="pf-contact-item" href="mailto:${encodeURIComponent(d.email)}"><span>Email</span><strong>${esc(d.email)}</strong></a>`);
  if (phoneVisible) items.push(`<a class="pf-contact-item" href="tel:${escAttr(d.phone.replace(/[^0-9+]/g, ''))}"><span>Phone</span><strong>${esc(d.phone)}</strong></a>`);
  if (d.location) items.push(`<div class="pf-contact-item"><span>Location</span><strong>${esc(d.location)}</strong></div>`);
  for (const l of links) items.push(`<a class="pf-contact-item" href="${escAttr(l.url)}" rel="noopener noreferrer" target="_blank"><span>${esc(l.label)}</span><strong>${esc(l.url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</strong></a>`);
  return `<section class="pf-section pf-contact contact-${esc(config.contact)}" id="contact"><div class="pf-wrap"><div class="pf-contact-box"><div class="pf-section-head"><p class="pf-kicker">Contact</p><h2>Get in touch</h2></div><div class="pf-contact-grid">${items.join('')}</div></div></div></section>`;
}

const BASE_CSS = `
@font-face{font-family:'Gilroy';font-style:normal;font-weight:400;font-display:swap;src:url('/assets/fonts/gilroy/Gilroy-Regular.ttf') format('truetype')}
@font-face{font-family:'Gilroy';font-style:normal;font-weight:600;font-display:swap;src:url('/assets/fonts/gilroy/Gilroy-SemiBold.ttf') format('truetype')}
@font-face{font-family:'Gilroy';font-style:normal;font-weight:700;font-display:swap;src:url('/assets/fonts/gilroy/Gilroy-Bold.ttf') format('truetype')}
@font-face{font-family:'Gilroy';font-style:normal;font-weight:800;font-display:swap;src:url('/assets/fonts/gilroy/Gilroy-ExtraBold.ttf') format('truetype')}
@font-face{font-family:'Instrument Serif';font-style:normal;font-weight:400;font-display:swap;src:url('/assets/fonts/instrument-serif/InstrumentSerif-Regular.woff2') format('woff2')}
@font-face{font-family:'Instrument Serif';font-style:italic;font-weight:400;font-display:swap;src:url('/assets/fonts/instrument-serif/InstrumentSerif-Italic.woff2') format('woff2')}
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--font-body,'Gilroy','Inter',system-ui,sans-serif);line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:inherit}
img{max-width:100%}
.pf-wrap{width:min(1080px,100% - 44px);margin-inline:auto}
.pf-nav{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:14px max(22px,calc((100vw - 1080px)/2));background:color-mix(in srgb,var(--bg) 86%,transparent);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.pf-nav-brand{font-weight:700;text-decoration:none;letter-spacing:-.02em}
.pf-nav-links{display:flex;gap:18px;flex-wrap:wrap;justify-content:flex-end;font-size:13px}
.pf-nav-links a{color:var(--muted);text-decoration:none}
.pf-nav-links a:hover{color:var(--ink)}
.pf-section{padding:78px 0;border-top:1px solid var(--line)}
.pf-kicker{margin:0 0 10px;color:var(--accent);font-size:11px;font-weight:700;letter-spacing:.22em;text-transform:uppercase}
.pf-section h2{font-family:var(--font-head,'Gilroy',system-ui,sans-serif);font-size:clamp(28px,4vw,46px);line-height:1.08;letter-spacing:-.035em;margin:0 0 28px}
.pf-section-head{max-width:620px;margin-bottom:28px}
.pf-section-head h2{margin-bottom:0}
.pf-hero{position:relative;overflow:hidden;padding:clamp(70px,12vw,140px) 0;isolation:isolate}
.pf-hero-inner{position:relative;z-index:2;max-width:860px}
.pf-eyebrow{margin:0 0 18px;color:var(--accent);font-size:11px;font-weight:700;letter-spacing:.26em;text-transform:uppercase}
.pf-hero h1{font-family:var(--font-head,'Gilroy',system-ui,sans-serif);font-size:clamp(46px,8vw,94px);line-height:.96;letter-spacing:-.055em;margin:0;font-weight:800}
.pf-headline{margin:18px 0 0;font-size:clamp(18px,2.6vw,28px);color:var(--accent2);line-height:1.25;letter-spacing:-.02em}
.pf-lede{margin:20px 0 0;max-width:640px;color:var(--muted);font-size:clamp(15px,1.6vw,18px)}
.pf-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
.pf-btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:11px 20px;border-radius:999px;border:1px solid var(--line);text-decoration:none;font-weight:700;font-size:14px;background:transparent;color:var(--ink)}
.pf-btn:hover{border-color:var(--accent)}
.pf-btn-primary{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
.pf-hero-skills{display:flex;gap:8px;flex-wrap:wrap;margin-top:28px}
.pf-hero-skills span{border:1px solid var(--line);border-radius:999px;padding:6px 12px;font-size:12px;color:var(--muted)}
.pf-hero.hero-spotlight .pf-hero-inner{text-align:center;margin-inline:auto}
.pf-hero.hero-spotlight .pf-lede{margin-inline:auto}
.pf-hero.hero-spotlight .pf-actions,.pf-hero.hero-spotlight .pf-hero-skills{justify-content:center}
.pf-hero.hero-shiny-text h1{background:linear-gradient(100deg,var(--ink) 10%,var(--accent2) 42%,var(--ink) 66%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:pf-shine 8s linear infinite}
@keyframes pf-shine{to{background-position:220% 0}}
.pf-hero.hero-floating-shapes{background:radial-gradient(60% 70% at 78% 22%,color-mix(in srgb,var(--accent) 22%,transparent),transparent 70%),radial-gradient(50% 60% at 12% 80%,color-mix(in srgb,var(--accent2) 14%,transparent),transparent 72%)}
.pf-deco{position:absolute;inset:0;z-index:1;pointer-events:none}
.pf-deco-shapes span{position:absolute;border-radius:50%;filter:blur(8px);opacity:.45;background:linear-gradient(135deg,var(--accent),var(--accent2));animation:pf-float 12s ease-in-out infinite}
.pf-deco-shapes span:nth-child(1){width:240px;height:240px;right:8%;top:14%}
.pf-deco-shapes span:nth-child(2){width:130px;height:130px;right:30%;bottom:8%;animation-delay:-4s}
.pf-deco-shapes span:nth-child(3){width:70px;height:70px;left:9%;top:24%;animation-delay:-7s}
@keyframes pf-float{50%{transform:translate3d(0,-18px,0) rotate(8deg)}}
.pf-deco-boxes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;inset:auto 5% 12% auto;width:min(280px,32vw);height:min(200px,28vw);opacity:.4}
.pf-deco-boxes span{border:1px solid var(--accent);border-radius:14px;background:color-mix(in srgb,var(--accent) 10%,transparent);transition:transform .3s,background .3s}
.pf-deco-boxes span:hover{transform:translateY(-4px);background:color-mix(in srgb,var(--accent) 20%,transparent)}
.pf-hero.hero-interactive-boxes{background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:56px 56px}
.pf-deco-snow span{position:absolute;top:-12%;width:6px;height:6px;border-radius:50%;background:var(--ink);opacity:.5;animation:pf-snow 11s linear infinite}
.pf-deco-snow span:nth-child(1){left:8%;animation-delay:-1s}.pf-deco-snow span:nth-child(2){left:20%;animation-delay:-6s}.pf-deco-snow span:nth-child(3){left:33%;animation-delay:-3s}.pf-deco-snow span:nth-child(4){left:47%;animation-delay:-8s}.pf-deco-snow span:nth-child(5){left:61%;animation-delay:-2s}.pf-deco-snow span:nth-child(6){left:74%;animation-delay:-9s}.pf-deco-snow span:nth-child(7){left:86%;animation-delay:-5s}.pf-deco-snow span:nth-child(8){left:95%;animation-delay:-7s}
@keyframes pf-snow{to{transform:translate3d(24px,115vh,0)}}
.pf-hero.hero-animated-border .pf-hero-inner{padding:clamp(26px,5vw,58px);border-radius:26px;border:1px solid transparent;background:linear-gradient(var(--bg),var(--bg)) padding-box,linear-gradient(120deg,var(--accent),var(--accent2),transparent,var(--accent)) border-box;background-size:100% 100%,220% 220%;animation:pf-border 9s linear infinite}
@keyframes pf-border{to{background-position:0 0,220% 220%}}
.pf-split{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(24px,5vw,64px);align-items:start}
.pf-about-body p{margin:0 0 14px;color:var(--muted);font-size:16.5px}
.pf-about-body p:last-child{margin-bottom:0}
.pf-meta{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px;color:var(--muted);font-size:13px}
.pf-meta span{border:1px solid var(--line);border-radius:999px;padding:6px 12px}
.pf-quote{margin:0;font-family:var(--font-head,'Gilroy',system-ui,sans-serif);font-size:clamp(22px,3.4vw,38px);line-height:1.25;letter-spacing:-.03em}
.pf-quote p{margin:0 0 16px}
.pf-about-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:16px}
.pf-about-card p:last-child{margin-bottom:0}
.pf-about-card h3{margin:0;font-size:18px}
.pf-card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:22px}
.pf-card h3{margin:0 0 10px;font-size:18px;line-height:1.3}
.pf-card p{margin:0 0 10px;color:var(--muted);font-size:14.5px}
.pf-exp-list{display:grid;gap:16px}
.pf-exp-item{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:22px}
.pf-item-head{display:flex;justify-content:space-between;gap:14px;align-items:baseline;flex-wrap:wrap}
.pf-item-head h3{margin:0;font-size:19px}
.pf-dates{color:var(--accent);font-size:12px;letter-spacing:.04em;white-space:nowrap}
.pf-org{margin:4px 0 10px;color:var(--muted);font-size:13.5px}
.pf-list{margin:10px 0 0;padding-left:20px;color:var(--muted);font-size:14.5px}
.pf-list li{margin:5px 0}
.exp-cards .pf-exp-list{grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}
.exp-list .pf-exp-item{background:transparent;border:0;border-top:1px solid var(--line);border-radius:0;padding:22px 0}
.exp-list .pf-exp-list{gap:0}
.exp-timeline .pf-exp-list{position:relative;padding-left:26px;border-left:1px solid var(--line)}
.exp-timeline .pf-exp-item{position:relative}
.exp-timeline .pf-exp-item::before{content:'';position:absolute;left:-33px;top:28px;width:13px;height:13px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 4px var(--bg)}
.exp-chain .pf-exp-list{position:relative;gap:22px}
.exp-chain .pf-exp-item{position:relative}
.exp-chain .pf-exp-item::after{content:'';position:absolute;left:30px;bottom:-22px;width:1px;height:22px;background:var(--accent)}
.exp-chain .pf-exp-item:last-child::after{display:none}
.exp-detailed .pf-exp-item{padding:26px;border-left:3px solid var(--accent)}
.pf-accordion{background:var(--surface);border:1px solid var(--line);border-radius:16px;overflow:hidden}
.pf-accordion summary{display:flex;justify-content:space-between;gap:14px;align-items:center;padding:18px 20px;cursor:pointer;font-weight:700;list-style:none}
.pf-accordion summary::-webkit-details-marker{display:none}
.pf-accordion summary::after{content:'+';color:var(--accent);font-size:20px;line-height:1}
.pf-accordion[open] summary::after{content:'-'}
.pf-accordion summary em{color:var(--accent);font-style:normal;font-size:12px;margin-left:auto}
.pf-accordion-body{padding:0 20px 20px}
.pf-projects-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:16px}
.pf-project{display:flex;flex-direction:column}
.pf-project-top{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;margin-bottom:14px}
.pf-project-num{color:var(--accent);font-size:12px;letter-spacing:.14em}
.pf-tech{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.pf-tech span{font-size:10.5px;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:3px 8px}
.pf-project-links{display:flex;gap:14px;margin-top:auto;padding-top:14px;flex-wrap:wrap}
.pf-project-links a{color:var(--accent);font-size:13px;font-weight:700;text-decoration:none}
.pf-project-links a:hover{text-decoration:underline}
.proj-masonry .pf-projects-grid{display:block;columns:2;column-gap:16px}
.proj-masonry .pf-project{break-inside:avoid;margin:0 0 16px}
.proj-carousel .pf-projects-grid{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:12px}
.proj-carousel .pf-project{flex:0 0 min(82vw,360px);scroll-snap-align:start}
.proj-featured .pf-projects-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.proj-featured .pf-project-featured{grid-column:1/-1;padding:30px}
.proj-featured .pf-project-featured h3{font-size:clamp(22px,3vw,32px)}
.proj-minimal .pf-projects-grid{display:grid;grid-template-columns:1fr;gap:0}
.proj-minimal .pf-project{border:0;border-top:1px solid var(--line);border-radius:0;background:transparent;padding:22px 0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:20px}
.proj-minimal .pf-project-top{grid-column:1/-1;margin:0}
.proj-minimal .pf-project h3{margin:0}
.proj-minimal .pf-project p{margin:0}
.proj-showcase .pf-projects-grid{grid-template-columns:1fr;gap:20px}
.proj-showcase .pf-project{padding:28px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:12px 28px}
.proj-showcase .pf-project-top{grid-column:1/-1;margin:0}
.proj-showcase .pf-project h3{font-size:24px;margin:0}
.proj-showcase .pf-project .pf-list,.proj-showcase .pf-project .pf-project-links{grid-column:2}
.pf-skill-groups,.pf-skill-categories{display:grid;gap:22px}
.pf-skill-group h3{margin:0 0 10px;font-size:14px;color:var(--accent)}
.pf-skill-tags,.pf-skill-items{display:flex;flex-wrap:wrap;gap:8px}
.pf-skill-tags span,.pf-skill-items span,.pf-hero-skills span{background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:7px 13px;font-size:13px;color:var(--ink)}
.pf-skill-circles{display:flex;flex-wrap:wrap;gap:12px}
.pf-skill-circles span{display:inline-flex;align-items:center;justify-content:center;min-width:88px;height:88px;padding:10px;border-radius:50%;border:1px solid var(--line);background:var(--surface);font-size:12px;text-align:center}
.pf-skill-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
.pf-skill-tile{border:1px solid var(--line);border-radius:14px;padding:16px;background:var(--surface);font-size:14px;font-weight:600}
.pf-skill-bars{display:grid;gap:10px}
.pf-skill-bar{position:relative;display:flex;align-items:center;min-height:40px;padding:8px 13px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--surface);font-size:13.5px}
.pf-skill-bar i{position:absolute;inset:0 auto 0 0;width:calc(52% + (var(--i,0) * 6%));max-width:92%;background:linear-gradient(90deg,color-mix(in srgb,var(--accent) 26%,transparent),transparent);z-index:0}
.pf-skill-bar span{position:relative;z-index:1}
.pf-skill-inline{margin:0;color:var(--muted);line-height:2}
.pf-skill-inline span{color:var(--accent)}
.pf-edu-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:16px}
.pf-edu-item p:last-child{margin-bottom:0}
.pf-certificates{background:color-mix(in srgb,var(--accent) 5%,var(--bg))}
.pf-cert-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:16px}
.pf-cert{display:flex;flex-direction:column;gap:6px;border-color:color-mix(in srgb,var(--accent) 34%,var(--line))}
.pf-verified{align-self:flex-start;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--accent);border:1px solid var(--line);border-radius:999px;padding:4px 9px}
.pf-cert h3{margin:4px 0 0}
.pf-cert-link{margin-top:auto;padding-top:10px;color:var(--accent);font-size:12.5px;font-weight:700;text-decoration:none;word-break:break-word}
.pf-cert-link:hover{text-decoration:underline}
.pf-contact-box{border:1px solid var(--line);border-radius:22px;background:var(--surface);padding:clamp(22px,4vw,40px)}
.contact-split .pf-contact-box{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:28px;align-items:start;background:transparent}
.contact-split .pf-section-head{margin:0}
.contact-floating .pf-contact-box{box-shadow:0 24px 60px rgba(0,0,0,.26)}
.contact-minimal .pf-contact-box{border:0;background:transparent;border-radius:0;padding-inline:0}
.contact-modern .pf-contact-box{background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 18%,var(--surface)),var(--surface) 58%)}
.contact-card .pf-contact-box{border-color:color-mix(in srgb,var(--accent) 32%,var(--line))}
.pf-contact-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px}
.pf-contact-item{display:flex;flex-direction:column;gap:3px;padding:14px 16px;border:1px solid var(--line);border-radius:12px;text-decoration:none;background:color-mix(in srgb,var(--bg) 70%,transparent);min-width:0}
.pf-contact-item span{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent)}
.pf-contact-item strong{font-size:13.5px;font-weight:600;overflow-wrap:anywhere}
.pf-footer{border-top:1px solid var(--line);padding:26px 0 34px;color:var(--muted);font-size:12.5px}
.pf-footer-inner{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
.pf-footer a{color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.pf-skip{position:fixed;left:-9999px;top:8px;z-index:99;background:var(--accent);color:var(--accent-ink);padding:10px 14px;border-radius:8px;text-decoration:none;font-weight:700}
.pf-skip:focus{left:12px}
@media(max-width:720px){.pf-split,.contact-split .pf-contact-box{grid-template-columns:1fr}.proj-masonry .pf-projects-grid{columns:1}.proj-featured .pf-projects-grid{grid-template-columns:1fr}.proj-minimal .pf-project,.proj-showcase .pf-project{grid-template-columns:1fr}.proj-showcase .pf-project .pf-list,.proj-showcase .pf-project .pf-project-links{grid-column:auto}.pf-nav-links{display:none}.pf-section{padding:56px 0}.pf-deco-boxes{display:none}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{animation:none!important;transition:none!important}}
`;

const TEMPLATE_CSS = {
  ember: '.tpl-ember{--font-head:"Instrument Serif",Georgia,serif}.tpl-ember .pf-hero h1{font-weight:400;font-style:italic}.tpl-ember .pf-card,.tpl-ember .pf-exp-item{border-radius:22px}',
  frost: '.tpl-frost .pf-card,.tpl-frost .pf-exp-item,.tpl-frost .pf-contact-box{background:color-mix(in srgb,var(--surface) 72%,transparent);backdrop-filter:blur(16px);border-radius:26px}.tpl-frost .pf-hero h1{font-weight:600}',
  aurora: '.tpl-aurora .pf-hero{background:radial-gradient(60% 80% at 20% 10%,color-mix(in srgb,var(--accent) 22%,transparent),transparent 65%),radial-gradient(55% 75% at 85% 60%,color-mix(in srgb,var(--accent2) 14%,transparent),transparent 70%)}.tpl-aurora .pf-hero h1{background:linear-gradient(110deg,var(--ink),var(--accent2));-webkit-background-clip:text;background-clip:text;color:transparent}',
  orbit: '.tpl-orbit{--radius:6px}.tpl-orbit .pf-card,.tpl-orbit .pf-exp-item,.tpl-orbit .pf-contact-box{border-radius:6px}.tpl-orbit .pf-eyebrow,.tpl-orbit .pf-kicker{letter-spacing:.3em}.tpl-orbit .pf-hero h1{text-transform:uppercase;font-size:clamp(40px,7.2vw,84px)}',
  noir: '.tpl-noir .pf-hero{background:#f4f0e7;color:#16130d}.tpl-noir .pf-hero .pf-eyebrow{color:#8a6513}.tpl-noir .pf-hero h1{color:#16130d}.tpl-noir .pf-hero .pf-headline{color:#6d5320}.tpl-noir .pf-hero .pf-lede{color:#514938}.tpl-noir .pf-hero .pf-btn{color:#16130d;border-color:rgba(22,19,13,.25)}.tpl-noir .pf-hero .pf-btn-primary{background:#16130d;border-color:#16130d;color:#fff}.tpl-noir .pf-btn{border-radius:6px}.tpl-noir .pf-card{border-radius:8px}',
  cascade: '.tpl-cascade .pf-hero h1{font-weight:700;letter-spacing:-.04em}.tpl-cascade .pf-card{border-radius:24px}.tpl-cascade .pf-hero{background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 12%,var(--bg)),var(--bg))}',
  editorial: '.tpl-editorial{--font-head:"Instrument Serif",Georgia,serif}.tpl-editorial h1,.tpl-editorial h2,.tpl-editorial h3{font-weight:400}.tpl-editorial .pf-section h2{letter-spacing:-.02em}.tpl-editorial .pf-hero h1{font-style:italic}.tpl-editorial .pf-card{border-radius:4px;background:transparent;border-width:1px 0 0;padding:22px 0}',
  studio: '.tpl-studio .pf-hero h1{font-weight:800;text-transform:uppercase;letter-spacing:-.06em}.tpl-studio .pf-card,.tpl-studio .pf-exp-item{border-radius:4px;border-width:2px}.tpl-studio .pf-section h2{font-weight:800;text-transform:uppercase}',
  ledger: '.tpl-ledger .pf-hero h1{font-weight:600;letter-spacing:-.03em}.tpl-ledger .pf-card,.tpl-ledger .pf-exp-item{border-radius:8px}.tpl-ledger .pf-dates,.tpl-ledger .pf-project-num{font-variant-numeric:tabular-nums}.tpl-ledger .pf-eyebrow,.tpl-ledger .pf-kicker{font-family:"Gilroy",monospace}',
  aperture: '.tpl-aperture .pf-hero{background:radial-gradient(70% 80% at 50% 30%,color-mix(in srgb,var(--accent) 16%,transparent),transparent 65%),var(--bg)}.tpl-aperture .pf-card,.tpl-aperture .pf-exp-item{border-radius:2px}.tpl-aperture .pf-projects-grid{gap:10px}',
  form: '.tpl-form .pf-card,.tpl-form .pf-exp-item,.tpl-form .pf-contact-box{border-radius:0}.tpl-form .pf-hero h1{font-weight:700;letter-spacing:-.06em;text-transform:uppercase}.tpl-form .pf-section h2{text-transform:uppercase;letter-spacing:-.02em;font-size:clamp(24px,3vw,36px)}',
  momentum: '.tpl-momentum .pf-hero{background:linear-gradient(115deg,color-mix(in srgb,var(--accent) 16%,var(--bg)),var(--bg) 55%)}.tpl-momentum .pf-card{border-radius:14px;border-top:2px solid var(--accent)}.tpl-momentum .pf-hero h1{font-style:italic;font-family:"Instrument Serif",Georgia,serif;font-weight:400}',
  clarity: '.tpl-clarity .pf-hero{padding-block:clamp(60px,9vw,110px)}.tpl-clarity .pf-card,.tpl-clarity .pf-exp-item{box-shadow:none;background:transparent}.tpl-clarity .pf-section{padding:64px 0}.tpl-clarity .pf-hero h1{font-weight:700;letter-spacing:-.04em}',
  terminal: '.tpl-terminal{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace}.tpl-terminal h1,.tpl-terminal h2,.tpl-terminal h3{font-family:inherit}.tpl-terminal .pf-hero h1{font-size:clamp(34px,6vw,64px);letter-spacing:-.03em}.tpl-terminal .pf-hero h1::before{content:"> ";color:var(--accent)}.tpl-terminal .pf-card,.tpl-terminal .pf-exp-item{border-radius:6px}.tpl-terminal .pf-kicker::before{content:"// "}',
  blueprint: '.tpl-blueprint{background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:32px 32px}.tpl-blueprint .pf-nav,.tpl-blueprint .pf-hero,.tpl-blueprint .pf-section,.tpl-blueprint .pf-footer{background:color-mix(in srgb,var(--bg) 88%,transparent)}.tpl-blueprint .pf-card,.tpl-blueprint .pf-exp-item{border-style:dashed;border-radius:4px}.tpl-blueprint .pf-kicker,.tpl-blueprint .pf-eyebrow{font-family:ui-monospace,Menlo,monospace}',
  canvas: '.tpl-canvas .pf-card,.tpl-canvas .pf-exp-item,.tpl-canvas .pf-contact-box{border-radius:28px}.tpl-canvas .pf-hero h1{font-weight:600;letter-spacing:-.045em}.tpl-canvas .pf-btn{border-radius:16px}',
  executive: '.tpl-executive{--font-head:"Instrument Serif",Georgia,serif}.tpl-executive .pf-hero h1{font-weight:400}.tpl-executive .pf-wrap{width:min(980px,100% - 48px)}.tpl-executive .pf-card,.tpl-executive .pf-exp-item{border-radius:4px;background:transparent}.tpl-executive .pf-section{padding:70px 0}',
  journal: '.tpl-journal{--font-head:"Instrument Serif",Georgia,serif}.tpl-journal .pf-hero h1{font-weight:400;font-style:italic}.tpl-journal .pf-about-body p:first-child::first-letter{float:left;font-family:"Instrument Serif",Georgia,serif;font-size:3.4em;line-height:.82;padding:4px 8px 0 0;color:var(--accent)}.tpl-journal .pf-card{border-radius:4px}',
  signal: '.tpl-signal .pf-hero{background:radial-gradient(60% 65% at 75% 10%,color-mix(in srgb,var(--accent) 26%,transparent),transparent 65%),var(--bg)}.tpl-signal .pf-card,.tpl-signal .pf-exp-item{box-shadow:0 0 0 1px color-mix(in srgb,var(--accent) 20%,transparent),0 16px 40px rgba(0,0,0,.22)}.tpl-signal .pf-hero h1{text-shadow:0 0 34px color-mix(in srgb,var(--accent) 48%,transparent)}',
  prism: '.tpl-prism .pf-card{border-color:transparent;background:linear-gradient(var(--surface),var(--surface)) padding-box,linear-gradient(135deg,var(--accent),var(--accent2),transparent,var(--accent)) border-box;background-size:100% 100%,200% 200%}.tpl-prism .pf-hero h1{background:linear-gradient(110deg,var(--accent),var(--ink) 45%,var(--accent2));-webkit-background-clip:text;background-clip:text;color:transparent}',
  spectrum: '.tpl-spectrum .pf-hero{background:radial-gradient(50% 60% at 15% 15%,color-mix(in srgb,var(--accent) 24%,transparent),transparent 60%),radial-gradient(50% 60% at 85% 70%,color-mix(in srgb,var(--accent2) 16%,transparent),transparent 65%),var(--bg)}.tpl-spectrum .pf-card{border-radius:20px}.tpl-spectrum .pf-hero h1{background:linear-gradient(100deg,var(--ink),var(--accent2),var(--accent));-webkit-background-clip:text;background-clip:text;color:transparent}',
};

function paletteVars(palette) {
  return `--accent:${palette.accent};--accent2:${palette.accent2};--accent-ink:#111006;--bg:${palette.bg};--bg2:${palette.bg2};--surface:${palette.surface};--ink:${palette.ink};--muted:${palette.muted};--line:${palette.line}`;
}

function safeJson(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function renderPortfolio({ portfolio, preview = false, origin = 'https://thecodingcompany.io' } = {}) {
  const p = portfolio && typeof portfolio === 'object' ? portfolio : {};
  const data = sanitizeData(p.data || p);
  const config = sanitizeConfig(p.config || {});
  const template = findTemplate(config.templateId);
  const palette = findPalette(config.colorPalette);
  const slug = String(p.slug || '').trim();
  const baseOrigin = String(origin || 'https://thecodingcompany.io').replace(/\/+$/, '');
  const certs = Array.isArray(p.certificates) ? p.certificates.filter((c) => c && c.public_id) : [];
  const showCerts = config.settings.showCertificates ? certs : [];
  const links = collectLinks(data);
  const name = data.fullName || (preview ? 'Your Name' : 'Portfolio');
  const headline = data.headline || (preview ? 'Your professional headline' : '');
  const description = (data.summary || [headline, data.fullName].filter(Boolean).join(' — ') || `${name} portfolio`).replace(/\s+/g, ' ').trim().slice(0, 155);
  const pageTitle = `${name}${headline ? ` — ${headline}` : ''} | Portfolio`;
  const canonical = !preview && slug ? `${baseOrigin}/portfolio/${encodeURIComponent(slug)}/` : '';
  const nav = [];
  if (data.summary || preview) nav.push(['about', 'About']);
  if (data.experience.length || preview) nav.push(['experience', 'Experience']);
  if (data.projects.length || preview) nav.push(['projects', 'Projects']);
  if ((data.skills.length && config.skillsDisplay !== 'hero') || preview) nav.push(['skills', 'Skills']);
  if (showCerts.length) nav.push(['certificates', 'Certificates']);
  if (data.email || data.phone || data.location || links.length || preview) nav.push(['contact', 'Contact']);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    ...(headline ? { jobTitle: headline } : {}),
    ...(data.location ? { address: data.location } : {}),
    ...(links.length ? { sameAs: links.map((l) => l.url) } : {}),
    ...(data.skills.length ? { knowsAbout: data.skills.flatMap((g) => g.items).slice(0, 30) } : {}),
    ...(canonical ? { url: canonical } : {}),
  };

  const titleTag = preview ? `Preview — ${pageTitle}` : pageTitle;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titleTag)}</title>
<meta name="description" content="${escAttr(description)}">
<meta name="robots" content="${config.settings.noindex || preview ? 'noindex, nofollow' : 'index, follow'}">
${canonical ? `<link rel="canonical" href="${escAttr(canonical)}">` : ''}
<meta property="og:type" content="profile">
<meta property="og:title" content="${escAttr(pageTitle)}">
<meta property="og:description" content="${escAttr(description)}">
${canonical ? `<meta property="og:url" content="${escAttr(canonical)}">` : ''}
<meta property="og:image" content="${escAttr(baseOrigin + '/tcc-og.png')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${escAttr(palette.bg)}">
<link rel="stylesheet" href="/assets/css/tcc-theme.css">
<style>:root{${paletteVars(palette)}}${BASE_CSS}${TEMPLATE_CSS[template.id] || ''}</style>
<script type="application/ld+json">${safeJson(jsonLd)}</script>
</head>
<body class="tpl-${escAttr(template.id)} palette-${escAttr(palette.id)} hero-${escAttr(config.hero)} about-${escAttr(config.about)} exp-${escAttr(config.experience)} proj-${escAttr(config.projects)} skills-${escAttr(config.skills)} skills-${escAttr(config.skillsDisplay)} contact-${escAttr(config.contact)}">
<a class="pf-skip" href="#main">Skip to content</a>
<header class="pf-nav">
  <a class="pf-nav-brand" href="#top">${esc(name)}</a>
  <nav class="pf-nav-links" aria-label="Portfolio sections">${nav.map(([id, label]) => `<a href="#${id}">${esc(label)}</a>`).join('')}</nav>
</header>
<main id="main">
${renderHero(data, config, preview)}
${renderAbout(data, config, preview)}
${renderExperience(data, config, preview)}
${renderProjects(data, config, preview)}
${renderSkills(data, config, preview)}
${renderEducation(data, config, preview)}
${renderCertificates(showCerts, preview, baseOrigin)}
${renderContact(data, config, links, preview)}
</main>
<footer class="pf-footer"><div class="pf-wrap pf-footer-inner">
  <span>${esc(name)}${headline ? ` · ${esc(headline)}` : ''}</span>
  ${config.settings.builtWithBadge ? `<span>Built with <a href="${escAttr(baseOrigin + '/')}">The Coding Company</a></span>` : '<span></span>'}
</div></footer>
</body>
</html>`;

  return {
    html,
    title: pageTitle,
    description,
    noindex: Boolean(config.settings.noindex || preview),
    template: template.id,
    palette: palette.id,
  };
}

function renderPortfolioNotFound(origin = 'https://thecodingcompany.io') {
  const baseOrigin = String(origin || 'https://thecodingcompany.io').replace(/\/+$/, '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Portfolio not found | The Coding Company</title>
<meta name="robots" content="noindex, nofollow">
<style>body{margin:0;background:#070604;color:#fffaf0;font-family:'Gilroy',system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;padding:24px;text-align:center}a{color:#CFA935}p{color:#c9bba0;max-width:34em}</style>
</head>
<body><main><h1>Portfolio not found</h1><p>This portfolio is not published or the address is incorrect.</p><p><a href="${escAttr(baseOrigin + '/resume/')}">Build a portfolio with The Coding Company</a></p></main></body>
</html>`;
}

module.exports = { renderPortfolio, renderPortfolioNotFound, paletteVars, BASE_CSS };
