"""Plates, batch 5 (open-access 2024–2026 list): frigatebird (MFBO), moss (MGO), sharpbelly shoal (SBFO),
grizzly bear fishing (GBFIO), sooty shearwaters (SSMO)."""
import math
import random
from paint import Plate, catmull, ellipse_pts, f1
from species_b import fan
from species_c import water_surface


def R(x, y, ox, oy, s, a):
    c, si = math.cos(a), math.sin(a)
    return (ox + (x * c - y * si) * s, oy + (x * si + y * c) * s)


# ---------------------------------------------------------------- seabird in flight (side/three-quarter view)
def flyer(P, ox, oy, s, a=0.0, span=1.0, crook=0.35, body=("#1e1e22", "#4a4a52", "#050506"), under=None, tail="fork",
          pouch=None, head_white=False, bill=("#9aa0a8", 1.0), seed=1, wing_up=0.0):
    out = []
    X = lambda pts: [R(x, y, ox, oy, s, a) for x, y in pts]
    for side, far in ((1, True), (-1, False)):
        lift = (-30 if far else 0) - 40 * wing_up
        sh = (0, -6)
        wrist = (-10 + 10 * crook, -10 + side * 70 * span + lift * 0.5)
        tip = (40, side * 170 * span + lift)
        pts = X([sh, (-18, side * 20), wrist, (-6 + 30 * crook, side * 120 * span + lift * 0.8), tip,
                 (30, side * 150 * span + lift * 0.9), (14, side * 90 * span + lift * 0.6), (16, side * 30), (10, 0)])
        col = tuple(c for c in body) if not far else ("#141418", "#2e2e34", "#030304")
        g, _, wc = P.shaded(pts, *col, ldir=(-0.5, -0.86), rim="#c8d4e0" if not far else None, rim_w=2.5)
        out.append(g)
        out.append(P.strokes(pts, 160, lambda x_, y_: a + math.pi / 2 * side * 0.9, length=(6 * s, 16 * s), width=(0.5, 1.1),
                             colors=(col[1], col[2]), op=(0.2, 0.5), clip=wc, seed=seed + (3 if far else 5)))
        if under and not far:
            out.append(f'<g clip-path="{wc}"><path d="{catmull(X([(-14, side * 14), (2, side * 80 * span + lift * 0.6), (8, side * 70 * span), (10, side * 10)]))}" fill="{under}" opacity="0.7"/></g>')
    tb = X([(44, 0)])[0]
    if tail == "fork":
        for side in (1, -1):
            p = X([(40, side * 4), (120, side * 26), (128, side * 30), (60, side * 2)])
            out.append(f'<path d="{catmull(p)}" fill="{body[2]}"/>')
    else:
        p = X([(40, -8), (74, -10), (80, 0), (74, 10), (40, 8)])
        out.append(f'<path d="{catmull(p)}" fill="{body[0]}"/>')
    bp = X([(-46, 0), (-30, -12), (10, -12), (46, -6), (50, 4), (10, 12), (-30, 12)])
    g, _, bc = P.shaded(bp, *body, ldir=(-0.5, -0.86), rim="#c8d4e0", rim_w=2)
    out.append(g)
    if pouch:
        pp = X([(-34, 6), (-20, 24), (-4, 26), (4, 10), (-16, 6)])
        out.append(f'<path d="{catmull(pp)}" fill="{P.rad([(0, "#ff6a5a"), (0.6, pouch), (1, "#7a0a08")], fx=0.35, fy=0.35)}"/>')
    hc = X([(-52, -2)])[0]
    hp = ellipse_pts(hc[0], hc[1], 11 * s, 10 * s, 14)
    g, _, _ = P.shaded(hp, *(("#e8e8ea", "#ffffff", "#9a9aa0") if head_white else body), ldir=(-0.5, -0.86))
    out.append(g)
    bk = X([(-60, -3), (-60 - 34 * bill[1], 1), (-60 - 36 * bill[1], 4), (-60, 3)])
    out.append(f'<path d="M{bk[0][0]:.1f} {bk[0][1]:.1f} L{bk[1][0]:.1f} {bk[1][1]:.1f} Q{bk[2][0]:.1f} {bk[2][1] + 3 * s:.1f} {bk[2][0] + 2 * s:.1f} {bk[2][1]:.1f} L{bk[3][0]:.1f} {bk[3][1]:.1f} Z" fill="{bill[0]}"/>')
    e = X([(-55, -4)])[0]
    out.append(f'<circle cx="{f1(e[0])}" cy="{f1(e[1])}" r="{f1(2.2 * s)}" fill="#050505"/><circle cx="{f1(e[0] - 0.6 * s)}" cy="{f1(e[1] - 0.8 * s)}" r="{f1(0.7 * s)}" fill="#fff" opacity="0.8"/>')
    return "".join(out)


