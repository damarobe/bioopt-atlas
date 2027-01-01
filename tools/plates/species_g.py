"""Plates, batch 4: cuckoo (CS), bats (BA), pollinated meadow (FPA), chickens (CSO), finch flock (BSA), bald eagle (BES)."""
import math
import random
import numpy as np
from paint import Plate, catmull, sample_catmull, tube, smooth_spine, ellipse_pts, f1
from species_b import T, feather, fan, branch, woodland
from species_d import bee, flower_disc, seg, wing


# ---------------------------------------------------------------- generic perched bird
def songbird(P, ox, oy, s, body=("#8a8f96", "#c8cdd2", "#4a4e54"), belly=("#e8e4da", "#fffdf6", "#a8a296"), wingc=("#6a6f76", "#a0a6ae", "#2e3236"),
             head=None, tail=("#5a5e64", "#1e2024"), tail_len=120, tail_angle=0.35, beak=("#2a2a2a", 22, 9), eye_iris="#e0a020",
             bars=None, flip=False, seed=1, pose=0.0, legs="#c8a040", wingbar=None):
    X = lambda pts: T(pts, ox, oy, s, flip)
    head = head or body
    out = []
    tb = X([(44, -30)])[0]
    for k in range(5):
        a0 = tail_angle + (k - 2) * 0.05
        a = a0 if not flip else math.pi - a0
        L = (tail_len - abs(k - 2) * 6) * s
        out.append(feather(P, tb, (tb[0] + math.cos(a) * L, tb[1] + math.sin(a) * L), 10 * s, tail[0], tail[1], "#ffffff", 0.18))
    bpts = X([(-40, -60 + pose), (-12, -84), (30, -80), (62, -56), (66, -28), (44, -2), (0, 6), (-34, -10), (-50, -36)])
    g, _, bc = P.shaded(bpts, *body, ldir=(-0.55 if not flip else 0.55, -0.83), rim="#fff8ec", rim_w=4 * s)
    out.append(g)
    bel = X([(-48, -40), (-30, -60), (0, -44), (30, -20), (30, 4), (-10, 6), (-40, -12)])
    out.append(f'<g clip-path="{bc}"><path d="{catmull(bel)}" fill="{P.lin([(0, belly[1]), (0.6, belly[0]), (1, belly[2])], 0, 0, 0, 1)}"/></g>')
    if bars:
        r = random.Random(seed)
        lines = []
        for k in range(14):
            yy = -48 + k * 4.2
            p0, p1 = X([(-52, yy)])[0], X([(34, yy + 8)])[0]
            lines.append(P.path(f"M{f1(p0[0])} {f1(p0[1])} Q{f1((p0[0] + p1[0]) / 2)} {f1((p0[1] + p1[1]) / 2 + 4 * s)} {f1(p1[0])} {f1(p1[1])}", stroke=bars, sw=1.6 * s, op=0.75))
        out.append(f'<g clip-path="{bc}"><g clip-path="{P.clip(catmull(bel))}">' + "".join(lines) + "</g></g>")
    out.append(P.strokes(bpts, int(380 * s), lambda x, y: 1.3, length=(3 * s, 8 * s), width=(0.4, 0.9), colors=(body[1], body[0], body[2]), op=(0.15, 0.45), clip=bc, seed=seed + 2))
    wpts = X([(-10, -62), (30, -70), (70, -46), (84, -20), (42, -18), (4, -34)])
    g, _, wc = P.shaded(wpts, *wingc, ldir=(-0.55, -0.83))
    out.append(g)
    out.append(P.strokes(wpts, int(180 * s), lambda x, y: 0.3 if not flip else 2.8, length=(6 * s, 14 * s), width=(0.5, 1.1), colors=(wingc[2], wingc[1], wingc[0]), op=(0.3, 0.7), clip=wc, seed=seed + 1))
    if wingbar:
        out.append(f'<g clip-path="{wc}"><path d="{catmull(X([(0, -50), (40, -58), (76, -36), (70, -28), (36, -44), (2, -38)]))}" fill="{wingbar}"/></g>')
    hc = X([(-42, -86 + pose)])[0]
    hp = ellipse_pts(hc[0], hc[1], 25 * s, 23 * s, 16)
    g, _, hcl = P.shaded(hp, *head, ldir=(-0.55, -0.83), rim="#fff8ec", rim_w=3.5 * s)
    out.append(g)
    out.append(P.strokes(hp, int(160 * s), lambda x, y: math.atan2(y - hc[1], x - hc[0]) + 1.4, length=(3 * s, 6 * s), width=(0.4, 0.8), colors=(head[1], head[0], head[2]), op=(0.2, 0.5), clip=hcl, seed=seed + 3))
    e = X([(-54, -90 + pose)])[0]
    out.append(P.eye(e[0], e[1], 4.6 * s, iris=eye_iris, pupil="#000"))
    L, H = beak[1], beak[2]
    bk = X([(-62, -93 + pose), (-62 - L, -88 + pose), (-62, -83 + pose)])
    out.append(f'<path d="M{bk[0][0]:.1f} {bk[0][1]:.1f} L{bk[1][0]:.1f} {bk[1][1]:.1f} L{bk[2][0]:.1f} {bk[2][1]:.1f} Z" fill="{beak[0]}"/>')
    for dx in (-6, 12):
        p = X([(dx, 2), (dx - 4, 26)])
        out.append(P.path(f"M{p[0][0]:.1f} {p[0][1]:.1f} L{p[1][0]:.1f} {p[1][1]:.1f}", stroke=legs, sw=2.6 * s))
        f = X([(dx - 4, 26), (dx - 16, 30)])
        out.append(P.path(f"M{f[0][0]:.1f} {f[0][1]:.1f} L{f[1][0]:.1f} {f[1][1]:.1f}", stroke=legs, sw=2 * s))
    return "".join(out)


