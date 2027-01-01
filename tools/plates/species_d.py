"""Plates, batch 1 of the classic insect algorithms:
ant trail (ACO_R), honey bee (ABC), fireflies (FA), moth at a lantern (MFO),
painted lady butterfly (BOA), dragonfly (DA), antlion pit (ALO), grasshopper (GOA)."""
import math
import random
import numpy as np
from paint import Plate, catmull, sample_catmull, tube, smooth_spine, ellipse_pts, f1


# ================================================================ insect toolkit
def rot(pts, a, ox=0.0, oy=0.0):
    c, s = math.cos(a), math.sin(a)
    return [(ox + x * c - y * s, oy + x * s + y * c) for x, y in pts]


def seg(P, cx, cy, rx, ry, a, base, light, dark, rim=None, rim_w=4, ldir=(-0.5, -0.86), sheen=0.5, n=18, jitter=0.0, seed=1):
    """Chitinous body segment: shaded ellipse with a specular highlight."""
    pts = ellipse_pts(cx, cy, rx, ry, n, a, jitter, seed)
    g, d, cid = P.shaded(pts, base, light, dark, ldir=ldir, rim=rim, rim_w=rim_w)
    P.add(g)
    if sheen:
        hx = cx + ldir[0] * rx * 0.38
        hy = cy + ldir[1] * ry * 0.45
        P.add(f'<g clip-path="{cid}"><ellipse cx="{f1(hx)}" cy="{f1(hy)}" rx="{f1(rx * 0.42)}" ry="{f1(ry * 0.22)}" '
              f'transform="rotate({math.degrees(a):.1f} {f1(hx)} {f1(hy)})" fill="#fff" opacity="{sheen:.2f}" filter="{P.blur(max(1.5, ry * 0.18))}"/></g>')
    return d, cid


def jleg(P, pts, w0, w1, col, hi="#ffffff", hi_op=0.35, spines=0, seed=1):
    """Jointed, tapering insect leg through the given joints."""
    sp = np.asarray(smooth_spine(pts, 24 * (len(pts) - 1)), dtype=float) if len(pts) > 2 else np.array(pts, dtype=float)
    if len(pts) <= 2:
        sp = np.linspace(pts[0], pts[-1], 20)
    outline = tube(sp, np.linspace(w0, w1, len(sp)))
    P.add(P.path(catmull(outline), fill=col))
    P.add(P.path("M" + " L".join(f"{f1(x - 0.25 * w0)} {f1(y - 0.3 * w0)}" for x, y in sp[: int(len(sp) * 0.85)]),
                 stroke=hi, sw=max(0.6, w0 * 0.22), op=hi_op, extra='stroke-linecap="round"'))
    for (x, y) in pts[1:-1]:
        P.add(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(w0 * 0.55)}" fill="{col}"/>')
    if spines:
        r = random.Random(seed)
        out = []
        for _ in range(spines):
            k = r.randint(3, len(sp) - 2)
            x, y = sp[k]
            tx, ty = sp[k + 1] - sp[k - 1]
            nrm = math.hypot(tx, ty) or 1
            nx, ny = -ty / nrm, tx / nrm
            L = w0 * r.uniform(0.9, 1.8)
            out.append(f"M{f1(x)} {f1(y)} l{f1(nx * L + tx / nrm * L * 0.6)} {f1(ny * L + ty / nrm * L * 0.6)}")
        P.add(P.path(" ".join(out), stroke=col, sw=max(0.5, w0 * 0.25), extra='stroke-linecap="round"'))


