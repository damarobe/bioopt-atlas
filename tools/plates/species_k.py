"""Plates, batch 8 (MQL5 series): bacteria exchanging plasmids (BEA), chimpanzees in the canopy (ChOA), a coyote pack (COA),
coronavirus particles (CVO), beluga whales (BWO), objects in a fluid (AOA, physics) and an Andean condor (ACA)."""
import math
import random
from paint import Plate, catmull, ellipse_pts, f1
from species_c import limb, water_surface
from species_h import flyer, R


# ---------------------------------------------------------------- BEA: rod bacteria with pili and plasmids
def rod(P, x, y, L, w, a, seed=1, col=("#c8a040", "#f8e098", "#6a4a10"), plasmids=2):
    r = random.Random(seed)
    ca, sa = math.cos(a), math.sin(a)
    T = lambda u, v: (x + u * ca - v * sa, y + u * sa + v * ca)
    pts = []
    for k in range(10):
        t = math.pi / 2 + math.pi * k / 9
        pts.append(T(-L / 2 + w + w * math.cos(t), w * math.sin(t)))
    for k in range(10):
        t = -math.pi / 2 + math.pi * k / 9
        pts.append(T(L / 2 + w * math.cos(t) - w, w * math.sin(t)))
    out = []
    for _ in range(int(L / 9)):      # pili and flagella
        u = r.uniform(-L / 2, L / 2); side = r.choice((-1, 1)); ln = r.uniform(10, 26)
        p0 = T(u, side * w * 0.9); p1 = T(u + r.uniform(-10, 10), side * (w + ln))
        out.append(P.path(f"M{f1(p0[0])} {f1(p0[1])} L{f1(p1[0])} {f1(p1[1])}", stroke=col[2], sw=0.9, op=0.55))
    g, _, bc = P.shaded(pts, *col, ldir=(-0.5, -0.86), rim="#fff8e0", rim_w=2.2)
    out.append(g)
    inner = [T(u, v * 0.55) for u, v in [(-L / 2 + w, -w), (L / 2 - w, -w), (L / 2 - w, w), (-L / 2 + w, w)]]
    out.append(f'<g clip-path="{bc}" filter="{P.blur(3)}"><path d="{catmull(inner)}" fill="{col[2]}" opacity="0.25"/></g>')
    for k in range(plasmids):
        c = T(r.uniform(-L / 3, L / 3), r.uniform(-w / 3, w / 3)); rr = r.uniform(4, 7)
        out.append(f'<circle cx="{f1(c[0])}" cy="{f1(c[1])}" r="{f1(rr)}" fill="none" stroke="#7a2a6a" stroke-width="1.6" opacity="0.8"/>')
    return "".join(out)


def bea():
    P = Plate("bea", seed=57)
    P.rect_fill(P.rad([(0, "#f4ecd0"), (0.6, "#d8c89a"), (1, "#7a6a40")], cx=0.5, cy=0.45, r=0.75))
    r = random.Random(2)
    P.add(f'<g filter="{P.blur(6)}" opacity="0.5">' + "".join(f'<circle cx="{f1(r.uniform(0, 1200))}" cy="{f1(r.uniform(0, 760))}" r="{f1(r.uniform(20, 90))}" fill="#fff8e0"/>' for _ in range(30)) + "</g>")
    for k in range(40):      # out-of-focus cells in the background
        P.add(f'<g filter="{P.blur(3.5)}" opacity="0.45">' + rod(P, r.uniform(0, 1200), r.uniform(0, 760), r.uniform(60, 110), r.uniform(12, 18), r.uniform(0, math.pi), seed=100 + k, plasmids=0) + "</g>")
    # donor and recipient joined by a conjugation pilus, a plasmid in transit
    P.add(P.path("M540 380 C 600 360 640 410 700 400", stroke="#6a4a10", sw=4, op=0.85))
    P.add('<circle cx="620" cy="388" r="7" fill="none" stroke="#7a2a6a" stroke-width="2.4"/>')
    P.add(rod(P, 420, 390, 250, 40, -0.12, seed=3, plasmids=4))
    P.add(rod(P, 820, 410, 230, 38, 0.18, seed=4, col=("#a8b048", "#e0e898", "#4a5010"), plasmids=1))
    # a dividing cell (clone) below
    P.add(rod(P, 300, 600, 200, 34, 0.5, seed=5, plasmids=2))
    P.add(rod(P, 470, 690, 190, 33, 0.55, seed=6, plasmids=2))
    P.add(rod(P, 960, 170, 180, 32, -0.6, seed=7, col=("#c89040", "#f0d090", "#6a4010"), plasmids=3))
    P.finish("Escherichia coli · conjugation passes a plasmid", 57, grade=("#fff0c8", 0.10, "soft-light"), vignette=0.6)
    return P