def reeds(P, n, y0, y1, seed=1, blur=0, col=("#7a8a3a", "#a0a850", "#5a6a2a")):
    r = random.Random(seed)
    out = []
    for _ in range(n):
        x = r.uniform(-20, 1220); top = r.uniform(y0, y1); lean = r.uniform(-30, 30)
        c = r.choice(col)
        out.append(P.path(f"M{f1(x)} 790 Q{f1(x + lean * 0.3)} {f1((790 + top) / 2)} {f1(x + lean)} {f1(top)}", stroke=c, sw=r.uniform(3, 7)))
        if r.random() < 0.5:
            out.append(f'<ellipse cx="{f1(x + lean)}" cy="{f1(top - 14)}" rx="5" ry="22" fill="#8a6a3a" transform="rotate({lean * 0.4:.0f} {f1(x + lean)} {f1(top)})"/>')
    P.add((f'<g filter="{P.blur(blur)}">' if blur else "<g>") + "".join(out) + "</g>")


# ---------------------------------------------------------------- CS — cuckoo at a reed-warbler nest
def cs():
    P = Plate("cs", seed=39)
    P.sky([(0, "#c8dce8"), (0.5, "#e0e6cc"), (1, "#8a9a5a")])
    P.add(P.glow(980, 110, 540, "#fff8e0", 0.75))
    reeds(P, 90, 120, 420, seed=3, blur=6)
    P.haze(260, 640, "#e8ecd8", 0.3)
    reeds(P, 26, 60, 300, seed=4, blur=0, col=("#8a9a40", "#b0b858", "#6a7a30"))
    # cup nest woven between three reed stems, with eggs and one larger alien egg
    nx, ny = 760, 470
    for sx in (-70, -10, 60):
        P.add(P.path(f"M{nx + sx} 790 C {nx + sx + 6} 600 {nx + sx - 4} 500 {nx + sx + 10} 220", stroke="#7a8a3a", sw=6))
    cup = [(nx - 96, ny - 10), (nx - 80, ny + 46), (nx - 30, ny + 78), (nx + 40, ny + 76), (nx + 88, ny + 40), (nx + 98, ny - 12)]
    g, _, cid = P.shaded(cup, "#a08a5a", "#d8c490", "#4a3a1e", ldir=(-0.5, -0.86))
    P.add(g)
    P.add(P.strokes(cup, 700, lambda x, y: 0.2, length=(10, 40), width=(0.6, 1.6), colors=("#5a4826", "#c8b07a", "#8a7444", "#e0d0a0"), op=(0.35, 0.8), bend=0.5, clip=cid, seed=5))
    P.add(f'<ellipse cx="{nx + 1}" cy="{ny - 8}" rx="96" ry="22" fill="#3a2a12"/>')
    for k, (ex, ey, rx, col) in enumerate([(nx - 40, ny - 14, 15, "#c8d0a0"), (nx - 6, ny - 18, 15, "#c4cc9a"), (nx + 30, ny - 14, 15, "#c8d0a0"), (nx + 6, ny - 6, 20, "#b8c098")]):
        P.add(f'<ellipse cx="{ex}" cy="{ey}" rx="{rx}" ry="{rx * 0.72}" fill="{P.rad([(0, "#ffffff"), (0.4, col), (1, "#6a7050")], fx=0.35, fy=0.3)}"/>')
        r = random.Random(k)
        P.add("".join(f'<circle cx="{f1(ex + r.gauss(0, rx * 0.4))}" cy="{f1(ey + r.gauss(0, rx * 0.25))}" r="{r.uniform(0.8, 2):.1f}" fill="#5a4a2a" opacity="0.6"/>' for _ in range(14)))
    P.add(f'<path d="{catmull([(nx - 96, ny - 10), (nx - 60, ny + 6), (nx, ny + 12), (nx + 60, ny + 6), (nx + 98, ny - 12), (nx + 80, ny - 4), (nx, ny + 2), (nx - 80, ny - 2)])}" fill="#8a7444"/>')
    # the cuckoo perched on a reed to the left, grey with barred underparts and a long graduated tail
    P.add(P.path("M300 790 C 320 620 330 520 360 330", stroke="#7a8a3a", sw=8))
    P.add(songbird(P, 360, 400, 1.7, body=("#7a8290", "#b8c0cc", "#3a404a"), belly=("#e8e6de", "#ffffff", "#b0aca0"), wingc=("#5a6270", "#8a94a2", "#2a3038"),
                   head=("#7a8290", "#b8c0cc", "#3a404a"), tail=("#4a5260", "#1a1e24"), tail_len=170, tail_angle=0.6, beak=("#3a3020", 26, 9), eye_iris="#e8b020", bars="#3a3e46", seed=7, legs="#e0b030"))
    # a reed warbler (host) returning
    P.add(f'<g filter="{P.blur(1.5)}">' + songbird(P, 1000, 260, 0.8, body=("#9a7a52", "#c8a878", "#5a4428"), belly=("#e8d8b8", "#f8ecd4", "#b09a74"), wingc=("#8a6a44", "#b08a60", "#4a3620"),
                                                       tail=("#8a6a44", "#3a2a18"), tail_len=90, tail_angle=0.2, beak=("#5a4a3a", 24, 7), eye_iris="#3a2a1a", flip=True, seed=9) + "</g>")
    P.finish("Cuculus canorus beside a reed-warbler nest", 39, grade=("#fff0c8", 0.10, "soft-light"), vignette=0.45)
    return P


