# 06. Delivery report — Batch 01

**Project:** The Coding Company — surreal AI visual generation engine  
**Batch:** 01 — AI learning, AI agents, AI automation  
**Date:** 18 December 2026  
**Output root:** `tcc-site/public/images/tcc/`  
**Contact sheet:** `tcc-site/public/images/tcc/contact-sheet.html`

---

## 1. Summary

| Item | Result |
|---|---|
| Concepts defined | **15** (5 × AI learning, 5 × AI agents, 5 × AI automation) — `03-creative-concepts-15.md` |
| Images commissioned for batch 01 | **9** (3 per category) |
| Images generated and saved | **9 / 9** (see §3 and `batch-01-generation-log.json`) |
| Formats covered | 16:9 ×3, 4:5 ×2, 1:1 ×2, 9:16 ×2 |
| Output format | WebP, RGB, 1024px-class dimensions |
| Reference images supplied | **None available** — generated from written art direction (see `01-brief-and-reference-analysis.md`) |
| Backend used | Public Hugging Face Space Gradio API: `black-forest-labs/FLUX.1-schnell` (batch start) and `black-forest-labs/FLUX.1-dev` (rest) — see `02-repository-review.md` §6 |
| Reproducible generator | `scripts/image-generation/generate_via_hf_space.py` + `docs/image-generation/prompts/batch-01.json` |
| Contact-sheet builder | `scripts/image-generation/build_contact_sheet.py` |

**Honest status note:** the built-in `generate_image` tool failed because the OpenCode API provider balance was empty; local diffusers inference was not feasible on this x86_64 machine / ~150–465 KB/s connection; the keyless Pollinations `sana` endpoint was tested and rejected (weak prompt adherence + forced watermark). Finals were generated through the public no-key Hugging Face Space Gradio API for FLUX. Anonymous zeroGPU quota allowed roughly four images per window; the script retried until quota windows reopened to finish all nine.

---

## 2. Deliverables map

### Public image assets

```text
tcc-site/public/images/tcc/
├── README.md
├── contact-sheet.html
├── references/README.md                    (reference images still absent — never fabricated)
├── ai-learning/
│   ├── tcc-ai-learning-floating-seminar-v1.webp            (16:9, 1280×720)
│   ├── tcc-ai-learning-knowledge-greenhouse-v1.webp        (4:5, 1024×1280)
│   └── tcc-ai-learning-chalk-orbit-v1.webp                 (1:1, 1024×1024)
├── ai-agents/
│   ├── tcc-ai-agents-many-handed-conductor-v1.webp         (16:9, 1280×720)
│   ├── tcc-ai-agents-agent-constellation-v1.webp           (1:1, 1024×1024)
│   └── tcc-ai-agents-lighthouse-of-tasks-v1.webp           (9:16, 720×1280)
└── automation/
    ├── tcc-ai-automation-quiet-assembly-line-v1.webp       (16:9, 1280×720)
    ├── tcc-ai-automation-paper-crane-machine-v1.webp       (4:5, 1024×1280)
    └── tcc-ai-automation-time-weaver-v1.webp               (9:16, 720×1280)
```

Empty production folders created with `.gitkeep`: `hero/`, `product-building/`, `community/`, `careers/`, `events/`, `certification/`, `blog/`, `social/` (ready for derived crops and future batches).

### Documentation and scripts

| Path | Purpose |
|---|---|
| `docs/image-generation/01-brief-and-reference-analysis.md` | Brief interpretation, honest note that 4 reference files were absent |
| `docs/image-generation/02-repository-review.md` | Review of the 4 named GitHub repos, backend tests, selected backend, limitations |
| `docs/image-generation/03-creative-concepts-15.md` | 15 concepts (9 selected + 6 reserve) with metaphor, scene, lighting, rationale |
| `docs/image-generation/04-prompt-library.md` | Reusable template, shared negative prompt, full 9 prompts, reserve seeds, reference-image instructions |
| `docs/image-generation/05-workflow-and-pipeline.md` | End-to-end workflow, folder/naming rules, QC checklist, Figma handoff, automation, failure handling |
| `docs/image-generation/06-delivery-report.md` | This report and per-image manifest |
| `docs/image-generation/07-recommendations.md` | Next steps, reference-image pass, paid/ComfyUI upgrade path |
| `docs/image-generation/prompts/batch-01.json` | Machine-readable prompt spec (dimensions, seeds, prompts) |
| `docs/image-generation/batch-01-generation-log.json` | Exact model, seed, steps, dimensions and byte size per output |
| `scripts/image-generation/generate_via_hf_space.py` | Reproducible HF Space FLUX generator (SSE/Gradio API) |
| `scripts/image-generation/generate_with_diffusers.py` | Local diffusers fallback script for a GPU-capable machine |
| `scripts/image-generation/build_contact_sheet.py` | Rebuilds `contact-sheet.html` from spec + files on disk |

---

## 3. Per-image manifest and QC notes

