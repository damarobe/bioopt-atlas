"""Build biology plates: python3 build.py [ids...]  (writes SVG masters + WebP)."""
import sys
import pathlib
import importlib

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SVG_DIR = HERE / "out"
IMG_DIR = ROOT / "assets" / "plates"

MODULES = ["species_a", "species_b", "species_c", "species_d", "species_e", "species_f", "species_g", "species_h", "species_i", "species_j", "species_k", "species_l", "species_m", "species_n"]


def all_plates():
    reg = {}
    for m in MODULES:
        try:
            mod = importlib.import_module(m)
        except ModuleNotFoundError:
            continue
        reg.update(mod.PLATES)
    return reg


if __name__ == "__main__":
    sys.path.insert(0, str(HERE))
    reg = all_plates()
    ids = sys.argv[1:] or list(reg)
    SVG_DIR.mkdir(parents=True, exist_ok=True)
    files = []
    for i in ids:
        P = reg[i]()
        f = SVG_DIR / f"{i}.svg"
        f.write_text(P.svg(i), encoding="utf-8")
        files.append(f)
        print(i, f.stat().st_size // 1024, "KB")
    from render import render
    render(files, IMG_DIR)
