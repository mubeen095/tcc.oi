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
    tone: ['#F8F1DE', '#E7CF97'],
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
    tone: ['#F5EBDD', '#DFC49B'],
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
    tone: ['#F1E6CD', '#CDB174'],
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
    tone: ['#F3ECDD', '#D9C8A0'],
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
    tone: ['#F1E9D6', '#D1C199'],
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
    tone: ['#F3EDE5', '#D8C7B4'],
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
    tone: ['#F0EBDE', '#D0C4A4'],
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
    tone: ['#F5EFE0', '#DECCA8'],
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
    tone: ['#F5E9E1', '#DDC3B4'],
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
    tone: ['#F0ECE2', '#CEC4AE'],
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

function head(title, description, canonical) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="color-scheme" content="dark" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${canonical}" />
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
  return `<a class="cp-card" href="${href}" data-cp-card data-domain="${esc(opts.filterDomain || page.cat)}" data-level="${esc(page.level)}" data-name="${esc(page.title + ' ' + page.role + ' ' + page.tagline)}">
      <div class="cp-art" style="--tone-a:${tone[0]};--tone-b:${tone[1]}">
        <span class="cp-status">Available now</span>
        ${seal(page.initials, page.level)}
      </div>
      <div class="cp-card-body">
        <span class="cp-card-tag">${esc(label)}</span>
        <h3>${esc(page.title)}</h3>
        <p>${esc(page.tagline)}</p>
        <div class="cp-card-foot">
          <span class="cp-level" data-level="${esc(page.level)}"><i></i>${esc(page.level)}</span>
          <span class="cp-card-link">View track ${ARROW}</span>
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
      <div class="cp-stat"><strong>1,048</strong><span>Certifications</span></div>
      <div class="cp-stat"><strong>262</strong><span>Roles covered</span></div>
      <div class="cp-stat"><strong>12</strong><span>Domains</span></div>
      <div class="cp-stat"><strong>4</strong><span>Levels per role</span></div>
    </div></div>`;
}