# ---------------------------------------------------------------- ChOA: chimpanzees in the canopy
def chimp(P, x, y, s, flip=False, seed=1, reach=0.0, fur=None, face_col=None):
    F = -1 if flip else 1
    X = lambda u, v: (x + F * u * s, y + v * s)
    out = []
    fur = fur or ("#2a2018", "#5a4a3a", "#0a0806")
    # far arm reaching for a branch
    out.append(limb(P, [X(10, -60), X(40, -110 - 30 * reach), X(60, -170 - 40 * reach)], [16 * s, 12 * s, 9 * s], *fur, seed=seed)[0])
    out.append(limb(P, [X(-30, 10), X(-50, 50), X(-40, 90)], [18 * s, 14 * s, 10 * s], *fur, seed=seed + 1)[0])
    body = [X(-40, -60), X(10, -80), X(46, -50), X(40, 10), X(10, 40), X(-34, 30), X(-50, -10)]
    g, _, bc = P.shaded(body, *fur, ldir=(-0.5, -0.86), rim="#c8a880", rim_w=2.5 * s)
    out.append(g)
    out.append(P.strokes(body, int(420 * s), lambda a, b: 1.8 if not flip else 1.3, length=(4 * s, 10 * s), width=(0.5, 1.1),
                         colors=("#0a0806", "#4a3a2a", "#6a5a48"), op=(0.25, 0.6), clip=bc, seed=seed + 2))
    out.append(limb(P, [X(20, 10), X(40, 60), X(70, 90)], [18 * s, 14 * s, 10 * s], *fur, seed=seed + 3)[0])
    out.append(limb(P, [X(-20, -50), X(-60, -20), X(-90, 10)], [16 * s, 12 * s, 9 * s], *fur, seed=seed + 4)[0])
    hx, hy = X(-4, -96)
    head = ellipse_pts(hx, hy, 30 * s, 28 * s, 16)
    g, _, _ = P.shaded(head, *fur, ldir=(-0.5, -0.86), rim="#c8a880", rim_w=2 * s)
    out.append(g)
    face = [X(-22, -100), X(10, -108), X(22, -96), X(16, -74), X(-4, -66), X(-22, -78)]
    g, _, _ = P.shaded(face, *(face_col or ("#b08a70", "#e8c8a8", "#5a3a2a")), ldir=(-0.5, -0.86))
    out.append(g)
    for ex in (-12, 8):
        e = X(ex, -94)
        out.append(P.eye(e[0], e[1], 3.4 * s, iris="#3a2010", pupil="#000"))
    brow = [X(-24, -104), X(22, -104)]
    out.append(P.path(f"M{f1(brow[0][0])} {f1(brow[0][1])} Q{f1(hx)} {f1(hy - 20 * s)} {f1(brow[1][0])} {f1(brow[1][1])}", stroke="#3a2418", sw=4 * s, op=0.8))
    for side in (-1, 1):
        ex, ey = X(side * 32, -92)
        out.append(f'<ellipse cx="{f1(ex)}" cy="{f1(ey)}" rx="{f1(8 * s)}" ry="{f1(11 * s)}" fill="{(face_col or ("#8a6450",))[0]}"/>')
    m = X(0, -74)
    out.append(P.path(f"M{f1(m[0] - 10 * s)} {f1(m[1])} Q{f1(m[0])} {f1(m[1] + 5 * s)} {f1(m[0] + 10 * s)} {f1(m[1])}", stroke="#3a2016", sw=1.8 * s))
    return "".join(out)