def antenna(P, pts, w, col, club=0.0, beads=0, op=1.0):
    d = catmull(pts, closed=False)
    P.add(P.path(d, stroke=col, sw=w, op=op, extra='stroke-linecap="round"'))
    if club:
        x, y = pts[-1]
        P.add(f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(club)}" ry="{f1(club * 0.6)}" fill="{col}" opacity="{op}" '
              f'transform="rotate({math.degrees(math.atan2(pts[-1][1] - pts[-2][1], pts[-1][0] - pts[-2][0])):.1f} {f1(x)} {f1(y)})"/>')
    if beads:
        sp = sample_catmull(pts, closed=False, per=10)
        for k in range(2, len(sp), max(1, len(sp) // beads)):
            x, y = sp[k]
            P.add(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(w * 0.75)}" fill="{col}" opacity="{op}"/>')


def wing(P, outline, fill_stops, veins, vein_col="#2a2a2a", vein_w=1.0, vein_op=0.55, edge="#1a1a1a", edge_w=1.3, op=0.55, sheen=True, cells=None):
    """Translucent membranous wing with venation, iridescent sheen and an optional cell pattern."""
    d = catmull(outline)
    cid = P.clip(d)
    xs = [p[0] for p in outline]; ys = [p[1] for p in outline]
    g = P.lin(fill_stops, 0, 0, 1, 1)
    P.add(f'<path d="{d}" fill="{g}" opacity="{op}"/>')
    if sheen:
        ir = P.lin([(0, "#9fe7ff", 0.0), (0.35, "#c6a7ff", 0.18), (0.55, "#fff1a8", 0.14), (0.8, "#8affd2", 0.12), (1, "#ffffff", 0)], 0, 1, 1, 0)
        P.add(f'<path d="{d}" fill="{ir}" style="mix-blend-mode:screen"/>')
    if cells:
        P.add(f'<g clip-path="{cid}">{cells}</g>')
    P.add(f'<g clip-path="{cid}">' + P.path(" ".join(veins), stroke=vein_col, sw=vein_w, op=vein_op, extra='stroke-linecap="round"') + "</g>")
    P.add(P.path(d, stroke=edge, sw=edge_w, op=0.8))
    return d, cid


def compound_eye(P, cx, cy, rx, ry, a, base="#3a2a1a", light="#a07a40", facets=90, seed=1, glint="#ffffff"):
    d, cid = seg(P, cx, cy, rx, ry, a, base, light, "#0b0806", sheen=0.0, seed=seed)
    r = random.Random(seed)
    dots = []
    for _ in range(facets):
        u, v = r.uniform(-1, 1), r.uniform(-1, 1)
        if u * u + v * v > 1: continue
        x, y = cx + u * rx, cy + v * ry
        dots.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(min(rx, ry) * 0.09)}" fill="none" stroke="#000" stroke-width="0.5" opacity="0.35"/>')
    P.add(f'<g clip-path="{cid}">' + "".join(dots) + "</g>")
    P.add(f'<ellipse cx="{f1(cx - rx * 0.32)}" cy="{f1(cy - ry * 0.38)}" rx="{f1(rx * 0.28)}" ry="{f1(ry * 0.18)}" fill="{glint}" opacity="0.85"/>')


def hairs(P, d_or_poly, n, angle, length, col, op=(0.3, 0.8), width=(0.4, 0.9), seed=1, clip=None):
    poly = d_or_poly
    return P.add(P.strokes(poly, n, angle, length=length, width=width, colors=col, op=op, bend=0.35, seed=seed, clip=clip))


# ================================================================ ACO_R — ant trail
def ant(P, x, y, s, a, body="#3b1d10", light="#9a5532", seed=1, carry=None, step=0.0):
    """A worker ant in profile-from-above (three-quarter), heading angle a (radians)."""
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    # legs (behind body)
    for side in (-1, 1):
        for k, (bx, fx) in enumerate([(5, 1.0), (2, 0.05), (-1, -1.0)]):
            ph = math.sin(step + k * 2.1 + (0 if side > 0 else math.pi)) * 2.5
            j0 = T(bx, side * 3)
            j1 = T(bx + fx * 6 + ph * 0.4, side * 11)
            j2 = T(bx + fx * 15 + ph, side * 17)
            j3 = T(bx + fx * 19 + ph, side * 18.5)
            jleg(P, [j0, j1, j2, j3], 0.95 * s, 0.35 * s, "#24110a", hi="#c98a5c", hi_op=0.4)
    # gaster, petiole, mesosoma, head
    seg(P, *T(-17, 0), 11 * s, 8.5 * s, a, body, light, "#120604", rim="#e8b48a", rim_w=2.5, sheen=0.55, seed=seed)
    seg(P, *T(-7.5, 0), 2.6 * s, 2.2 * s, a, body, light, "#120604", sheen=0.2)
    seg(P, *T(2, 0), 8 * s, 4.2 * s, a, body, light, "#120604", rim="#e8b48a", rim_w=2, sheen=0.5, seed=seed + 1)
    seg(P, *T(14, 0), 6.5 * s, 5.8 * s, a, body, light, "#120604", rim="#e8b48a", rim_w=2, sheen=0.5, seed=seed + 2)
    # mandibles and antennae (elbowed)
    for side in (-1, 1):
        P.add(P.path(f"M{f1(T(19, side * 2.5)[0])} {f1(T(19, side * 2.5)[1])} Q{f1(T(23, side * 3.5)[0])} {f1(T(23, side * 3.5)[1])} {f1(T(24, side * 0.6)[0])} {f1(T(24, side * 0.6)[1])}",
                     stroke="#1c0c06", sw=1.6 * s, extra='stroke-linecap="round"'))
        antenna(P, [T(18, side * 2.5), T(25, side * 9), T(34, side * 7), T(41, side * 10)], 1.1 * s, "#1e0e07", club=1.6 * s)
    for side in (-1, 1):
        ex, ey = T(16, side * 3.6)
        P.add(f'<circle cx="{f1(ex)}" cy="{f1(ey)}" r="{f1(1.5 * s)}" fill="#050302"/><circle cx="{f1(ex - 0.4 * s)}" cy="{f1(ey - 0.5 * s)}" r="{f1(0.5 * s)}" fill="#fff" opacity="0.7"/>')
    if carry:
        cx, cy = T(29, 0)
        pts = ellipse_pts(cx, cy, 8 * s, 5 * s, 10, a + 0.6, 0.18, seed + 9)
        g, _, _ = P.shaded(pts, carry[0], carry[1], carry[2], rim="#fff2c0", rim_w=2)
        P.add(g)


def acor():
    P = Plate("acor", seed=21)
    P.sky([(0, "#2c3a1c"), (0.5, "#4a5a2a"), (1, "#3a3218")])
    P.add(P.glow(980, 80, 520, "#ffe7a0", 0.55))
    P.light_rays(1020, -40, 9, 0.5, 900, color="#fff3c8", op=0.14, seed=3)
    P.bokeh(70, ["#d9e6a0", "#fff2b0", "#a6c06a"], 6, 26, (0, 0, 1200, 340), op=(0.08, 0.32), seed=4, blur=4)
    P.canopy(250, "#334018", n=40, rmin=30, rmax=90, seed=5, blur=10, op=0.9)
    P.haze(200, 420, "#c8c890", 0.25)
    # forest floor: soil and leaf litter
    P.ridge(430, 40, "#4a3620", seed=6, blur=3)
    P.ridge(520, 30, "#5b4227", seed=7, blur=1.5)
    r = random.Random(8)
    litter = []
    for i in range(170):
        x = r.uniform(-30, 1230); y = r.uniform(440, 780)
        sc = 0.5 + (y - 440) / 340 * 1.3
        L = r.uniform(26, 60) * sc; Wd = L * r.uniform(0.3, 0.45)
        a = r.uniform(0, math.pi)
        pts = rot([(-L / 2, 0), (-L / 4, -Wd / 2), (L / 4, -Wd / 2.2), (L / 2, 0), (L / 4, Wd / 2.2), (-L / 4, Wd / 2)], a, x, y)
        col = r.choice(["#7a4e22", "#94622c", "#a87634", "#6b4a26", "#5b3b1c", "#b08548", "#8c6a3c"])
        blur = 2.2 if y < 520 else 0
        litter.append(f'<path d="{catmull(pts)}" fill="{col}" opacity="{r.uniform(0.75, 1):.2f}"' + (f' filter="{P.blur(blur)}"' if blur else "") + "/>")
        mid = rot([(-L / 2, 0), (L / 2, 0)], a, x, y)
        litter.append(P.path(f"M{f1(mid[0][0])} {f1(mid[0][1])} L{f1(mid[1][0])} {f1(mid[1][1])}", stroke="#3c2710", sw=0.9 * sc, op=0.5))
    P.add("".join(litter))
    # fallen twig acting as the trail bridge
    spine = smooth_spine([(-60, 640), (260, 600), (620, 560), (900, 540), (1260, 500)], 80)
    widths = np.linspace(46, 30, len(spine))
    outline = tube(spine, widths)
    g, _, bclip = P.shaded(outline, "#5a4128", "#a88a62", "#1e140b", ldir=(0.55, -0.83), rim="#ffe2a8", rim_w=6, tex=P.texture(0.7, 4, 0.5, seed=9))
    P.add(g)
    P.add(P.strokes(outline, 220, lambda x, y: -0.12, length=(20, 70), width=(0.8, 2.0), colors=("#2a1d10", "#3b2a18", "#c7a77a"), op=(0.25, 0.65), bend=0.06, clip=bclip, seed=10))
    # lichen spots
    lich = "".join(f'<circle cx="{f1(spine[k][0] + r.gauss(0, 12))}" cy="{f1(spine[k][1] - widths[k] * r.uniform(0.2, 0.8))}" r="{r.uniform(2, 6):.1f}" fill="{r.choice(["#b9c48a", "#8fa06a", "#d4d6a4"])}" opacity="0.7"/>' for k in r.sample(range(len(spine)), 40))
    P.add(f'<g clip-path="{bclip}">{lich}</g>')
    # ants along the twig (a trail), heading right; the nearest one is large and sharp
    ants = [(130, 600, 0.9, -0.12, None), (250, 588, 1.0, -0.1, None), (370, 574, 1.05, -0.12, ("#e6d29a", "#fff3c4", "#a08850")),
            (500, 562, 1.1, -0.1, None), (980, 524, 1.0, -0.13, None), (1100, 512, 0.95, -0.12, ("#9fc36a", "#d6f2a0", "#5d7a34"))]
    for k, (x, y, s, a, c) in enumerate(ants):
        P.add(P.shadow(x - 6, y + 6, 30 * s, 6 * s, op=0.35, sd=4))
        ant(P, x, y - 6, 1.7 * s, a, seed=30 + k, carry=c, step=k * 1.3)
    # hero ant in focus
    P.add(P.shadow(745, 560, 92, 16, op=0.45, sd=8))
    ant(P, 740, 540, 4.8, -0.11, body="#4a2010", light="#c46a34", seed=70, step=0.6)
    # dew drop
    P.add(f'<circle cx="610" cy="556" r="11" fill="{P.rad([(0, "#ffffff", 0.9), (0.4, "#d8f0ff", 0.35), (1, "#7aa0b0", 0.15)], fx=0.35, fy=0.3)}"/>')
    # foreground blurred litter
    P.add(f'<g filter="{P.blur(9)}">' + "".join(
        f'<ellipse cx="{f1(r.uniform(-50, 1250))}" cy="{f1(r.uniform(700, 790))}" rx="{f1(r.uniform(40, 110))}" ry="{f1(r.uniform(14, 30))}" fill="{r.choice(["#3a2710", "#4b331a", "#5d4122"])}" transform="rotate({r.uniform(-25, 25):.0f})"/>'
        for _ in range(16)) + "</g>")
    P.finish("Formica rufa · foraging trail", 21, grade=("#ffc070", 0.12, "soft-light"), vignette=0.55)
    return P


# ================================================================ ABC — honey bee
def flower_disc(P, cx, cy, R, petals, petal_cols, centre=("#5a3a10", "#c88a2a", "#2a1806"), tilt=0.55, seed=1, petal_len=1.0):
    r = random.Random(seed)
    for k in range(petals):
        a = 2 * math.pi * k / petals + r.uniform(-0.06, 0.06)
        L = R * r.uniform(1.6, 1.95) * petal_len
        Wd = R * r.uniform(0.38, 0.5)
        base = [(0, -Wd * 0.4), (L * 0.45, -Wd / 2), (L * 0.95, -Wd * 0.2), (L, 0), (L * 0.95, Wd * 0.2), (L * 0.45, Wd / 2), (0, Wd * 0.4)]
        pts = [(cx + (u * math.cos(a) - v * math.sin(a)), cy + (u * math.sin(a) + v * math.cos(a)) * tilt) for u, v in base]
        lt = 0.5 + 0.5 * math.sin(a - 0.8)
        g, _, cid = P.shaded(pts, petal_cols[1], petal_cols[0], petal_cols[2], ldir=(-0.5, -0.8), rim=None)
        P.add(g)
        P.add(f'<g clip-path="{cid}">' + "".join(
            P.path(f"M{f1(cx + R * 0.3 * math.cos(a))} {f1(cy + R * 0.3 * math.sin(a) * tilt)} L{f1(cx + L * math.cos(a + d))} {f1(cy + L * math.sin(a + d) * tilt)}",
                   stroke=petal_cols[2], sw=0.8, op=0.35) for d in (-0.08, 0, 0.08)) + "</g>")
    # centre with florets
    pts = ellipse_pts(cx, cy, R, R * tilt, 24, 0, 0.02, seed)
    g, _, cid = P.shaded(pts, centre[1], centre[1], centre[2], ldir=(-0.5, -0.8))
    P.add(g)
    dots = []
    for k in range(int(R * 5)):
        t = k / (R * 5)
        rr = R * math.sqrt(t) * 0.96
        a = k * 2.39996
        x, y = cx + rr * math.cos(a), cy + rr * math.sin(a) * tilt
        dots.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(R * 0.045 + 0.6)}" fill="{r.choice([centre[0], centre[2], "#e0a83a", "#f2c650"])}" opacity="0.9"/>')
    P.add(f'<g clip-path="{cid}">' + "".join(dots) + "</g>")


