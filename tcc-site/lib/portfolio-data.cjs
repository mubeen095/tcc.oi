/* Validation, sanitization and rule-based Portfolio Check for TCC portfolios.
 * Pure functions shared by production APIs and the local-dev handler. */
'use strict';

const RESERVED_SLUGS = new Set([
  'admin', 'api', 'login', 'logout', 'register', 'member', 'members', 'verify',
  'resume', 'portfolio', 'portfolios', 'lms', 'cert', 'certs', 'certificates',
  'cert-plus', 'prep+', 'domains', 'assessment', 'blog', 'projects', 'roadmaps',
  'placement', 'about', 'pricing', 'templates', 'guides', 'terms', 'privacy',
  'contact', 'careers', 'webinars', 'worksim', 'outcomes', 'partners',
  'diagnostic', 'enrol', '100-club', 'bootcamps', 'gigs', 'assets', 'static',
  'favicon.ico', 'robots.txt', 'sitemap.xml', 'llms.txt', 'llms.json',
  'llms-full.txt', 'ai.txt', 'faq.jsonl', 'manifest.json', 'sw.js', 'api-docs',
  'tcc', 'thecodingcompany', 'www', 'mail', 'support', 'help', 'status',
]);

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

function text(value, max) {
  return String(value == null ? '' : value)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}

function oneLine(value, max) {
  return text(value, max).replace(/\s+/g, ' ').trim().slice(0, max);
}

