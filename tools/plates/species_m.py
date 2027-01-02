"""Plates, batch 10: a shark hunting a bait ball (MPA), vultures at a carcass (AVOA), a silverback gorilla (GTO),
pelicans diving (POA) and a tuna school (TSO)."""
import math
import random
from paint import Plate, catmull, ellipse_pts, f1
from species_h import flyer, fish, R
from species_k import chimp
from species_b import savanna


def shark(P, x, y, s, a=0.0):
    X = lambda pts: [R(u, v, x, y, s, a) for u, v in pts]
    out = []
    for fin, col in (([(-10, -20), (20, -80), (40, -74), (36, -18)], "#4a5a66"), ([(-30, 18), (10, 70), (26, 64), (10, 18)], "#3a4852"),
                     ([(150, -6), (200, -70), (212, -64), (186, 0), (210, 46), (196, 50), (150, 8)], "#4a5a66")):
        g, _, _ = P.shaded(X(fin), col, "#9aaab6", "#1a242c", ldir=(-0.3, -0.95)); out.append(g)
    body = X([(-150, 4), (-130, -20), (-60, -34), (40, -30), (120, -14), (160, -4), (160, 6), (120, 16), (40, 32), (-60, 34), (-130, 22)])
    g, _, bc = P.shaded(body, "#5a6a76", "#b8c8d2", "#1a242c", ldir=(-0.3, -0.95), rim="#e0ecf4", rim_w=2.5 * s)
    out.append(g)
    out.append(f'<g clip-path="{bc}"><path d="{catmull(X([(-150, 6), (-60, 10), (60, 12), (160, 4), (60, 34), (-60, 36), (-140, 22)]))}" fill="#eef4f6" opacity="0.85"/></g>')
    for k in range(5):
        p0, p1 = X([(-96 + 7 * k, -14)])[0], X([(-92 + 7 * k, 8)])[0]
        out.append(P.path(f"M{f1(p0[0])} {f1(p0[1])} L{f1(p1[0])} {f1(p1[1])}", stroke="#2a343c", sw=1.4 * s, op=0.7))
    e = X([(-122, -6)])[0]
    out.append(P.eye(e[0], e[1], 3 * s, iris="#0a0a0a"))
    m = X([(-146, 10), (-120, 16)])
    out.append(P.path(f"M{f1(m[0][0])} {f1(m[0][1])} Q{f1(m[0][0] + 10 * s)} {f1(m[0][1] + 6 * s)} {f1(m[1][0])} {f1(m[1][1])}", stroke="#1a2228", sw=2 * s))
    return "".join(out)


def mpa():
    P = Plate("mpa", seed=70)
    P.sky([(0, "#4aa8d0"), (0.35, "#1a6a98"), (0.75, "#0a3050"), (1, "#041420")])
    P.light_rays(700, -80, 12, 1.0, 900, "#e8f8ff", op=0.14, seed=3)
    r = random.Random(4)
    for k in range(120):   # bait ball
        th = r.uniform(0, 2 * math.pi); rad = abs(r.gauss(0, 90))
        P.add(fish(P, 760 + rad * math.cos(th), 300 + 0.7 * rad * math.sin(th), r.uniform(0.18, 0.3), a=r.uniform(-0.4, 0.4) + (math.pi if r.random() < 0.5 else 0), seed=k, blur=0.4 if rad > 60 else 0, op=0.9))
    P.add(shark(P, 420, 480, 1.5, a=-0.32))
    P.add(f'<g filter="{P.blur(3)}" opacity="0.55">' + shark(P, 1060, 600, 0.6, a=-0.9) + "</g>")
    P.bokeh(60, ["#d8f4ff"], 1, 4, (0, 0, 1200, 760), op=(0.1, 0.4), seed=5, blur=0.6)
    P.finish("Carcharhinus · a predator switches to Lévy moves at a bait ball", 70, grade=("#d8f4ff", 0.08, "soft-light"), vignette=0.55)
    return P


VULT = dict(body=("#5a4a3a", "#a8947a", "#1a140e"), under="#8a7a62", tail="wedge", bill=("#3a3a40", 0.45), head_white=True)


