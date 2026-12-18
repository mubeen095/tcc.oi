# 07. Recommendations and next steps

**Project:** The Coding Company — surreal AI visual engine  
**Date:** 18 December 2026

---

## 1. Do this first: supply the four reference images

The brief's four reference images are the primary style benchmark and were not available in the workspace. Without them, batch 01 used the written art direction only.

**Action:** place the four untouched files in `tcc-site/public/images/tcc/references/` as `reference-01.<ext>` … `reference-04.<ext>` (never convert or overwrite originals). Then run a reference-conditioned pass:

1. Choose the accepted concepts in `03-creative-concepts-15.md` (including the six reserve concepts: Pencil Compass, Staircase of Pages, Briefcase Hive, Signal Gardener, Domino Garden, Umbrella Conveyor).
2. Use a backend that accepts reference images:
   - built-in `generate_image` with the `images` array (needs OpenCode API balance or free model entitlement), or
   - `oc-multi-imagegen` (`imageedit`) with ChatGPT sign-in / OpenAI Images / NanoGPT key, or
   - `opencode-image-generation` on OpenCode V2 with an OpenAI-compatible image key, or
   - ComfyUI + `comfyui-workflows` with IP-Adapter/ControlNet for precise style inheritance.
3. Pass references with a prompt that clearly separates **inherit** (photographic art direction, surreal physical metaphor, lighting, colour grade, compositing) from **create** (the new TCC scene) and **avoid** (copying the reference's subject/composition).
4. Generate 2–3 variations per concept and QC against `05-workflow-and-pipeline.md` §4.
5. Save accepted finals as `-v2.webp` (do not overwrite batch-01 `-v1` files); update `contact-sheet.html` and the delivery report.

## 2. Raise production quality for campaign use

Batch 01 finals are 1024px-class WebP files generated with FLUX.1-schnell/dev through a free public Space. For paid media, homepage hero, or print:

- **Use a paid or local backend** for higher resolution, batch stability and reference conditioning:
  - FLUX.1 Krea/dev/Pro, Nano Banana, GPT Image or Seedream via an API key; or
  - local ComfyUI with `envynity/comfyui-workflows` (SDXL/FLUX + refiner/upscaler) on a GPU machine.
- **Upscale** accepted masters with a ComfyUI upscaler node (ESRGAN/SUPIR) or model API; record actual dimensions in the delivery report; do not claim print resolution unless verified.
- **Unify the look:** images 1–3 (FLUX.1-schnell) are slightly more illustrative than 5/8 (FLUX.1-dev). A consistent re-render of the three AI-learning concepts with FLUX.1-dev or the reference-conditioned model will improve the set's cohesion.
- **Re-roll candidates flagged in QC:** Floating Seminar has a small laptop-like floating card (remove via prompt tweak/seed); Agent Constellation has one node icon that reads like a social-media bird; Quiet Assembly Line ended with a single pair of hands rather than the four-arm metaphor (still readable, optional re-roll).

## 3. Derive format variants and folder placements

Batch 01 covers 16:9, 4:5, 1:1 and 9:16 across nine masters. For campaign rollout:

- Create `hero/` 16:9 crops from Floating Seminar, Many-Handed Conductor and Quiet Assembly Line.
- Create `social/` 1:1 and 9:16 crops or native re-generations from Agent Constellation (1:1) and Lighthouse of Tasks / Time Weaver (9:16).
- Create `blog/` 4:5 editorial assets from Knowledge Greenhouse, Paper Crane Machine and the four AI-learning reserve concepts.
- Keep `product-building/`, `community/`, `careers/`, `events/` and `certification/` folders for concepted future batches following the same template and palette.
- Do not recolour beyond light overlays in Figma; use `design/figma-kit/tokens.json` for palette values.

## 4. Operational setup for repeatable production

### Option A — Built-in `generate_image` (simplest)

Top up the OpenCode API balance or switch to an entitled free model; then call `tools.generate_image({ prompt, path, images })` from OpenCode. Supports reference images and edits; no new plugin needed.

### Option B — `oc-multi-imagegen` plugin

Add `"plugin": ["oc-multi-imagegen"]` to OpenCode config, restart the server, authenticate with ChatGPT/Codex or configure `OC_MULTI_IMAGEGEN_BACKEND` + OpenAI/NanoGPT keys per its README. Use `imagegen` for text-to-image and `imageedit` for reference/mask edits. Never commit keys.

### Option C — `opencode-image-generation` (OpenCode V2)

`opencode plugin add github:JeanRGW/opencode-image-generation#v0.2.0`; configure `baseURL`, `model`, `apiKeyEnv: "OPENAI_API_KEY"` in `~/.config/opencode/opencode.jsonc`, set the key in the background server environment, restart. Supports `generate_image`, `edit_image`, `list_image_models`, batches and up to 4K sizes.

### Option D — ComfyUI + `comfyui-workflows` (maximum control)

Provision a GPU machine/cloud instance, install ComfyUI + checkpoints, clone `envynity/comfyui-workflows` and call `scripts/run.py workflows/sdxl/txt2img.json --prompt "..." --server http://127.0.0.1:8188`. Best path for reference conditioning (IP-Adapter/ControlNet), upscaling and consistent batch generation. This workspace is x86_64 with 16 GB RAM and no GPU, so it was not provisioned here.

## 5. Governance and honest documentation

- **Keep the manifest current:** when new images are generated, update `docs/image-generation/prompts/batch-01.json` (new batch file for batch 02), `batch-01-generation-log.json`, `contact-sheet.html` and the delivery report with actual model, seed, dimensions and QC result.
- **Do not claim reference matching** until the reference images are supplied and a reference-conditioned pass is completed.
- **No invented captions or claims:** image captions/alt text on the website should describe the visual metaphor, not imply outcomes, salaries, placement guarantees or partnerships.
- **Licensing/usage check:** FLUX.1-schnell is Apache-2.0; FLUX.1-dev is non-commercial under its model licence (commercial use requires a licence from Black Forest Labs or a commercial provider). Verify licence terms for any commercial campaign use before publishing `FLUX.1-dev` outputs, or regenerate with a commercially licensed model/endpoint.
- **No secrets in repo:** never commit API keys, tokens, `.env` files or private reference assets. The current scripts require no keys.
- **Keep `public/images/tcc/references/` untouched** and exclude private working files from deployment if they are not meant to be public.