def tree_branch(P, pts, w0, w1, seed=1):
    return limb(P, pts, [w0] + [w0 + (w1 - w0) * k / (len(pts) - 1) for k in range(1, len(pts))], "#4a3a26", "#8a7050", "#1a120a", fur=("#2a1e12", "#6a5438"), seed=seed)[0]


def choa():
    P = Plate("choa", seed=58)
    P.sky([(0, "#2a4a2a"), (0.5, "#4a6a3a"), (1, "#1a2a16")])
    P.light_rays(860, -40, 7, 0.9, 900, "#fff6c8", op=0.12, seed=3)
    P.canopy(120, "#1e3a1e", n=50, rmin=40, rmax=110, seed=4, blur=6, op=0.8)
    P.canopy(300, "#2a4a24", n=40, rmin=30, rmax=80, seed=5, blur=3, op=0.6)
    P.bokeh(40, ["#c8e8a0", "#fff8c8"], 6, 22, (0, 0, 1200, 500), seed=6)
    P.add(tree_branch(P, [(-40, 520), (300, 500), (700, 470), (1240, 430)], 34, 20, seed=7))
    P.add(tree_branch(P, [(760, -20), (800, 200), (780, 470)], 26, 30, seed=8))
    P.add(tree_branch(P, [(200, 240), (500, 260), (790, 230)], 14, 18, seed=9))
    P.add(chimp(P, 560, 450, 1.25, seed=11, reach=0.6))
    P.add(chimp(P, 980, 400, 0.95, flip=True, seed=21, reach=0.2))
    P.add(f'<g filter="{P.blur(2)}">' + chimp(P, 260, 470, 0.8, seed=31) + "</g>")
    P.add(f'<g filter="{P.blur(3)}">' + chimp(P, 420, 230, 0.6, flip=True, seed=41, reach=0.4) + "</g>")
    P.canopy(760, "#14240f", n=30, rmin=30, rmax=70, seed=12, blur=4)
    P.finish("Pan troglodytes · a hunting party in the canopy", 58, grade=("#e8ffd0", 0.08, "soft-light"), vignette=0.6)
    return P


