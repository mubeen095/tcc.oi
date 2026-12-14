'use strict';
/* Data for the CERT+ programme, tools and resource templates. TCC-owned content. */

const EMAIL = 'hello@thecodingcompany.io';

const COURSES = [
  {
    slug: 'ai-foundation', cat: 'essentials', title: 'AI Foundation', domain: 'AI Essentials',
    level: 'Foundation', hours: '5–6 hours', initials: 'AF',
    lede: 'A practical first course for anyone who needs to use AI at work without guessing.',
    workflow: 'everyday work',
    outcomes: [
      'Explain what a large language model does — and where it fails.',
      'Write prompts that produce review-ready drafts, summaries and plans.',
      'Apply a simple safe-use rule for data, confidentiality and disclosure.',
      'Build one repeatable AI workflow for a task you own.'
    ]
  },
  {
    slug: 'ai-marketing', cat: 'business', title: 'AI Marketing', domain: 'AI Business',
    level: 'Practitioner', hours: '6–8 hours', initials: 'MK',
    lede: 'Campaigns, content and growth systems that use AI without sanding off the brand.',
    workflow: 'campaign',
    outcomes: [
      'Turn a brief into a campaign concept and channel plan with AI support.',
      'Build a brand-safe prompt kit for copy, creative and research.',
      'Set a human review loop for claims, tone and legal risk.',
      'Measure output quality and cycle time, not just volume.'
    ]
  },
  {
    slug: 'ai-executive', cat: 'essentials', title: 'AI Executive', domain: 'AI Executive',
    level: 'Executive', hours: '4–5 hours', initials: 'EX',
    lede: 'A working session for leaders who have to fund, sequence and govern AI.',
    workflow: 'strategy',
    outcomes: [
      'Separate durable AI value from pilots that never leave the lab.',
      'Set decision rights, risk appetite and investment gates.',
      'Choose the operating-model changes that make adoption stick.',
      'Brief a board on AI exposure, progress and assurance.'
    ]
  },
  {
    slug: 'ai-security-level-1', cat: 'security', title: 'AI Security Practitioner', domain: 'AI Security',
    level: 'Practitioner', hours: '8–10 hours', initials: 'SP',
    lede: 'Defend AI systems, spot model abuse and use AI in security operations safely.',
    workflow: 'security operations',
    outcomes: [
      'Map prompt injection, data leakage and tool-abuse risks.',
      'Write detection and triage prompts that preserve analyst judgement.',
      'Apply AI controls to identity, data and model endpoints.',
      'Document evidence for a security review or audit.'
    ]
  },
  {
    slug: 'ai-cloud', cat: 'cloud', title: 'AI Cloud', domain: 'AI Cloud',
    level: 'Practitioner', hours: '7–9 hours', initials: 'CL',
    lede: 'Secure, cost-aware cloud foundations for model workloads and AI services.',
    workflow: 'cloud platform',
    outcomes: [
      'Design identity, networking and secrets for AI workloads.',
      'Choose compute and serving patterns against cost and latency.',
      'Add observability and guardrails to model endpoints.',
      'Write a platform standard other teams can follow.'
    ]
  },
  {
    slug: 'ai-developer', cat: 'development', title: 'AI Developer', domain: 'AI Development',
    level: 'Practitioner', hours: '8–10 hours', initials: 'DV',
    lede: 'Ship AI-assisted software with evaluation, security and review built in.',
    workflow: 'software delivery',
    outcomes: [
      'Use AI across design, coding, testing and documentation.',
      'Build a retrieval or agent feature with explicit boundaries.',
      'Create an evaluation set before changing prompts or models.',
      'Add fallbacks, logging and rollback to an AI feature.'
    ]
  },
  {
    slug: 'ai-government', cat: 'specialization', title: 'AI Government', domain: 'AI Specialization',
    level: 'Practitioner', hours: '6–8 hours', initials: 'GV',
    lede: 'Public-service AI that is accountable, documented and open to challenge.',
    workflow: 'public service',
    outcomes: [
      'Map a citizen-facing workflow before adding AI.',
      'Keep decisions explainable and documented.',
      'Handle personal data with the controls public service requires.',
      'Design a review path for public scrutiny and appeals.'
    ]
  },
  {
    slug: 'ai-doctor', cat: 'healthcare', title: 'AI Doctor', domain: 'AI Healthcare',
    level: 'Practitioner', hours: '7–9 hours', initials: 'HD',
    lede: 'Bring AI into documentation and decision support without moving clinical judgement.',
    workflow: 'clinical workflow',
    outcomes: [
      'Use AI for notes, summaries and differential prompts safely.',
      'Question and validate AI-assisted findings.',
      'Keep consent, privacy and escalation paths intact.',
      'Document AI use so a colleague can review it.'
    ]
  },
  {
    slug: 'ai-data', cat: 'data-robotics', title: 'AI Data', domain: 'AI Data & Robotics',
    level: 'Practitioner', hours: '7–9 hours', initials: 'DA',
    lede: 'Turn messy data into decisions with AI-assisted analysis and modelling.',
    workflow: 'data analysis',
    outcomes: [
      'Scope an analysis question before prompting a model.',
      'Use AI to profile, clean and challenge a dataset.',
      'Build a model evaluation that reflects the decision.',
      'Present findings with assumptions and limits visible.'
    ]
  },
  {
    slug: 'ai-educator', cat: 'learning-education', title: 'AI Educator', domain: 'AI Learning & Education',
    level: 'Practitioner', hours: '5–7 hours', initials: 'ED',
    lede: 'Teach with AI while protecting academic integrity and learner trust.',
    workflow: 'teaching',
    outcomes: [
      'Plan and differentiate lessons with AI support.',
      'Redesign assessment so AI use is visible and fair.',
      'Give better feedback without removing the human relationship.',
      'Set classroom rules for disclosure, data and authorship.'
    ]
  },
  {
    slug: 'ai-design', cat: 'design-creative', title: 'AI Design', domain: 'AI Design & Creative',
    level: 'Practitioner', hours: '6–8 hours', initials: 'DS',
    lede: 'Move from brief to concept with AI craft, clear authorship and brand control.',
    workflow: 'design studio',
    outcomes: [
      'Explore more directions before committing to one.',
      'Build a visual and verbal guardrail kit for AI tools.',
      'Keep files, rights and handoffs professional.',
      'Disclose AI use where the client or audience needs it.'
    ]
  },
  {
    slug: 'bitcoin-everyone', cat: 'blockchain-bitcoin', title: 'Bitcoin for Everyone', domain: 'Blockchain & Bitcoin',
    level: 'Foundation', hours: '5–6 hours', initials: 'BT',
    lede: 'A plain-language start to Bitcoin, blockchain and the AI + Web3 overlap.',
    workflow: 'on-chain research',
    outcomes: [
      'Explain how Bitcoin and blockchains actually work.',
      'Read network and market data with AI assistance.',
      'Spot common fraud and hype patterns.',
      'Ask better questions before committing money or reputation.'
    ]
  }
];

