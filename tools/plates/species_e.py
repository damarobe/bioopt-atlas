"""Plates, batch 2 of the classic insect algorithms:
social spiders (SSO), black widow (BWO), fruit fly (FOA), dispersive fly swarm (DFO),
monarch butterfly (MBO), longhorn beetle (BAS), glowworm (GSO-G), honey-bee swarm cluster (FDO)."""
import math
import random
import numpy as np
from paint import Plate, catmull, sample_catmull, tube, smooth_spine, ellipse_pts, f1
from species_d import rot, seg, jleg, antenna, wing, compound_eye, hairs, bee


# ================================================================ shared: spiders, flies, webs
def spider(P, x, y, s, a=0.0, body=("#2a1a10", "#8a5a34", "#0a0604"), abd=None, seed=1, hair=True, mark=None):
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    # eight legs radiating from the cephalothorax: two pairs forward, two pairs backward
    for side in (-1, 1):
        for k, (th, L) in enumerate([(0.75, 34), (1.25, 28), (1.85, 26), (2.35, 32)]):
            bx = 4.5 - k * 1.2
            base = T(bx, side * 2.5)
            knee = T(bx + math.cos(th) * L * 0.42 + 2, side * (2.5 + math.sin(th) * L * 0.46))
            foot = T(bx + math.cos(th + (0.25 if k < 2 else -0.25)) * L, side * (2.5 + math.sin(th + (0.25 if k < 2 else -0.25)) * L * 0.95))
            jleg(P, [base, knee, foot], 1.25 * s, 0.4 * s, body[2], hi=body[1], hi_op=0.35, spines=6 if hair else 0, seed=seed + k + (10 if side > 0 else 0))
    ab = abd or body
    d, cid = seg(P, *T(-9, 0), 10 * s, 8 * s, a, ab[0], ab[1], ab[2], rim="#ffffff", rim_w=2, sheen=0.55, seed=seed)
    if mark:
        mx, my = T(-9, 0)
        P.add(f'<g clip-path="{cid}"><path d="M{f1(mx - 4 * s)} {f1(my - 3 * s)} L{f1(mx)} {f1(my)} L{f1(mx - 4 * s)} {f1(my + 3 * s)} Z M{f1(mx + 4 * s)} {f1(my - 3 * s)} L{f1(mx)} {f1(my)} L{f1(mx + 4 * s)} {f1(my + 3 * s)} Z" fill="{mark}" transform="rotate({math.degrees(a):.0f} {f1(mx)} {f1(my)})"/></g>')
    if hair:
        hairs(P, sample_catmull(ellipse_pts(*T(-9, 0), 10 * s, 8 * s, 16, a)), 160, lambda X, Y: a + math.pi, (1.5, 3.5), (body[1], body[2]), seed=seed + 3)
    seg(P, *T(3, 0), 5.2 * s, 4.4 * s, a, body[0], body[1], body[2], rim="#ffffff", rim_w=1.5, sheen=0.5, seed=seed + 1)
    for k, (u, v) in enumerate([(7.2, -1.2), (7.2, 1.2), (6.4, -2.4), (6.4, 2.4)]):
        ex, ey = T(u, v)
        P.add(f'<circle cx="{f1(ex)}" cy="{f1(ey)}" r="{f1(0.7 * s if k < 2 else 0.45 * s)}" fill="#050302"/><circle cx="{f1(ex - 0.2 * s)}" cy="{f1(ey - 0.2 * s)}" r="{f1(0.2 * s)}" fill="#fff" opacity="0.8"/>')
    for side in (-1, 1):
        P.add(P.path(f"M{f1(T(7, side * 1.5)[0])} {f1(T(7, side * 1.5)[1])} q{f1(2 * s)} {f1(side * 0.5 * s)} {f1(3 * s)} {f1(side * 2 * s)}", stroke=body[2], sw=1.6 * s, extra='stroke-linecap="round"'))


def web(P, cx, cy, R, n_rad=22, n_ring=26, col="#f4f4ee", op=0.55, sw=0.9, seed=1, jitter=0.06, squash=1.0):
    r = random.Random(seed)
    angs = sorted(r.uniform(0, 2 * math.pi) for _ in range(n_rad))
    rads = [R * r.uniform(0.85, 1.15) for _ in angs]
    out = []
    for a, rr in zip(angs, rads):
        out.append(f"M{f1(cx)} {f1(cy)} L{f1(cx + rr * math.cos(a))} {f1(cy + rr * math.sin(a) * squash)}")
    for k in range(3, n_ring):
        f = k / n_ring
        pts = []
        for a, rr in zip(angs, rads):
            q = rr * f * (1 + r.uniform(-jitter, jitter))
            pts.append((cx + q * math.cos(a), cy + q * math.sin(a) * squash))
        pts.append(pts[0])
        # threads sag slightly between radials
        d = f"M{f1(pts[0][0])} {f1(pts[0][1])}"
        for p0, p1 in zip(pts[:-1], pts[1:]):
            mx, my = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
            mx += (cx - mx) * 0.04; my += (cy - my) * 0.04
            d += f" Q{f1(mx)} {f1(my)} {f1(p1[0])} {f1(p1[1])}"
        out.append(d)
    P.add(P.path(" ".join(out), stroke=col, sw=sw, op=op))
    # dew beads catching light
    beads = []
    for _ in range(260):
        a = r.choice(angs)
        q = R * r.uniform(0.1, 1.0)
        bx, by = cx + q * math.cos(a), cy + q * math.sin(a) * squash
        beads.append(f'<circle cx="{f1(bx)}" cy="{f1(by)}" r="{r.uniform(0.6, 2.2):.1f}" fill="#ffffff" opacity="{r.uniform(0.35, 0.9):.2f}"/>')
    P.add("".join(beads))


