# SEO Audit Report — The Coding Company

**Date:** 3 December 2026  
**Audited build:** local `tcc-site/` (uncommitted at audit start)  
**Live origin:** `https://thecodingcompany.io`  
**Deployment status:** not deployed

> **Update (3 December 2026):** The homepage editorial refactor was reverted at the site owner's request. The homepage now uses the pre-refactor version from commit `4aa084e`. Homepage-specific findings and changes in this report no longer apply. Every other finding and change remains.

## 1. Executive summary

The local build now passes the technical SEO gates:

- all **575** main-sitemap URLs return 200 and are self-canonical
- every indexable main page has one non-empty H1
- no duplicate titles or descriptions across the 575 main URLs
- no `noindex` URL in the main sitemap
- all JSON-LD blocks parse
- no hidden FAQ markup remains
- no broken or redirecting internal links remain in the main site crawl
- responsive checks pass at 390px and 1440px on the priority pages

The live site is still the previous build. The production homepage still uses the old title, old social name, and old schema; `/projects/` is 404 live. Those are deployment gaps, not local defects.

Google Search Console access is unavailable. This audit cannot report impressions, clicks, CTR, position, indexed URL counts, sitelinks, or field Core Web Vitals, and no sitemap submission or indexing request was made.

## 2. Method

| Check | Coverage |
|---|---|
| Main sitemap crawl | 575 URLs, fetched from the local server with redirects disabled |
| Main HTML scan | 582 files (excludes the 135,001-page project snapshot) |
| Project sitemap | 10 shards, 135,001 URLs; all shards fetched, 25 URLs sampled |
| Production HTTP checks | priority URLs, host/protocol redirects, 404 handling, robots and sitemap |
| Structured data | JSON parse, `@id` uniqueness, breadcrumb positions, FAQ visibility |
| Internal links | every unique internal `href` found on the 575 main-sitemap pages |
| Responsive | 8 priority pages at 390px and 1440px |
| Gates | `verify:brand`, `audit:ai`, `audit:seo`, `npm test` |

## 3. Findings

### 3.1 Fixed in this implementation

| # | Severity | Finding | Resolution |
|---|---|---|---|
| 1 | High | Homepage title did not contain the full brand and was 66 characters after the first draft | Rewritten to `The Coding Company \| AI Certifications & Interview Prep` (59 characters), with matching OG/Twitter/WebPage values |
| 2 | High | `Organization.contactPoint` was set to `E.organization.sameAs`, an invalid value | Replaced with a valid `ContactPoint` using the published support email and WhatsApp number |
| 3 | High | Homepage FAQPage schema contained 37 questions while only 9 were visible | Regenerated from the 9 visible questions only; generator updated to keep them aligned |
| 4 | High | Four pages marked up FAQ questions that were not visible (`bootcamps/cert`, `gigs`, `gigs/apply`, `gigs/hire`) | Removed the hidden FAQPage blocks rather than inventing visible answers |
| 5 | High | 378 main pages used `og:site_name = "The Coding Company (TCC)"` while the visible brand is `The Coding Company` | Normalized the main site to `The Coding Company`; priority pages without the tag received it |
| 6 | High | Internal links used non-slash URLs (`/bootcamps`, `/blog`, etc.) and took a 301 hop | Normalized 0 redirecting internal links remain in the main crawl |
| 7 | Medium | 191 pages carried obsolete `meta keywords`; 171 carried `twitter:site` | Removed; the generators that emitted them were also cleaned |
| 8 | Medium | `/outcomes/` breadcrumb labelled the second item “Contact” | Corrected to “Placement Outcomes” |
| 9 | Medium | `/projects/` used the old `(TCC)` name in WebSite, Organization and `og:site_name` | Aligned the live index and generator; the 135k child snapshot was left untouched to avoid rewriting 3.4 GB |
| 10 | Medium | Homepage ItemList called `/100-club/` the “Legacy Campus Clubs Route” and omitted Domains and Gigs | Relabelled as the AI builder community; Domains and Gigs added; every item has a visible homepage link |
| 11 | Low | `/verify/` and `/partners/` lacked Twitter card/title/description tags | Added |
| 12 | Low | Homepage description was 167 characters | Shortened to 157 characters |

### 3.2 Open issues

