# SEO audit, GrowthX reference analysis and implementation plan

Prepared before SEO edits. This is an internal implementation record, not a redesign brief.

## Scope and constraints

- Audit target: `tcc-site` repository and locally served site at `http://localhost:3000`.
- Reference target: `https://growthx.club/`, used only for SEO/content architecture principles.
- No GrowthX wording, markup, CSS, icons, visual assets, URLs, schema payloads or design ideas are to be copied.
- Design, typography, colours, backgrounds, components, navigation design, layouts, spacing, buttons, animations, responsive behaviour and UX must remain unchanged.
- No invented products, partnerships, statistics, testimonials, customer outcomes or keyword metrics.
- External keyword tools were unavailable (`websearch` returned HTTP 402), so keyword volume/difficulty are marked unverified and prioritisation is based on observed intent, commercial relevance and realistic opportunity.

## 1. Initial SEO audit

### Architecture and rendering

- Static site generated from `tcc-site/public`; deployment uses Vercel with `outputDirectory: public` and `buildCommand: npm run build:seo`.
- `server.js` serves static files locally, applies gzip and applies rewrites/redirects that mostly mirror `vercel.json`.
- `build:seo` regenerates roadmaps, certificates, industry pages, Prep+ pages, blog pages, careers, AI discovery artifacts, noscript reveal overrides, meta, viewport, sitemap and preflight checks.
- Existing SEO scripts are useful and should be extended, not replaced: `build-sitemap.mjs`, `fix-meta.mjs`, `preflight.mjs`, `audit-ai.js`, `build-blog-articles.js`, `build-roadmaps.mjs`, `validate-companies-v3.js`, `inject-noscript-reveal.mjs`.

### Page inventory

- 582 HTML files.
- Main groups: Prep+ (323), roadmaps (101), domains (68), AI courses by role (33), blog/category/article pages, service/verify/outcome pages.
- 580 pages have exactly one H1. `/member/` and `/admin/` have two H1s but are private/operational.

### Metadata

Working well:

- All 582 pages have a title, meta description and canonical.
- No duplicate canonical URLs.
- No meta descriptions over 158 characters.
- Key pages have clear, specific H1s.

Needs work:

- One title over 60 characters: `/placement/`.
- Eight titles under 25 characters, mostly smaller resource/category pages.
- 101 descriptions under 70 characters; 90 roadmap pages share the same description.
- `/blog/` description is visibly clipped.
- Duplicate title between `/roadmaps/aws/` and `/roadmaps/aws-best-practices/`.
- 98 canonicals lack a trailing slash; 83 canonicals differ from sitemap-style URLs.
- Home canonical is `https://thecodingcompany.io` while `og:url` is `https://thecodingcompany.io/`.
- 90 pages are missing `og:url`.
- 217 pages use relative `og:image`.
- 107 pages miss `twitter:image`; 175 pages use relative `twitter:image`.
- `prep+/index.html` uses `/vs-ig-posts-youtube-thumbnail.png`, which returns 404 locally and affects 38 Prep+ pages.
- `/verify/` has `og:type=article`, no OG image and no Twitter card.
- Robots meta is absent on many indexable groups, including all roadmaps and all domains.

### Headings

- Key page H1s are strong and intent-aligned.
- `/member/` and `/admin/` have duplicate H1s; low priority because these are private/operational.

### Structured data

Working well:

- All 582 pages contain JSON-LD and no invalid blocks were found.
- Types present: `BreadcrumbList` (580), `WebPage` (562), `Organization` (670), `FAQPage` (66), `Quiz` (217), `BlogPosting` (16), `JobPosting` (25), `Course` (1).
- Blog/service linking is already strong: 316 blog-to-service links and 1,368 service-to-blog links.

Needs work:

- Home and `/roadmaps/` lack `BreadcrumbList`.
- 121 breadcrumb items lack trailing slash; 37 pages have a final breadcrumb item that differs from canonical.
- 35 pages contain double-slash paths in JSON-LD.
- Some Prep+ JSON-LD `@id` values are relative.
- `/outcomes/` final breadcrumb points to `/contact/`.
- Blog `BlogPosting.headline` values differ from visible H1s.
- Blog `wordCount` values are overstated.
- Numeric claims (`1,048` credentials, `262` roles, `32` industries) appear in organization/AI artifacts but need a clear crawlable evidence page or softer wording.
- `JobPosting.validThrough` dates need monitoring.