def fly(P, x, y, s, a=0.0, body=("#5a4a2a", "#c8a870", "#1a1206"), eye=("#8a1a10", "#e84a30"), seed=1, wing_op=0.55, blur=0):
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    if blur: P.add(f'<g filter="{P.blur(blur)}">')
    for side in (-1, 1):
        for k, u in enumerate([3, 0, -3]):
            jleg(P, [T(u, side * 2), T(u + 2 - k * 2, side * 7), T(u + 3 - k * 4, side * 10)], 0.7 * s, 0.3 * s, body[2], hi=body[1], hi_op=0.3, spines=3, seed=seed + k)
    for side in (-1, 1):
        base = T(1, side * 2)
        L = 16
        pts = [base, T(-2, side * 7), T(-10, side * 11), T(-16, side * 9), T(-14, side * 4), T(-6, side * 2)]
        veins = [f"M{f1(base[0])} {f1(base[1])} L{f1(T(-15, side * 8)[0])} {f1(T(-15, side * 8)[1])}",
                 f"M{f1(base[0])} {f1(base[1])} L{f1(T(-13, side * 4.5)[0])} {f1(T(-13, side * 4.5)[1])}",
                 f"M{f1(T(-4, side * 5)[0])} {f1(T(-4, side * 5)[1])} L{f1(T(-9, side * 9.5)[0])} {f1(T(-9, side * 9.5)[1])}"]
        wing(P, pts, [(0, "#eef4f8", 0.4), (1, "#c8d0d8", 0.2)], veins, vein_col="#3a3020", vein_w=0.6, op=wing_op)
    d, cid = seg(P, *T(-6, 0), 6.5 * s, 4.2 * s, a, body[0], body[1], body[2], sheen=0.45, seed=seed)
    P.add(f'<g clip-path="{cid}">' + "".join(P.path(f"M{f1(T(u, -5)[0])} {f1(T(u, -5)[1])} L{f1(T(u, 5)[0])} {f1(T(u, 5)[1])}", stroke=body[2], sw=1.0 * s, op=0.6) for u in (-9, -6, -3)) + "</g>")
    seg(P, *T(1.5, 0), 3.8 * s, 3.4 * s, a, body[0], body[1], body[2], sheen=0.4, seed=seed + 1)
    seg(P, *T(5.5, 0), 2.2 * s, 3.2 * s, a, body[0], body[1], body[2], sheen=0.2, seed=seed + 2)
    for side in (-1, 1):
        compound_eye(P, *T(6, side * 2), 1.7 * s, 1.5 * s, a, base=eye[0], light=eye[1], facets=30, seed=seed + 5 + side)
    if blur: P.add("</g>")


# ================================================================ SSO — colonial spiders
def sso():
    P = Plate("sso", seed=29)
    P.sky([(0, "#1e3a24"), (0.5, "#3a5a2a"), (1, "#24301a")])
    P.add(P.glow(940, 120, 560, "#e8f0a0", 0.45))
    P.light_rays(980, -40, 8, 0.45, 900, color="#f4f8c8", op=0.12, seed=3)
    P.bokeh(70, ["#c8e090", "#f0f4b0", "#80a050"], 8, 30, (0, 0, 1200, 600), op=(0.08, 0.3), seed=4, blur=6)
    P.canopy(560, "#1a2a12", n=40, rmin=40, rmax=110, seed=5, blur=8, op=0.9)
    # twigs supporting the communal web
    for (pts, w) in [([(-40, 120), (300, 160), (620, 120), (900, 170), (1240, 110)], 14), ([(-40, 680), (400, 640), (800, 700), (1240, 650)], 18)]:
        sp = smooth_spine(pts, 60)
        g, _, _ = P.shaded(tube(sp, np.linspace(w, w * 0.7, len(sp))), "#3a2a1a", "#8a7050", "#120a06", ldir=(0.5, -0.86), rim="#e8f0c0", rim_w=3)
        P.add(g)
    # a three-dimensional sheet of silk with many anchor lines
    r = random.Random(6)
    lines = []
    for _ in range(260):
        x0, y0 = r.uniform(-50, 1250), r.uniform(120, 170)
        x1, y1 = x0 + r.uniform(-260, 260), r.uniform(640, 700)
        lines.append(f"M{f1(x0)} {f1(y0)} Q{f1((x0 + x1) / 2 + r.uniform(-40, 40))} {f1((y0 + y1) / 2 + r.uniform(-20, 40))} {f1(x1)} {f1(y1)}")
    P.add(P.path(" ".join(lines), stroke="#f0f4e8", sw=0.6, op=0.22))
    for k in range(3):
        web(P, 300 + k * 330, 400 + (k % 2) * 40, 230, n_rad=18, n_ring=20, op=0.32, sw=0.7, seed=10 + k, jitter=0.12, squash=0.7)
    # web vibrations: faint concentric ripples around a moving spider
    for rr, o in [(30, 0.35), (60, 0.22), (95, 0.12)]:
        P.add(f'<ellipse cx="640" cy="420" rx="{rr}" ry="{rr * 0.7}" fill="none" stroke="#fffde8" stroke-width="1.4" opacity="{o}"/>')
    # many spiders of the colony at different depths
    spots = [(180, 300, 1.0, 0.4, 2.5), (420, 520, 1.2, 2.2, 2), (880, 300, 1.1, -1.2, 2), (1020, 520, 1.4, 2.8, 1.5), (260, 560, 0.9, -0.6, 3), (760, 560, 1.0, 1.9, 2.5)]
    for k, (x, y, s, a, bl) in enumerate(spots):
        P.add(f'<g filter="{P.blur(bl)}">')
        spider(P, x, y, s * 1.6, a, body=("#4a3018", "#b88a50", "#140a04"), seed=40 + k)
        P.add("</g>")
    spider(P, 640, 420, 4.4, -0.5, body=("#5a3a1a", "#d09a58", "#160b04"), seed=7)
    P.finish("Anelosimus eximius · communal web", 29, grade=("#d0e890", 0.10, "soft-light"), vignette=0.6)
    return P


