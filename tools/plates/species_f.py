"""Plates, batch 3 of the classic insect algorithms: seven-spot ladybird (SLO) and a beetle swarm (BSO)."""
import math
import random
import numpy as np
from paint import Plate, catmull, sample_catmull, tube, smooth_spine, ellipse_pts, f1
from species_d import seg, jleg, antenna, compound_eye, hairs


# ---------------------------------------------------------------- ladybird
def ladybird(P, x, y, s, a=0.0, seed=1, open_wings=0.0):
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    for side in (-1, 1):
        for k, (u, fx) in enumerate([(5, 1.0), (1, 0.1), (-3, -0.9)]):
            jleg(P, [T(u, side * 5), T(u + fx * 3, side * 10), T(u + fx * 7, side * 12.5)], 0.9 * s, 0.4 * s, "#120c0a", hi="#7a6a5a", hi_op=0.35, seed=seed + k)
    if open_wings:
        for side in (-1, 1):
            pts = [T(2, side * 2), T(-4, side * (12 + 10 * open_wings)), T(-18, side * (14 + 12 * open_wings)), T(-22, side * 6), T(-8, side * 1)]
            P.add(f'<path d="{catmull(pts)}" fill="#e8eef0" opacity="0.35" stroke="#5a4a3a" stroke-width="0.8"/>')
    # elytra: glossy red dome with seven black spots (3 + 3 + the shared scutellar spot)
    for side in (-1, 1):
        rot = side * open_wings * 0.5
        ely = [T(5, 0), T(4, side * 6.5), T(-2, side * 9.6), T(-9, side * 8.4), T(-13, side * 4), T(-14, 0)]
        if rot:
            cx, cy = T(5, 0)
            ely = [(cx + (px - cx) * math.cos(rot) - (py - cy) * math.sin(rot), cy + (px - cx) * math.sin(rot) + (py - cy) * math.cos(rot)) for px, py in ely]
        g, _, ecid = P.shaded(ely, "#d81e14", "#ff7a52", "#5a0604", ldir=(-0.5, -0.86), rim="#ffd0c0", rim_w=3)
        P.add(g)
        spots = [(-1.5, 4.2, 2.1), (-7.5, 6.0, 1.8), (-9.8, 2.2, 1.7)]
        P.add(f'<g clip-path="{ecid}">' + "".join(f'<ellipse cx="{f1(T(u, side * v)[0])}" cy="{f1(T(u, side * v)[1])}" rx="{f1(r * s)}" ry="{f1(r * s * 0.9)}" fill="#0c0606"/>' for u, v, r in spots) + "</g>")
        hx, hy = T(-3, side * 5.5)
        P.add(f'<g clip-path="{ecid}"><ellipse cx="{f1(hx)}" cy="{f1(hy)}" rx="{f1(3.5 * s)}" ry="{f1(1.4 * s)}" fill="#ffffff" opacity="0.55" transform="rotate({math.degrees(a) - 30 * side:.0f} {f1(hx)} {f1(hy)})" filter="{P.blur(1.2)}"/></g>')
    sx, sy = T(3.6, 0)
    P.add(f'<ellipse cx="{f1(sx)}" cy="{f1(sy)}" rx="{f1(2.4 * s)}" ry="{f1(2.0 * s)}" fill="#0c0606"/>')
    P.add(P.path(f"M{f1(T(5, 0)[0])} {f1(T(5, 0)[1])} L{f1(T(-14, 0)[0])} {f1(T(-14, 0)[1])}", stroke="#2a0402", sw=0.9 * s, op=0.8))
    # pronotum: black with two white patches; head black with white cheeks
    seg(P, *T(7, 0), 3.2 * s, 6.2 * s, a, "#141010", "#5a5050", "#020101", rim="#ffffff", rim_w=1.5, sheen=0.5, seed=seed + 2)
    for side in (-1, 1):
        cx, cy = T(7.6, side * 4.2)
        P.add(f'<ellipse cx="{f1(cx)}" cy="{f1(cy)}" rx="{f1(1.8 * s)}" ry="{f1(1.4 * s)}" fill="#f4efe6"/>')
    seg(P, *T(10.3, 0), 1.9 * s, 3.6 * s, a, "#141010", "#4a4040", "#020101", sheen=0.4, seed=seed + 3)
    for side in (-1, 1):
        ex, ey = T(10.6, side * 2.4)
        P.add(f'<ellipse cx="{f1(ex)}" cy="{f1(ey)}" rx="{f1(0.9 * s)}" ry="{f1(0.7 * s)}" fill="#f4efe6"/>')
        antenna(P, [T(11.5, side * 1.5), T(13, side * 3.4), T(13.5, side * 5)], 0.45 * s, "#1a1010", club=0.9 * s)


