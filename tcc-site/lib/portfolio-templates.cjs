/* TCC Resume -> Portfolio template catalog.
 * Original TCC designs: 21 layout presets, 10 palettes and mix-and-match
 * section styles. Shared by production APIs, local dev, renderer and builder UI.
 * No third-party template code, images or copy. */
'use strict';

const SECTION_OPTIONS = {
  hero: ['interactive-boxes', 'spotlight', 'shiny-text', 'floating-shapes', 'animated-border', 'falling-snow'],
  about: ['simple', 'split', 'modern', 'cards'],
  experience: ['cards', 'list', 'accordion', 'detailed', 'timeline', 'chain'],
  projects: ['grid', 'carousel', 'masonry', 'featured', 'minimal', 'showcase'],
  skills: ['bars', 'tags', 'circular', 'categories', 'grid', 'minimal'],
  skillsDisplay: ['hero', 'separate'],
  contact: ['simple', 'split', 'card', 'floating', 'minimal', 'modern'],
};

const PALETTES = [
  { id: 'amber', name: 'Amber', accent: '#CFA935', accent2: '#F4D888', bg: '#070604', bg2: '#100c06', surface: '#151109', ink: '#fffaf0', muted: '#c9bba0', line: 'rgba(207,169,53,0.22)' },
  { id: 'blue', name: 'Blue', accent: '#6ea8ff', accent2: '#a9cbff', bg: '#060912', bg2: '#0b1220', surface: '#111a2c', ink: '#f3f7ff', muted: '#a7b6d0', line: 'rgba(110,168,255,0.24)' },
  { id: 'purple', name: 'Purple', accent: '#a78bfa', accent2: '#cbb8ff', bg: '#0a0714', bg2: '#120c22', surface: '#1a1230', ink: '#f7f3ff', muted: '#b9acd4', line: 'rgba(167,139,250,0.24)' },
  { id: 'emerald', name: 'Emerald', accent: '#4ade80', accent2: '#9af0b8', bg: '#04100b', bg2: '#081a12', surface: '#0f261c', ink: '#f2fff7', muted: '#a4c9b3', line: 'rgba(74,222,128,0.22)' },
  { id: 'rose', name: 'Rose', accent: '#fb7185', accent2: '#ffb0bb', bg: '#110609', bg2: '#1c0b12', surface: '#2a121b', ink: '#fff4f6', muted: '#d3aeb6', line: 'rgba(251,113,133,0.24)' },
  { id: 'slate', name: 'Slate', accent: '#cbd5e1', accent2: '#eef2f7', bg: '#0a0c10', bg2: '#11151c', surface: '#181e28', ink: '#f5f8fc', muted: '#a9b3c2', line: 'rgba(203,213,225,0.2)' },
  { id: 'cyan', name: 'Cyan', accent: '#22d3ee', accent2: '#8be9f8', bg: '#051014', bg2: '#0a1a21', surface: '#10262f', ink: '#f0fcff', muted: '#9cc7d1', line: 'rgba(34,211,238,0.22)' },
  { id: 'indigo', name: 'Indigo', accent: '#818cf8', accent2: '#bcc2ff', bg: '#07081a', bg2: '#0d1030', surface: '#161b47', ink: '#f4f5ff', muted: '#aeb4d6', line: 'rgba(129,140,248,0.24)' },
  { id: 'orange', name: 'Orange', accent: '#fb923c', accent2: '#ffc58f', bg: '#110b05', bg2: '#1c1207', surface: '#2b1b0c', ink: '#fff8f0', muted: '#d3b79b', line: 'rgba(251,146,60,0.24)' },
  { id: 'teal', name: 'Teal', accent: '#2dd4bf', accent2: '#8ef0e3', bg: '#04100f', bg2: '#081b19', surface: '#0e2c29', ink: '#f0fffc', muted: '#9dcac3', line: 'rgba(45,212,191,0.22)' },
];

