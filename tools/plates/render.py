"""Rasterise SVG files to PNG/WebP with headless Chrome (full filter support)."""
import sys
import pathlib
from playwright.sync_api import sync_playwright
from PIL import Image

CHROME = "/usr/bin/google-chrome"


def render(svgs, out_dir, width=1200, height=750, scale=1.6, webp=True, quality=82):
    out_dir = pathlib.Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    outs = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
        pg = b.new_page(viewport={"width": width, "height": height}, device_scale_factor=scale)
        for s in svgs:
            s = pathlib.Path(s)
            pg.goto(s.resolve().as_uri())
            pg.wait_for_timeout(60)
            png = out_dir / (s.stem + ".png")
            pg.screenshot(path=str(png), clip={"x": 0, "y": 0, "width": width, "height": height})
            if webp:
                im = Image.open(png).convert("RGB")
                if im.size != (1920, 1200):
                    im = im.resize((1920, 1200), Image.LANCZOS)
                wp = out_dir / (s.stem + ".webp")
                im.save(wp, "WEBP", quality=quality, method=6)
                png.unlink()
                outs.append(wp)
            else:
                outs.append(png)
        b.close()
    return outs


if __name__ == "__main__":
    render(sys.argv[2:], sys.argv[1])