# ---------------------------------------------------------------- BA — bats hunting at dusk
def bat(P, x, y, s, a=0.0, flap=0.6, seed=1, op=1.0, blur=0):
    Tt = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    if blur: P.add(f'<g filter="{P.blur(blur)}" opacity="{op}">')
    for side in (-1, 1):
        lift = -flap * 30
        shoulder = Tt(side * 6, -4)
        wrist = Tt(side * 34, -14 + lift)
        tips = [Tt(side * 64, -30 + lift * 1.2), Tt(side * 74, -6 + lift * 0.9), Tt(side * 66, 16 + lift * 0.5), Tt(side * 46, 26 + lift * 0.2)]
        foot = Tt(side * 10, 22)
        memb = [shoulder, wrist, tips[0], (tips[0][0] * 0.5 + tips[1][0] * 0.5, tips[0][1] * 0.5 + tips[1][1] * 0.5 + 8 * s), tips[1],
                (tips[1][0] * 0.5 + tips[2][0] * 0.5, tips[1][1] * 0.5 + tips[2][1] * 0.5 + 6 * s), tips[2], (tips[2][0] * 0.5 + tips[3][0] * 0.5, tips[2][1] * 0.5 + tips[3][1] * 0.5 + 5 * s), tips[3], foot]
        P.add(f'<path d="{catmull(memb)}" fill="{P.lin([(0, "#3a2e2a"), (1, "#1a1210")], 0, 0, 1, 1)}" opacity="0.92"/>')
        P.add(f'<path d="{catmull(memb)}" fill="#e08040" opacity="0.10"/>')
        for tp in tips:
            P.add(P.path(f"M{f1(wrist[0])} {f1(wrist[1])} L{f1(tp[0])} {f1(tp[1])}", stroke="#120a08", sw=1.6 * s))
        P.add(P.path(f"M{f1(shoulder[0])} {f1(shoulder[1])} L{f1(wrist[0])} {f1(wrist[1])}", stroke="#120a08", sw=2.6 * s))
    seg(P, *Tt(0, 4), 7 * s, 14 * s, a, "#5a4436", "#9a7a62", "#1a1210", sheen=0.2, seed=seed)
    seg(P, *Tt(0, -14), 6 * s, 6 * s, a, "#5a4436", "#9a7a62", "#1a1210", sheen=0.2, seed=seed + 1)
    for side in (-1, 1):
        ear = [Tt(side * 2, -18), Tt(side * 8, -30), Tt(side * 9, -18)]
        P.add(f'<path d="M{f1(ear[0][0])} {f1(ear[0][1])} L{f1(ear[1][0])} {f1(ear[1][1])} L{f1(ear[2][0])} {f1(ear[2][1])} Z" fill="#3a2a22"/>')
        ex, ey = Tt(side * 2.6, -14)
        P.add(f'<circle cx="{f1(ex)}" cy="{f1(ey)}" r="{f1(1.1 * s)}" fill="#050302"/>')
    if blur: P.add("</g>")


