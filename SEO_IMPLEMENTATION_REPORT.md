# SEO Implementation Report — The Coding Company

**Date:** 3 December 2026  
**Repository:** `tcc-site/`  
**Branch:** `main`  
**Deployment:** not performed

> **Update (3 December 2026):** The homepage editorial refactor was reverted at the site owner's request. The homepage now uses the pre-refactor version from commit `4aa084e`. Homepage-specific changes in this report no longer apply. The sitewide metadata, schema, link, redirect and sitemap work remains in place.

## 1. What changed

The implementation was limited to metadata, structured data, internal links, redirects, sitemap generation, and generator hygiene. The existing homepage editorial refactor was preserved. No new visual redesign was introduced during the SEO pass.

### 1.1 Homepage entity and metadata

`tcc-site/public/index.html`

- Title: `The Coding Company | AI Certifications & Interview Prep` (59 characters)
- Description: 157 characters, mentioning certifications, bootcamps, interview practice and the builder community
- `og:site_name`: `The Coding Company`
- OG and Twitter titles/descriptions match the page title and description
- Canonical remains `https://thecodingcompany.io/`
- One H1 remains
- `WebPage` node added to the homepage graph with the same name and canonical
- `WebSite` name aligned to `The Coding Company`; `alternateName` remains `TCC`
- Invalid `Organization.contactPoint` replaced with a valid `ContactPoint` using the published support email and WhatsApp number
- Organization description aligned with `scripts/ai-entities.json`
- `sameAs` remains LinkedIn, Instagram and `lms.thecodingcompany.io`

### 1.2 Homepage structured data

- FAQPage now contains exactly the **9 visible** homepage questions and answers
- ItemList now contains **9** destinations:
  - CERT+
  - Placement Partner
  - AI courses by role
  - Blog
  - Projects
  - The 100 Club
  - Prep+
  - Domains
  - Gigs
- The old “Legacy Campus Clubs Route” label was removed
- Every ItemList destination has a visible homepage link
- The 100 Club was added to the homepage footer
- `scripts/patch-homepage-ai.js` now regenerates FAQPage from the visible FAQ instead of appending the 32-question AI bank

### 1.3 Sitewide metadata hygiene

Across the main site (excluding the 135,001-page project snapshot):

- **191** pages had obsolete `meta keywords` removed
- **171** pages had `twitter:site` removed
- **379** pages had `og:site_name` normalized from `The Coding Company (TCC)` to `The Coding Company`
- Priority pages missing `og:site_name` received it
- Blog author metadata normalized to `The Coding Company`
- `/verify/` and `/partners/` received Twitter card, title and description tags
- `/prep+/` title now includes the product and brand: `Interview & Placement Preparation | TCC Prep+`
- `/100-club/`, `/gigs/`, `/domains/`, `/outcomes/`, `/bootcamps/`, `/bootcamps/cert/`, `/placement/`, `/diagnostic/`, `/verify/` and `/partners/` metadata was reviewed and aligned

### 1.4 Structured data cleanup

- **75** generic `EducationalOrganization` blocks on main pages were replaced with a page-level `WebPage` node that references the homepage organization
- Hidden `FAQPage` blocks were removed from:
  - `/bootcamps/cert/`
  - `/gigs/`
  - `/gigs/apply/`
  - `/gigs/hire/`
- `/outcomes/` breadcrumb label corrected from “Contact” to “Placement Outcomes”
- `/projects/` WebSite/Organization/`og:site_name` aligned to `The Coding Company`, with `alternateName: TCC` and the three verified `sameAs` profiles
- The projects generator mirrors the same brand values

### 1.5 Internal links and URL normalization

- Non-slash internal links were normalized across the main site:
  - `/bootcamps` → `/bootcamps/`
  - `/blog` → `/blog/`
  - `/contact` → `/contact/`
  - `/gigs` → `/gigs/`
  - `/domains` → `/domains/`
  - `/100-club` → `/100-club/`
  - `/login`, `/webinars`, `/refund-policy`, `/privacy-policy`, `/terms-of-service`, `/become-a-member`