const COURSE_MODULES = [
  ['Orientation', 'The vocabulary, the landscape and the limits. You will leave with a working definition you can use with colleagues.'],
  ['The workflow', 'A walkthrough of the real workflow this course is built around, including the decisions that stay human.'],
  ['Prompt and tool craft', 'Structured prompting, context, retrieval and tool selection — practised on your own work, not a toy example.'],
  ['Review, risk and quality', 'A review loop for accuracy, privacy, bias and brand. You will build the checklist you actually use.'],
  ['Capstone', 'One workflow, documented end to end, with the prompt system, review notes and measured result.']
];

const ROLES = [
  {
    slug: 'user-experience-engineer', title: 'User Experience Engineer', initials: 'UX',
    track: 'AI Design & Creative', trackHref: '/cert-plus/certifications/design-creative/',
    lede: 'Build interfaces that make AI feel understandable, controllable and worth trusting.',
    changes: [
      ['Prototype faster', 'Use AI to explore flows and states, then test the ones that matter with real users.'],
      ['Design for uncertainty', 'Show confidence, provenance and failure states instead of pretending the model is always right.'],
      ['Evaluate with evidence', 'Measure task success and trust, not just preference scores.']
    ],
    certs: [
      ['AI UX Designer', 'Practitioner', '/cert-plus/certifications/design-creative/ai-ux-designer/'],
      ['AI Developer', 'Practitioner', '/cert-plus/certifications/development/ai-developer/'],
      ['AI Foundation', 'Foundation', '/cert-plus/certifications/essentials/ai-foundation/']
    ],
    skills: ['Prompt and context design for product surfaces', 'AI interaction patterns and disclosure', 'Usability testing for probabilistic output', 'Accessibility and failure-state design'],
    leads: [['Product design', 'Design systems, research and interaction design.'], ['AI product teams', 'Embedded UX in AI-native products.'], ['Design engineering', 'Prototype-to-production interface work.']]
  },
  {
    slug: 'ai-systems-engineer', title: 'AI Systems Engineer', initials: 'AS',
    track: 'AI Development', trackHref: '/cert-plus/certifications/development/',
    lede: 'Engineer the retrieval, tools, evaluation and guardrails that make AI systems dependable.',
    changes: [
      ['Own the whole system', 'Prompts are only one layer. Data, tools, evaluation and observability decide reliability.'],
      ['Design for failure', 'Timeouts, fallbacks, rate limits and rollback are part of the feature, not an afterthought.'],
      ['Prove quality', 'Build evaluation sets and track regressions before every model or prompt change.']
    ],
    certs: [
      ['AI Engineer', 'Strategist', '/cert-plus/certifications/development/ai-engineer/'],
      ['AI Architect', 'Strategist', '/cert-plus/certifications/cloud/ai-architect/'],
      ['AI Developer', 'Practitioner', '/cert-plus/certifications/development/ai-developer/']
    ],
    skills: ['Retrieval and context engineering', 'Agent tool boundaries and permissions', 'Evaluation harnesses and regression tests', 'Observability, cost and latency control'],
    leads: [['AI platform engineering', 'Shared services for multiple product teams.'], ['Applied AI', 'Ship model-backed features in production.'], ['Solutions architecture', 'Design AI systems for enterprise constraints.']]
  },
  {
    slug: 'data-science-ai-specialist', title: 'Data Science & AI Specialist', initials: 'DS',
    track: 'AI Data & Robotics', trackHref: '/cert-plus/certifications/data-robotics/',
    lede: 'Turn data into decisions with models you can explain, evaluate and defend.',
    changes: [
      ['AI-assisted analysis', 'Use models to profile, clean and challenge data — while keeping the analytical question in charge.'],
      ['Evaluation over intuition', 'Choose metrics that reflect the decision the model supports.'],
      ['Communicate limits', 'Make assumptions, uncertainty and data gaps visible to decision-makers.']
    ],
    certs: [
      ['AI Data', 'Practitioner', '/cert-plus/certifications/data-robotics/ai-data/'],
      ['AI Data Agent', 'Strategist', '/cert-plus/certifications/data-robotics/ai-data-agent/'],
      ['AI Business Intelligence', 'Practitioner', '/cert-plus/certifications/data-robotics/ai-business-intelligence/']
    ],
    skills: ['Data profiling and quality checks', 'Model evaluation and validation', 'AI-assisted storytelling for decisions', 'Responsible use of sensitive data'],
    leads: [['Analytics', 'Decision support and measurement.'], ['Applied data science', 'Models embedded in products and operations.'], ['AI quality', 'Evaluation, monitoring and assurance.']]
  },
  {
    slug: 'machine-learning-scientist', title: 'Machine Learning Scientist', initials: 'ML',
    track: 'AI Data & Robotics', trackHref: '/cert-plus/certifications/data-robotics/',
    lede: 'Move between research depth and production reality — and know which one the problem needs.',
    changes: [
      ['Build agents, not demos', 'Reason about retrieval, tools, memory and evaluation as one system.'],
      ['Respect the deployment context', 'Latency, cost, data rights and failure modes shape what is useful.'],
      ['Measure what matters', 'Offline benchmarks are a start, not evidence of product quality.']
    ],
    certs: [
      ['AI Data Agent', 'Strategist', '/cert-plus/certifications/data-robotics/ai-data-agent/'],
      ['AI Robotics', 'Strategist', '/cert-plus/certifications/data-robotics/ai-robotics/'],
      ['AI Data', 'Practitioner', '/cert-plus/certifications/data-robotics/ai-data/']
    ],
    skills: ['Evaluation design for generative systems', 'Retrieval and agent architecture', 'Experiment tracking and reproducibility', 'Cost and latency trade-offs'],
    leads: [['Applied research', 'Turn methods into working systems.'], ['AI engineering', 'Production model behaviour and evaluation.'], ['Technical leadership', 'Set standards for model quality.']]
  },
  {
    slug: 'ui-ux-designer', title: 'UI / UX Designer', initials: 'UI',
    track: 'AI Design & Creative', trackHref: '/cert-plus/certifications/design-creative/',
    lede: 'Use AI to widen the search and speed the craft without losing taste or authorship.',
    changes: [
      ['More directions, earlier', 'Generate and discard more concepts before committing.'],
      ['Guardrails for brand', 'Codify tone, composition and asset rules that AI tools must respect.'],
      ['Clear disclosure', 'Tell users and clients where AI contributed and where a human decided.']
    ],
    certs: [
      ['AI UX Designer', 'Practitioner', '/cert-plus/certifications/design-creative/ai-ux-designer/'],
      ['AI Design', 'Practitioner', '/cert-plus/certifications/design-creative/ai-design/'],
      ['AI Creative Director', 'Strategist', '/cert-plus/certifications/design-creative/ai-creative-director/']
    ],
    skills: ['AI-assisted concept exploration', 'Visual and verbal brand guardrails', 'Asset rights and disclosure', 'Human review and art direction'],
    leads: [['Product design', 'Interfaces and design systems.'], ['Brand and studio work', 'Campaigns, identity and content.'], ['Creative direction', 'Set the standard for AI-assisted craft.']]
  },
  {
    slug: 'statistician', title: 'Statistician', initials: 'ST',
    track: 'AI Data & Robotics', trackHref: '/cert-plus/certifications/data-robotics/',
    lede: 'Bring statistical rigour to AI claims, evaluations and the numbers leaders act on.',
    changes: [
      ['Challenge the benchmark', 'Ask what a metric actually measures and what it hides.'],
      ['Design honest evaluations', 'Sampling, uncertainty and leakage matter more than a leaderboard.'],
      ['Explain uncertainty', 'Give decision-makers a range and a recommendation, not a false point estimate.']
    ],
    certs: [
      ['AI Data', 'Practitioner', '/cert-plus/certifications/data-robotics/ai-data/'],
      ['AI Business Intelligence', 'Practitioner', '/cert-plus/certifications/data-robotics/ai-business-intelligence/'],
      ['AI Quality Assurance', 'Practitioner', '/cert-plus/certifications/data-robotics/ai-quality-assurance/']
    ],
    skills: ['Evaluation and sampling design', 'Uncertainty communication', 'Bias and leakage detection', 'Measurement for AI product decisions'],
    leads: [['AI evaluation', 'Quality and assurance for model systems.'], ['Decision science', 'Measurement and experimentation.'], ['Risk analytics', 'Model risk and governance.']]
  },
  {
    slug: 'human-resources-specialist', title: 'Human Resources Specialist', initials: 'HR',
    track: 'AI Business', trackHref: '/cert-plus/certifications/business/',
    lede: 'Use AI to improve people operations without automating away fairness or judgement.',
    changes: [
      ['Faster people operations', 'Draft policies, job descriptions and communications with a review loop.'],
      ['Fairness by design', 'Check sourcing, screening and performance workflows for bias and explainability.'],
      ['Better employee experience', 'Use AI for routine questions while keeping sensitive conversations human.']
    ],
    certs: [
      ['AI Human Resources', 'Practitioner', '/cert-plus/certifications/business/ai-human-resources/'],
      ['AI Project Manager', 'Practitioner', '/cert-plus/certifications/business/ai-project-manager/'],
      ['AI Foundation', 'Foundation', '/cert-plus/certifications/essentials/ai-foundation/']
    ],
    skills: ['AI-assisted policy and communication drafts', 'Bias and fairness review', 'Employee data privacy', 'Change and adoption support'],
    leads: [['People operations', 'Hiring, onboarding and employee services.'], ['Talent development', 'Capability building and learning.'], ['HR technology', 'Evaluate and govern people-tech AI.']]
  },
  {
    slug: 'cyber-security-analyst', title: 'Cyber Security Analyst', initials: 'CS',
    track: 'AI Security', trackHref: '/cert-plus/certifications/security/',
    lede: 'Defend against AI-enabled attacks and use AI in the SOC without lowering the bar.',
    changes: [
      ['New attack surface', 'Prompts, tools, retrieved data and model endpoints all need controls.'],
      ['Faster triage', 'Use AI to summarise and prioritise alerts while analysts keep decision rights.'],
      ['Evidence that survives review', 'Document AI use, model behaviour and response actions clearly.']
    ],
    certs: [
      ['AI Security Practitioner', 'Practitioner', '/cert-plus/certifications/security/ai-security-level-1/'],
      ['AI Ethical Hacker', 'Strategist', '/cert-plus/certifications/security/ai-ethical-hacker/'],
      ['AI Security Expert', 'Strategist', '/cert-plus/certifications/security/ai-security-level-2/']
    ],
    skills: ['Prompt injection and model abuse detection', 'AI-assisted alert triage', 'AI control mapping and evidence', 'Incident response for AI systems'],
    leads: [['Security operations', 'Detection, triage and response.'], ['AI security engineering', 'Controls for models and agents.'], ['Risk and assurance', 'Audit and governance of AI systems.']]
  }
];