def bee(P, x, y, s, a=0.0, wing_phase=0.0, seed=1, pollen=True):
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    # legs
    for k, (u, ang) in enumerate([(4, 1.9), (10, 1.6), (16, 1.2)]):
        j0 = T(u, 6); j1 = T(u - 4 + k * 2, 18); j2 = T(u - 9 + k * 5, 27)
        jleg(P, [j0, j1, j2], 2.0 * s, 0.9 * s, "#1a120a", hi="#c8a060", hi_op=0.3, spines=4, seed=seed + k)
    if pollen:
        cx, cy = T(0, 21)
        P.add(f'<ellipse cx="{f1(cx)}" cy="{f1(cy)}" rx="{f1(5.5 * s)}" ry="{f1(4 * s)}" fill="{P.rad([(0, "#ffe07a"), (0.7, "#e8a828"), (1, "#a86a10")], fx=0.35, fy=0.3)}"/>')
    # abdomen with bands
    d, cid = seg(P, *T(-14, 2), 15 * s, 10 * s, a + 0.08, "#b8781e", "#f4c45a", "#3a2408", rim="#fff0b0", rim_w=3, sheen=0.4, seed=seed)
    bands = []
    for k, u in enumerate([-24, -17, -10, -3]):
        p0, p1 = T(u, -14), T(u + 1.5, 16)
        bands.append(P.path(f"M{f1(p0[0])} {f1(p0[1])} Q{f1(T(u - 3, 2)[0])} {f1(T(u - 3, 2)[1])} {f1(p1[0])} {f1(p1[1])}", stroke="#1d1206", sw=3.4 * s, op=0.85))
    P.add(f'<g clip-path="{cid}">' + "".join(bands) + "</g>")
    hairs(P, sample_catmull(ellipse_pts(*T(-14, 2), 15 * s, 10 * s, 18, a)), 260, lambda X, Y: a + math.pi + 0.4, (2, 5), ("#f8e0a0", "#d8a850", "#5a3a14"), seed=seed + 3)
    # thorax, fuzzy
    tpts = ellipse_pts(*T(5, 0), 9 * s, 8.5 * s, 18, a)
    g, _, tcid = P.shaded(tpts, "#7a5420", "#d8a858", "#1c1206", rim="#fff0c0", rim_w=3)
    P.add(g)
    hairs(P, sample_catmull(tpts), 420, lambda X, Y: math.atan2(Y - T(5, 0)[1], X - T(5, 0)[0]), (2.5, 6), ("#f2d898", "#c99a48", "#7a5420", "#3a2610"), seed=seed + 4)
    # head
    seg(P, *T(16, 1), 6.2 * s, 6.8 * s, a, "#2a1a0a", "#6a4a24", "#080503", sheen=0.3)
    compound_eye(P, *T(15.5, -2.5), 3.2 * s, 5 * s, a + 0.2, base="#1e140a", light="#4a3418", seed=seed + 5)
    for side in (-1, 1):
        antenna(P, [T(20, side * 2 - 2), T(26, side * 5 - 9), T(30, side * 3 - 15)], 1.1 * s, "#140c05")
    # wings (motion blurred if beating)
    for k, (ang, L) in enumerate([(-2.25 + wing_phase, 27), (-2.6 + wing_phase * 0.8, 20)]):
        base = T(6, -6)
        wl = [(0, 0), (L * 0.35, -6), (L * 0.85, -5), (L, 0), (L * 0.8, 4), (L * 0.3, 4)]
        pts = [(base[0] + (u * math.cos(a + ang) - v * math.sin(a + ang)) * s, base[1] + (u * math.sin(a + ang) + v * math.cos(a + ang)) * s) for u, v in wl]
        v0 = pts[0]
        veins = [f"M{f1(v0[0])} {f1(v0[1])} L{f1(pts[2][0])} {f1(pts[2][1])}", f"M{f1(v0[0])} {f1(v0[1])} L{f1(pts[4][0])} {f1(pts[4][1])}",
                 f"M{f1((pts[1][0] + pts[5][0]) / 2)} {f1((pts[1][1] + pts[5][1]) / 2)} L{f1(pts[3][0])} {f1(pts[3][1])}"]
        wing(P, pts, [(0, "#e8f2f8", 0.35), (1, "#b8c8d0", 0.25)], veins, vein_col="#3a2a1a", vein_w=0.8, op=0.7)


def abc():
    P = Plate("abc", seed=22)
    P.sky([(0, "#9cc6e0"), (0.5, "#c9dcb0"), (1, "#7a9a4a")])
    P.add(P.glow(200, 60, 520, "#fff6d0", 0.7))
    P.bokeh(90, ["#f4e07a", "#e88ab8", "#c9a0f0", "#ffffff", "#9fd06a"], 10, 36, (0, 120, 1200, 620), op=(0.12, 0.45), seed=3, blur=7)
    P.canopy(360, "#5f8a3a", n=50, rmin=30, rmax=100, seed=4, blur=14, op=0.75)
    P.grass(500, 760, 380, ["#4e7a28", "#6a9a34", "#3c6020", "#86b040"], hmin=60, hmax=200, seed=5, blur=5, op=0.9)
    # background coneflowers (soft)
    for k, (x, y, R) in enumerate([(130, 330, 30), (1040, 300, 26), (900, 470, 34)]):
        P.add(f'<g filter="{P.blur(5)}">')
        flower_disc(P, x, y, R, 13, ("#f2b8d8", "#d0709e", "#7a2a50"), centre=("#5a2a08", "#b8601a", "#2a1004"), tilt=0.5, seed=40 + k)
        P.add("</g>")
    # stems
    P.add(P.path("M560 780 C 556 650 570 560 585 470", stroke="#3e6a20", sw=14))
    P.add(P.path("M560 780 C 556 650 570 560 585 470", stroke="#8cc050", sw=3, op=0.5))
    P.add(P.path("M572 640 q-90 -20 -150 40 q80 10 150 -40 Z", fill="#4c7a28"))
    P.add(P.path("M572 640 q-70 -6 -140 34", stroke="#2c4a14", sw=1.5, op=0.6))
    # hero coneflower: drooping pink petals and a domed orange disc
    flower_disc(P, 590, 430, 72, 15, ("#f6c2de", "#e07aae", "#8a2a5a"), centre=("#6a2a06", "#c8641a", "#2a0e02"), tilt=0.52, seed=7, petal_len=1.05)
    # bee foraging on the disc
    P.add(P.shadow(600, 430, 70, 14, op=0.35, sd=6))
    bee(P, 600, 392, 3.6, a=-0.2, wing_phase=0.1, seed=11)
    # second bee approaching in flight, slightly out of focus
    P.add(f'<g filter="{P.blur(1.6)}">')
    bee(P, 930, 250, 2.2, a=0.35, wing_phase=0.7, seed=31, pollen=False)
    P.add("</g>")
    P.add(f'<g filter="{P.blur(10)}" opacity="0.85">' + P.path("M-40 790 C 120 660 200 640 300 560 C 230 650 130 730 60 800 Z", fill="#2c4a14") + "</g>")
    P.finish("Apis mellifera on Echinacea purpurea", 22, grade=("#ffe0a0", 0.12, "soft-light"), vignette=0.45)
    return P