| # | Priority | Issue | Why it is not fixed here |
|---|---|---|---|
| 1 | High | Homepage shows **10 partner marks**, but `/partners/` documents scopes for only **4** (Lovable, Emergent, OpenAI, Anthropic). The page claims every mark has a stated scope. | Fixing it requires verified scope text for the other six. Adding invented scopes would violate the accuracy constraint. Either document all ten or reduce the strip to the verified four. |
| 2 | High | Production `/projects/` and `/projects/sitemap.xml` return 404; the local build contains both. | This is a deployment gap. The project directory is 135,001 pages / 3.4 GB and needs a deliberate indexation decision before it is shipped. |
| 3 | Medium | CERT+ detail content is served at one URL, `/bootcamps/cert/?…`, with a canonical to `/bootcamps/cert/`. Role-specific pages are therefore not independently indexable. | Fixing it means generating static role URLs with unique canonicals, titles and internal links — a larger information-architecture change than this sprint. |
| 4 | Medium | Project pages use nested URLs such as `/projects/projects/<slug>/`. They are self-canonical and internally consistent, but the extra segment is a structural quirk. | Cleaning it requires moving 110k+ pages and adding redirects. Out of scope; document before deciding to deploy. |
| 5 | Medium | 191 main pages still lack `og:site_name`; they are mostly roadmap (100) and domain (67) subpages. Priority pages now have it. | Optional social tag, not a ranking or sitelink requirement. A generator-level change would touch every generated page. |
| 6 | Low | `/bootcamps/` meta description is 83 characters; several hub descriptions are short. | Valid and unique, but could be expanded for better snippet control. No rewrite was made without a content review. |
| 7 | Low | `WebSite.potentialAction` points to `/bootcamps/?q={search_term_string}`. | The handler exists in `bootcamps/index.html` and reads `q`, so the action was kept. It should be re-checked after deployment. |

### 3.3 Search Console

No GSC property was available. The following are **not known**:

- whether Google has indexed the priority URLs
- whether any sitelinks are already showing
- impressions, clicks, CTR, average position
- coverage/exclusion reasons
- mobile usability or field Core Web Vitals
- manual actions

No verification, sitemap submission, URL inspection, or indexing request was performed. The baseline document records this explicitly.

## 4. Verification results

| Check | Result |
|---|---|
| Main sitemap URLs returning 200 | 575 / 575 |
| Main sitemap URLs with a self-referencing canonical | 575 / 575 |
| Indexable pages with exactly one non-empty H1 | 575 / 575 |
| Duplicate titles across the 575 main URLs | 0 |
| Duplicate descriptions across the 575 main URLs | 0 |
| `noindex` URLs inside the main sitemap | 0 |
| JSON-LD parse errors | 0 |
| Hidden FAQPage questions | 0 |
| Duplicate JSON-LD `@id` values | 0 |
| Breadcrumb positions out of sequence | 0 |
| Broken internal links (main crawl) | 0 real; 1 crawler false positive from a JS template string |
| Redirecting internal links (main crawl) | 0 |
| Project sitemap shards returning 200 | 10 / 10 |
| Sampled project URLs returning 200 and self-canonical | 25 / 25 |
| Responsive overflow/offenders at 390px and 1440px | 0 across 8 priority pages |
| `npm run verify:brand` | Pass |
| `npm run audit:ai` | 0 problems |
| `npm run audit:seo` | 0 problems |
| `npm test` | 17 / 17 pass |

The one “broken” link reported by the static crawler is the JavaScript expression:

```js
href="/prep+/companies/' + COMPANY_ID + '/"
```

At runtime this resolves to `/prep+/companies/<company>/`, which exists. It is not a user-facing broken link.

## 5. Recommended next steps

1. **Decide the partner strip.** Verify scopes for all ten marks or show only the four documented on `/partners/`. Do not ship the current mismatch as-is.
2. **Get GSC access.** Verify the domain property, submit the main sitemap, and record a 28-day baseline before and after deployment.
3. **Decide the project directory.** If it ships, submit its sitemap deliberately, monitor crawl/index counts, and consider cleaning the nested `/projects/projects/` path in a separate project.
4. **Consider static CERT+ role pages.** If role-level long-tail search is a goal, generate one canonical page per role instead of query-string variants.
5. **Recheck after deployment.** Confirm the non-slash 301s, `/projects/` availability, and the homepage title/schema in the live HTML.