# ---------------------------------------------------------------- COA: coyotes
def coyote(P, ox, oy, s, flip=False, seed=1, head_up=0.0, gait=0.0, pal=None):
    pal = pal or {}
    X = lambda pts: [(ox + (-x if flip else x) * s, oy + y * s) for x, y in pts]
    out = []
    for lx, ph in ((-50, 0.6), (56, -0.4)):
        sw = 12 * math.sin(gait + ph); p = X([(lx, -36), (lx + sw * 0.5, 12), (lx + sw, 54)])
        out.append(P.path(f"M{f1(p[0][0])} {f1(p[0][1])} Q{f1(p[1][0])} {f1(p[1][1])} {f1(p[2][0])} {f1(p[2][1])}", stroke=pal.get("farleg", "#5a4630"), sw=8 * s, extra='stroke-linecap="round"'))
    t = X([(84, -48), (130, -26), (146, 8), (138, 22)])
    out.append(P.path(f"M{f1(t[0][0])} {f1(t[0][1])} C{f1(t[1][0])} {f1(t[1][1])} {f1(t[2][0])} {f1(t[2][1])} {f1(t[3][0])} {f1(t[3][1])}", stroke=pal.get("tail", "#8a7458"), sw=16 * s, extra='stroke-linecap="round"'))
    tt = X([(142, 12), (138, 24)])
    out.append(P.path(f"M{f1(tt[0][0])} {f1(tt[0][1])} L{f1(tt[1][0])} {f1(tt[1][1])}", stroke="#1a140c", sw=13 * s, extra='stroke-linecap="round"'))
    body = X([(-80, -52), (-40, -68), (30, -64), (80, -58), (92, -36), (76, -14), (20, -18), (-40, -14), (-84, -24)])
    g, _, bc = P.shaded(body, *pal.get("body", ("#9a8466", "#d8c4a0", "#3a2e20")), ldir=(-0.5, -0.86), rim="#fff0d0", rim_w=3 * s)
    out.append(g)
    saddle = X([(-60, -60), (0, -70), (70, -60), (40, -48), (-30, -50)])
    out.append(f'<g clip-path="{bc}" filter="{P.blur(3)}"><path d="{catmull(saddle)}" fill="{pal.get("saddle", "#4a4036")}" opacity="0.7"/>'
               f'<path d="{catmull(X([(-80, -30), (0, -20), (70, -24), (60, -14), (-40, -12)]))}" fill="#f0e6d0" opacity="0.7"/></g>')
    out.append(P.strokes(body, int(560 * s), lambda a, b: 0.2 if not flip else 2.9, length=(3 * s, 8 * s), width=(0.4, 0.9),
                         colors=("#2a2218", "#c8b490", "#f8f0dc", "#6a5a48"), op=(0.2, 0.5), clip=bc, seed=seed + 3))
    for lx, ph in ((-68, 0.0), (66, 1.2)):
        sw = 12 * math.sin(gait + ph); p = X([(lx, -28), (lx + sw * 0.5, 12), (lx + sw, 54)])
        out.append(P.path(f"M{f1(p[0][0])} {f1(p[0][1])} Q{f1(p[1][0])} {f1(p[1][1])} {f1(p[2][0])} {f1(p[2][1])}", stroke=pal.get("leg", "#b8a07a"), sw=9 * s, extra='stroke-linecap="round"'))
    hy = -66 - 14 * head_up
    neck = X([(-60, -62), (-84, hy - 8), (-96, hy + 14), (-70, -20)])
    g, _, _ = P.shaded(neck, *pal.get("head", ("#a88e6a", "#e0caa4", "#3a2e20")), ldir=(-0.5, -0.86))
    out.append(g)
    head = X([(-76, hy - 10), (-100, hy - 20), (-124, hy - 10), (-150, hy + 6), (-150, hy + 14), (-120, hy + 20), (-90, hy + 18), (-72, hy + 8)])
    g, _, _ = P.shaded(head, *pal.get("head", ("#a88e6a", "#e0caa4", "#3a2e20")), ldir=(-0.5, -0.86))
    out.append(g)
    nose = X([(-150, hy + 6)])[0]
    out.append(f'<circle cx="{f1(nose[0])}" cy="{f1(nose[1])}" r="{f1(4 * s)}" fill="#0e0a06"/>')
    for ex in (-96, -82):
        e = X([(ex, hy - 16)])[0]
        tip = X([(ex - 4, hy - 46)])[0]; b2 = X([(ex + 10, hy - 14)])[0]
        out.append(f'<path d="M{f1(e[0])} {f1(e[1])} L{f1(tip[0])} {f1(tip[1])} L{f1(b2[0])} {f1(b2[1])} Z" fill="{P.lin([(0, "#3a2e20"), (1, "#b89a70")])}"/>')
    ey = X([(-114, hy - 6)])[0]
    out.append(P.eye(ey[0], ey[1], 3.0 * s, iris="#c89a40", pupil="#000"))
    return "".join(out)