const TEMPLATES = [
  {
    id: 'ember', name: 'Ember', category: 'Classic', palette: 'rose',
    description: 'A spotlight introduction, terminal-style note and interactive experience cards.',
    config: { hero: 'spotlight', about: 'simple', experience: 'cards', projects: 'featured', skills: 'tags', skillsDisplay: 'separate', contact: 'floating' },
  },
  {
    id: 'frost', name: 'Frost', category: 'Classic', palette: 'cyan',
    description: 'Translucent panels, floating shapes and circular skill markers.',
    config: { hero: 'floating-shapes', about: 'split', experience: 'detailed', projects: 'masonry', skills: 'circular', skillsDisplay: 'separate', contact: 'floating' },
  },
  {
    id: 'aurora', name: 'Aurora', category: 'Bold', palette: 'purple',
    description: 'Flowing gradient light, a connected timeline and clean project cards.',
    config: { hero: 'floating-shapes', about: 'simple', experience: 'timeline', projects: 'grid', skills: 'tags', skillsDisplay: 'separate', contact: 'modern' },
  },
  {
    id: 'orbit', name: 'Orbit', category: 'Geometric', palette: 'blue',
    description: 'A structured tile hero, spacious showcase projects and accordion experience.',
    config: { hero: 'interactive-boxes', about: 'simple', experience: 'accordion', projects: 'showcase', skills: 'grid', skillsDisplay: 'separate', contact: 'simple' },
  },
  {
    id: 'noir', name: 'Noir', category: 'Cinematic', palette: 'slate',
    description: 'A light introduction with a shimmering headline and restrained dark sections.',
    config: { hero: 'shiny-text', about: 'split', experience: 'list', projects: 'minimal', skills: 'minimal', skillsDisplay: 'separate', contact: 'minimal' },
  },
  {
    id: 'cascade', name: 'Cascade', category: 'Bold', palette: 'blue',
    description: 'A soft snowfall hero, linked experience cards and a sliding project rail.',
    config: { hero: 'falling-snow', about: 'cards', experience: 'chain', projects: 'carousel', skills: 'circular', skillsDisplay: 'separate', contact: 'simple' },
  },
  {
    id: 'editorial', name: 'Editorial', category: 'Creatives', palette: 'amber',
    description: 'A magazine-style feature layout with serif headlines and generous rhythm.',
    config: { hero: 'spotlight', about: 'split', experience: 'detailed', projects: 'featured', skills: 'categories', skillsDisplay: 'separate', contact: 'split' },
  },
  {
    id: 'studio', name: 'Studio', category: 'Designers', palette: 'orange',
    description: 'A bold studio wall with framed projects and confident display type.',
    config: { hero: 'animated-border', about: 'cards', experience: 'cards', projects: 'masonry', skills: 'tags', skillsDisplay: 'hero', contact: 'card' },
  },
  {
    id: 'ledger', name: 'Ledger', category: 'Business', palette: 'emerald',
    description: 'A precise, tabular layout built for outcomes, numbers and clear timelines.',
    config: { hero: 'interactive-boxes', about: 'simple', experience: 'timeline', projects: 'grid', skills: 'bars', skillsDisplay: 'separate', contact: 'card' },
  },
  {
    id: 'aperture', name: 'Aperture', category: 'Creatives', palette: 'slate',
    description: 'A gallery-first composition with a focused vignette and visual project grid.',
    config: { hero: 'floating-shapes', about: 'split', experience: 'list', projects: 'masonry', skills: 'minimal', skillsDisplay: 'separate', contact: 'minimal' },
  },
  {
    id: 'form', name: 'Form', category: 'Designers', palette: 'amber',
    description: 'An architectural grid with sharp edges, structure and deliberate spacing.',
    config: { hero: 'animated-border', about: 'modern', experience: 'timeline', projects: 'showcase', skills: 'grid', skillsDisplay: 'separate', contact: 'split' },
  },
  {
    id: 'momentum', name: 'Momentum', category: 'Business', palette: 'rose',
    description: 'A forward-leaning hero with linked milestones and metric-friendly sections.',
    config: { hero: 'spotlight', about: 'cards', experience: 'chain', projects: 'featured', skills: 'bars', skillsDisplay: 'hero', contact: 'modern' },
  },
  {
    id: 'clarity', name: 'Clarity', category: 'Business', palette: 'teal',
    description: 'Quiet confidence: clear typography, simple sections and no visual noise.',
    config: { hero: 'shiny-text', about: 'simple', experience: 'list', projects: 'grid', skills: 'categories', skillsDisplay: 'separate', contact: 'simple' },
  },
  {
    id: 'terminal', name: 'Terminal', category: 'Developers', palette: 'emerald',
    description: 'A command-line inspired developer layout with monospace details.',
    config: { hero: 'interactive-boxes', about: 'split', experience: 'list', projects: 'minimal', skills: 'tags', skillsDisplay: 'separate', contact: 'minimal' },
  },
  {
    id: 'blueprint', name: 'Blueprint', category: 'Developers', palette: 'cyan',
    description: 'A drafting-table grid with measured lines and technical labels.',
    config: { hero: 'animated-border', about: 'split', experience: 'timeline', projects: 'grid', skills: 'grid', skillsDisplay: 'separate', contact: 'split' },
  },
  {
    id: 'canvas', name: 'Canvas', category: 'Designers', palette: 'indigo',
    description: 'Soft rounded surfaces and an airy showcase for product and design work.',
    config: { hero: 'floating-shapes', about: 'cards', experience: 'cards', projects: 'masonry', skills: 'tags', skillsDisplay: 'separate', contact: 'card' },
  },
  {
    id: 'executive', name: 'Executive', category: 'Business', palette: 'slate',
    description: 'A restrained leadership profile with wide margins and firm hierarchy.',
    config: { hero: 'spotlight', about: 'split', experience: 'timeline', projects: 'featured', skills: 'bars', skillsDisplay: 'separate', contact: 'card' },
  },
  {
    id: 'journal', name: 'Journal', category: 'Creatives', palette: 'rose',
    description: 'A personal editorial journal with italic serif accents and readable prose.',
    config: { hero: 'shiny-text', about: 'modern', experience: 'detailed', projects: 'grid', skills: 'tags', skillsDisplay: 'separate', contact: 'simple' },
  },
  {
    id: 'signal', name: 'Signal', category: 'Developers', palette: 'purple',
    description: 'A glowing developer dashboard with a measurable skill strip and linked work.',
    config: { hero: 'interactive-boxes', about: 'simple', experience: 'chain', projects: 'showcase', skills: 'bars', skillsDisplay: 'hero', contact: 'modern' },
  },
  {
    id: 'prism', name: 'Prism', category: 'Designers', palette: 'purple',
    description: 'Refracted color borders, glass cards and a vivid project gallery.',
    config: { hero: 'animated-border', about: 'cards', experience: 'cards', projects: 'masonry', skills: 'circular', skillsDisplay: 'hero', contact: 'floating' },
  },
  {
    id: 'spectrum', name: 'Spectrum', category: 'Creatives', palette: 'orange',
    description: 'A colorful portfolio with layered gradients and a sliding project rail.',
    config: { hero: 'floating-shapes', about: 'cards', experience: 'chain', projects: 'carousel', skills: 'categories', skillsDisplay: 'separate', contact: 'modern' },
  },
];