### Internal linking and crawlability

- Home crawl reaches 512 of 582 pages.
- 67 domain pages are in the sitemap but not reachable from home; `/admin/` and `/member/` are intentionally private.
- Home and footer link to `/domains` without trailing slash rather than directly to domain subpages.
- Generic anchors are heavily repeated in breadcrumbs/footers (`home`, `roadmaps`, `cert+`, `100 club`, `domains`).
- Service/blog anchors are more descriptive but not uniform.

### Sitemap, robots and canonicalization

- Sitemap has 580 unique URLs, all HTTPS.
- 560 URLs use trailing slash; 20 do not (blog `.html` files and AI artifacts).
- Sitemap includes 5 non-HTML AI artifacts and 6 noindex pages.
- `robots.txt` allows all agents and contains nonstandard `Content-Signal` lines.
- `/100-club/app/` is excluded from sitemap but does not have obvious noindex.
- Local server serves both slash and no-slash variants as 200, creating duplicate-URL ambiguity.

### Duplicate and thin content

- 213 Prep+ company-year pages have near-identical visible text after normalising company/year tokens.
- Roadmap pages are unique but 90 use one shared meta description.
- 54 domain subpages are very large (5,750–11,833 words), creating HTML weight risk.
- Largest HTML pages: `/roadmaps/ai-red-teaming/` (~506 KB), several domain subpages (~350 KB).

### Images and media

- 570 `<img>` tags across 364 pages.
- No missing `alt` attributes and no broken image sources.
- 34 images have empty `alt`; 548 lack width/height; 548 lack loading optimisation; no `srcset`.
- Most images are PNG.
- Three autoplay videos; home uses poster and `preload=metadata`.

### JavaScript and indexability

- 4,405 script tags across 582 pages; 3,006 inline scripts; 1,399 external scripts.
- 76 pages have non-deferred/non-async external scripts.
- 101 roadmap pages contain `reveal` but no noscript override; sampled roadmap markup may not use `.reveal`, so impact needs validation before changing.
- Core page copy, FAQ content and CTAs appear server-rendered in static HTML.

### Performance/CWV risks

- Main JS bundle ~644 KB, main CSS ~140 KB, theme CSS ~112 KB combined.
- Large Gilroy TTF fonts rather than WOFF2.
- Large inline HTML on roadmap/domain pages.
- Large PNGs and no responsive image `srcset`.
- Autoplay videos on home, bootcamps and 100 Club.

## 2. GrowthX SEO strategy breakdown

Observed from public server-rendered pages and sitemaps on 2026-11-30.

### Positioning and architecture

- Homepage is a decision hub: it routes by goal instead of presenting a single generic product page.
- Distinct URL families separate learn, proof, events, career, help and commercial intent:
  - `/learn/*` for programs, foundations, resources, templates and career preparation.
  - `/proof-of-work/*` for case-study leaves.
  - `/events/*` for city hubs and event details.
  - `/youtube/*` for transcript leaves.
  - `/for/{role}` for persona pages.
  - `/pricing`, `/membership`, `/faqs`, `/help/*` for decision and support intent.
- Strong hub-and-spoke model: commercial/persona hubs link into large leaf libraries.

### Keyword and content themes

No volume or difficulty data was available. Themes inferred from on-site taxonomy:

- AI building, AI agents, AI product management.
- Product and growth craft.
- Career switching, interviews and job discovery.
- Community and city events.
- Proof of work and case studies.
- Role/persona pages.
- Resources, templates and foundations.
- Pricing, eligibility, refunds and support.

### FAQ and conversion patterns

- Decision-stage FAQs appear near commercial pages with `FAQPage` schema.
- Operational questions live in a separate help hub.
- Conversion content reduces uncertainty through format, duration, eligibility, pricing, access, outcomes and risk reversal.
- CTAs are descriptive and tracked with intent/source parameters.

### Metadata and structured data

- Mixed title patterns (`Topic | GrowthX`, `Topic · GrowthX`, brand-first).
- Self-referencing canonicals on most key pages.
- Full OG/Twitter sets on newer commercial pages.
- JSON-LD applied where a real entity exists: `Organization`, `WebSite`, `FAQPage`, `Course`, `Offer`, `Event`, `Place`, `VideoObject`, `BreadcrumbList`, `ItemList`, `BlogPosting`, `Person`.
- Some legacy/thin pages have weaker metadata; these are not worth copying.