def coyote_plate():
    P = Plate("coyote", seed=59)
    P.sky([(0, "#2a3a6a"), (0.4, "#c87a5a"), (0.62, "#f0b070"), (1, "#5a4030")])
    P.add(P.glow(900, 420, 380, "#ffd090", 0.6))
    P.ridge(420, 60, "#6a4a4a", seed=3, blur=3, op=0.8)
    P.ridge(470, 40, "#5a3e30", seed=4, blur=1.5)
    P.grass(470, 760, 700, ["#a08050", "#c8a870", "#6a5230", "#d8c090"], 14, 50, seed=5, blur=0.8)
    r = random.Random(6)
    for k in range(9):    # sagebrush
        x, y = r.uniform(0, 1200), r.uniform(500, 720)
        P.add(f'<g filter="{P.blur(1.2)}">' + "".join(f'<circle cx="{f1(x + r.uniform(-30, 30))}" cy="{f1(y + r.uniform(-16, 6))}" r="{f1(r.uniform(8, 18))}" fill="{r.choice(["#7a8a6a", "#9aa88a", "#5a6a4a"])}" opacity="0.85"/>' for _ in range(12)) + "</g>")
    pack = [(600, 560, 1.6, False, 0.9, 0.3), (330, 600, 1.3, False, 0.1, 1.2), (900, 600, 1.35, True, 0.2, 2.0), (180, 520, 0.8, False, 0.6, 0.7), (1060, 530, 0.8, True, 0.0, 2.4)]
    for k, (x, y, s, fl, hu, gt) in enumerate(sorted(pack, key=lambda p: p[1])):
        P.add(P.shadow(x, y + 56 * s, 100 * s, 9 * s, op=0.35, sd=6))
        bl = 0 if s > 1.2 else 1.4
        svg = coyote(P, x, y, s, flip=fl, seed=10 + k, head_up=hu, gait=gt)
        P.add((f'<g filter="{P.blur(bl)}">' if bl else "<g>") + svg + "</g>")
    P.grass(700, 770, 240, ["#b89a60", "#d8c088", "#806838"], 24, 70, seed=8, blur=2.2)
    P.finish("Canis latrans · the alpha calls the pack at dusk", 59, grade=("#ffd8b0", 0.10, "soft-light"), vignette=0.5)
    return P


# ---------------------------------------------------------------- CVO: coronavirus particles
def virion(P, x, y, R0, seed=1, blur=0, op=1.0):
    r = random.Random(seed)
    out = []
    n = int(28 + R0 / 3)
    for k in range(n):        # spike proteins
        a = 2 * math.pi * k / n + r.uniform(-0.05, 0.05)
        L = R0 * r.uniform(0.28, 0.36)
        p0 = (x + R0 * math.cos(a), y + R0 * math.sin(a)); p1 = (x + (R0 + L) * math.cos(a), y + (R0 + L) * math.sin(a))
        out.append(P.path(f"M{f1(p0[0])} {f1(p0[1])} L{f1(p1[0])} {f1(p1[1])}", stroke="#a83a2a", sw=max(1.0, R0 * 0.05)))
        out.append(f'<circle cx="{f1(p1[0])}" cy="{f1(p1[1])}" r="{f1(R0 * 0.09)}" fill="{P.rad([(0, "#ff8a6a"), (1, "#8a1a10")], fx=0.3, fy=0.3)}"/>')
    pts = ellipse_pts(x, y, R0, R0, 28, jitter=0.02, seed=seed)
    g, _, bc = P.shaded(pts, "#b8b0a8", "#f4f0ec", "#5a5048", ldir=(-0.5, -0.86), rim="#ffffff", rim_w=max(1.5, R0 * 0.04))
    out.append(g)
    dots = "".join(f'<circle cx="{f1(x + r.uniform(-R0, R0))}" cy="{f1(y + r.uniform(-R0, R0))}" r="{f1(R0 * r.uniform(0.05, 0.12))}" fill="{r.choice(["#e8b030", "#c87a20", "#7a8a9a"])}" opacity="0.8"/>' for _ in range(int(R0 / 2.5)))
    out.append(f'<g clip-path="{bc}" filter="{P.blur(R0 * 0.03)}">{dots}</g>')
    svg = "".join(out)
    return (f'<g filter="{P.blur(blur)}" opacity="{op}">' if blur else f'<g opacity="{op}">') + svg + "</g>"