def avoa():
    P = Plate("avoa", seed=71)
    savanna(P, seed=5, sun=(880, 220), horizon=470)
    # carcass
    P.add(P.shadow(620, 640, 130, 14, op=0.4, sd=8))
    g, _, _ = P.shaded(ellipse_pts(620, 618, 120, 34, 18, jitter=0.08, seed=3), "#6a3a2a", "#a8705a", "#2a120a", ldir=(-0.5, -0.86)); P.add(g)
    P.add("".join(f'<path d="M{560 + 14 * k} 600 q6 -26 0 -40" stroke="#e8dcc8" stroke-width="4" fill="none" opacity="0.8"/>' for k in range(7)))
    for x, y, s, a, bl in [(560, 250, 1.3, 0.05, 0), (230, 160, 0.6, -0.4, 1.5), (960, 190, 0.75, 0.4, 1.2), (760, 110, 0.45, 0.2, 2)]:
        svg = flyer(P, x, y, s, a=a, span=1.3, crook=0.2, seed=int(x), **VULT)
        P.add((f'<g filter="{P.blur(bl)}">' if bl else "<g>") + svg + "</g>")
    P.finish("Gyps africanus · vultures circle and compete at a carcass", 71, grade=("#fff0d0", 0.08, "soft-light"), vignette=0.5)
    return P


def gto():
    P = Plate("gto", seed=72)
    P.sky([(0, "#1e3a22"), (0.5, "#2e4a2a"), (1, "#121c10")])
    P.light_rays(880, -40, 7, 0.8, 900, "#f8ffd8", op=0.12, seed=3)
    P.canopy(140, "#18301a", n=50, rmin=40, rmax=110, seed=4, blur=6, op=0.8)
    P.canopy(420, "#22401e", n=40, rmin=30, rmax=90, seed=5, blur=3, op=0.7)
    P.rect_fill(P.lin([(0, "#3a3a1e"), (1, "#1a1a0a")]), y=600, h=160)
    P.grass(600, 770, 360, ["#3a5a2a", "#5a7a3a", "#2a4a1e"], 20, 70, seed=6, blur=1)
    silver = ("#3a3a3e", "#8a8a90", "#0a0a0c")
    dark = ("#1a1a1e", "#4a4a52", "#050506")
    P.add(chimp(P, 600, 560, 1.9, seed=11, reach=0.1, fur=silver, face_col=("#1e1e24", "#4a4a52", "#050508")))
    P.add(chimp(P, 300, 600, 1.05, flip=True, seed=21, reach=0.2, fur=dark, face_col=("#1e1e24", "#4a4a52", "#050508")))
    P.add(f'<g filter="{P.blur(1.5)}">' + chimp(P, 930, 590, 0.9, seed=31, reach=0.0, fur=dark, face_col=("#1e1e24", "#4a4a52", "#050508")) + "</g>")
    P.grass(700, 770, 140, ["#4a6a30", "#6a8a40"], 30, 80, seed=7, blur=2)
    P.finish("Gorilla beringei · the silverback leads the troop", 72, grade=("#e8ffd8", 0.08, "soft-light"), vignette=0.6)
    return P


PEL = dict(body=("#d8d8d4", "#ffffff", "#6a6a68"), under="#f0f0ec", tail="fork", bill=("#e8a040", 1.5), head_white=True)


def poa():
    P = Plate("poa", seed=73)
    P.sky([(0, "#6aa8d8"), (0.55, "#c8e0f0"), (0.62, "#e8f0f4"), (1, "#3a7a9a")])
    P.rect_fill(P.lin([(0, "#5a9ab8"), (1, "#1a4a62")]), y=470, h=290)
    r = random.Random(3)
    P.add(f'<g opacity="0.55">' + "".join(f'<path d="M{r.uniform(0, 1200):.0f} {r.uniform(480, 760):.0f} q20 -4 40 0" stroke="#e8f8ff" stroke-width="{r.uniform(1, 2.5):.1f}" fill="none"/>' for _ in range(120)) + "</g>")
    # splashes and a fish school under the surface
    for cx in (520, 860):
        P.add(f'<g filter="{P.blur(1.2)}">' + "".join(f'<path d="M{cx} 480 q{r.uniform(-60, 60):.0f} {-r.uniform(40, 110):.0f} {r.uniform(-90, 90):.0f} {-r.uniform(0, 30):.0f}" stroke="#ffffff" stroke-width="{r.uniform(2, 5):.1f}" fill="none" opacity="0.8"/>' for _ in range(14)) + "</g>")
    P.add(f'<g opacity="0.7">' + "".join(fish(P, 700 + r.gauss(0, 120), 600 + r.gauss(0, 30), 0.2, a=r.uniform(-0.3, 0.3), seed=k, blur=1.5, op=0.6) for k in range(40)) + "</g>")
    for x, y, s, a, bl in [(420, 250, 1.35, 0.9, 0), (820, 160, 0.9, 1.1, 0.8), (1040, 300, 0.6, 0.2, 1.5), (180, 140, 0.55, -0.1, 1.8)]:
        svg = flyer(P, x, y, s, a=a, span=1.15, crook=0.45, seed=int(x), **PEL)
        P.add((f'<g filter="{P.blur(bl)}">' if bl else "<g>") + svg + "</g>")
    P.finish("Pelecanus occidentalis · pelicans dive on a school of fish", 73, grade=("#f0f8ff", 0.08, "soft-light"), vignette=0.5)
    return P