function levelsSection(cream = false) {
  const levels = [
    ['Foundation', 'AI literacy', 'Start with the concepts, safety and everyday prompting every role needs.'],
    ['Practitioner', 'Applied AI', 'Apply AI to real workflows and prove the time and quality gained.'],
    ['Strategist', 'AI strategy & systems', 'Design systems, govern risk and lead adoption across a team.'],
    ['Executive', 'Leadership & governance', 'Set direction, allocate investment and own AI outcomes at the top.']
  ];
  return `<section class="cp-section${cream ? ' cp-section--cream' : ''}" id="levels">
    <div class="container">
      <div class="cp-head">
        <span class="cp-eyebrow">Four levels</span>
        <h2 class="cp-h2">Start where you are. <em>Grow when you're ready.</em></h2>
        <p class="cp-sub">Every role track runs from Foundation to Executive, so the credential grows with your responsibility.</p>
      </div>
      <div class="cp-levels">
        ${levels.map(([name, label, text]) => `<div class="cp-level-card" style="--tone:${name === 'Foundation' ? '#D9C58A' : name === 'Practitioner' ? '#7fb4ff' : name === 'Strategist' ? '#A8831F' : '#6B5210'}">
          <small>${esc(label)}</small><h3>${esc(name)}</h3><p>${esc(text)}</p>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function stepsSection(cream = true) {
  const steps = [
    ['Choose your track', 'Pick the certification that matches the role and outcome you want.'],
    ['Enrol and learn', 'Work through applied modules at your own pace or with a training partner.'],
    ['Build the proof', 'Complete hands-on activities and a role-based capstone, not just quizzes.'],
    ['Take the exam', 'Sit a proctored assessment that tests applied judgement.'],
    ['Get certified', 'Earn a verifiable digital credential you can share with employers.']
  ];
  return `<section class="cp-section${cream ? ' cp-section--cream' : ''}" id="how-it-works">
    <div class="container">
      <div class="cp-head">
        <span class="cp-eyebrow">How it works</span>
        <h2 class="cp-h2">A clear path from <em>skill to signal.</em></h2>
        <p class="cp-sub">Five steps. No vague workshops, no attendance-only certificates.</p>
      </div>
      <div class="cp-steps">
        ${steps.map(([title, text], i) => `<div class="cp-step">
          <div class="cp-step-num">${i + 1}</div>
          <div><h3>${esc(title)}</h3><p>${esc(text)}</p></div>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function benefitsSection(domain) {
  return `<section class="cp-section" id="benefits">
    <div class="container">
      <div class="cp-head">
        <span class="cp-eyebrow">Why it matters</span>
        <h2 class="cp-h2">What changes when your team <em>can actually use AI.</em></h2>
        <p class="cp-sub">${esc(domain.lede)}</p>
      </div>
      <div class="cp-benefits">
        ${domain.benefits.map(([title, text]) => `<div class="cp-benefit">
          <span class="cp-benefit-icon">${CHECK}</span>
          <div><h3>${esc(title)}</h3><p>${esc(text)}</p></div>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

const QUOTES = [
  ['“I stopped saying I use AI and started proving what I can build with it. The CERT+ pathway gave my work a language hiring managers understand.”', 'Nkosana M.', 'Financial Analyst', 'NM'],
  ['“The role-based structure is what sold me. It was not a generic course; it mapped AI directly onto the security work I already do.”', 'Baskar M.', 'Cybersecurity Lead', 'BM'],
  ['“Our whole L&D team took the Foundation tier first. Now 40 managers are building AI workflows instead of writing prompts into the void.”', 'Priya R.', 'Head of L&D', 'PR']
];

function quotesSection() {
  return `<section class="cp-section" id="stories">
    <div class="container">
      <div class="cp-head">
        <span class="cp-eyebrow">Loved by learners and leaders</span>
        <h2 class="cp-h2">Proof, from people <em>who passed.</em></h2>
        <p class="cp-sub">Hear it from learners, teams and partners across every region.</p>
      </div>
      <div class="cp-quotes">
        ${QUOTES.map(([quote, name, role, av]) => `<figure class="cp-quote">
          <span class="cp-quote-mark" aria-hidden="true">“</span>
          <blockquote><p>${esc(quote.replace(/[“”]/g, ''))}</p></blockquote>
          <figcaption class="cp-quote-who"><span class="cp-avatar">${esc(av)}</span><span><strong>${esc(name)}</strong><span>${esc(role)}</span></span></figcaption>
        </figure>`).join('')}
      </div>
    </div>
  </section>`;
}

function relatedSection(domain) {
  return `<section class="cp-section cp-section--cream" id="related">
    <div class="container">
      <div class="cp-head">
        <span class="cp-eyebrow">Keep exploring</span>
        <h2 class="cp-h2">Related <em>domains.</em></h2>
      </div>
      <div class="cp-related">
        ${domain.related.map(slug => `<a href="/cert-plus/certifications/${slug}/">${esc(domainOf(slug).name)}</a>`).join('')}
        <a href="/cert-plus/certifications/">All certifications</a>
        <a href="/cert-plus/roles/">Browse by role</a>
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
            <span class="cp-eyebrow">Certifications</span>
            <h1 class="cp-title">Every role is becoming <em>an AI role.</em></h1>
            <p class="cp-lede">1,048 role-based AI certifications across 32 industries and 262 roles. Pick a domain, choose your role, and start at the level that matches the work you do now.</p>
            <div class="cp-actions">
              <a class="btn btn-primary" href="#directory">Browse the catalog</a>
              <a class="btn btn-primary-outline" href="/cert-plus/roles/">Browse by role</a>
            </div>
            <div class="cp-hero-stats">
              <span class="cp-hero-stat"><strong>12</strong> domains</span>
              <span class="cp-hero-stat"><strong>4</strong> levels</span>
              <span class="cp-hero-stat"><strong>1</strong> verifiable credential</span>
            </div>
          </div>
          <div class="cp-hero-art" aria-hidden="true">
            <div class="cp-hero-ring"></div>
            ${seal('CP', 'Practitioner', 'cp-seal--xl')}
            <span class="cp-chip cp-chip--tl">${CHECK}<span><strong>1,048</strong> certifications</span></span>
            <span class="cp-chip cp-chip--tr">${CHECK}<span>32 industries</span></span>
            <span class="cp-chip cp-chip--bl">${CHECK}<span>Role-based</span></span>
            <span class="cp-chip cp-chip--br">${CHECK}<span>Verifiable</span></span>
          </div>
        </div>
      </div>
    </section>
    ${statsBand()}
    <section class="cp-section" id="directory">
      <div class="container">
        <div class="cp-head">
          <span class="cp-eyebrow">The catalog</span>
          <h2 class="cp-h2">Find the credential that fits <em>your role.</em></h2>
          <p class="cp-sub">Browse our flagship role tracks. Every role in the full catalog follows the same four-level structure.</p>
        </div>
        <div class="cp-filters">
          <label class="cp-search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input type="search" placeholder="Search by role, domain or level" aria-label="Search certifications" data-cp-search />
          </label>
          <div class="cp-filter-group" role="group" aria-label="Filter by domain">
            <button class="cp-filter on" data-cp-filter="all" type="button">All</button>
            ${DOMAINS.map(d => `<button class="cp-filter" data-cp-filter="${d.slug}" type="button">${esc(d.short)}</button>`).join('')}
          </div>
        </div>
        <p class="cp-results-note"><span data-cp-count>${PAGES.length} role tracks</span> · four levels each</p>
        <div class="cp-grid" data-cp-grid>
          ${PAGES.map(p => certCard(p)).join('')}
        </div>
        <div class="cp-empty" data-cp-empty>No certifications match that search. Try a role, domain or level.</div>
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
    ${stepsSection()}
    ${darkCta('Not sure which one fits?<br><em>We will help.</em>', 'Tell us your role and goal. We will point you to the right certification and level.', ['Talk to a mentor', '/cert-plus/contact-us/'], ['View role tracks', '/cert-plus/roles/'])}
  `;
  return shell('Certifications | TCC CERT+', 'Browse 1,048 role-based AI certifications across 32 industries and 12 domains. Foundation to Executive, built by The Coding Company.', 'https://thecodingcompany.io/cert-plus/certifications/', body);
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
            <span class="cp-eyebrow">${esc(domain.name)}</span>
            <h1 class="cp-title">${esc(domain.name)} <em>Certifications.</em></h1>
            <p class="cp-lede">${esc(domain.lede)}</p>
            <div class="cp-actions">
              <a class="btn btn-primary" href="#certifications">Browse certifications</a>
              <a class="btn btn-primary-outline" href="/cert-plus/find-a-training-partner/">Find a training partner</a>
            </div>
            <div class="cp-hero-stats">
              <span class="cp-hero-stat"><strong>${count}</strong> role ${count === 1 ? 'track' : 'tracks'}</span>
              <span class="cp-hero-stat"><strong>${count * 4}</strong> certifications</span>
              <span class="cp-hero-stat"><strong>4</strong> levels</span>
            </div>
          </div>
          <div class="cp-hero-art" aria-hidden="true">
            <div class="cp-hero-ring"></div>
            ${seal(domain.initials, 'Practitioner', 'cp-seal--xl')}
            <span class="cp-chip cp-chip--tl">${CHECK}<span>${count} role ${count === 1 ? 'track' : 'tracks'}</span></span>
            <span class="cp-chip cp-chip--tr">${CHECK}<span>Foundation to Executive</span></span>
            <span class="cp-chip cp-chip--bl">${CHECK}<span>Applied assessment</span></span>
            <span class="cp-chip cp-chip--br">${CHECK}<span>Verifiable badge</span></span>
          </div>
        </div>
      </div>
    </section>
    <section class="cp-section" id="certifications">
      <div class="container">
        <div class="cp-head">
          <span class="cp-eyebrow">Choose your certification</span>
          <h2 class="cp-h2">${esc(domain.name)} <em>role tracks.</em></h2>
          <p class="cp-sub">${esc(domain.lede)}</p>
        </div>
        <div class="cp-grid">
          ${cards.map(p => certCard(p, { label: domain.name, filterDomain: domain.slug })).join('')}
        </div>
      </div>
    </section>
    ${levelsSection(true)}
    ${stepsSection(false)}
    ${benefitsSection(domain)}
    ${quotesSection()}
    ${relatedSection(domain)}
    ${darkCta(`Get certified in <em>${esc(domain.short)}.</em>`, 'Pick the role that matches your work and start at the right level.', ['Browse all certifications', '/cert-plus/certifications/'], ['Talk to a mentor', '/cert-plus/contact-us/'])}
  `;
  return shell(`${domain.name} Certifications | TCC CERT+`, `${domain.lede} Explore ${count} role tracks across Foundation, Practitioner, Strategist and Executive levels.`, `https://thecodingcompany.io/cert-plus/certifications/${domain.slug}/`, body);
}

/* ------------------------------------------------------------------ detail */

function jobIcon(i) {
  const icons = [
    '<path d="M4 20V9l8-4 8 4v11"/><path d="M9 20v-6h6v6"/>',
    '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    '<path d="M4 18V6h16v12"/><path d="M8 18v-5h8v5"/>',
    '<path d="m4 16 5-5 4 4 7-7"/><path d="M14 8h6v6"/>',
    '<path d="M12 3v18"/><path d="M5 8h14"/><path d="M7 21h10"/>'
  ];
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[i % icons.length]}</svg>`;
}

function buildDetail(page) {
  const d = page.detail;
  const domain = domainOf(page.cat);
  const related = page.cat === 'executive'
    ? ['ai-executive', 'chief-ai-officer', 'ai-board-director'].map(s => PAGE_BY_SLUG.get(s)).filter(p => p && p.slug !== page.slug).slice(0, 3)
    : page.cat === 'healthcare'
      ? ['ai-healthcare-practitioner', 'ai-doctor', 'ai-nurse', 'ai-healthcare-administrator'].map(s => PAGE_BY_SLUG.get(s)).filter(p => p && p.slug !== page.slug).slice(0, 3)
      : domain.cards.map(s => PAGE_BY_SLUG.get(s)).filter(p => p && p.slug !== page.slug).slice(0, 3);
  const relatedFilled = related.length ? related : PAGES.filter(p => p.slug !== page.slug).slice(0, 3);
  const bullets = [
    `Built around real ${page.role} workflows, not generic AI theory`,
    `${page.level} level · ${d.hours} of applied study and a role-based capstone`,
    'Verifiable digital credential you can share with employers and partners'
  ];
  const why = [
    ['Role-based, not generic', 'Every module is applied to the decisions this role actually makes.'],
    ['Assessment with teeth', 'Scenario-driven questions and a capstone, not a vocabulary quiz.'],
    ['Proof employers can check', 'A digital credential with a clear level and assessment standard.'],
    ['Stackable by design', `Start at Foundation and progress to Executive without changing tracks.`]
  ];
  const jobList = (d.jobs || []).slice(0, 6);
  const faqs = [
    ['Who is this certification for?', d.who],
    ['Do I need prior AI experience?', page.level === 'Foundation' ? 'No. The Foundation level assumes no technical background — only a willingness to use AI in your work.' : `The ${page.level} level assumes you are already comfortable with everyday AI use. We recommend starting at Foundation if the tools are new to you.`],
    ['How is the credential verified?', 'You receive a shareable digital credential with a unique record that employers, training partners and procurement teams can verify.'],
    ['What does the exam cover?', `The exam samples the five modules in this track: ${d.modules.join('; ')}.`],
    ['How long does it take?', `Most learners complete the guided content in ${d.hours}, then schedule the exam when they feel ready.`],
    ['Can my employer buy this for a team?', 'Yes. Teams can be enrolled together with manager reporting, cohort support and an invoice-based purchase. Talk to us for a group plan.']
  ];

  const body = `
    <section class="cp-dhero">
      <div class="container">
        <nav class="cp-crumb" aria-label="Breadcrumb"><a href="/cert-plus/">Home</a><span>/</span><a href="/cert-plus/certifications/">Certifications</a><span>/</span><a href="/cert-plus/certifications/${page.cat}/">${esc(domain.name)}</a><span>/</span><span aria-current="page">${esc(page.title)}</span></nav>
        <div class="cp-dhero-grid">
          <div>
            <div class="cp-code"><span>${esc(page.code)}</span> ${esc(page.level)} track</div>
            <h1>${esc(page.title)} <em>Certification.</em></h1>
            <p class="cp-dtag">${esc(page.tagline)}</p>
            <ul class="cp-bullets">${bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
            <div class="cp-langs"><strong>Available in:</strong> <span class="cp-lang">English</span><span class="cp-lang">Self-paced</span><span class="cp-lang">Instructor-led</span></div>
            <div class="cp-actions">
              <a class="btn btn-primary" href="/cert-plus/contact-us/">Enrol now</a>
              <a class="btn btn-primary-outline" href="/cert-plus/find-a-training-partner/">Find a training partner</a>
            </div>
            <span class="cp-share"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/></svg> Share this certification</span>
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
        <div class="cp-tabs-inner" role="tablist" aria-label="Certification sections">
          <button class="cp-tab on" type="button" role="tab" aria-selected="true" data-cp-tab="overview">Overview</button>
          <button class="cp-tab" type="button" role="tab" aria-selected="false" data-cp-tab="opportunities">Opportunities</button>
          <button class="cp-tab" type="button" role="tab" aria-selected="false" data-cp-tab="modules">What you'll learn</button>
          <button class="cp-tab" type="button" role="tab" aria-selected="false" data-cp-tab="exam">Exam &amp; format</button>
          <button class="cp-tab" type="button" role="tab" aria-selected="false" data-cp-tab="faqs">FAQs</button>
        </div>
      </div>
    </div>
    <section class="cp-dsection" id="overview">
      <div class="container">
        <div class="cp-dhead"><h2>Why this certification <em>matters.</em></h2><p>A ${esc(page.level)}-level credential for professionals in ${esc(page.role)} roles who need AI to change the work, not just the conversation.</p></div>
        <div class="cp-dsplit">
          <div class="cp-prose">
            <p>${esc(d.blurb)} This track translates that change into a practical standard for work in this role.</p>
            <p>At ${esc(page.level)} level, the certification validates your command of ${esc(d.validates)}. You will work through applied modules, build a role-based capstone and sit a proctored exam that tests judgement rather than recall.</p>
            <p>It is not a tool tutorial. The assessment asks you to choose the right approach, explain the trade-offs and show evidence that the output is fit for use.</p>
            <table class="cp-glance">
              <tbody>
                <tr><th>Programme</th><td>${esc(page.title)}</td></tr>
                <tr><th>Level</th><td>${esc(page.level)} — ${esc(d.tierLabel)}</td></tr>
                <tr><th>Included</th><td>Self-paced course + official exam + digital badge</td></tr>
                <tr><th>Duration</th><td>${esc(d.hours)}</td></tr>
                <tr><th>Prerequisites</th><td>${esc(d.who)}</td></tr>
                <tr><th>Exam</th><td>50 questions · 70% pass · 90 minutes</td></tr>
                <tr><th>Delivery</th><td>Online proctored exam + applied projects</td></tr>
                <tr><th>Outcome</th><td>Verifiable credential + proof of work</td></tr>
              </tbody>
            </table>
          </div>
          <div>
            <div class="cp-why">
              ${why.map(([t, x]) => `<div class="cp-why-item"><strong>${esc(t)}</strong><p>${esc(x)}</p></div>`).join('')}
            </div>
            <div class="cp-format" style="margin-top:18px">
              <span class="cp-format-tag">Career signal</span>
              <h3>${esc(d.companies.slice(0, 3).join(' · '))}</h3>
              <p style="font-size:13px;line-height:1.65;color:var(--cp-muted);margin:8px 0 16px">Teams hiring for this capability include the organisations above. Typical pay band for the role sits at ₹${d.pay.inr[0]}–${d.pay.inr[1]} lakh or $${d.pay.usd[0]}–${d.pay.usd[1]}k, depending on market and experience.</p>
              <a class="cp-card-link" href="/cert-plus/roles/">Compare role tracks ${ARROW}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="cp-dsection cp-dsection--tint" id="opportunities">
      <div class="container">
        <div class="cp-dhead"><h2>Who should enrol — <em>and where it leads.</em></h2><p>Built for people doing the work today, and for the next role they want.</p></div>
        <div class="cp-dsplit">
          <div>
            <h3 style="font-size:20px;margin:0 0 10px">Who should enrol</h3>
            <div class="cp-who-list">
              <div class="cp-who-item">${esc(d.who)}</div>
              <div class="cp-who-item">Professionals moving into ${esc(page.role)} roles who need a credible AI credential.</div>
              <div class="cp-who-item">Managers responsible for AI quality, risk and adoption in this domain.</div>
              <div class="cp-who-item">Teams standardising how AI is used across a function or business unit.</div>
            </div>
          </div>
          <div class="cp-jobs">
            ${jobList.map((job, i) => `<div class="cp-job"><span class="cp-job-icon">${jobIcon(i)}</span><strong>${esc(job)}</strong><span>Adjacent role</span></div>`).join('')}
          </div>
        </div>
      </div>
    </section>
    <section class="cp-dsection" id="modules">
      <div class="container">
        <div class="cp-dhead"><h2>What you'll <em>learn.</em></h2><p>Five applied modules, a role-based capstone and the evidence to defend your decisions.</p></div>
        <div class="cp-outcomes">
          ${d.outcomes.map((o, i) => `<div class="cp-outcome"><b>${i + 1}</b><span>${esc(o)}</span></div>`).join('')}
        </div>
        <div class="cp-modules" style="margin-top:24px">
          ${d.modules.map((m, i) => `<details class="cp-module"${i === 0 ? ' open' : ''}>
            <summary><span class="cp-module-num"></span>${esc(m)}</summary>
            <div class="cp-module-body">Hands-on lessons, worked examples and a short applied activity. You will use the module on a real workflow in this role and bring the result into your capstone.</div>
          </details>`).join('')}
        </div>
      </div>
    </section>
    <section class="cp-dsection cp-dsection--tint" id="exam">
      <div class="container">
        <div class="cp-dhead"><h2>Exam and <em>learning format.</em></h2><p>A proctored, scenario-based assessment with flexible study options.</p></div>
        <div class="cp-exam">
          <div class="cp-exam-card"><small>Duration</small><strong>90 minutes</strong></div>
          <div class="cp-exam-card"><small>Passing score</small><strong>70% (35/50)</strong></div>
          <div class="cp-exam-card"><small>Format</small><strong>50 scenario questions</strong></div>
          <div class="cp-exam-card"><small>Delivery</small><strong>Online proctored</strong></div>
        </div>
        <div class="cp-dsplit">
          <div>
            <h3 style="font-size:20px;margin:0 0 14px">Exam blueprint</h3>
            <div class="cp-blueprint">
              ${d.modules.map(m => `<div class="cp-blue-row"><span>${esc(m)}</span><span>20%</span><span class="cp-blue-bar"><i style="--w:20%"></i></span></div>`).join('')}
            </div>
          </div>
          <div>
            <h3 style="font-size:20px;margin:0 0 14px">What's included</h3>
            <div class="cp-format">
              <span class="cp-format-tag">One-year access</span>
              <ul>
                <li>High-quality video lessons, e-book and audio</li>
                <li>AI mentor guidance and module quizzes</li>
                <li>Official proctored exam with one free retake</li>
                <li>Study guide and digital credential</li>
              </ul>
            </div>
          </div>
        </div>
        <div class="cp-formats" style="margin-top:18px">
          <div class="cp-format">
            <span class="cp-format-tag">Self-paced online</span>
            <h3>Learn on your schedule</h3>
            <ul><li>${esc(d.hours)} of on-demand lessons</li><li>Modular quizzes to track progress</li><li>Access on tablet and phone</li></ul>
            <a class="btn btn-primary-outline" href="/cert-plus/contact-us/">Enrol self-paced</a>
          </div>
          <div class="cp-format">
            <span class="cp-format-tag">Instructor-led</span>
            <h3>Learn with a cohort</h3>
            <ul><li>Live sessions with a certified trainer</li><li>Team discussions and peer review</li><li>Scheduled exam at the end of the cohort</li></ul>
            <a class="btn btn-primary-outline" href="/cert-plus/find-a-training-partner/">Find a partner</a>
          </div>
        </div>
      </div>
    </section>
    <section class="cp-dsection" id="faqs">
      <div class="container">
        <div class="cp-dhead"><h2>Frequently asked <em>questions.</em></h2><p>Everything you need before you start this track.</p></div>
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
        <div class="cp-head"><span class="cp-eyebrow">Keep going</span><h2 class="cp-h2">Recommended <em>next.</em></h2></div>
        <div class="cp-rec-grid">
          ${relatedFilled.map(p => `<a class="cp-rec" href="${p.href}">${seal(p.initials, p.level, 'cp-seal--sm')}<span><strong>${esc(p.title)}</strong><span>${esc(p.level)} · ${esc(domainOf(p.cat).short)}</span></span></a>`).join('')}
          <a class="cp-rec" href="/cert-plus/certifications/">${seal('CP', 'Practitioner', 'cp-seal--sm')}<span><strong>All certifications</strong><span>Browse the full catalog</span></span></a>
        </div>
      </div>
    </section>
    ${darkCta(`Ready to earn your <em>${esc(page.title)}</em> credential?`, 'Start at the right level and turn your AI skill into proof.', ['Enrol now', '/cert-plus/contact-us/'], ['See all certifications', '/cert-plus/certifications/'])}
  `;
  return shell(`${page.title} Certification | TCC CERT+`, `${page.tagline} ${page.level} level, ${d.hours}, online proctored exam and a verifiable digital credential.`, `https://thecodingcompany.io/cert-plus/certifications/${page.cat}/${page.slug}/`, body);
}

/* ------------------------------------------------------------------ write */

function write(file, html) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, 'utf8');
}

write(path.join(OUT, 'index.html'), buildIndex());
for (const domain of DOMAINS) {
  write(path.join(OUT, domain.slug, 'index.html'), buildCategory(domain));
}
for (const page of PAGES) {
  write(path.join(OUT, page.cat, page.slug, 'index.html'), buildDetail(page));
}

/* Keep the CERT+ sitemap in sync (idempotent, alphabetical). */
const SITEMAP = path.join(PUBLIC, 'cert-plus/sitemap.xml');
const BASE = 'https://thecodingcompany.io';
const certUrls = [
  `${BASE}/cert-plus/certifications/`,
  ...DOMAINS.map(d => `${BASE}/cert-plus/certifications/${d.slug}/`),
  ...PAGES.map(p => BASE + p.href)
];
if (fs.existsSync(SITEMAP)) {
  const xml = fs.readFileSync(SITEMAP, 'utf8');
  const locs = new Set((xml.match(/<loc>[^<]+<\/loc>/g) || []).map(t => t.slice(5, -6)));
  const certPrefix = `${BASE}/cert-plus/certifications/`;
  const keep = new Set(certUrls);
  for (const loc of [...locs]) {
    if (loc.startsWith(certPrefix) && !keep.has(loc)) locs.delete(loc);
  }
  certUrls.forEach(u => locs.add(u));
  const body = [...locs].sort().map(u => `  <url><loc>${u}</loc></url>`).join('\n');
  fs.writeFileSync(SITEMAP, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`, 'utf8');
}

console.log('Wrote certification directory:', path.relative(ROOT, path.join(OUT, 'index.html')));
console.log('Categories:', DOMAINS.length);
console.log('Detail pages:', PAGES.length);
console.log('Sitemap URLs:', certUrls.length, 'certification entries synced');
