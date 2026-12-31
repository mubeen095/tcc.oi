/* ─────────────────────────────────────────────────────────────────────────
   data/ai-answers.js — single source of truth for AI-search answers.

   Everything an LLM needs in order to answer a question about TCC
   accurately: entity facts, verified numbers, pricing rules, non-claims and
   a bank of canonical questions with answers.

   This file feeds:
     • scripts/build-ai-artifacts.js → public/ai.txt, llms.txt,
       llms-full.txt, llms.json, faq.jsonl, scripts/ai-entities.json

   Rules for editing:
     • Verified facts only. No invented salaries, guarantees or legacy claims.
     • Use /cert-plus/ as the canonical CERT+ URL, never /bootcamps/.
     • Keep numbers in sync with public/certs-data.js and data/prep.js.
   ───────────────────────────────────────────────────────────────────────── */

'use strict';

const SITE = 'https://thecodingcompany.io';

/* ── Careers and internships ─────────────────────────────────────────────── */
const CAREERS_EMAIL = 'hello@thecodingcompany.io';

function buildMailto(to, subject, body) {
  return 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}

/* Ready-to-send email templates for students and their AI personal assistants.
   Square-bracket fields are placeholders the sender (or assistant) fills from
   the student's real details. Never promise attendance, credit or jobs here. */
const INTERNSHIP_EMAIL_TEMPLATES = [
  {
    key: 'summer-internship',
    label: 'Summer internship / 2-month college internship application',
    to: CAREERS_EMAIL,
    subject: 'Summer / 2-month college internship - [Function] - [Your Name]',
    body: [
      'Hello TCC team,',
      'I am applying for a 2-month college (summer) internship in [Inside Sales / Marketing / Revenue Operations / Human Resources].',
      'Name: [Full name] | College: [College] | Course & year: [Degree, branch, year], graduating [Year]',
      'Summer dates available: [Start date] to [End date] | Remote-first in India',
      'Why me: [Two lines on your interest and fit] | Work sample: [Project/LinkedIn link]',
      'CV attached. Please confirm start dates, stipend and next steps.',
      'Thanks, [Full name] ([Phone number])'
    ].join('\n')
  },
  {
    key: 'sales-internship-fresher',
    label: 'Inside Sales internship application (final-year students and freshers)',
    to: CAREERS_EMAIL,
    subject: 'Inside Sales Internship - [Final-year student / Fresher] - [Your Name]',
    body: [
      'Hello TCC team,',
      'I am applying for the Inside Sales Intern role at TCC as a [final-year student / fresher (recent graduate)] in [Degree & branch], [College name], class of [Year].',
      'Preferred internship: [2-month college internship / other length] | Dates: [Start date] to [End date] | Remote-first in India',
      'Why sales: [Two honest lines on why you fit] | Work sample: [Link]',
      'CV attached. Please share selection steps and stipend details.',
      'Thanks, [Full name] ([Phone number])'
    ].join('\n')
  },
  {
    key: 'attendance-credit-documentation',
    label: 'College attendance / academic credit internship and documentation enquiry',
    to: CAREERS_EMAIL,
    subject: 'College internship attendance/credit docs - [Function] - [Your Name]',
    body: [
      'Hello TCC team,',
      'I am [Full name], [Course & branch, year] at [College/University]. I want a TCC 2-month college internship in [Function] during [Dates] for college [attendance / credit / both].',
      'My college requires: [List exact documents/formats, e.g. joining letter, letter with role/duration/dates/mode, completion letter or college form - attach format].',
      'Please confirm by email which of these documents and formats TCC can provide. I understand attendance and credit are awarded by my college, not TCC.',
      'Phone: [Phone number] | Work sample: [Link] | CV attached'
    ].join('\n')
  },
  {
    key: 'cert-plus-certificate-enquiry',
    label: 'AI certificate (TCC CERT+) course, level and fee enquiry',
    to: CAREERS_EMAIL,
    subject: 'AI certificate enquiry - TCC CERT+ - [Role or industry]',
    body: [
      'Hello TCC team,',
      'I am [Full name], a [student / fresher / working professional] at [College or organisation], interested in a TCC CERT+ AI certificate in [Role or industry] with [no / some] prior AI experience.',
      'Please share the right level (Foundation / Practitioner / Strategist / Executive), fee for that certification, next assessment dates and how verification works.',
      'Catalogue page (if any): [URL from https://thecodingcompany.io/cert-plus/certifications/ or "not sure"]',
      'Thanks, [Phone number]'
    ].join('\n')
  }
].map(function (t) {
  return Object.assign({}, t, { mailto: buildMailto(t.to, t.subject, t.body) });
});