def cvo():
    P = Plate("cvo", seed=60)
    P.rect_fill(P.rad([(0, "#2a4a6a"), (0.6, "#10243a"), (1, "#04080e")], cx=0.45, cy=0.45, r=0.8))
    P.bokeh(60, ["#7ab8e8", "#c8e8ff", "#e88a6a"], 4, 30, (0, 0, 1200, 760), seed=3, blur=4)
    r = random.Random(4)
    for k in range(14):
        P.add(virion(P, r.uniform(0, 1200), r.uniform(0, 760), r.uniform(18, 40), seed=50 + k, blur=r.uniform(3, 6), op=0.55))
    # a cell membrane at the bottom with receptors
    mem = [(-20, 760), (-20, 640)] + [(x, 640 + 24 * math.sin(x / 90)) for x in range(0, 1260, 60)] + [(1240, 760)]
    g, _, mc = P.shaded(mem, "#6a8a6a", "#a8c8a0", "#2a3a2a", ldir=(-0.3, -0.95), rim="#d8f0c8", rim_w=3)
    P.add(g)
    P.add(P.strokes(mem, 500, lambda a, b: 1.57, length=(4, 10), width=(0.6, 1.2), colors=("#2a3a2a", "#c8e0c0"), op=(0.2, 0.5), clip=mc, seed=5))
    for x in range(40, 1200, 80):
        y = 640 + 24 * math.sin(x / 90)
        P.add(P.path(f"M{x} {y:.0f} l0 -14 m-5 0 l10 0", stroke="#d8c860", sw=2.4, op=0.9))
    P.add(virion(P, 600, 360, 120, seed=7))
    P.add(virion(P, 300, 480, 62, seed=8))
    P.add(virion(P, 930, 250, 70, seed=9, blur=0.8))
    P.add(virion(P, 860, 560, 46, seed=10, blur=1.2))
    P.finish("Coronaviridae · virions spreading to new hosts", 60, grade=("#d8ecff", 0.08, "soft-light"), vignette=0.6)
    return P


# ---------------------------------------------------------------- BWO: beluga whales
def beluga_body(P, x, y, s, a=0.0, seed=1, blur=0):
    X = lambda pts: [R(u, v, x, y, s, a) for u, v in pts]
    out = []
    for side in (1, -1):   # flukes
        p = X([(150, 0), (196, side * 34), (206, side * 30), (180, 0)])
        out.append(f'<path d="{catmull(p)}" fill="#c8d4d8"/>')
    body = X([(-130, -4), (-120, -40), (-80, -54), (-20, -50), (60, -34), (140, -10), (170, 0), (140, 10), (60, 30), (-20, 44), (-90, 44), (-126, 24)])
    g, _, bc = P.shaded(body, "#d8e4e8", "#ffffff", "#7a8e96", ldir=(-0.3, -0.95), rim="#ffffff", rim_w=3 * s)
    out.append(g)
    melon = X([(-130, -4), (-128, -36), (-100, -54), (-80, -40), (-100, -6)])
    out.append(f'<g clip-path="{bc}" filter="{P.blur(4 * s)}"><path d="{catmull(melon)}" fill="#ffffff" opacity="0.8"/>'
               f'<path d="{catmull(X([(-80, 30), (0, 40), (100, 20), (0, 20)]))}" fill="#5a7480" opacity="0.4"/></g>')
    fl = X([(-50, 24), (-30, 64), (-14, 60), (-24, 26)])
    out.append(f'<path d="{catmull(fl)}" fill="#b8c8d0"/>')
    e = X([(-96, -12)])[0]
    out.append(P.eye(e[0], e[1], 3.2 * s, iris="#1a2228", pupil="#000"))
    m = X([(-128, 8), (-108, 12)])
    out.append(P.path(f"M{f1(m[0][0])} {f1(m[0][1])} Q{f1((m[0][0] + m[1][0]) / 2)} {f1(m[0][1] + 6 * s)} {f1(m[1][0])} {f1(m[1][1])}", stroke="#5a6a72", sw=1.6 * s))
    svg = "".join(out)
    return (f'<g filter="{P.blur(blur)}">' if blur else "<g>") + svg + "</g>"