| # | File (under `public/images/tcc/`) | Aspect / px | Model | Seed | Size | QC summary |
|---|---|---|---|---|---|---|
| 1 | `ai-learning/tcc-ai-learning-floating-seminar-v1.webp` | 16:9 · 1280×720 | FLUX.1-schnell (4 steps) | 20261218 | 78 KB | Strong surreal orbit of miniature lecture halls, books, globe and glowing cards above a student at a desk; teal studio, brass lamp warm key, cyan trails. Slightly illustrative; one small floating card reads as a laptop shape. Acceptable; candidate for re-roll in reference pass. |
| 2 | `ai-learning/tcc-ai-learning-knowledge-greenhouse-v1.webp` | 4:5 · 1024×1280 | FLUX.1-schnell (4 steps) | 20261219 | 181 KB | Woman watering an open book planted with soil and miniature houses/leaves inside a glasshouse at blue hour; cyan dawn + warm lantern; excellent editorial mood and hands. |
| 3 | `ai-learning/tcc-ai-learning-chalk-orbit-v1.webp` | 1:1 · 1024×1024 | FLUX.1-schnell (4 steps) | 20261220 | 66 KB | Student on stool encircled by a luminous chalk ring with floating glass tiles, globe, miniature lamp against chalkboard; balanced square composition, on-palette. Slightly staged/illustrative. |
| 4 | `ai-agents/tcc-ai-agents-many-handed-conductor-v1.webp` | 16:9 · 1280×720 | FLUX.1-dev (20 steps, 3.5) | 20261221 | 35 KB | Figure seen from behind conducting six arms toward glowing cyan interface cards joined by golden threads; orange spotlight. Clear orchestration metaphor; surreal anatomy intentional and clean; semi-illustrative. |
| 5 | `ai-agents/tcc-ai-agents-agent-constellation-v1.webp` | 1:1 · 1024×1024 | FLUX.1-dev (20 steps, 3.5) | 20261222 | 58 KB | Photoreal explorer in field jacket reaching toward a suspended constellation of translucent tool cards connected by golden threads over a teal twilight lagoon with warm horizon. Best photographic realism in the batch. Minor: one node icon resembles a social-media bird. |
| 6 | `ai-agents/tcc-ai-agents-lighthouse-of-tasks-v1.webp` | 9:16 · 720×1280 | FLUX.1-dev (20 steps, 3.5) | 20261223 | 51 KB | Lighthouse of translucent panels in a teal sea beaming golden light across floating envelopes/cards; lone figure in a small boat. Cinematic painterly-real style; strong vertical storytelling and negative space. |
| 7 | `automation/tcc-ai-automation-quiet-assembly-line-v1.webp` | 16:9 · 1280×720 | FLUX.1-dev (20 steps, 3.5) | 20261224 | 37 KB | Man at a workbench with a glowing brass clockwork box, floating golden paper notes/cranes and a light-rail conveyor under a deep teal funnel of light. Calm craft-line metaphor; single pair of hands (concept called for four arms) but reads clearly. |
| 8 | `automation/tcc-ai-automation-paper-crane-machine-v1.webp` | 4:5 · 1024×1280 | FLUX.1-dev (20 steps, 3.5) | 20261225 | 71 KB | Hands adjusting a brass-and-glass machine as golden paper cranes rise in a warm column against deep teal. Excellent materials, anatomy and metaphor clarity. |
| 9 | `automation/tcc-ai-automation-time-weaver-v1.webp` | 9:16 · 720×1280 | FLUX.1-dev (20 steps, 3.5) | 20261226 | 30 KB | Oversized glass hourglass with brass caps; a small poised woman sits on the upper rim while the falling sand turns into a glowing cyan-and-gold stream with floating task-card fragments across the dark reflective floor. Vertical composition for Stories/Reels; teal/orange/gold palette; calm, premium mood. |

**Batch QC checks:** all nine files verified on disk with `Pillow` (`WEBP` format, intended pixel dimensions, no corruption); no readable text, logos or watermarks; no robots or laptops as subjects; TCC palette present in every frame. Tone/readability was checked at full size by the agent; final brand sign-off is recommended with the supplied references once available.

---

## 4. Honest gaps and conflicts with the brief

1. **Reference images missing.** The four attached references were not present in the workspace. The batch was directed from the written brief only; no “reference analysis” was fabricated. Folder `references/` documents this.
2. **Backend deviation from preference.** The brief named `oc-multi-imagegen` as the preferred plugin/backend. It could not be used without an additional plugin install, server restart and credentials (ChatGPT sign-in/OpenAI/NanoGPT key); the built-in equivalent failed on provider balance; local ComfyUI was not provisioned. The public FLUX Hugging Face Space was the only working high-quality keyless route. The output model is open FLUX.1 (schnell/dev), not a proprietary ad model.
3. **No reference-conditioning / img2img pass.** Without the reference files, style transfer could not be exercised.
4. **Style consistency.** Images 1–3 came from FLUX.1-schnell before switching to FLUX.1-dev for 4–9. Some outputs read as cinematic illustration rather than photographic realism. Concepts, colour grade and surreal physical metaphors are consistent, but a unified reference-conditioned re-render is recommended before large campaign use.
5. **Resolution.** 1024px-class web assets; not high-resolution print masters. A ComfyUI upscaling pass is recommended for hero/print placements.
6. **No keys exposed.** No API keys, tokens or credentials were printed, stored or committed; the HF Space route requires no key.