# ================================================================ BWO — black widow with egg sac
def bwo():
    P = Plate("bwo", seed=30)
    P.sky([(0, "#120c0a"), (0.6, "#1e1410"), (1, "#0e0a08")])
    P.add(P.glow(380, 260, 520, "#a0603a", 0.35))
    # weathered wooden boards (sheltered crevice)
    for k, (y0, h, c) in enumerate([(-20, 220, "#3a2a1e"), (560, 260, "#2e2218")]):
        P.add(f'<rect x="-20" y="{y0}" width="1240" height="{h}" fill="{P.lin([(0, c), (1, "#120c08")], 0, 0, 0, 1)}" filter="{P.texture(0.8, 4, 0.55, seed=k + 3)}"/>')
        r = random.Random(k)
        P.add(P.path(" ".join(f"M-20 {f1(y0 + r.uniform(10, h - 10))} C 300 {f1(y0 + r.uniform(10, h - 10))} 800 {f1(y0 + r.uniform(10, h - 10))} 1240 {f1(y0 + r.uniform(10, h - 10))}" for _ in range(9)), stroke="#5a4430", sw=1.2, op=0.35))
    # irregular tangle web (cobweb)
    r = random.Random(7)
    lines = []
    for _ in range(170):
        x0, y0 = r.uniform(0, 1200), r.uniform(190, 240) if r.random() < 0.5 else r.uniform(560, 600)
        x1, y1 = x0 + r.uniform(-300, 300), r.uniform(220, 580)
        lines.append(f"M{f1(x0)} {f1(y0)} L{f1(x1)} {f1(y1)}")
    P.add(P.path(" ".join(lines), stroke="#e8e2d8", sw=0.7, op=0.28))
    # silk egg sac hanging in the tangle
    sx, sy = 860, 360
    P.add(P.path(f"M{sx} 220 L{sx + 6} {sy - 40}", stroke="#e8e2d8", sw=1.2, op=0.6))
    pts = ellipse_pts(sx + 6, sy, 42, 48, 20, 0.1, 0.04, 3)
    g, _, cid = P.shaded(pts, "#c8b890", "#f4ecd0", "#6a5a3a", ldir=(-0.6, -0.8), rim="#fff8e0", rim_w=3)
    P.add(g)
    P.add(P.strokes(sample_catmull(pts), 500, lambda X, Y: r.uniform(0, 6.28), length=(4, 12), width=(0.4, 0.9), colors=("#fff8e8", "#a89870", "#e0d4b0"), op=(0.3, 0.7), bend=0.6, clip=cid, seed=8))
    # spiderlings near the sac (siblings)
    for k in range(9):
        P.add(f'<g filter="{P.blur(0.6)}">')
        spider(P, sx - 80 + r.uniform(-40, 140), sy + 80 + r.uniform(-30, 60), 0.55, r.uniform(0, 6.28), body=("#c8a070", "#f0d8a8", "#5a4020"), seed=60 + k, hair=False)
        P.add("</g>")
    # the female, glossy black, hanging upside down showing the red hourglass
    P.add(P.glow(460, 400, 200, "#ff5030", 0.10))
    spider(P, 460, 400, 6.2, -1.45, body=("#141014", "#6a6a7a", "#020102"), abd=("#100c10", "#8a8a9a", "#020102"), seed=11, hair=False, mark="#d8201a")
    # the small male at the edge of the web
    spider(P, 1050, 470, 1.6, 2.6, body=("#4a3a2a", "#a08a6a", "#140c06"), seed=13)
    P.finish("Latrodectus mactans · female with egg sac", 30, grade=("#a03020", 0.08, "soft-light"), vignette=0.75)
    return P


