# 02. Repository review and backend selection

**Date:** 17 December 2026

The four repositories named in the brief were inspected (READMEs and documented capabilities) before deciding what to install. The goal was the simplest reliable solution that works with OpenCode and supports the required workflow.

## 1. Repository findings

### 1.1 `imarshallwidjaja/oc-multi-imagegen` (PRIMARY)

- OpenCode plugin (npm package `oc-multi-imagegen`) that exposes `imagegen` and `imageedit` tools inside OpenCode.
- Backends:
  - **Codex** (default): uses an OpenCode ChatGPT sign-in; seven size presets; model/quality not verifiable.
  - **OpenAI Images API**: requires an OpenAI API key; native pixel sizes, masks, SVG/GIF output.
  - **NanoGPT**: requires a NanoGPT API key.
  - **OpenCode (OpenCode 2 only)**: uses image models of providers already connected to OpenCode; supports aspect ratio and resolution.
- Supports reference images and edits, local file outputs, PNG/JPEG/WebP.
- Requirements: plugin entry in OpenCode configuration plus sign-in/API credentials; restart of the server that loads the plugin.
- Practical observation: the built-in `generate_image` tool available in this session provides the same core capabilities the brief needs (text-to-image, reference images, editing, saving local files) without installing a plugin or adding credentials.

### 1.2 `Comfy-Org/ComfyUI` (ADVANCED)

- Full local/desktop/cloud node-graph engine for image, video, audio and 3D generation.
- Supports SDXL, FLUX, Qwen Image, HiDream and many other models; supports reference conditioning, inpainting, upscaling, LoRA/ControlNet, API endpoints.
- Drives the most control but requires a local Python/PyTorch environment, model checkpoints (multi-GB downloads), GPU/VRAM or a Comfy Cloud account; manual install or Comfy Desktop/CLI.
- No local ComfyUI instance, checkpoints or GPU pipeline was configured in this workspace. Installing it would not be the simplest reliable path for this batch.

### 1.3 `envynity/comfyui-workflows` (WORKFLOW LIBRARY)

- Curated ComfyUI API-format workflow JSONs: SDXL text-to-image, img2img, refiner, FLUX.1 text-to-image, LTX-Video.
- Includes a Python CLI (`scripts/run.py`) using `requests` to submit workflows to a ComfyUI server (`/prompt`).
- Still depends on a running ComfyUI server, downloaded models and Python 3.10+.
- Useful as a future batch/upscaling workflow library when ComfyUI is provisioned, but not usable standalone.

### 1.4 `JeanRGW/opencode-image-generation` (ADDITIONAL OPTION)

- OpenCode **V2** plugin exposing `generate_image`, `list_image_models`, `edit_image` through an OpenAI-compatible API/gateway.
- Requires `OPENAI_API_KEY` (or gateway key), a configured base URL/model, plugin installation and OpenCode service restart.
- Supports aspect ratios, sizes up to 4K, PNG/JPEG/WebP, batches, reference images for edits.
- Not installed: this session already exposes an equivalent `generate_image` tool; no image API key was found in the environment, and installing a V2 plugin not needed by the active environment would add risk without benefit.

## 2. Credential and environment check

| Item | Status |
|---|---|
| Image API key in environment (`OPENAI_API_KEY`, etc.) | Not present / not required for built-in tool |
| Local ComfyUI server / GPU / checkpoints | Not configured |
| Built-in `generate_image` tool | Available and used |
| Built-in reference-image support | Supported via `images` parameter (local paths or URLs) |
| Built-in edit support | Supported via `prompt` + `images` |

No keys or secrets were printed, stored or committed.

## 3. Initial decision (superseded by §6 execution findings)

The initial plan selected the built-in `generate_image` tool because it is already installed in the current OpenCode environment and covers text-to-image, reference-image conditioning, editing and saving to local paths. However, the built-in provider returned an empty-balance error at execution time (see §6), so the **actual backend used for batch 01** is the public Hugging Face Space Gradio API for `black-forest-labs/FLUX.1-dev` / `FLUX.1-schnell` (also keyless and already available). Use the built-in `generate_image` tool once an OpenCode API balance/free model entitlement or reference-image key is available; ComfyUI + `comfyui-workflows` remains the recommended upgrade path for local model control, reference conditioning and upscaling when GPU infrastructure and checkpoints are available.

## 4. Optional installation instructions (not executed here)

### `oc-multi-imagegen` (if adopting later)

```jsonc
{
  "plugin": ["oc-multi-imagegen"]
}
```

Restart the OpenCode server after adding the plugin, sign in with ChatGPT for the default Codex backend (or configure `OC_MULTI_IMAGEGEN_BACKEND` plus credentials per its docs), then restart.

### `opencode-image-generation` (OpenCode V2, if adopting later)

```sh
opencode plugin add github:JeanRGW/opencode-image-generation#v0.2.0
```

Configure the plugin in `~/.config/opencode/opencode.jsonc` with `baseURL`, `model` and `apiKeyEnv: "OPENAI_API_KEY"`, set the key in the background server environment, and restart the service. Never commit keys.

### ComfyUI + `comfyui-workflows` (future local/batch control)