function safeEmail(value) {
  const v = oneLine(value, 254).toLowerCase();
  if (!v) return '';
  return /^[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[a-z]{2,}$/i.test(v) ? v : '';
}

function safePhone(value) {
  const v = oneLine(value, 40);
  if (!v) return '';
  return /^[0-9+().\-\s]{6,40}$/.test(v) ? v : '';
}

function safeHttpUrl(value, max = 500) {
  let v = oneLine(value, Math.max(max, 500));
  if (!v) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(v) && !/^https?:\/\//i.test(v)) return '';
  if (!/^https?:\/\//i.test(v)) {
    if (!/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i.test(v)) return '';
    v = 'https://' + v;
  }
  try {
    const u = new URL(v);
    if (!['http:', 'https:'].includes(u.protocol)) return '';
    if (u.username || u.password) return '';
    if (!u.hostname || u.hostname.length > 253) return '';
    const out = u.toString();
    return out.length <= max ? out : '';
  } catch (_) {
    return '';
  }
}

function cleanStringList(value, maxItems = 30, maxLen = 80) {
  const arr = Array.isArray(value) ? value : String(value == null ? '' : value).split(/[\n,|•]+/);
  const out = [];
  const seen = new Set();
  for (const item of arr) {
    const v = oneLine(item, maxLen);
    const key = v.toLowerCase();
    if (!v || seen.has(key)) continue;
    seen.add(key);
    out.push(v);
    if (out.length >= maxItems) break;
  }
  return out;
}

function list(value, maxItems) {
  return Array.isArray(value) ? value.slice(0, maxItems) : [];
}

function sanitizeData(input) {
  const raw = input && typeof input === 'object' && !Array.isArray(input) ? input : {};

  const links = [];
  for (const item of list(raw.links, 12)) {
    const label = oneLine(item && (item.label || item.name), 80);
    const url = safeHttpUrl(item && (item.url || item.href));
    if (label && url) links.push({ label, url });
  }

  const experience = [];
  for (const item of list(raw.experience, 20)) {
    if (!item || typeof item !== 'object') continue;
    const role = oneLine(item.role || item.title || item.position, 140);
    const company = oneLine(item.company || item.organization || item.employer, 140);
    if (!role && !company) continue;
    experience.push({
      role,
      company,
      location: oneLine(item.location, 120),
      start: oneLine(item.start || item.start_date, 40),
      end: oneLine(item.end || item.end_date, 40),
      current: item.current === true || item.current === 'true' || item.current === 1,
      highlights: text(item.highlights || item.description || item.summary, 2500),
    });
  }

  const education = [];
  for (const item of list(raw.education, 12)) {
    if (!item || typeof item !== 'object') continue;
    const degree = oneLine(item.degree || item.program || item.field, 160);
    const institution = oneLine(item.institution || item.school || item.college, 160);
    if (!degree && !institution) continue;
    education.push({
      degree,
      institution,
      location: oneLine(item.location, 120),
      start: oneLine(item.start || item.start_year, 40),
      end: oneLine(item.end || item.end_year || item.graduation_year, 40),
      details: text(item.details || item.description, 1200),
    });
  }

  const projects = [];
  for (const item of list(raw.projects, 24)) {
    if (!item || typeof item !== 'object') continue;
    const name = oneLine(item.name || item.title, 140);
    if (!name) continue;
    projects.push({
      name,
      description: text(item.description || item.summary, 1600),
      tech: cleanStringList(item.tech || item.technologies || item.stack, 20, 40).join(', '),
      link: safeHttpUrl(item.link || item.live_url || item.url),
      repo: safeHttpUrl(item.repo || item.github || item.repository),
      highlights: text(item.highlights, 1200),
    });
  }

  const skills = [];
  for (const item of list(raw.skills, 20)) {
    if (typeof item === 'string') {
      const items = cleanStringList(item, 30, 60);
      if (items.length) skills.push({ category: 'Skills', items });
      continue;
    }
    if (!item || typeof item !== 'object') continue;
    const items = cleanStringList(item.items || item.skills || item.values, 30, 60);
    if (!items.length) continue;
    skills.push({ category: oneLine(item.category || item.name, 80) || 'Skills', items });
  }

  return {
    fullName: oneLine(raw.fullName || raw.name, 120),
    headline: oneLine(raw.headline || raw.title || raw.role, 160),
    email: safeEmail(raw.email),
    phone: safePhone(raw.phone),
    location: oneLine(raw.location || raw.city, 120),
    website: safeHttpUrl(raw.website || raw.portfolio_url),
    linkedin: safeHttpUrl(raw.linkedin || raw.linkedin_url),
    github: safeHttpUrl(raw.github || raw.github_url),
    summary: text(raw.summary || raw.about || raw.bio, 3000),
    links: links.slice(0, 12),
    experience,
    education,
    projects,
    skills,
  };
}

function defaultDataForMember(member) {
  const raw = member || {};
  return sanitizeData({ fullName: raw.name || '', email: raw.email || '' });
}

function normalizeSlug(value) {
  return String(value == null ? '' : value).trim().toLowerCase();
}

function validateSlug(value) {
  const slug = normalizeSlug(value);
  if (!slug) return { ok: false, error: 'Choose a portfolio address.' };
  if (slug.length < 3 || slug.length > 40) return { ok: false, error: 'Use 3 to 40 characters for the portfolio address.' };
  if (!SLUG_RE.test(slug) || slug.includes('--')) {
    return { ok: false, error: 'Use lowercase letters, numbers and single hyphens; start and end with a letter or number.' };
  }
  if (RESERVED_SLUGS.has(slug)) return { ok: false, error: 'That address is reserved. Choose another.' };
  return { ok: true, slug };
}

function suggestSlug(name, email) {
  const source = String(name || String(email || '').split('@')[0] || 'portfolio');
  let base = source
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
    .replace(/-+$/g, '');
  if (!base || base.length < 3) base = 'my-portfolio';
  if (RESERVED_SLUGS.has(base)) base = `${base}-work`;
  if (SLUG_RE.test(base)) return base;
  return 'my-portfolio';
}

function hasPublishableContent(data) {
  const d = sanitizeData(data);
  if (d.fullName.length < 2) return { ok: false, error: 'Add your name before publishing.' };
  const hasSection = d.summary.length >= 20 || d.experience.length > 0 || d.projects.length > 0 || d.skills.length > 0 || d.education.length > 0;
  if (!hasSection) return { ok: false, error: 'Add a summary, experience, project, education or skills section before publishing.' };
  return { ok: true };
}

function portfolioCheck(input, certificates) {
  const d = sanitizeData(input);
  const certs = Array.isArray(certificates) ? certificates : [];
  const skillCount = d.skills.reduce((n, s) => n + s.items.length, 0);
  const expWithDetail = d.experience.filter((e) => (e.start || e.end) && e.highlights.trim().length >= 20).length;
  const projWithLink = d.projects.filter((p) => p.link || p.repo).length;
  const projWithDescription = d.projects.filter((p) => p.description.trim().length >= 30).length;

  const checks = [
    {
      id: 'name', weight: 14, severity: 'high', title: 'Add your full name',
      detail: 'Your name is the clearest heading recruiters look for first.',
      ok: d.fullName.length >= 2 && d.fullName !== 'Your Name',
    },
    {
      id: 'headline', weight: 8, severity: 'medium', title: 'Add a professional headline',
      detail: 'Say what you do in one line, such as "AI engineer building retrieval tools".',
      ok: d.headline.length >= 3,
    },
    {
      id: 'summary', weight: 12, severity: 'high', title: 'Write a short professional summary',
      detail: d.summary ? 'Expand your summary to at least 40 characters so it explains your focus.' : 'Add two or three sentences about your work, strengths and what you want to build next.',
      ok: d.summary.length >= 40,
    },
    {
      id: 'contact', weight: 8, severity: 'high', title: 'Add a way to contact you',
      detail: 'Include an email address, phone number or a contact link.',
      ok: Boolean(d.email || d.phone || d.website || d.linkedin || d.links.length),
    },
    {
      id: 'projects', weight: 14, severity: 'high', title: 'Add at least one project',
      detail: 'Projects show what you can build; add a title and a clear description.',
      ok: d.projects.length > 0,
    },
    {
      id: 'project_evidence', weight: 8, severity: 'medium', title: 'Link to project proof',
      detail: 'Add a live link or repository URL to at least one project so reviewers can inspect it.',
      ok: projWithLink > 0,
    },
    {
      id: 'project_descriptions', weight: 6, severity: 'medium', title: 'Describe each project',
      detail: 'Give every project at least a sentence about the problem, your approach and the result.',
      ok: d.projects.length > 0 && projWithDescription === d.projects.length,
    },
    {
      id: 'experience', weight: 12, severity: 'high', title: 'Add your experience',
      detail: 'Include internships, part-time work, freelance work or significant responsibilities.',
      ok: d.experience.length > 0,
    },
    {
      id: 'experience_detail', weight: 6, severity: 'medium', title: 'Add dates and outcomes to experience',
      detail: 'Each experience entry should have dates and a line describing what you changed or delivered.',
      ok: d.experience.length > 0 && expWithDetail === d.experience.length,
    },
    {
      id: 'education', weight: 5, severity: 'low', title: 'Add your education',
      detail: 'Add your degree, institution and graduation year.',
      ok: d.education.length > 0,
    },
    {
      id: 'skills', weight: 8, severity: 'medium', title: 'List your skills',
      detail: 'Add at least three relevant skills so visitors can scan your toolkit.',
      ok: skillCount >= 3,
    },
    {
      id: 'links', weight: 6, severity: 'medium', title: 'Add profile or portfolio links',
      detail: 'Link your GitHub, LinkedIn or personal site to give visitors more context.',
      ok: Boolean(d.website || d.linkedin || d.github || d.links.length),
    },
    {
      id: 'certificates', weight: 3, severity: 'low', title: 'Add verified TCC certificates',
      detail: 'Verified certificates appear here automatically when your TCC member account has active credentials.',
      ok: certs.length > 0,
    },
  ];

  const earned = checks.reduce((sum, c) => sum + (c.ok ? c.weight : 0), 0);
  const total = checks.reduce((sum, c) => sum + c.weight, 0);
  const score = Math.round((earned / total) * 100);
  const issues = checks
    .filter((c) => !c.ok)
    .map((c) => ({ id: c.id, severity: c.severity, title: c.title, detail: c.detail }));
  const label = score >= 85 ? 'Strong' : score >= 65 ? 'Good' : score >= 40 ? 'Getting there' : 'Needs work';

  return {
    score,
    label,
    passed: checks.filter((c) => c.ok).length,
    total: checks.length,
    issues,
    stats: {
      experience: d.experience.length,
      projects: d.projects.length,
      education: d.education.length,
      skillCategories: d.skills.length,
      skills: skillCount,
      links: (d.website ? 1 : 0) + (d.linkedin ? 1 : 0) + (d.github ? 1 : 0) + d.links.length,
      certificates: certs.length,
    },
  };
}

module.exports = {
  RESERVED_SLUGS,
  text,
  oneLine,
  safeEmail,
  safePhone,
  safeHttpUrl,
  cleanStringList,
  sanitizeData,
  defaultDataForMember,
  normalizeSlug,
  validateSlug,
  suggestSlug,
  hasPublishableContent,
  portfolioCheck,
};
