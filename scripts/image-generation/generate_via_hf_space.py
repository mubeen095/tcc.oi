#!/usr/bin/env python3
"""Generate TCC surreal concept images with the public FLUX.1-schnell Hugging Face Space.

Backend chosen after testing:
  - built-in generate_image: provider balance empty (failed)
  - local diffusers: ~5 GB model download not viable at this connection speed
  - Pollinations anonymous (sana): low prompt adherence + forced watermark (rejected)
  - Hugging Face Space `black-forest-labs/FLUX.1-dev` Gradio API: no key needed,
    strong prompt adherence and photorealistic rendering, clean 1024px-class output.

This script speaks the Gradio 5 HTTP API directly (no gradio_client dependency):
  POST /gradio_api/call/infer {"data":[prompt, seed, false, width, height, guidance, steps]}
  GET  /gradio_api/call/infer/<event_id>  (SSE -> file URL)
Then downloads the result, verifies dimensions, and writes WebP to the configured path.

Usage:
  python3 generate_via_hf_space.py [--spec docs/image-generation/prompts/batch-01.json]
                                   [--only <substring>] [--force] [--steps 4]
"""
import argparse
import io
import json
import sys
import time
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SPACE = "https://black-forest-labs-flux-1-dev.hf.space"
CALL_URL = f"{SPACE}/gradio_api/call/infer"
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"


def post_json(url: str, payload: dict, timeout: int = 90) -> dict:
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": UA},
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def wait_for_file(event_id: str, timeout: int = 360) -> str:
    url = f"{CALL_URL}/{event_id}"
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/event-stream"})
    event = None
    last_data = None
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        for raw in resp:
            line = raw.decode("utf-8", "replace").strip()
            if line.startswith("event:"):
                event = line.split(":", 1)[1].strip()
            elif line.startswith("data:"):
                last_data = line.split(":", 1)[1].strip()
                if event == "error":
                    raise RuntimeError(f"space error: {last_data}")
                if event == "complete":
                    break
    if not last_data:
        raise RuntimeError("no data received from space")
    parsed = json.loads(last_data)
    if not isinstance(parsed, list) or not parsed or not isinstance(parsed[0], dict) or not parsed[0].get("url"):
        raise RuntimeError(f"unexpected space response: {last_data[:300]}")
    return parsed[0]["url"]


def download(url: str, timeout: int = 120) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def generate_one(item: dict, seed: int, steps: int, guidance: float = 3.5, attempts: int = 6):
    last_err = None
    for attempt in range(1, attempts + 1):
        try:
            width, height = int(item["width"]), int(item["height"])
            payload = {"data": [item["prompt"], seed, False, width, height, guidance, steps]}
            submitted = post_json(CALL_URL, payload)
            event_id = submitted.get("event_id")
            if not event_id:
                raise RuntimeError(f"no event_id in {submitted}")
            file_url = wait_for_file(event_id)
            return download(file_url)
        except Exception as exc:  # noqa: BLE001
            last_err = repr(exc)
            wait = 10 * attempt
            print(f"  attempt {attempt} failed: {last_err}; retrying in {wait}s", flush=True)
            time.sleep(wait)
    raise RuntimeError(f"generation failed: {last_err}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--spec", default="docs/image-generation/prompts/batch-01.json")
    ap.add_argument("--only", default="")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--steps", type=int, default=20)
    ap.add_argument("--guidance", type=float, default=3.5)
    args = ap.parse_args()

    spec_path = Path(args.spec)
    if not spec_path.is_absolute():
        spec_path = ROOT / spec_path
    spec = json.loads(spec_path.read_text())

    results = []
    for idx, item in enumerate(spec["images"], start=1):
        if args.only and args.only not in item["path"]:
            continue
        out = ROOT / item["path"]
        if out.exists() and not args.force:
            print(f"[skip] {item['path']} exists", flush=True)
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        width, height = int(item["width"]), int(item["height"])
        seed = int(item.get("seed", 20261217 + idx))
        print(f"[gen {idx}/{len(spec['images'])}] {item['path']} {width}x{height} seed={seed}", flush=True)
        t0 = time.time()
        data = generate_one(item, seed=seed, steps=args.steps, guidance=args.guidance)
        im = Image.open(io.BytesIO(data)).convert("RGB")
        if im.size != (width, height):
            im = im.resize((width, height), Image.LANCZOS)
        im.save(out, "WEBP", quality=92, method=6)
        print(
            f"  saved {out.relative_to(ROOT)} ({im.size[0]}x{im.size[1]}, "
            f"{out.stat().st_size // 1024} KB) in {time.time() - t0:.1f}s",
            flush=True,
        )
        results.append({
            "path": item["path"],
            "concept": item["concept"],
            "aspect": item["aspect"],
            "width": im.size[0],
            "height": im.size[1],
            "bytes": out.stat().st_size,
            "seed": seed,
            "steps": args.steps,
            "model": "black-forest-labs/FLUX.1-dev (public HF Space)",
            "guidance": args.guidance,
        })
    if results:
        meta_path = ROOT / "docs/image-generation/batch-01-generation-log.json"
        existing = json.loads(meta_path.read_text()) if meta_path.exists() else []
        by_path = {r["path"]: r for r in existing}
        for r in results:
            by_path[r["path"]] = r
        meta_path.write_text(json.dumps(list(by_path.values()), indent=2) + "\n")


if __name__ == "__main__":
    main()