# ================================================================ FOA — fruit flies on fruit
def foa():
    P = Plate("foa", seed=31)
    P.sky([(0, "#f0d8a8"), (0.5, "#e0b878"), (1, "#8a5a2a")])
    P.add(P.glow(980, 160, 600, "#fff4d0", 0.7))
    P.bokeh(70, ["#ffe0a0", "#fff4d8", "#e0a050"], 10, 40, (0, 0, 1200, 500), op=(0.1, 0.4), seed=3, blur=8)
    P.canopy(300, "#7a6a30", n=40, rmin=50, rmax=140, seed=4, blur=16, op=0.5)
    # wooden table
    P.add(f'<rect x="-20" y="520" width="1240" height="260" fill="{P.lin([(0, "#8a5a30"), (1, "#3a2210")], 0, 0, 0, 1)}" filter="{P.texture(0.6, 4, 0.5, seed=5)}"/>')
    r = random.Random(6)
    P.add(P.path(" ".join(f"M-20 {f1(r.uniform(530, 760))} C 400 {f1(r.uniform(530, 760))} 800 {f1(r.uniform(530, 760))} 1240 {f1(r.uniform(530, 760))}" for _ in range(14)), stroke="#2a1608", sw=1.1, op=0.35))
    # ripe peach and a sliced half with juice
    P.add(P.shadow(520, 600, 220, 30, op=0.45, sd=10))
    pts = ellipse_pts(520, 450, 200, 170, 24, 0.0, 0.03, 7)
    g, _, cid = P.shaded(pts, "#e86a3a", "#ffc07a", "#7a1a10", ldir=(0.5, -0.86), rim="#fff0c0", rim_w=8)
    P.add(g)
    P.add(f'<g clip-path="{cid}"><ellipse cx="460" cy="400" rx="150" ry="120" fill="#ffd060" opacity="0.35" filter="{P.blur(30)}"/><ellipse cx="620" cy="520" rx="160" ry="110" fill="#a01a20" opacity="0.4" filter="{P.blur(30)}"/></g>')
    P.add(P.strokes(sample_catmull(pts), 700, lambda X, Y: r.uniform(0, 6.28), length=(2, 5), width=(0.4, 0.8), colors=("#fff0d0", "#ffb080"), op=(0.08, 0.25), bend=0.6, clip=cid, seed=8))
    P.add(P.path("M520 290 C 500 360 505 450 520 610", stroke="#a0301a", sw=2.5, op=0.35))
    P.add(P.path("M520 282 q-6 -30 10 -50", stroke="#4a3018", sw=8, extra='stroke-linecap="round"'))
    P.add(P.path("M530 240 q60 -50 130 -20 q-60 40 -130 20 Z", fill="#5a8a2a"))
    P.add(P.path("M530 240 q60 -30 130 -20", stroke="#2a4a10", sw=1.5, op=0.6))
    half = ellipse_pts(860, 590, 150, 70, 22, 0, 0.02, 9)
    P.add(P.shadow(860, 640, 170, 22, op=0.4, sd=8))
    g, _, hcid = P.shaded(half, "#ffb050", "#ffe0a0", "#c86020", ldir=(-0.4, -0.9))
    P.add(g)
    P.add(f'<ellipse cx="860" cy="590" rx="56" ry="28" fill="{P.rad([(0, "#6a2a10"), (0.7, "#a04820"), (1, "#e08040")])}"/>')
    P.add(f'<ellipse cx="830" cy="575" rx="40" ry="10" fill="#fff" opacity="0.35" filter="{P.blur(3)}"/>')
    # fruit flies: one sharp on the peach skin, others hovering in a loose swarm around it
    fly(P, 600, 395, 4.4, a=-2.6, seed=11)
    for k in range(18):
        x = 520 + r.gauss(0, 230); y = 330 + r.gauss(0, 140)
        fly(P, x, y, r.uniform(0.9, 1.6), a=r.uniform(0, 6.28), seed=30 + k, wing_op=0.35, blur=r.uniform(1.5, 3.5))
    P.finish("Drosophila melanogaster over ripe fruit", 31, grade=("#ffd890", 0.12, "soft-light"), vignette=0.5)
    return P


# ================================================================ DFO — dispersing fly swarm
def dfo():
    P = Plate("dfo", seed=32)
    P.sky([(0, "#f8e0b8"), (0.5, "#e8b880"), (1, "#7a6a4a")])
    P.add(P.glow(300, 200, 640, "#fff2d0", 0.85))
    P.ridge(420, 60, "#9a8a6a", seed=3, blur=6)
    P.canopy(470, "#5a6a3a", n=60, rmin=30, rmax=90, seed=4, blur=8, op=0.85)
    P.add(f'<rect x="0" y="560" width="1200" height="200" fill="{P.lin([(0, "#c8b080"), (1, "#5a5030")], 0, 0, 0, 1)}"/>')
    P.grass(560, 780, 500, ["#5a6a2a", "#7a8a3a", "#4a5a20"], hmin=40, hmax=150, seed=5, blur=1)
    # backlit swarm: a dense core around a ring-like formation, with a dispersing plume to the right
    r = random.Random(6)
    flies = []
    for k in range(420):
        if k < 300:
            a = r.uniform(0, 2 * math.pi); rr = abs(r.gauss(0, 90))
            x, y = 480 + rr * math.cos(a) * 1.4, 330 + rr * math.sin(a) * 0.8
        else:
            t = r.random()
            x = 560 + t * 560 + r.gauss(0, 40 + 80 * t); y = 300 - t * 140 + r.gauss(0, 30 + 90 * t)
        sz = r.uniform(1.2, 2.8)
        flies.append(f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(sz * 1.4)}" ry="{f1(sz)}" fill="#2a2016" opacity="{r.uniform(0.55, 0.95):.2f}" transform="rotate({r.uniform(0, 180):.0f} {f1(x)} {f1(y)})"/>')
        flies.append(f'<ellipse cx="{f1(x)}" cy="{f1(y - sz)}" rx="{f1(sz * 2.6)}" ry="{f1(sz * 0.9)}" fill="#fff8e0" opacity="{r.uniform(0.12, 0.35):.2f}"/>')
    P.add("".join(flies))
    # flight trails catching the light
    P.add(P.path(" ".join(f"M{f1(x)} {f1(y)} q{f1(r.uniform(-20, 20))} {f1(r.uniform(-14, 14))} {f1(r.uniform(-30, 30))} {f1(r.uniform(-10, 10))}"
                          for x, y in [(480 + r.gauss(0, 120), 330 + r.gauss(0, 70)) for _ in range(90)]), stroke="#fff4d0", sw=0.7, op=0.25))
    # close, sharp fly perched on a grass head in the foreground
    P.add(P.path("M1000 790 C 990 660 980 600 960 520", stroke="#4a5a20", sw=7))
    P.add(f'<ellipse cx="958" cy="512" rx="12" ry="34" fill="#8a7a3a" transform="rotate(-10 958 512)"/>')
    fly(P, 950, 480, 3.8, a=-1.7, body=("#3a3a3a", "#9a9a8a", "#0a0a0a"), eye=("#6a1a10", "#d0402a"), seed=21)
    P.haze(500, 620, "#e8d0a0", 0.3)
    P.finish("Chironomidae · swarm dispersing at sunset", 32, grade=("#ffc070", 0.12, "soft-light"), vignette=0.5)
    return P


