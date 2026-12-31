#!/usr/bin/env node
/**
 * Builds the TCC CERT+ certification section:
 *   /cert-plus/certifications/                     — directory
 *   /cert-plus/certifications/<domain>/            — category template
 *   /cert-plus/certifications/<domain>/<role>/     — certification template
 *
 * Content is derived from public/certs-data.js so every page stays consistent.
 * Re-run: node scripts/build-cert-plus-pages.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const C = require('./cert-plus-extras-components');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const OUT = path.join(PUBLIC, 'cert-plus/certifications');
const COVER_DIR = path.join(PUBLIC, 'assets/gold/courses');
const DATA = fs.readFileSync(path.join(PUBLIC, 'certs-data.js'), 'utf8');

const ctx = { console };
vm.createContext(ctx);
vm.runInContext(DATA, ctx, { filename: 'certs-data.js' });
const CERT = ctx.CERT;

/* ------------------------------------------------------------------ config */

const DOMAINS = [
  {
    slug: 'essentials', name: 'AI Essentials', short: 'Essentials', initials: 'AE',
    lede: 'The shared language of AI at work — concepts, safe use, prompting and the everyday workflows every professional now needs.',
    tone: ['#E8EDFF', '#C7D6FF'],
    cards: ['ai-foundation', 'ai-everyone', 'ai-executive', 'ai-prompt-engineer'],
    benefits: [
      ['Shared vocabulary', 'Give every team the same working definition of AI, agents and automation.'],
      ['Confident prompting', 'Move from one-off experiments to prompts that produce review-ready work.'],
      ['Everyday productivity', 'Apply AI to email, research, planning, meetings and analysis immediately.'],
      ['Better judgement', 'Know what AI can and cannot be trusted to do — and when to escalate.'],
      ['A foundation for every track', 'Start here, then specialise in the domain that matches your role.'],
      ['A verifiable baseline', 'Show employers you meet a consistent, assessed standard.']
    ],
    related: ['business', 'executive', 'development']
  },
  {
    slug: 'business', name: 'AI Business', short: 'Business', initials: 'AB',
    lede: 'AI for the functions that run the business: marketing, sales, finance, people, legal, customer experience and delivery.',
    tone: ['#F5EBDD', '#DCE5FF'],
    cards: ['ai-marketing', 'ai-sales', 'ai-finance', 'ai-human-resources', 'ai-legal', 'ai-customer-service', 'ai-product-manager', 'ai-project-manager'],
    benefits: [
      ['Faster proposals and campaigns', 'Go from brief to first draft in hours, with a human review loop that protects quality.'],
      ['Sharper forecasting', 'Use AI to challenge assumptions, surface scenarios and explain variance.'],
      ['Customer experience at scale', 'Support teams with grounded answers, faster resolution and better handoffs.'],
      ['Risk-aware adoption', 'Keep legal, privacy and brand guardrails in place while teams experiment.'],
      ['Cross-functional alignment', 'Give every function a common language for AI requests, reviews and metrics.'],
      ['Measurable ROI', 'Baseline the work, measure the change and report the value in business terms.']
    ],
    related: ['executive', 'data-robotics', 'healthcare']
  },
  {
    slug: 'executive', name: 'AI Executive', short: 'Executive', initials: 'EX',
    lede: 'Strategy, governance and investment decisions for the leaders who set AI direction and own the outcome.',
    tone: ['#F1E6CD', '#8AA4FF'],
    cards: ['ai-executive', 'chief-ai-officer', 'ai-ceo', 'ai-cfo', 'ai-cto', 'ai-board-director'],
    benefits: [
      ['Board-ready AI strategy', 'Turn AI ambition into a funded, sequenced agenda with clear owners.'],
      ['Investment discipline', 'Separate durable value from pilots that never leave the lab.'],
      ['Governance by design', 'Put decision rights, risk appetite and assurance in place before scale.'],
      ['Operating model redesign', 'Reshape teams, data and platforms around AI-enabled work.'],
      ['Talent and culture', 'Build the capability and confidence needed for adoption to stick.'],
      ['Competitive repositioning', 'Understand how AI changes your cost base, offer and moat.']
    ],
    related: ['business', 'security', 'cloud']
  },
  {
    slug: 'security', name: 'AI Security', short: 'Security', initials: 'AS',
    lede: 'Defend, audit and govern AI systems — and use AI to strengthen security operations without adding new blind spots.',
    tone: ['#EFEDE4', '#CBC4AE'],
    cards: ['ai-security-level-1', 'ai-security-level-2', 'ai-ethical-hacker'],
    benefits: [
      ['AI-era threat detection', 'Spot model abuse, prompt injection and automated attacks earlier.'],
      ['Faster response', 'Use AI to triage alerts while keeping analysts in control of decisions.'],
      ['Model and data protection', 'Reduce leakage, poisoning and unsafe tool access across AI workflows.'],
      ['Compliance evidence', 'Map AI controls to the policies, frameworks and audits you already run.'],
      ['Deepfake readiness', 'Recognise synthetic media and social-engineering patterns.'],
      ['Security team enablement', 'Give analysts practical AI skills without lowering the bar.']
    ],
    related: ['cloud', 'development', 'executive']
  },
  {
    slug: 'cloud', name: 'AI Cloud', short: 'Cloud', initials: 'AC',
    lede: 'Secure, cost-aware cloud foundations for AI workloads — from the first model endpoint to enterprise scale.',
    tone: ['#EBEFF4', '#C6CFDB'],
    cards: ['ai-cloud', 'ai-architect'],
    benefits: [
      ['AI-ready infrastructure', 'Design landing zones, identity and networking for model workloads.'],
      ['Cost and performance control', 'Right-size compute, control spend and measure unit economics.'],
      ['Secure model deployment', 'Protect endpoints, data and secrets across the AI stack.'],
      ['Scalable data pipelines', 'Move from notebooks to reliable, governed production data flows.'],
      ['Platform governance', 'Set standards for teams building on shared AI services.'],
      ['Cloud-native AI delivery', 'Ship with the automation and observability cloud teams expect.']
    ],
    related: ['development', 'data-robotics', 'security']
  },
  {
    slug: 'development', name: 'AI Development', short: 'Development', initials: 'AD',
    lede: 'Build, ship and maintain AI products — from AI-assisted coding to agents, retrieval and evaluation in production.',
    tone: ['#F3ECDD', '#8AA4FF'],
    cards: ['ai-developer', 'ai-engineer', 'ai-prompt-engineer-2'],
    benefits: [
      ['Agentic product delivery', 'Design agents that can act safely inside real product boundaries.'],
      ['Faster shipping', 'Use AI across design, coding, testing and documentation without losing rigour.'],
      ['Evaluation-driven engineering', 'Measure quality, cost and failure modes before and after release.'],
      ['Secure-by-default AI', 'Treat prompts, tools and retrieved data as part of the attack surface.'],
      ['Context and retrieval craft', 'Give models the right context instead of hoping a bigger prompt fixes it.'],
      ['Production reliability', 'Add observability, fallbacks and guardrails to AI features.']
    ],
    related: ['data-robotics', 'cloud', 'security']
  },
  {
    slug: 'specialization', name: 'AI Specialization', short: 'Specialization', initials: 'SP',
    lede: 'Sector-specific AI practice for regulated, physical and public-sector work where generic playbooks are not enough.',
    tone: ['#E8EDFF', '#2A3142'],
    cards: ['ai-government', 'ai-healthcare', 'ai-manufacturing', 'ai-telecom', 'ai-mining', 'ai-construction'],
    benefits: [
      ['Sector-specific workflows', 'Start from the processes, constraints and vocabulary of your industry.'],
      ['Regulated adoption', 'Build AI that survives audit, public scrutiny and safety review.'],
      ['Public accountability', 'Keep decisions explainable, documented and open to challenge.'],
      ['Field-ready automation', 'Connect AI to physical operations, maintenance and service delivery.'],
      ['Risk and safety controls', 'Design for failure modes that matter in your environment.'],
      ['Measurable service outcomes', 'Show impact in the measures your sector already reports.']
    ],
    related: ['healthcare', 'data-robotics', 'business']
  },
  {
    slug: 'healthcare', name: 'AI Healthcare', short: 'Healthcare', initials: 'HC',
    lede: 'Clinical, administrative and life-sciences AI with patient safety, privacy and professional judgement at the centre.',
    tone: ['#F3EDE5', '#2A3142'],
    cards: ['ai-healthcare-practitioner', 'ai-doctor', 'ai-nurse', 'ai-pharma', 'ai-medical-assistant', 'ai-healthcare-administrator'],
    benefits: [
      ['Patient-safe AI use', 'Keep clinical judgement and escalation paths intact.'],
      ['Documentation relief', 'Reduce administrative load without compromising the record.'],
      ['Diagnostic support literacy', 'Read, question and validate AI-assisted findings.'],
      ['Administrative efficiency', 'Improve scheduling, billing, capacity and patient communication.'],
      ['Privacy and consent', 'Handle sensitive data with the controls healthcare requires.'],
      ['Care-team confidence', 'Give clinicians and administrators a shared, practical standard.']
    ],
    related: ['specialization', 'data-robotics', 'executive']
  },
  {
    slug: 'data-robotics', name: 'AI Data & Robotics', short: 'Data & Robotics', initials: 'DR',
    lede: 'Data, models, automation and intelligent systems that turn AI ambition into something measurable and repeatable.',
    tone: ['#F0EBDE', '#2A3142'],
    cards: ['ai-data', 'ai-business-intelligence', 'ai-robotics', 'ai-data-agent', 'ai-quantum', 'ai-quality-assurance'],
    benefits: [
      ['Data quality at source', 'Fix the inputs before they become model failures.'],
      ['Model evaluation', 'Choose metrics that reflect the decisions the model supports.'],
      ['BI storytelling', 'Turn analysis into a narrative leaders can act on.'],
      ['Automation and robotics', 'Connect perception, control and business systems safely.'],
      ['MLOps discipline', 'Version, monitor and roll back models like production software.'],
      ['Decision-ready insight', 'Shorten the distance between raw data and a confident decision.']
    ],
    related: ['development', 'cloud', 'specialization']
  },
  {
    slug: 'learning-education', name: 'AI Learning & Education', short: 'Learning & Education', initials: 'LE',
    lede: 'Teaching, learning design and institutional AI readiness — with academic integrity and learner outcomes protected.',
    tone: ['#F5EFE0', '#8AA4FF'],
    cards: ['ai-educator', 'ai-learning-development'],
    benefits: [
      ['AI-ready teaching', 'Use AI to plan, differentiate and give better feedback.'],
      ['Learning design at speed', 'Build curricula, activities and assessments with a governed AI workflow.'],
      ['Assessment integrity', 'Redesign assessment so AI use is visible, fair and purposeful.'],
      ['Student support', 'Extend coaching and feedback without removing the human relationship.'],
      ['Institutional governance', 'Set clear rules for staff, students and data.'],
      ['Educator confidence', 'Give teachers practical skills and a defensible standard.']
    ],
    related: ['essentials', 'design-creative', 'business']
  },
  {
    slug: 'design-creative', name: 'AI Design & Creative', short: 'Design & Creative', initials: 'DC',
    lede: 'Creative direction, media production and game craft in an AI-first studio — without losing taste, authorship or brand control.',
    tone: ['#F5E9E1', '#2A3142'],
    cards: ['ai-design', 'ai-ux-designer', 'ai-video', 'ai-audio', 'ai-gaming', 'ai-creative-director'],
    benefits: [
      ['Concept exploration', 'Explore more directions before committing to one.'],
      ['Production speed', 'Move through repetitive production work with a clear review loop.'],
      ['Brand-safe outputs', 'Set visual and verbal guardrails that AI tools respect.'],
      ['New creative workflows', 'Blend generation, editing and craft into a repeatable studio process.'],
      ['Client-ready deliverables', 'Keep files, rights and handoffs professional.'],
      ['Ethical media use', 'Be explicit about consent, likeness and disclosure.']
    ],
    related: ['learning-education', 'business', 'development']
  },
  {
    slug: 'blockchain-bitcoin', name: 'Blockchain & Bitcoin', short: 'Blockchain', initials: 'BB',
    lede: 'Decentralised systems, smart contracts and the AI + Web3 overlap — for builders, analysts and leaders who need real fluency.',
    tone: ['#F0ECE2', '#2A3142'],
    cards: ['bitcoin-everyone', 'blockchain-developer', 'bitcoin-developer', 'blockchain-executive', 'bitcoin-security', 'crypto-analyst'],
    benefits: [
      ['On-chain analysis', 'Read network activity and protocol data with AI assistance.'],
      ['Smart contract assurance', 'Review contracts for logic, access and economic risk.'],
      ['AI + Web3 fluency', 'Understand where the two stacks genuinely reinforce each other.'],
      ['Fraud and risk signals', 'Spot patterns that precede loss, exploits or market stress.'],
      ['Protocol operations', 'Support governance, upgrades and incident response.'],
      ['Executive clarity', 'Evaluate Web3 strategy without outsourcing judgement to hype.']
    ],
    related: ['development', 'security', 'data-robotics']
  }
];