def tuna(P, x, y, s, a, seed=1, blur=0, op=1.0):
    X = lambda pts: [R(u, v, x, y, s, a) for u, v in pts]
    out = []
    tail = X([(60, 0), (96, -34), (88, 0), (96, 34)])
    out.append(f'<path d="{catmull(tail)}" fill="#2a3a5a"/>')
    for fp in ([(0, -16), (20, -44), (30, -14)], [(10, 14), (24, 36), (32, 12)]):
        p = X(fp); out.append(f'<path d="M{f1(p[0][0])} {f1(p[0][1])} L{f1(p[1][0])} {f1(p[1][1])} L{f1(p[2][0])} {f1(p[2][1])} Z" fill="#e8c040" opacity="0.9"/>')
    body = X([(-70, 0), (-50, -16), (0, -22), (40, -14), (64, -3), (64, 3), (40, 14), (0, 22), (-50, 16)])
    g, _, bc = P.shaded(body, "#5a6a8a", "#d8e4f0", "#0a1428", ldir=(-0.3, -0.95), rim="#ffffff", rim_w=1.6)
    out.append(g)
    out.append(f'<g clip-path="{bc}"><path d="{catmull(X([(-68, -2), (0, -20), (60, -3), (0, -4)]))}" fill="#142a5a" opacity="0.8"/></g>')
    for k in range(6):
        p = X([(44 + 4 * k, 8 if k % 2 else -8)])[0]
        out.append(f'<path d="M{f1(p[0])} {f1(p[1] - 2)} l3 2 l-3 2 z" fill="#f0c840"/>')
    e = X([(-54, -4)])[0]
    out.append(P.eye(e[0], e[1], 3 * s, iris="#1a1a1a"))
    svg = "".join(out)
    return (f'<g filter="{P.blur(blur)}" opacity="{op}">' if blur else f'<g opacity="{op}">') + svg + "</g>"


def tso():
    P = Plate("tso", seed=74)
    P.sky([(0, "#3a98c8"), (0.4, "#0e5a88"), (1, "#031a30")])
    P.light_rays(500, -80, 10, 1.0, 900, "#e8f8ff", op=0.13, seed=3)
    r = random.Random(4)
    P.add(f'<g opacity="0.9">' + "".join(fish(P, 600 + r.gauss(0, 50), 380 + r.gauss(0, 35), 0.16, a=r.uniform(0, 6.28), seed=k, op=0.85) for k in range(90)) + "</g>")
    pts = []
    for k in range(22):     # tunas spiralling round the bait ball
        th = k * 0.55; rad = 140 + 14 * k
        pts.append((600 + rad * math.cos(th), 380 + 0.55 * rad * math.sin(th), th))
    for k, (x, y, th) in enumerate(sorted(pts, key=lambda p: p[1])):
        s = 0.55 + 0.6 * (y - 180) / 500
        a = th + math.pi / 2 + math.pi
        P.add(tuna(P, x, y, max(0.35, s), a, seed=k, blur=0 if s > 0.7 else 1.2))
    P.bokeh(60, ["#d8f4ff"], 1, 4, (0, 0, 1200, 760), op=(0.1, 0.4), seed=5, blur=0.6)
    P.finish("Thunnus albacares · a school spirals round the prey", 74, grade=("#d8f4ff", 0.08, "soft-light"), vignette=0.55)
    return P


PLATES = {"mpa": mpa, "avoa": avoa, "gto": gto, "poa": poa, "tso": tso}
