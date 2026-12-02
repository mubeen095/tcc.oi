# SEO Baseline — The Coding Company

**Date:** 3 December 2026  
**Production origin:** `https://thecodingcompany.io`  
**Local build:** `tcc-site/` (not deployed)  
**Scope:** technical SEO baseline, live URL behaviour, metadata snapshot, sitemap/robots state, and the limits of available measurement.

## 1. Search Console status

Google Search Console access is **not available** for this work. No authorised property, verification method, or reporting account was supplied.

As a result, this baseline does **not** contain:

- impressions, clicks, CTR or average position
- indexed URL counts or coverage states
- sitelinks or sitelink search-box data
- query-level landing-page data
- Core Web Vitals field data
- manual actions or security issues

No GSC verification, sitemap submission, URL inspection, or indexing request was performed. Any future report that claims these metrics without account access would be fabricated.

## 2. Production snapshot

Checks were made against the live site on 3 December 2026.

### 2.1 Priority URLs

| URL | Live status | Note |
|---|---:|---|
| `/` | 200 | Homepage |
| `/bootcamps/` | 200 | CERT+ hub |
| `/bootcamps/cert/` | 200 | CERT+ detail shell |
| `/prep+/` | 200 | Prep+ hub |
| `/prep+/companies/` | 200 | Company papers hub |
| `/placement/` | 200 | Placement programme |
| `/100-club/` | 200 | Community |
| `/domains/` | 200 | Domain hub |
| `/gigs/` | 200 | Student gigs |
| `/diagnostic/` | 200 | Placement diagnostic |
| `/outcomes/` | 200 | Outcomes and verification method |
| `/verify/` | 200 | Claim verification |
| `/partners/` | 200 | Partner scope table |
| `/blog/` | 200 | Blog hub |
| `/ai-courses-for/` | 200 | Role/industry course hub |
| `/projects/` | **404** | Present in the local build, not deployed |
| `/projects/sitemap/0.xml` | **404** | Present in the local build, not deployed |

### 2.2 Host, protocol and error handling

| Request | Result |
|---|---|
| `http://thecodingcompany.io/` | 308 → `https://thecodingcompany.io/` |
| `http://www.thecodingcompany.io/` | 308 → `https://www.thecodingcompany.io/` → 308 → `https://thecodingcompany.io/` |
| `https://www.thecodingcompany.io/bootcamps/` | 308 → `https://thecodingcompany.io/bootcamps/` |
| `https://thecodingcompany.io/this-page-does-not-exist-xyz` | 404 |

The canonical host is the non-`www`, HTTPS origin. `www` and HTTP requests redirect permanently.

### 2.3 Homepage metadata at baseline

| Field | Live value |
|---|---|
| Title | `AI Certifications, Projects and Interview Prep \| TCC` |
| Description | `AI courses, certifications and campus interview practice for Indian students and working professionals at The Coding Company.` |
| `og:site_name` | `The Coding Company (TCC)` |
| Canonical | `https://thecodingcompany.io/` |
| Robots | `index, follow, max-image-preview:large, max-snippet:-1` |

The live homepage title did not contain the full brand name, and social naming differed from the visible brand. Both were corrected in the local build.

### 2.4 Sitemap and robots at baseline

| Item | Live value |
|---|---|
| `/sitemap.xml` | 200, 575 `<loc>` entries |
| `/robots.txt` | 200; declares `https://thecodingcompany.io/sitemap.xml` only |
| `/projects/sitemap.xml` | 404 |
| Project directory | Not deployed |

The local build contains a separate project sitemap index with **135,001 URLs** across 10 shards. Those URLs are not live and were not part of the live baseline.

## 3. Local build baseline

Before the SEO implementation, the local build contained:

| Metric | Value |
|---|---:|
| HTML pages (including the project snapshot) | 135,583 |
| Main sitemap URLs | 575 |
| Project sitemap URLs | 135,001 |
| Internal links reported by `audit:seo` | 8.5M+ |
| `verify:brand` | Pass |
| `audit:ai` | 0 problems |
| `audit:seo` | 0 problems |

The project snapshot is generated content. It is self-canonical under `/projects/…`, but it was not live at baseline and is not included in the main sitemap.

## 4. Measurement plan once GSC access exists

1. Verify the `https://thecodingcompany.io/` property (domain property preferred).
2. Submit `https://thecodingcompany.io/sitemap.xml` and, if the project directory is intentionally deployed, `https://thecodingcompany.io/projects/sitemap.xml`.
3. Record a 28-day baseline for impressions, clicks, CTR, average position, indexed URLs, and the top landing pages.
4. Inspect the priority URLs individually and record their coverage state.
5. Check the sitelinks report and brand query results for `The Coding Company` and `TCC`.
6. Compare 28 days after deployment; do not attribute changes to this sprint without that comparison.

## 5. Honest limitations

- No production deployment was performed. The live values above describe the site **before** the local changes in this repository are shipped.
- `/projects/` and its sitemap are 404 on production. After deployment they will exist; whether they should be exposed at this scale is an editorial/indexation decision, not a technical default.
- The CERT+ detail page is a single URL whose content is selected by query string. Its canonical points to `/bootcamps/cert/`, so role-specific variants are not independently indexable.
- The project directory uses nested URLs such as `/projects/projects/<slug>/`. They are internally consistent and self-canonical, but the extra path segment is a structural quirk that would need redirects and regeneration to clean up.