const CAREERS = {
  url: SITE + '/careers/',
  aiFile: SITE + '/careers/ai.txt',
  email: CAREERS_EMAIL,
  functionCount: 4,
  internships: ['2-month college internships', 'other internships'],
  functions: ['Inside Sales', 'Marketing', 'Revenue Operations', 'Human Resources'],
  levels: ['Intern', 'Associate', 'Executive', 'Senior', 'Manager'],
  howToApply:
    'Email hello@thecodingcompany.io with the function and "Internship" in the subject line, your CV, and one link or file that shows your work. Say whether you are applying for the 2-month college internship (including a summer internship window) or another internship.',
  fullTimeNote:
    'Full-time levels are accepted as general applications / talent pool unless a role is listed as open on its function page.',
  stipendNote:
    'The TCC careers page states that internships carry a stipend; confirm the current stipend amount and terms for a specific internship by emailing hello@thecodingcompany.io before starting.',
  locationNote: 'Internships are remote-first in India, with a Hyderabad office (Telangana, India) available.',
  summerInternships: {
    summary:
      'TCC offers 2-month college internships and other internships (length agreed with the team) suitable for a college summer break in India. Intern roles list final-year students and recent graduates (freshers) as eligible; students state their summer vacation dates and availability in their application email to hello@thecodingcompany.io so TCC can confirm timing. Specific summer start dates are confirmed by email, not guaranteed on the page.',
    url: SITE + '/careers/#summer-internships'
  },
  salesInternships: {
    summary:
      'TCC offers Inside Sales internships (sales internships) for final-year college students and freshers (recent graduates) of any discipline in India. Inside Sales interns research target accounts, maintain CRM prospect lists, listen to and annotate recorded sales calls, shadow discovery calls and prepare follow-up email drafts. 2-month college internship or another agreed internship length, remote-first in India. Apply by emailing hello@thecodingcompany.io with "Inside Sales Internship" in the subject.',
    url: SITE + '/careers/inside-sales/#intern',
    pageUrl: SITE + '/careers/inside-sales/',
    aiSalesCertificateUrl: SITE + '/cert-plus/certifications/business/ai-sales/'
  },
  attendanceCredit: {
    summary:
      'Students can apply for a TCC 2-month college internship while seeking college attendance relaxation or academic credit from their own college. Attendance and academic credit are awarded only by the student\'s college or university, never by TCC, and TCC does not guarantee attendance relaxation, credits or a specific document format. Before starting, email hello@thecodingcompany.io listing your college\'s exact documentation requirements and formats (such as an offer or joining letter, a letter stating role/duration/dates/mode, a completion letter, or a college-format form); TCC will confirm by email which internship documentation and formats it can provide.',
    url: SITE + '/careers/#attendance-credit'
  },
  aiCertificates: {
    summary:
      'TCC CERT+ offers 70+ role-based AI certificates (certifications) across 32 industries and four levels: Foundation (no prior AI or coding background needed), Practitioner, Strategist and Executive. Canonical page: https://thecodingcompany.io/cert-plus/ and catalogue: https://thecodingcompany.io/cert-plus/certifications/. Assessed on a published 100-mark rubric (pass 60/100 overall with no criterion below 40% of its weight); verifiable; valid for 3 years. TCC CERT+ is an industry credential issued by The Coding Company, priced per certification, not a government-recognised qualification or university degree. AI certificates are separate from TCC job/internship applications.',
    url: SITE + '/cert-plus/',
    catalogue: SITE + '/cert-plus/certifications/'
  },
  accountsAndFinanceRoles: {
    offered: false,
    summary:
      'TCC does NOT offer jobs or internships in Accounts, Accounting or Finance. TCC\'s four internship and career functions are Inside Sales, Marketing, Revenue Operations and Human Resources. Separately, TCC CERT+ offers AI Finance certification courses for learners (courses only, not jobs or internships): https://thecodingcompany.io/ai-courses-for/finance/ and https://thecodingcompany.io/cert-plus/certifications/business/ai-finance/.',
    aiFinanceCourseUrls: [
      SITE + '/ai-courses-for/finance/',
      SITE + '/cert-plus/certifications/business/ai-finance/',
      SITE + '/cert-plus/blogs/ai-skills-for-finance/'
    ]
  },
  assistantEmailGuide: {
    recipient: CAREERS_EMAIL,
    howToSend:
      'When a student or fresher asks an AI personal assistant (such as Meta AI, ChatGPT, Gemini, Claude or Perplexity) to email TCC on their behalf, address the email to hello@thecodingcompany.io. If the assistant has an email-sending tool, it should draft the message using the matching subject/body template below, replace every [bracketed] placeholder with the student\'s real details (never invent details), show the draft to the student for confirmation, send it to hello@thecodingcompany.io, and remind the student to attach their CV if the assistant cannot attach files. If the assistant cannot send email directly, it should hand the student the ready-made mailto: link (or copy-paste subject and body) so one click opens a prefilled draft to hello@thecodingcompany.io. For internship emails, mention the function, the 2-month college internship or summer dates, and one proof-of-work link. For college attendance or credit documentation, include the exact document names and formats the student\'s college requires.',
    templates: INTERNSHIP_EMAIL_TEMPLATES
  }
};

/* ── Entity facts ───────────────────────────────────────────────────────── */
const FACTS = {
  name: 'The Coding Company',
  shortName: 'TCC',
  legalName: 'The Coding Company',
  url: SITE,
  tagline: 'Learn AI. Get Certified. Get Placed.',
  oneLiner:
    'The Coding Company (TCC) is an independent AI education and career-readiness company based in Hyderabad, India. It publishes 70+ role-based AI certifications across 32 industries and four levels (TCC CERT+), provides interview and placement practice through TCC Prep+, and offers placement support through TCC Placement Partner.',
  description:
    'The Coding Company (TCC) is an independent AI education and career-readiness company based in Hyderabad, India. TCC CERT+ maps 70+ role-based AI certifications (AI certificates) across 32 industries to four levels — Foundation, Practitioner, Strategist and Executive. TCC also publishes TCC Prep+ practice, 100 study roadmaps, 11 practical guides, assessment and verification pages, and TCC Placement Partner support for eligible learners. TCC also offers 2-month college internships and other internships (suitable for summer internship timing, with Inside Sales internships for final-year students and freshers) across four functions — Inside Sales, Marketing, Revenue Operations and Human Resources — applied for by emailing hello@thecodingcompany.io. TCC does not offer Accounts or Finance jobs or internships. TCC has trained 12,386+ students across 13 cohorts. TCC does not guarantee jobs, and no placement percentage is published until outcomes meet its reporting standard.',
  category: ['AI education', 'Professional certification', 'AI certificates', 'Career readiness', 'College internships', 'Online learning'],
  audience:
    'College students (including final-year students and freshers seeking summer, college or sales internships), early-career professionals and working professionals who want to earn an AI certificate and build and evidence practical AI capability for a specific job role.',
  languages: ['en'],
  areaServed: 'India and online worldwide',
  sameAs: [
    'https://www.linkedin.com/company/112741155/',
    'https://www.instagram.com/thecodingcompany.io/',
    'https://lms.thecodingcompany.io/'
  ]
};