def ba():
    P = Plate("ba", seed=40)
    P.sky([(0, "#141c3a"), (0.45, "#3a3a6a"), (0.75, "#a0607a"), (1, "#e89a6a")])
    r = random.Random(3)
    P.add("".join(f'<circle cx="{f1(r.uniform(0, 1200))}" cy="{f1(r.uniform(0, 220))}" r="{r.uniform(0.4, 1.3):.1f}" fill="#fff" opacity="{r.uniform(0.2, 0.7):.2f}"/>' for _ in range(90)))
    P.add(P.glow(820, 540, 520, "#ffb070", 0.55))
    P.ridge(520, 60, "#1a1a2a", seed=4, blur=1, top_jag=0.2)
    P.canopy(560, "#0e1018", n=50, rmin=30, rmax=100, seed=5, blur=1)
    P.add(f'<rect x="0" y="600" width="1200" height="160" fill="{P.lin([(0, "#e0906a"), (0.4, "#6a4a6a"), (1, "#1a1a2a")], 0, 0, 0, 1)}"/>')
    P.add(f'<ellipse cx="820" cy="640" rx="380" ry="20" fill="#ffd0a0" opacity="0.35" filter="{P.blur(8)}"/>')
    # sonar arcs from the hero bat toward a moth
    for k, rr in enumerate([40, 70, 100, 130, 160]):
        P.add(f'<path d="M{560 + rr * 0.9} {300 - rr * 0.55} A{rr} {rr} 0 0 1 {560 + rr * 0.95} {300 + rr * 0.45}" stroke="#d8e8ff" stroke-width="1.4" fill="none" opacity="{0.45 - k * 0.07:.2f}"/>')
    P.add(f'<ellipse cx="760" cy="300" rx="7" ry="4" fill="#e8d8b0"/><path d="M752 296 l-8 -6 M752 304 l-8 6 M768 296 l8 -6 M768 304 l8 6" stroke="#e8d8b0" stroke-width="2"/>')
    bat(P, 520, 300, 3.0, a=0.15, flap=0.5, seed=10)
    for k, (x, y, s, a, fl, bl) in enumerate([(220, 180, 1.2, -0.3, 0.9, 1.8), (960, 160, 1.0, 0.4, -0.2, 2.2), (1060, 420, 0.8, 0.2, 0.6, 2.8), (330, 470, 0.9, -0.2, 0.2, 2.4), (760, 460, 0.7, 0.5, 0.9, 3.2)]):
        bat(P, x, y, s, a=a, flap=fl, seed=20 + k, op=0.9, blur=bl)
    P.finish("Pipistrellus pipistrellus hunting moths at dusk", 40, grade=("#ff9a60", 0.10, "soft-light"), vignette=0.65)
    return P


# ---------------------------------------------------------------- FPA — pollinated meadow
def fpa():
    P = Plate("fpa", seed=41)
    P.sky([(0, "#bcd8ec"), (0.5, "#e4ecd0"), (1, "#8aa850")])
    P.add(P.glow(240, 90, 560, "#fffbe0", 0.8))
    P.bokeh(90, ["#f4d040", "#ffffff", "#e888b0", "#b890e8", "#a8d870"], 10, 40, (0, 120, 1200, 620), op=(0.12, 0.42), seed=3, blur=8)
    P.canopy(360, "#7a9a48", n=50, rmin=40, rmax=120, seed=4, blur=16, op=0.65)
    P.grass(480, 780, 420, ["#5a8a2a", "#7aa83a", "#4a7020", "#9ab850"], hmin=60, hmax=220, seed=5, blur=5, op=0.9)
    # field of flowers of several species at different depths (flower constancy)
    r = random.Random(6)
    specs = [("#f6c2de", "#e07aae", "#8a2a5a"), ("#fff4a0", "#f0c830", "#9a6a10"), ("#ffffff", "#e8ecf0", "#a0a8b0"), ("#c8a8f0", "#9a70d8", "#4a2a8a")]
    for k in range(16):
        x = r.uniform(40, 1160); y = r.uniform(380, 720); R = 10 + (y - 380) / 340 * 34
        sp = specs[k % 4]
        P.add(P.path(f"M{f1(x)} 790 Q{f1(x + r.uniform(-20, 20))} {f1((790 + y) / 2)} {f1(x)} {f1(y + R * 0.5)}", stroke="#4a7a2a", sw=3 + R * 0.12))
        if y < 520: P.add(f'<g filter="{P.blur(3)}">')
        flower_disc(P, x, y, R, 11 + k % 5, sp, centre=("#6a4a10", "#e0a020", "#3a2008"), tilt=0.5, seed=50 + k)
        if y < 520: P.add("</g>")
    # hero flower and a bumblebee carrying pollen between flowers; a dotted Lévy-like flight path
    P.add(P.path("M620 790 C 612 650 620 540 640 450", stroke="#3e6a20", sw=12))
    flower_disc(P, 640, 420, 64, 14, ("#fff4a0", "#f0c830", "#9a6a10"), centre=("#6a3a08", "#c8641a", "#2a0e02"), tilt=0.52, seed=7)
    path = [(980, 200), (860, 240), (900, 210), (700, 290), (720, 260), (660, 380)]
    P.add(P.path("M" + " L".join(f"{x} {y}" for x, y in path), stroke="#fff8e0", sw=1.6, op=0.6, extra='stroke-dasharray="3 6"'))
    bee(P, 652, 380, 3.4, a=-0.2, wing_phase=0.1, seed=11)
    P.add(f'<g filter="{P.blur(1.4)}">')
    bee(P, 990, 196, 1.8, a=0.4, wing_phase=0.7, seed=31, pollen=True)
    P.add("</g>")
    # pollen grains drifting
    P.add("".join(f'<circle cx="{f1(660 + r.gauss(0, 60))}" cy="{f1(360 + r.gauss(0, 40))}" r="{r.uniform(1, 2.2):.1f}" fill="#ffd040" opacity="0.8"/>' for _ in range(40)))
    P.finish("Bombus pollinating a summer meadow", 41, grade=("#fff0c0", 0.10, "soft-light"), vignette=0.42)
    return P