const BOARDS = [
  {
    slug: 'mubeen-masudi', name: 'Mubeen Masudi', initials: 'MM',
    role: 'Founder & CEO, The Coding Company', focus: 'Founder accountability',
    bio: [
      'Mubeen leads The Coding Company and the CERT+ programme. His focus is simple: make AI capability something a person can prove and an employer can check.',
      'He works across curriculum, assessment and partner delivery — and holds the final call on standards, claims and the public commitments CERT+ makes.'
    ],
    facts: [['Based in', 'Hyderabad, India'], ['Focus', 'Strategy, standards, partnerships'], ['At TCC', 'Founder & CEO']],
    links: [['About TCC CERT+', '/cert-plus/about-us/'], ['Our team', '/cert-plus/our-team/'], ['Contact', '/cert-plus/contact-us/']]
  },
  {
    slug: 'curriculum-council', name: 'Curriculum Council', initials: 'CC',
    role: 'Standards body · Role and curriculum design', focus: 'Role validity',
    bio: [
      'The Curriculum Council owns the map between real job roles and CERT+ tracks. It reviews role definitions, level placement and the outcomes every certification must evidence.',
      'Members include practitioners and learning designers who build the work, not just talk about it. Changes to a track are reviewed against the role it serves.'
    ],
    facts: [['Scope', 'Role maps, levels, outcomes'], ['Cadence', 'Quarterly review'], ['Reports to', 'CERT+ governance']],
    links: [['Role tracks', '/cert-plus/roles/'], ['Certification process', '/cert-plus/certification-process/'], ['Our team', '/cert-plus/our-team/']]
  },
  {
    slug: 'assessment-board', name: 'Assessment Board', initials: 'AB',
    role: 'Standards body · Assessment quality and integrity', focus: 'Assessment integrity',
    bio: [
      'The Assessment Board sets the standard for item quality, exam delivery, scoring and appeals. It reviews the blueprint for every track and signs off changes to pass standards.',
      'The board also owns incident review: any suspected breach, anomaly or disputed result is examined against a documented process.'
    ],
    facts: [['Scope', 'Items, scoring, security, appeals'], ['Cadence', 'Monthly + incident review'], ['Reports to', 'CERT+ governance']],
    links: [['Quality assurance', '/cert-plus/quality-assurance-certification/'], ['Certification process', '/cert-plus/certification-process/'], ['Recertification', '/cert-plus/recertification/']]
  },
  {
    slug: 'industry-advisory-council', name: 'Industry Advisory Council', initials: 'IA',
    role: 'Standards body · Employer and industry input', focus: 'Real-world relevance',
    bio: [
      'The Industry Advisory Council brings employer and practitioner perspective into the catalogue. It challenges whether a credential reflects the work teams actually need.',
      'Council input shapes new tracks, retirement of stale ones and the scenarios used in assessments.'
    ],
    facts: [['Scope', 'Demand signals, role relevance'], ['Cadence', 'Twice a year'], ['Reports to', 'CERT+ governance']],
    links: [['Business advisory board', '/cert-plus/business-advisory-board/'], ['Case studies', '/cert-plus/case-studies/'], ['For business', '/cert-plus/business-home/']]
  },
  {
    slug: 'partner-advisory-council', name: 'Partner Advisory Council', initials: 'PA',
    role: 'Standards body · Delivery partner input', focus: 'Delivery quality',
    bio: [
      'The Partner Advisory Council represents training, academic and association partners. It reviews delivery standards, learner support and the consistency of the CERT+ experience across markets.',
      'The council is a feedback channel, not a sales channel: its job is to surface delivery problems before learners do.'
    ],
    facts: [['Scope', 'Delivery, learner support, consistency'], ['Cadence', 'Quarterly'], ['Reports to', 'CERT+ governance']],
    links: [['Partner advisory board', '/cert-plus/partner-advisory-board/'], ['Authorized partners', '/cert-plus/authorized-partners/'], ['Become a partner', '/cert-plus/become-an-authorized-partner/']]
  },
  {
    slug: 'ethics-and-standards-council', name: 'Ethics & Standards Council', initials: 'ES',
    role: 'Standards body · Ethics, claims and public trust', focus: 'Responsible claims',
    bio: [
      'The Ethics & Standards Council reviews the claims CERT+ makes, the data it collects and the way credentials are described in public.',
      'It also reviews edge cases: disputed credentials, misuse of the CERT+ name and situations where a certification could create a safety risk.'
    ],
    facts: [['Scope', 'Claims, privacy, misuse, appeals'], ['Cadence', 'Quarterly + escalated cases'], ['Reports to', 'CERT+ governance']],
    links: [['Compliance & policies', '/cert-plus/compliance-and-polices/'], ['Data security', '/cert-plus/data-security-privacy/'], ['Terms', '/cert-plus/terms/']]
  }
];