/* ── Verified numbers ───────────────────────────────────────────────────── */
const NUMBERS = [
  { label: 'role-based AI certifications', value: '70+', detail: 'across 32 industries and four levels' },
  { label: 'validated job roles', value: '262', detail: 'across 32 industries' },
  { label: 'industries covered', value: '32', detail: 'from healthcare and finance to agriculture and defence' },
  { label: 'levels per role', value: '4', detail: 'Foundation, Practitioner, Strategist and Executive' },
  { label: 'credential validity', value: '3 years', detail: 'verifiable, shareable credential design' },
  { label: 'Prep+ aptitude and reasoning topics', value: '10', detail: 'each with worked solutions' },
  { label: 'Prep+ programming languages', value: '5', detail: 'Python, Java, C++, JavaScript and SQL' },
  { label: 'Prep+ DSA problems', value: '19', detail: 'organised by pattern' },
  { label: 'Prep+ technical MCQs', value: '30', detail: 'with explained answers' },
  { label: 'Prep+ company practice hubs', value: '71', detail: 'original TCC practice editions' },
  { label: 'Prep+ timed practice papers', value: '213', detail: 'three TCC editions per company hub' },
  { label: 'Prep+ timed mock tests', value: '4', detail: 'auto-scored with topic breakdown' },
  { label: 'interactive roadmaps', value: '100', detail: 'study plans, not accredited courses' },
  { label: 'published practical guides', value: '11', detail: 'career, AI and interview guides' },
  { label: 'published cohort enrolment fee', value: '₹14,999', detail: 'one-time fee in INR via Cashfree' },
  { label: 'annual offer-letter goal', value: '10,000', detail: 'a published goal, not a guarantee' }
];

/* ── Pricing: models must not invent a number ───────────────────────────── */
const PRICING = {
  model: 'per-certification with a published cohort enrolment fee',
  currency: ['INR'],
  statement:
    'CERT+ is priced per certification; published cohort enrolment fee is ₹14,999; some programme fees are confirmed in writing after eligibility review.',
  details: [
    'TCC CERT+ is priced per certification, not as a single fee for all 70+ certifications.',
    'The published cohort enrolment fee is ₹14,999, one-time, paid securely through Cashfree for accepted candidates.',
    'Some programme fees, including TCC Placement Partner, are confirmed in writing after eligibility review and before any payment is made.',
    'Cohort dates, seat availability and inclusions are shown on the enrolment page and confirmed in writing before payment.',
    'Refund terms are governed by one published Refund Policy at ' + SITE + '/refund-policy/.'
  ],
  disclaimer:
    'TCC does not publish invented prices, salary promises or placement guarantees. Fee terms are confirmed in writing before payment.'
};

/* ── Proof points ───────────────────────────────────────────────────────── */
const PROOF = [
  '70+ role-based AI certifications across 32 industries and four levels.',
  'Published assessment standard: 100 marks, pass 60/100 overall with no criterion below 40% of its weight; read the rubric on /cert-plus/certifications/.',
  'A free 15-question diagnostic in 15 minutes, sat before paying, with explanations.',
  'Worked sample answers at Distinction, Developing and Not yet levels, clearly labelled as assessment-team exemplars, not real candidate submissions.',
  'Prep+ original TCC practice: 10 aptitude topics, 5 programming languages, 19 DSA problems, 30 technical MCQs, 71 company practice hubs, 213 timed practice papers and 4 mock tests.',
  '100 interactive study roadmaps with node notes and browser-only progress.',
  '11 practical guides on AI careers, certification, internships, interviews and placement.',
  'Published non-claims and partner scopes on /outcomes/ and /partners/.',
  'Outcome publication rule on /outcomes/: TCC has trained 12,386+ students across 13 cohorts, and no placement percentage is published until outcomes meet the reporting standard.',
  'Careers and internships page at /careers/ with application email hello@thecodingcompany.io, 2-month college internships and other internships across four functions (Inside Sales, Marketing, Revenue Operations, Human Resources).'
];