const CATEGORY = new Map(DOMAINS.map(d => [d.slug, d]));

const CERT_DEFS = [
  // essentials
  { cat: 'essentials', slug: 'ai-foundation', title: 'AI Foundation', industry: 'foundation', role: 'Any Professional', level: 'Foundation', code: 'AF-101', tagline: 'The shared language of AI at work — concepts, prompting, safety and everyday use.' },
  { cat: 'essentials', slug: 'ai-everyone', title: 'AI for Everyone', industry: 'foundation', role: 'Everyone', level: 'Foundation', code: 'AE-101', tagline: 'A friendly, practical start for anyone who needs to use AI confidently.' },
  { cat: 'essentials', slug: 'ai-executive', title: 'AI Executive Fundamentals', industry: 'executive', role: 'CEO', level: 'Executive', code: 'EX-101', tagline: 'Strategy, governance and investment decisions for leaders setting AI direction.' },
  { cat: 'essentials', slug: 'ai-prompt-engineer', title: 'Prompt Engineering', industry: 'software', role: 'Prompt Engineer', level: 'Practitioner', code: 'PE-101', tagline: 'Write prompts that produce reliable, review-ready work every time.' },
  // business
  { cat: 'business', slug: 'ai-marketing', title: 'AI Marketing', industry: 'marketing', role: 'Marketing Manager', level: 'Practitioner', code: 'MK-101', tagline: 'Campaigns, content and growth systems powered by AI.' },
  { cat: 'business', slug: 'ai-sales', title: 'AI Sales', industry: 'sales', role: 'Sales Manager', level: 'Practitioner', code: 'SL-101', tagline: 'Prospecting, outreach and pipeline workflows with AI.' },
  { cat: 'business', slug: 'ai-finance', title: 'AI Finance', industry: 'finance', role: 'Financial Analyst', level: 'Practitioner', code: 'FN-101', tagline: 'Forecasting, analysis and finance operations with AI.' },
  { cat: 'business', slug: 'ai-human-resources', title: 'AI Human Resources', industry: 'hr', role: 'HR Generalist', level: 'Practitioner', code: 'HR-101', tagline: 'Hiring, people operations and employee experience with AI.' },
  { cat: 'business', slug: 'ai-legal', title: 'AI Legal', industry: 'legal', role: 'Lawyer', level: 'Practitioner', code: 'LG-101', tagline: 'Legal research, drafting and review with responsible AI.' },
  { cat: 'business', slug: 'ai-customer-service', title: 'AI Customer Service', industry: 'sales', role: 'Customer Support', level: 'Practitioner', code: 'CS-101', tagline: 'Support operations and customer experience systems with AI.' },
  { cat: 'business', slug: 'ai-product-manager', title: 'AI Product Manager', industry: 'software', role: 'Product Manager', level: 'Practitioner', code: 'PM-101', tagline: 'Discovery, roadmaps and delivery for AI-powered products.' },
  { cat: 'business', slug: 'ai-project-manager', title: 'AI Project Manager', industry: 'consulting', role: 'Transformation Lead', level: 'Practitioner', code: 'PJ-101', tagline: 'Plan, run and report projects with AI-assisted delivery.' },
  { cat: 'executive', slug: 'chief-ai-officer', title: 'Chief AI Officer', industry: 'executive', role: 'Chief AI Officer', level: 'Executive', code: 'CA-101', tagline: 'Own the enterprise AI agenda from strategy to measurable adoption.' },
  // executive
  { cat: 'executive', slug: 'ai-ceo', title: 'AI CEO', industry: 'executive', role: 'CEO', level: 'Executive', code: 'CE-101', tagline: 'Set AI direction, allocate capital and lead transformation from the top.' },
  { cat: 'executive', slug: 'ai-cfo', title: 'AI CFO', industry: 'executive', role: 'CFO', level: 'Executive', code: 'CF-101', tagline: 'Value AI investments, control cost and report risk with confidence.' },
  { cat: 'executive', slug: 'ai-cto', title: 'AI CTO', industry: 'executive', role: 'CTO', level: 'Executive', code: 'CT-101', tagline: 'Build the technology, data and platform foundations for AI at scale.' },
  { cat: 'executive', slug: 'ai-board-director', title: 'AI Board Director', industry: 'executive', role: 'Board Director', level: 'Executive', code: 'BD-101', tagline: 'Ask the right AI questions and govern risk at board level.' },
  // security
  { cat: 'security', slug: 'ai-security-level-1', title: 'AI Security Practitioner', industry: 'security', role: 'Security Analyst', level: 'Practitioner', code: 'SP-101', tagline: 'Defend AI systems and use AI safely in security operations.' },
  { cat: 'security', slug: 'ai-security-level-2', title: 'AI Security Expert', industry: 'security', role: 'Security Architect', level: 'Strategist', code: 'SE-101', tagline: 'Lead AI threat detection, response and security architecture.' },
  { cat: 'security', slug: 'ai-ethical-hacker', title: 'AI Ethical Hacker', industry: 'security', role: 'Ethical Hacker', level: 'Strategist', code: 'EH-101', tagline: 'Test AI systems for prompt injection, leakage and model abuse.' },
  // cloud
  { cat: 'cloud', slug: 'ai-cloud', title: 'AI Cloud', industry: 'software', role: 'Cloud Architect', level: 'Practitioner', code: 'CL-101', tagline: 'Run AI workloads on secure, cost-aware cloud foundations.' },
  { cat: 'cloud', slug: 'ai-architect', title: 'AI Architect', industry: 'software', role: 'Solutions Architect', level: 'Strategist', code: 'AR-101', tagline: 'Design AI-native architectures that scale beyond the pilot.' },
  // development
  { cat: 'development', slug: 'ai-developer', title: 'AI Developer', industry: 'software', role: 'Software Engineer', level: 'Practitioner', code: 'DV-101', tagline: 'Ship AI-assisted software without sacrificing quality or security.' },
  { cat: 'development', slug: 'ai-engineer', title: 'AI Engineer', industry: 'software', role: 'AI Engineer', level: 'Strategist', code: 'EN-101', tagline: 'Engineer agents, retrieval and evaluation into production systems.' },
  { cat: 'development', slug: 'ai-prompt-engineer-2', title: 'Advanced Prompt Engineering', industry: 'software', role: 'Prompt Engineer', level: 'Strategist', code: 'PX-101', tagline: 'Design context, tools and prompt systems for complex products.' },
  // specialization
  { cat: 'specialization', slug: 'ai-government', title: 'AI Government', industry: 'government', role: 'Public Administrator', level: 'Practitioner', code: 'GV-101', tagline: 'Deliver public services with AI that is accountable and auditable.' },
  { cat: 'specialization', slug: 'ai-healthcare', title: 'AI Healthcare', industry: 'healthcare', role: 'Healthcare Administrator', level: 'Foundation', code: 'HC-101', tagline: 'Apply AI safely across clinical, operational and patient workflows.' },
  { cat: 'specialization', slug: 'ai-manufacturing', title: 'AI Manufacturing', industry: 'manufacturing', role: 'Manufacturing Engineer', level: 'Practitioner', code: 'MF-101', tagline: 'Connect AI to production, quality and maintenance on the floor.' },
  { cat: 'specialization', slug: 'ai-telecom', title: 'AI Telecom', industry: 'telecom', role: 'Telecom Engineer', level: 'Practitioner', code: 'TC-101', tagline: 'Optimise networks, service and field operations with AI.' },
  { cat: 'specialization', slug: 'ai-mining', title: 'AI Mining', industry: 'mining', role: 'Mining Engineer', level: 'Practitioner', code: 'MN-101', tagline: 'Use AI for exploration, safety and resource productivity.' },
  { cat: 'specialization', slug: 'ai-construction', title: 'AI Construction', industry: 'construction', role: 'Construction PM', level: 'Practitioner', code: 'CN-101', tagline: 'Plan, build and operate projects with AI-assisted delivery.' },
  // healthcare
  { cat: 'healthcare', slug: 'ai-healthcare-practitioner', title: 'AI Healthcare Practitioner', industry: 'healthcare', role: 'Healthcare Professional', level: 'Foundation', code: 'HP-101', tagline: 'A patient-safe starting point for clinical and administrative healthcare staff.' },
  { cat: 'healthcare', slug: 'ai-doctor', title: 'AI Doctor', industry: 'healthcare', role: 'Doctor', level: 'Practitioner', code: 'HD-101', tagline: 'Bring AI into diagnosis, documentation and clinical decisions safely.' },
  { cat: 'healthcare', slug: 'ai-nurse', title: 'AI Nurse', industry: 'healthcare', role: 'Nurse', level: 'Practitioner', code: 'HN-101', tagline: 'Reduce documentation load and support patient care with AI.' },
  { cat: 'healthcare', slug: 'ai-pharma', title: 'AI Pharma', industry: 'pharma', role: 'Pharma Researcher', level: 'Practitioner', code: 'PH-101', tagline: 'Accelerate discovery, trials and regulatory work with AI.' },
  { cat: 'healthcare', slug: 'ai-medical-assistant', title: 'AI Medical Assistant', industry: 'healthcare', role: 'Medical Assistant', level: 'Practitioner', code: 'MA-101', tagline: 'Handle admin, intake and follow-up with AI confidence.' },
  { cat: 'healthcare', slug: 'ai-healthcare-administrator', title: 'AI Healthcare Administrator', industry: 'healthcare', role: 'Healthcare Administrator', level: 'Practitioner', code: 'HA-101', tagline: 'Run hospital operations, billing and capacity with AI.' },
  // data-robotics
  { cat: 'data-robotics', slug: 'ai-data', title: 'AI Data', industry: 'data', role: 'Data Analyst', level: 'Practitioner', code: 'DA-101', tagline: 'Turn data into decisions with AI-assisted analysis and modelling.' },
  { cat: 'data-robotics', slug: 'ai-business-intelligence', title: 'AI Business Intelligence', industry: 'data', role: 'BI Analyst', level: 'Practitioner', code: 'BI-101', tagline: 'Build BI narratives and dashboards that answer the next question.' },
  { cat: 'data-robotics', slug: 'ai-robotics', title: 'AI Robotics', industry: 'data', role: 'Robotics Engineer', level: 'Strategist', code: 'RB-101', tagline: 'Apply AI to perception, control and autonomous systems.' },
  { cat: 'data-robotics', slug: 'ai-data-agent', title: 'AI Data Agent', industry: 'data', role: 'AI Agent Developer', level: 'Strategist', code: 'AG-101', tagline: 'Design data agents that retrieve, reason and act reliably.' },
  { cat: 'data-robotics', slug: 'ai-quantum', title: 'AI Quantum', industry: 'data', role: 'Quantum Computing Specialist', level: 'Strategist', code: 'QT-101', tagline: 'Understand where quantum and AI meet — and where they do not.' },
  { cat: 'data-robotics', slug: 'ai-quality-assurance', title: 'AI Quality Assurance', industry: 'software', role: 'QA / Test Engineer', level: 'Practitioner', code: 'QA-101', tagline: 'Automate testing and quality signals without losing rigour.' },
  // learning
  { cat: 'learning-education', slug: 'ai-educator', title: 'AI Educator', industry: 'education', role: 'Teacher', level: 'Practitioner', code: 'ED-101', tagline: 'Teach with AI while protecting academic integrity.' },
  { cat: 'learning-education', slug: 'ai-learning-development', title: 'AI Learning & Development', industry: 'education', role: 'L&D Specialist', level: 'Practitioner', code: 'LD-101', tagline: 'Design learning journeys and capability programmes with AI.' },
  // design
  { cat: 'design-creative', slug: 'ai-design', title: 'AI Design', industry: 'design', role: 'Graphic Designer', level: 'Practitioner', code: 'DS-101', tagline: 'Move from brief to concept with AI-assisted design craft.' },
  { cat: 'design-creative', slug: 'ai-ux-designer', title: 'AI UX Designer', industry: 'design', role: 'UX / UI Designer', level: 'Practitioner', code: 'UX-101', tagline: 'Research, prototype and test experiences with AI.' },
  { cat: 'design-creative', slug: 'ai-video', title: 'AI Video', industry: 'media', role: 'Video Editor', level: 'Practitioner', code: 'VD-101', tagline: 'Edit, generate and finish video with an AI-first workflow.' },
  { cat: 'design-creative', slug: 'ai-audio', title: 'AI Audio', industry: 'media', role: 'Audio Engineer', level: 'Practitioner', code: 'AU-101', tagline: 'Produce sound, voice and music with AI tools.' },
  { cat: 'design-creative', slug: 'ai-gaming', title: 'AI Game Design', industry: 'gaming', role: 'Game Designer', level: 'Practitioner', code: 'GM-101', tagline: 'Design and build games with AI in the production loop.' },
  { cat: 'design-creative', slug: 'ai-creative-director', title: 'AI Creative Director', industry: 'design', role: 'Creative Director', level: 'Strategist', code: 'CD-101', tagline: 'Direct AI-assisted creative teams without losing the idea.' },
  // blockchain
  { cat: 'blockchain-bitcoin', slug: 'bitcoin-everyone', title: 'Bitcoin for Everyone', industry: 'blockchain', role: 'Crypto Analyst', level: 'Foundation', code: 'BT-101', tagline: 'A plain-language start to Bitcoin, blockchain and AI.' },
  { cat: 'blockchain-bitcoin', slug: 'blockchain-developer', title: 'Blockchain Developer', industry: 'blockchain', role: 'Blockchain Developer', level: 'Practitioner', code: 'BC-101', tagline: 'Build and audit smart contracts with AI assistance.' },
  { cat: 'blockchain-bitcoin', slug: 'bitcoin-developer', title: 'Bitcoin Developer', industry: 'blockchain', role: 'Blockchain Developer', level: 'Strategist', code: 'BD-201', tagline: 'Engineer Bitcoin applications with AI-augmented tooling.' },
  { cat: 'blockchain-bitcoin', slug: 'blockchain-executive', title: 'Blockchain Executive', industry: 'blockchain', role: 'Web3 Product Manager', level: 'Executive', code: 'BE-101', tagline: 'Evaluate Web3 strategy, risk and investment with clarity.' },
  { cat: 'blockchain-bitcoin', slug: 'bitcoin-security', title: 'Bitcoin Security', industry: 'blockchain', role: 'Smart Contract Auditor', level: 'Strategist', code: 'BS-101', tagline: 'Secure wallets, contracts and on-chain operations.' },
  { cat: 'blockchain-bitcoin', slug: 'crypto-analyst', title: 'Crypto Analyst', industry: 'blockchain', role: 'Crypto Analyst', level: 'Practitioner', code: 'CY-101', tagline: 'Research tokens, protocols and on-chain risk with AI.' }
];