### Principles worth translating

- Goal-first routing rather than one generic services page.
- Distinct hubs for learn, build/adopt, community and career intent.
- Pillar/supporting structure with descriptive anchors.
- Decision FAQs near commercial pages and operational FAQs in a help area.
- Structured data only for genuine entities.
- Comparison, eligibility and format clarity close to conversion pages.
- Proof libraries built only from verifiable examples.

### Do not copy

- Exact wording, taglines, FAQ text, pricing, numbers, partner names or press claims.
- GrowthX URLs, schema payloads, markup, CSS, icons or visual style.
- Opaque ID-heavy editorial slugs.
- Duplicated FAQ blocks with slightly different answers.
- Noindexing strategically important editorial hubs.
- AI crawler blocking without a deliberate policy.
- Any claim about volume or ranking without evidence.

## 3. TCC keyword map

No verified volume, difficulty or competition data is available. Priority below is based on intent clarity, commercial relevance and realistic opportunity from existing TCC assets.

| Cluster | Priority | Search intent | Existing TCC destination | Notes |
|---|---:|---|---|---|
| AI learning and certification | High | Learn, compare, enrol | `/bootcamps/`, `/blog/role-based-ai-certifications-vs-generic.html`, `/ai-courses-for/`, `/verify/` | Strong existing pages; avoid creating duplicate `/ai-certifications/` unless genuinely new content is added. |
| AI community | High | Join, participate, discover | `/100-club/`, `/webinars/`, `/partners/`, `/blog/` | Community intent can be served by existing hubs. |
| AI adoption and implementation | Medium-high | Understand, evaluate, contact | `/verify/`, `/gigs/`, `/contact/`, `/partners/` | Do not invent case studies or outcomes; use evidence-led pages. |
| AI tools and ecosystem | Medium | Explore, compare, discover | `/partners/`, `/blog/`, `/roadmaps/` | Avoid thin tool-list pages; use existing editorial and partner pages. |
| AI careers and professional development | High | Prepare, apply, prove | `/placement/`, `/prep+/companies/`, `/roadmaps/`, `/blog/` | Existing internal linking is already strong. |
| Institutional and enterprise | Medium | Evaluate programs, partner, contact | `/ai-courses-for/`, `/domains/`, `/partners/`, `/contact/` | Existing pages cover most intent; add descriptive links rather than duplicate pages. |

## 4. Updated website architecture

The original audit pass did not add landing pages. The later Projects build adds `/projects/` as the one new directory route. Proposed routes were checked against existing equivalents:

| Proposed route | Existing equivalent | Decision |
|---|---|---|
| `/` | `/` | Keep. |
| `/about` | `/verify/` plus homepage about/company content | Keep existing; avoid duplicating unverified company claims. |
| `/ai-certifications` | `/bootcamps/`, `/ai-courses-for/`, certification comparison article | Keep existing; avoid competing duplicate. |
| `/ai-certifications/role-based` | `/ai-courses-for/`, `/blog/role-based-ai-certifications-vs-generic.html` | Keep existing. |
| `/ai-community` | `/100-club/`, `/webinars/`, `/partners/` | Keep existing. |
| `/100-club` | `/100-club/` | Keep live as a legacy route; no longer the primary navigation destination. |
| `/projects` | `/projects/` | Add the Projects directory; primary nav/footer now point here instead of 100 Club. |
| `/bootcamps` | `/bootcamps/` | Keep. |
| `/cert-plus` | `/bootcamps/cert/` where applicable | Keep existing. |
| `/prep-plus` | `/prep+/` | Keep existing URL. |
| `/ai-adoption`, `/ai-adoption/enterprise`, `/ai-adoption/institutions` | `/verify/`, `/gigs/`, `/partners/`, `/contact/` | No new page until verified proof and offer-specific content exist. |
| `/ai-tools` | `/partners/`, `/blog/`, `/roadmaps/` | No thin tool directory. |
| `/partners` | `/partners/` | Keep. |
| `/resources`, `/blog` | `/blog/`, `/blog/category/*` | Keep existing blog architecture. |
| `/contact` | `/contact/` | Keep. |

## 5. Implementation plan

### Phase 1 — technical SEO correctness