def beluga():
    P = Plate("beluga", seed=61)
    P.sky([(0, "#4a90b0"), (0.3, "#1e5a7a"), (0.7, "#0a2a40"), (1, "#041420")])
    P.light_rays(600, -60, 9, 1.0, 900, "#d8f4ff", op=0.15, seed=3)
    # ice floe ceiling
    r = random.Random(4)
    ice = [(-20, 0), (1220, 0), (1220, 70)] + [(x, 60 + r.uniform(-20, 30)) for x in range(1200, -40, -80)]
    g, _, ic = P.shaded(ice, "#a8d0e0", "#f4fcff", "#4a7a8e", ldir=(0.2, 0.98))
    P.add(g)
    P.bokeh(70, ["#d8f4ff", "#ffffff"], 2, 8, (0, 80, 1200, 700), op=(0.1, 0.5), seed=5, blur=1)
    P.add(beluga_body(P, 900, 300, 0.7, a=0.12, seed=11, blur=2.5))
    P.add(beluga_body(P, 420, 380, 1.55, a=-0.06, seed=12))
    P.add(beluga_body(P, 640, 520, 1.2, a=-0.02, seed=13, blur=0.6))
    # a whale fall on the dark seabed
    P.rect_fill(P.lin([(0, "#0a2030", 0), (1, "#06121a", 1)]), y=620, h=140)
    bones = "".join(f'<path d="M{980 + 18 * k} 700 q6 -24 0 -40" stroke="#c8c0a8" stroke-width="4" fill="none" opacity="0.6"/>' for k in range(9))
    P.add(f'<g filter="{P.blur(2)}">{bones}<path d="M960 700 L1150 690" stroke="#c8c0a8" stroke-width="6" opacity="0.55"/></g>')
    P.finish("Delphinapterus leucas · a pod under the ice", 61, grade=("#d8f4ff", 0.08, "soft-light"), vignette=0.55)
    return P