const TAGS = [
  {
    slug: 'ai-certification', name: 'AI certification', desc: 'How role-based AI credentials are built, assessed and used by employers.',
    posts: [['Why role-based AI certifications matter', '/cert-plus/blogs/role-based-ai-certifications/'], ['How to choose the right AI certification', '/cert-plus/blogs/how-to-choose-ai-certification/']],
    certs: [['AI Foundation', 'Foundation', '/cert-plus/certifications/essentials/ai-foundation/'], ['AI for Everyone', 'Foundation', '/cert-plus/certifications/essentials/ai-everyone/']]
  },
  {
    slug: 'careers', name: 'Careers', desc: 'Role guides, proof-of-work and the path from foundation to executive.',
    posts: [['From Foundation to Executive: the CERT+ ladder', '/cert-plus/blogs/foundation-to-executive/'], ['Build a proof-of-work portfolio with AI', '/cert-plus/blogs/build-a-proof-of-work-portfolio/']],
    certs: [['AI Project Manager', 'Practitioner', '/cert-plus/certifications/business/ai-project-manager/'], ['AI Executive Fundamentals', 'Executive', '/cert-plus/certifications/essentials/ai-executive/']]
  },
  {
    slug: 'marketing', name: 'Marketing', desc: 'AI workflows for campaigns, content, research and brand-safe review.',
    posts: [['The AI skills every marketer needs now', '/cert-plus/blogs/ai-skills-for-marketers/']],
    certs: [['AI Marketing', 'Practitioner', '/cert-plus/certifications/business/ai-marketing/'], ['AI Creative Director', 'Strategist', '/cert-plus/certifications/design-creative/ai-creative-director/']]
  },
  {
    slug: 'finance', name: 'Finance', desc: 'Forecasting, analysis and controls for finance teams adopting AI.',
    posts: [['AI for finance teams: where to start', '/cert-plus/blogs/ai-skills-for-finance/']],
    certs: [['AI Finance', 'Practitioner', '/cert-plus/certifications/business/ai-finance/'], ['AI CFO', 'Executive', '/cert-plus/certifications/executive/ai-cfo/']]
  },
  {
    slug: 'healthcare', name: 'Healthcare', desc: 'Patient-safe AI for clinical, administrative and life-sciences work.',
    posts: [['CERT+ for teams launches', '/cert-plus/news/enterprise-rollout/']],
    certs: [['AI Healthcare Practitioner', 'Foundation', '/cert-plus/certifications/healthcare/ai-healthcare-practitioner/'], ['AI Doctor', 'Practitioner', '/cert-plus/certifications/healthcare/ai-doctor/'], ['AI Nurse', 'Practitioner', '/cert-plus/certifications/healthcare/ai-nurse/']]
  },
  {
    slug: 'leadership', name: 'Leadership', desc: 'Strategy, governance and investment decisions for AI-era leaders.',
    posts: [['From Foundation to Executive: the CERT+ ladder', '/cert-plus/blogs/foundation-to-executive/']],
    certs: [['AI Executive Fundamentals', 'Executive', '/cert-plus/certifications/essentials/ai-executive/'], ['AI CEO', 'Executive', '/cert-plus/certifications/executive/ai-ceo/'], ['AI Board Director', 'Executive', '/cert-plus/certifications/executive/ai-board-director/']]
  },
  {
    slug: 'trading', name: 'Trading & Web3', desc: 'Bitcoin, blockchain and the AI + Web3 overlap — without the hype.',
    posts: [['New AI tracks for security and data roles', '/cert-plus/news/new-tracks/']],
    certs: [['Bitcoin for Everyone', 'Foundation', '/cert-plus/certifications/blockchain-bitcoin/bitcoin-everyone/'], ['Crypto Analyst', 'Practitioner', '/cert-plus/certifications/blockchain-bitcoin/crypto-analyst/'], ['Bitcoin Security', 'Strategist', '/cert-plus/certifications/blockchain-bitcoin/bitcoin-security/']]
  }
];