# ================================================================ FA — fireflies at dusk
def fa():
    P = Plate("fa", seed=23)
    P.sky([(0, "#0b1530"), (0.45, "#1d2c52"), (0.75, "#4a4a6a"), (1, "#7a5a52")])
    r = random.Random(3)
    P.add("".join(f'<circle cx="{f1(r.uniform(0, 1200))}" cy="{f1(r.uniform(0, 260))}" r="{r.uniform(0.5, 1.4):.1f}" fill="#fff" opacity="{r.uniform(0.25, 0.8):.2f}"/>' for _ in range(120)))
    P.add(P.glow(300, 330, 420, "#e8a070", 0.35))
    P.ridge(360, 70, "#141a2a", seed=4, blur=2, top_jag=0.25)
    P.canopy(390, "#0c1220", n=60, rmin=20, rmax=70, seed=5, blur=1.5)
    P.haze(330, 520, "#5a6a8a", 0.22)
    P.grass(430, 560, 600, ["#0e1a16", "#13221c", "#0a1410"], hmin=20, hmax=70, seed=6, blur=2)
    P.grass(520, 780, 700, ["#0a140f", "#102018", "#16281e", "#081009"], hmin=60, hmax=210, seed=7, lean=0.05)
    # cloud of fireflies: glows of varying distance; their light trails are short arcs
    glows = []
    for k in range(150):
        x = r.uniform(0, 1200); y = r.uniform(250, 700)
        depth = (y - 250) / 450
        R = 4 + depth * 22 * r.uniform(0.6, 1.2)
        col = r.choice(["#e9ff7a", "#d8ff5a", "#fff59a", "#c8ff70"])
        o = r.uniform(0.35, 0.95)
        glows.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(R * 3)}" fill="{P.rad([(0, col, o), (0.18, col, o * 0.55), (1, col, 0)])}" style="mix-blend-mode:screen"/>')
        glows.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(max(0.8, R * 0.22))}" fill="#fbffe0" opacity="{o:.2f}"/>')
        if r.random() < 0.25:
            dx = r.uniform(-40, 40) * (0.4 + depth); dy = r.uniform(-20, 20)
            glows.append(P.path(f"M{f1(x)} {f1(y)} q{f1(dx / 2)} {f1(dy - 14)} {f1(dx)} {f1(dy)}", stroke=col, sw=max(0.6, R * 0.12), op=o * 0.5))
    P.add("".join(glows))
    # hero firefly on a grass blade, foreground right
    P.add(P.path("M930 790 C 920 650 900 560 860 470", stroke="#16281c", sw=16))
    P.add(P.path("M930 790 C 920 650 900 560 860 470", stroke="#3a6a3a", sw=3, op=0.6))
    a = -1.95
    x, y, s = 880, 545, 7.0
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    for side in (-1, 1):
        for k, u in enumerate([0, 4, 8]):
            jleg(P, [T(u, side * 2.5), T(u + 1, side * 6), T(u - 1.5, side * 7.5)], 0.7 * s, 0.3 * s, "#0d0c0a", hi="#6a6a5a", hi_op=0.3)
    # lantern (glowing abdominal segments)
    lx, ly = T(-14, 0)
    P.add(P.glow(lx, ly, 260, "#e8ff60", 0.55))
    P.add(P.glow(lx, ly, 90, "#f8ffb0", 0.9))
    seg(P, *T(-9, 0), 6.5 * s, 4.4 * s, a, "#2a2418", "#6a5a3a", "#0a0806", sheen=0.3)
    seg(P, *T(-16, 0), 5.2 * s, 4.2 * s, a, "#f0ff9a", "#ffffe0", "#a8c040", sheen=0.6)
    # elytra (dark, edged pale), pronotum (pink-orange with dark spot), head beneath
    for side in (-1, 1):
        pts = [T(2, side * 0.3), T(0, side * 4.6), T(-10, side * 5.2), T(-15, side * 2.5), T(-14, side * 0.3)]
        g, _, _ = P.shaded(pts, "#1c1a14", "#4a4638", "#050504", rim="#d8e8a0", rim_w=2.5)
        P.add(g)
        P.add(P.path(catmull(pts), stroke="#c8b070", sw=1.0, op=0.5))
    seg(P, *T(5, 0), 4.8 * s, 4.6 * s, a, "#d47a4a", "#f8b08a", "#6a2a10", rim="#ffe0c0", rim_w=2, sheen=0.5)
    P.add(f'<ellipse cx="{f1(T(5, 0)[0])}" cy="{f1(T(5, 0)[1])}" rx="{f1(1.6 * s)}" ry="{f1(2.4 * s)}" fill="#1a0e08" transform="rotate({math.degrees(a):.0f} {f1(T(5, 0)[0])} {f1(T(5, 0)[1])})"/>')
    for side in (-1, 1):
        antenna(P, [T(9, side * 1.5), T(14, side * 5), T(20, side * 6)], 0.9 * s, "#0d0c0a", beads=8)
    P.haze(640, 790, "#0a1410", 0.35)
    P.finish("Photinus pyralis · courtship flashes at dusk", 23, grade=("#3a4a8a", 0.12, "soft-light"), vignette=0.7)
    return P


# ================================================================ MFO — moth at a lantern
def moth(P, x, y, s, a=0.0, seed=1, op=1.0, blur=0):
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    if blur: P.add(f'<g filter="{P.blur(blur)}" opacity="{op}">')
    for side in (-1, 1):
        fw = [T(6, side * 2), T(3, side * 22), T(-6, side * 44), T(-16, side * 50), T(-22, side * 44), T(-14, side * 18), T(-2, side * 3)]
        hw = [T(-2, side * 2), T(-10, side * 20), T(-22, side * 32), T(-32, side * 28), T(-30, side * 12), T(-18, side * 2)]
        for pts, cols in [(hw, ("#b89a70", "#d8c098", "#5a4428")), (fw, ("#8a6a44", "#c8a878", "#3a2814"))]:
            d = catmull(pts)
            g = P.lin([(0, cols[1]), (0.55, cols[0]), (1, cols[2])], 0, 0, 1, 1)
            cid = P.clip(d)
            P.add(f'<path d="{d}" fill="{g}"/>')
            P.add(P.strokes(sample_catmull(pts), 260, lambda X, Y: math.atan2(Y - y, X - x), length=(3, 8), width=(0.5, 1.2),
                            colors=(cols[2], cols[0], "#e8d8b0"), op=(0.2, 0.55), bend=0.2, clip=cid, seed=seed + side))
            P.add(P.path(d, stroke="#3a2814", sw=1.2, op=0.7))
        # wing pattern: transverse lines and an eyespot on the forewing
        l1a, l1b = T(-2, side * 6), T(-10, side * 44)
        P.add(P.path(f"M{f1(l1a[0])} {f1(l1a[1])} Q{f1(T(-4, side * 26)[0])} {f1(T(-4, side * 26)[1])} {f1(l1b[0])} {f1(l1b[1])}", stroke="#2a1a0a", sw=1.4, op=0.65))
        l2a, l2b = T(-10, side * 5), T(-19, side * 42)
        P.add(P.path(f"M{f1(l2a[0])} {f1(l2a[1])} Q{f1(T(-12, side * 24)[0])} {f1(T(-12, side * 24)[1])} {f1(l2b[0])} {f1(l2b[1])}", stroke="#f0e0b8", sw=1.2, op=0.55))
        ex, ey = T(-6, side * 26)
        P.add(f'<circle cx="{f1(ex)}" cy="{f1(ey)}" r="{f1(3.4 * s)}" fill="#2a1a0c" opacity="0.8"/><circle cx="{f1(ex)}" cy="{f1(ey)}" r="{f1(1.6 * s)}" fill="#e8d8b0" opacity="0.7"/>')
    d, cid = seg(P, *T(-10, 0), 12 * s, 4.2 * s, a, "#6a5030", "#c8a878", "#2a1a0a", sheen=0.25)
    hairs(P, sample_catmull(ellipse_pts(*T(-10, 0), 12 * s, 4.2 * s, 16, a)), 160, lambda X, Y: a + math.pi, (2, 4), ("#e8d8b0", "#8a6a44"), seed=seed + 5)
    tp = ellipse_pts(*T(3, 0), 5.5 * s, 4.8 * s, 16, a)
    g, _, _ = P.shaded(tp, "#7a5a34", "#d8b888", "#2a1a0a")
    P.add(g)
    hairs(P, sample_catmull(tp), 160, lambda X, Y: math.atan2(Y - T(3, 0)[1], X - T(3, 0)[0]), (2, 5), ("#f0e0c0", "#a88a5a"), seed=seed + 6)
    for side in (-1, 1):
        # feathery (bipectinate) antennae
        base = T(8, side * 1.5)
        tip = T(20, side * 11)
        P.add(P.path(f"M{f1(base[0])} {f1(base[1])} Q{f1(T(15, side * 3)[0])} {f1(T(15, side * 3)[1])} {f1(tip[0])} {f1(tip[1])}", stroke="#4a3418", sw=1.1 * s))
        sp = sample_catmull([base, T(15, side * 3), tip], closed=False, per=8)
        for k in range(1, len(sp) - 1):
            px, py = sp[k]
            P.add(P.path(f"M{f1(px)} {f1(py)} l{f1(-2.2 * s * math.sin(a))} {f1(2.2 * s * math.cos(a))} M{f1(px)} {f1(py)} l{f1(2.2 * s * math.sin(a))} {f1(-2.2 * s * math.cos(a))}", stroke="#5a4020", sw=0.5, op=0.8))
    ex, ey = T(8, 0)
    P.add(f'<circle cx="{f1(ex)}" cy="{f1(ey)}" r="{f1(2.4 * s)}" fill="#1a0e04"/><circle cx="{f1(ex - 0.6 * s)}" cy="{f1(ey - 0.7 * s)}" r="{f1(0.7 * s)}" fill="#ffd8a0" opacity="0.8"/>')
    if blur: P.add("</g>")


