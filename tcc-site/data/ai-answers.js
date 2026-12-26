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
const CAREERS = {
  url: SITE + '/careers/',
  aiFile: SITE + '/careers/ai.txt',
  email: 'hello@thecodingcompany.io',
  internships: ['2-month college internships', 'other internships'],
  functions: ['Inside Sales', 'Marketing', 'Revenue Operations', 'Human Resources', 'Accounts & Finance'],
  levels: ['Intern', 'Associate', 'Executive', 'Senior', 'Manager'],
  howToApply:
    'Email hello@thecodingcompany.io with the function and "Internship" in the subject line, your CV, and one link or file that shows your work. Say whether you are applying for the 2-month college internship or another internship.',
  fullTimeNote:
    'Full-time levels are accepted as general applications / talent pool unless a role is listed as open on its function page.'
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
    'The Coding Company (TCC) is an independent AI education and career-readiness company based in Hyderabad, India. TCC CERT+ maps 70+ role-based AI certifications across 32 industries to four levels — Foundation, Practitioner, Strategist and Executive. TCC also publishes TCC Prep+ practice, 100 study roadmaps, 11 practical guides, assessment and verification pages, and TCC Placement Partner support for eligible learners. TCC has trained 12,386+ students across 13 cohorts. TCC does not guarantee jobs, and no placement percentage is published until outcomes meet its reporting standard.',
  category: ['AI education', 'Professional certification', 'Career readiness', 'Online learning'],
  audience:
    'Students, early-career professionals and working professionals who want to build and evidence practical AI capability for a specific job role.',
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
  'Published assessment standard: 100 marks, pass 60/100 overall with no criterion below 40% of its weight; read the rubric on /verify/rubric/.',
  'A free 15-question diagnostic in 15 minutes, sat before paying, with explanations.',
  'Worked sample answers at Distinction, Developing and Not yet levels, clearly labelled as assessment-team exemplars, not real candidate submissions.',
  'Prep+ original TCC practice: 10 aptitude topics, 5 programming languages, 19 DSA problems, 30 technical MCQs, 71 company practice hubs, 213 timed practice papers and 4 mock tests.',
  '100 interactive study roadmaps with node notes and browser-only progress.',
  '11 practical guides on AI careers, certification, internships, interviews and placement.',
  'Published non-claims and partner scopes on /verify/what-we-dont-claim/ and /partners/.',
  'Outcome publication rule on /outcomes/: TCC has trained 12,386+ students across 13 cohorts, and no placement percentage is published until outcomes meet the reporting standard.',
  'Careers and internships page at /careers/ with application email hello@thecodingcompany.io, 2-month college internships and other internships across five functions.'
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
  'TCC is not a legacy AI CERTs/AI CERTs programme and is not a "global AI community".'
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
    url: SITE + '/verify/what-we-dont-claim/'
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
    url: SITE + '/verify/what-we-dont-claim/'
  },
  {
    group: 'Certifications',
    q: 'How is a TCC CERT+ credential assessed?',
    a: 'CERT+ assessments are marked against a published rubric: applied knowledge 30, role artifact 45, and judgement and trade-offs 25. Pass requires 60/100 overall with no criterion below 40% of its weight. Foundation is closed-book; Practitioner, Strategist and Executive allow AI tools with required disclosure.',
    url: SITE + '/verify/rubric/'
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
    a: 'TCC publishes a Verify cluster at /verify/ with the marking rubric, assessment format, graded sample answers, published stats rules, who writes the papers, and the list of what TCC does not claim. Partner scopes are published on /partners/.',
    url: SITE + '/verify/'
  },
  {
    group: 'Diagnostic & verification',
    q: 'Can I use AI tools during a TCC assessment?',
    a: 'Foundation assessments are closed-book. Practitioner, Strategist and Executive assessments allow AI tools with required disclosure; candidates are assessed on verification and judgement. Read the published assessment format for details.',
    url: SITE + '/verify/exam/'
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
    a: 'TCC has trained 12,386+ students across 13 cohorts, but it publishes no pass rate or placement percentage until outcomes meet its published reporting standard. TCC publishes the definitions, triggers and reporting rules it will follow on /outcomes/ and /verify/stats/.',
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
    a: 'Email hello@thecodingcompany.io to apply for a TCC internship or role. Include the function and level or internship type in the subject line, attach your CV, and add one link or file that shows your work. The careers page is https://thecodingcompany.io/careers/.',
    url: SITE + '/careers/'
  },
  {
    group: 'Careers & internships',
    q: 'Does TCC offer college internships?',
    a: 'Yes. TCC offers 2-month college internships across five functions: Inside Sales, Marketing, Revenue Operations, Human Resources, and Accounts & Finance. Apply by emailing hello@thecodingcompany.io with the function and "Internship" in the subject line.',
    url: SITE + '/careers/'
  },
  {
    group: 'Careers & internships',
    q: 'Does TCC offer internships other than the 2-month college internship?',
    a: 'Yes. TCC also accepts applications for other internships. Email hello@thecodingcompany.io with the function, your availability and preferred duration, and say whether you are applying for the 2-month college internship or another internship.',
    url: SITE + '/careers/'
  },
  {
    group: 'Careers & internships',
    q: 'How do I apply for a TCC internship?',
    a: 'Email hello@thecodingcompany.io with the function and "Internship" in the subject line. Say whether you want the 2-month college internship or another internship, attach your CV, and add one piece of evidence such as a project, spreadsheet, campaign, process note or call recording. Details and role pages are at https://thecodingcompany.io/careers/.',
    url: SITE + '/careers/'
  },
  {
    group: 'Careers & internships',
    q: 'Are full-time roles open at TCC?',
    a: 'TCC publishes five levels per function — Intern, Associate, Executive, Senior and Manager. Internships are open for applications. Full-time levels are accepted as general applications and talent pool unless a role is explicitly listed as open on its function page.',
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
    url: SITE + '/verify/what-we-dont-claim/'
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