# ================================================================ MBO — monarch butterfly
def monarch(P, x, y, s, a=0.0, open_=1.0, seed=1):
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    for side in (-1, 1):
        k = side * open_
        fw = [T(4, k * 3), T(16, k * 30), T(26, k * 62), T(12, k * 70), T(-6, k * 58), T(-6, k * 30), T(-2, k * 4)]
        hw = [T(-2, k * 3), T(-8, k * 26), T(-22, k * 48), T(-40, k * 42), T(-44, k * 22), T(-28, k * 6)]
        for pts, fill in [(hw, [(0, "#f8a030"), (0.6, "#e87a14"), (1, "#a04408")]), (fw, [(0, "#ffb040"), (0.5, "#f08a1a"), (1, "#b04a0a")])]:
            d = catmull(pts)
            cid = P.clip(d)
            P.add(f'<path d="{d}" fill="{P.lin(fill, 0.2, 0.5, 1, 0.9)}"/>')
            P.add(P.strokes(sample_catmull(pts), 380, lambda X, Y: math.atan2(Y - y, X - x), length=(2, 5), width=(0.6, 1.4),
                            colors=("#ffc060", "#d86a10", "#ffe0a0"), op=(0.15, 0.35), bend=0.1, clip=cid, seed=seed + side))
            # thick black veins
            base = pts[0]
            veins = " ".join(f"M{f1(base[0])} {f1(base[1])} Q{f1((base[0] + p[0]) / 2 + 3 * s)} {f1((base[1] + p[1]) / 2)} {f1(p[0])} {f1(p[1])}" for p in pts[1:-1])
            P.add(f'<g clip-path="{cid}">' + P.path(veins, stroke="#140a04", sw=2.4 * s * 0.5, op=0.9) + "</g>")
            # black border with two rows of white dots
            P.add(f'<g clip-path="{cid}">' + P.path(d, stroke="#140a04", sw=11 * s * 0.5, op=0.95) + "</g>")
            sp = sample_catmull(pts, per=10)
            for q, (px, py) in enumerate(sp):
                if q % 2: continue
                cx, cy = T(0, 0)
                for fr in (0.95, 0.9):
                    dx, dy = px + (cx - px) * (1 - fr), py + (cy - py) * (1 - fr)
                    P.add(f'<g clip-path="{cid}"><circle cx="{f1(dx)}" cy="{f1(dy)}" r="{f1(0.9 * s * (1.2 if fr > 0.92 else 0.8))}" fill="#fbf6ea"/></g>')
        # forewing apex orange-and-white patches
        for (u, v) in [(16, 56), (10, 60)]:
            px, py = T(u, k * v)
            P.add(f'<circle cx="{f1(px)}" cy="{f1(py)}" r="{f1(1.6 * s)}" fill="#ffd8a0"/>')
    d, cid = seg(P, *T(-14, 0), 15 * s, 2.8 * s, a, "#1a1008", "#5a4a3a", "#050302", sheen=0.25)
    P.add(f'<g clip-path="{cid}">' + "".join(f'<circle cx="{f1(T(u, side * 1.4)[0])}" cy="{f1(T(u, side * 1.4)[1])}" r="{f1(0.5 * s)}" fill="#fff"/>' for u in range(-26, -2, 4) for side in (-1, 1)) + "</g>")
    seg(P, *T(2, 0), 5 * s, 3.6 * s, a, "#1a1008", "#5a4a3a", "#050302", sheen=0.3)
    P.add("".join(f'<circle cx="{f1(T(u, v)[0])}" cy="{f1(T(u, v)[1])}" r="{f1(0.55 * s)}" fill="#fff"/>' for u, v in [(1, -2), (3, 2), (0, 1), (4, -1)]))
    seg(P, *T(8.5, 0), 3 * s, 3 * s, a, "#140a04", "#4a3a2a", "#050302", sheen=0.3)
    for side in (-1, 1):
        antenna(P, [T(10, side * 1.2), T(22, side * 5), T(34, side * 9)], 0.9 * s, "#140a04", club=2.0 * s)


