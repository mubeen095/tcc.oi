const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const templates = require(path.join(ROOT, 'lib/portfolio-templates.cjs'));
const dataUtil = require(path.join(ROOT, 'lib/portfolio-data.cjs'));
const { renderPortfolio, renderPortfolioNotFound } = require(path.join(ROOT, 'lib/portfolio-render.cjs'));
const local = require(path.join(ROOT, 'lib/resume-local.cjs'));

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    writeHead(status, headers = {}) {
      this.statusCode = status;
      for (const [k, v] of Object.entries(headers)) this.headers[k.toLowerCase()] = v;
    },
    end(body) { if (body != null) this.body = String(body); },
  };
}

function mockReq({ method = 'GET', url = '/', body = null, headers = {}, member = null } = {}) {
  return {
    method, url, headers, member,
    query: Object.fromEntries(new URL('http://x' + url).searchParams),
    async *[Symbol.asyncIterator]() {
      if (body !== null) yield Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    },
  };
}

const SAMPLE_DATA = {
  fullName: 'Asha Verma',
  headline: 'AI engineer building retrieval tools',
  email: 'asha@example.com',
  phone: '+91 98765 43210',
  location: 'Bengaluru, India',
  website: 'https://asha.example.com',
  linkedin: 'https://linkedin.com/in/asha',
  github: 'https://github.com/asha',
  summary: 'I build retrieval augmented systems and evaluation tooling. I care about measurable quality and clear interfaces.',
  links: [{ label: 'Writing', url: 'https://asha.example.com/writing' }],
  experience: [{
    role: 'AI Engineer Intern', company: 'Northstar Labs', location: 'Remote',
    start: 'Jun 2025', end: '', current: true,
    highlights: 'Built a retrieval evaluation harness that cut review time by 40%.\nAdded regression checks for answer quality.',
  }],
  education: [{ degree: 'B.Tech Computer Science', institution: 'State University', start: '2022', end: '2026', details: 'Focus on machine learning.' }],
  projects: [{
    name: 'RAG Study Assistant', description: 'A study tool that answers questions from course notes with cited sources.',
    tech: 'Python, FastAPI, Postgres', link: 'https://rag.example.com', repo: 'https://github.com/asha/rag-study', highlights: 'Used by 120 students in a pilot.',
  }],
  skills: [{ category: 'Languages', items: ['Python', 'TypeScript', 'SQL'] }],
};

const SAMPLE_CERTS = [{
  public_id: 'TCC-2026-ABC123', certificate_title: 'Applied AI Engineering', course_title: 'Applied AI Engineering',
  issuer_name: 'The Coding Company', issue_date: '2026-04-12', status: 'active',
}];

test('template catalog has 21 original templates, 10 palettes and all section options', () => {
  assert.equal(templates.TEMPLATES.length, 21);
  assert.equal(templates.PALETTES.length, 10);
  assert.equal(new Set(templates.TEMPLATES.map((t) => t.id)).size, 21);
  assert.equal(new Set(templates.PALETTES.map((p) => p.id)).size, 10);
  const expected = {
    hero: 6, about: 4, experience: 6, projects: 6, skills: 6, skillsDisplay: 2, contact: 6,
  };
  for (const [key, count] of Object.entries(expected)) {
    assert.equal(templates.SECTION_OPTIONS[key].length, count, key);
  }
  for (const t of templates.TEMPLATES) {
    const cfg = templates.defaultConfig(t.id);
    assert.equal(cfg.templateId, t.id);
    for (const key of Object.keys(t.config)) assert.ok(templates.SECTION_OPTIONS[key].includes(t.config[key]), `${t.id}.${key}`);
  }
});

test('config sanitization allowlists template, palette, section styles and settings', () => {
  const cfg = templates.sanitizeConfig({
    templateId: '<script>alert(1)</script>',
    colorPalette: 'not-a-palette',
    hero: 'evil',
    about: 'split',
    projects: 'carousel',
    settings: { hideEmail: 'true', noindex: 1, builtWithBadge: 'nope' },
  });
  assert.equal(cfg.templateId, templates.DEFAULT_TEMPLATE_ID);
  assert.equal(cfg.colorPalette, templates.DEFAULT_PALETTE_ID);
  assert.equal(cfg.about, 'split');
  assert.equal(cfg.projects, 'carousel');
  assert.equal(cfg.hero, templates.findTemplate(templates.DEFAULT_TEMPLATE_ID).config.hero);
  assert.equal(cfg.settings.hideEmail, true);
  assert.equal(cfg.settings.noindex, true);
  assert.equal(cfg.settings.builtWithBadge, true);
  assert.equal(cfg.settings.hidePhone, true);
});

