# NetComLearning SEO Pattern — TCC Gap & Backlink Plan

**Date:** 2026-12-27  
**Reference (structure only):** https://www.netcomlearning.com/  
**TCC site:** https://thecodingcompany.io/  
**Scope:** replicate SEO/content architecture patterns and legitimate backlink acquisition channels. Do **not** copy NetComLearning copy, claims, design, or use spam links.

## 1. What NetComLearning does (observed)

Public sitemap/robots pattern (`/sitemap.xml` index, fetched 2026-12-27):
- ~2,676 course pages (`courses-sitemap.xml`)
- 447 certification pages (`certifications-sitemap.xml`)
- 261 solution pages (`solutions-sitemap.xml`)
- 185 resource/article pages (`resources-sitemap.xml`)
- 124 case studies (`case-study-sitemap.xml`)
- 81 press releases (`press-releases-sitemap.xml`)
- 79 vendor pages (`vendors-sitemap.xml`)
- 508 webinars (`webinars-sitemap.xml`)
- 57 ebooks (`ebook-sitemap.xml`)
- 344 product pages, 9 skilling pages, 7 industry pages, location/industry-vendor programmatic pages

On-page pattern:
- Clear entity homepage: “Enterprise & Professional IT Training and Certifications” + trust/partner proof.
- Strong hub-and-spoke clusters: vendor -> certification/course -> solution/industry -> resource/case study/webinar.
- Robots allows crawling of key content and blocks checkout/login/search/thank-you/utility paths.
- Schema present (EducationalOrganization on homepage observed).
- Conversion paths: training request, schedules, catalog, contact.

## 2. TCC current state (local build)

Main sitemap: 700 URLs (local `tcc-site/public/sitemap.xml`).
- `/prep+/` 323 (company prep hubs/pages)
- `/cert-plus/` 121 (certification/catalog pages)
- `/roadmaps/` 101
- `/domains/` 68
- `/ai-courses-for/` 33
- `/blog/` 19
- `/verify/` 7, `/careers/` 6, `/gigs/` 3, `/newsletter/` 2, plus core pages.

Strengths already present:
- Large programmatic inventory (Prep+, cert-plus, roadmaps, domains, AI courses by role).
- Technical SEO baseline/scripts (`build-sitemap`, `fix-meta`, `seo-polish`, `audit-seo`, JSON-LD, canonicals).
- AI discovery files (`llms.txt`, `ai.txt`, `llms.json`, `faq.jsonl`).
- Evidence pages (`/verify/`, `/outcomes/`, `/partners/`).

Gaps vs NetCom pattern (only where factual for TCC):
- No case-study cluster (must be real/verified only; do not invent).
- No press/newsroom cluster (real announcements only).
- No ebook/resource-download cluster (can create only real assets).
- Webinars exist but are thin compared with event-led SEO.
- Vendor/partner cluster is small and currently has a content mismatch: homepage shows 10 partner marks while `/partners/` documents scope for 4 (Lovable, Emergent, OpenAI, Anthropic). Fix before using partner pages for SEO/backlinks.
- No location pages; do not create thin city spam pages. Only add location relevance where TCC has real presence/service.
- Few resource-format pages (guides/checklists/templates) beyond blog/roadmaps.

## 3. Safe replication plan (TCC)

### A. Metadata/schema/template (implemented/partly implemented)
- [x] Homepage full-brand title/description/OG/Twitter normalized.
- [x] Homepage Organization contactPoint added.
- [x] `seo-polish.mjs` fills missing social meta defaults and skips projects snapshot.
- [x] Cert-plus generator emits robots + OG/Twitter/image/canonical metadata.
- [x] Cert-plus pages regenerated; `audit-seo` passes (0 problems).
- [ ] Re-run `npm run build:seo`/full build before deploy to ensure generated pages keep fixes.
- [ ] Run `npm test`, `npm run verify:brand`, `npm run audit:ai`.

### B. Content clusters to build (factual only)

| NetCom cluster | TCC cluster | Action | Rule |
|---|---|---|---|
| Certifications | `/cert-plus/certifications/` | Keep expanding role-level pages; add FAQ only when visible; add Course/FAQ/Breadcrumb schema. | No salary/job guarantees. |
| Courses/training | `/prep+/`, `/bootcamps/`, `/domains/` | Strengthen hub intros, internal links, “who this is for”, outcomes = practice/readiness only. | No invented placement stats. |
| Solutions/industries | `/ai-courses-for/`, `/domains/` | Add problem/use-case copy per role/industry; cross-link to cert+ and prep+. | Must match real curriculum/capability. |
| Resources/blog | `/blog/`, `/roadmaps/`, `/newsletter/` | Publish practical guides: interview rounds, role-based AI learning paths, assessment rubric explainers. | Original, useful, cited where needed. |
| Webinars | `/webinars/` | Create one page per real webinar/cohort session with Event schema when applicable. | Real dates/speakers only. |
| Case studies | `/outcomes/` or `/case-studies/` | Publish only verified learner/employer outcomes with consent and evidence. | No anonymised fake stories. |
| Press releases | `/press/` or `/newsroom/` | Real announcements only (partnership scope, cohort launch, report release). | Date-stamped, factual. |
| Vendors/partners | `/partners/` | Fix mismatch (10 marks shown vs 4 scopes documented). Create/keep scope pages only for verified partners. | Every mark needs written scope. |
| Ebooks/guides | `/resources/` | Only real downloadable assets (rubric PDF, interview checklist, roadmap PDF). | Gate optional; indexable landing page required. |