def mbo():
    P = Plate("mbo", seed=33)
    P.sky([(0, "#c8d8e0"), (0.55, "#e8dcc0"), (1, "#8a7a5a")])
    P.add(P.glow(940, 120, 560, "#fff8e0", 0.75))
    # overwintering oyamel fir forest in the background, branches heavy with clustered monarchs
    P.canopy(260, "#3a4a3a", n=40, rmin=40, rmax=120, seed=3, blur=12, op=0.75)
    r = random.Random(4)
    for k in range(7):
        x0 = r.uniform(-50, 1200)
        P.add(f'<g filter="{P.blur(9)}">' + P.path(f"M{f1(x0)} 0 L{f1(x0 + 20)} 760", stroke="#2a2a1e", sw=r.uniform(24, 46)) + "</g>")
        P.add(f'<g filter="{P.blur(7)}">' + "".join(f'<ellipse cx="{f1(x0 + 20 + r.gauss(0, 30))}" cy="{f1(r.uniform(60, 420))}" rx="{f1(r.uniform(5, 9))}" ry="{f1(r.uniform(9, 14))}" fill="{r.choice(["#d0701a", "#a04a10", "#e8901e"])}" opacity="0.85"/>' for _ in range(60)) + "</g>")
    P.haze(260, 560, "#e8dcc0", 0.35)
    # milkweed in the foreground: broad leaves and a pink umbel
    P.add(P.path("M600 790 C 596 650 600 560 610 470", stroke="#5a7a3a", sw=14))
    for (dx, dy, L) in [(-1, 620, 150), (1, 560, 140), (-1, 520, 110)]:
        P.add(P.path(f"M603 {dy} q{dx * L * 0.5} {-L * 0.35} {dx * L} {-L * 0.1} q{-dx * L * 0.5} {L * 0.3} {-dx * L} {L * 0.1} Z", fill="#6a8a3a"))
        P.add(P.path(f"M603 {dy} q{dx * L * 0.5} {-L * 0.2} {dx * L} {-L * 0.1}", stroke="#d8e8b0", sw=1.5, op=0.5))
    for k in range(40):
        a = r.uniform(-2.6, -0.5); rr = r.uniform(10, 70)
        fx, fy = 610 + rr * math.cos(a), 470 + rr * math.sin(a) * 0.7
        P.add(P.path(f"M610 470 L{f1(fx)} {f1(fy)}", stroke="#8aa050", sw=1, op=0.7))
        P.add(f'<circle cx="{f1(fx)}" cy="{f1(fy)}" r="{r.uniform(4, 6.5):.1f}" fill="{r.choice(["#e890b0", "#f0a8c0", "#d0708a"])}"/>')
    monarch(P, 620, 330, 3.4, a=-0.25, seed=12)
    P.add(f'<g filter="{P.blur(2.5)}" opacity="0.9">')
    monarch(P, 230, 200, 1.2, a=0.7, open_=0.6, seed=21)
    monarch(P, 1000, 470, 1.0, a=-0.9, open_=0.5, seed=22)
    P.add("</g>")
    P.finish("Danaus plexippus on milkweed · oyamel roost beyond", 33, grade=("#ffd8a0", 0.10, "soft-light"), vignette=0.45)
    return P


