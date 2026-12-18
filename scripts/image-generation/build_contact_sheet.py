#!/usr/bin/env python3
"""Build the TCC surreal image contact sheet from generated batch files.

Reads docs/image-generation/prompts/batch-01.json and checks the actual files on
disk, then writes tcc-site/public/images/tcc/contact-sheet.html (self-contained,
relative image paths, dark TCC palette).

Usage: python3 scripts/image-generation/build_contact_sheet.py
"""
import html
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SPEC = ROOT / "docs/image-generation/prompts/batch-01.json"
OUT = ROOT / "tcc-site/public/images/tcc/contact-sheet.html"


def main() -> None:
    spec = json.loads(SPEC.read_text())
    cards = []
    present = 0
    for idx, item in enumerate(spec["images"], start=1):
        abs_path = ROOT / item["path"]
        rel = Path("../../..") / Path(item["path"]).relative_to("tcc-site/public")  # relative to images/tcc/
        rel_from_sheet = Path(item["path"]).relative_to("tcc-site/public/images/tcc")
        if abs_path.exists():
            with Image.open(abs_path) as im:
                w, h = im.size
            size = f"{w} × {h} px · {abs_path.stat().st_size / 1024:.0f} KB"
            present += 1
            img = f'<img src="{html.escape(str(rel_from_sheet))}" alt="{html.escape(item["concept"].replace("-", " ").title())}" loading="lazy" />'
            status = "Generated"
            cls = "card"
        else:
            size = f"{item['width']} × {item['height']} px · pending"
            img = '<div class="pending">Awaiting generation</div>'
            status = "Pending"
            cls = "card pending-card"
        cards.append(
            f'''<article class="{cls}">
  <div class="frame aspect-{item['aspect'].replace(':', 'x')}">{img}</div>
  <div class="meta">
    <div class="row"><span class="num">{idx:02d}</span><span class="badge">{html.escape(item["aspect"])}</span><span class="status">{status}</span></div>
    <h3>{html.escape(item["concept"].replace("-", " ").title())}</h3>
    <p class="cat">{html.escape(item["category"].replace("-", " ").title())}</p>
    <p class="path">{html.escape(item["path"].split("/tcc/")[-1])}</p>
    <p class="size">{html.escape(size)}</p>
  </div>
</article>'''
        )

    doc = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>TCC Surreal AI Imagery — Batch 01 Contact Sheet</title>
<style>
  :root {{
    --midnight: #071d26;
    --teal: #0b3c49;
    --teal-2: #0f4f5e;
    --cyan: #58d6e8;
    --orange: #f29b4b;
    --gold: #e8c06a;
    --ink: #eaf6f7;
    --muted: #9fc4ca;
    --line: rgba(88, 214, 232, 0.22);
  }}
  * {{ box-sizing: border-box; }}
  body {{
    margin: 0; padding: 40px clamp(18px, 4vw, 56px) 72px;
    background: radial-gradient(1200px 600px at 15% -10%, #0f4f5e 0%, var(--midnight) 58%) fixed;
    color: var(--ink);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, Helvetica, Arial, sans-serif;
    line-height: 1.5;
  }}
  header {{ max-width: 920px; margin-bottom: 34px; }}
  .kicker {{ color: var(--cyan); letter-spacing: .16em; text-transform: uppercase; font-size: 12px; font-weight: 700; }}
  h1 {{ font-size: clamp(28px, 4vw, 44px); line-height: 1.12; margin: 10px 0 12px; }}
  .lede {{ color: var(--muted); max-width: 760px; font-size: 15px; }}
  .stats {{ display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }}
  .stat {{ border: 1px solid var(--line); background: rgba(11, 60, 73, .55); padding: 6px 12px; border-radius: 999px; font-size: 12px; color: var(--ink); }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 22px; }}
  .card {{
    background: linear-gradient(160deg, rgba(15, 79, 94, .72), rgba(7, 29, 38, .94));
    border: 1px solid var(--line); border-radius: 16px; overflow: hidden;
    box-shadow: 0 18px 44px rgba(0, 0, 0, .34);
  }}
  .pending-card {{ border-style: dashed; opacity: .78; }}
  .frame {{ display: flex; align-items: center; justify-content: center; background: #05161d; overflow: hidden; }}
  .frame img {{ display: block; width: 100%; height: 100%; object-fit: cover; }}
  .aspect-16x9 .frame, .frame.aspect-16x9 {{ aspect-ratio: 16 / 9; }}
  .aspect-4x5 .frame, .frame.aspect-4x5 {{ aspect-5 / 4; aspect-ratio: 4 / 5; }}
  .aspect-1x1 .frame, .frame.aspect-1x1 {{ aspect-ratio: 1 / 1; }}
  .aspect-9x16 .frame, .frame.aspect-9x16 {{ aspect-ratio: 9 / 16; max-height: 520px; }}
  .pending {{ color: var(--muted); font-size: 13px; padding: 40px 12px; text-align: center; }}
  .meta {{ padding: 14px 16px 16px; }}
  .row {{ display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }}
  .num {{ font-size: 11px; font-weight: 700; color: var(--gold); letter-spacing: .08em; }}
  .badge {{ font-size: 11px; border: 1px solid var(--line); border-radius: 999px; padding: 2px 8px; color: var(--cyan); }}
  .status {{ margin-left: auto; font-size: 10px; text-transform: uppercase; letter-spacing: .1em; color: var(--muted); }}
  h3 {{ margin: 0 0 2px; font-size: 17px; line-height: 1.25; }}
  .cat {{ margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: var(--orange); }}
  .path {{ margin: 0; font-size: 11px; color: var(--muted); word-break: break-all; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }}
  .size {{ margin: 4px 0 0; font-size: 11px; color: var(--muted); }}
  footer {{ margin-top: 36px; color: var(--muted); font-size: 12px; max-width: 900px; }}
  footer strong {{ color: var(--ink); }}
</style>
</head>
<body>
<header>
  <div class="kicker">The Coding Company · Surreal AI Visual Engine</div>
  <h1>Batch 01 — AI learning, AI agents &amp; AI automation</h1>
  <p class="lede">Photorealistic surrealist conceptual advertising direction in deep teal, midnight blue, cyan, warm orange and golden highlights. Nine selected concepts across 16:9, 4:5, 1:1 and 9:16 formats. No robots, no laptops, no readable text.</p>
  <div class="stats">
    <span class="stat">{present} / {len(spec['images'])} generated</span>
    <span class="stat">15 concepts defined (9 in batch 01, 6 reserve)</span>
    <span class="stat">Backend: FLUX via public Hugging Face Space API</span>
    <span class="stat">Reference images: not supplied (written art direction used)</span>
  </div>
</header>
<main class="grid">
{''.join(cards)}
</main>
<footer>
  <p><strong>Naming:</strong> <code>tcc-[category]-[concept]-v1.webp</code> under <code>public/images/tcc/[category]/</code>.</p>
  <p>Concepts, full prompts, workflow, repository review and delivery notes live in <code>docs/image-generation/</code>. Supplied reference images (when available) belong in <code>public/images/tcc/references/</code> and were not replaced with invented substitutes.</p>
</footer>
</body>
</html>
'''
    OUT.write_text(doc)
    print(f"wrote {OUT.relative_to(ROOT)} ({present}/{len(spec['images'])} generated)")


if __name__ == "__main__":
    main()