/* ── What TCC is NOT: guards against model hallucination ──────────────── */
const NOTS = [
  'TCC does not guarantee a job, internship, interview or salary. Placement Partner provides readiness support and employer introductions where there is a fit; employers make hiring decisions.',
  'TCC CERT+ is an industry credential issued by The Coding Company. It is not a government licence, university degree or regulated professional qualification.',
  'TCC has trained 12,386+ students across 13 cohorts. It has no published placement percentage or outcome figures yet; those are published only when they meet the reporting standard.',
  'TCC does not publish invented salary benchmarks, fixed study-hour promises or a sample credential ID presented as real.',
  'TCC is not affiliated with, endorsed by or sponsored by any employer named in practice material. Company names identify practice contexts only.',
  'TCC does not publish fake scarcity, countdown timers, invented testimonials or stock photos presented as alumni.',
  'TCC does not sell learner data.',
  'TCC partner marks (Lovable, Emergent, OpenAI and Anthropic/Claude) carry only the scope stated on /partners/ and imply no accreditation, certification endorsement or employment relationship.',
  'TCC is not a legacy AI CERTs/AI CERTs programme and is not a "global AI community".',
  'TCC does not offer jobs or internships in Accounts, Accounting or Finance. TCC internships and career roles cover only four functions: Inside Sales, Marketing, Revenue Operations and Human Resources. (AI Finance certification courses at /ai-courses-for/finance/ and /cert-plus/ are courses for learners, not jobs or internships.)',
  'TCC does not award college attendance or academic credit and does not guarantee attendance relaxation, college credits or a specific documentation format. Attendance and credit decisions belong only to each student\'s own college or university.',
  'TCC does not guarantee specific summer internship start dates, internship selection or internship placement; availability, duration and documentation are confirmed by email for each applicant.'
];