- Normalise canonical URLs to the sitemap's trailing-slash convention for directory routes.
- Make `og:url`, `twitter:url`, canonical and sitemap URLs agree.
- Convert relative social image URLs to absolute HTTPS URLs.
- Replace the broken Prep+ default OG image with an existing valid TCC image.
- Add indexable robots meta to pages that lack it.
- Remove noindex pages and non-HTML artifacts from the sitemap.
- Add consistent noindex/exclusion for private/operational pages.
- Tighten `robots.txt` sitemap declaration and remove nonstandard lines.

### Phase 2 — metadata quality

The expanded Phase 2 SEO/AEO report is in [`phase-2-seo-report.md`](phase-2-seo-report.md).

- Fix `/blog/` clipped description at the generator source.
- Shorten `/placement/` title at the source.
- Disambiguate the AWS roadmap title.
- Generate unique roadmap descriptions from each roadmap's own phase/topic data.
- Prevent title/description truncation from producing ellipses in descriptions.

### Phase 3 — structured data accuracy

- Normalise JSON-LD double slashes and trailing slashes.
- Make JSON-LD `@id` values absolute.
- Align final breadcrumb item with canonical.
- Correct `/outcomes/` breadcrumb.
- Align blog `BlogPosting.headline` with visible H1.
- Recalculate blog `wordCount` from rendered article text.
- Add breadcrumbs to home and `/roadmaps/` where safe.

### Phase 4 — internal linking and indexability

- Add descriptive links from the domains hub to domain subpages.
- Avoid homepage navigation changes.
- Preserve crawlable static HTML content and noscript reveal behaviour.

### Phase 5 — validation

- Run `npm run build:seo`.
- Re-audit canonical/sitemap/social/schema consistency.
- Validate routes, statuses, heading hierarchy, duplicate titles/descriptions and noindex pages.
- Run `npm test`, `npm run preflight`, `npm run audit:responsive` and `git diff --check`.

## 6. Remaining issues outside this pass

- Keyword volume/difficulty data requires an external keyword tool or Search Console export.
- Real CWV field data requires deployment plus CrUX/PageSpeed Insights/Search Console.
- 213 duplicate Prep+ company-year pages need verified year-specific data before differentiation; do not invent facts.
- Large JS/CSS/font payloads need a separate performance project with visual regression checks.
- Image dimensions, WebP conversion and `srcset` need visual QA to avoid appearance changes.
- Company official-source research and verified employer facts remain unavailable.

## 7. Implementation report

No new routes, landing pages, keyword-variant pages or redesigns were added. The pass extends the existing generators and adds two post-build scripts: `scripts/seo-polish.mjs` and `scripts/audit-seo.mjs`.

| Change | Where | Rationale | Visual impact |
| --- | --- | --- | --- |
| Shorten placement title | `public/placement/index.html` | The old title exceeded the useful search-display length and repeated the brand. | None |
| Complete blog description | `public/blog/index.html` | Removes a clipped ellipsis and states the actual guide coverage. | None |
| Disambiguate AWS title | `scripts/build-roadmaps.mjs` | `aws-best-practices` was published as “AWS”, colliding with the separate AWS roadmap. | None |
| Unique roadmap descriptions | `scripts/build-roadmaps.mjs` | Replaces 90 identical stage-only descriptions with each guide’s own phases and sample topics. | None |
| Valid Prep+ social image | `scripts/build-prep-pages.js` | The old default OG image returned 404 and affected 38 pages. | None |
| Readable meta truncation | `scripts/fix-meta.mjs` | Titles and descriptions now end as complete phrases, never with an ellipsis. | None |
| Canonical/social alignment | `scripts/seo-polish.mjs` | Canonical, `og:url`, `twitter:url` and sitemap use the same trailing-slash URLs; all social images are absolute HTTPS. | None |
| Robots coverage | `scripts/seo-polish.mjs` | Indexable pages get explicit index directives; private/operational routes get `noindex, nofollow`. | None |
| JSON-LD hygiene | `scripts/seo-polish.mjs` | Absolute `@id` values, no double slashes, breadcrumb tails match canonical, blog `headline` and `wordCount` match rendered content. | None |
| Domain crawl fallback | `scripts/seo-polish.mjs` | A noscript-only list of descriptive domain-guide links makes the 67 domain pages reachable in raw HTML without changing the rendered hub. | None when JS is enabled |
| Sitemap cleanup | `scripts/build-sitemap.mjs` | Sitemap contains canonical HTML pages only; noindex pages and non-HTML AI artifacts are excluded. | None |
| Robots cleanup | `public/robots.txt` | `Sitemap:` is top-level; nonstandard `Content-Signal:` lines removed. | None |
| Design-preservation fixes | `scripts/build-roadmaps.mjs`, `scripts/build-prep-pages.js`, `data/prep.js`, `scripts/build-verify-pages.mjs` | Prevents the homepage-only hero CSS from propagating to roadmap guides, keeps internal placement hrefs canonical, and preserves committed partner/Prep+ copy when regenerating. | None |
| Maintainable checks | `scripts/audit-seo.mjs`, `package.json` | Adds `audit:seo` and wires polish/audit into `build:seo`. | None |