# ---------------------------------------------------------------- CSO — rooster, hens and chicks
def chicken(P, ox, oy, s, kind="hen", flip=False, seed=1, peck=0.0):
    X = lambda pts: T(pts, ox, oy, s, flip)
    out = []
    if kind == "rooster":
        cols = ("#b8441a", "#f08a3a", "#5a1a08"); tailc = ("#1a3a2a", "#0a1a12")
    elif kind == "hen":
        cols = ("#a8703a", "#e0b070", "#5a3818"); tailc = ("#6a4422", "#2a1a0a")
    else:
        cols = ("#f0d060", "#fff0a0", "#a08020"); tailc = None
    if kind == "chick":
        body = X([(-14, -24), (6, -30), (22, -18), (20, 0), (0, 6), (-18, -4)])
        g, _, bc = P.shaded(body, *cols, ldir=(-0.5, -0.86), rim="#fffbe0", rim_w=2)
        out.append(g)
        out.append(P.strokes(body, 120, lambda x, y: 1.2, length=(2, 5), width=(0.5, 1), colors=("#fff4b0", "#d0a830"), op=(0.3, 0.6), clip=bc, seed=seed))
        hc = X([(-16, -32 + peck)])[0]
        hp = ellipse_pts(hc[0], hc[1], 11 * s, 10 * s, 14)
        g, _, _ = P.shaded(hp, *cols, ldir=(-0.5, -0.86), rim="#fffbe0", rim_w=2)
        out.append(g)
        e = X([(-20, -34 + peck)])[0]
        out.append(f'<circle cx="{f1(e[0])}" cy="{f1(e[1])}" r="{f1(1.8 * s)}" fill="#0a0604"/>')
        bk = X([(-26, -33 + peck), (-33, -31 + peck), (-26, -29 + peck)])
        out.append(f'<path d="M{bk[0][0]:.1f} {bk[0][1]:.1f} L{bk[1][0]:.1f} {bk[1][1]:.1f} L{bk[2][0]:.1f} {bk[2][1]:.1f} Z" fill="#e0a030"/>')
        for dx in (-4, 6):
            p = X([(dx, 4), (dx, 14)])
            out.append(P.path(f"M{f1(p[0][0])} {f1(p[0][1])} L{f1(p[1][0])} {f1(p[1][1])}", stroke="#e0a030", sw=1.6 * s))
        return "".join(out)
    # tail (sickles for the rooster)
    tb = X([(40, -50)])[0]
    n = 9 if kind == "rooster" else 6
    for k in range(n):
        a0 = -1.3 + k * (0.22 if kind == "rooster" else 0.16)
        a = a0 if not flip else math.pi - a0
        L = (120 if kind == "rooster" else 60) * s * (1 - abs(k - n / 2) * 0.05)
        out.append(feather(P, tb, (tb[0] + math.cos(a) * L, tb[1] + math.sin(a) * L), (12 if kind == "rooster" else 10) * s, tailc[0], tailc[1], "#9ae0c0" if kind == "rooster" else "#ffffff", 0.35 if kind == "rooster" else 0.15, curve=0.2 if kind == "rooster" else 0.08))
    body = X([(-40, -60), (-10, -78), (34, -74), (58, -52), (56, -20), (30, 4), (-10, 6), (-40, -16)])
    g, _, bc = P.shaded(body, *cols, ldir=(-0.5 if not flip else 0.5, -0.86), rim="#fff2d8", rim_w=4 * s)
    out.append(g)
    out.append(P.strokes(body, int(420 * s), lambda x, y: 0.9, length=(4 * s, 10 * s), width=(0.5, 1.2), colors=(cols[1], cols[0], cols[2]), op=(0.25, 0.6), clip=bc, seed=seed + 1))
    if kind == "rooster":
        # golden hackles and dark breast
        hack = X([(-48, -70), (-30, -96), (-10, -80), (0, -50), (-30, -40)])
        out.append(f'<g clip-path="{bc}"><path d="{catmull(X([(-46, -30), (-20, -40), (10, -20), (0, 6), (-36, -8)]))}" fill="#1a2a1e" opacity="0.85"/></g>')
        g, _, hcl = P.shaded(hack, "#e0a030", "#ffd880", "#8a4a10", ldir=(-0.5, -0.86))
        out.append(g)
        out.append(P.strokes(hack, 220, lambda x, y: 1.6, length=(6, 14), width=(0.6, 1.2), colors=("#ffe0a0", "#c87a20"), op=(0.3, 0.7), clip=hcl, seed=seed + 4))
    wpts = X([(-12, -56), (24, -64), (54, -44), (50, -20), (10, -24)])
    g, _, wc = P.shaded(wpts, *(("#7a2a10", "#c86a30", "#3a1006") if kind == "rooster" else ("#8a5a2a", "#c08a50", "#4a2c10")), ldir=(-0.5, -0.86))
    out.append(g)
    out.append(P.strokes(wpts, 120, lambda x, y: 0.25, length=(6, 14), width=(0.6, 1.2), colors=("#3a1a08", "#d8a060"), op=(0.3, 0.6), clip=wc, seed=seed + 2))
    hc = X([(-44, -84 + peck)])[0]
    hp = ellipse_pts(hc[0], hc[1], 18 * s, 17 * s, 14)
    g, _, _ = P.shaded(hp, *cols, ldir=(-0.5, -0.86), rim="#fff2d8", rim_w=3)
    out.append(g)
    comb_h = 22 if kind == "rooster" else 9
    comb = X([(-56, -96 + peck), (-54, -96 - comb_h + peck), (-46, -100 + peck), (-42, -98 - comb_h + peck), (-36, -100 + peck), (-30, -96 - comb_h * 0.8 + peck), (-26, -92 + peck)])
    out.append(f'<path d="{catmull(comb)}" fill="#d81e1a"/>')
    wat = X([(-58, -76 + peck), (-62, -60 + peck), (-52, -64 + peck)])
    out.append(f'<path d="{catmull(wat)}" fill="#d81e1a"/>')
    e = X([(-50, -88 + peck)])[0]
    out.append(P.eye(e[0], e[1], 3.4 * s, iris="#e08a20", pupil="#000"))
    bk = X([(-60, -88 + peck), (-74, -82 + peck), (-60, -78 + peck)])
    out.append(f'<path d="M{bk[0][0]:.1f} {bk[0][1]:.1f} Q{(bk[0][0] + bk[1][0]) / 2:.1f} {bk[0][1] - 2 * s:.1f} {bk[1][0]:.1f} {bk[1][1]:.1f} L{bk[2][0]:.1f} {bk[2][1]:.1f} Z" fill="#e8b850"/>')
    for dx in (-6, 16):
        p = X([(dx, 4), (dx - 2, 40)])
        out.append(P.path(f"M{p[0][0]:.1f} {p[0][1]:.1f} L{p[1][0]:.1f} {p[1][1]:.1f}", stroke="#e0b040", sw=3.4 * s))
        f = X([(dx - 2, 40), (dx - 16, 44)])
        out.append(P.path(f"M{f[0][0]:.1f} {f[0][1]:.1f} L{f[1][0]:.1f} {f[1][1]:.1f}", stroke="#e0b040", sw=2.4 * s))
    return "".join(out)