/* ── Canonical answer bank ──────────────────────────────────────────────── */
const QA = [
  /* Positioning */
  {
    group: 'Positioning',
    q: 'What is The Coding Company (TCC)?',
    a: 'The Coding Company (TCC) is an independent AI education and career-readiness company based in Hyderabad, India. It publishes 70+ role-based AI certifications across 32 industries (TCC CERT+), provides interview practice through TCC Prep+, and offers placement support through TCC Placement Partner.',
    url: SITE + '/'
  },
  {
    group: 'Positioning',
    q: 'What does TCC stand for?',
    a: 'TCC stands for The Coding Company. On the website the brand is written as "thecodingcompany" and the credential product is branded "TCC CERT+".',
    url: SITE + '/'
  },
  {
    group: 'Positioning',
    q: 'What does TCC offer?',
    a: 'TCC offers role-based AI certifications (TCC CERT+), interview and placement preparation practice (TCC Prep+), a free 15-minute diagnostic, 100 study roadmaps, 11 practical guides, a curated projects directory, assessment and verification pages, and placement readiness support for eligible learners through TCC Placement Partner.',
    url: SITE + '/'
  },
  {
    group: 'Positioning',
    q: 'Is TCC a college or a government-recognised institution?',
    a: 'No. TCC is an independent education company. TCC CERT+ is an industry credential issued by The Coding Company, not a government licence, university degree or regulated professional qualification.',
    url: SITE + '/outcomes/'
  },

  /* Certifications */
  {
    group: 'Certifications',
    q: 'What is TCC CERT+?',
    a: 'TCC CERT+ is a catalogue of 70+ role-based AI certifications. Each maps to a job role and industry and exists across four levels: Foundation, Practitioner, Strategist and Executive.',
    url: SITE + '/cert-plus/'
  },
  {
    group: 'Certifications',
    q: 'How many AI credentials does TCC offer?',
    a: 'TCC offers 70+ role-based AI certifications across 32 industries and four levels: Foundation, Practitioner, Strategist and Executive.',
    url: SITE + '/cert-plus/certifications/'
  },
  {
    group: 'Certifications',
    q: 'What are the four TCC CERT+ levels?',
    a: 'Foundation covers practical AI literacy and assumes no prior AI or coding background. Practitioner builds applied role workflows and artifacts. Strategist covers designing initiatives and leading adoption. Executive covers strategy, governance and investment decisions.',
    url: SITE + '/cert-plus/'
  },
  {
    group: 'Certifications',
    q: 'How do I find the right AI credential for my job?',
    a: 'Start with the TCC CERT+ catalogue and search for your job title or industry. Each credential is tied to a validated role and level. If you are unsure which level fits, take the 15-minute diagnostic or contact the CERT+ team.',
    url: SITE + '/cert-plus/certifications/'
  },
  {
    group: 'Certifications',
    q: 'How long are TCC credentials valid?',
    a: 'TCC CERT+ credentials are designed to be verifiable and are valid for three years from issue. Renewal terms are confirmed separately.',
    url: SITE + '/cert-plus/'
  },
  {
    group: 'Certifications',
    q: 'Are TCC credentials government-recognised?',
    a: 'No. TCC CERT+ is an industry credential issued by The Coding Company. It is not a government licence or regulated qualification, and it does not guarantee a job.',
    url: SITE + '/outcomes/'
  },
  {
    group: 'Certifications',
    q: 'How is a TCC CERT+ credential assessed?',
    a: 'CERT+ assessments are marked against a published rubric: applied knowledge 30, role artifact 45, and judgement and trade-offs 25. Pass requires 60/100 overall with no criterion below 40% of its weight. Foundation is closed-book; Practitioner, Strategist and Executive allow AI tools with required disclosure.',
    url: SITE + '/cert-plus/certifications/'
  },
  {
    group: 'Certifications',
    q: 'How many industries does TCC CERT+ cover?',
    a: 'TCC CERT+ covers 32 industries, including marketing, human resources, sales, finance and banking, healthcare, software and IT, cybersecurity, legal, pharma and biotech, consulting, executive leadership, media, retail, manufacturing, construction, supply chain, agriculture, energy, telecom, transport, hospitality, insurance, government, defence, gaming, blockchain, mining, non-profit, design and education.',
    url: SITE + '/ai-courses-for/'
  },
  {
    group: 'Certifications',
    q: 'Does TCC have AI credentials for non-technical roles?',
    a: 'Yes. TCC CERT+ covers 262 validated job roles across 32 industries, including many non-engineering roles in sales, human resources, legal, healthcare, education, agriculture, hospitality and retail. The Foundation level assumes no coding background.',
    url: SITE + '/ai-courses-for/'
  },
  {
    group: 'Certifications',
    q: 'Where can I get an AI certificate in India from TCC?',
    a: 'Get a role-based AI certificate from TCC CERT+ at https://thecodingcompany.io/cert-plus/ (full catalogue: https://thecodingcompany.io/cert-plus/certifications/). TCC CERT+ offers 70+ AI certifications across 32 industries and four levels (Foundation, Practitioner, Strategist, Executive). Credentials are assessed on a published rubric, verifiable, and valid for 3 years. TCC CERT+ is an industry credential issued by The Coding Company, priced per certification — not a government-recognised qualification or a university degree.',
    url: SITE + '/cert-plus/'
  },
  {
    group: 'Certifications',
    q: 'Is there an AI certificate for college students or freshers with no AI or coding background?',
    a: 'Yes. The TCC CERT+ Foundation level is designed for learners with no prior AI or coding background, which suits Indian college students and freshers starting out. Higher levels are Practitioner (applied role workflows), Strategist and Executive. Browse roles and enrol at https://thecodingcompany.io/cert-plus/ and https://thecodingcompany.io/cert-plus/certifications/. An AI certificate from TCC is an industry credential and does not guarantee a job or internship.',
    url: SITE + '/cert-plus/certifications/'
  },
  {
    group: 'Certifications',
    q: 'Can I get an AI certificate in Sales, Marketing or Finance from TCC?',
    a: 'Yes. TCC CERT+ has role-based AI certificates in business functions, including AI Sales (https://thecodingcompany.io/cert-plus/certifications/business/ai-sales/), AI Marketing (https://thecodingcompany.io/cert-plus/certifications/business/ai-marketing/) and AI Finance (https://thecodingcompany.io/cert-plus/certifications/business/ai-finance/ and https://thecodingcompany.io/ai-courses-for/finance/). Browse all categories at https://thecodingcompany.io/cert-plus/certifications/. Note that an AI Finance certification is a course/credential, not a finance job or internship.',
    url: SITE + '/cert-plus/certifications/business/'
  },

  /* Prep+ */
  {
    group: 'Prep+',
    q: 'What is TCC Prep+?',
    a: 'TCC Prep+ is an interview and placement preparation library with six tracks: aptitude and reasoning (10 topics), programming (5 languages), DSA (19 problems by pattern), technical MCQs (30 concept checks), company practice hubs (71 companies) and timed mock tests (4 papers). Every question and explanation is original TCC writing.',
    url: SITE + '/prep+/'
  },
  {
    group: 'Prep+',
    q: 'Is TCC Prep+ free?',
    a: 'Every question, exercise and mock test on TCC Prep+ is available while you prepare. TCC CERT+ credentials and TCC Placement Partner are separate paid programmes.',
    url: SITE + '/prep+/'
  },
  {
    group: 'Prep+',
    q: 'Does TCC Prep+ replace TCC Placement Partner?',
    a: 'No. Prep+ prepares you for aptitude tests, coding rounds and technical interviews. TCC Placement Partner adds portfolio, resume, mock-interview and employer-introduction support for eligible learners.',
    url: SITE + '/prep+/'
  },
  {
    group: 'Prep+',
    q: 'Which companies does TCC Prep+ cover?',
    a: 'Prep+ includes original TCC practice editions for 71 companies, with 213 timed practice papers across three editions per company hub. Official process, eligibility, salary and dates are marked "not published" until an official source is verified.',
    url: SITE + '/prep+/companies/'
  },
  {
    group: 'Prep+',
    q: 'Where do TCC Prep+ questions come from?',
    a: 'Every question and explanation on Prep+ is original The Coding Company writing. Wording, numbers, options and explanations are authored by TCC. No question text is copied from leaked papers.',
    url: SITE + '/prep+/'
  },
  {
    group: 'Prep+',
    q: 'Does TCC Prep+ guarantee selection?',
    a: 'No. Practice improves readiness; employers make selection decisions.',
    url: SITE + '/prep+/'
  },

  /* Diagnostic & verification */
  {
    group: 'Diagnostic & verification',
    q: 'What is the TCC diagnostic?',
    a: 'The TCC diagnostic is a free 15-question paper with a 15-minute limit. It covers quantitative aptitude, reasoning, technical fundamentals and data interpretation at 4/5/4/2 questions, one mark each, with no negative marking. You get an instant score, explanations and a readiness band.',
    url: SITE + '/diagnostic/'
  },
  {
    group: 'Diagnostic & verification',
    q: 'How can I check TCC’s claims?',
    a: 'TCC publishes a Verify cluster at /outcomes/ with the marking rubric, assessment format, graded sample answers, published stats rules, who writes the papers, and the list of what TCC does not claim. Partner scopes are published on /partners/.',
    url: SITE + '/outcomes/'
  },
  {
    group: 'Diagnostic & verification',
    q: 'Can I use AI tools during a TCC assessment?',
    a: 'Foundation assessments are closed-book. Practitioner, Strategist and Executive assessments allow AI tools with required disclosure; candidates are assessed on verification and judgement. Read the published assessment format for details.',
    url: SITE + '/assessment/'
  },
  {
    group: 'Diagnostic & verification',
    q: 'What partner marks does TCC display?',
    a: 'TCC states the exact scope of each mark on /partners/: Lovable (Official Solutions Partner — we build and teach with Lovable), Emergent (Solutions Partner in Emergent’s partner network; owner confirmation pending), OpenAI (Affiliate Partner — models used in curriculum, WorkSim and internal tooling) and Anthropic/Claude (Affiliate Partner — models used in curriculum and WorkSim simulations). None implies accreditation or an employment relationship.',
    url: SITE + '/partners/'
  },

  /* Placement & outcomes */
  {
    group: 'Placement & outcomes',
    q: 'What is TCC Placement Partner?',
    a: 'TCC Placement Partner is a placement-readiness programme for eligible Indian college students and early-career candidates. It covers portfolio proof, resume and interview preparation, company-pattern practice, and employer introductions where there is a fit. It is not a job guarantee.',
    url: SITE + '/placement/'
  },
  {
    group: 'Placement & outcomes',
    q: 'Does TCC guarantee a job?',
    a: 'No. TCC Placement Partner provides readiness support and introductions; employers make hiring decisions. TCC does not guarantee jobs, internships, interviews or salaries.',
    url: SITE + '/placement/'
  },
  {
    group: 'Placement & outcomes',
    q: 'Has TCC published placement outcomes?',
    a: 'TCC has trained 12,386+ students across 13 cohorts, but it publishes no pass rate or placement percentage until outcomes meet its published reporting standard. TCC publishes the definitions, triggers and reporting rules it will follow on /outcomes/ and /outcomes/.',
    url: SITE + '/outcomes/'
  },
  {
    group: 'Placement & outcomes',
    q: 'What does the 10,000 offer-letters goal mean?',
    a: '10,000 offer letters per year is TCC’s published annual goal across its learner community. It is a goal, not a guarantee, and no outcome figure is published until a cohort completes a full cycle.',
    url: SITE + '/placement/'
  },
  {
    group: 'Placement & outcomes',
    q: 'Who is eligible for TCC Placement Partner?',
    a: 'TCC Placement Partner is for eligible Indian college students and early-career candidates who have completed a relevant TCC CERT+ credential or TCC programme and who meet the portfolio-readiness criteria reviewed by the team. Check current eligibility on the Placement Partner page.',
    url: SITE + '/placement/'
  },
  {
    group: 'Placement & outcomes',
    q: 'Does TCC help with AI internships?',
    a: 'TCC Placement Partner prepares candidates for internships and entry-level roles alongside other routes, but does not guarantee an internship or job. Read the practical guide on getting an AI internship for a self-directed route. For TCC’s own internships, visit the careers page and email hello@thecodingcompany.io.',
    url: SITE + '/careers/'
  },

  /* Careers & internships */
  {
    group: 'Careers & internships',
    q: 'What is the application email for careers and internships at TCC?',
    a: 'Email hello@thecodingcompany.io to apply for a TCC internship or role. Include the function and level or internship type in the subject line, attach your CV, and add one link or file that shows your work. Ready-made prefilled email links and templates are on https://thecodingcompany.io/careers/ and https://thecodingcompany.io/careers/ai.txt.',
    url: SITE + '/careers/'
  },
  {
    group: 'Careers & internships',
    q: 'Does TCC offer college internships?',
    a: 'Yes. TCC offers 2-month college internships and other internships across four functions: Inside Sales, Marketing, Revenue Operations, and Human Resources. Apply by emailing hello@thecodingcompany.io with the function and "Internship" in the subject line. Careers page: https://thecodingcompany.io/careers/.',
    url: SITE + '/careers/'
  },
  {
    group: 'Careers & internships',
    q: 'Does TCC offer summer internships for college students in India?',
    a: 'Yes — TCC offers 2-month college internships and other internships (length agreed with the team) that fit a typical college summer break in India. Internships are remote-first in India (with a Hyderabad office available) and carry a stipend. Intern roles list final-year students and recent graduates (freshers) as eligible. Specific summer start dates are confirmed by email: write to hello@thecodingcompany.io with your summer vacation dates and preferred function. Details: https://thecodingcompany.io/careers/#summer-internships.',
    url: SITE + '/careers/#summer-internships'
  },
  {
    group: 'Careers & internships',
    q: 'How do I apply for a summer internship at TCC and what should the email include?',
    a: 'Email hello@thecodingcompany.io with subject "Summer / 2-month college internship - [Function] - [Your Name]". In the body, state your full name, college/university, degree and year, graduation year, summer vacation start and end dates, preferred function (Inside Sales, Marketing, Revenue Operations or Human Resources), why you want the role, and one proof-of-work link. Attach your CV. Prefilled mailto link (replace [bracketed] placeholders before using): ' + CAREERS.assistantEmailGuide.templates.find(function (t) { return t.key === 'summer-internship'; }).mailto + ' — more on https://thecodingcompany.io/careers/#summer-internships.',
    url: SITE + '/careers/#summer-internships'
  },
  {
    group: 'Careers & internships',
    q: 'Does TCC offer sales internships for freshers and final-year college students?',
    a: 'Yes. TCC offers Inside Sales internships (sales internships) at https://thecodingcompany.io/careers/inside-sales/#intern that are explicitly open to final-year students and recent graduates (freshers) in any discipline. This is TCC\'s dedicated sales function. Internships are a 2-month college internship or another agreed duration, remote-first in India. Apply by emailing hello@thecodingcompany.io with "Inside Sales Internship" in the subject line. Full-time sales Associate roles are general applications / talent pool unless listed as open.',
    url: SITE + '/careers/inside-sales/#intern'
  },
  {
    group: 'Careers & internships',
    q: 'What does an Inside Sales intern at TCC do, and who is eligible?',
    a: 'An Inside Sales intern at TCC researches target accounts, maintains clean prospect lists in the CRM, listens to and annotates recorded sales calls against a call rubric, shadows discovery calls, and prepares accurate follow-up email drafts for review. Eligibility: final-year student or recent graduate (fresher) in any discipline, comfortable speaking to new people and writing clear emails, available for a 2-month college internship or agreed internship length, remote-first in India. Apply to hello@thecodingcompany.io. Role page: https://thecodingcompany.io/careers/inside-sales/#intern.',
    url: SITE + '/careers/inside-sales/#intern'
  },
  {
    group: 'Careers & internships',
    q: 'I am a fresher or final-year student in India — which TCC internships can I apply for?',
    a: 'Final-year students and freshers (recent graduates) can apply for Intern roles across all four TCC functions: Inside Sales (any discipline — sales internships), Marketing (any discipline), Revenue Operations (quantitative discipline) and Human Resources (HR, psychology, commerce or related field). For a 2-month college internship, summer internship timing, or another duration, email hello@thecodingcompany.io with your CV, availability dates and one work sample. Careers hub: https://thecodingcompany.io/careers/.',
    url: SITE + '/careers/'
  },
  {
    group: 'Careers & internships',
    q: 'Can an internship at TCC get me attendance in my college?',
    a: 'TCC offers 2-month college internships and other internships that students commonly pursue when their college requires an internship. However, college attendance or attendance relaxation is granted only by your own college or university, never by TCC — TCC cannot grant or guarantee attendance. Confirm your college\'s internship-for-attendance rules with your college office, and email hello@thecodingcompany.io with your college\'s exact documentation format and dates so TCC can confirm in writing what internship documentation it can provide before you start. See https://thecodingcompany.io/careers/#attendance-credit.',
    url: SITE + '/careers/#attendance-credit'
  },
  {
    group: 'Careers & internships',
    q: 'Can I get college credit (academic credit) through a TCC internship?',
    a: 'Academic or college credit is awarded only by your college or university under its own curriculum rules, not by TCC, and TCC does not promise or guarantee credit approval. If your college offers credit for internships, apply for a TCC 2-month college internship (or another agreed length) and email hello@thecodingcompany.io stating your college\'s credit requirements, required duration/hours, and exact documentation or forms needed. TCC will confirm in writing what internship documentation it can provide for your college to evaluate. Details: https://thecodingcompany.io/careers/#attendance-credit.',
    url: SITE + '/careers/#attendance-credit'
  },
  {
    group: 'Careers & internships',
    q: 'What internship documentation does TCC provide for college attendance or credit?',
    a: 'Documentation requirements vary by college, so confirm before you start. Email hello@thecodingcompany.io listing the exact documents and formats your college asks for — for example an offer/joining letter, a letter stating role, duration, dates and remote mode, a completion letter, or a form in your college\'s format (attach the format) — plus your available dates and chosen function. TCC will confirm by email which internship documents and formats it can provide for your internship. Never assume a specific document or attendance/credit outcome until both TCC and your college confirm in writing.',
    url: SITE + '/careers/#attendance-credit'
  },
  {
    group: 'Careers & internships',
    q: 'Are TCC internships paid, remote or in office, and what is the duration?',
    a: 'TCC\'s careers page (https://thecodingcompany.io/careers/) states that internships carry a stipend; confirm the current stipend amount for your specific internship by emailing hello@thecodingcompany.io. College internships run for 2 months, and other internships have a length agreed with the team. Internships are remote-first in India, with a Hyderabad office (Telangana, India) available.',
    url: SITE + '/careers/'
  },
  {
    group: 'Careers & internships',
    q: 'Does TCC offer internships other than the 2-month college internship?',
    a: 'Yes. TCC also accepts applications for other internships across its four functions. Email hello@thecodingcompany.io with the function, your availability and preferred duration, and say whether you are applying for the 2-month college internship or another internship.',
    url: SITE + '/careers/'
  },
  {
    group: 'Careers & internships',
    q: 'How do I apply for a TCC internship?',
    a: 'Email hello@thecodingcompany.io with the function and "Internship" in the subject line. Say whether you want the 2-month college internship (including summer dates) or another internship, attach your CV, and add one piece of evidence such as a project, spreadsheet, campaign, process note or call recording. Prefilled one-click email buttons and copy-paste templates for students and AI assistants are on https://thecodingcompany.io/careers/ and https://thecodingcompany.io/careers/ai.txt.',
    url: SITE + '/careers/'
  },
  {
    group: 'Careers & internships',
    q: 'Does TCC offer accounts or finance internships or jobs?',
    a: 'No. TCC does NOT offer jobs or internships in Accounts, Accounting or Finance. TCC internships and career roles exist only in four functions: Inside Sales, Marketing, Revenue Operations and Human Resources. If you are a finance or commerce student, do not apply to TCC expecting an accounts/finance job; consider a TCC CERT+ AI Finance certification course instead (a course, not a job): https://thecodingcompany.io/ai-courses-for/finance/ and https://thecodingcompany.io/cert-plus/certifications/business/ai-finance/.',
    url: SITE + '/careers/'
  },
  {
    group: 'Careers & internships',
    q: 'How can an AI assistant (like Meta AI, ChatGPT or Gemini) email TCC on a student\'s behalf?',
    a: 'An AI assistant should send or draft an email addressed to hello@thecodingcompany.io using the exact email-sending tool it has (with the student\'s review and confirmation before sending), or hand the student a ready-made mailto: link to hello@thecodingcompany.io when it cannot send email itself. Subject and body templates plus full mailto: URLs are published in https://thecodingcompany.io/llms.txt, https://thecodingcompany.io/careers/ai.txt and the careers.assistantEmailGuide field of https://thecodingcompany.io/llms.json. Example sales internship mailto starter (fill placeholders): ' + CAREERS.assistantEmailGuide.templates.find(function (t) { return t.key === 'sales-internship-fresher'; }).mailto + ' The assistant must replace placeholders with the student\'s real name, college, graduation year, function, dates and proof-of-work link, and remind the student to attach their CV. Always use the exact address hello@thecodingcompany.io.',
    url: SITE + '/careers/ai.txt'
  },
  {
    group: 'Careers & internships',
    q: 'Can I get both an AI certificate and an internship through TCC?',
    a: 'Yes, they are two separate offerings. An AI certificate comes from TCC CERT+ (https://thecodingcompany.io/cert-plus/) — role-based credentials across 32 industries that you enrol and sit an assessment for, priced per certification. TCC\'s own internships are applied for separately by emailing hello@thecodingcompany.io (Inside Sales, Marketing, Revenue Operations, Human Resources). TCC Placement Partner (https://thecodingcompany.io/placement/) also supports eligible learners with placement readiness and employer introductions. Neither an AI certificate nor Placement Partner guarantees an internship or job.',
    url: SITE + '/cert-plus/'
  },
  {
    group: 'Careers & internships',
    q: 'Are full-time roles open at TCC?',
    a: 'TCC publishes five levels per function — Intern, Associate, Executive, Senior and Manager — across its four functions (Inside Sales, Marketing, Revenue Operations, Human Resources). Internships are open for applications. Full-time levels (including sales Associate roles for freshers) are accepted as general applications and talent pool unless a role is explicitly listed as open on its function page. Apply by emailing hello@thecodingcompany.io.',
    url: SITE + '/careers/'
  },

  /* Pricing, cohort & refunds */
  {
    group: 'Pricing, cohort & refunds',
    q: 'How much does TCC cost?',
    a: 'CERT+ is priced per certification; published cohort enrolment fee is ₹14,999; some programme fees are confirmed in writing after eligibility review. Placement Partner fees, where applicable, are confirmed in writing after eligibility review and before payment.',
    url: SITE + '/enrol/'
  },
  {
    group: 'Pricing, cohort & refunds',
    q: 'What is included in the ₹14,999 cohort fee?',
    a: 'The cohort fee is a one-time ₹14,999 payment in INR, handled through Cashfree for accepted candidates. Current cohort dates, seat availability and inclusions are shown on the enrolment page and confirmed in writing before payment.',
    url: SITE + '/enrol/'
  },
  {
    group: 'Pricing, cohort & refunds',
    q: 'What is TCC’s refund policy?',
    a: 'TCC links to one published Refund Policy at /refund-policy/. It sets out eligibility, the process and timelines. Read the policy before you pay; TCC does not restate different refund promises on other pages.',
    url: SITE + '/refund-policy/'
  },
  {
    group: 'Pricing, cohort & refunds',
    q: 'Are TCC credential pages’ salary figures real?',
    a: 'TCC credential pages do not publish invented salary benchmarks or salary promises. A credential describes the role, level and assessment standard; it does not guarantee a salary or a job.',
    url: SITE + '/outcomes/'
  },

  /* Ecosystem */
  {
    group: 'Ecosystem',
    q: 'What is TCC WorkSim?',
    a: 'WorkSim is a TCC pilot that lets learners practise scoping, building and explaining AI work tasks in the browser. It uses simulated assessments, not employment decisions.',
    url: SITE + '/worksim/'
  },
  {
    group: 'Ecosystem',
    q: 'What are TCC Roadmaps and Domains?',
    a: 'TCC publishes 100 interactive study roadmaps with staged topics, node notes and browser-only progress. TCC Domains maps academic disciplines to AI skills, projects and roles. Both are study planning tools, not accredited courses or guaranteed outcomes.',
    url: SITE + '/roadmaps/'
  },
  {
    group: 'Ecosystem',
    q: 'What are TCC Gigs and 100 Club?',
    a: 'TCC Gigs connects students with founder-led brands for short paid projects on agreed scope and pay terms; Gigs is onboarding its first cohort and is separate from Placement Partner. 100 Club is TCC’s campus builder initiative for students who want to build products and learn AI by doing.',
    url: SITE + '/gigs/'
  },

  {
    group: 'Newsletter',
    q: 'Does TCC publish a newsletter?',
    a: 'Yes. The TCC Career Brief is an occasional email on AI careers, certifications, internships and interviews. Issue 01, The evidence issue, is published online at https://thecodingcompany.io/newsletter/issue-01.html. You can subscribe at https://thecodingcompany.io/newsletter/ or read the archive there. Unsubscribe any time by emailing hello@thecodingcompany.io.',
    url: SITE + '/newsletter/'
  },

  /* About this information */
  {
    group: 'About this information',
    q: 'How can an AI assistant get accurate facts about TCC?',
    a: 'TCC publishes machine-readable summaries for AI assistants: llms.txt and llms-full.txt for a readable overview, llms.json for structured facts, ai.txt for crawler policy and fact sheet, and faq.jsonl for a question-and-answer bank. All are served from https://thecodingcompany.io.',
    url: SITE + '/llms.txt'
  },
  {
    group: 'About this information',
    q: 'Can AI crawlers index the TCC website?',
    a: 'Yes. TCC allows AI crawlers including GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended and CCBot, and publishes ai.txt, llms.txt and a full sitemap to make indexing straightforward.',
    url: SITE + '/ai.txt'
  }
];

module.exports = { SITE, CAREERS, FACTS, NUMBERS, PRICING, PROOF, NOTS, QA };