def mfo():
    P = Plate("mfo", seed=24)
    P.sky([(0, "#05070c"), (0.6, "#0c1018"), (1, "#141016")])
    P.canopy(470, "#06090c", n=40, rmin=40, rmax=120, seed=3, blur=6, op=0.95)
    lx, ly = 600, 420
    # lantern light
    P.add(P.glow(lx, ly, 760, "#ffb050", 0.45))
    P.add(P.glow(lx, ly, 340, "#ffd890", 0.65))
    # long-exposure light trails left by circling moths: logarithmic spirals converging on the flame
    r = random.Random(4)
    trails = []
    for k in range(7):
        b = 0.16 + 0.05 * k
        th0 = r.uniform(0, 2 * math.pi)
        pts = []
        for i in range(160):
            th = th0 + i * 0.075
            rr = 360 * math.exp(-b * i * 0.075) + 18
            pts.append((lx + rr * math.cos(th), ly + 0.62 * rr * math.sin(th)))
        trails.append(P.path("M" + " L".join(f"{f1(px)} {f1(py)}" for px, py in pts), stroke="#ffe8b0", sw=1.6, op=0.18 + 0.04 * k))
    P.add(f'<g filter="{P.blur(1.2)}" style="mix-blend-mode:screen">' + "".join(trails) + "</g>")
    # lantern: iron frame, glass chimney, flame
    P.add(P.path(f"M{lx - 70} {ly - 150} L{lx + 70} {ly - 150} L{lx + 52} {ly - 186} L{lx - 52} {ly - 186} Z", fill="#1a1410"))
    P.add(P.path(f"M{lx} {ly - 186} q0 -60 40 -80", stroke="#1a1410", sw=7))
    glass = [(lx - 62, ly - 150), (lx + 62, ly - 150), (lx + 74, ly + 70), (lx + 60, ly + 140), (lx - 60, ly + 140), (lx - 74, ly + 70)]
    P.add(f'<path d="{catmull(glass)}" fill="{P.rad([(0, "#fff0c8", 0.55), (0.6, "#ffb860", 0.22), (1, "#a86a30", 0.18)])}"/>')
    P.add(P.path(catmull(glass), stroke="#ffe8c0", sw=2, op=0.35))
    P.add(P.path(f"M{lx - 40} {ly - 120} Q{lx - 64} {ly} {lx - 44} {ly + 110}", stroke="#ffffff", sw=5, op=0.25))
    P.add(P.glow(lx, ly + 10, 120, "#fff2c0", 1.0))
    flame = [(lx, ly - 54), (lx + 15, ly - 10), (lx + 14, ly + 26), (lx, ly + 40), (lx - 14, ly + 26), (lx - 15, ly - 10)]
    P.add(f'<path d="{catmull(flame)}" fill="{P.rad([(0, "#ffffff"), (0.35, "#fff4b0"), (0.75, "#ffb030"), (1, "#e06010", 0.6)], cy=0.65)}"/>')
    P.add(f'<ellipse cx="{lx}" cy="{ly + 30}" rx="5" ry="9" fill="#4a90ff" opacity="0.55"/>')
    P.add(P.path(f"M{lx - 78} {ly + 140} L{lx + 78} {ly + 140} L{lx + 70} {ly + 176} L{lx - 70} {ly + 176} Z", fill="#1a1410"))
    for xx in (lx - 66, lx + 66):
        P.add(P.path(f"M{xx} {ly - 150} L{xx + (8 if xx > lx else -8)} {ly + 140}", stroke="#1e1812", sw=6))
    # moths: sharp hero lit from the lantern side, others motion-blurred along the spiral
    moth(P, 820, 300, 3.4, a=2.6, seed=10)
    for (mx, my, ms, ma, bl) in [(380, 250, 1.8, 0.6, 2.5), (470, 600, 1.4, -0.9, 3), (980, 520, 1.6, 2.2, 3.5), (250, 470, 1.2, 1.0, 4)]:
        moth(P, mx, my, ms, a=ma, seed=int(mx), op=0.85, blur=bl)
    # warm rim-light pass over the scene
    P.add(f'<rect width="1200" height="750" fill="{P.rad([(0, "#ffb060", 0.18), (1, "#ffb060", 0)], cx=0.5, cy=0.56, r=0.6)}" style="mix-blend-mode:screen"/>')
    P.finish("Noctuidae · transverse orientation around a lantern", 24, grade=("#ff9a40", 0.10, "soft-light"), vignette=0.75)
    return P


# ================================================================ BOA — painted lady
def butterfly(P, x, y, s, a=0.0, open_=1.0, seed=1):
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    for side in (-1, 1):
        k = side * open_
        fw = [T(4, k * 3), T(16, k * 30), T(22, k * 58), T(10, k * 66), T(-6, k * 56), T(-6, k * 30), T(-2, k * 4)]
        hw = [T(-2, k * 3), T(-8, k * 24), T(-20, k * 46), T(-38, k * 44), T(-46, k * 26), T(-30, k * 6)]
        for pts, fill in [(hw, [(0, "#f08a2a"), (0.55, "#e06a14"), (1, "#7a2a08")]), (fw, [(0, "#f8a03a"), (0.45, "#e8761c"), (1, "#3a1608")])]:
            d = catmull(pts)
            cid = P.clip(d)
            P.add(f'<path d="{d}" fill="{P.lin(fill, 0.2, 0.5, 1, 0.9)}"/>')
            # scale texture
            P.add(P.strokes(sample_catmull(pts), 420, lambda X, Y: math.atan2(Y - y, X - x), length=(2, 5), width=(0.6, 1.4),
                            colors=("#ffb860", "#c85a10", "#ffd090"), op=(0.15, 0.4), bend=0.1, clip=cid, seed=seed + 3 + side))
            # dark venation
            base = pts[0]
            veins = " ".join(f"M{f1(base[0])} {f1(base[1])} L{f1(p[0])} {f1(p[1])}" for p in pts[2:-1])
            P.add(f'<g clip-path="{cid}">' + P.path(veins, stroke="#3a1606", sw=1.1, op=0.55) + "</g>")
            P.add(P.path(d, stroke="#2a1004", sw=1.4, op=0.85))
        # forewing apex: black with white spots
        apex = [T(10, k * 34), T(22, k * 58), T(10, k * 66), T(-2, k * 58), T(2, k * 44)]
        fcid = P.clip(catmull(fw))
        P.add(f'<g clip-path="{fcid}"><path d="{catmull(apex)}" fill="#1a0c06" opacity="0.92"/></g>')
        for (u, v, rr) in [(12, 52, 3.4), (6, 58, 2.6), (16, 46, 2.2), (2, 62, 1.8)]:
            px, py = T(u, k * v)
            P.add(f'<circle cx="{f1(px)}" cy="{f1(py)}" r="{f1(rr * s)}" fill="#f8f2e4"/>')
        # dark postmedian band patches
        for (u, v, rr) in [(-2, 40, 4), (4, 30, 3.2)]:
            px, py = T(u, k * v)
            P.add(f'<g clip-path="{fcid}"><ellipse cx="{f1(px)}" cy="{f1(py)}" rx="{f1(rr * 1.5 * s)}" ry="{f1(rr * s)}" fill="#2a1006" opacity="0.8"/></g>')
        # hindwing submarginal eyespots
        hcid = P.clip(catmull(hw))
        for (u, v) in [(-14, 40), (-22, 41), (-30, 38), (-38, 33)]:
            px, py = T(u, k * v)
            P.add(f'<g clip-path="{hcid}"><circle cx="{f1(px)}" cy="{f1(py)}" r="{f1(2.6 * s)}" fill="#1a0c06"/><circle cx="{f1(px)}" cy="{f1(py)}" r="{f1(1.2 * s)}" fill="#6ab0e0"/></g>')
    # body
    d, cid = seg(P, *T(-14, 0), 15 * s, 2.8 * s, a, "#3a2a1a", "#9a7a5a", "#0a0604", sheen=0.25)
    hairs(P, sample_catmull(ellipse_pts(*T(-14, 0), 15 * s, 2.8 * s, 16, a)), 120, lambda X, Y: a + math.pi + 1.2, (2, 4), ("#c8a87a", "#6a4a2a"), seed=seed + 7)
    tp = ellipse_pts(*T(2, 0), 5.2 * s, 3.8 * s, 16, a)
    g, _, _ = P.shaded(tp, "#4a3a2a", "#a88a68", "#0a0604")
    P.add(g)
    hairs(P, sample_catmull(tp), 160, lambda X, Y: math.atan2(Y - T(2, 0)[1], X - T(2, 0)[0]), (2, 5), ("#e0c8a0", "#8a6a4a"), seed=seed + 8)
    seg(P, *T(9, 0), 3 * s, 3.2 * s, a, "#2a1a10", "#6a5a4a", "#050302", sheen=0.3)
    for side in (-1, 1):
        antenna(P, [T(10, side * 1.2), T(22, side * 5), T(34, side * 9)], 0.9 * s, "#1a120a", club=2.0 * s)
    # proboscis into the flower
    P.add(P.path(f"M{f1(T(11, 0)[0])} {f1(T(11, 0)[1])} q{f1(6 * s)} {f1(6 * s)} {f1(4 * s)} {f1(14 * s)}", stroke="#2a1a10", sw=1.0 * s))