const JOBS = [
  ['AI Curriculum Designer', '/cert-plus/careers/ai-curriculum-designer/', 'Hybrid · Hyderabad', 'Full-time', 'Design role-mapped curricula and assessment blueprints.'],
  ['Full Stack Engineer', '/cert-plus/careers/full-stack-engineer/', 'Hybrid · Hyderabad', 'Full-time', 'Build the CERT+ platform, verification and partner tooling.'],
  ['Growth Marketer', '/cert-plus/careers/growth-marketer/', 'Remote · India', 'Full-time', 'Own acquisition, activation and learner growth.'],
  ['Partnerships Lead', '/cert-plus/careers/partnerships-lead/', 'Hybrid · Hyderabad', 'Full-time', 'Build training, academic and association partnerships.'],
  ['Program Coordinator', '/cert-plus/careers/program-coordinator/', 'Hybrid · Hyderabad', 'Full-time', 'Run cohorts, schedules and learner support.'],
  ['Community Manager', '/cert-plus/careers/community-manager/', 'Remote · India', 'Full-time', 'Grow the builder community and learner network.']
];

const SCORE_QUESTIONS = [
  { dim: 'fluency', dimLabel: 'Fluency', q: 'Most people on my team can explain what a large language model is — and where it fails.' },
  { dim: 'fluency', dimLabel: 'Fluency', q: 'We have a shared standard for prompting and reviewing AI-assisted work.' },
  { dim: 'workflow', dimLabel: 'Workflow', q: 'AI is built into at least one recurring workflow, not just individual experiments.' },
  { dim: 'workflow', dimLabel: 'Workflow', q: 'Teams measure time saved or quality gained from AI.' },
  { dim: 'governance', dimLabel: 'Governance', q: 'We have clear rules for what data can and cannot go into AI tools.' },
  { dim: 'governance', dimLabel: 'Governance', q: 'AI outputs are reviewed before they reach customers or decisions.' },
  { dim: 'data', dimLabel: 'Data & tools', q: 'Our data is accessible and clean enough for the AI use cases we want.' },
  { dim: 'data', dimLabel: 'Data & tools', q: 'We have approved tools and a way to evaluate new ones.' },
  { dim: 'leadership', dimLabel: 'Leadership', q: 'Leaders can name the top three AI priorities and who owns them.' },
  { dim: 'leadership', dimLabel: 'Leadership', q: 'There is budget and protected time for AI capability building.' }
];

const DOMAIN_OPTIONS = [
  ['', 'Not sure yet'],
  ['essentials', 'AI Essentials / cross-functional'],
  ['business', 'Business / marketing / finance / HR'],
  ['executive', 'Executive / board'],
  ['security', 'Security'],
  ['cloud', 'Cloud / platform'],
  ['development', 'Development / engineering'],
  ['data-robotics', 'Data / robotics'],
  ['learning-education', 'Learning & education'],
  ['design-creative', 'Design & creative'],
  ['healthcare', 'Healthcare'],
  ['specialization', 'Government / manufacturing / telecom / mining'],
  ['blockchain-bitcoin', 'Blockchain & Bitcoin']
];

module.exports = { EMAIL, COURSES, COURSE_MODULES, ROLES, BOARDS, TAGS, JOBS, SCORE_QUESTIONS, DOMAIN_OPTIONS };