def mfbo():
    P = Plate("mfbo", seed=45)
    P.sky([(0, "#4a86b8"), (0.5, "#9cc4dc"), (0.72, "#e4ecdc"), (1, "#3a7a8a")])
    P.add(P.glow(980, 140, 520, "#fffbe8", 0.7))
    r = random.Random(3)
    P.add(f'<g filter="{P.blur(10)}" opacity="0.7">' + "".join(f'<ellipse cx="{f1(r.uniform(0, 1200))}" cy="{f1(r.uniform(60, 360))}" rx="{f1(r.uniform(80, 220))}" ry="{f1(r.uniform(14, 30))}" fill="#ffffff"/>' for _ in range(14)) + "</g>")
    water_surface(P, 560, "#4a9aaa", "#0e3a4a", seed=4, sun_x=980, ripples=320)
    P.add(f'<path d="M820 560 q40 -18 70 -6 q20 -14 40 -2 L960 560 Z" fill="#2e5a3a" filter="{P.blur(2)}"/>')
    # a brown booby fleeing with a fish, chased by a female (white breast) and a male (red pouch)
    P.add(flyer(P, 820, 330, 0.9, a=0.25, span=0.85, crook=0.2, body=("#7a5a40", "#b08a66", "#3a2818"), under="#f4efe4", tail="wedge", bill=("#e8d070", 0.8), seed=11, wing_up=0.5))
    P.add(f'<path d="{catmull([(762, 334), (744, 340), (730, 336), (744, 330)])}" fill="#c8d0d8"/>')
    P.add(f'<g filter="{P.blur(1.2)}">' + flyer(P, 1010, 210, 0.7, a=0.15, span=1.0, crook=0.45, under="#f4f4f4", seed=21) + "</g>")
    P.add(flyer(P, 430, 300, 1.7, a=0.12, span=1.0, crook=0.5, pouch="#d8201a", bill=("#8a9098", 1.1), seed=31))
    P.finish("Fregata magnificens · kleptoparasitic chase", 45, grade=("#e8f4ff", 0.08, "soft-light"), vignette=0.45)
    return P