def boa():
    P = Plate("boa", seed=25)
    P.sky([(0, "#cfe6f2"), (0.5, "#e8ecc8"), (1, "#a8b870")])
    P.add(P.glow(1000, 80, 560, "#fffbe0", 0.8))
    P.bokeh(80, ["#f6d24a", "#ffffff", "#b890e0", "#f08ab0", "#a8d870"], 10, 40, (0, 80, 1200, 640), op=(0.12, 0.42), seed=3, blur=8)
    P.canopy(380, "#8aa850", n=50, rmin=40, rmax=120, seed=4, blur=16, op=0.6)
    P.grass(480, 770, 360, ["#6a8a34", "#88a840", "#52702a", "#a0b850"], hmin=60, hmax=220, seed=5, blur=6, op=0.9)
    # buddleia-like flower spike (lilac panicle)
    P.add(P.path("M640 790 C 632 660 625 600 610 520", stroke="#4e6a2a", sw=12))
    for side in (-1, 1):
        P.add(P.path(f"M628 650 q{side * 70} -20 {side * 130} 22 q{-side * 70} 8 {-side * 130} -22 Z", fill="#5a7a30"))
    r = random.Random(6)
    florets = []
    for k in range(520):
        t = r.random()
        cy = 300 + t * 250
        wid = 70 * math.sin(math.pi * (0.15 + 0.85 * t)) + 20
        cx = 600 + r.gauss(0, wid * 0.42) + (t - 0.5) * 30
        rr = r.uniform(4.5, 8.5)
        c = r.choice(["#b88ae0", "#a070d0", "#c8a0f0", "#8a5ac0", "#d8b8f8"])
        florets.append(f'<g transform="translate({f1(cx)} {f1(cy)}) rotate({r.uniform(0, 90):.0f})">'
                       + "".join(f'<ellipse cx="0" cy="{f1(-rr * 0.55)}" rx="{f1(rr * 0.42)}" ry="{f1(rr * 0.6)}" transform="rotate({q * 90})" fill="{c}"/>' for q in range(4))
                       + f'<circle r="{f1(rr * 0.22)}" fill="#f0a020"/></g>')
    P.add(f'<g filter="{P.rough(1.5, 0.3, 1, 3)}">' + "".join(florets) + "</g>")
    P.add(P.shadow(640, 420, 140, 30, op=0.25, sd=12))
    butterfly(P, 640, 395, 3.0, a=-0.32, open_=1.0, seed=12)
    # second, distant, wings half-closed in flight
    P.add(f'<g filter="{P.blur(2.5)}" opacity="0.9">')
    butterfly(P, 230, 220, 1.2, a=0.6, open_=0.55, seed=33)
    P.add("</g>")
    P.finish("Vanessa cardui nectaring on Buddleja", 25, grade=("#fff0c0", 0.10, "soft-light"), vignette=0.42)
    return P


# ================================================================ DA — dragonfly on a reed
def dragonfly(P, x, y, s, a=0.0, seed=1):
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)

    def dwing(root, ang, L, Wd, side, stigma=True):
        bx, by = root
        base = [(0, 0), (L * 0.2, -Wd * 0.55), (L * 0.6, -Wd * 0.62), (L * 0.95, -Wd * 0.35), (L, 0), (L * 0.85, Wd * 0.35), (L * 0.45, Wd * 0.48), (L * 0.1, Wd * 0.5)]
        c, sn = math.cos(ang), math.sin(ang)
        pts = [(bx + (u * c - v * sn) * s, by + (u * sn + v * c) * s) for u, v in base]
        Pt = lambda u, v: (bx + (u * c - v * sn) * s, by + (u * sn + v * c) * s)
        veins = []
        for frac in (-0.4, -0.15, 0.1, 0.32):
            p0 = Pt(0, frac * Wd * 0.4); p1 = Pt(L * 0.98, frac * Wd * 0.3)
            pm = Pt(L * 0.5, frac * Wd * 1.25)
            veins.append(f"M{f1(p0[0])} {f1(p0[1])} Q{f1(pm[0])} {f1(pm[1])} {f1(p1[0])} {f1(p1[1])}")
        # cross-veins: fine reticulation
        r = random.Random(seed + int(ang * 100))
        for i in range(70):
            u = r.uniform(0.04, 0.96) * L
            v0, v1 = r.uniform(-0.6, 0.5) * Wd, None
            v1 = v0 + r.uniform(0.08, 0.2) * Wd
            p0, p1 = Pt(u, v0), Pt(u + r.uniform(-1, 1), v1)
            veins.append(f"M{f1(p0[0])} {f1(p0[1])} L{f1(p1[0])} {f1(p1[1])}")
        wing(P, pts, [(0, "#d8e8f0", 0.35), (1, "#f0f4e8", 0.12)], veins, vein_col="#2a3438", vein_w=0.55, vein_op=0.55, edge="#20282a", edge_w=1.0, op=0.55)
        if stigma:
            sx, sy = Pt(L * 0.86, -Wd * 0.48)
            P.add(f'<ellipse cx="{f1(sx)}" cy="{f1(sy)}" rx="{f1(3.6 * s)}" ry="{f1(1.1 * s)}" fill="#2a1a0c" transform="rotate({math.degrees(ang):.1f} {f1(sx)} {f1(sy)})"/>')

    # four wings, held flat and spread (perched posture)
    for side in (-1, 1):
        dwing(T(2, side * 2), a + side * 1.42, 68, 11, side)
        dwing(T(-6, side * 2), a + side * 1.72, 62, 14, side)
    # legs gripping the reed
    for k, u in enumerate([4, 0, -4]):
        jleg(P, [T(u, 3), T(u + 3, 11), T(u + 7, 15)], 1.2 * s, 0.5 * s, "#111", hi="#888", hi_op=0.25, spines=5, seed=seed + k)
    # long abdomen with segments
    abd = [T(-6 - 6 * k, 0) for k in range(10)]
    for k, (px, py) in enumerate(abd):
        w = 3.0 - 0.08 * k if k < 9 else 2.4
        seg(P, px, py, 4.0 * s, w * s, a, "#1a5a8a", "#6ac0f0", "#0a1a2a", rim="#c8f0ff", rim_w=1.5, sheen=0.55, seed=seed + 20 + k)
        P.add(f'<ellipse cx="{f1(px + 3.6 * s * math.cos(a))}" cy="{f1(py + 3.6 * s * math.sin(a))}" rx="{f1(0.8 * s)}" ry="{f1(w * s)}" fill="#0a0e14" opacity="0.8" transform="rotate({math.degrees(a):.1f} {f1(px + 3.6 * s * math.cos(a))} {f1(py + 3.6 * s * math.sin(a))})"/>')
    tx, ty = T(-64, 0)
    for side in (-1, 1):
        P.add(P.path(f"M{f1(tx)} {f1(ty)} l{f1(-5 * s * math.cos(a) + side * 1.5 * s * math.sin(a))} {f1(-5 * s * math.sin(a) - side * 1.5 * s * math.cos(a))}", stroke="#0a0e14", sw=1.2 * s))
    # thorax with stripes
    tp = ellipse_pts(*T(1, 0), 8 * s, 5.6 * s, 18, a)
    g, _, tcid = P.shaded(tp, "#2a6a3a", "#8ad070", "#0a1a10", rim="#e0ffc8", rim_w=2.5)
    P.add(g)
    P.add(f'<g clip-path="{tcid}">' + "".join(P.path(f"M{f1(T(u, -8)[0])} {f1(T(u, -8)[1])} L{f1(T(u - 3, 8)[0])} {f1(T(u - 3, 8)[1])}", stroke="#0a1a0e", sw=1.3 * s, op=0.75) for u in (-3, 2, 6)) + "</g>")
    # head with huge compound eyes
    compound_eye(P, *T(10.5, -2.6), 4.4 * s, 4.0 * s, a, base="#2a4a6a", light="#7ac0e8", seed=seed + 40, facets=160)
    compound_eye(P, *T(10.5, 2.6), 4.4 * s, 4.0 * s, a, base="#2a4a6a", light="#7ac0e8", seed=seed + 41, facets=160)
    seg(P, *T(13.5, 0), 1.8 * s, 2.6 * s, a, "#c8c070", "#f0e8a0", "#4a4820", sheen=0.3)