- `/bootcamps#catalog` links were normalized to `/bootcamps/#catalog` across Prep+ pages
- Mobile CTA links using `window.location.href='/bootcamps'` were normalized
- Final main-site link crawl: **0 broken links, 0 redirecting internal links**
- One static-crawler false positive remains: a JavaScript string that builds `/prep+/companies/<company>/` at runtime

### 1.6 Redirects

`tcc-site/vercel.json` and `tcc-site/server.js`

- Added 24 permanent non-slash → slash redirects for the main public sections
- Kept the existing `www` → non-`www` and legacy `/vybeclub*` → `/100-club*` redirects
- Fixed a local-server redirect loop where `/bootcamps/` redirected to itself
- Verified locally: all 24 non-slash URLs return 301 to the slash version; the slash versions return 200
- No duplicate redirect sources; `vercel.json` parses cleanly

### 1.7 Sitemap and robots

- Regenerated `tcc-site/public/sitemap.xml`: **575 URLs**, `lastmod` from file mtime
- All 575 main-sitemap URLs return 200 and are self-canonical
- `tcc-site/public/robots.txt` declares both the main and project sitemaps
- Project sitemap remains **135,001 URLs** across 10 shards; all shards return 200 locally
- Project sitemap and project pages are **not live**; production returns 404 for `/projects/` and `/projects/sitemap.xml`

### 1.8 Generators updated

So a future build does not reintroduce the fixes:

- `scripts/patch-homepage-ai.js`
- `scripts/build-blog-articles.js`
- `scripts/build-blog-categories.js`
- `scripts/build-careers.mjs`
- `scripts/build-industry-pages.js`
- `scripts/build-prep-pages.js`
- `scripts/build-projects-directory.mjs`
- `scripts/build-roadmaps.mjs`

## 2. What was intentionally not changed

- No production deployment
- No visual redesign beyond the existing homepage editorial refactor
- No invented partner scopes, reviews, statistics, credentials, or placement claims
- No new SEO landing pages and no keyword stuffing
- No changes to the 135,001-page project snapshot files
- No change to the CERT+ query-string architecture
- No GSC verification, sitemap submission, or indexing request

## 3. Verification

| Command / check | Result |
|---|---|
| `npm run verify:brand` | Pass |
| `npm run audit:ai` | 0 problems |
| `npm run audit:seo` | 0 problems |
| `npm test` | 17 / 17 pass |
| Main sitemap crawl (575 URLs) | 200 / self-canonical / unique titles and descriptions |
| Indexable H1 check | 575 / 575 with exactly one non-empty H1 |
| JSON-LD parse | 0 errors |
| Hidden FAQ check | 0 |
| Duplicate JSON-LD `@id` | 0 |
| Breadcrumb position check | 0 errors |
| Internal-link crawl | 0 broken, 0 redirecting |
| Project sitemap shards | 10 / 10 return 200 |
| Sampled project URLs | 25 / 25 return 200 and self-canonical |
| Responsive audit (8 pages × 390/1440) | 0 overflow, 0 tap-target, 0 input-size issues |
| Production host/protocol checks | `www` and HTTP redirect to HTTPS non-`www`; unknown URL returns 404 |

## 4. Deployment notes

1. The live site still serves the old homepage title, old `og:site_name`, and old schema. None of the local changes are live.
2. After deployment, verify the 24 new non-slash redirects and the existing `www` redirect.
3. Decide whether to expose the 135,001-page project directory. It is 3.4 GB, uses nested `/projects/projects/` URLs, and is currently 404 in production. Deploying it will add a large crawl surface.
4. The homepage partner strip still shows 10 marks while `/partners/` documents 4 scopes. Resolve that content mismatch before or immediately after deployment.
5. Obtain GSC access before making any indexing or sitelink claim.

## 5. Commits

| Commit | Contents |
|---|---|
| `bcbe461` | Homepage editorial refactor and entity metadata |
| `4fb5fac` | Sitewide SEO cleanup, schema, redirects, sitemap and generators |
| this commit | SEO baseline, audit and implementation reports |

No push or deployment was performed.