```sh
git clone https://github.com/Comfy-Org/ComfyUI.git
cd ComfyUI
pip install -r requirements.txt
python main.py
# In another directory:
# pip install requests
# python scripts/run.py workflows/sdxl/txt2img.json --prompt "..." --server http://127.0.0.1:8188
```

Download checkpoints into `models/checkpoints`; use `workflows/sdxl/refiner.json` or img2img workflows for reference-guided passes and upscaling nodes where available.

## 5. Practical capability comparison

| Need | Built-in `generate_image` | oc-multi-imagegen | ComfyUI + workflows | opencode-image-generation |
|---|---|---|---|---|
| Works now without extra setup | Yes | Needs plugin + auth | Needs Python/GPU/models | Needs V2 plugin + API key |
| Text-to-image | Yes | Yes | Yes | Yes |
| Reference-image guidance | Yes (`images`) | Yes (`imageedit`) | Yes (IP-Adapter/ControlNet/etc.) | Yes via edit endpoint |
| Multiple variations | One image per call | Yes | Yes (batch/API) | Yes (up to batch cap) |
| Aspect ratio control | Prompt-specified; provider decides | Presets/API dependent | Full pixel control | Aspect ratio/size parameters |
| Upscaling | Not built in | Model-dependent | Yes (ESRGAN/SUPIR etc.) | Size up to 4K |
| Setup complexity | None | Low–medium | High | Medium |

## 6. Execution findings and final backend used

Four approaches were tried in order before settling on the backend that produced the batch 1 images:

### 6.1 Built-in `generate_image` tool — failed (provider balance empty)

The first anchor calls were submitted through the built-in `generate_image` tool (default model `opencode/muse-image-2.0`). All three returned:

> `Image request failed ... This model is from OpenCode API, which is billed from your balance. Your balance is empty. Add balance ..., or switch to an OpenCode Go or free model.`

**Credentials/quota needed for this route:** an OpenCode API balance top-up / Go or free entitlement; or `oc-multi-imagegen` with ChatGPT sign-in / OpenAI Images key / NanoGPT key; or `opencode-image-generation` with an `OPENAI_API_KEY`. No API keys were present in the environment.

### 6.2 Local `diffusers` inference — not viable on this machine/network

A local Python venv was created and `torch`/`diffusers` installation started, and `scripts/image-generation/generate_with_diffusers.py` was written as a reproducible local fallback. However:

- the machine is x86_64 (no CUDA/MPS acceleration) with 16 GB RAM;
- the network measured ~150–465 KB/s; the ~5.2 GB SD-Turbo model download alone would take hours, and unauthenticated older SD checkpoints on the Hub returned 401/000.

The install/model download was stopped to avoid wasting time; the script remains available for a machine with GPU acceleration or a faster connection.

### 6.3 Pollinations keyless endpoint — tested and rejected

`https://image.pollinations.ai` worked without a key, but anonymous access exposed only the `sana` model. Test output showed weak prompt adherence (surreal elements dropped), soft detail and a forced `pollinations.ai` watermark despite `nologo=true`. Not acceptable for premium campaign imagery, so it was not used for finals.

### 6.4 Hugging Face Space `black-forest-labs/FLUX.1-dev` (and `.1-schnell`) — used

The public Gradio API of the official Hugging Face Space was called directly over HTTP (no API key, no plugin install, no `gradio_client` dependency):

- `POST https://black-forest-labs-flux-1-dev.hf.space/gradio_api/call/infer` with `[prompt, seed, randomize_seed=false, width, height, guidance_scale, num_inference_steps]`;
- `GET .../gradio_api/call/infer/<event_id>` (SSE) returns a downloadable WebP;
- script: `scripts/image-generation/generate_via_hf_space.py`, prompt spec: `docs/image-generation/prompts/batch-01.json`.

Findings:

- **FLUX.1-schnell** (4 steps) produced the first three AI-learning images before switching to **FLUX.1-dev** (20 steps, guidance 3.5) for stronger realism/prompt adherence on the remaining concepts.
- Anonymous zeroGPU quota is shared per network and runs out after roughly four images; calls return `event: error` / `data: null`. Retrying later (the quota reset at the day boundary) completed the batch. The exact per-image model, seed, dimensions and file size are recorded in `docs/image-generation/batch-01-generation-log.json`.
- Output resolution is 1024px-class (1280×720, 1024×1280, 1024×1024, 720×1280) — suitable for web/Figma layouts; not print-scale masters.
- No keys, balances, tokens or account identifiers were printed, stored or committed.

## 7. Honest limitations

- **Reference images absent:** the four supplied brief references were not in the workspace, so no reference-image conditioning was exercised. The batch follows the written art direction and TCC palette.
- **Stylistic variation:** FLUX.1-schnell (images 1–3) and FLUX.1-dev (images 4–9) have slightly different rendering tendencies; some results read as cinematic illustration rather than pure photography. See `06-delivery-report.md` for a per-image QC table.
- **No dedicated upscaler:** delivered files are native generation size (1024px class). A future ComfyUI/`comfyui-workflows` upscaling pass can enlarge selected finals without rethinking concepts.
- **Quota-dependent batch runs:** the free HF Space route needs spacing/retries for larger batches; for routine production, provision a paid API key or local ComfyUI.
- The same prompts, concepts and scripts can be re-run against a paid backend with reference images at higher resolution without rewriting the creative work.