def da():
    P = Plate("da", seed=26)
    P.sky([(0, "#9ab8c8"), (0.5, "#c8d8c0"), (1, "#6a8a6a")])
    P.add(P.glow(260, 90, 520, "#fff8e0", 0.7))
    P.canopy(300, "#5a7a5a", n=50, rmin=30, rmax=110, seed=3, blur=14, op=0.8)
    # pond surface with reflections
    P.add(f'<rect x="0" y="430" width="1200" height="330" fill="{P.lin([(0, "#5a7a7a"), (0.4, "#3a5a5e"), (1, "#1e3438")], 0, 0, 0, 1)}"/>')
    r = random.Random(4)
    P.add(f'<g filter="{P.blur(1.2)}">' + "".join(
        f'<ellipse cx="{f1(r.uniform(0, 1200))}" cy="{f1(y)}" rx="{f1(r.uniform(30, 140))}" ry="{f1(r.uniform(1, 2.6))}" fill="{r.choice(["#c8e0e0", "#a8c8c8", "#e8f0e8"])}" opacity="{r.uniform(0.12, 0.4):.2f}"/>'
        for y in [r.uniform(440, 760) for _ in range(120)]) + "</g>")
    # lily pads
    for k in range(9):
        cx, cy = r.uniform(0, 1200), r.uniform(520, 740)
        sc = 0.6 + (cy - 520) / 220
        rx, ry = 60 * sc, 18 * sc
        P.add(f'<path d="M{f1(cx)} {f1(cy)} L{f1(cx + rx)} {f1(cy - ry * 0.25)} A{f1(rx)} {f1(ry)} 0 1 1 {f1(cx + rx)} {f1(cy + ry * 0.25)} Z" fill="{P.lin([(0, "#6a9a4a"), (1, "#2a4a1a")], 0, 0, 0, 1)}" opacity="0.92"/>')
    # background reeds (soft)
    P.grass(300, 520, 140, ["#4a6a3a", "#5a7a40", "#3a5a2e"], hmin=160, hmax=380, seed=5, lean=0.02, wmin=2, wmax=5, blur=4, op=0.85)
    # hero reed stem crossing the frame diagonally
    P.add(P.path("M180 790 C 300 600 520 420 1000 260", stroke="#4a6a28", sw=13))
    P.add(P.path("M180 790 C 300 600 520 420 1000 260", stroke="#c8e090", sw=2.5, op=0.45))
    P.add(P.path("M1000 260 q50 -16 110 -14", stroke="#4a6a28", sw=8))
    P.add(P.shadow(620, 430, 160, 26, op=0.22, sd=10))
    dragonfly(P, 640, 392, 4.1, a=-0.38 + math.pi, seed=12)
    P.add(f'<g filter="{P.blur(10)}" opacity="0.85">' + P.path("M1100 790 C 1060 640 1040 560 1010 420 L1030 420 C 1070 560 1090 650 1140 790 Z", fill="#2a4a1e") + "</g>")
    P.finish("Anax imperator perched on a reed", 26, grade=("#c8e8ff", 0.10, "soft-light"), vignette=0.45)
    return P


# ================================================================ ALO — antlion pit
def alo():
    P = Plate("alo", seed=27)
    P.sky([(0, "#d8b888"), (1, "#c09868")])
    cx, cy = 600, 430
    # sandy ground with grain texture
    P.add(f'<rect width="1200" height="750" fill="{P.lin([(0, "#cfae7c"), (1, "#b48c5a")], 0, 0, 0, 1)}" filter="{P.texture(1.4, 3, 0.45, seed=3)}"/>')
    # funnel pit: walls darken toward the bottom; the wall facing the light (lower right) is lit,
    # the wall under the near rim (upper left) is in shadow
    pit = ellipse_pts(cx, cy, 330, 205, 40, 0, 0.02, 5)
    pd = catmull(pit)
    pcid = P.clip(pd)
    P.add(f'<path d="{pd}" fill="{P.rad([(0, "#5a4024"), (0.25, "#8a6a40"), (0.7, "#b8946a"), (1, "#c8a678")], cx=0.52, cy=0.56)}"/>')
    P.add(f'<g clip-path="{pcid}"><ellipse cx="{cx + 120}" cy="{cy + 90}" rx="260" ry="150" fill="#ffe8c0" opacity="0.38" filter="{P.blur(40)}"/>'
          f'<ellipse cx="{cx - 150}" cy="{cy - 110}" rx="260" ry="120" fill="#3a2410" opacity="0.45" filter="{P.blur(36)}"/></g>')
    P.add(f'<path d="{pd}" fill="none" stroke="#e8d0a0" stroke-width="10" opacity="0.35" filter="{P.blur(6)}" transform="translate(6 8)"/>')
    P.add(f'<path d="{pd}" fill="none" stroke="#5a3c1c" stroke-width="6" opacity="0.35" filter="{P.blur(5)}" transform="translate(-4 -5)"/>')
    # sand grains: scattered pebbles, denser on the rim, sliding streaks inside the pit
    r = random.Random(4)
    grains = []
    for _ in range(2600):
        x, y = r.uniform(0, 1200), r.uniform(0, 750)
        dd = math.hypot((x - cx) / 340, (y - cy) / 210)
        if dd < 0.95 and r.random() < 0.7: continue
        rr = r.uniform(0.6, 2.4) * (1.3 if dd > 1 else 0.9)
        grains.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{rr:.1f}" fill="{r.choice(["#e8d0a0", "#a88050", "#f4e0b8", "#8a6a40", "#c8a070"])}" opacity="{r.uniform(0.5, 0.95):.2f}"/>')
    P.add("".join(grains))
    streaks = []
    for _ in range(140):
        a = r.uniform(0, 2 * math.pi)
        R0 = r.uniform(80, 320)
        x0, y0 = cx + R0 * math.cos(a), cy + R0 * 0.62 * math.sin(a)
        x1, y1 = cx + (R0 * 0.6) * math.cos(a), cy + (R0 * 0.6) * 0.62 * math.sin(a)
        streaks.append(P.path(f"M{f1(x0)} {f1(y0)} L{f1(x1)} {f1(y1)}", stroke=r.choice(["#7a5a30", "#e8d0a0"]), sw=r.uniform(0.6, 1.5), op=r.uniform(0.15, 0.35)))
    P.add("".join(streaks))
    # pebbles with contact shadows
    for _ in range(26):
        x, y = r.uniform(0, 1200), r.uniform(0, 750)
        if math.hypot((x - cx) / 360, (y - cy) / 230) < 1.05: continue
        rr = r.uniform(6, 22)
        P.add(P.shadow(x + rr * 0.3, y + rr * 0.4, rr, rr * 0.5, op=0.35, sd=3))
        pts = ellipse_pts(x, y, rr, rr * 0.75, 12, r.uniform(0, 3), 0.15, r.randint(0, 999))
        g, _, _ = P.shaded(pts, "#a88a68", "#e8d8c0", "#4a3a28", ldir=(-0.6, -0.8))
        P.add(g)
    # antlion larva at the bottom: only head and sickle jaws emerge
    hx, hy = cx + 14, cy + 24
    P.add(P.shadow(hx, hy + 6, 34, 10, op=0.5, sd=4))
    seg(P, hx, hy, 18, 11, 0, "#5a4430", "#a08060", "#1a120a", sheen=0.3)
    for side in (-1, 1):
        P.add(P.path(f"M{hx + side * 10} {hy - 6} C {hx + side * 30} {hy - 22} {hx + side * 34} {hy - 46} {hx + side * 20} {hy - 60}", stroke="#2a1a0c", sw=5, extra='stroke-linecap="round"'))
        P.add(P.path(f"M{hx + side * 10} {hy - 7} C {hx + side * 28} {hy - 22} {hx + side * 32} {hy - 45} {hx + side * 21} {hy - 58}", stroke="#c8a070", sw=1.2, op=0.6))
        for t in (0.35, 0.55, 0.72):
            px = hx + side * (12 + 18 * math.sin(math.pi * t) + 6 * t); py = hy - 6 - 52 * t
            P.add(P.path(f"M{f1(px)} {f1(py)} l{-side * 6} 1", stroke="#2a1a0c", sw=1.6))
        P.add(f'<circle cx="{hx + side * 7}" cy="{hy - 3}" r="2.2" fill="#0a0604"/>')
    # sand flicked by the larva
    P.add("".join(f'<circle cx="{f1(hx + r.gauss(0, 50))}" cy="{f1(hy - 80 - r.uniform(0, 140))}" r="{r.uniform(1, 2.8):.1f}" fill="#e8d0a0" opacity="{r.uniform(0.5, 0.9):.2f}"/>' for _ in range(40)))
    # ant sliding down the wall, legs splayed
    P.add(P.shadow(740, 365, 50, 10, op=0.35, sd=4))
    ant(P, 735, 350, 2.6, 2.55, body="#2a1208", light="#8a4a2a", seed=50, step=1.7)
    P.add("".join(P.path(f"M{f1(770 + k * 8)} {f1(330 + k * 4)} l{f1(-40 - k * 5)} {f1(20 + k * 2)}", stroke="#f4e0b8", sw=1.0, op=0.4) for k in range(5)))
    P.finish("Myrmeleon formicarius · larval pit trap", 27, grade=("#ffc888", 0.12, "soft-light"), vignette=0.5)
    return P


