# 01. Brief and reference analysis

**Project:** The Coding Company — surreal AI visual generation engine  
**Brief source:** `image-brief.txt` (saved to session temp storage)  
**Date:** 17 December 2026

## 1. Reference-image status (honest disclosure)

The brief states that four reference images are attached and are the primary visual benchmark. **No reference image files were attached to the workspace, present in the repository, or reachable by path or URL during this run.**

- Searched the repository and workspace for image attachments/reference files: none found.
- No substitute files were invented or placed in `public/images/tcc/references/`.
- This batch therefore follows the **written art direction in the brief** and the established TCC visual tokens (deep teal, midnight blue, cyan, warm orange, golden highlights, controlled contrast).
- When the four references are supplied, save them untouched in `tcc-site/public/images/tcc/references/` (for example `reference-01.webp` … `reference-04.webp`) and use them as style references for the next generation pass. The backend supports reference-image conditioning (see `02-repository-review.md`).

The absence of visual references is the main limitation of this first batch. Concept originality, physical metaphors and photorealism were directed from the detailed written brief instead.

## 2. Art direction extracted from the brief

| Dimension | Direction applied |
|---|---|
| Genre | Surrealist conceptual advertising photography — premium commercial campaign quality, not illustration or stock photography |
| Subjects | Highly photorealistic people and real 3D objects, natural anatomy, real materials and texture |
| Surrealism | Impossible physical compositions, multiple arms where conceptually meaningful, oversized everyday objects, miniature floating interfaces/environments, objects interacting in impossible ways |
| Metaphor | Every image must communicate a clear idea through a physical metaphor (no decorative tech collage) |
| Environments | Cinematic studio/atelier/diorama spaces with depth, controlled reflections and realistic contact shadows |
| Colour | Deep teal, midnight blue, cyan, warm orange, golden highlights; controlled contrast; not forced dark-only |
| Lighting | Cinematic key/rim lighting, practical warm sources, volumetric haze, realistic shadows |
| Avoid | Generic futuristic tech, robots, laptops, glowing computer screens, generic developers at desks, stock-photo blandness, readable text/logos, watermarks, cartoon style, cyberpunk clutter |
| Formats | 16:9 banners, 4:5 editorial, 1:1 cards, 9:16 social |
| Naming | `tcc-[category]-[concept]-v1.webp` under `public/images/tcc/[category]/` |

## 3. TCC context used for concepts

Concepts represent TCC's real offerings from the website and content transformation:

- **AI learning** — role-based credentials, roadmaps, structured study, practice and building evidence.
- **AI agents** — orchestrating tools, context and tasks; agentic workflows handled by a person rather than autonomous magic.
- **AI automation** — turning messy inputs into reliable, ordered outputs; reducing repetitive work with human judgment kept in control.

The three concepts per category selected for the first production batch are mapped in `03-creative-concepts-15.md` and prompted in full in `04-prompt-library.md`.

## 4. Constraints and decisions

- No reference images available → generation uses written art direction only.
- Backend: built-in `generate_image` failed on empty provider balance; local diffusers was not viable on this machine/connection; the public keyless Hugging Face Space Gradio API for FLUX.1-schnell/FLUX.1-dev was used for the generated finals. See `02-repository-review.md` §6 for the full backend comparison and the four GitHub repositories reviewed.
- Thirteen folders created under `tcc-site/public/images/tcc/`: `references/`, `hero/`, `ai-learning/`, `ai-agents/`, `automation/`, `product-building/`, `community/`, `careers/`, `events/`, `certification/`, `blog/`, `social/`.
- Reference images, when supplied later, must go in `references/` and must never be overwritten.
