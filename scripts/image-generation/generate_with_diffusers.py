#!/usr/bin/env python3
"""Generate TCC surreal concept images locally with Hugging Face diffusers.

This is the reproducible local fallback used when the built-in image tool's
provider balance/credentials are unavailable. It supports SD-Turbo (1-4 steps)
and standard SD 1.5/SD 2.1 pipelines with a negative prompt.

Usage:
  python generate_with_diffusers.py --spec docs/image-generation/prompts/batch-01.json \
      --model stabilityai/sd-turbo --steps 2 --only ai-learning
"""
import argparse
import json
import time
from pathlib import Path

import torch
from diffusers import AutoPipelineForText2Image
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]


def parse_args():
    p = argparse.ArgumentParser()
    p.add_argument("--spec", required=True, help="JSON prompt spec path (relative to repo root or absolute)")
    p.add_argument("--model", default="stabilityai/sd-turbo")
    p.add_argument("--steps", type=int, default=2)
    p.add_argument("--guidance", type=float, default=0.0)
    p.add_argument("--seed", type=int, default=20261217)
    p.add_argument("--only", default="", help="Only generate entries whose path contains this substring")
    p.add_argument("--force", action="store_true")
    p.add_argument("--dtype", choices=["float32", "float16", "bfloat16"], default="float32")
    return p.parse_args()


def main():
    args = parse_args()
    spec_path = Path(args.spec)
    if not spec_path.is_absolute():
        spec_path = ROOT / spec_path
    spec = json.loads(spec_path.read_text())
    dtype = {"float32": torch.float32, "float16": torch.float16, "bfloat16": torch.bfloat16}[args.dtype]

    print(f"Loading {args.model} ({args.dtype})...", flush=True)
    t0 = time.time()
    pipe = AutoPipelineForText2Image.from_pretrained(
        args.model,
        torch_dtype=dtype,
        safety_checker=None,
        requires_safety_checker=False,
    )
    pipe.set_progress_bar_config(disable=True)
    if hasattr(pipe, "enable_attention_slicing"):
        pipe.enable_attention_slicing()
    if getattr(pipe, "vae", None) is not None and hasattr(pipe.vae, "enable_slicing"):
        pipe.vae.enable_slicing()
    print(f"Loaded in {time.time() - t0:.1f}s", flush=True)

    negative = spec.get("negative_prompt", "")
    negative = ", ".join(spec.get("negative_prompt", [])) if isinstance(negative, list) else negative
    is_turbo = "turbo" in args.model.lower()

    for idx, item in enumerate(spec["images"], start=1):
        if args.only and args.only not in item["path"]:
            continue
        out = ROOT / item["path"]
        if out.exists() and not args.force:
            print(f"[skip] {item['path']} exists", flush=True)
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        width = item.get("width", 512)
        height = item.get("height", 512)
        steps = item.get("steps", args.steps)
        guidance = item.get("guidance", 0.0 if is_turbo else args.guidance)
        seed = item.get("seed", args.seed + idx)
        gen = torch.Generator(device="cpu").manual_seed(seed)
        kwargs = dict(
            prompt=item["prompt"],
            width=width,
            height=height,
            num_inference_steps=steps,
            generator=gen,
        )
        if not is_turbo or guidance > 1.0:
            kwargs["guidance_scale"] = guidance
            if negative:
                kwargs["negative_prompt"] = negative
        print(f"[gen {idx}/{len(spec['images'])}] {item['path']} {width}x{height} steps={steps} seed={seed}", flush=True)
        t1 = time.time()
        with torch.inference_mode():
            result = pipe(**kwargs).images[0]
        result = result.convert("RGB")
        result.save(out, "WEBP", quality=92, method=6)
        print(f"  saved {out.relative_to(ROOT)} in {time.time() - t1:.1f}s", flush=True)


if __name__ == "__main__":
    main()