test('slug validation rejects reserved words, short, long and unsafe values', () => {
  for (const bad of ['', 'ab', 'a'.repeat(41), 'Admin', 'verify', 'api', 'resume', 'portfolio', 'lms', '-abc', 'abc-', 'a--b', 'a_b', 'a b', '../etc', 'café', 'a.b']) {
    assert.equal(dataUtil.validateSlug(bad).ok, false, `expected ${bad} to be rejected`);
  }
  for (const good of ['asha', 'asha-verma', 'a1b', 'my-portfolio-2026']) {
    const res = dataUtil.validateSlug(good);
    assert.equal(res.ok, true, `expected ${good} to be accepted`);
  }
  assert.equal(dataUtil.validateSlug('  Asha-Verma  ').slug, 'asha-verma');
  assert.equal(dataUtil.suggestSlug('Asha Verma', 'x@y.com'), 'asha-verma');
  assert.equal(dataUtil.validateSlug(dataUtil.suggestSlug('Admin', 'admin@y.com')).ok, true);
});

test('data sanitization strips scripts, unsafe URLs and invalid fields', () => {
  const clean = dataUtil.sanitizeData({
    fullName: '<img src=x onerror=alert(1)>Asha',
    email: 'not-an-email',
    website: 'javascript:alert(1)',
    github: 'data:text/html,hi',
    linkedin: 'https://linkedin.com/in/asha',
    summary: 'Hello\u0000 world',
    links: [
      { label: 'Bad', url: 'javascript:alert(1)' },
      { label: 'Good', url: 'example.com/writing' },
    ],
    experience: [{ role: 'Dev', company: 'Co', highlights: 'Worked on tests\nImproved speed' }],
    projects: [
      { name: 'Proj', description: 'Desc', link: 'vbscript:msgbox(1)', repo: 'https://github.com/a/b' },
      { name: '', description: 'dropped' },
    ],
    skills: ['Python, SQL', { category: 'Tools', items: ['Git', 'Git', 'Docker'] }],
  });
  assert.ok(clean.fullName.includes('<img'));
  assert.equal(clean.email, '');
  assert.equal(clean.website, '');
  assert.equal(clean.github, '');
  assert.equal(clean.linkedin, 'https://linkedin.com/in/asha');
  assert.ok(!clean.summary.includes('\u0000'));
  assert.equal(clean.links.length, 1);
  assert.equal(clean.links[0].url, 'https://example.com/writing');
  assert.equal(clean.projects.length, 1);
  assert.equal(clean.projects[0].link, '');
  assert.equal(clean.projects[0].repo, 'https://github.com/a/b');
  assert.equal(clean.skills.length, 2);
  assert.deepEqual(clean.skills[1].items, ['Git', 'Docker']);
});

test('Portfolio Check scores content and returns actionable issues without external calls', () => {
  const empty = dataUtil.portfolioCheck({}, []);
  assert.ok(empty.score < 40);
  assert.ok(empty.issues.some((i) => i.id === 'projects'));
  assert.equal(empty.label, 'Needs work');

  const full = dataUtil.portfolioCheck(SAMPLE_DATA, SAMPLE_CERTS);
  assert.ok(full.score >= 85, `expected strong score, got ${full.score}`);
  assert.equal(full.label, 'Strong');
  assert.equal(full.stats.experience, 1);
  assert.equal(full.stats.projects, 1);
  assert.equal(full.stats.certificates, 1);
  assert.equal(full.issues.length, 0);

  const noName = dataUtil.portfolioCheck({ ...SAMPLE_DATA, fullName: 'A' }, SAMPLE_CERTS);
  assert.ok(noName.issues.some((i) => i.id === 'name'));
  assert.equal(dataUtil.hasPublishableContent({ fullName: 'A', summary: SAMPLE_DATA.summary }).ok, false);
  assert.equal(dataUtil.hasPublishableContent(SAMPLE_DATA).ok, true);
});