def aphid(P, x, y, s, a, col=("#7ab83a", "#c8f080", "#3a6a14"), seed=1):
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    for side in (-1, 1):
        for k, u in enumerate([1.5, 0, -1.5]):
            jleg(P, [T(u, side * 1.2), T(u + 0.6, side * 2.6), T(u + 1.2, side * 3.4)], 0.25 * s, 0.12 * s, "#3a5a1a", hi="#c8e090", hi_op=0.3)
    seg(P, *T(-1, 0), 3.2 * s, 2.2 * s, a, col[0], col[1], col[2], sheen=0.6, seed=seed)
    seg(P, *T(2.4, 0), 1.2 * s, 1.1 * s, a, col[0], col[1], col[2], sheen=0.3, seed=seed + 1)
    for side in (-1, 1):
        P.add(P.path(f"M{f1(T(-3, side * 0.8)[0])} {f1(T(-3, side * 0.8)[1])} l{f1(-1.6 * s * math.cos(a))} {f1(-1.6 * s * math.sin(a))}", stroke=col[2], sw=0.45 * s))
        antenna(P, [T(3, side * 0.5), T(5, side * 1.8), T(6.5, side * 1.6)], 0.15 * s, "#3a5a1a")


def slo():
    P = Plate("slo", seed=37)
    P.sky([(0, "#cfe2c8"), (0.5, "#a8c890"), (1, "#5a7a3a")])
    P.add(P.glow(980, 90, 560, "#fffbe0", 0.75))
    P.bokeh(80, ["#f4f0c0", "#ffffff", "#d0e8a0", "#f8d0d8"], 10, 40, (0, 0, 1200, 640), op=(0.1, 0.38), seed=3, blur=9)
    P.canopy(380, "#6a9040", n=50, rmin=40, rmax=120, seed=4, blur=16, op=0.7)
    P.grass(520, 780, 360, ["#5a8a2a", "#7aa83a", "#4a7020"], hmin=60, hmax=200, seed=5, blur=6, op=0.85)
    # nettle-like stem with leaves, diagonal
    spine = smooth_spine([(200, 790), (420, 600), (640, 430), (900, 260), (1150, 120)], 80)
    g, _, _ = P.shaded(tube(spine, np.linspace(26, 16, len(spine))), "#5a8a30", "#b8e070", "#1e3a0c", ldir=(-0.5, -0.86), rim="#f0ffd0", rim_w=4)
    P.add(g)
    r = random.Random(6)
    hairs(P, [tuple(p) for p in tube(spine, np.linspace(26, 16, len(spine)))], 300, lambda X, Y: -0.9, (3, 7), ("#e8f8c0", "#8ab050"), seed=7)
    for (k, side, L) in [(18, -1, 190), (40, 1, 170), (62, -1, 150)]:
        bx, by = spine[k]
        ang = math.atan2(spine[k + 1][1] - spine[k - 1][1], spine[k + 1][0] - spine[k - 1][0]) + side * 1.0
        tip = (bx + L * math.cos(ang), by + L * math.sin(ang))
        nx, ny = -math.sin(ang), math.cos(ang)
        leaf = [(bx, by), (bx + L * 0.3 * math.cos(ang) + nx * L * 0.28, by + L * 0.3 * math.sin(ang) + ny * L * 0.28), tip,
                (bx + L * 0.3 * math.cos(ang) - nx * L * 0.28, by + L * 0.3 * math.sin(ang) - ny * L * 0.28)]
        g, _, lcid = P.shaded(leaf, "#4a8a2a", "#a8d870", "#1a3a0a", ldir=(-0.5, -0.86), rim="#e8ffc0", rim_w=3)
        P.add(g)
        P.add(P.path(f"M{f1(bx)} {f1(by)} L{f1(tip[0])} {f1(tip[1])}", stroke="#d8f0b0", sw=1.6, op=0.55))
        P.add(f'<g clip-path="{lcid}">' + P.path(" ".join(f"M{f1(bx + t * (tip[0] - bx))} {f1(by + t * (tip[1] - by))} l{f1((nx * 0.6 + math.cos(ang) * 0.4) * L * 0.3)} {f1((ny * 0.6 + math.sin(ang) * 0.4) * L * 0.3)} M{f1(bx + t * (tip[0] - bx))} {f1(by + t * (tip[1] - by))} l{f1((-nx * 0.6 + math.cos(ang) * 0.4) * L * 0.3)} {f1((-ny * 0.6 + math.sin(ang) * 0.4) * L * 0.3)}" for t in (0.25, 0.45, 0.65, 0.85)), stroke="#c8e8a0", sw=0.9, op=0.45) + "</g>")
    # an aphid colony (a resource patch) along the upper stem
    for k in range(34):
        i = r.randint(48, 78)
        px, py = spine[i]
        off = r.uniform(-12, 12)
        aphid(P, px + off * 0.6, py + off, r.uniform(3.0, 4.4), math.atan2(spine[i + 1][1] - spine[i][1], spine[i + 1][0] - spine[i][0]) + r.uniform(-0.6, 0.6) + math.pi, seed=60 + k)
    # the hero ladybird climbing toward the colony, a second one flying in
    P.add(P.shadow(560, 520, 70, 14, op=0.3, sd=6))
    ladybird(P, 560, 488, 5.6, a=-0.62, seed=11)
    P.add(f'<g filter="{P.blur(2.2)}">')
    ladybird(P, 240, 220, 2.4, a=0.5, seed=21, open_wings=0.8)
    P.add("</g>")
    P.finish("Coccinella septempunctata hunting an aphid colony", 37, grade=("#fff0c0", 0.10, "soft-light"), vignette=0.45)
    return P