# ================================================================ BAS — longhorn beetle
def bas():
    P = Plate("bas", seed=34)
    P.sky([(0, "#2a3a2a"), (0.6, "#4a5a3a"), (1, "#1e241a")])
    P.add(P.glow(300, 160, 600, "#e8e8b0", 0.45))
    P.bokeh(60, ["#c8d890", "#f0f0c0", "#90a060"], 10, 40, (0, 0, 1200, 760), op=(0.06, 0.25), seed=3, blur=9)
    # fallen birch log, diagonal
    spine = smooth_spine([(-80, 720), (400, 560), (800, 440), (1280, 300)], 80)
    widths = np.linspace(170, 120, len(spine))
    outline = tube(spine, widths)
    g, _, bclip = P.shaded(outline, "#c8c0b0", "#f4f0e4", "#3a3428", ldir=(-0.4, -0.9), rim="#ffffff", rim_w=8, tex=P.texture(0.9, 4, 0.45, seed=4))
    P.add(g)
    r = random.Random(5)
    marks = []
    for _ in range(90):
        k = r.randint(0, len(spine) - 1)
        x, y = spine[k]; w = widths[k]
        off = r.uniform(-0.45, 0.45) * w
        L = r.uniform(20, 70)
        marks.append(f'<ellipse cx="{f1(x)}" cy="{f1(y + off)}" rx="{f1(L)}" ry="{f1(r.uniform(2, 5))}" fill="#1a1612" opacity="{r.uniform(0.4, 0.85):.2f}" transform="rotate(-18 {f1(x)} {f1(y + off)})"/>')
    P.add(f'<g clip-path="{bclip}">' + "".join(marks) + "</g>")
    P.add(f'<g clip-path="{bclip}">' + "".join(f'<circle cx="{f1(spine[k][0] + r.gauss(0, 20))}" cy="{f1(spine[k][1] - widths[k] * r.uniform(0.1, 0.45))}" r="{r.uniform(3, 9):.1f}" fill="{r.choice(["#8a9a5a", "#b0b880", "#6a7a40"])}" opacity="0.6"/>' for k in r.sample(range(len(spine)), 60)) + "</g>")
    # the beetle (Rosalia-like: blue-grey with black bands, very long banded antennae)
    x, y, s, a = 620, 470, 4.2, -0.35
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    P.add(P.shadow(x - 10, y + 24, 120, 18, op=0.4, sd=8))
    for side in (-1, 1):
        for k, (u, fx) in enumerate([(9, 1.0), (2, 0.1), (-5, -1.0)]):
            jleg(P, [T(u, side * 4), T(u + fx * 6, side * 12), T(u + fx * 13, side * 17), T(u + fx * 16, side * 18)], 1.1 * s, 0.45 * s, "#1a2028", hi="#9ab0c8", hi_op=0.35, seed=k + 3)
    for side in (-1, 1):
        ely = [T(6, side * 0.4), T(4, side * 6.5), T(-16, side * 7), T(-30, side * 4), T(-32, side * 0.4)]
        g, _, ecid = P.shaded(ely, "#6a8aa8", "#c8dcf0", "#1e2a38", rim="#f0f8ff", rim_w=2.5)
        P.add(g)
        for (u, w) in [(-2, 4.5), (-18, 5)]:
            cx, cy = T(u, side * 3.6)
            P.add(f'<g clip-path="{ecid}"><ellipse cx="{f1(cx)}" cy="{f1(cy)}" rx="{f1(w * s)}" ry="{f1(3.6 * s)}" fill="#0a0e14" transform="rotate({math.degrees(a):.0f} {f1(cx)} {f1(cy)})"/></g>')
        P.add(P.strokes(sample_catmull(ely), 260, lambda X, Y: a + math.pi, length=(1.5, 3), width=(0.4, 0.8), colors=("#e0ecf8", "#8aa0b8"), op=(0.15, 0.4), clip=ecid, seed=7 + side))
    seg(P, *T(10, 0), 4.5 * s, 4.6 * s, a, "#5a7a98", "#c0d4e8", "#141c26", rim="#f0f8ff", rim_w=2, sheen=0.45, seed=9)
    P.add(f'<ellipse cx="{f1(T(10, 0)[0])}" cy="{f1(T(10, 0)[1])}" rx="{f1(1.8 * s)}" ry="{f1(1.6 * s)}" fill="#0a0e14"/>')
    seg(P, *T(16.5, 0), 3.2 * s, 3.6 * s, a, "#4a6a88", "#a8c0d8", "#101820", sheen=0.35, seed=10)
    for side in (-1, 1):
        compound_eye(P, *T(17, side * 2.8), 1.2 * s, 1.6 * s, a, base="#0a0a0a", light="#3a3a3a", facets=20, seed=12 + side)
    # antennae: long, segmented, alternately pale blue and black, sweeping left and right
    for side in (-1, 1):
        pts = [T(19, side * 2), T(30, side * 14), T(46, side * 30), T(58, side * 52), T(62, side * 74)]
        sp = sample_catmull(pts, closed=False, per=14)
        segs = 11
        step = max(1, len(sp) // segs)
        for q in range(0, len(sp) - 1, step):
            p0, p1 = sp[q], sp[min(len(sp) - 1, q + step)]
            col = "#0a0e14" if (q // step) % 2 == 0 else "#a8c4e0"
            P.add(P.path(f"M{f1(p0[0])} {f1(p0[1])} L{f1(p1[0])} {f1(p1[1])}", stroke=col, sw=(1.6 - 0.8 * q / len(sp)) * s, extra='stroke-linecap="round"'))
            if col == "#0a0e14":
                P.add(f'<circle cx="{f1(p1[0])}" cy="{f1(p1[1])}" r="{f1(0.9 * s * (1 - 0.5 * q / len(sp)))}" fill="#0a0e14"/>')
    # odour plume drifting across the frame (sensed at the two antenna tips)
    P.add(f'<g filter="{P.blur(18)}" opacity="0.28">' + "".join(
        f'<ellipse cx="{f1(1100 - k * 60 + r.gauss(0, 20))}" cy="{f1(120 + k * 18 + r.gauss(0, 14))}" rx="{f1(40 + k * 6)}" ry="{f1(16 + k * 2)}" fill="#fff8d8"/>' for k in range(10)) + "</g>")
    P.finish("Rosalia alpina on a fallen log", 34, grade=("#c0d8ff", 0.10, "soft-light"), vignette=0.55)
    return P


# ================================================================ GSO-G — glowworm
def glowworm():
    P = Plate("glowworm", seed=35)
    P.sky([(0, "#04060e"), (0.6, "#0a1018"), (1, "#060a08")])
    r = random.Random(3)
    P.add("".join(f'<circle cx="{f1(r.uniform(0, 1200))}" cy="{f1(r.uniform(0, 240))}" r="{r.uniform(0.4, 1.2):.1f}" fill="#fff" opacity="{r.uniform(0.2, 0.7):.2f}"/>' for _ in range(90)))
    P.canopy(300, "#070c0e", n=40, rmin=30, rmax=100, seed=4, blur=2)
    P.grass(320, 520, 520, ["#08120c", "#0c1810", "#061008"], hmin=40, hmax=160, seed=5, blur=2.5)
    # distant glowworms forming several separate clusters (local optima)
    for (cx, cy, n) in [(200, 420, 9), (520, 380, 6), (900, 440, 11), (1080, 360, 4)]:
        for _ in range(n):
            x, y = cx + r.gauss(0, 40), cy + r.gauss(0, 16)
            P.add(P.glow(x, y, r.uniform(16, 30), "#b8ff70", r.uniform(0.5, 0.85)))
            P.add(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="1.4" fill="#f0ffd0"/>')
    P.grass(480, 780, 700, ["#0a160e", "#0e1e12", "#14261a", "#060e08"], hmin=80, hmax=260, seed=6, lean=0.04)
    # hero: wingless female glowworm climbing a grass stem, abdomen tip lit
    P.add(P.path("M640 790 C 630 640 620 520 600 380", stroke="#1a3020", sw=12))
    P.add(P.path("M640 790 C 630 640 620 520 600 380", stroke="#4a7a50", sw=2.5, op=0.5))
    x, y, s, a = 618, 520, 5.0, -1.72
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    tip = T(-26, 0)
    P.add(P.glow(*tip, 320, "#a8ff50", 0.5))
    P.add(P.glow(*tip, 110, "#e8ffa0", 0.85))
    for side in (-1, 1):
        for k, u in enumerate([6, 3, 0]):
            jleg(P, [T(u, side * 2), T(u + 1, side * 5), T(u - 1, side * 7)], 0.7 * s, 0.3 * s, "#1a1410", hi="#8a7a60", hi_op=0.3)
    for k in range(10):
        u = -2 - k * 2.6
        w = 3.4 - abs(k - 3) * 0.15
        lit = k >= 7
        seg(P, *T(u, 0), 1.8 * s, w * s, a,
            "#e8ff90" if lit else "#3a2e22", "#ffffe0" if lit else "#8a7a5a", "#8ab040" if lit else "#0e0a06", sheen=0.5 if lit else 0.3, seed=20 + k)
    seg(P, *T(4, 0), 3 * s, 3 * s, a, "#3a2e22", "#a08a6a", "#0e0a06", sheen=0.4)
    seg(P, *T(7.5, 0), 1.8 * s, 2 * s, a, "#2a2018", "#6a5a4a", "#0a0604", sheen=0.3)
    for side in (-1, 1):
        antenna(P, [T(8.5, side * 1), T(11, side * 3), T(13, side * 3.5)], 0.6 * s, "#1a1410")
    P.haze(620, 790, "#08140c", 0.4)
    P.finish("Lampyris noctiluca · female glowing at night", 35, grade=("#3a6a3a", 0.10, "soft-light"), vignette=0.75)
    return P


# ================================================================ FDO — honey-bee swarm cluster
def fdo():
    P = Plate("fdo", seed=36)
    P.sky([(0, "#b8d0e0"), (0.5, "#d8e0c8"), (1, "#7a8a5a")])
    P.add(P.glow(980, 100, 520, "#fff8e0", 0.75))
    P.canopy(320, "#5a7a4a", n=50, rmin=40, rmax=120, seed=3, blur=14, op=0.8)
    P.bokeh(60, ["#f0f0c0", "#ffffff", "#c0d890"], 10, 40, (0, 0, 1200, 600), op=(0.1, 0.35), seed=4, blur=8)
    # branch
    spine = smooth_spine([(-80, 170), (300, 200), (700, 190), (1280, 240)], 60)
    g, _, _ = P.shaded(tube(spine, np.linspace(40, 26, len(spine))), "#4a3624", "#9a7a5a", "#140c06", ldir=(0.5, -0.86), rim="#fff0c8", rim_w=4, tex=P.texture(0.7, 4, 0.5, seed=5))
    P.add(g)
    for (lx, ly, d) in [(200, 180, -1), (900, 210, 1), (1100, 220, -1)]:
        P.add(P.path(f"M{lx} {ly} q{d * 40} -60 {d * 110} -50 q{-d * 50} 40 {-d * 110} 50 Z", fill="#6a8a3a"))
    # the swarm cluster: an inverted dome of bees hanging from the branch
    cx, cy = 560, 360
    cl = [(cx - 70, 200), (cx - 150, 250), (cx - 175, 340), (cx - 140, 440), (cx - 60, 530), (cx + 10, 560), (cx + 75, 525), (cx + 150, 430), (cx + 170, 330), (cx + 135, 245), (cx + 60, 200)]
    g, _, ccid = P.shaded(cl, "#7a5418", "#d8a048", "#2a1806", ldir=(0.45, -0.89), rim="#fff0b0", rim_w=6)
    P.add(g)
    r = random.Random(6)
    cells = []
    for _ in range(900):
        x, y = r.uniform(cx - 175, cx + 175), r.uniform(200, 545)
        a = r.uniform(-0.6, 0.6) + math.pi / 2
        L = r.uniform(9, 13)
        col = r.choice(["#2a1a08", "#e8b040", "#c88a2a", "#1a1006", "#f0c860"])
        cells.append(f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(L * 0.5)}" ry="{f1(L * 0.3)}" fill="{col}" transform="rotate({math.degrees(a):.0f} {f1(x)} {f1(y)})" opacity="0.9"/>')
        if r.random() < 0.25:
            cells.append(f'<ellipse cx="{f1(x + 3)}" cy="{f1(y - 3)}" rx="{f1(L * 0.45)}" ry="{f1(L * 0.18)}" fill="#f4f8ff" opacity="0.4" transform="rotate({math.degrees(a) - 40:.0f} {f1(x + 3)} {f1(y - 3)})"/>')
    P.add(f'<g clip-path="{ccid}">' + "".join(cells) + "</g>")
    # scout bees flying out to search for nest sites, and returning
    for k, (x, y, s, a) in enumerate([(900, 330, 2.4, 0.3), (1040, 470, 1.6, 0.6), (250, 420, 1.8, 2.8), (760, 610, 1.4, 1.0)]):
        P.add(f'<g filter="{P.blur(0.6 + k * 0.5)}">')
        bee(P, x, y, s, a=a, wing_phase=0.5, seed=40 + k, pollen=False)
        P.add("</g>")
    # faint flight paths (paces) from the cluster
    for (ex, ey) in [(900, 330), (1040, 470), (250, 420), (760, 610)]:
        P.add(P.path(f"M{cx} {cy + 80} Q{f1((cx + ex) / 2)} {f1(min(cy, ey) - 80)} {ex} {ey}", stroke="#fff8e0", sw=1.2, op=0.3, extra='stroke-dasharray="4 6"'))
    P.finish("Apis mellifera · reproductive swarm cluster with scouts", 36, grade=("#ffe0a0", 0.10, "soft-light"), vignette=0.45)
    return P


PLATES = {"sso": sso, "bwo": bwo, "foa": foa, "dfo": dfo, "mbo": mbo, "bas": bas, "glowworm": glowworm, "fdo": fdo}