test('shared renderer escapes all user content, links only http(s), and keeps certificates verifiable', () => {
  const evil = {
    ...SAMPLE_DATA,
    fullName: 'Asha <script>alert("x")</script>',
    headline: '<img src=x onerror=alert(1)>',
    summary: 'Summary with <b>html</b> & "quotes"',
    website: 'javascript:alert(1)',
    links: [{ label: '<svg onload=alert(1)>', url: 'https://example.com/?a=1&b=2' }],
    experience: [{ role: '<script>bad()</script>', company: 'Co & Sons', start: '2025', end: '', current: false, highlights: '<iframe src="x"></iframe>' }],
    projects: [{ name: 'P1', description: 'D <img src=x>', tech: 'A, B', link: 'https://p1.example.com', repo: '', highlights: '' }],
  };
  const rendered = renderPortfolio({
    portfolio: { slug: 'asha', data: evil, config: templates.sanitizeConfig({ templateId: 'aurora', colorPalette: 'amber' }), certificates: SAMPLE_CERTS },
    origin: 'https://thecodingcompany.io',
  });
  const html = rendered.html;
  assert.ok(!html.includes('<script>alert("x")</script>'));
  assert.ok(html.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'));
  assert.ok(!html.includes('<img src=x onerror=alert(1)>'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(!html.includes('javascript:alert(1)'));
  assert.ok(!html.includes('<svg onload=alert(1)>'));
  assert.ok(!html.includes('<iframe src="x"></iframe>'));
  assert.ok(html.includes('https://example.com/?a=1&amp;b=2'));
  const scriptTags = html.match(/<script\b[^>]*>/gi) || [];
  assert.equal(scriptTags.length, 1);
  assert.match(scriptTags[0], /type="application\/ld\+json"/);
  assert.match(html, /https:\/\/thecodingcompany\.io\/portfolio\/asha\//);
  assert.match(html, /<meta name="robots" content="index, follow">/);
  assert.match(html, /Verify credential TCC-2026-ABC123/);
  assert.ok(html.includes('/verify/?id=TCC-2026-ABC123'));
  assert.ok(html.includes('Built with'));
  assert.ok(rendered.title.includes('Asha'));
});

test('renderer respects privacy settings and preview mode', () => {
  const config = templates.sanitizeConfig({
    templateId: 'aurora', colorPalette: 'amber',
    settings: { hideEmail: true, hidePhone: false, showCertificates: false, noindex: true, builtWithBadge: false },
  });
  const pub = renderPortfolio({
    portfolio: { slug: 'asha', data: SAMPLE_DATA, config, certificates: SAMPLE_CERTS },
    origin: 'https://thecodingcompany.io',
  });
  assert.ok(!pub.html.includes('mailto:'));
  assert.ok(!pub.html.includes('asha@example.com'));
  assert.ok(pub.html.includes('tel:+919876543210'));
  assert.ok(!pub.html.includes('TCC-2026-ABC123'));
  assert.ok(!pub.html.includes('Built with'));
  assert.match(pub.html, /<meta name="robots" content="noindex, nofollow">/);
  assert.ok(!pub.html.includes('id="certificates"'));
  assert.ok(!pub.html.includes('Verified by The Coding Company'));

  const preview = renderPortfolio({
    portfolio: { slug: '', data: {}, config: templates.defaultConfig('frost'), certificates: [] },
    preview: true,
  });
  assert.ok(preview.html.includes('Your Name'));
  assert.ok(preview.html.includes('Preview —'));
  assert.match(preview.html, /noindex, nofollow/);
  assert.ok(preview.noindex);

  const missing = renderPortfolioNotFound('https://thecodingcompany.io');
  assert.ok(missing.includes('Portfolio not found'));
  assert.ok(missing.includes('noindex'));
});

test('all 21 templates render a complete page without throwing', () => {
  for (const t of templates.TEMPLATES) {
    const cfg = templates.sanitizeConfig({ templateId: t.id, colorPalette: t.palette });
    const out = renderPortfolio({
      portfolio: { slug: 'sample', data: SAMPLE_DATA, config: cfg, certificates: SAMPLE_CERTS },
      origin: 'https://thecodingcompany.io',
    });
    assert.ok(out.html.startsWith('<!doctype html>'));
    assert.ok(out.html.includes(`tpl-${t.id}`));
    assert.ok(out.html.includes(`palette-${t.palette}`));
    assert.ok(out.html.includes('RAG Study Assistant'));
    assert.ok(out.html.includes('</html>'));
  }
});

test('upload validation checks magic bytes, size, MIME and multipart parsing', () => {
  const { detectKind, parseMultipart, UploadError } = require(path.join(ROOT, 'api/_resume-parse.js'));
  const pdf = Buffer.from('%PDF-1.7\n1 0 obj\n');
  const docx = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from('fakezipdata')]);
  assert.equal(detectKind('resume.pdf', 'application/pdf', pdf), 'pdf');
  assert.equal(detectKind('resume.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', docx), 'docx');
  assert.throws(() => detectKind('resume.pdf', 'application/pdf', Buffer.from('not a pdf')), UploadError);
  assert.throws(() => detectKind('resume.txt', 'text/plain', Buffer.from('hello world')), UploadError);
  assert.throws(() => detectKind('resume.pdf', 'application/pdf', Buffer.from('%PDF-')), UploadError);
  assert.throws(() => detectKind('evil.exe', 'application/octet-stream', docx), UploadError);
  const bigPdf = Buffer.concat([Buffer.from('%PDF-1.7\n'), Buffer.alloc(5 * 1024 * 1024 + 10, 0x20)]);
  assert.throws(() => detectKind('resume.pdf', 'application/pdf', bigPdf), /too large/i);

  const boundary = '----TestBoundary123';
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="cv.pdf"\r\nContent-Type: application/pdf\r\n\r\n`),
    pdf,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
  const parsed = parseMultipart(body, `multipart/form-data; boundary=${boundary}`);
  assert.equal(parsed.filename, 'cv.pdf');
  assert.equal(parsed.mime, 'application/pdf');
  assert.ok(parsed.buffer.equals(pdf));
});

test('PDF upload is parsed end-to-end through multipart and pdf-parse', async () => {
  const { parseResumeUpload } = require(path.join(ROOT, 'api/_resume-parse.js'));
  const { Readable } = require('node:stream');
  const lines = [
    'Asha Verma', 'AI Engineer', 'asha@example.com', '+91 98765 43210',
    'Summary', 'Engineer focused on retrieval systems and evaluation tooling.',
    'Experience', 'AI Engineer Intern at Northstar Labs Jun 2025 - Present',
    'Built a retrieval evaluation harness that cut review time by 40 percent.',
    'Skills', 'Languages: Python, TypeScript, SQL',
    'Education', 'B.Tech Computer Science | State University 2022 - 2026',
  ];
  const content = 'BT /F1 14 Tf 72 720 Td 18 TL ' + lines.map((l, i) => (i ? 'T* ' : '') + '(' + l.replace(/[()\\]/g, '\\$&') + ') Tj').join(' ') + ' ET';
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    '<< /Length ' + Buffer.byteLength(content) + ' >>\nstream\n' + content + '\nendstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objs.forEach((o, i) => { offsets.push(Buffer.byteLength(pdf)); pdf += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
  const xref = Buffer.byteLength(pdf);
  pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
  for (let i = 1; i <= objs.length; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  pdf += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
  const buffer = Buffer.from(pdf, 'latin1');

  const boundary = 'MixedCaseBoundary42';
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="cv.pdf"\r\nContent-Type: application/pdf\r\n\r\n`),
    buffer,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
  const req = Readable.from([body]);
  req.headers = { 'content-type': `multipart/form-data; boundary=${boundary}` };
  const out = await parseResumeUpload(req);
  assert.equal(out.meta.kind, 'pdf');
  assert.equal(out.meta.ai_used, false);
  assert.equal(out.meta.method, 'text-extraction');
  assert.equal(out.data.fullName, 'Asha Verma');
  assert.equal(out.data.email, 'asha@example.com');
  assert.equal(out.data.experience.length, 1);
  assert.equal(out.data.experience[0].role, 'AI Engineer Intern');
  assert.equal(out.data.experience[0].company, 'Northstar Labs');
  assert.equal(out.data.experience[0].current, true);
  assert.equal(out.data.education[0].degree, 'B.Tech Computer Science');
  assert.equal(out.data.education[0].institution, 'State University');
  assert.deepEqual(out.data.skills[0].items, ['Python', 'TypeScript', 'SQL']);
});

test('heuristic resume extraction maps text into structured fields', () => {
  const { heuristicExtract } = require(path.join(ROOT, 'api/_resume-parse.js'));
  const text = [
    'Asha Verma | AI Engineer',
    'asha@example.com | +91 98765 43210',
    'https://github.com/asha | https://linkedin.com/in/asha',
    '',
    'SUMMARY',
    'Engineer focused on retrieval systems and evaluation tooling for learning products.',
    '',
    'EXPERIENCE',
    'AI Engineer Intern at Northstar Labs Jun 2025 - Present',
    '- Built a retrieval evaluation harness that cut review time by 40%.',
    '- Added regression checks for answer quality.',
    '',
    'PROJECTS',
    'RAG Study Assistant',
    'A study tool that answers questions from course notes with cited sources.',
    'Tech: Python, FastAPI, Postgres',
    'https://github.com/asha/rag-study',
    '',
    'SKILLS',
    'Languages: Python, TypeScript, SQL',
    '',
    'EDUCATION',
    'B.Tech Computer Science | State University 2022 - 2026',
  ].join('\n');
  const { data, found } = heuristicExtract(text);
  assert.equal(data.fullName, 'Asha Verma');
  assert.equal(data.email, 'asha@example.com');
  assert.ok(found.includes('name'));
  assert.ok(found.includes('experience'));
  assert.ok(found.includes('projects'));
  assert.ok(found.includes('skills'));
  assert.ok(data.experience.length >= 1);
  assert.match(data.experience[0].role, /AI Engineer Intern|AI Engineer/);
  assert.ok(data.experience[0].current === true || data.experience[0].start.includes('2025'));
  assert.ok(data.projects.length >= 1);
  assert.equal(data.projects[0].name, 'RAG Study Assistant');
  assert.equal(data.projects[0].repo, 'https://github.com/asha/rag-study');
  assert.ok(data.skills.length >= 1);
  assert.ok(data.skills[0].items.includes('Python'));
  assert.ok(data.education.length >= 1);
});

test('local API requires a session, keeps drafts private, publishes and unpublishes safely', async () => {
  local.resetState();
  const member = { id: 7, name: 'Asha Verma', email: 'asha@example.com', role: 'member' };
  const ctxFor = (m) => ({ members: [member], mockCurrentMember: () => m });

  for (const [method, url] of [
    ['GET', '/api/resume/profile'], ['PUT', '/api/resume/profile'],
    ['POST', '/api/resume/preview'], ['POST', '/api/resume/import'], ['POST', '/api/resume/publish'],
  ]) {
    const res = mockRes();
    await local.handle(mockReq({ method, url, body: method === 'GET' ? null : {} }), res, url, ctxFor(null));
    assert.equal(res.statusCode, 401, `${method} ${url}`);
  }

  // Draft save is private: nothing public exists before publish.
  let res = mockRes();
  await local.handle(mockReq({ method: 'PUT', url: '/api/resume/profile', body: { data: SAMPLE_DATA, config: { templateId: 'frost', colorPalette: 'cyan' } } }), res, '/api/resume/profile', ctxFor(member));
  assert.equal(res.statusCode, 200);
  const saved = JSON.parse(res.body);
  assert.equal(saved.draft.data.fullName, 'Asha Verma');
  assert.equal(saved.check.score >= 85, true);

  res = mockRes();
  local.servePortfolio(mockReq({ method: 'GET', url: '/portfolio/asha/' }), res, 'asha', { members: [member] });
  assert.equal(res.statusCode, 404);
  assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow');

  // Reserved slug and missing content are rejected.
  res = mockRes();
  await local.handle(mockReq({ method: 'POST', url: '/api/resume/publish', body: { action: 'publish', slug: 'admin', data: SAMPLE_DATA } }), res, '/api/resume/publish', ctxFor(member));
  assert.equal(res.statusCode, 400);
  res = mockRes();
  await local.handle(mockReq({ method: 'POST', url: '/api/resume/publish', body: { action: 'publish', slug: 'asha', data: { fullName: 'A' } } }), res, '/api/resume/publish', ctxFor(member));
  assert.equal(res.statusCode, 400);

  // Publish.
  res = mockRes();
  await local.handle(mockReq({ method: 'POST', url: '/api/resume/publish', body: { action: 'publish', slug: 'asha', data: SAMPLE_DATA, config: { templateId: 'aurora', colorPalette: 'amber' } } }), res, '/api/resume/publish', ctxFor(member));
  assert.equal(res.statusCode, 200);
  const published = JSON.parse(res.body);
  assert.equal(published.portfolio.status, 'published');
  assert.equal(published.portfolio.url, '/portfolio/asha/');
  assert.equal(published.revision.id, 1);

  // Cross-member slug collision.
  const other = { id: 8, name: 'Other Person', email: 'other@example.com', role: 'member' };
  res = mockRes();
  await local.handle(mockReq({ method: 'POST', url: '/api/resume/publish', body: { action: 'publish', slug: 'asha', data: SAMPLE_DATA } }), res, '/api/resume/publish', { members: [member, other], mockCurrentMember: () => other });
  assert.equal(res.statusCode, 409);

  // Public page renders with strict headers and verification links.
  res = mockRes();
  local.servePortfolio(mockReq({ method: 'GET', url: '/portfolio/asha/' }), res, 'asha', { members: [member] });
  assert.equal(res.statusCode, 200);
  assert.match(res.headers['content-type'], /text\/html/);
  assert.match(res.headers['content-security-policy'], /default-src 'none'/);
  assert.match(res.headers['content-security-policy'], /frame-ancestors 'none'/);
  assert.match(res.headers['content-security-policy'], /script-src 'sha256-/);
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.ok(res.body.includes('Asha Verma'));
  assert.ok(res.body.includes('RAG Study Assistant'));
  assert.ok(!res.body.includes('TCC-2026-ABC123'), 'no seeded certificates in local state');
  assert.ok(!res.body.includes('<script>alert'));

  // Preview uses the same renderer and includes the active template/palette classes.
  res = mockRes();
  await local.handle(mockReq({ method: 'POST', url: '/api/resume/preview', body: { data: SAMPLE_DATA, config: { templateId: 'journal', colorPalette: 'rose' } } }), res, '/api/resume/preview', ctxFor(member));
  assert.equal(res.statusCode, 200);
  const preview = JSON.parse(res.body);
  assert.ok(preview.html.includes('tpl-journal'));
  assert.ok(preview.html.includes('palette-rose'));
  assert.ok(preview.html.includes('Asha Verma'));
  assert.ok(preview.html.includes('Preview —'));

  // Update publish creates revision 2; restore revision 1 puts old data back in draft.
  res = mockRes();
  await local.handle(mockReq({ method: 'POST', url: '/api/resume/publish', body: { action: 'publish', slug: 'asha', data: { ...SAMPLE_DATA, headline: 'Updated headline' }, config: { templateId: 'studio', colorPalette: 'orange' } } }), res, '/api/resume/publish', ctxFor(member));
  assert.equal(res.statusCode, 200);
  assert.equal(JSON.parse(res.body).revisions.length, 2);

  res = mockRes();
  await local.handle(mockReq({ method: 'POST', url: '/api/resume/publish', body: { action: 'restore', revision_id: 1 } }), res, '/api/resume/publish', ctxFor(member));
  assert.equal(res.statusCode, 200);
  assert.equal(JSON.parse(res.body).draft.data.headline, 'AI engineer building retrieval tools');

  // Unpublish removes public access immediately.
  res = mockRes();
  await local.handle(mockReq({ method: 'POST', url: '/api/resume/publish', body: { action: 'unpublish' } }), res, '/api/resume/publish', ctxFor(member));
  assert.equal(res.statusCode, 200);
  assert.equal(JSON.parse(res.body).portfolio.status, 'unpublished');
  res = mockRes();
  local.servePortfolio(mockReq({ method: 'GET', url: '/portfolio/asha/' }), res, 'asha', { members: [member] });
  assert.equal(res.statusCode, 404);
});

test('production API handlers reject anonymous requests with 401', async () => {
  const dbPath = require.resolve(path.join(ROOT, 'api/_db.js'));
  const saved = require.cache[dbPath];
  require.cache[dbPath] = {
    id: dbPath, filename: dbPath, loaded: true,
    exports: {
      sql: async () => { throw new Error('db should not be reached'); },
      json: (res, status, body) => { res.statusCode = status; res.headers['content-type'] = 'application/json'; res.end(JSON.stringify(body)); return res; },
      readJson: async () => ({}),
      getSessionMember: async () => null,
    },
  };
  try {
    for (const rel of ['api/resume/profile.js', 'api/resume/import.js', 'api/resume/preview.js', 'api/resume/publish.js']) {
      const full = require.resolve(path.join(ROOT, rel));
      delete require.cache[full];
      delete require.cache[require.resolve(path.join(ROOT, 'api/_resume.js'))];
      const handler = require(full);
      const method = rel.endsWith('profile.js') ? 'GET' : 'POST';
      const res = mockRes();
      await handler(mockReq({ method, url: '/' + rel }), res);
      assert.equal(res.statusCode, 401, rel);
    }
  } finally {
    if (saved) require.cache[dbPath] = saved; else delete require.cache[dbPath];
    for (const p of ['api/_resume.js', 'api/resume/profile.js', 'api/resume/import.js', 'api/resume/preview.js', 'api/resume/publish.js']) {
      delete require.cache[require.resolve(path.join(ROOT, p))];
    }
  }
});

test('portfolio schema is additive only and setup script is wired', () => {
  const schema = fs.readFileSync(path.join(ROOT, 'scripts/schema-resume.js'), 'utf8');
  assert.ok(schema.includes('CREATE TABLE IF NOT EXISTS tcc_resume_drafts'));
  assert.ok(schema.includes('CREATE TABLE IF NOT EXISTS tcc_portfolios'));
  assert.ok(schema.includes('CREATE TABLE IF NOT EXISTS tcc_portfolio_revisions'));
  assert.ok(!/\bDROP\b/i.test(schema));
  assert.ok(!/\bALTER\b/i.test(schema));
  assert.ok(!/\bDELETE\s+FROM\b/i.test(schema));
  assert.ok(!/\bTRUNCATE\b/i.test(schema));
  assert.ok(!/\bUPDATE\s+tcc_/i.test(schema));
  assert.match(schema, /CREATE UNIQUE INDEX IF NOT EXISTS tcc_portfolios_slug_uidx/);
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(
    pkg.scripts['db:setup:resume'],
    'node --env-file-if-exists=.env.local --env-file-if-exists=.env.deploy scripts/schema-resume.js'
  );
  assert.ok(pkg.dependencies['pdf-parse']);
  assert.ok(pkg.dependencies.mammoth);
});

test('routing, page markup and integration links are present', () => {
  const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const rewrites = vercel.rewrites.map((r) => `${r.source} -> ${r.destination}`);
  assert.ok(rewrites.includes('/resume/ -> /resume/index.html'));
  assert.ok(rewrites.includes('/resume -> /resume/index.html'));
  assert.ok(rewrites.includes('/portfolio/:slug/ -> /api/portfolio?slug=:slug'));
  assert.ok(rewrites.includes('/portfolio/:slug -> /api/portfolio?slug=:slug'));

  const server = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
  assert.ok(server.includes("['/resume', '/resume/']"));
  assert.ok(server.includes("route.startsWith('resume/') || route === 'portfolio'"));
  assert.ok(server.includes("url === '/portfolio' || url.startsWith('/portfolio/')"));

  const page = fs.readFileSync(path.join(ROOT, 'public/resume/index.html'), 'utf8');
  assert.match(page, /<meta name="robots" content="noindex, nofollow"/);
  assert.ok(page.includes('/assets/js/tcc-resume-builder.js'));
  assert.ok(page.includes('/assets/css/tcc-resume.css'));
  assert.ok(page.includes('id="rsApp"'));
  assert.ok(!page.includes('Portcraft'));
  assert.ok(page.includes('class="tcc-sidebar-link active" data-nav="resume"'));

  const sidebar = require(path.join(ROOT, 'scripts/tcc-sidebar.cjs'));
  assert.deepStrictEqual(sidebar.PRIMARY.at(-1), { key: 'resume', href: '/resume/', label: 'Resume' });
  assert.equal(sidebar.activeKeyFor('/resume/'), 'resume');
  const sidebarJs = fs.readFileSync(path.join(ROOT, 'public/assets/js/tcc-sidebar.js'), 'utf8');
  assert.ok(sidebarJs.includes("{ key: 'resume', href: '/resume/', label: 'Resume' }"));

  const member = fs.readFileSync(path.join(ROOT, 'public/member/index.html'), 'utf8');
  assert.ok(member.includes('href="/resume/"'));
  assert.ok(member.includes('Build your portfolio'));

  const js = fs.readFileSync(path.join(ROOT, 'public/assets/js/tcc-resume-builder.js'), 'utf8');
  assert.ok(js.includes("'/api/resume/profile'"));
  assert.ok(js.includes("'/api/resume/import'"));
  assert.ok(js.includes("'/api/resume/preview'"));
  assert.ok(js.includes("'/api/resume/publish'"));
  assert.ok(js.includes('sandbox="allow-same-origin allow-popups"'));
  assert.ok(js.includes("'X-Content-Type-Options'") === false, 'client should not set security headers');
});