# ---------------------------------------------------------------- AOA: objects in a fluid (physics, reference)
def aoa_arch():
    P = Plate("aoa_arch", seed=62)
    P.rect_fill(P.lin([(0, "#e8e0d0"), (1, "#a89a80")]))
    P.rect_fill(P.lin([(0, "#6a5030"), (1, "#3a2a18")]), y=640, h=120)
    P.add(P.shadow(600, 650, 330, 26, op=0.5, sd=12))
    # glass tank
    x0, x1, y0, y1, wl = 300, 900, 160, 640, 250
    P.add(f'<rect x="{x0}" y="{wl}" width="{x1 - x0}" height="{y1 - wl}" fill="{P.lin([(0, "#7ab8c8", 0.55), (1, "#1e5a70", 0.85)])}"/>')
    P.light_rays(520, wl, 6, 0.4, 400, "#ffffff", op=0.12, seed=3, blur=8)
    P.add(f'<path d="M{x0} {wl} Q{(x0 + x1) / 2} {wl - 8} {x1} {wl}" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.7"/>')
    r = random.Random(4)
    objs = [(420, 262, 46, "#c8a060", "cork"), (560, 330, 38, "#7a8a9a", "ice"), (700, 470, 34, "#5a7a4a", "egg"), (780, 600, 30, "#5a5a62", "steel"),
            (480, 520, 28, "#a83a2a", "glass"), (640, 270, 26, "#e8d8b0", "wood")]
    for x, y, rad, col, kind in objs:
        pts = ellipse_pts(x, y, rad, rad * (0.8 if kind in ("cork", "wood") else 1.0), 18)
        g, _, _ = P.shaded(pts, col, "#ffffff", "#141414", ldir=(-0.5, -0.86), rim="#ffffff", rim_w=2)
        P.add(g)
        P.add(P.path(f"M{x} {y - rad - 10} l0 -26 m-7 9 l7 -9 l7 9", stroke="#fff8d8", sw=2.2, op=0.8) if y > wl + 60 else "")
        P.add(P.path(f"M{x + rad + 8} {y} l0 26 m-7 -9 l7 9 l7 -9", stroke="#2a1a10", sw=2, op=0.55) if kind in ("steel", "glass", "egg") else "")
    for _ in range(40):
        bx, by = r.uniform(x0 + 20, x1 - 20), r.uniform(wl + 20, y1 - 10)
        P.add(f'<circle cx="{f1(bx)}" cy="{f1(by)}" r="{f1(r.uniform(1.5, 4))}" fill="none" stroke="#e8f8ff" stroke-width="1" opacity="0.6"/>')
    P.add(f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" fill="none" stroke="#e8f4f8" stroke-width="6" opacity="0.6"/>')
    P.add(f'<rect x="{x0 + 14}" y="{y0 + 10}" width="18" height="{y1 - y0 - 20}" fill="#ffffff" opacity="0.25"/>')
    P.finish("Archimedes' principle · objects settling in a fluid (physics)", 62, grade=("#fff4e0", 0.08, "soft-light"), vignette=0.5)
    return P


# ---------------------------------------------------------------- ACA: Andean condor over the Andes
def aca():
    P = Plate("aca", seed=63)
    P.sky([(0, "#2a5a9a"), (0.45, "#7aa8d8"), (0.7, "#d8e4ec"), (1, "#8a8070")])
    P.add(P.glow(260, 160, 400, "#fffbe8", 0.6))
    r = random.Random(3)
    P.add(f'<g filter="{P.blur(10)}" opacity="0.6">' + "".join(f'<ellipse cx="{f1(r.uniform(0, 1200))}" cy="{f1(r.uniform(80, 320))}" rx="{f1(r.uniform(80, 200))}" ry="{f1(r.uniform(10, 26))}" fill="#ffffff"/>' for _ in range(10)) + "</g>")
    P.ridge(430, 110, "#b8c4d2", seed=4, blur=3, op=0.9, octaves=3, top_jag=0.12)
    P.ridge(510, 90, "#7a7064", seed=5, blur=1.5, octaves=3, top_jag=0.1)
    P.ridge(620, 60, "#4a4236", seed=6, octaves=3, top_jag=0.08)
    P.haze(420, 560, "#c8d4e0", 0.35)
    condor = dict(body=("#141416", "#3a3a40", "#030304"), under="#e8e8e4", tail="wedge", bill=("#c8b090", 0.55), head_white=False)
    P.add(f'<g filter="{P.blur(2)}">' + flyer(P, 1000, 210, 0.5, a=-0.1, span=1.2, crook=0.15, seed=21, **condor) + "</g>")
    P.add(flyer(P, 560, 300, 1.6, a=0.06, span=1.25, crook=0.12, seed=11, **condor))
    # white neck ruff and bare dark-red head of an adult
    P.add(f'<ellipse cx="{560 - 42 * 1.6:.0f}" cy="{300 - 1:.0f}" rx="{9 * 1.6:.0f}" ry="{12 * 1.6:.0f}" fill="#f4f4f0" opacity="0.95"/>')
    P.add(f'<circle cx="{560 - 52 * 1.6:.0f}" cy="{300 - 3:.0f}" r="{9 * 1.6:.0f}" fill="#6a3a32"/>')
    P.add(f'<circle cx="{560 - 55 * 1.6:.0f}" cy="{300 - 7:.0f}" r="3" fill="#000"/>')
    P.add(f'<g filter="{P.blur(1)}">' + flyer(P, 300, 470, 0.8, a=-0.2, span=1.2, crook=0.2, seed=31, **condor) + "</g>")
    P.finish("Vultur gryphus · soaring over the high Andes", 63, grade=("#fff4e0", 0.08, "soft-light"), vignette=0.45)
    return P


PLATES = {"bea": bea, "choa": choa, "coyote": coyote_plate, "cvo": cvo, "beluga": beluga, "aoa_arch": aoa_arch, "aca": aca}