const BY_SLUG = new Map(CERT_DEFS.map(c => [c.slug, c]));

/* ------------------------------------------------------------------ helpers */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function initials(name) {
  const parts = String(name || '').replace(/CERT\+/g, '').replace(/[^A-Za-z ]/g, '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'CP';
  const skip = new Set(['AI', 'AND', 'OF', 'THE', 'FOR', 'A', 'AN']);
  const useful = parts.filter(p => !skip.has(p.toUpperCase()));
  const list = useful.length ? useful : parts;
  return (list[0][0] + (list[1] ? list[1][0] : list[0][1] || '')).toUpperCase();
}

function seal(initialsText, level, sizeClass = '', label = 'CERT+') {
  return `<span class="cp-seal ${sizeClass}" data-level="${esc(level)}" aria-hidden="true"><span class="cp-seal-initials">${esc(initialsText)}</span><span class="cp-seal-label">${esc(label)}</span></span>`;
}

const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg>';

function domainOf(slug) {
  return CATEGORY.get(slug);
}

function detailRef(def) {
  let entry = CERT.roster.find(c => c.industryId === def.industry && c.role === def.role && c.level === def.level);
  if (!entry) entry = CERT.roster.find(c => c.industryId === def.industry && c.role === def.role);
  if (!entry) entry = CERT.roster.find(c => c.industryId === def.industry);
  if (!entry) throw new Error('No catalog entry for ' + def.slug + ' (' + def.industry + '/' + def.role + ')');
  const detail = CERT.detail(entry);
  return { entry, detail };
}


/* ------------------------------------------------------------------ editorial covers
 * Every published credential gets its own typographic cover plate in a shared
 * Swiss-editorial grid. The left column carries the credential's own title,
 * role and description; the right column is an industry-specific composition
 * built from real curriculum data (module sequence, study hours, published
 * assessment weights and level). One restrained accent per domain provides
 * subtle differentiation; no decorative gradients, glows or abstract art.
 * ------------------------------------------------------------------------ */

const COVER_FONT = {
  regular: fs.readFileSync(path.join(PUBLIC, 'assets/fonts/instrument-serif/InstrumentSerif-Regular.woff2')).toString('base64'),
  italic: fs.readFileSync(path.join(PUBLIC, 'assets/fonts/instrument-serif/InstrumentSerif-Italic.woff2')).toString('base64')
};

const DOMAIN_ACCENT = {
  essentials: '#7C96FF',
  business: '#7C96FF',
  executive: '#5B7CFA',
  security: '#8AA4FF',
  cloud: '#A9B9C3',
  development: '#A3B49B',
  specialization: '#8AA4FF',
  healthcare: '#ACB99E',
  'data-robotics': '#8AA4FF',
  'learning-education': '#8AA4FF',
  'design-creative': '#9BA8C4',
  'blockchain-bitcoin': '#7C96FF'
};

const LEVEL_INDEX = { Foundation: 1, Practitioner: 2, Strategist: 3, Executive: 4 };

const COVER_ARCHETYPES = {
  'ai-foundation': 'primer', 'ai-everyone': 'primer', 'ai-executive': 'memo', 'ai-prompt-engineer': 'editor',
  'ai-marketing': 'campaign', 'ai-sales': 'campaign', 'ai-finance': 'statement', 'ai-human-resources': 'roadmap',
  'ai-legal': 'statement', 'ai-customer-service': 'campaign', 'ai-product-manager': 'roadmap', 'ai-project-manager': 'roadmap',
  'chief-ai-officer': 'memo', 'ai-ceo': 'memo', 'ai-cfo': 'statement', 'ai-cto': 'architecture', 'ai-board-director': 'memo',
  'ai-security-level-1': 'audit', 'ai-security-level-2': 'audit', 'ai-ethical-hacker': 'audit',
  'ai-cloud': 'architecture', 'ai-architect': 'architecture',
  'ai-developer': 'editor', 'ai-engineer': 'editor', 'ai-prompt-engineer-2': 'editor',
  'ai-government': 'protocol', 'ai-healthcare': 'protocol', 'ai-manufacturing': 'architecture', 'ai-telecom': 'architecture',
  'ai-mining': 'architecture', 'ai-construction': 'architecture',
  'ai-healthcare-practitioner': 'protocol', 'ai-doctor': 'protocol', 'ai-nurse': 'protocol', 'ai-pharma': 'protocol',
  'ai-medical-assistant': 'protocol', 'ai-healthcare-administrator': 'protocol',
  'ai-data': 'chart', 'ai-business-intelligence': 'chart', 'ai-robotics': 'architecture', 'ai-data-agent': 'architecture',
  'ai-quantum': 'chart', 'ai-quality-assurance': 'audit',
  'ai-educator': 'syllabus', 'ai-learning-development': 'syllabus',
  'ai-design': 'poster', 'ai-ux-designer': 'poster', 'ai-video': 'poster', 'ai-audio': 'poster', 'ai-gaming': 'poster',
  'ai-creative-director': 'poster',
  'bitcoin-everyone': 'primer', 'blockchain-developer': 'ledger', 'bitcoin-developer': 'ledger',
  'blockchain-executive': 'memo', 'bitcoin-security': 'audit', 'crypto-analyst': 'chart'
};

const COVER_GRID = {
  W: 1200, H: 675, M: 56, R: 1144,
  LEFT_W: 486,
  PANEL_X: 590, PANEL_Y: 100, PANEL_W: 554, PANEL_H: 492,
  IN_X: 616, IN_W: 502, IN_R: 1118,
  CONTENT_TOP: 182, CONTENT_BOTTOM: 574, FOOTER_Y: 582,
  PANEL_FOOT_RULE: 560
};

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16));
}