`llms.txt` was not created in this pass. The existing AI artifacts remain in place and under review; they are linked from `robots.txt` and page head tags but are no longer sitemap entries.

## 8. Validation results

Run from `tcc-site/` unless noted.

- `npm run build:seo` — completed. SEO audit: **0 problems**. Preflight reports environment-only warnings and one non-fatal missing `POSTGRES_URL`; no content or build failure.
- `npm run audit:seo` — **582** HTML pages, **575** sitemap URLs, **30,207** internal links, **749** JSON-LD blocks, **581** pages with breadcrumbs, **8** aligned blog articles, **0 problems**.
- `npm test` — **17/17** tests pass.
- `npm run audit:ai` — **0 problems**; private noindex app shells are excluded from H1-count findings.
- `npm run audit:responsive` — **43 pages × 7 widths = 301 renders**; 0 overflow offenders, 0 undersized inputs, 0 undersized tap targets.
- `git diff --check` — clean (run from repository root).
- Metadata uniqueness — 0 duplicate titles and 0 duplicate descriptions.
- Canonical/social — 582/582 canonicals, `og:url`, `twitter:url`, absolute `og:image` and absolute `twitter:image`; all agree with the sitemap convention.
- Structured data — 0 invalid JSON-LD blocks, 0 relative JSON-LD URLs, 0 double-slash paths, 0 breadcrumb-tail mismatches.
- Crawlability — 0 broken internal links; 7 private/noindex routes are excluded from the sitemap.
- Visual/body comparison against `HEAD` — among 582 changed HTML files, body differences are limited to canonicalized `/placement` hrefs, the already-committed Prep+ sidebar target, and a refreshed “last reviewed” date on 10 verification/enrol pages. No font, colour, background, gradient, effect, component, layout, spacing, button, animation, responsive, image or asset change was introduced.

## 9. Search Console and Bing Webmaster Tools setup

Create these after deployment; no performance or keyword-volume data was available during this pass.

**Google Search Console**

1. Add a **Domain** property for `thecodingcompany.io` so HTTP/HTTPS and `www`/non-`www` variants are covered.
2. Verify ownership with the DNS TXT record, then submit `https://thecodingcompany.io/sitemap.xml` under **Sitemaps**.
3. Use **URL Inspection** on the homepage, `/roadmaps/`, `/placement/`, `/prep+/`, `/blog/`, `/outcomes/` and two representative guide pages. Request indexing only after the canonical shown in the inspection matches the trailing-slash URL.
4. Review **Pages** for “Discovered – currently not indexed” and “Crawled – currently not indexed”, prioritising the roadmap and domain clusters.
5. Review **Core Web Vitals** and **Mobile usability** after enough field data accumulates; the current responsive audit is a render-time check, not CrUX data.
6. Connect Search Console to an analytics property to sort queries by commercial intent. Treat volume/difficulty as unverified until this export exists.

**Bing Webmaster Tools**

1. Verify the site, preferably by importing the Google Search Console property; otherwise use the DNS or meta-tag method.
2. Submit `https://thecodingcompany.io/sitemap.xml` under **Sitemaps**.
3. Use **URL Submission** for the same priority pages listed above.
4. Check **IndexNow** availability for the hosting setup before enabling it; it is not implemented by this pass.
5. Monitor **Page Indexing Reports** and **Keyword Research** for Bing-specific discovery gaps.

**Post-deployment QA**

- Re-run `npm run audit:seo` against the deployed build.
- Confirm `robots.txt` and `sitemap.xml` are served from the domain root with `200` status.
- Confirm no redirect chains for canonical URLs; `/placement` may redirect to `/placement/`, but canonical tags and internal links now point to the trailing-slash form.
- Confirm noindex pages remain out of the sitemap and search results.
- Re-check the visual/body diff before any follow-up regeneration, because some committed generators contain content that differs from older committed HTML artifacts.