# ---------------------------------------------------------------- MGO — moss carpet with sporophytes
def mgo(name="mgo", no=46, cap="Bryophyta · a moss cushion releasing spores", sd=0, warm=False):
    P = Plate(name, seed=46 + sd)
    P.sky([(0, "#203a2a"), (0.5, "#3e5a3a"), (1, "#1a2a1a")])
    P.add(P.glow(900, 120, 520, "#e8f4c8", 0.45))
    P.bokeh(70, ["#c8e8a0", "#f8ffe0", "#8ab870"], 12, 46, (0, 0, 1200, 420), op=(0.08, 0.3), seed=3, blur=10)
    P.canopy(300, "#1e3020", n=40, rmin=40, rmax=120, seed=4, blur=18, op=0.8)
    # mossy boulder
    rock = [(-40, 760), (-20, 520), (160, 430), (420, 390), (700, 400), (960, 440), (1180, 520), (1240, 760)]
    g, _, rc = P.shaded(rock, "#5a5e52", "#8a8e80", "#22241e", ldir=(-0.4, -0.9))
    P.add(g)
    # moss cushions: dense green strokes in clumps on top of the boulder
    r = random.Random(5 + sd)
    if warm: P.add(P.glow(300, 300, 500, "#ffd890", 0.35))
    for k in range(46):
        x = r.uniform(-20, 1220); y = 400 + abs(x - 600) * 0.18 + r.uniform(-10, 60)
        R_ = r.uniform(40, 110)
        clump = ellipse_pts(x, y, R_, R_ * 0.42, 18)
        base = r.choice([("#4a7a20", "#8ac040", "#1e3a0a"), ("#5a8a28", "#a0d050", "#24400c"), ("#3e6a1a", "#7ab038", "#18300a")])
        g, _, cc = P.shaded(clump, *base, ldir=(-0.4, -0.9))
        P.add(f'<g clip-path="{rc}">{g}</g>')
        P.add(P.strokes(clump, int(R_ * 3), lambda X_, Y_: -1.57 + r.uniform(-0.6, 0.6), length=(4, 12), width=(0.5, 1.2),
                        colors=(base[1], base[0], "#c8e880", base[2]), op=(0.35, 0.85), clip=cc, seed=10 + k))
    # sporophytes: thin setae with capsules, leaning with the wind (to the right)
    for k in range(70):
        x = r.uniform(80, 1140); y = 420 + abs(x - 600) * 0.18 + r.uniform(-4, 40)
        h = r.uniform(70, 170) * (0.8 + (y - 400) / 400); lean = r.uniform(10, 40)
        tx, ty = x + lean, y - h
        blur = 0 if 470 < y < 560 else 1.5
        P.add((f'<g filter="{P.blur(blur)}">' if blur else "<g>") +
              P.path(f"M{f1(x)} {f1(y)} Q{f1(x + lean * 0.2)} {f1(y - h * 0.6)} {f1(tx)} {f1(ty)}", stroke=r.choice(["#a05a20", "#c87a30", "#8a4a18"]), sw=1.6) +
              f'<ellipse cx="{f1(tx + 3)}" cy="{f1(ty + 2)}" rx="4.5" ry="9" fill="{P.rad([(0, "#f0c070"), (0.6, "#b0702a"), (1, "#4a2a0a")], fx=0.35, fy=0.3)}" transform="rotate({20 + lean * 0.8:.0f} {f1(tx)} {f1(ty)})"/></g>')
    # spores drifting downwind and dew drops
    P.add("".join(f'<circle cx="{f1(r.uniform(500, 1200))}" cy="{f1(r.uniform(80, 400))}" r="{r.uniform(0.8, 2.2):.1f}" fill="#f8e8a0" opacity="{r.uniform(0.3, 0.8):.2f}"/>' for _ in range(160)))
    for k in range(24):
        x = r.uniform(100, 1100); y = 430 + abs(x - 600) * 0.18 + r.uniform(0, 50); rr = r.uniform(3, 7)
        P.add(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{rr:.1f}" fill="{P.rad([(0, "#ffffff"), (0.35, "#d8f0e0"), (1, "#5a8a60")], fx=0.3, fy=0.3)}" opacity="0.85"/>')
    P.finish(cap, no, grade=("#e8ffc8", 0.10, "soft-light"), vignette=0.55)
    return P


# ---------------------------------------------------------------- SBFO — sharpbelly shoal
def fish(P, x, y, s, a=0.0, seed=1, blur=0, op=1.0):
    X = lambda pts: [R(u, v, x, y, s, a) for u, v in pts]
    body = X([(-60, 0), (-44, -10), (0, -16), (40, -10), (60, -2), (60, 4), (40, 10), (0, 15), (-44, 9)])
    out = []
    tail = X([(56, 0), (86, -20), (80, 0), (86, 20)])
    out.append(f'<path d="{catmull(tail)}" fill="#a8b4b8" opacity="0.85"/>')
    for fp in ([(-4, 12), (6, 24), (12, 12)], [(4, -14), (16, -26), (22, -13)], [(26, 10), (34, 20), (38, 9)]):
        p = X(fp); out.append(f'<path d="M{f1(p[0][0])} {f1(p[0][1])} L{f1(p[1][0])} {f1(p[1][1])} L{f1(p[2][0])} {f1(p[2][1])} Z" fill="#c0c8c8" opacity="0.7"/>')
    g, _, bc = P.shaded(body, "#9aa8b0", "#eef6f8", "#3a4a52", ldir=(-0.3, -0.95), rim="#ffffff", rim_w=1.6)
    out.append(g)
    back = X([(-56, -2), (-40, -11), (0, -16), (40, -10), (58, -2), (0, -6)])
    out.append(f'<g clip-path="{bc}"><path d="{catmull(back)}" fill="#3a5a5a" opacity="0.7"/>'
               f'<path d="{catmull(X([(-40, 1), (0, -1), (50, 1), (0, 3)]))}" fill="#ffffff" opacity="0.55"/></g>')
    e = X([(-46, -3)])[0]
    out.append(P.eye(e[0], e[1], 3.4 * s, iris="#c8b070", pupil="#000"))
    svg = "".join(out)
    return (f'<g filter="{P.blur(blur)}" opacity="{op}">' if blur else f'<g opacity="{op}">') + svg + "</g>"


def sbfo():
    P = Plate("sbfo", seed=47)
    P.sky([(0, "#9ad0c8"), (0.18, "#4a9a98"), (0.6, "#1e5a62"), (1, "#0a2a32")])
    P.light_rays(600, -80, 16, 0.6, 900, "#e8fff4", op=0.18, seed=2, blur=16)
    # underside of the surface
    r = random.Random(3)
    P.add(f'<g filter="{P.blur(3)}">' + "".join(f'<ellipse cx="{f1(r.uniform(0, 1200))}" cy="{f1(r.uniform(0, 70))}" rx="{f1(r.uniform(20, 70))}" ry="{r.uniform(3, 8):.1f}" fill="#e8fff8" opacity="{r.uniform(0.2, 0.5):.2f}"/>' for _ in range(60)) + "</g>")
    P.bokeh(80, ["#d8fff0", "#ffffff"], 1, 3.5, (0, 80, 1200, 700), op=(0.2, 0.6), seed=4, blur=0.6)
    # weed bed
    for k in range(40):
        x = r.uniform(-20, 1220); h = r.uniform(120, 340)
        P.add(f'<path d="M{f1(x)} 770 C {f1(x + r.uniform(-40, 40))} {f1(770 - h * 0.5)} {f1(x + r.uniform(-60, 60))} {f1(770 - h * 0.8)} {f1(x + r.uniform(-30, 30))} {f1(770 - h)}" stroke="{r.choice(["#2a5a2a", "#3a6a30", "#1e4a24"])}" stroke-width="{r.uniform(3, 8):.1f}" fill="none" opacity="0.8" filter="{P.blur(2)}"/>')
    # food item and the shoal converging on it
    fx_, fy_ = 380, 200
    P.add(f'<circle cx="{fx_}" cy="{fy_}" r="9" fill="{P.rad([(0, "#f8e0a0"), (1, "#a07030")])}"/>')
    P.add(P.glow(fx_, fy_, 60, "#fff8d8", 0.4))
    for k in range(18):
        d = 1 if k < 6 else (2.2 if k < 12 else 4)
        ang = r.uniform(0, 2 * math.pi); dist = r.uniform(90, 520)
        x = fx_ + math.cos(ang) * dist * 1.4; y = fy_ + 120 + math.sin(ang) * dist * 0.5
        a = math.atan2(fy_ - y, fx_ - x) + math.pi
        s = (1.6 if k < 6 else 1.0 if k < 12 else 0.6) * r.uniform(0.85, 1.1)
        P.add(fish(P, x, y, s, a=a, seed=k, blur=0 if k < 6 else d, op=1 if k < 6 else 0.8))
    # one fish darting away (escape)
    P.add(fish(P, 980, 520, 1.3, a=-0.4 + math.pi, seed=40))
    P.add(P.path("M1080 560 q40 20 90 10", stroke="#e8fff8", sw=2, op=0.4, extra='stroke-dasharray="4 6"'))
    P.finish("Hemiculter leucisculus · a shoal gathering on food", 47, grade=("#c8fff0", 0.08, "soft-light"), vignette=0.55)
    return P


# ---------------------------------------------------------------- GBFIO — grizzly catching salmon
def gbfio():
    P = Plate("gbfio", seed=48)
    P.sky([(0, "#8aa8c0"), (0.5, "#d8dcc8"), (1, "#6a7a5a")])
    P.add(P.glow(300, 120, 520, "#fff4d8", 0.7))
    P.ridge(300, 120, "#5a6e6a", seed=3, blur=6)
    r = random.Random(4)
    tr = []
    for k in range(90):
        x = r.uniform(-20, 1220); h = r.uniform(80, 200); y = 380 + r.uniform(-10, 10)
        tr.append(f'<path d="M{x:.0f} {y - h:.0f} L{x + h * 0.2:.0f} {y:.0f} L{x - h * 0.2:.0f} {y:.0f} Z" fill="{r.choice(["#2a4030", "#344a36", "#22362a"])}"/>')
    P.add(f'<g filter="{P.blur(2.2)}">' + "".join(tr) + "</g>")
    P.haze(300, 420, "#e0e4d4", 0.5)
    # waterfall ledge and river
    P.add(f'<path d="M-20 430 L1220 410 L1220 470 L-20 490 Z" fill="#4a4a42"/>')
    P.add(f'<path d="M-20 450 L1220 430 L1220 560 L-20 580 Z" fill="{P.lin([(0, "#e8f4f8"), (0.5, "#a8c8d4"), (1, "#f4fafc")], 0, 0, 0, 1)}" filter="{P.texture(0.6, 3, 0.5, seed=5)}"/>')
    P.add("".join(f'<path d="M{f1(x)} {f1(440 - x * 0.016)} l{r.uniform(-4, 4):.1f} {r.uniform(80, 130):.0f}" stroke="#ffffff" stroke-width="{r.uniform(1, 4):.1f}" opacity="{r.uniform(0.3, 0.8):.2f}"/>' for x in [r.uniform(0, 1200) for _ in range(220)]))
    water_surface(P, 560, "#6a9aa8", "#1e3a42", seed=6, ripples=260)
    P.add(f'<g filter="{P.blur(6)}">' + "".join(f'<ellipse cx="{f1(r.uniform(0, 1200))}" cy="{f1(r.uniform(545, 600))}" rx="{f1(r.uniform(30, 90))}" ry="{f1(r.uniform(8, 20))}" fill="#ffffff" opacity="0.6"/>' for _ in range(30)) + "</g>")
    # bear in side view standing in the river, snout raised toward a leaping salmon
    bx, by = 640, 660
    for lx in (bx - 120, bx + 110):   # far legs
        g, _, _ = P.shaded([(lx - 26, by - 150), (lx + 26, by - 150), (lx + 24, by), (lx - 24, by)], "#3a2814", "#6a4a2c", "#140c06")
        P.add(g)
    bear = [(bx - 210, by - 150), (bx - 190, by - 250), (bx - 120, by - 300), (bx - 30, by - 330), (bx + 60, by - 318), (bx + 150, by - 290),
            (bx + 220, by - 230), (bx + 240, by - 150), (bx + 200, by - 90), (bx + 160, by - 60), (bx - 150, by - 60), (bx - 200, by - 100)]
    g, _, bc = P.shaded(bear, "#6a4a2c", "#b08a5a", "#24160a", ldir=(-0.5, -0.86), rim="#f4e0b8", rim_w=6)
    P.add(g)
    P.add(P.strokes(bear, 2600, lambda x_, y_: 1.75, length=(8, 20), width=(0.6, 1.4), colors=("#8a6a42", "#c8a070", "#4a3018", "#e0c090"), op=(0.25, 0.65), clip=bc, seed=7))
    P.add(f'<g clip-path="{bc}"><ellipse cx="{bx - 40}" cy="{by - 320}" rx="150" ry="40" fill="#e8c890" opacity="0.45" filter="{P.blur(16)}"/></g>')
    for lx in (bx - 150, bx + 150):   # near legs
        leg = [(lx - 34, by - 160), (lx + 34, by - 160), (lx + 30, by - 10), (lx + 34, by + 4), (lx - 34, by + 4), (lx - 30, by - 10)]
        g, _, lc = P.shaded(leg, "#5a3c22", "#9a7a50", "#1e1208", ldir=(-0.5, -0.86))
        P.add(g)
        P.add(P.strokes(leg, 300, lambda x_, y_: 1.57, length=(8, 16), width=(0.6, 1.2), colors=("#3a2614", "#7a5a38"), op=(0.3, 0.6), clip=lc, seed=int(lx)))
    # head and neck, raised to the left
    hx, hy = bx - 250, by - 330
    neck = [(bx - 190, by - 240), (bx - 170, by - 300), (hx + 40, hy - 40), (hx - 10, hy - 50), (hx - 40, hy + 10), (bx - 230, by - 170)]
    g, _, nc = P.shaded(neck, "#6a4a2c", "#b08a5a", "#24160a", ldir=(-0.5, -0.86), rim="#f4e0b8", rim_w=4)
    P.add(g)
    P.add(P.strokes(neck, 700, lambda x_, y_: 2.3, length=(8, 16), width=(0.6, 1.2), colors=("#8a6a42", "#c8a070", "#4a3018"), op=(0.25, 0.6), clip=nc, seed=9))
    head = [(hx + 40, hy - 50), (hx - 20, hy - 70), (hx - 70, hy - 66), (hx - 120, hy - 50), (hx - 130, hy - 34), (hx - 100, hy - 20), (hx - 50, hy + 4), (hx + 10, hy + 10)]
    g, _, hc = P.shaded(head, "#6a4a2c", "#b89262", "#24160a", ldir=(-0.5, -0.86), rim="#f4e0b8", rim_w=4)
    P.add(g)
    P.add(P.strokes(head, 500, lambda x_, y_: 3.0, length=(5, 10), width=(0.5, 1.0), colors=("#8a6a42", "#d0a878", "#4a3018"), op=(0.25, 0.6), clip=hc, seed=8))
    ear = ellipse_pts(hx + 10, hy - 66, 16, 14, 12)
    g, _, _ = P.shaded(ear, "#5a3c22", "#9a7a50", "#24160a"); P.add(g)
    P.add(f'<ellipse cx="{hx - 126}" cy="{hy - 40}" rx="9" ry="7" fill="#140c06"/>')
    P.add(f'<path d="M{hx - 120} {hy - 28} Q{hx - 90} {hy - 6} {hx - 60} {hy - 6}" stroke="#1a0e06" stroke-width="3" fill="none"/>')
    P.add(P.eye(hx - 60, hy - 50, 5, iris="#3a2010", pupil="#000"))
    # leaping salmon just above the open jaws
    sx, sy = hx - 70, hy - 150
    sal = [(sx - 70, sy + 30), (sx - 30, sy - 4), (sx + 30, sy - 22), (sx + 70, sy - 26), (sx + 60, sy - 12), (sx + 20, sy + 8), (sx - 30, sy + 30)]
    g, _, sc = P.shaded(sal, "#b0503a", "#f0a080", "#4a1a10", ldir=(-0.3, -0.95), rim="#fff0e0", rim_w=2)
    P.add(g)
    P.add(f'<g clip-path="{sc}"><path d="{catmull([(sx - 60, sy + 20), (sx, sy - 6), (sx + 60, sy - 20), (sx, sy - 14)])}" fill="#4a6a5a" opacity="0.7"/></g>')
    P.add(f'<path d="M{sx + 66} {sy - 22} l30 -24 l-4 30 Z" fill="#7a3a2a"/>')
    P.add(P.eye(sx - 52, sy + 18, 3, iris="#e0c060", pupil="#000"))
    P.add("".join(f'<circle cx="{f1(sx + r.gauss(0, 60))}" cy="{f1(sy + r.gauss(20, 40))}" r="{r.uniform(1.5, 4):.1f}" fill="#ffffff" opacity="0.8"/>' for _ in range(50)))
    # water around the legs
    P.add(f'<ellipse cx="{bx}" cy="{by + 4}" rx="290" ry="22" fill="#e8f4f8" opacity="0.7" filter="{P.blur(4)}"/>')
    P.finish("Ursus arctos horribilis · fishing for salmon", 48, grade=("#ffe8c0", 0.10, "soft-light"), vignette=0.5)
    return P


# ---------------------------------------------------------------- SSMO — sooty shearwater flock over the swell
def ssmo():
    P = Plate("ssmo", seed=49)
    P.sky([(0, "#5a6a80"), (0.5, "#a8b0b8"), (0.7, "#d8d4c8"), (1, "#2a4050")])
    P.add(P.glow(900, 300, 520, "#fff0d0", 0.6))
    r = random.Random(3)
    P.add(f'<g filter="{P.blur(14)}" opacity="0.6">' + "".join(f'<ellipse cx="{f1(r.uniform(0, 1200))}" cy="{f1(r.uniform(40, 320))}" rx="{f1(r.uniform(120, 260))}" ry="{f1(r.uniform(20, 46))}" fill="#e8e8e8"/>' for _ in range(12)) + "</g>")
    water_surface(P, 430, "#5a7a88", "#102430", seed=4, sun_x=900, ripples=380)
    for k in range(9):   # swell crests
        y = 470 + k * 34 + r.uniform(-6, 6)
        P.add(P.path(f"M-20 {f1(y)} " + " ".join(f"Q{f1(x + 60)} {f1(y - 10 - k)} {f1(x + 120)} {f1(y)}" for x in range(-20, 1220, 120)), stroke="#d8e4e8", sw=1 + k * 0.3, op=0.25))
    # migrating line of shearwaters, stiff wings, banking low over the swell
    flock = [(300, 380, 1.4, 0.1, 0.0), (520, 330, 1.0, 0.0, 0.6), (700, 300, 0.8, 0.12, 0.2), (860, 260, 0.6, -0.05, 0.8),
             (980, 240, 0.48, 0.05, 0.3), (1080, 220, 0.38, 0.1, 0.5), (640, 400, 0.7, -0.1, 0.9), (180, 260, 0.6, 0.15, 0.4)]
    for k, (x, y, s, a, up) in enumerate(flock):
        bl = 0 if s > 1.2 else (0.8 if s > 0.7 else 1.5)
        svg = flyer(P, x, y, s, a=a, span=1.1, crook=0.15, body=("#3a342e", "#6a625a", "#14100c"), under="#8a8680", tail="wedge", bill=("#2a2a2a", 0.9), seed=60 + k, wing_up=up * 0.4)
        P.add((f'<g filter="{P.blur(bl)}">' if bl else "<g>") + svg + "</g>")
    P.finish("Ardenna grisea · a migrating flock", 49, grade=("#e8ecf0", 0.08, "soft-light"), vignette=0.5)
    return P


PLATES = {"mfbo": mfbo, "mgo": mgo, "sbfo": sbfo, "gbfio": gbfio, "ssmo": ssmo}
