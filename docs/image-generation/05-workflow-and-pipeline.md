# 05. Image-generation workflow and pipeline

This document defines the repeatable creative production workflow for TCC surrealist concepts. It is backend-agnostic: it works with the built-in `generate_image` tool used for batch 1, with `oc-multi-imagegen`, or with ComfyUI API workflows later.

## 1. End-to-end workflow

| Step | Action | Output / artefact |
|---|---|---|
| 1 | Receive a topic or website section (e.g. CERT+ learning, AI agents, automation) | Brief line |
| 2 | Analyse meaning, audience and the real TCC product boundary (no invented claims) | 2–3 sentence concept brief |
| 3 | Develop **five unusual visual concepts** using physical metaphors, never defaulting to people at laptops | Concept list (see `03-creative-concepts-15.md`) |
| 4 | Select the strongest concept(s) using clarity, originality, brand fit and format fit | Selection table with aspect ratio |
| 5 | Write a full prompt from the reusable template: subject, metaphor, environment, surreal element, camera, composition, lighting, materials, colour, photorealism, aspect ratio, negative instructions | Prompt entry in `04-prompt-library.md` |
| 6 | Attach reference images when supplied (`images` array, untouched in `public/images/tcc/references/`); otherwise follow written art direction | Reference-conditioned prompt |
| 7 | Generate 1–3 variations per selected concept to the target folder/filename | Raw generated files |
| 8 | Evaluate every result against the QC checklist (§4) | Accept / regenerate / edit decision |
| 9 | Regenerate weak results (or edit with a reference) — do not ship rejected images | Final selected files |
| 10 | Normalise format to WebP at the naming convention, verify dimensions, record paths | `tcc-[category]-[concept]-v1.webp` in category folders |
| 11 | Update contact sheet, delivery report and recommendations | `contact-sheet.html`, `06-delivery-report.md` |

### Batch generation

- Use one tool call per image; for multiple variations, submit calls in parallel batches (3 at a time keeps quota and review manageable).
- For the **first batch**, generate one anchor per category first, review them for art direction, then generate the remaining variations (using accepted anchors as style references where the backend supports reference images).
- Keep all generated source files; never overwrite accepted finals. New attempts increment the version (`-v2`, `-v3`).

### Reference-image-to-image and editing

- Always store supplied references separately in `tcc-site/public/images/tcc/references/` and never modify or overwrite them.
- For style transfer, pass the reference(s) in the `images` array and split the prompt into:
  1. **Inherit:** photographic realism, surreal physical metaphor, lighting, colour grade, compositing quality.
  2. **Create:** the new TCC scene in full detail.
  3. **Avoid:** copying the reference's subject/composition or any logos/text.
- For edits, name what to keep and what to change; inspect the result because edits are generative, not pixel-exact patches.
- When the backend supports masks/transparent background (OpenAI Images via `oc-multi-imagegen`), request cut-outs for Figma layers after the main campaign scene is approved.

### Upscaling

- Built-in `generate_image` has no dedicated upscaler. Request the largest native output available in prompt/model settings; keep master files.
- Recommended future upscale pass: ComfyUI + `comfyui-workflows` with an upscaler node (ESRGAN/SUPIR or FLUX refiner) once local GPU/ComfyUI is provisioned.
- Do not invent resolution claims: record actual pixel dimensions in the delivery report.

## 2. Folder and naming convention

```text
tcc-site/public/images/tcc/
├── references/          # supplied reference images, never overwritten
├── hero/                # 16:9 hero/banner crops
├── ai-learning/
├── ai-agents/
├── automation/
├── product-building/
├── community/
├── careers/
├── events/
├── certification/
├── blog/                # 4:5 or 16:9 editorial imagery
├── social/              # 1:1 and 9:16 social crops
└── contact-sheet.html   # visual overview
```

- File naming: `tcc-[category]-[concept]-v1.webp`
  - `category`: `ai-learning`, `ai-agents`, `automation`, etc.
  - `concept`: kebab-case concept slug (e.g. `floating-seminar`).
  - `version`: `v1`, `v2` … only bump for new generations of the same concept.
- Aspect ratios:
  - 16:9 → website banners (also suitable for `hero/`)
  - 4:5 → editorial/blog
  - 1:1 → website cards
  - 9:16 → social stories/reels
- Copies/crops for other folders are derived from the master and keep a clear source reference in the delivery report.

## 3. Reusable prompt template

