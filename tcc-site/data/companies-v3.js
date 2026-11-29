/* ============================================================================
 * TCC PREP+ — company data, v3
 * ---------------------------------------------------------------------------
 * This is the source of truth for the published company section. It wraps the
 * original company roster in a typed schema so that a fact can only be shown
 * as published when it carries a source and a verification date.
 *
 * Nothing in this file claims to be an official company rule. The research
 * pass has not verified official sources for the 71 records, so every
 * employer fact is `not published` and the generator renders that label.
 * What remains are original TCC practice materials: our own questions, our
 * own round plans and our own study guidance.
 * ==========================================================================*/

'use strict';

const { COMPANIES } = require('./companies-full.js');
const { buildPaper, roundPlan, YEARS } = require('./prep-papers-v2.js');

const SCHEMA_VERSION = 3;
const NOT_PUBLISHED = 'not published';

const SOURCE_CATALOG = Object.freeze({});

function plural(n, one, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

function joinList(items) {
  if (items.length <= 1) return items[0] || '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function practiceYearsFor(company) {
  return YEARS.map((year) => {
    const paper = buildPaper(company.id, year);
    return {
      year,
      label: `TCC original practice paper · ${year} edition`,
      basis: 'Original TCC questions written to a general practice pattern',
      rounds: paper.rounds.map((round) => ({
        kind: round.kind,
        name: round.name,
        questionCount: round.sections
          ? round.sections.reduce((n, section) => n + section.questions.length, 0)
          : round.problems.length,
        generatedMinutes: round.minutes
      }))
    };
  });
}

function topicTagsFor(company) {
  const paper = buildPaper(company.id, YEARS[0]);
  const counts = new Map();
  paper.rounds.forEach((round) => {
    if (!round.sections) return;
    round.sections.forEach((section) => {
      section.questions.forEach((question) => {
        const topic = question.topic || section.topic || section.name;
        counts.set(topic, (counts.get(topic) || 0) + 1);
      });
    });
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([name, questions]) => ({ name, questions }));
}

function practiceFocusFor(companyName, years, topics) {
  const first = years[0];
  const names = first.rounds.map((round) => round.name);
  const mcq = first.rounds
    .filter((round) => round.kind !== 'code')
    .reduce((n, round) => n + round.questionCount, 0);
  const code = first.rounds
    .filter((round) => round.kind === 'code')
    .reduce((n, round) => n + round.questionCount, 0);
  const tasks = [plural(mcq, 'multiple-choice task')];
  if (code) tasks.push(plural(code, 'coding problem'));
  const groups = topics.map((t) => `${t.name} (${t.questions})`);
  return `The ${first.year} ${companyName} TCC practice edition has ${joinList(tasks)} across ${joinList(names)}. Its question groups are ${joinList(groups)}.`;
}

function notPublished(note) {
  return { status: NOT_PUBLISHED, note, lastVerified: null, sources: [] };
}

const COMPANIES_V3 = COMPANIES.map((company) => {
  const years = practiceYearsFor(company);
  const kinds = roundPlan(company.id);
  const topics = topicTagsFor(company);

  return {
    id: company.id,
    name: company.name,
    sector: company.sector,
    aliases: [],
    tint: company.tint,
    mark: company.mark,
    schemaVersion: SCHEMA_VERSION,

    logo: {
      file: company.logoFile,
      alt: company.name,
      usage: 'nominative identification; TCC is unaffiliated and no endorsement is implied',
      evidenceSourceId: null,
      evidenceLastVerified: null
    },

    official: {
      careersUrl: null,
      lastVerified: null,
      sources: []
    },

    facts: {
      roles: notPublished('No official role list has been verified for this page.'),
      salary: notPublished('No official salary or CTC figure has been verified for this page.'),
      eligibility: notPublished('No official eligibility rule has been verified for this page.'),
      registration: notPublished('No official registration notice has been verified for this page.'),
      reportedProcess: notPublished('No official hiring-process notice has been verified for this page.'),
      syllabus: notPublished('No official syllabus has been verified for this page.'),
      dates: notPublished('No official exam date has been verified for this page.'),
      interviewQuestions: notPublished('No company-specific interview questions have been verified for this page.')
    },

    practice: {
      years,
      roundKinds: kinds,
      disclaimer: `Original TCC questions written to a general practice pattern, not transcribed ${company.name} material. Unaffiliated with ${company.name}; no endorsement is implied.`
    },

    content: {
      focus: practiceFocusFor(company.name, years, topics),
      topics,
      preparationNote: null,
      interviewQuestions: [],
      interviewExperiences: []
    },

    seo: {
      title: null,
      description: null,
      ogImage: `/assets/img/og/companies/${company.id}.svg`,
      faq: []
    }
  };
});

function validateCompaniesV3() {
  const errors = [];
  const ids = new Set();

  if (COMPANIES_V3.length !== COMPANIES.length) {
    errors.push(`expected ${COMPANIES.length} companies, got ${COMPANIES_V3.length}`);
  }

  for (const company of COMPANIES_V3) {
    if (ids.has(company.id)) errors.push(`${company.id}: duplicate id`);
    ids.add(company.id);

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(company.id)) {
      errors.push(`${company.id}: invalid slug`);
    }
    if (!company.name || !company.sector) errors.push(`${company.id}: missing name or sector`);
    if (!company.logo.file || company.logo.alt !== company.name) {
      errors.push(`${company.id}: logo metadata is incomplete`);
    }

    for (const [factName, fact] of Object.entries(company.facts)) {
      if (![NOT_PUBLISHED, 'published'].includes(fact.status)) {
        errors.push(`${company.id}.${factName}: unknown status ${fact.status}`);
      }
      if (fact.status === NOT_PUBLISHED) {
        if (fact.lastVerified !== null) errors.push(`${company.id}.${factName}: unverified fact has a date`);
        if (!fact.sources || fact.sources.length) errors.push(`${company.id}.${factName}: unverified fact has sources`);
        continue;
      }
      if (!fact.lastVerified || !/^\d{4}-\d{2}-\d{2}$/.test(fact.lastVerified)) {
        errors.push(`${company.id}.${factName}: published fact needs an ISO lastVerified date`);
      }
      if (!fact.sources || !fact.sources.length) {
        errors.push(`${company.id}.${factName}: published fact needs a source`);
      }
      for (const sourceId of fact.sources || []) {
        if (!SOURCE_CATALOG[sourceId]) errors.push(`${company.id}.${factName}: unknown source ${sourceId}`);
      }
    }

    if (company.official.lastVerified !== null) {
      errors.push(`${company.id}: official links must stay unverified until checked`);
    }
    if (company.official.sources.length) errors.push(`${company.id}: official sources must stay empty until checked`);

    if (!company.practice.years.length) errors.push(`${company.id}: no practice years`);
    for (const year of company.practice.years) {
      if (!YEARS.includes(year.year)) errors.push(`${company.id}: unexpected year ${year.year}`);
      if (year.year !== Number(year.label.match(/(\d{4})/)[1])) {
        errors.push(`${company.id}: practice label and year disagree`);
      }
      if (!year.rounds.length) errors.push(`${company.id}/${year.year}: no practice rounds`);
      for (const round of year.rounds) {
        if (!['apt', 'tech', 'code'].includes(round.kind)) {
          errors.push(`${company.id}/${year.year}: unknown round kind ${round.kind}`);
        }
        if (!round.questionCount) errors.push(`${company.id}/${year.year}: empty ${round.name}`);
      }
    }

    const flat = JSON.stringify(company);
    for (const banned of ['Previous Year Papers', 'cohort', 'batch of', 'graduates in', 'hire most', 'typically clears']) {
      if (flat.toLowerCase().includes(banned.toLowerCase())) {
        errors.push(`${company.id}: banned phrase "${banned}"`);
      }
    }
    if (company.content.interviewExperiences.length) {
      errors.push(`${company.id}: interview experiences require consent and moderation`);
    }
  }

  for (const [sourceId, source] of Object.entries(SOURCE_CATALOG)) {
    if (!/^https:\/\//.test(source.url || '')) errors.push(`source ${sourceId}: URL must be https`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(source.retrievedAt || '')) {
      errors.push(`source ${sourceId}: retrievedAt must be an ISO date`);
    }
  }

  return errors;
}

module.exports = {
  SCHEMA_VERSION,
  NOT_PUBLISHED,
  SOURCE_CATALOG,
  COMPANIES_V3,
  validateCompaniesV3
};

if (require.main === module) {
  const errors = validateCompaniesV3();
  if (errors.length) {
    console.error(`companies-v3 validation failed (${errors.length}):`);
    errors.forEach((error) => console.error(' -', error));
    process.exit(1);
  }
  console.log(`companies-v3 ok — ${COMPANIES_V3.length} companies, ${COMPANIES_V3.length * YEARS.length} practice editions`);
}