def cso():
    P = Plate("cso", seed=42)
    P.sky([(0, "#c8dceb"), (0.5, "#ece4c8"), (1, "#b8a070")])
    P.add(P.glow(1000, 100, 560, "#fff8e0", 0.8))
    P.canopy(330, "#6a8a48", n=50, rmin=40, rmax=120, seed=3, blur=14, op=0.8)
    # barn and fence in the background
    P.add(f'<g filter="{P.blur(4)}"><path d="M60 420 L60 240 L170 170 L280 240 L280 420 Z" fill="#9a3a2a"/><path d="M60 240 L170 170 L280 240" stroke="#e8e0d0" stroke-width="8" fill="none"/><rect x="140" y="300" width="60" height="120" fill="#5a2018"/></g>')
    P.add(f'<g filter="{P.blur(3)}">' + "".join(f'<rect x="{x}" y="380" width="10" height="70" fill="#a08a6a"/>' for x in range(320, 1220, 70)) + '<rect x="300" y="395" width="920" height="8" fill="#a08a6a"/><rect x="300" y="420" width="920" height="8" fill="#a08a6a"/></g>')
    P.add(f'<rect x="0" y="440" width="1200" height="320" fill="{P.lin([(0, "#c8b080"), (1, "#8a6a40")], 0, 0, 0, 1)}" filter="{P.texture(1.0, 3, 0.4, seed=4)}"/>')
    P.grass(450, 760, 260, ["#8a9a40", "#a0a850", "#6a7a30"], hmin=10, hmax=50, seed=5)
    r = random.Random(6)
    P.add("".join(f'<ellipse cx="{f1(r.uniform(0, 1200))}" cy="{f1(r.uniform(470, 760))}" rx="{r.uniform(1.5, 3):.1f}" ry="{r.uniform(1, 2):.1f}" fill="#e8d080" opacity="0.8"/>' for _ in range(160)))   # scattered grain
    # the flock: one rooster leading, hens, chicks following a mother hen
    birds = [("rooster", 520, 520, 2.4, False, 0), ("hen", 300, 600, 1.9, False, 8), ("hen", 760, 590, 1.9, True, 14), ("hen", 960, 520, 1.5, True, 0)]
    for k, (kind, x, y, s, fl, pk) in enumerate(birds):
        P.add(P.shadow(x + 10 * s, y + 42 * s, 50 * s, 8 * s, op=0.35, sd=6))
        P.add(chicken(P, x, y, s, kind, flip=fl, seed=10 + k, peck=pk))
    for k, (x, y, s) in enumerate([(640, 690, 1.6), (700, 700, 1.4), (590, 708, 1.5), (870, 680, 1.3), (820, 712, 1.5)]):
        P.add(P.shadow(x, y + 14 * s, 14 * s, 3 * s, op=0.3, sd=3))
        P.add(chicken(P, x, y, s, "chick", flip=k % 2 == 1, seed=30 + k, peck=4 * (k % 2)))
    P.finish("Gallus gallus domesticus · rooster, hens and chicks", 42, grade=("#ffe0a0", 0.10, "soft-light"), vignette=0.45)
    return P