See `04-prompt-library.md` §1–§2. Minimum required fields:

1. Main subject
2. Conceptual metaphor
3. Physical environment
4. Surreal elements
5. Camera angle
6. Composition
7. Lighting
8. Materials and textures
9. Colour treatment
10. Photorealism requirements
11. Aspect ratio
12. Negative instructions

## 4. Quality-control checklist

Score every image pass/fail on each item; reject and regenerate if any hard fail:

| Check | Pass criteria | Hard fail examples |
|---|---|---|
| Reference artistic direction | Matches surrealist conceptual advertising brief; cinematic, premium | Generic stock photo, flat illustration |
| Concept originality | Clear, unexpected physical metaphor; not a cliché | Person with laptop, robot, floating “AI” text |
| Photorealism | Believable materials, reflections, skin, shadows | Obvious 3D/cartoon/plastic look |
| Composition | Strong focal hierarchy, breathing room for copy, correct aspect ratio | Cluttered frame, accidental crop, unusable negative space |
| Subject quality | Natural face, expression and posture | Distorted face, uncanny gaze |
| Anatomy | Correct hands and limbs; multiple arms only if natural and clear | Extra/fused fingers, mangled hands, wrong arm count |
| Lighting | Controlled contrast, coherent key/rim sources, readable shadows | Blown highlights, muddy darks, inconsistent shadows |
| Colour consistency | Deep teal, midnight blue, cyan, warm orange, golden highlights | Off-palette neon, oversaturation, harsh black crush |
| Visual clarity | Idea reads in 2 seconds at thumbnail size | Ambiguous scene, illegible metaphor |
| TCC suitability | Premium, credible, safe for brand; no readable text/logos | Gibberish text, watermarks, aggressive/NSFW cues |

**Evaluation loop:** generate → inspect at full size and thumbnail → score → regenerate weak prompts with clarified subject/anatomy/colour → keep only accepted files; record rejected attempts separately in the delivery report (not shipped as finals).

## 5. Figma handoff

- Deliver WebP masters with consistent naming and actual dimensions recorded.
- Include a visual contact sheet (`contact-sheet.html`) with aspect ratio and path labels.
- For components needing cut-outs, generate transparent variants via an edit pass (model-dependent) and inspect alpha edges on light and dark backgrounds.
- Import masters at 1x; keep the master file untouched; create crops in Figma using frames at 16:9, 4:5, 1:1 and 9:16.
- Tokens/palette reference: `design/figma-kit/tokens.json`; do not recolour generated photography beyond light overlay treatment in Figma.

## 6. Automation notes (OpenCode)

- **Backend used for batch 01:** `scripts/image-generation/generate_via_hf_space.py` calls the public `black-forest-labs/FLUX.1-dev` Hugging Face Space Gradio API (no key). It reads the prompt JSON, submits each prompt with seed/width/height/guidance/steps, streams the SSE result, downloads the WebP and records a generation log. It retries when the shared anonymous zeroGPU quota temporarily returns `event: error` / `data: null`.
- The built-in `generate_image` tool remains the preferred route when an OpenCode API balance or reference-capable key is available (`tools.generate_image({ prompt, path, images })`); it failed here only because the provider balance was empty.
- `scripts/image-generation/generate_with_diffusers.py` is the local GPU/CPU fallback for a machine with adequate compute/bandwidth; it was not usable at this machine's x86_64 CPU and connection speed.
- Batch scripting pattern:
  1. Store prompts in a JSON or Markdown table (`concept`, `aspect`, `prompt`, `target_path`).
  2. Loop over prompts; call the image tool; capture the returned saved path.
  3. Convert/normalise format to `.webp` with `sips` or `ffmpeg` if the backend returns PNG/JPEG.
  4. Inspect dimensions (`sips -g pixelWidth -g pixelHeight`).
  5. Review with the QC checklist; regenerate rejects to `-v2`.
- Never print, log or commit API keys. If using external backends, keep keys in server environment variables and reference the variable name only.

## 7. Failure handling

- If a generation call fails due to missing credentials/quota: stop retrying the same call, record the exact error (without secrets), document which credential/balance is required, and continue with everything that does not depend on it (folders, concepts, prompts, contact sheet scaffold, recommendations).
- Do not claim an image exists unless the saved file is verified on disk. Do not ship placeholders as generated finals.
- If reference images are missing, proceed from the written art direction and flag the limitation clearly; never fabricate “reference analysis”.