### C. Internal linking rules (replicate NetCom hub logic)
- Every cert detail page links to: parent category, related certs, matching `/ai-courses-for/` page, matching roadmap, prep/diagnostic CTA, verify/rubric page.
- Every `/ai-courses-for/<role>/` page links to: relevant certs, roadmap, prep company hubs, blog guides, diagnostic.
- Every blog post links to 1-2 relevant product hubs (cert+, prep+, diagnostic, newsletter) with descriptive anchors.
- Every hub page links down to child pages and sideways to adjacent hubs.
- Use breadcrumbs + BreadcrumbList schema on all indexable pages.
- Avoid orphan indexable pages (sitemap-only).

## 4. Backlink strategy (legitimate)

### Principles
- Quality/relevance over volume. One relevant education/AI/career mention beats 100 spam links.
- Link to the page that deserves it (not always homepage): diagnostic, rubric/verify, cert catalogue, role guides, reports.
- Use natural anchors: brand, URL, “The Coding Company”, “TCC CERT+”, “AI interview diagnostic”, “role-based AI certifications” (mixed).
- Do not buy links, use PBNs, link exchanges at scale, or automated directory spam.

### Target categories

1. **Brand/profile citations (easy, clean)**
   - LinkedIn company page, YouTube, Instagram (already), Google Business Profile (if eligible), Crunchbase, Wellfound, GitHub org, Product Hunt (only for a real launch), Linktree/official profiles.
   - Goal: consistent NAP/brand/entity signals.

2. **Partner/tool ecosystem links (high relevance)**
   - Only partners with documented scope (currently Lovable, Emergent, OpenAI, Anthropic per `/partners/`).
   - Action: request/claim profile/listing pages where TCC is genuinely a learner/community/partner use case; publish scope page first.

3. **Education/community/ecosystem**
   - Hyderabad startup/education communities, T-Hub ecosystem pages, college club partners, hackathon/community event pages, student developer communities.
   - Action: workshops, guest sessions, community sponsorships with real pages.

4. **PR/news (real events only)**
   - Product launches, cohort milestones, original reports, partnerships, verified outcomes reports.
   - Assets needed: press note, founder quote, facts sheet, images, data.

5. **Resource/linkable assets**
   - “How TCC certifies: rubric + verification” (already partly exists) — promote to universities/career counselors.
   - Original report: “AI interview rounds/certification readiness benchmark” using anonymised aggregate data (only if real).
   - Free diagnostic tool (/diagnostic/) for “AI readiness/campus prep” lists.

6. **Unlinked mentions / reclaim**
   - Monitor brand mentions (“The Coding Company”, “TCC CERT+”, “thecodingcompany.io”).
   - Ask publishers to add link where mention exists.

7. **Guest/expert content**
   - Practical articles/podcasts on role-based AI skills, interview prep, assessment integrity.
   - Link to relevant resource page, not just homepage.

### Outreach templates

**Partner/profile listing**
> Subject: TCC partner scope page / listing update
> Hi <name>, we’re The Coding Company (TCC). We’ve published a factual scope page for how learners use <partner> in our programs: <URL>. If you maintain a partners/community directory, we’d appreciate being listed with that scope (no claims beyond what’s on the page).

**Resource mention**
> Subject: Free AI interview diagnostic for <audience>
> Hi <name>, we built a free 15-question diagnostic for <audience> that maps role-based AI/interview readiness: <URL>. If it’s useful for your <resource page>, feel free to include it. Happy to share the rubric/methodology: <URL>.

**Unlinked mention**
> Subject: Quick link add for The Coding Company mention
> Hi <name>, thanks for mentioning The Coding Company in <article URL>. Would you mind linking the mention to <canonical URL> so readers can find the referenced page?

## 5. Measurement

Before/after each batch (GSC/Bing required):
- Indexed pages, impressions, clicks, CTR, avg position.
- Top queries/pages for brand + non-brand clusters.
- Referring domains, anchor mix, link target pages.
- Crawl stats / sitemap discovered vs indexed.
- Conversions: diagnostic starts, applications, WhatsApp/email clicks.

KPIs (realistic):
- 0 SEO audit problems maintained.
- All indexable pages: self-canonical, unique title/description, one H1, valid schema.
- Growth in indexed cert/role/blog pages.
- Increase in branded query sitelinks/coverage after GSC submission.
- Natural referring domains from relevant sources.

## 6. Immediate next actions

1. Fix partner-mark mismatch (show only verified marks or document all scopes).
2. Get GSC/Bing access + submit sitemaps.
3. Export Ahrefs/Semrush competitor backlinks for NetComLearning (and 2-3 India edtech competitors) to build a real target list.
4. Publish 2 linkable assets: assessment/rubric evidence page + original benchmark/report (data-backed).
5. Run full build/test before deploy: `npm test && npm run verify:brand && npm run audit:ai && npm run audit:seo`.
6. Deploy and re-check production titles/canonicals/robots/sitemaps.