# ---------------------------------------------------------------- BSA — finch flock foraging with sentinels
def bsa():
    P = Plate("bsa", seed=43)
    P.sky([(0, "#c4d8e8"), (0.5, "#e6e6cc"), (1, "#a8a060")])
    P.add(P.glow(300, 90, 560, "#fff8e0", 0.8))
    P.canopy(330, "#6a8a48", n=50, rmin=40, rmax=120, seed=3, blur=14, op=0.7)
    P.add(f'<rect x="0" y="470" width="1200" height="290" fill="{P.lin([(0, "#c8b47a"), (1, "#8a7444")], 0, 0, 0, 1)}"/>')
    P.grass(470, 760, 300, ["#a0a050", "#c0b868", "#7a8a3a"], hmin=20, hmax=90, seed=4, blur=1)
    r = random.Random(5)
    P.add("".join(f'<circle cx="{f1(r.uniform(0, 1200))}" cy="{f1(r.uniform(520, 760))}" r="{r.uniform(1.2, 2.6):.1f}" fill="{r.choice(["#5a4a2a", "#e0d0a0", "#8a6a3a"])}" opacity="0.85"/>' for _ in range(260)))   # seeds
    GOLD = dict(body=("#a07a4a", "#d0aa78", "#5a4024"), belly=("#e8d4b0", "#fff4e0", "#b09a74"), wingc=("#2a2420", "#6a5a4a", "#0a0806"),
                head=("#c03020", "#f06a50", "#601008"), tail=("#2a2420", "#0a0806"), beak=("#e8d8c8", 18, 10), eye_iris="#2a1a10", wingbar="#f8d020")
    # foragers with heads down, vigilant birds with heads up
    flock = [(260, 600, 1.0, False, 14), (420, 640, 1.1, True, 16), (580, 600, 1.0, False, 14), (760, 650, 1.2, True, 16), (900, 590, 0.9, False, 14), (1040, 640, 1.0, True, 15),
             (340, 520, 0.8, True, -6), (700, 520, 0.85, False, -8)]
    for k, (x, y, s, fl, pose) in enumerate(flock):
        P.add(P.shadow(x, y + 26 * s, 40 * s, 6 * s, op=0.3, sd=4))
        P.add(songbird(P, x, y, s, tail_len=80, tail_angle=0.15 if pose > 0 else 0.35, flip=fl, seed=20 + k, pose=pose, legs="#c8a898", **GOLD))
    # birds arriving (flight to a new site)
    for k, (x, y, s) in enumerate([(880, 180, 0.6), (980, 230, 0.5), (1080, 160, 0.55), (800, 250, 0.45)]):
        P.add(f'<g filter="{P.blur(1.6)}">')
        for side in (-1, 1):
            P.add(P.path(f"M{x} {y} q{side * 30 * s} {-30 * s} {side * 70 * s} {-10 * s} q{-side * 30 * s} {10 * s} {-side * 70 * s} {10 * s}", fill="#3a2e24"))
        P.add(f'<ellipse cx="{x}" cy="{y + 4 * s}" rx="{20 * s}" ry="{9 * s}" fill="#a07a4a"/><circle cx="{x - 16 * s}" cy="{y}" r="{7 * s}" fill="#c03020"/></g>')
    P.finish("Carduelis carduelis · a foraging goldfinch flock", 43, grade=("#fff0c8", 0.10, "soft-light"), vignette=0.45)
    return P