function mixHex(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

function glyphWidth(ch, mode) {
  if (ch === ' ') return mode === 'serif' ? 0.24 : 0.28;
  if (ch === '·' || ch === '—') return 0.7;
  if (ch === '&') return 0.72;
  if (/[ilI.,:;'!|]/.test(ch)) return 0.28;
  if (/[mwMW]/.test(ch)) return mode === 'mono' ? 0.6 : mode === 'serif' ? 0.78 : 0.84;
  if (/[A-Z]/.test(ch)) return mode === 'mono' ? 0.62 : mode === 'serif' ? 0.58 : 0.68;
  if (/[0-9]/.test(ch)) return mode === 'mono' ? 0.6 : 0.58;
  if (/[a-z]/.test(ch)) return mode === 'mono' ? 0.6 : mode === 'serif' ? 0.42 : 0.53;
  return 0.5;
}

function textWidth(str, size, mode = 'sans', ls = 0) {
  const s = String(str || '');
  let units = 0;
  for (const ch of s) units += glyphWidth(ch, mode);
  return units * size + Math.max(0, s.length - 1) * ls;
}

function wrap(str, maxWidth, size, mode = 'sans', ls = 0) {
  const words = String(str || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const word of words) {
    const next = cur ? cur + ' ' + word : word;
    if (cur && textWidth(next, size, mode, ls) > maxWidth) {
      lines.push(cur);
      cur = word;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

function fitDisplayTitle(title, maxWidth, start = 104, min = 62, maxLines = 2) {
  for (let size = start; size >= min; size -= 2) {
    const lines = wrap(title, maxWidth, size, 'serif');
    if (lines.length <= maxLines) return { size, lines };
  }
  return { size: min, lines: wrap(title, maxWidth, min, 'serif') };
}

function coverColors(page) {
  const accent = DOMAIN_ACCENT[page.cat] || '#7C96FF';
  const bg = mixHex('#0d0b08', accent, 0.04);
  const panel = mixHex('#12100c', accent, 0.075);
  return {
    accent,
    bg,
    panel,
    node: mixHex(panel, '#E8EDFF', 0.035),
    ink: '#E8EDFF',
    soft: 'rgba(220, 229, 255, 0.7)',
    faint: 'rgba(220, 229, 255, 0.47)',
    rule: 'rgba(220, 229, 255, 0.14)',
    ruleStrong: 'rgba(220, 229, 255, 0.3)'
  };
}

/* ---------- industry-specific curriculum panels ---------- */

function panelEditor(page, d, C, accent) {
  const x = COVER_GRID.IN_X, w = COVER_GRID.IN_W;
  let out = '';
  out += `<line x1="${x + 24}" y1="204" x2="${x + 24}" y2="540" stroke="${C.rule}" stroke-width="1"/>`;
  let cur = 218;
  d.modules.forEach((m, i) => {
    const lines = wrap(m, w - 58, 27, 'sans');
    out += `<text x="${x}" y="${cur}" class="m" font-size="17" fill="${accent}">0${i + 1}</text>`;
    lines.forEach((line, j) => {
      out += `<text x="${x + 50}" y="${cur + j * 31}" class="t" font-size="27" fill="${C.ink}">${esc(line)}</text>`;
    });
    cur += lines.length * 31 + 11;
  });
  out += `<line x1="${x}" y1="${COVER_GRID.PANEL_FOOT_RULE}" x2="${COVER_GRID.IN_R}" y2="${COVER_GRID.PANEL_FOOT_RULE}" stroke="${C.rule}" stroke-width="1"/>`;
  out += `<text x="${x}" y="${COVER_GRID.FOOTER_Y}" class="m" font-size="15" fill="${C.faint}">${d.modules.length} modules  ·  ${esc(d.hours.toUpperCase())}</text>`;
  return { label: 'CURRICULUM / CODE OUTLINE', note: `/curriculum/${page.slug}`, body: out };
}

function panelChart(page, d, C, accent) {
  const x = COVER_GRID.IN_X, w = COVER_GRID.IN_W;
  const weights = [
    ['Applied knowledge', 30],
    ['Role artifact', 45],
    ['Judgement & trade-offs', 25]
  ];
  let out = '';
  out += `<text x="${x}" y="184" class="t" font-size="13.5" font-weight="700" letter-spacing="1.6" fill="${C.faint}">ASSESSMENT WEIGHTING</text>`;
  weights.forEach(([label, val], i) => {
    const y = 222 + i * 56;
    out += `<text x="${x}" y="${y}" class="t" font-size="22" fill="${C.soft}">${esc(label)}</text>`;
    out += `<text x="${COVER_GRID.IN_R}" y="${y}" text-anchor="end" class="t" font-size="22" font-weight="700" fill="${C.ink}">${val}%</text>`;
    out += `<rect x="${x}" y="${y + 13}" width="${w}" height="7" fill="${C.rule}"/>`;
    out += `<rect x="${x}" y="${y + 13}" width="${(w * val / 100).toFixed(1)}" height="7" fill="${accent}"/>`;
  });
  out += `<line x1="${x}" y1="378" x2="${COVER_GRID.IN_R}" y2="378" stroke="${C.rule}" stroke-width="1"/>`;
  out += `<text x="${x}" y="406" class="t" font-size="13.5" font-weight="700" letter-spacing="1.6" fill="${accent}">CURRICULUM / ${d.modules.length} MODULES</text>`;
  let y = 438;
  d.modules.forEach((m, i) => {
    out += `<text x="${x}" y="${y}" class="m" font-size="15" fill="${C.faint}">0${i + 1}</text>`;
    out += `<text x="${x + 40}" y="${y}" class="t" font-size="21" fill="${C.soft}">${esc(m)}</text>`;
    y += 28;
  });
  return { label: 'ASSESSMENT PROFILE', note: `${esc(d.hours.toUpperCase())}`, body: out };
}

function panelStatement(page, d, C, accent) {
  const x = COVER_GRID.IN_X;
  let out = '';
  out += `<text x="${x}" y="186" class="t" font-size="13" font-weight="700" letter-spacing="1.6" fill="${C.faint}">LINE</text>`;
  out += `<text x="${x + 52}" y="186" class="t" font-size="13" font-weight="700" letter-spacing="1.6" fill="${C.faint}">CURRICULUM LINE ITEM</text>`;
  out += `<line x1="${x}" y1="198" x2="${COVER_GRID.IN_R}" y2="198" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  let y = 226;
  d.modules.forEach((m, i) => {
    const lines = wrap(m, 440, 23.5, 'sans');
    out += `<text x="${x}" y="${y}" class="m" font-size="15" fill="${accent}">0${i + 1}</text>`;
    lines.forEach((line, j) => {
      out += `<text x="${x + 52}" y="${y + j * 27}" class="t" font-size="23.5" fill="${C.ink}">${esc(line)}</text>`;
    });
    y += lines.length * 27 + 9;
    out += `<line x1="${x}" y1="${y - 4}" x2="${COVER_GRID.IN_R}" y2="${y - 4}" stroke="${C.rule}" stroke-width="1"/>`;
  });
  const totals = [
    ['TOTAL MODULES', `0${d.modules.length}`],
    ['STUDY HOURS', d.hours.toUpperCase()],
    ['CREDENTIAL VALIDITY', '3 YEARS']
  ];
  const top = 468;
  out += `<line x1="${x}" y1="${top}" x2="${COVER_GRID.IN_R}" y2="${top}" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  out += `<line x1="${x}" y1="${top + 4}" x2="${COVER_GRID.IN_R}" y2="${top + 4}" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  totals.forEach(([k, v], i) => {
    const ty = top + 34 + i * 28;
    const kw = textWidth(k, 13, 'sans', 1.5);
    const vw = textWidth(v, 14.5, 'sans', 1);
    out += `<text x="${x}" y="${ty}" class="t" font-size="13" font-weight="700" letter-spacing="1.5" fill="${C.soft}">${esc(k)}</text>`;
    out += `<line x1="${x + kw + 14}" y1="${ty - 4}" x2="${COVER_GRID.IN_R - vw - 12}" y2="${ty - 4}" stroke="${C.rule}" stroke-width="1" stroke-dasharray="1 5"/>`;
    out += `<text x="${COVER_GRID.IN_R}" y="${ty}" text-anchor="end" class="t" font-size="14.5" font-weight="700" letter-spacing="1" fill="${C.ink}">${esc(v)}</text>`;
  });
  return { label: 'CURRICULUM STATEMENT', note: page.code, body: out };
}

function panelCampaign(page, d, C, accent) {
  const x = COVER_GRID.IN_X, w = COVER_GRID.IN_W;
  let size = 38;
  let lines = wrap(page.tagline, w, size, 'serif');
  while (lines.length > 2 && size > 28) {
    size -= 2;
    lines = wrap(page.tagline, w, size, 'serif');
  }
  const lh = Math.round(size * 1.04);
  let out = `<rect x="${x - 16}" y="182" width="3" height="${lh * lines.length - 8}" fill="${accent}"/>`;
  lines.forEach((line, i) => {
    out += `<text x="${x}" y="${210 + i * lh}" class="s" font-size="${size}" fill="${C.ink}">${esc(line)}</text>`;
  });
  const y = 210 + (lines.length - 1) * lh + 24;
  out += `<line x1="${x}" y1="${y}" x2="${COVER_GRID.IN_R}" y2="${y}" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  out += `<text x="${x}" y="${y + 28}" class="t" font-size="13.5" font-weight="700" letter-spacing="1.6" fill="${accent}">DELIVERABLES / ${d.modules.length} MODULES</text>`;
  let my = y + 60;
  d.modules.forEach((m, i) => {
    const mLines = wrap(m, w - 38, 22, 'sans');
    out += `<text x="${x}" y="${my}" class="m" font-size="15" fill="${C.faint}">0${i + 1}</text>`;
    mLines.forEach((line, j) => {
      out += `<text x="${x + 38}" y="${my + j * 26}" class="t" font-size="22" fill="${C.soft}">${esc(line)}</text>`;
    });
    my += mLines.length * 26 + 9;
  });
  return { label: 'CAMPAIGN BOARD', note: `ROLE / ${page.role.toUpperCase()}`, body: out };
}

function panelRoadmap(page, d, C, accent) {
  const x = COVER_GRID.IN_X;
  const spineX = x + 14;
  const rows = [];
  let cur = 216;
  d.modules.forEach((m, i) => {
    const lines = wrap(m, 430, 25.5, 'sans');
    rows.push({ lines, y: cur, last: i === d.modules.length - 1 });
    cur += lines.length * 29 + 18;
  });
  let out = `<line x1="${spineX}" y1="${rows[0].y - 10}" x2="${spineX}" y2="${rows[rows.length - 1].y - 10}" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  rows.forEach((row, i) => {
    out += `<rect x="${spineX - 6}" y="${row.y - 17}" width="12" height="12" fill="${row.last ? accent : C.panel}" stroke="${accent}" stroke-width="1.5"/>`;
    row.lines.forEach((line, j) => {
      out += `<text x="${spineX + 34}" y="${row.y + j * 29}" class="t" font-size="25.5" fill="${C.ink}">${esc(line)}</text>`;
    });
    out += `<text x="${COVER_GRID.IN_R}" y="${row.y}" text-anchor="end" class="m" font-size="15" fill="${C.faint}">0${i + 1}</text>`;
  });
  return { label: 'ROADMAP', note: `${d.modules.length} MILESTONES`, body: out };
}

function panelAudit(page, d, C, accent) {
  const x = COVER_GRID.IN_X;
  let out = '';
  let y = 214;
  d.modules.forEach((m, i) => {
    const lines = wrap(m, 430, 23.5, 'sans');
    out += `<text x="${x}" y="${y}" class="m" font-size="16" fill="${accent}">[0${i + 1}]</text>`;
    lines.forEach((line, j) => {
      out += `<text x="${x + 66}" y="${y + j * 27}" class="t" font-size="23.5" fill="${C.ink}">${esc(line)}</text>`;
    });
    const ruleY = y + (lines.length - 1) * 27 + 12;
    out += `<line x1="${x}" y1="${ruleY}" x2="${COVER_GRID.IN_R}" y2="${ruleY}" stroke="${C.rule}" stroke-width="1"/>`;
    y += lines.length * 27 + 19;
  });
  const barY = 520;
  out += `<line x1="${x}" y1="${barY}" x2="${COVER_GRID.IN_R}" y2="${barY}" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  out += `<rect x="${x}" y="${barY + 22}" width="8" height="8" fill="${accent}"/>`;
  out += `<text x="${x + 20}" y="${barY + 31}" class="t" font-size="14" font-weight="700" letter-spacing="1.2" fill="${C.soft}">PASS 60/100  ·  NO CRITERION BELOW 40%</text>`;
  return { label: 'CONTROL REVIEW', note: page.code, body: out };
}

function panelMemo(page, d, C, accent) {
  const x = COVER_GRID.IN_X;
  let out = '';
  let y = 216;
  d.modules.forEach((m, i) => {
    const lines = wrap(m, 430, 27.5, 'serif');
    out += `<text x="${x}" y="${y + 2}" class="s" font-size="35" font-style="italic" fill="${accent}">0${i + 1}</text>`;
    lines.forEach((line, j) => {
      out += `<text x="${x + 62}" y="${y + j * 31}" class="s" font-size="27.5" fill="${C.ink}">${esc(line)}</text>`;
    });
    y += lines.length * 31 + 14;
    out += `<line x1="${x}" y1="${y - 11}" x2="${COVER_GRID.IN_R}" y2="${y - 11}" stroke="${C.rule}" stroke-width="1"/>`;
  });
  return { label: 'BOARD BRIEF', note: `LEVEL 0${LEVEL_INDEX[page.level] || 1} / 04`, body: out };
}

function panelProtocol(page, d, C, accent) {
  const x = COVER_GRID.IN_X;
  let out = '';
  let y = 216;
  d.modules.forEach((m, i) => {
    const lines = wrap(m, 430, 24, 'sans');
    out += `<text x="${x}" y="${y + 4}" class="s" font-size="36" fill="${accent}">0${i + 1}</text>`;
    lines.forEach((line, j) => {
      out += `<text x="${x + 58}" y="${y + j * 27}" class="t" font-size="24" fill="${C.ink}">${esc(line)}</text>`;
    });
    y += Math.max(48, lines.length * 27 + 18);
  });
  out += `<line x1="${x}" y1="536" x2="${COVER_GRID.IN_R}" y2="536" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  out += `<text x="${x}" y="562" class="t" font-size="13.5" font-weight="700" letter-spacing="1.4" fill="${C.soft}">LEVEL 0${LEVEL_INDEX[page.level] || 1} / 04  ·  ${d.modules.length} MODULES  ·  3-YEAR VALIDITY</text>`;
  return { label: 'PROTOCOL', note: `ROLE / ${page.role.toUpperCase()}`, body: out };
}

function panelSyllabus(page, d, C, accent) {
  const x = COVER_GRID.IN_X;
  let out = '';
  out += `<text x="${x}" y="188" class="t" font-size="13" font-weight="700" letter-spacing="1.6" fill="${C.faint}">SESSION</text>`;
  out += `<text x="${x + 82}" y="188" class="t" font-size="13" font-weight="700" letter-spacing="1.6" fill="${C.faint}">TOPIC</text>`;
  out += `<line x1="${x}" y1="200" x2="${COVER_GRID.IN_R}" y2="200" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  let y = 236;
  d.modules.forEach((m, i) => {
    const lines = wrap(m, 416, 27, 'serif');
    out += `<text x="${x}" y="${y + 2}" class="m" font-size="15" fill="${accent}">0${i + 1}</text>`;
    lines.forEach((line, j) => {
      out += `<text x="${x + 82}" y="${y + j * 31}" class="s" font-size="27" fill="${C.ink}">${esc(line)}</text>`;
    });
    y += lines.length * 31 + 17;
    out += `<line x1="${x}" y1="${y - 12}" x2="${COVER_GRID.IN_R}" y2="${y - 12}" stroke="${C.rule}" stroke-width="1"/>`;
  });
  return { label: 'SYLLABUS', note: `${d.modules.length} SESSIONS · ${esc(d.hours.toUpperCase())}`, body: out };
}

function panelPoster(page, d, C, accent) {
  const x = COVER_GRID.IN_X, w = COVER_GRID.IN_W;
  let size = 40;
  let lines = wrap(page.tagline, w, size, 'serif');
  while (lines.length > 2 && size > 26) {
    size -= 2;
    lines = wrap(page.tagline, w, size, 'serif');
  }
  const lh = Math.round(size * 1.04);
  let out = '';
  lines.forEach((line, i) => {
    out += `<text x="${x}" y="${208 + i * lh}" class="s" font-size="${size}" font-style="italic" fill="${i === lines.length - 1 ? accent : C.ink}">${esc(line)}</text>`;
  });
  const barY = 208 + (lines.length - 1) * lh + 24;
  out += `<rect x="${x}" y="${barY}" width="60" height="5" fill="${accent}"/>`;
  out += `<text x="${x}" y="${barY + 32}" class="t" font-size="13.5" font-weight="700" letter-spacing="1.6" fill="${C.faint}">CURRICULUM / ${d.modules.length} MODULES</text>`;
  let my = barY + 62;
  d.modules.forEach((m, i) => {
    const mLines = wrap(m, w - 40, 21, 'sans');
    out += `<text x="${x}" y="${my}" class="m" font-size="15" fill="${accent}">0${i + 1}</text>`;
    mLines.forEach((line, j) => {
      out += `<text x="${x + 40}" y="${my + j * 25}" class="t" font-size="21" fill="${C.soft}">${esc(line)}</text>`;
    });
    my += mLines.length * 25 + 8;
  });
  return { label: 'STUDIO CURRICULUM', note: `LEVEL 0${LEVEL_INDEX[page.level] || 1} / 04`, body: out };
}

function panelLedger(page, d, C, accent) {
  const x = COVER_GRID.IN_X;
  let out = '';
  d.modules.forEach((m, i) => {
    const y = 184 + i * 75;
    out += `<rect x="${x}" y="${y}" width="${COVER_GRID.IN_W}" height="64" fill="none" stroke="${C.ruleStrong}" stroke-width="1"/>`;
    out += `<rect x="${x}" y="${y}" width="4" height="64" fill="${accent}"/>`;
    out += `<text x="${x + 18}" y="${y + 26}" class="m" font-size="13.5" fill="${accent}">BLK 0${i + 1}</text>`;
    const lines = wrap(m, COVER_GRID.IN_W - 116, 21, 'sans').slice(0, 2);
    lines.forEach((line, j) => {
      const ty = lines.length === 1 ? y + 41 : y + 28 + j * 23;
      out += `<text x="${x + 104}" y="${ty}" class="t" font-size="21" fill="${C.ink}">${esc(line)}</text>`;
    });
  });
  return { label: 'BLOCK LEDGER', note: `BLOCKS 01–0${d.modules.length}`, body: out };
}

function panelArchitecture(page, d, C, accent) {
  const x = COVER_GRID.IN_X, w = COVER_GRID.IN_W;
  let out = '';
  const nodeFill = C.node;
  const nodeStroke = C.ruleStrong;
  const drawNode = (nx, ny, nw, nh, idx, mod) => {
    let s = `<rect x="${nx}" y="${ny}" width="${nw}" height="${nh}" fill="${nodeFill}" stroke="${nodeStroke}" stroke-width="1"/>`;
    s += `<text x="${nx + 16}" y="${ny + 25}" class="m" font-size="13.5" fill="${accent}">0${idx}</text>`;
    const maxW = nw - 32;
    let size = 21;
    let lh = 25;
    let lines = wrap(mod, maxW, size, 'sans');
    while (lines.length * lh > nh - 44 && size > 17) {
      size -= 1;
      lh = size + 3;
      lines = wrap(mod, maxW, size, 'sans');
    }
    const first = ny + Math.max(48, (nh - lines.length * lh) / 2 + size * 0.8);
    lines.forEach((line, j) => {
      s += `<text x="${nx + 16}" y="${first + j * lh}" class="t" font-size="${size}" fill="${C.ink}">${esc(line)}</text>`;
    });
    return s;
  };
  out += drawNode(x, 180, w, 78, 1, d.modules[0]);
  const half = (w - 20) / 2;
  const c1 = x + half / 2, c2 = x + half + 20 + half / 2;
  const mid1 = x + w / 2;
  out += `<path d="M ${mid1} 258 V 270 H ${c1} M ${mid1} 270 H ${c2} M ${c1} 270 V 284 M ${c2} 270 V 284" fill="none" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  out += drawNode(x, 284, half, 112, 2, d.modules[1]);
  out += drawNode(x + half + 20, 284, half, 112, 3, d.modules[2]);
  out += `<path d="M ${c1} 396 V 408 M ${c2} 396 V 408 M ${c1} 408 H ${c2} M ${c1} 408 V 422 M ${c2} 408 V 422" fill="none" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  out += drawNode(x, 422, half, 138, 4, d.modules[3]);
  out += drawNode(x + half + 20, 422, half, 138, 5, d.modules[4]);
  const label = page.slug === 'ai-cto' || page.cat === 'cloud' ? 'SYSTEM MAP' : 'WORKFLOW MAP';
  return { label, note: `${d.modules.length} MODULES`, body: out };
}

function panelPrimer(page, d, C, accent) {
  const x = COVER_GRID.IN_X;
  let out = '';
  let y = 222;
  d.modules.forEach((m, i) => {
    const lines = wrap(m, 414, 29, 'serif');
    out += `<text x="${x}" y="${y + 2}" class="s" font-size="40" font-style="italic" fill="${accent}">0${i + 1}</text>`;
    lines.forEach((line, j) => {
      out += `<text x="${x + 74}" y="${y + j * 34}" class="s" font-size="29" fill="${C.ink}">${esc(line)}</text>`;
    });
    y += lines.length * 34 + 16;
    out += `<line x1="${x}" y1="${y - 15}" x2="${COVER_GRID.IN_R}" y2="${y - 15}" stroke="${C.rule}" stroke-width="1"/>`;
  });
  return { label: 'PRIMER', note: `${d.modules.length} CHAPTERS`, body: out };
}

function coverPanel(page, d, C) {
  const kind = COVER_ARCHETYPES[page.slug] || (
    page.cat === 'executive' ? 'memo' :
    page.cat === 'security' ? 'audit' :
    page.cat === 'development' ? 'editor' :
    page.cat === 'healthcare' ? 'protocol' :
    page.cat === 'design-creative' ? 'poster' :
    page.cat === 'blockchain-bitcoin' ? 'ledger' :
    page.cat === 'cloud' ? 'architecture' :
    page.cat === 'data-robotics' ? 'chart' :
    page.cat === 'learning-education' ? 'syllabus' :
    page.cat === 'specialization' ? 'protocol' :
    page.cat === 'essentials' ? 'primer' :
    'statement'
  );
  const accent = C.accent;
  switch (kind) {
    case 'editor': return panelEditor(page, d, C, accent);
    case 'chart': return panelChart(page, d, C, accent);
    case 'campaign': return panelCampaign(page, d, C, accent);
    case 'roadmap': return panelRoadmap(page, d, C, accent);
    case 'audit': return panelAudit(page, d, C, accent);
    case 'memo': return panelMemo(page, d, C, accent);
    case 'protocol': return panelProtocol(page, d, C, accent);
    case 'syllabus': return panelSyllabus(page, d, C, accent);
    case 'poster': return panelPoster(page, d, C, accent);
    case 'ledger': return panelLedger(page, d, C, accent);
    case 'architecture': return panelArchitecture(page, d, C, accent);
    case 'primer': return panelPrimer(page, d, C, accent);
    default: return panelStatement(page, d, C, accent);
  }
}

function courseCoverSvg(page, domain) {
  const d = page.detail || {};
  const modules = Array.isArray(d.modules) && d.modules.length ? d.modules : [];
  const hours = d.hours || '';
  const view = { ...page, detail: { ...d, modules, hours } };
  const C = coverColors(page);
  const G = COVER_GRID;

  const title = fitDisplayTitle(page.title, G.LEFT_W, 104, 62, 2);
  const titleLh = Math.round(title.size * 0.9);
  const lastTitleBaseline = 242 + (title.lines.length - 1) * titleLh;

  const deckText = (page.tagline || d.blurb || '').trim();
  let deckSize = 29, deckLh = Math.round(deckSize * 1.32);
  let deckLines = wrap(deckText, G.LEFT_W, deckSize, 'sans');
  const deckStart = lastTitleBaseline + 50;
  while (deckSize > 20 && (deckStart + (deckLines.length - 1) * deckLh > 492 || deckLines.length > 4)) {
    deckSize -= 1;
    deckLh = Math.round(deckSize * 1.32);
    deckLines = wrap(deckText, G.LEFT_W, deckSize, 'sans');
  }

  const roleText = `ROLE TRACK / ${page.role.toUpperCase()}`;
  let roleSize = 18;
  while (textWidth(roleText, roleSize, 'sans', 2) > G.LEFT_W && roleSize > 12) roleSize -= 1;

  const mastLeft = `TCC CERT+`;
  const mastLeftW = textWidth(mastLeft, 17, 'sans', 2.6);
  const domainLabel = (domain && domain.short ? domain.short : page.domainShort || '').toUpperCase();
  const mastRight = `${page.code}  ·  ${page.level.toUpperCase()}`;
  const idx = LEVEL_INDEX[page.level] || 1;

  const titleSvg = title.lines.map((line, i) => {
    let content = esc(line);
    if (i === title.lines.length - 1) {
      const parts = line.match(/^(.*)\s+(\S+)$/);
      content = parts
        ? `${esc(parts[1])} <tspan font-style="italic">${esc(parts[2])}</tspan>`
        : `<tspan font-style="italic">${esc(line)}</tspan>`;
    }
    return `<text x="${G.M}" y="${242 + i * titleLh}" class="s" font-size="${title.size}" fill="${C.ink}">${content}</text>`;
  }).join('');

  const deckSvg = deckLines.map((line, i) =>
    `<text x="${G.M}" y="${deckStart + i * deckLh}" class="t" font-size="${deckSize}" fill="${C.soft}">${esc(line)}</text>`
  ).join('');

  const levelText = `LEVEL 0${idx} / 04`;
  const levelTextW = textWidth(levelText, 14, 'sans', 1.8);
  const squares = [1, 2, 3, 4].map((n) => {
    const fill = n <= idx ? C.accent : 'none';
    const op = n < idx ? '0.4' : '1';
    return `<rect x="${G.M + levelTextW + 22 + (n - 1) * 21}" y="549" width="12" height="12" fill="${fill}" fill-opacity="${op}" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  }).join('');

  const panel = coverPanel(view, view.detail, C);

  const footerLeft = `${modules.length} MODULES  ·  ${hours.toUpperCase()}`;
  const footerRight = '3-YEAR VALIDITY  ·  FOUR LEVELS';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675" role="img" aria-label="${esc(page.title)} course prospectus cover">
  <style>
    @font-face{font-family:'Instrument Serif';font-style:normal;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${COVER_FONT.regular}) format('woff2')}
    @font-face{font-family:'Instrument Serif';font-style:italic;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${COVER_FONT.italic}) format('woff2')}
    .t{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif}
    .s{font-family:'Instrument Serif',Georgia,'Times New Roman',serif}
    .m{font-family:'SF Mono',Menlo,Consolas,'Liberation Mono',monospace}
  </style>
  <rect width="1200" height="675" fill="${C.bg}"/>
  <text x="${G.M}" y="60" class="t" font-size="17" font-weight="700" letter-spacing="2.6" fill="${C.ink}">${esc(mastLeft)}</text>
  <text x="${G.M + mastLeftW + 14}" y="60" class="t" font-size="17" font-weight="700" letter-spacing="2.4" fill="${C.accent}">${esc(domainLabel)}</text>
  <text x="${G.R}" y="60" text-anchor="end" class="t" font-size="16" font-weight="700" letter-spacing="1.8" fill="${C.soft}">${esc(mastRight)}</text>
  <line x1="${G.M}" y1="84" x2="${G.R}" y2="84" stroke="${C.ruleStrong}" stroke-width="1"/>

  <text x="${G.M}" y="148" class="t" font-size="${roleSize}" font-weight="700" letter-spacing="2" fill="${C.accent}">${esc(roleText)}</text>
  ${titleSvg}
  ${deckSvg}

  <text x="${G.M}" y="560" class="t" font-size="14" font-weight="700" letter-spacing="1.8" fill="${C.soft}">${levelText}</text>
  ${squares}

  <line x1="566" y1="100" x2="566" y2="592" stroke="${C.rule}" stroke-width="1"/>

  <rect x="${G.PANEL_X}" y="${G.PANEL_Y}" width="${G.PANEL_W}" height="${G.PANEL_H}" fill="${C.panel}" stroke="${C.rule}" stroke-width="1"/>
  <rect x="${G.PANEL_X}" y="${G.PANEL_Y}" width="${G.PANEL_W}" height="2" fill="${C.accent}"/>
  <text x="${G.IN_X}" y="137" class="t" font-size="15" font-weight="700" letter-spacing="1.9" fill="${C.accent}">${esc(panel.label)}</text>
  <text x="${G.IN_R}" y="137" text-anchor="end" class="t" font-size="13.5" font-weight="700" letter-spacing="1.3" fill="${C.faint}">${esc(panel.note)}</text>
  <line x1="${G.IN_X}" y1="156" x2="${G.IN_R}" y2="156" stroke="${C.rule}" stroke-width="1"/>
  ${panel.body}

  <line x1="${G.M}" y1="610" x2="${G.R}" y2="610" stroke="${C.rule}" stroke-width="1"/>
  <text x="${G.M}" y="642" class="t" font-size="14.5" font-weight="700" letter-spacing="1.6" fill="${C.soft}">${esc(footerLeft)}</text>
  <text x="${G.R}" y="642" text-anchor="end" class="t" font-size="14.5" font-weight="700" letter-spacing="1.6" fill="${C.soft}">${esc(footerRight)}</text>
</svg>`;
}

/* Compact typographic monogram used for the small thumbnails on /cert-plus/. */
function courseThumbSvg(page) {
  const C = coverColors(page);
  const prefix = page.code.split('-')[0];
  const idx = LEVEL_INDEX[page.level] || 1;
  const dots = [1, 2, 3, 4].map((n) =>
    `<rect x="${58 + (n - 1) * 14}" y="132" width="8" height="8" fill="${n <= idx ? (n < idx ? C.accent : C.accent) : 'none'}" fill-opacity="${n < idx ? 0.38 : 1}" stroke="${n > idx ? C.ruleStrong : 'none'}" stroke-width="1"/>`
  ).join('');
  const size = prefix.length >= 3 ? 56 : 76;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160" role="img" aria-label="${esc(page.title)}">
  <style>
    @font-face{font-family:'Instrument Serif';font-style:normal;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${COVER_FONT.regular}) format('woff2')}
    .s{font-family:'Instrument Serif',Georgia,'Times New Roman',serif}
    .t{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif}
  </style>
  <rect width="160" height="160" fill="${C.bg}"/>
  <rect width="160" height="4" fill="${C.accent}"/>
  <text x="20" y="30" class="t" font-size="11" font-weight="700" letter-spacing="1.6" fill="${C.faint}">CERT+</text>
  <text x="80" y="102" text-anchor="middle" class="s" font-size="${size}" fill="${C.ink}">${esc(prefix)}</text>
  ${dots}
</svg>`;
}

const PAGES = CERT_DEFS.map(def => {
  const { entry, detail } = detailRef(def);
  const domain = domainOf(def.cat);
  return Object.assign({}, def, {
    detail,
    entry,
    domainName: domain.name,
    domainShort: domain.short,
    href: `/cert-plus/certifications/${def.cat}/${def.slug}/`,
    initials: def.code.split('-')[0],
    participants: detail.who,
    levelLabel: entry.level,
    tierLabel: detail.tierLabel
  });
});

const PAGE_BY_SLUG = new Map(PAGES.map(p => [p.slug, p]));

/* ------------------------------------------------------------------ chrome */

function head(title, description, canonical, image = 'https://thecodingcompany.io/tcc-og.png') {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="color-scheme" content="dark" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:site_name" content="The Coding Company" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${esc(image)}" />
  <meta property="og:image:alt" content="The Coding Company (TCC)" />
  <meta property="og:locale" content="en_IN" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(image)}" />
  <meta name="twitter:url" content="${canonical}" />
  <link rel="icon" type="image/x-icon" href="/favicon.ico" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..700&family=Inter:wght@400;500;600;700;800&display=swap" />
  <link rel="stylesheet" href="/cert-plus/assets/css/cert-plus.css" />
  <link rel="stylesheet" href="/cert-plus/assets/css/certifications.css" />
  <link rel="stylesheet" href="/cert-plus/assets/css/dark.css" />
</head>`;
}

function header(active) {
  return C.header(active);
}

function footer() {
  return C.footer();
}

function scripts() {
  return `  <script src="/cert-plus/assets/js/cert-plus.js"></script>
  <script src="/cert-plus/assets/js/certifications.js"></script>`;
}

function shell(title, description, canonical, body) {
  return `${head(title, description, canonical)}
<body class="cp-page">
  ${header('Certifications')}
  <main>
${body}
  </main>
  ${footer()}
${scripts()}
</body>
</html>
`;
}

/* ------------------------------------------------------------------ pieces */

function certCard(page, opts = {}) {
  const domain = domainOf(page.cat);
  const tone = domain.tone;
  const label = opts.label || domain.name;
  const href = opts.href || page.href;
  const accent = DOMAIN_ACCENT[page.cat] || '#7C96FF';
  const modules = page.detail && Array.isArray(page.detail.modules) ? page.detail.modules.length : 0;
  const hours = page.detail && page.detail.hours ? page.detail.hours : '';
  return `<a class="cp-card" href="${href}" data-cp-card data-domain="${esc(opts.filterDomain || page.cat)}" data-level="${esc(page.level)}" data-name="${esc(page.title + ' ' + page.role + ' ' + page.tagline)}" style="--cp-accent:${accent}">
      <div class="cp-art" style="--tone-a:${tone[0]};--tone-b:${tone[1]}">
        <img class="cp-cover" src="/assets/gold/courses/${esc(page.slug)}.svg" alt="" loading="lazy" decoding="async" width="1200" height="675" />
      </div>
      <div class="cp-card-body">
        <span class="cp-card-tag">${esc(label)}</span>
        <h3>${esc(page.title)}</h3>
        <p>${esc(page.tagline)}</p>
        <span class="cp-card-meta">${modules} modules · ${esc(hours)} · 3-year validity</span>
        <div class="cp-card-foot">
          <span class="cp-level" data-level="${esc(page.level)}"><i></i>${esc(page.level)}</span>
          <span class="cp-card-link">View credential ${ARROW}</span>
        </div>
      </div>
    </a>`;
}

function domainCard(domain) {
  const count = domain.cards.length;
  return `<a class="cp-domain" href="/cert-plus/certifications/${domain.slug}/">
      <span class="cp-domain-mark">${esc(domain.initials)}</span>
      <span><h3>${esc(domain.name)}</h3><span>${count} role ${count === 1 ? 'track' : 'tracks'} · 4 levels</span></span>
      ${ARROW}
    </a>`;
}

function statsBand() {
  return `<div class="container cp-stats-wrap"><div class="cp-stats">
      <div class="cp-stat"><strong>70+</strong><span>Role-based certifications</span></div>
      <div class="cp-stat"><strong>3 yr</strong><span>Credential validity</span></div>
      <div class="cp-stat"><strong>32</strong><span>Industries</span></div>
      <div class="cp-stat"><strong>4</strong><span>Levels per role</span></div>
    </div></div>`;
}

function levelsSection(cream = false) {
  const levels = [
    ['Foundation', 'Practical AI literacy', 'Practical AI literacy for any professional: concepts, safe use, prompting and one repeatable workflow.'],
    ['Practitioner', 'Applied role workflows', 'Applied role workflows and artifacts: use AI on real tasks and produce evidence a reviewer can inspect.'],
    ['Strategist', 'Design and adoption', 'Designing initiatives and leading adoption: work through trade-offs across teams, governance and measurement.'],
    ['Executive', 'Direction and governance', 'Strategy, governance and investment decisions: judgement under uncertainty at the top of the organisation.']
  ];
  return `<section class="cp-section${cream ? ' cp-section--cream' : ''}" id="levels">
    <div class="container">
      <div class="cp-head">
        <span class="cp-eyebrow">Four levels</span>
        <h2 class="cp-h2">Four levels. <em>One standard of proof.</em></h2>
        <p class="cp-sub">Every role track runs from Foundation to Executive. Start at the level that matches the work you do now.</p>
      </div>
      <div class="cp-levels">
        ${levels.map(([name, label, text]) => `<div class="cp-level-card" style="--tone:${name === 'Foundation' ? '#C7D6FF' : name === 'Practitioner' ? '#8AA4FF' : name === 'Strategist' ? '#4A6AE6' : '#222735'}">
          <small>${esc(label)}</small><h3>${esc(name)}</h3><p>${esc(text)}</p>
        </div>`).join('')}
      </div>
      <p class="cp-sub" style="margin-top:22px;text-align:center"><a class="cp-card-link" href="/assessment/">See the assessment format by level ${ARROW}</a></p>
    </div>
  </section>`;
}

function assessmentSection(cream = true) {
  return `<section class="cp-section${cream ? ' cp-section--cream' : ''}" id="assessment">
    <div class="container">
      <div class="cp-head">
        <span class="cp-eyebrow">How assessment works</span>
        <h2 class="cp-h2">Assessed against a <em>published rubric.</em></h2>
        <p class="cp-sub">Every credential ends in an assessment at the level shown. Members of the public can read the rubric, format and pass standard before paying.</p>
      </div>
      <div class="cp-benefits">
        <div class="cp-benefit"><span class="cp-benefit-icon">${CHECK}</span><div><h3>Applied knowledge · 30%</h3><p>Objective items check that you understand the concepts, limits and risks behind the work.</p></div></div>
        <div class="cp-benefit"><span class="cp-benefit-icon">${CHECK}</span><div><h3>Role artifact · 45%</h3><p>You produce a documented workflow or decision that a colleague or reviewer could inspect.</p></div></div>
        <div class="cp-benefit"><span class="cp-benefit-icon">${CHECK}</span><div><h3>Judgement and trade-offs · 25%</h3><p>You explain the choices you made, what you rejected and how you checked the result.</p></div></div>
      </div>
      <p class="cp-sub" style="margin-top:22px">Pass mark: 60/100 overall with no criterion below 40% of its weight. AI-tool rules depend on level; read the <a href="/cert-plus/certifications/">marking rubric</a> and the <a href="/assessment/">assessment format</a> before you sit the paper.</p>
    </div>
  </section>`;
}

function relatedSection(domain) {
  return `<section class="cp-section" id="related">
    <div class="container">
      <div class="cp-head">
        <span class="cp-eyebrow">Keep exploring</span>
        <h2 class="cp-h2">Related <em>domains.</em></h2>
      </div>
      <div class="cp-related">
        ${domain.related.map(slug => `<a href="/cert-plus/certifications/${slug}/">${esc(domainOf(slug).name)}</a>`).join('')}
        <a href="/cert-plus/certifications/">All certifications</a>
        <a href="/cert-plus/roles/">Role guides</a>
      </div>
    </div>
  </section>`;
}

function darkCta(title, text, primary, secondary) {
  return `<section class="cp-dcta">
    <div class="container cp-dcta-inner">
      <div><h2>${title}</h2><p>${esc(text)}</p></div>
      <div class="cp-actions"><a class="btn btn-primary" href="${primary[1]}">${primary[0]}</a><a class="btn btn-primary-outline" href="${secondary[1]}">${secondary[0]}</a></div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ index */

function buildIndex() {
  const body = `
    <section class="cp-hero cp-index-hero">
      <div class="container">
        <nav class="cp-crumb" aria-label="Breadcrumb"><a href="/cert-plus/">Home</a><span>/</span><span aria-current="page">Certifications</span></nav>
        <div class="cp-hero-grid">
          <div>
            <span class="cp-eyebrow">TCC CERT+ catalogue</span>
            <h1 class="cp-title">Find the credential <em>for your role.</em></h1>
            <p class="cp-lede">Each track below is built around a real role in a real industry. Choose your role, start at the level that matches your experience, and finish with a credential designed to be verified.</p>
            <div class="cp-actions">
              <a class="btn btn-primary" href="#directory">Search the catalogue</a>
              <a class="btn btn-primary-outline" href="/diagnostic/">Take the diagnostic</a>
            </div>
            <div class="cp-hero-stats">
              <span class="cp-hero-stat"><strong>70+</strong> certifications</span>
              <span class="cp-hero-stat"><strong>32</strong> industries</span>
              <span class="cp-hero-stat"><strong>3 yr</strong> validity</span>
              <span class="cp-hero-stat"><strong>4</strong> levels per role</span>
            </div>
          </div>
          <div class="cp-hero-art" aria-hidden="true">
            <div class="cp-hero-ring"></div>
            ${seal('CP', 'Practitioner', 'cp-seal--xl')}
            <span class="cp-chip cp-chip--tl">${CHECK}<span><strong>70+</strong> certifications</span></span>
            <span class="cp-chip cp-chip--tr">${CHECK}<span>32 industries</span></span>
            <span class="cp-chip cp-chip--bl">${CHECK}<span>Role-based</span></span>
            <span class="cp-chip cp-chip--br">${CHECK}<span>Verifiable design</span></span>
          </div>
        </div>
      </div>
    </section>
    ${statsBand()}
    <section class="cp-section" id="directory">
      <div class="container">
        <div class="cp-head">
          <span class="cp-eyebrow">The catalogue</span>
          <h2 class="cp-h2">Explore the <em>role tracks.</em></h2>
          <p class="cp-sub">Every certification is offered at Foundation, Practitioner, Strategist and Executive. Not sure where to start? <a href="/diagnostic/">Take the diagnostic</a>. ${PAGES.length} detailed credential pages are published here today, drawn from the 70+ role-based AI certifications in TCC CERT+.</p>
        </div>
        <div class="cp-filters">
          <label class="cp-search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input type="search" placeholder="Search roles, industries or credentials" aria-label="Search credentials" data-cp-search />
          </label>
          <div class="cp-filter-group" role="group" aria-label="Filter by domain">
            <button class="cp-filter on" data-cp-filter="all" type="button">All</button>
            ${DOMAINS.map(d => `<button class="cp-filter" data-cp-filter="${d.slug}" type="button">${esc(d.short)}</button>`).join('')}
          </div>
        </div>
        <p class="cp-results-note"><span data-cp-count>${PAGES.length} published credentials</span> · four levels per validated role</p>
        <div class="cp-grid" data-cp-grid>
          ${PAGES.map(p => certCard(p)).join('')}
        </div>
        <div class="cp-empty" data-cp-empty>No credentials match that search. Try a role, industry or level.</div>
      </div>
    </section>
    <section class="cp-section cp-section--cream" id="domains">
      <div class="container">
        <div class="cp-head">
          <span class="cp-eyebrow">Browse by domain</span>
          <h2 class="cp-h2">Twelve domains. <em>One standard.</em></h2>
          <p class="cp-sub">Each domain has its own category page, level guidance and role tracks.</p>
        </div>
        <div class="cp-domains">
          ${DOMAINS.map(domainCard).join('')}
        </div>
      </div>
    </section>
    ${levelsSection()}
    ${assessmentSection(true)}
    ${darkCta('Not sure which level<br><em>fits your work?</em>', 'Take the 15-minute diagnostic for a starting point, or talk to the CERT+ team.', ['Take the diagnostic', '/diagnostic/'], ['Talk to the CERT+ team', '/contact/'])}
  `;
  return shell('All CERT+ Role-Based AI Credentials | TCC', 'Browse 70+ TCC CERT+ certifications across 32 industries and four levels: Foundation, Practitioner, Strategist and Executive.', 'https://thecodingcompany.io/cert-plus/certifications/', body);
}

/* ------------------------------------------------------------------ category */

function buildCategory(domain) {
  const cards = domain.cards.map(slug => {
    const page = PAGE_BY_SLUG.get(slug);
    if (!page) throw new Error('Category ' + domain.slug + ' references unknown cert ' + slug);
    return page;
  });
  const count = cards.length;
  const body = `
    <section class="cp-hero">
      <div class="container">
        <nav class="cp-crumb" aria-label="Breadcrumb"><a href="/cert-plus/">Home</a><span>/</span><a href="/cert-plus/certifications/">Certifications</a><span>/</span><span aria-current="page">${esc(domain.name)}</span></nav>
        <div class="cp-hero-grid">
          <div>
            <span class="cp-eyebrow">TCC CERT+ · ${esc(domain.name)}</span>
            <h1 class="cp-title">${esc(domain.name)} <em>certifications</em></h1>
            <p class="cp-lede">${esc(domain.lede)}</p>
            <div class="cp-actions">
              <a class="btn btn-primary" href="#certifications">Browse role tracks</a>
              <a class="btn btn-primary-outline" href="/diagnostic/">Take the diagnostic</a>
            </div>
            <div class="cp-hero-stats">
              <span class="cp-hero-stat"><strong>${count}</strong> role ${count === 1 ? 'track' : 'tracks'}</span>
              <span class="cp-hero-stat"><strong>${count * 4}</strong> credentials</span>
              <span class="cp-hero-stat"><strong>4</strong> levels</span>
            </div>
          </div>
          <div class="cp-hero-art" aria-hidden="true">
            <div class="cp-hero-ring"></div>
            ${seal(domain.initials, 'Practitioner', 'cp-seal--xl')}
            <span class="cp-chip cp-chip--tl">${CHECK}<span>${count} role ${count === 1 ? 'track' : 'tracks'}</span></span>
            <span class="cp-chip cp-chip--tr">${CHECK}<span>Foundation to Executive</span></span>
            <span class="cp-chip cp-chip--bl">${CHECK}<span>Rubric-based assessment</span></span>
            <span class="cp-chip cp-chip--br">${CHECK}<span>Verifiable design</span></span>
          </div>
        </div>
      </div>
    </section>
    <section class="cp-section" id="certifications">
      <div class="container">
        <div class="cp-head">
          <span class="cp-eyebrow">Role tracks in this domain</span>
          <h2 class="cp-h2">${esc(domain.name)} <em>role tracks.</em></h2>
          <p class="cp-sub">Each role track in this domain has four levels. Pick a role to see what the credential covers, who it is for, and how it is assessed.</p>
        </div>
        <div class="cp-grid">
          ${cards.map(p => certCard(p, { label: domain.name, filterDomain: domain.slug })).join('')}
        </div>
      </div>
    </section>
    ${levelsSection(true)}
    ${assessmentSection(false)}
    ${relatedSection(domain)}
    ${darkCta(`Choose the right <em>${esc(domain.short)}</em> credential.`, 'Pick the role that matches your work and start at the level that fits.', ['Browse all certifications', '/cert-plus/certifications/'], ['Take the diagnostic', '/diagnostic/'])}
  `;
  return shell(`${domain.name} AI Certifications | TCC CERT+`, `Explore ${count} role tracks in ${domain.name} across Foundation, Practitioner, Strategist and Executive levels. Compare credentials and see how they are assessed.`, `https://thecodingcompany.io/cert-plus/certifications/${domain.slug}/`, body);
}

/* ------------------------------------------------------------------ detail */

function buildDetail(page) {
  const d = page.detail;
  const domain = domainOf(page.cat);
  const related = page.cat === 'executive'
    ? ['ai-executive', 'chief-ai-officer', 'ai-board-director'].map(s => PAGE_BY_SLUG.get(s)).filter(p => p && p.slug !== page.slug).slice(0, 3)
    : page.cat === 'healthcare'
      ? ['ai-healthcare-practitioner', 'ai-doctor', 'ai-nurse', 'ai-healthcare-administrator'].map(s => PAGE_BY_SLUG.get(s)).filter(p => p && p.slug !== page.slug).slice(0, 3)
      : domain.cards.map(s => PAGE_BY_SLUG.get(s)).filter(p => p && p.slug !== page.slug).slice(0, 3);
  const relatedFilled = related.length ? related : PAGES.filter(p => p.slug !== page.slug).slice(0, 3);
  const outcomes = (d.outcomes || []).slice(0, 6);
  const faqs = [
    ['Is this credential recognised by the government?', 'No. TCC CERT+ is an industry credential issued by The Coding Company. It is not a government licence or regulated qualification.'],
    ['How is it assessed?', 'Against the published rubric: applied knowledge 30%, role artifact 45%, judgement and trade-offs 25%. Pass mark 60/100 with no criterion below 40%.'],
    ['Can I use AI tools during the assessment?', 'Foundation is closed-book. Practitioner, Strategist and Executive assessments allow AI tools with required disclosure; you are marked on verification and judgement.'],
    ['How long is the credential valid?', 'Three years from issue. Renewal terms are confirmed separately.'],
    ['Does this guarantee a job?', 'No. It provides evidence of capability; employers make hiring decisions.']
  ];

  const body = `
    <section class="cp-dhero">
      <div class="container">
        <nav class="cp-crumb" aria-label="Breadcrumb"><a href="/cert-plus/">Home</a><span>/</span><a href="/cert-plus/certifications/">Certifications</a><span>/</span><a href="/cert-plus/certifications/${page.cat}/">${esc(domain.name)}</a><span>/</span><span aria-current="page">${esc(page.title)}</span></nav>
        <div class="cp-dhero-grid">
          <div>
            <div class="cp-code"><span>${esc(page.level)} level</span> · TCC CERT+</div>
            <h1>${esc(page.title)} <em>Certification</em></h1>
            <p class="cp-dtag">${esc(page.tagline)} Built around ${esc(page.role)} work, not generic AI theory.</p>
            <ul class="cp-bullets">
              <li>${esc(page.level)} level</li>
              <li>Applied study and role-based capstone</li>
              <li>Verifiable credential design</li>
              <li>Valid for 3 years</li>
            </ul>
            <div class="cp-actions">
              <a class="btn btn-primary" href="/cert-plus/certifications/">Check the assessment standard</a>
              <a class="btn btn-primary-outline" href="/contact/">Talk to the CERT+ team</a>
            </div>
            <p style="font-size:13px;line-height:1.65;color:var(--cp-muted);margin:14px 0 0">TCC CERT+ is an industry credential, not a government licence or job guarantee.</p>
          </div>
          <div class="cp-dhero-art" aria-hidden="true">
            <div class="cp-hero-ring"></div>
            ${seal(page.initials, page.level, 'cp-seal--xl')}
            <span class="cp-level-chip cp-level-chip--top">${esc(page.level)}</span>
            <span class="cp-level-chip cp-level-chip--bottom">${esc(page.code)}</span>
          </div>
        </div>
      </div>
    </section>
    <div class="cp-tabs">
      <div class="container">
        <div class="cp-tabs-inner" role="tablist" aria-label="Credential sections">
          <button class="cp-tab on" type="button" role="tab" aria-selected="true" data-cp-tab="overview">Overview</button>
          <button class="cp-tab" type="button" role="tab" aria-selected="false" data-cp-tab="outcomes">What you should be able to do</button>
          <button class="cp-tab" type="button" role="tab" aria-selected="false" data-cp-tab="audience">Who it is for</button>
          <button class="cp-tab" type="button" role="tab" aria-selected="false" data-cp-tab="exam">Assessment and format</button>
          <button class="cp-tab" type="button" role="tab" aria-selected="false" data-cp-tab="faqs">FAQs</button>
        </div>
      </div>
    </div>
    <section class="cp-dsection" id="overview">
      <div class="container">
        <div class="cp-dhead"><h2>Overview</h2><p>A ${esc(page.level)}-level credential for professionals in ${esc(page.role)} roles who need AI to change how the work is done, not just how it is discussed.</p></div>
        <div class="cp-dsplit">
          <div class="cp-prose">
            <p>A ${esc(page.level)}-level credential for professionals in ${esc(page.role)} roles who need AI to change how the work is done, not just how it is discussed. The credential is built around the decisions, workflows and limits of that role.</p>
            <p>${esc(d.blurb)} At ${esc(page.level)} level, the credential covers ${esc(d.validates)}.</p>
            <p>It is not a tool tutorial. Assessment asks you to choose an approach, explain the trade-offs and show evidence that the output is fit for use.</p>
            <table class="cp-glance">
              <tbody>
                <tr><th>Credential</th><td>${esc(page.title)}</td></tr>
                <tr><th>Level</th><td>${esc(page.level)} — ${esc(d.tierLabel)}</td></tr>
                <tr><th>Format</th><td>Applied study and role-based capstone</td></tr>
                <tr><th>Assessment</th><td>Level-specific assessment marked against the published rubric</td></tr>
                <tr><th>Validity</th><td>3 years from issue; renewal terms confirmed separately</td></tr>
              </tbody>
            </table>
          </div>
          <div>
            <div class="cp-why">
              <div class="cp-why-item"><strong>Role-based, not generic</strong><p>Built around the decisions this role actually makes.</p></div>
              <div class="cp-why-item"><strong>Assessed with evidence</strong><p>A role artifact and judgement criteria, not recall alone.</p></div>
              <div class="cp-why-item"><strong>Published standard</strong><p>Rubric, pass mark and assessment format are public before you commit.</p></div>
              <div class="cp-why-item"><strong>Stackable by design</strong><p>Progress from Foundation to Executive within the same role track.</p></div>
            </div>
            <div class="cp-format" style="margin-top:18px">
              <span class="cp-format-tag">What you receive</span>
              <p style="font-size:14px;line-height:1.7;color:var(--cp-muted);margin:8px 0 14px">A TCC CERT+ credential at ${esc(page.level)} level, designed to be shareable and verifiable, with a three-year validity. Renewal terms are confirmed separately.</p>
              <a class="cp-card-link" href="/cert-plus/certifications/">Read the marking rubric ${ARROW}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="cp-dsection cp-dsection--tint" id="outcomes">
      <div class="container">
        <div class="cp-dhead"><h2>What you should be able to <em>do.</em></h2><p>Demonstrable capabilities assessed at ${esc(page.level)} level.</p></div>
        <div class="cp-outcomes">
          ${outcomes.map((o, i) => `<div class="cp-outcome"><b>${i + 1}</b><span>${esc(o)}</span></div>`).join('')}
        </div>
        <div class="cp-format" style="margin-top:22px">
          <span class="cp-format-tag">Learning areas</span>
          <ul>${d.modules.map(m => `<li>${esc(m)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>
    <section class="cp-dsection" id="audience">
      <div class="container">
        <div class="cp-dhead"><h2>Who it is <em>for.</em></h2><p>Built for people doing the work today, and for the next role they want.</p></div>
        <div class="cp-who-list">
          <div class="cp-who-item">${esc(page.role)} professionals, team members and candidates targeting ${esc(page.role)} work; learners who want evidence of role-specific AI capability at ${esc(page.level)} level.</div>
          <div class="cp-who-item">${esc(d.who)}</div>
          <div class="cp-who-item">Managers responsible for AI quality, risk and adoption in this domain.</div>
          <div class="cp-who-item">Teams standardising how AI is used across a function or business unit.</div>
        </div>
      </div>
    </section>
    <section class="cp-dsection cp-dsection--tint" id="exam">
      <div class="container">
        <div class="cp-dhead"><h2>Assessment and <em>format.</em></h2><p>Each credential ends in an assessment at the level shown. Read the published format before you sit it.</p></div>
        <div class="cp-prose" style="max-width:820px">
          <p>Each credential ends in an assessment at the level shown. Read the published format for Foundation, Practitioner, Strategist and Executive on the Verify pages. Pass requires 60/100 overall with no criterion below 40% of its weight. AI-tool rules depend on level and require disclosure where permitted.</p>
          <p><strong>Marking weights:</strong> applied knowledge 30%, role artifact 45%, judgement and trade-offs 25%.</p>
          <p><strong>Level formats:</strong> Foundation is a 40-minute closed-book paper. Practitioner is a 60-minute assessment with a role artifact built in the exam window. Strategist is a 75-minute written case response with a recorded defence. Executive is a 45-minute decision memo reviewed by a panel.</p>
          <div class="cp-actions">
            <a class="btn btn-primary" href="/assessment/">See assessment format by level</a>
            <a class="btn btn-primary-outline" href="/cert-plus/certifications/">Read the marking rubric</a>
          </div>
        </div>
      </div>
    </section>
    <section class="cp-dsection" id="faqs">
      <div class="container">
        <div class="cp-dhead"><h2>Frequently asked <em>questions.</em></h2><p>Read the standard before you commit time or money.</p></div>
        <div class="faq-list">
          ${faqs.map(([q, a], i) => `<div class="faq-item${i === 0 ? ' open' : ''}">
            <button class="faq-q" aria-expanded="${i === 0 ? 'true' : 'false'}">${esc(q)}</button>
            <div class="faq-a">${esc(a)}</div>
          </div>`).join('')}
        </div>
      </div>
    </section>
    <section class="cp-section cp-section--cream" id="recommended">
      <div class="container">
        <div class="cp-head"><span class="cp-eyebrow">Related roles</span><h2 class="cp-h2">Related <em>credentials.</em></h2></div>
        <div class="cp-grid cp-grid--related">
          ${relatedFilled.map(p => certCard(p)).join('')}
        </div>
        <p style="text-align:center;margin-top:30px"><a class="btn btn-primary-outline" href="/cert-plus/certifications/">Browse the full catalogue</a></p>
      </div>
    </section>
    ${darkCta('Find the right level for <em>your role.</em>', 'Take the 15-minute diagnostic for a starting point, or browse related credentials.', ['Take the diagnostic', '/diagnostic/'], ['Browse related credentials', '/cert-plus/certifications/'])}
  `;
  return shell(`${page.title} Certification | TCC CERT+`, `${page.tagline} Explore the ${page.level}-level TCC CERT+ credential, what it covers and how it is assessed against the published rubric.`, `https://thecodingcompany.io/cert-plus/certifications/${page.cat}/${page.slug}/`, body);
}

/* ------------------------------------------------------------------ write */

function write(file, html) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, 'utf8');
}

// Write the per-course editorial cover plates + compact monogram thumbs and a
// manifest for the homepage grid and /cert-plus/ thumbnail pills.
const THUMB_DIR = path.join(COVER_DIR, 'thumbs');
fs.mkdirSync(THUMB_DIR, { recursive: true });
for (const page of PAGES) {
  write(path.join(COVER_DIR, page.slug + '.svg'), courseCoverSvg(page, domainOf(page.cat)));
  write(path.join(THUMB_DIR, page.slug + '.svg'), courseThumbSvg(page));
}
write(path.join(COVER_DIR, 'manifest.json'), JSON.stringify({
  generatedAt: new Date().toISOString(),
  count: PAGES.length,
  domains: DOMAINS.map(d => ({ slug: d.slug, name: d.name, short: d.short, initials: d.initials, accent: DOMAIN_ACCENT[d.slug] || '#7C96FF' })),
  levels: ['Foundation', 'Practitioner', 'Strategist', 'Executive'],
  courses: PAGES.map(p => ({
    slug: p.slug, title: p.title, tagline: p.tagline, code: p.code, level: p.level,
    cat: p.cat, domainName: p.domainName, domainShort: p.domainShort, initials: p.initials,
    role: p.role, industry: p.industry, href: p.href, accent: DOMAIN_ACCENT[p.cat] || '#7C96FF',
    cover: '/assets/gold/courses/' + p.slug + '.svg',
    thumb: '/assets/gold/courses/thumbs/' + p.slug + '.svg'
  }))
}, null, 2));

// Remove legacy flat certification pages so the tree contains only TCC domains.
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

write(path.join(OUT, 'index.html'), buildIndex());
for (const domain of DOMAINS) {
  write(path.join(OUT, domain.slug, 'index.html'), buildCategory(domain));
}
for (const page of PAGES) {
  write(path.join(OUT, page.cat, page.slug, 'index.html'), buildDetail(page));
}

/* Keep the CERT+ sitemap in sync for the certification tree. The extras
   generator owns the complete sitemap and runs after this script. */
console.log('Wrote certification directory:', path.relative(ROOT, path.join(OUT, 'index.html')));
console.log('Categories:', DOMAINS.length);
console.log('Detail pages:', PAGES.length);
