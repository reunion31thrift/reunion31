"""Make small WebP copies of site photos so pages load fast.
For each image under public/images/uploads, writes
public/images/thumbs/<same path>-480.webp and -960.webp (skips ones already made).
Run: python3 scripts/make-thumbs.py   (needs Pillow: pip install pillow)
"""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/images/uploads"
OUT = ROOT / "public/images/thumbs"
SIZES = (480, 960)
EXTS = {".jpg", ".jpeg", ".png", ".webp"}

made = 0
for src in sorted(SRC.rglob("*")):
    if src.suffix.lower() not in EXTS or not src.is_file():
        continue
    rel = src.relative_to(SRC).with_suffix("")
    todo = [w for w in SIZES if not (OUT / f"{rel}-{w}.webp").exists()]
    if not todo:
        continue
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        for w in todo:
            dst = OUT / f"{rel}-{w}.webp"
            dst.parent.mkdir(parents=True, exist_ok=True)
            t = im.copy()
            if t.width > w:
                t = t.resize((w, round(t.height * w / t.width)), Image.LANCZOS)
            t.save(dst, "WEBP", quality=78, method=5)
            made += 1
print(f"Made {made} thumbnails")