# ---------------------------------------------------------------- BES — bald eagle swooping
def bes():
    P = Plate("bes", seed=44)
    P.sky([(0, "#8ab0d0"), (0.55, "#c8dcea"), (1, "#e8eef0")])
    P.add(P.glow(980, 120, 600, "#ffffff", 0.7))
    P.ridge(380, 80, "#4a6a7a", seed=3, blur=5)
    P.canopy(430, "#2a4a3a", n=60, rmin=20, rmax=60, seed=4, blur=2)
    # lake
    P.add(f'<rect x="0" y="450" width="1200" height="310" fill="{P.lin([(0, "#6a8aa0"), (0.5, "#3a5a70"), (1, "#1a3040")], 0, 0, 0, 1)}"/>')
    r = random.Random(5)
    P.add(f'<g filter="{P.blur(1)}">' + "".join(f'<ellipse cx="{f1(r.uniform(0, 1200))}" cy="{f1(r.uniform(460, 760))}" rx="{f1(r.uniform(30, 120))}" ry="{r.uniform(1, 2.4):.1f}" fill="#d8e8f0" opacity="{r.uniform(0.15, 0.4):.2f}"/>' for _ in range(110)) + "</g>")
    # swoop trajectory (hyperbolic) and a splash ring where the fish is
    P.add(P.path("M200 120 C 420 180 620 330 700 520", stroke="#ffffff", sw=2, op=0.4, extra='stroke-dasharray="6 8"'))
    for k, rr in enumerate([30, 52, 76]):
        P.add(f'<ellipse cx="720" cy="560" rx="{rr}" ry="{rr * 0.22}" fill="none" stroke="#e8f4ff" stroke-width="2" opacity="{0.6 - k * 0.15:.2f}"/>')
    # fish just below the surface
    P.add(f'<path d="{catmull([(690, 568), (720, 558), (750, 566), (720, 576)])}" fill="#8a9aa0" opacity="0.8"/>')
    # eagle: talons forward, wings raised in the final dive
    x, y, s = 640, 400, 2.2
    for side in (-1, 1):
        base = (x + side * 20 * s, y - 20 * s)
        prim = [(base[0] + side * (60 + k * 14) * s, base[1] - (90 - k * 18) * s) for k in range(7)]
        wing_pts = [base, (base[0] + side * 40 * s, base[1] - 70 * s), prim[0], prim[3], prim[6], (base[0] + side * 110 * s, base[1] + 10 * s), (base[0] + side * 30 * s, base[1] + 20 * s)]
        g, _, wc = P.shaded(wing_pts, "#3a2a1e", "#7a5a42", "#140c08", ldir=(-0.5, -0.86), rim="#f0e0c8", rim_w=3)
        P.add(g)
        P.add(fan(P, (base[0] + side * 70 * s, base[1] - 30 * s), (-2.2 if side < 0 else -0.9), (-2.9 if side < 0 else -0.2), 7, 70 * s, 60 * s, 10 * s, "#2a1e14", "#0a0604", "#c8a880", 0.2))
        P.add(P.strokes(wing_pts, 260, lambda X_, Y_: -1.2 * side, length=(8, 20), width=(0.6, 1.4), colors=("#1a120c", "#8a6a50", "#4a3424"), op=(0.3, 0.6), clip=wc, seed=6 + side))
    P.add(fan(P, (x, y + 56 * s), 1.35, 1.8, 7, 34 * s, 34 * s, 7 * s, "#f8f6f0", "#a8a49a", "#ffffff", 0.2))
    body = [(x - 26 * s, y - 30 * s), (x + 26 * s, y - 30 * s), (x + 30 * s, y + 30 * s), (x + 10 * s, y + 70 * s), (x - 10 * s, y + 70 * s), (x - 30 * s, y + 30 * s)]
    g, _, bc = P.shaded(body, "#3a2a1e", "#7a5a42", "#140c08", ldir=(-0.5, -0.86), rim="#f0e0c8", rim_w=3)
    P.add(g)
    for side in (-1, 1):
        lp = [(x + side * 14 * s, y + 36 * s), (x + side * 26 * s, y + 66 * s), (x + side * 40 * s, y + 84 * s)]
        P.add(P.path(f"M{f1(lp[0][0])} {f1(lp[0][1])} Q{f1(lp[1][0])} {f1(lp[1][1])} {f1(lp[2][0])} {f1(lp[2][1])}", stroke="#e8b820", sw=7 * s))
        for k in range(3):
            tx, ty = lp[2]
            P.add(P.path(f"M{f1(tx)} {f1(ty)} q{f1(side * (4 + 6 * k) * s)} {f1(10 * s)} {f1(side * (2 + 4 * k) * s)} {f1(16 * s)}", stroke="#1a1410", sw=2.6 * s, extra='stroke-linecap="round"'))
    hp = ellipse_pts(x, y - 46 * s, 20 * s, 22 * s, 16)
    g, _, hcl = P.shaded(hp, "#f4f2ec", "#ffffff", "#a8a49a", ldir=(-0.5, -0.86))
    P.add(g)
    P.add(P.strokes(hp, 160, lambda X_, Y_: 1.5, length=(3, 7), width=(0.5, 1), colors=("#ffffff", "#c8c4ba"), op=(0.3, 0.6), clip=hcl, seed=8))
    P.add(f'<path d="M{f1(x - 12 * s)} {f1(y - 40 * s)} Q{f1(x)} {f1(y - 20 * s)} {f1(x + 12 * s)} {f1(y - 40 * s)} L{f1(x)} {f1(y - 24 * s)} Z" fill="#e8b820"/>')
    P.add(P.path(f"M{f1(x)} {f1(y - 24 * s)} q{f1(-2 * s)} {f1(6 * s)} {f1(-6 * s)} {f1(4 * s)}", stroke="#2a1a08", sw=1.6 * s))
    for side in (-1, 1):
        P.add(P.eye(x + side * 9 * s, y - 52 * s, 3.2 * s, iris="#f0c020", pupil="#000"))
        P.add(P.path(f"M{f1(x + side * 4 * s)} {f1(y - 57 * s)} l{f1(side * 12 * s)} {f1(-2 * s)}", stroke="#8a8478", sw=2 * s))
    P.finish("Haliaeetus leucocephalus · the swoop", 44, grade=("#d8e8ff", 0.08, "soft-light"), vignette=0.45)
    return P


PLATES = {"cs": cs, "ba": ba, "fpa": fpa, "cso": cso, "bsa": bsa, "bes": bes}