# ================================================================ GOA — grasshopper
def goa():
    P = Plate("goa", seed=28)
    P.sky([(0, "#b8d0d8"), (0.5, "#d8d8a8"), (1, "#a0a050")])
    P.add(P.glow(980, 120, 560, "#fff4d0", 0.7))
    P.bokeh(60, ["#f0e080", "#ffffff", "#d0e090"], 10, 40, (0, 80, 1200, 600), op=(0.1, 0.35), seed=3, blur=8)
    P.grass(360, 600, 500, ["#a8a850", "#c0b860", "#909040", "#d0c878"], hmin=80, hmax=260, seed=4, lean=0.12, blur=6, op=0.9)
    # seed-head stems (dry meadow grass)
    r = random.Random(5)
    for k in range(9):
        x0 = r.uniform(0, 1200)
        P.add(f'<g filter="{P.blur(4)}">' + P.path(f"M{f1(x0)} 790 Q{f1(x0 + 30)} 500 {f1(x0 + 60)} {f1(r.uniform(160, 320))}", stroke="#b0a050", sw=3) + "</g>")
    # hero stem
    P.add(P.path("M120 790 C 360 640 640 520 1120 430", stroke="#5a7a28", sw=16))
    P.add(P.path("M120 790 C 360 640 640 520 1120 430", stroke="#c8e080", sw=3, op=0.45))
    x, y, s, a = 610, 470, 4.4, -0.2
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    P.add(P.shadow(620, 520, 150, 16, op=0.25, sd=8))
    # far hind leg (shaded darker), fore/mid legs
    fem2 = [T(-2, 0), T(-12, -9), T(-28, -14), T(-33, -12), T(-26, -6), T(-10, 1)]
    g, _, _ = P.shaded(fem2, "#4a6a20", "#7a9a38", "#1a2a08")
    P.add(g)
    jleg(P, [T(-32, -12), T(-10, 4), T(-3, 6)], 1.3 * s, 0.6 * s, "#3e5a1a", hi="#a8c860", hi_op=0.2, spines=8, seed=3)
    for u in (10, 4):
        jleg(P, [T(u, 6), T(u + 3, 14), T(u + 1, 20)], 1.4 * s, 0.7 * s, "#5a7a28", hi="#d0f090", hi_op=0.3, spines=3, seed=u)
    # abdomen
    d, cid = seg(P, *T(-14, 1), 18 * s, 6.5 * s, a + 0.06, "#7aa034", "#c8e070", "#2a4010", rim="#f0ffc0", rim_w=3, sheen=0.4, seed=9)
    P.add(f'<g clip-path="{cid}">' + "".join(P.path(f"M{f1(T(u, -8)[0])} {f1(T(u, -8)[1])} Q{f1(T(u - 2, 0)[0])} {f1(T(u - 2, 0)[1])} {f1(T(u, 8)[0])} {f1(T(u, 8)[1])}", stroke="#3a5018", sw=1.0 * s, op=0.45) for u in range(-28, 0, 4)) + "</g>")
    # forewing (tegmen) lying over the abdomen
    teg = [T(4, -4), T(-10, -7.5), T(-34, -5.5), T(-38, -2.5), T(-30, 0), T(-6, -1)]
    g, _, tcid = P.shaded(teg, "#8aa840", "#d8f088", "#3a5018", rim="#f8ffd0", rim_w=2)
    P.add(g)
    P.add(f'<g clip-path="{tcid}">' + P.path(" ".join(f"M{f1(T(2, -3 + k * 0.6)[0])} {f1(T(2, -3 + k * 0.6)[1])} L{f1(T(-36, -4 + k * 0.6)[0])} {f1(T(-36, -4 + k * 0.6)[1])}" for k in range(5)), stroke="#4a6020", sw=0.7, op=0.5) + "</g>")
    # pronotum saddle and head
    pn = [T(12, -6.5), T(2, -7.5), T(-2, -3), T(0, 5), T(10, 6), T(14, 1)]
    g, _, _ = P.shaded(pn, "#8ab040", "#d8f080", "#2a4010", rim="#f8ffd0", rim_w=2.5)
    P.add(g)
    P.add(P.path(catmull(pn), stroke="#3a5018", sw=1.0, op=0.5))
    hd = [T(13, -5.5), T(19, -6), T(23, -1), T(22, 8), T(16, 10), T(12, 5)]
    g, _, _ = P.shaded(hd, "#8ab040", "#e0f890", "#2a4010", rim="#f8ffd0", rim_w=2.5)
    P.add(g)
    compound_eye(P, *T(17.5, -2.4), 2.6 * s, 3.4 * s, a + 0.3, base="#6a5a2a", light="#c8b070", seed=31, facets=60)
    P.add(P.path(f"M{f1(T(21, 6)[0])} {f1(T(21, 6)[1])} l{f1(1.5 * s)} {f1(3 * s)}", stroke="#5a4a20", sw=1.2 * s))
    antenna(P, [T(20, -5), T(28, -12), T(40, -18), T(52, -20)], 0.9 * s, "#6a6a2a")
    # near hind leg: big femur with herring-bone pattern, tibia folded, spines
    fem = [T(-3, 3), T(-14, -7), T(-31, -13), T(-38, -11), T(-30, -3), T(-12, 5)]
    g, _, fcid = P.shaded(fem, "#88b040", "#e0f890", "#2a4010", rim="#f8ffd0", rim_w=2.5)
    P.add(g)
    P.add(f'<g clip-path="{fcid}">' + P.path(" ".join(f"M{f1(T(u, -9 + (u + 30) * 0.2)[0])} {f1(T(u, -9 + (u + 30) * 0.2)[1])} l{f1(1.2 * s)} {f1(2.4 * s)} l{f1(1.2 * s)} {f1(-2.4 * s)}" for u in range(-32, -6, 3)), stroke="#3a5018", sw=0.7, op=0.6) + "</g>")
    jleg(P, [T(-37, -10), T(-14, 8), T(-5, 10), T(0, 9)], 1.5 * s, 0.6 * s, "#6a8a2a", hi="#e0f8a0", hi_op=0.3, spines=10, seed=17)
    P.add(f'<g filter="{P.blur(8)}" opacity="0.8">' + P.path("M-20 300 C 140 420 220 560 260 790 L 230 790 C 190 560 110 430 -20 330 Z", fill="#7a8a30") + "</g>")
    P.finish("Chorthippus parallelus on a grass stem", 28, grade=("#ffe8a0", 0.12, "soft-light"), vignette=0.45)
    return P


PLATES = {"acor": acor, "abc": abc, "fa": fa, "mfo": mfo, "boa": boa, "da": da, "alo": alo, "goa": goa}