const DEFAULT_SETTINGS = {
  showCertificates: true,
  hideEmail: false,
  hidePhone: true,
  noindex: false,
  builtWithBadge: true,
};

const DEFAULT_TEMPLATE_ID = 'aurora';
const DEFAULT_PALETTE_ID = 'amber';

function findTemplate(id) {
  return TEMPLATES.find((t) => t.id === id) || TEMPLATES.find((t) => t.id === DEFAULT_TEMPLATE_ID);
}

function findPalette(id) {
  return PALETTES.find((p) => p.id === id) || PALETTES.find((p) => p.id === DEFAULT_PALETTE_ID);
}

function defaultConfig(templateId) {
  const template = findTemplate(templateId);
  return {
    templateId: template.id,
    colorPalette: template.palette,
    ...template.config,
    settings: { ...DEFAULT_SETTINGS },
  };
}

function bool(value, fallback) {
  if (value === true || value === false) return value;
  if (value === 'true' || value === '1' || value === 1) return true;
  if (value === 'false' || value === '0' || value === 0) return false;
  return fallback;
}

function pick(value, allowed, fallback) {
  const v = String(value == null ? '' : value).trim();
  return allowed.includes(v) ? v : fallback;
}

function sanitizeConfig(input) {
  const raw = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const template = findTemplate(raw.templateId);
  const palette = findPalette(raw.colorPalette || template.palette);
  const base = { ...template.config };
  const settingsRaw = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const settings = {};
  for (const [key, fallback] of Object.entries(DEFAULT_SETTINGS)) {
    settings[key] = bool(settingsRaw[key], fallback);
  }
  return {
    templateId: template.id,
    colorPalette: palette.id,
    hero: pick(raw.hero, SECTION_OPTIONS.hero, base.hero),
    about: pick(raw.about, SECTION_OPTIONS.about, base.about),
    experience: pick(raw.experience, SECTION_OPTIONS.experience, base.experience),
    projects: pick(raw.projects, SECTION_OPTIONS.projects, base.projects),
    skills: pick(raw.skills, SECTION_OPTIONS.skills, base.skills),
    skillsDisplay: pick(raw.skillsDisplay, SECTION_OPTIONS.skillsDisplay, base.skillsDisplay),
    contact: pick(raw.contact, SECTION_OPTIONS.contact, base.contact),
    settings,
  };
}

function publicMeta() {
  return {
    templates: TEMPLATES.map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      description: t.description,
      palette: t.palette,
      config: t.config,
    })),
    palettes: PALETTES.map((p) => ({ id: p.id, name: p.name, accent: p.accent, bg: p.bg })),
    sectionOptions: SECTION_OPTIONS,
    defaultTemplateId: DEFAULT_TEMPLATE_ID,
    defaultPaletteId: DEFAULT_PALETTE_ID,
    defaultSettings: DEFAULT_SETTINGS,
  };
}

module.exports = {
  SECTION_OPTIONS,
  PALETTES,
  TEMPLATES,
  DEFAULT_SETTINGS,
  DEFAULT_TEMPLATE_ID,
  DEFAULT_PALETTE_ID,
  findTemplate,
  findPalette,
  defaultConfig,
  sanitizeConfig,
  publicMeta,
};
