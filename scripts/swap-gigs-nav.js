#!/usr/bin/env node
/* ─────────────────────────────────────────────────────────────────────────
   scripts/swap-gigs-nav.js — RETIRED

   This one-off codemod replaced the old "Gigs" sidebar and bottom-nav links
   with "Prep+". The site now uses the canonical unified sidebar markup from
   scripts/tcc-sidebar.cjs (see scripts/unify-sidebar.mjs and the generators),
   which already ships Prep+ in the primary navigation and keeps Gigs under
   /placement/#gigs.

   It is deliberately a no-op so nobody can reintroduce the deprecated
   `.sidebar-link` markup or rewrite canonical navigation.
   ───────────────────────────────────────────────────────────────────────── */

'use strict';

console.log(
  'swap-gigs-nav.js is retired: navigation now comes from scripts/tcc-sidebar.cjs.'
);