# ---------------------------------------------------------------- beetle swarm (flower longhorns on an umbel)
def longhorn(P, x, y, s, a, cols=("#c8902a", "#f0c870", "#3a2408"), band="#140c04", seed=1):
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    for side in (-1, 1):
        for k, (u, fx) in enumerate([(9, 1.0), (2, 0.1), (-5, -1.0)]):
            jleg(P, [T(u, side * 3.5), T(u + fx * 6, side * 10), T(u + fx * 12, side * 14), T(u + fx * 15, side * 15)], 1.0 * s, 0.4 * s, band, hi="#a08a60", hi_op=0.35, seed=seed + k)
    for side in (-1, 1):
        ely = [T(6, side * 0.4), T(4, side * 6), T(-16, side * 5.2), T(-30, side * 2.2), T(-31, side * 0.3)]
        g, _, ecid = P.shaded(ely, cols[0], cols[1], cols[2], rim="#fff4d0", rim_w=2)
        P.add(g)
        for (u, w) in [(0, 2.5), (-11, 3), (-22, 3.5)]:
            cx, cy = T(u, side * 3.2)
            P.add(f'<g clip-path="{ecid}"><ellipse cx="{f1(cx)}" cy="{f1(cy)}" rx="{f1(w * s)}" ry="{f1(4 * s)}" fill="{band}" transform="rotate({math.degrees(a):.0f} {f1(cx)} {f1(cy)})"/></g>')
    seg(P, *T(9.5, 0), 3.8 * s, 3.6 * s, a, "#1a1208", "#6a5a40", "#050302", sheen=0.4, seed=seed + 4)
    seg(P, *T(15, 0), 2.8 * s, 3.0 * s, a, "#1a1208", "#6a5a40", "#050302", sheen=0.35, seed=seed + 5)
    for side in (-1, 1):
        compound_eye(P, *T(15.5, side * 2.4), 1.0 * s, 1.4 * s, a, base="#0a0a0a", light="#3a3a3a", facets=16, seed=seed + 7 + side)
        pts = [T(17.5, side * 1.6), T(26, side * 9), T(36, side * 20), T(42, side * 34)]
        sp = sample_catmull(pts, closed=False, per=10)
        step = max(1, len(sp) // 9)
        for q in range(0, len(sp) - 1, step):
            p0, p1 = sp[q], sp[min(len(sp) - 1, q + step)]
            col = band if (q // step) % 2 == 0 else cols[1]
            P.add(P.path(f"M{f1(p0[0])} {f1(p0[1])} L{f1(p1[0])} {f1(p1[1])}", stroke=col, sw=(1.2 - 0.6 * q / len(sp)) * s, extra='stroke-linecap="round"'))


def bso():
    P = Plate("bso", seed=38)
    P.sky([(0, "#b8d4e8"), (0.55, "#dce8d0"), (1, "#7a9a5a")])
    P.add(P.glow(260, 100, 560, "#fffbe8", 0.8))
    P.bokeh(80, ["#ffffff", "#f4f0d0", "#d8e8b0"], 10, 40, (0, 0, 1200, 640), op=(0.1, 0.36), seed=3, blur=9)
    P.canopy(340, "#6a8a48", n=50, rmin=40, rmax=120, seed=4, blur=16, op=0.7)
    P.grass(520, 780, 400, ["#5a7a2a", "#7a9a3a", "#4a6020", "#9ab050"], hmin=80, hmax=240, seed=5, blur=6, op=0.85)
    r = random.Random(6)
    # wild-carrot / hogweed umbels: flat white flower heads on radiating rays
    umbels = [(600, 400, 330), (230, 300, 120), (1010, 330, 140)]
    for k, (cx, cy, R) in enumerate(umbels):
        blur = 0 if k == 0 else 4
        if blur: P.add(f'<g filter="{P.blur(blur)}">')
        P.add(P.path(f"M{cx} 790 C {cx - 10} {cy + 300} {cx + 6} {cy + 160} {cx} {cy + R * 0.32 + 40}", stroke="#5a7a2a", sw=12 if k == 0 else 7))
        rays = []
        for q in range(16):
            ang = -math.pi + (q + 0.5) * math.pi / 16
            ux, uy = cx + R * 0.85 * math.cos(ang), cy + R * 0.3 * math.sin(ang) * 0.5
            rays.append(P.path(f"M{cx} {cy + R * 0.32 + 40} Q{f1((cx + ux) / 2)} {f1(cy + R * 0.32)} {f1(ux)} {f1(uy + 8)}", stroke="#6a8a30", sw=2.2 if k == 0 else 1.4, op=0.9))
        P.add("".join(rays))
        flowers = []
        for _ in range(int(R * 6)):
            a = r.uniform(0, 2 * math.pi); rr = R * math.sqrt(r.random())
            fx, fy = cx + rr * math.cos(a), cy + rr * math.sin(a) * 0.3
            fr = r.uniform(2.2, 3.6) * (R / 260) ** 0.3
            flowers.append(f'<circle cx="{f1(fx)}" cy="{f1(fy)}" r="{f1(fr)}" fill="{r.choice(["#ffffff", "#f8f6ee", "#ece8da", "#fffdf6"])}"/>')
            if r.random() < 0.3: flowers.append(f'<circle cx="{f1(fx)}" cy="{f1(fy)}" r="{f1(fr * 0.35)}" fill="#d8d0a0"/>')
        P.add(f'<ellipse cx="{cx}" cy="{cy + 6}" rx="{R}" ry="{R * 0.32}" fill="#2a3a18" opacity="0.18" filter="{P.blur(8)}"/>' + "".join(flowers))
        if blur: P.add("</g>")
    # a swarm of flower longhorns gathered on the main umbel, others arriving
    for k, (x, y, s, a) in enumerate([(500, 384, 4.0, -0.4), (700, 410, 3.6, 2.7), (610, 350, 3.4, 1.6), (760, 366, 3.0, -2.1), (420, 420, 3.2, 0.7)]):
        longhorn(P, x, y, s, a, seed=20 + k)
    for k, (x, y, s, a, bl) in enumerate([(880, 210, 1.3, 2.4, 1.8), (330, 170, 1.1, 0.2, 2.6), (1060, 540, 1.2, -2.6, 2.2)]):
        P.add(f'<g filter="{P.blur(bl)}">')
        longhorn(P, x, y, s, a, seed=40 + k)
        for side in (-1, 1):
            P.add(f'<ellipse cx="{f1(x + side * 14 * s)}" cy="{f1(y - 6 * s)}" rx="{f1(20 * s)}" ry="{f1(7 * s)}" fill="#e8eef0" opacity="0.28" transform="rotate({side * 25} {f1(x)} {f1(y)})"/>')
        P.add("</g>")
    P.finish("Rutpela maculata · flower longhorns gathering on an umbel", 38, grade=("#fff0c8", 0.10, "soft-light"), vignette=0.45)
    return P


PLATES = {"slo": slo, "bso": bso}
