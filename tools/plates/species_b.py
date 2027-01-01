"""Plates: birds — BKA, RCO, SBOA, MESBOA, SFWOA, ISFOA, Parrot."""
import math
import random
import numpy as np
from paint import Plate, catmull, sample_catmull, tube, smooth_spine, ellipse_pts, f1


def T(pts, ox, oy, s=1.0, flip=False):
    return [((-x if flip else x) * s + ox, y * s + oy) for x, y in pts]


def feather(P, base, tip, w, col, dark, rachis="#ffffff", rach_op=0.25, curve=0.08):
    """One tapered flight feather from base to tip."""
    bx, by = base; tx, ty = tip
    dx, dy = tx - bx, ty - by
    L = math.hypot(dx, dy) + 1e-9
    nx, ny = -dy / L, dx / L
    pts = [(bx + nx * w * 0.4, by + ny * w * 0.4),
           (bx + dx * 0.5 + nx * w + dx * curve, by + dy * 0.5 + ny * w + dy * curve),
           (tx + nx * w * 0.35, ty + ny * w * 0.35), (tx - nx * w * 0.1, ty - ny * w * 0.1),
           (bx + dx * 0.55 - nx * w * 0.8, by + dy * 0.55 - ny * w * 0.8),
           (bx - nx * w * 0.4, by - ny * w * 0.4)]
    g = P.lin([(0, col), (0.75, col), (1, dark)], 0, 0, 1, 1)
    d = catmull(pts)
    return (f'<path d="{d}" fill="{g}" stroke="{dark}" stroke-width="0.8" stroke-opacity="0.55"/>'
            f'<path d="M{bx:.1f} {by:.1f} L{tx:.1f} {ty:.1f}" stroke="{rachis}" stroke-width="1" opacity="{rach_op}"/>')


def fan(P, base, a0, a1, n, L0, L1, w, col, dark, rach="#ffffff", rach_op=0.25):
    out = []
    for i in range(n):
        t = i / max(1, n - 1)
        a = a0 + (a1 - a0) * t
        L = L0 + (L1 - L0) * t
        out.append(feather(P, base, (base[0] + math.cos(a) * L, base[1] + math.sin(a) * L), w, col, dark, rach, rach_op))
    return "".join(out)


# =========================================================== secretary bird
def secretary(P, ox, oy, s, legs, head_tilt=0.0, seed=1, wings_up=False):
    """Sagittarius serpentarius, facing left. legs = [(hip,knee,foot) x2] in local coords."""
    rng = random.Random(seed)
    out = []
    # far leg first
    def leg(hip, knee, foot, shade):
        hip_ = T([hip], ox, oy, s)[0]; kn = T([knee], ox, oy, s)[0]; ft = T([foot], ox, oy, s)[0]
        # feathered black thigh "trousers"
        th = tube([hip_, ((hip_[0] + kn[0]) / 2, (hip_[1] + kn[1]) / 2), kn], [26 * s, 18 * s, 9 * s])
        g, _, _ = P.shaded(th, "#141414" if shade else "#1d1d1d", "#4a4a48", "#050505", ldir=(-0.6, -0.8), rim="#d9c9a8", rim_w=4 * s)
        o = [g]
        o.append(P.strokes(th, 160, lambda x, y: math.atan2(kn[1] - hip_[1], kn[0] - hip_[0]), length=(6 * s, 16 * s), width=(0.6, 1.4), colors=("#000", "#333", "#5a5a58"), op=(0.3, 0.7), seed=seed + 3))
        # bare scaly tarsus
        o.append(P.path(f"M{kn[0]:.1f} {kn[1]:.1f} L{ft[0]:.1f} {ft[1]:.1f}", stroke="#b78f7c" if not shade else "#8a6b5e", sw=9 * s, extra='stroke-linecap="round"'))
        o.append(P.path(f"M{kn[0] - 2 * s:.1f} {kn[1]:.1f} L{ft[0] - 2 * s:.1f} {ft[1]:.1f}", stroke="#e8cdbc", sw=2.2 * s, op=0.5, extra='stroke-linecap="round"'))
        scales = []
        for k in range(14):
            t = k / 14
            x = kn[0] + (ft[0] - kn[0]) * t; y = kn[1] + (ft[1] - kn[1]) * t
            scales.append(f"M{x - 4 * s:.1f} {y:.1f} l{8 * s:.1f} {2 * s:.1f}")
        o.append(P.path(" ".join(scales), stroke="#5a4036", sw=1, op=0.6))
        # toes
        for a in (-2.8, -2.2, 0.3):
            o.append(P.path(f"M{ft[0]:.1f} {ft[1]:.1f} l{math.cos(a) * 26 * s:.1f} {abs(math.sin(a)) * 4 * s + 2:.1f}", stroke="#8c6a5c", sw=5 * s, extra='stroke-linecap="round"'))
        return "".join(o)
    out.append(leg(*legs[1], shade=True))
    # tail: long graduated feathers, two very long central ones
    tb = T([(150, -330)], ox, oy, s)[0]
    tail = []
    for k in range(6):
        a = 0.55 + k * 0.05
        L = (210 + k * 18) * s
        tail.append(feather(P, tb, (tb[0] + math.cos(a) * L, tb[1] + math.sin(a) * L), 13 * s, "#6e7174", "#111", "#ddd", 0.2))
    for k in range(2):
        a = 0.5 + k * 0.05
        L = 360 * s
        tail.append(feather(P, tb, (tb[0] + math.cos(a) * L, tb[1] + math.sin(a) * L), 8 * s, "#7b7e81", "#0d0d0d", "#eee", 0.25))
    out.append("".join(tail))
    # body
    body = T([(-30, -400), (10, -425), (80, -405), (150, -370), (175, -330), (150, -290), (90, -262), (30, -258), (-15, -285), (-35, -340)], ox, oy, s)
    g, d, bc = P.shaded(body, "#a9adae", "#e7e9e6", "#4f5455", ldir=(-0.5, -0.86), rim="#fff7e6", rim_w=8 * s)
    out.append(g)
    out.append(P.strokes(body, int(900 * s), lambda x, y: 0.35, length=(8 * s, 20 * s), width=(0.5, 1.2), colors=("#ffffff", "#c9cdcd", "#8e9496", "#6b7173"), op=(0.25, 0.65), bend=0.3, clip=bc, seed=seed + 5))
    # folded wing: grey coverts + black primaries/secondaries
    wing = T([(10, -395), (90, -400), (170, -360), (215, -315), (230, -280), (190, -285), (120, -300), (40, -320)], ox, oy, s)
    wg, _, wc = P.shaded(wing, "#8d9193", "#c7cbcb", "#3c4142", ldir=(-0.5, -0.86), rim="#ffffff", rim_w=5 * s)
    out.append(wg)
    prim = []
    for k in range(8):
        b = T([(70 + k * 12, -335 + k * 3)], ox, oy, s)[0]
        tip = T([(200 + k * 6, -300 + k * 4)], ox, oy, s)[0]
        prim.append(feather(P, b, tip, 11 * s, "#1a1a1a", "#000", "#888", 0.25))
    out.append(f'<g clip-path="{wc}">' + "".join(prim) + "</g>")
    out.append(P.strokes(wing, int(320 * s), lambda x, y: 0.4, length=(10 * s, 22 * s), width=(0.6, 1.3), colors=("#e2e4e2", "#9a9fa0", "#55595b"), op=(0.2, 0.55), clip=wc, seed=seed + 7))
    # neck
    neck = T([(-55, -460), (-20, -470), (5, -420), (15, -385), (-30, -360), (-50, -400)], ox, oy, s)
    g, _, nc = P.shaded(neck, "#b6b9b9", "#eff0ed", "#5d6264", ldir=(-0.5, -0.86), rim="#fff", rim_w=5 * s)
    out.append(g)
    out.append(P.strokes(neck, int(260 * s), lambda x, y: 1.3, length=(6 * s, 14 * s), width=(0.5, 1), colors=("#fff", "#c5c9c9", "#8d9395"), op=(0.25, 0.6), clip=nc, seed=seed + 9))
    # head (tilt)
    hc = T([(-58, -478)], ox, oy, s)[0]
    ca, sa = math.cos(head_tilt), math.sin(head_tilt)

    def H(pts):
        res = []
        for x, y in pts:
            xx, yy = x * s, y * s
            res.append((hc[0] + xx * ca - yy * sa, hc[1] + xx * sa + yy * ca))
        return res
    # crest quills (behind head)
    crest = []
    for k in range(12):
        a = -2.3 + k * 0.12 + rng.uniform(-0.03, 0.03)
        L = (70 + rng.uniform(-8, 18)) * s
        b = H([(18, -6 + k * 1.2)])[0]
        a2 = a + head_tilt
        tip = (b[0] - math.cos(a2) * L * -1, b[1] + math.sin(a2) * L)
        tip = (b[0] + math.cos(a2 + math.pi) * -L * 0 + math.cos(-0.5 - k * 0.09 + head_tilt) * L, b[1] + math.sin(-0.5 - k * 0.09 + head_tilt) * L)
        crest.append(P.path(f"M{b[0]:.1f} {b[1]:.1f} Q{(b[0] + tip[0]) / 2:.1f} {(b[1] + tip[1]) / 2 - 4 * s:.1f} {tip[0]:.1f} {tip[1]:.1f}", stroke="#121212", sw=2.4 * s, extra='stroke-linecap="round"'))
        crest.append(f'<ellipse cx="{tip[0]:.1f}" cy="{tip[1]:.1f}" rx="{7 * s:.1f}" ry="{3.2 * s:.1f}" transform="rotate({math.degrees(-0.5 - k * 0.09 + head_tilt):.0f} {tip[0]:.1f} {tip[1]:.1f})" fill="#151515"/>')
    out.append("".join(crest))
    head = H([(-30, 4), (-26, -18), (-6, -30), (18, -26), (32, -6), (30, 18), (10, 30), (-16, 26)])
    g, _, hcl = P.shaded(head, "#babdbc", "#f2f2ef", "#5b6062", ldir=(-0.5, -0.86), rim="#fff", rim_w=4 * s)
    out.append(g)
    out.append(P.strokes(head, int(200 * s), lambda x, y: 0.2, length=(4 * s, 9 * s), width=(0.4, 0.9), colors=("#fff", "#c9cdcd", "#9aa0a2"), op=(0.25, 0.6), clip=hcl, seed=seed + 11))
    # bare orange facial skin
    face = H([(-34, -4), (-22, -18), (-4, -16), (4, 0), (-4, 12), (-26, 12)])
    out.append(f'<path d="{catmull(face)}" fill="{P.rad([(0, "#ffb15a"), (0.7, "#f07a2a"), (1, "#c2501a")])}"/>')
    ex, ey = H([(-14, -3)])[0]
    out.append(P.eye(ex, ey, 6 * s, iris="#5a2d14", pupil="#0a0503", pupil_r=0.55))
    # eyelashes
    lash = []
    for k in range(7):
        a = -2.6 + k * 0.22 + head_tilt
        lash.append(f"M{ex + math.cos(a) * 6 * s:.1f} {ey + math.sin(a) * 6 * s:.1f} l{math.cos(a) * 7 * s:.1f} {math.sin(a) * 7 * s:.1f}")
    out.append(P.path(" ".join(lash), stroke="#111", sw=1.1))
    # hooked beak
    beak = H([(-30, -8), (-58, -4), (-74, 6), (-68, 14), (-62, 8), (-40, 12), (-28, 10)])
    bg, _, _ = P.shaded(beak, "#6c6a66", "#c8c2b6", "#262421", ldir=(-0.5, -0.86))
    out.append(bg)
    cere = H([(-34, -8), (-44, -6), (-44, 6), (-32, 8)])
    out.append(f'<path d="{catmull(cere)}" fill="#f2a252"/>')
    out.append(leg(*legs[0], shade=False))
    return "".join(out)


def snake(P, pts, w, seed=1):
    spn = smooth_spine(pts, 80)
    n = len(spn)
    ws = [w * (0.35 + 0.65 * math.sin(math.pi * min(1, (i + 3) / n)) ** 0.5) * (1 - 0.65 * (i / n) ** 2) for i in range(n)]
    outl = tube(spn, ws)
    g, d, c = P.shaded(outl, "#5c5233", "#a2915c", "#1c180c", ldir=(-0.5, -0.86), rim="#f0dfaa", rim_w=4)
    o = [g]
    sc = []
    for i in range(0, n, 2):
        x, y = spn[i]
        sc.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{ws[i] * 0.55:.1f}" ry="{ws[i] * 0.35:.1f}" fill="#2b2412" opacity="0.5"/>')
    o.append(f'<g clip-path="{c}">' + "".join(sc) + "</g>")
    o.append(P.strokes(outl, 500, lambda x, y: 0, length=(2, 4), width=(1.2, 2.2), colors=("#3b331a", "#c8b77c", "#7d6f42"), op=(0.25, 0.6), clip=c, seed=seed))
    hx, hy = spn[0]
    o.append(P.eye(hx - 4, hy - 3, 3.2, iris="#c9a642", pupil="#000", pupil_r=0.35))
    return "".join(o)


def savanna(P, seed=1, sun=(900, 210), horizon=440):
    P.sky([(0, "#6f9cc2"), (0.45, "#e9c690"), (0.62, "#f5d7a1"), (1, "#c79a5e")])
    P.add(P.glow(sun[0], sun[1], 380, "#fff1c9", 0.85))
    P.add(f'<circle cx="{sun[0]}" cy="{sun[1]}" r="34" fill="#fff8e2"/>')
    P.ridge(horizon, 30, "#8f8a6e", seed=seed, blur=4, octaves=3, op=0.7)
    # acacia silhouettes far away
    rng = random.Random(seed)
    ac = []
    for (x, sc_) in [(160, 1.0), (1040, 0.75), (720, 0.5)]:
        y = horizon - 6
        ac.append(f'<path d="M{x} {y} L{x + 4 * sc_} {y - 60 * sc_} M{x + 4 * sc_} {y - 50 * sc_} L{x - 30 * sc_} {y - 80 * sc_} M{x + 4 * sc_} {y - 55 * sc_} L{x + 40 * sc_} {y - 85 * sc_}" stroke="#4a4130" stroke-width="{5 * sc_:.1f}"/>')
        ac.append(f'<ellipse cx="{x + 4 * sc_}" cy="{y - 88 * sc_}" rx="{95 * sc_:.0f}" ry="{18 * sc_:.0f}" fill="#4a4a30"/>')
    P.add(f'<g filter="{P.blur(2.2)}" opacity="0.85">' + "".join(ac) + "</g>")
    P.add(f'<path d="M-20 {horizon} L1220 {horizon - 10} L1220 770 L-20 770 Z" fill="{P.lin([(0, "#c7a56b"), (0.4, "#a8844c"), (1, "#6b5230")])}" filter="{P.texture(0.18, 4, 0.5, seed=seed)}"/>')
    P.grass(horizon, horizon + 80, 500, ["#cdb27a", "#b9975a", "#e2c891", "#9c7c45"], 10, 34, seed=seed + 1, blur=1.6, lean=0.25)
    P.haze(horizon - 60, horizon + 60, "#f4dcae", 0.55)


# ======================================================================= SBOA
def sboa():
    P = Plate("sboa", seed=51)
    savanna(P, seed=3, sun=(980, 190), horizon=430)
    P.grass(520, 640, 380, ["#d3b67c", "#b8955a", "#a58550", "#e6cd96"], 30, 80, seed=7, blur=0.6, lean=0.3)
    P.add(P.shadow(560, 690, 260, 26, 0.5, 12, "#3a2a14"))
    P.add(snake(P, [(300, 640), (340, 662), (400, 690), (470, 684), (540, 706), (640, 700), (740, 716)], 22, seed=4))
    legs = [((40, -270), (-10, -170), (-190, -20)),   # striking leg extended forward onto snake
            ((60, -270), (70, -150), (60, 0))]
    P.add(secretary(P, 640, 700, 1.12, legs, head_tilt=0.35, seed=2))
    P.grass(640, 760, 320, ["#c9aa6d", "#a2824a", "#806338", "#e2c58c"], 30, 90, seed=9, blur=2.6, lean=0.2, wmin=2, wmax=4.2)
    P.finish("Sagittarius serpentarius", 8, grade=("#f2b46a", 0.14, "soft-light"), vignette=0.5)
    return P


# ===================================================================== MESBOA
def mesboa():
    P = Plate("mesboa", seed=52)
    savanna(P, seed=5, sun=(240, 200), horizon=450)
    P.grass(520, 640, 380, ["#d3b67c", "#b8955a", "#a58550", "#e6cd96"], 30, 80, seed=17, blur=0.8, lean=0.3)
    # second bird (background, smaller, defocused) — the explorer sub-population
    P.add(P.shadow(930, 598, 110, 12, 0.4, 8, "#3a2a14"))
    P.add(f'<g filter="{P.blur(1.6)}">' + secretary(P, 930, 600, 0.62, [((40, -270), (20, -150), (-40, 0)), ((60, -270), (90, -140), (110, -6))], head_tilt=-0.05, seed=8) + "</g>")
    P.add(P.shadow(1060, 560, 60, 8, 0.35, 6, "#3a2a14"))
    P.add(f'<g filter="{P.blur(2.6)}" opacity="0.9">' + secretary(P, 1060, 560, 0.42, [((40, -270), (40, -150), (30, 0)), ((60, -270), (70, -150), (80, -4))], head_tilt=0.2, seed=9) + "</g>")
    # foreground striding bird
    P.add(P.shadow(480, 705, 220, 22, 0.5, 12, "#3a2a14"))
    P.add(secretary(P, 480, 705, 1.05, [((40, -270), (0, -150), (-80, 0)), ((60, -270), (110, -140), (150, -10))], head_tilt=0.1, seed=3))
    P.grass(650, 760, 320, ["#c9aa6d", "#a2824a", "#806338", "#e2c58c"], 30, 90, seed=19, blur=2.6, lean=0.2, wmin=2, wmax=4.2)
    P.finish("Sagittarius serpentarius · group", 6, grade=("#f2b46a", 0.14, "soft-light"), vignette=0.5)
    return P


# ======================================================================== BKA
def bka():
    P = Plate("bka", seed=61)
    P.sky([(0, "#4f86b8"), (0.5, "#8fb8d8"), (0.78, "#d7e4e6"), (1, "#c7cfb0")])
    rng = random.Random(2)
    cl = []
    for i in range(24):
        cl.append(f'<ellipse cx="{rng.uniform(-100, 1300):.0f}" cy="{rng.uniform(420, 600):.0f}" rx="{rng.uniform(80, 260):.0f}" ry="{rng.uniform(14, 36):.0f}" fill="#fff" opacity="{rng.uniform(0.2, 0.5):.2f}"/>')
    P.add(f'<g filter="{P.blur(16)}">' + "".join(cl) + "</g>")
    # farmland far below
    P.add(f'<path d="M-20 600 L1220 585 L1220 770 L-20 770 Z" fill="{P.lin([(0, "#9fae7c"), (1, "#6f7f45")])}" filter="{P.blur(3)}"/>')
    strips = []
    for k in range(9):
        y = 600 + k * 18
        strips.append(f'<rect x="-20" y="{y}" width="1260" height="{8 + k}" fill="{rng.choice(["#b7b277", "#8d9c55", "#c9b984", "#7f8f4a"])}" opacity="0.5" transform="skewX({rng.uniform(-30, 30):.0f})"/>')
    P.add(f'<g filter="{P.blur(3.5)}">' + "".join(strips) + "</g>")
    P.haze(540, 660, "#e5ece6", 0.75)
    cx, cy = 600, 360
    # wings raised in hovering V — far wing (right side of image, behind)
    def wing(side, top_y, span, dark_tip=True, z=1.0):
        sgn = 1 if side == "r" else -1
        sh = (cx + sgn * 34, cy - 30)                       # shoulder
        wr = (cx + sgn * 190 * z, top_y + 40)              # wrist (raised V)
        tip = (cx + sgn * 330 * z, top_y - 10)
        o = []
        # primaries fingered at the tip
        for k in range(8):
            t = k / 7
            b0 = (wr[0] + sgn * 10 * t, wr[1] + 30 * t)
            a = math.atan2(tip[1] - wr[1], tip[0] - wr[0]) + sgn * (0.05 + 0.55 * t)
            L = (175 - 40 * t) * z
            o.append(feather(P, b0, (b0[0] + math.cos(a) * L, b0[1] + math.sin(a) * L), 13 * z, "#dfe5e9", "#4c5761" if k < 5 else "#9aa6ae", "#9fa8af", 0.35))
        # secondaries along trailing edge
        for k in range(10):
            t = k / 9
            b0 = (sh[0] + (wr[0] - sh[0]) * t, sh[1] + (wr[1] - sh[1]) * t + 14)
            a = math.atan2(1, sgn * 0.55) - sgn * 0.15 * t
            L = (120 - 25 * t) * z
            o.append(feather(P, b0, (b0[0] + math.cos(a) * L, b0[1] + math.sin(a) * L), 14 * z, "#eef2f4", "#aeb8bf", "#b9c2c8", 0.3))
        # wing membrane / coverts
        cov = [sh, (sh[0] + sgn * 60 * z, top_y + 60), wr, (wr[0] + sgn * 40 * z, wr[1] + 30), (wr[0] - sgn * 10, wr[1] + 95), (sh[0] + sgn * 70 * z, cy + 40), (sh[0], cy + 10)]
        g, _, cc = P.shaded(cov, "#d9dfe3", "#ffffff", "#8e9aa3", ldir=(-0.3, -0.95), rim="#ffffff", rim_w=4)
        o.append(g)
        o.append(P.strokes(cov, 260, lambda x, y: math.pi / 2 + sgn * 0.4, length=(6, 14), width=(0.5, 1.2), colors=("#ffffff", "#c7d0d6", "#aab4bc"), op=(0.25, 0.55), clip=cc, seed=17 + sgn))
        # black lesser coverts ("black shoulders") along the leading edge
        bl = [(sh[0], sh[1] - 2), (sh[0] + sgn * 70 * z, top_y + 66), (wr[0] - sgn * 6, wr[1] + 10), (wr[0] - sgn * 40 * z, wr[1] + 40), (sh[0] + sgn * 40 * z, cy - 6)]
        o.append(f'<path d="{catmull(bl)}" fill="#141518"/>')
        return "".join(o)
    P.add(f'<g filter="{P.blur(0.6)}">' + wing("r", 120, 330) + "</g>")
    # tail fanned
    tail = []
    for k in range(9):
        a = math.pi / 2 + (k - 4) * 0.11
        tail.append(feather(P, (cx, cy + 90), (cx + math.cos(a) * 120, cy + 90 + math.sin(a) * 120), 14, "#f4f6f6", "#b7c0c6", "#c4ccd1", 0.4))
    P.add("".join(tail))
    # body
    body = [(cx - 52, cy - 38), (cx - 20, cy - 70), (cx + 28, cy - 66), (cx + 56, cy - 30), (cx + 50, cy + 40), (cx + 22, cy + 100), (cx - 20, cy + 102), (cx - 48, cy + 50)]
    g, _, bc = P.shaded(body, "#eef1f2", "#ffffff", "#98a3ab", ldir=(-0.4, -0.9), rim="#ffffff", rim_w=6)
    P.add(g)
    P.add(P.strokes(body, 700, lambda x, y: 1.57, length=(5, 12), width=(0.5, 1.1), colors=("#ffffff", "#e0e5e8", "#b9c2c8"), op=(0.25, 0.6), clip=bc, seed=3))
    # dangling yellow legs
    for dx in (-14, 14):
        P.add(P.path(f"M{cx + dx} {cy + 80} L{cx + dx * 1.3} {cy + 128}", stroke="#e8c33a", sw=6, extra='stroke-linecap="round"'))
        P.add(P.path(f"M{cx + dx * 1.3} {cy + 128} l-8 10 M{cx + dx * 1.3} {cy + 128} l0 12 M{cx + dx * 1.3} {cy + 128} l8 10", stroke="#d8ad28", sw=3.2, extra='stroke-linecap="round"'))
        P.add(P.path(f"M{cx + dx * 1.3} {cy + 128} l-8 10 M{cx + dx * 1.3} {cy + 128} l0 12 M{cx + dx * 1.3} {cy + 128} l8 10", stroke="#222", sw=1.2, op=0.7, extra='transform="translate(0 3)"'))
    # head (facing viewer, looking down)
    hx, hy = cx, cy - 92
    head = ellipse_pts(hx, hy, 40, 36, 16)
    g, _, hc = P.shaded(head, "#e7ebee", "#ffffff", "#9aa5ad", ldir=(-0.4, -0.9), rim="#fff", rim_w=5)
    P.add(g)
    P.add(f'<g clip-path="{hc}"><path d="M{hx - 50} {hy - 46} Q{hx} {hy - 30} {hx + 50} {hy - 46} L{hx + 50} {hy - 18} Q{hx} {hy - 8} {hx - 50} {hy - 18} Z" fill="#9aa7b1" opacity="0.8" filter="{P.blur(4)}"/></g>')
    P.add(P.strokes(head, 300, lambda x, y: math.atan2(y - hy, x - hx), length=(3, 7), width=(0.4, 0.9), colors=("#fff", "#d6dce0", "#aab4bb"), op=(0.2, 0.6), clip=hc, seed=7))
    for sgn in (-1, 1):
        ex, ey = hx + sgn * 17, hy - 4
        P.add(f'<path d="M{ex - 12} {ey - 4} Q{ex} {ey - 12} {ex + 12} {ey - 4}" stroke="#141414" stroke-width="5" fill="none" stroke-linecap="round"/>')
        P.add(P.eye(ex, ey, 7.5, iris="#e0342a", pupil="#120404", ring="#2a1a1a", pupil_r=0.45))
    beak = [(hx - 9, hy + 10), (hx + 9, hy + 10), (hx + 5, hy + 26), (hx, hy + 34), (hx - 5, hy + 26)]
    P.add(f'<path d="{catmull(beak)}" fill="{P.lin([(0, "#f0d052"), (0.4, "#3a3a3a"), (1, "#0d0d0d")])}"/>')
    # near wing (left)
    P.add(wing("l", 90, 350))
    P.finish("Elanus caeruleus", 9, grade=("#f0e0c0", 0.1, "soft-light"), vignette=0.42)
    return P


# ======================================================================== RCO
def crane(P, ox, oy, s, pose="dance", seed=1, flip=False):
    """Grus japonensis. pose: 'dance' (wings spread, head up) or 'bow'."""
    out = []
    X = lambda pts: T(pts, ox, oy, s, flip)
    # legs (black)
    if pose == "dance":
        legs = [[(10, -300), (0, -150), (-20, 0)], [(30, -300), (70, -170), (40, -40)]]
    else:
        legs = [[(10, -280), (-10, -140), (-30, 0)], [(30, -280), (40, -140), (50, 0)]]
    for lg in legs:
        p = X(lg)
        out.append(P.path(f"M{p[0][0]:.1f} {p[0][1]:.1f} L{p[1][0]:.1f} {p[1][1]:.1f} L{p[2][0]:.1f} {p[2][1]:.1f}", stroke="#1d1d1f", sw=7 * s, extra='stroke-linecap="round" stroke-linejoin="round"'))
        out.append(P.path(f"M{p[2][0]:.1f} {p[2][1]:.1f} l{-30 * s:.1f} 2 M{p[2][0]:.1f} {p[2][1]:.1f} l{24 * s:.1f} 3", stroke="#1d1d1f", sw=4 * s, extra='stroke-linecap="round"'))
    if pose == "dance":
        # spread wings: white primaries, black secondaries
        for side, a0, a1, L0, L1 in [("far", -0.55, -1.45, 230, 300), ("near", -0.25, -1.15, 250, 320)]:
            sh = X([(20, -385)])[0]
            if flip:
                a0, a1 = math.pi - a0, math.pi - a1
            arm_a = (-1.25 if not flip else math.pi + 1.25) if side == "far" else (-0.95 if not flip else math.pi + 0.95)
            o = []
            for k in range(16):
                t = k / 15
                base = (sh[0] + math.cos(arm_a) * 150 * s * min(1, t * 1.3), sh[1] + math.sin(arm_a) * 150 * s * min(1, t * 1.3))
                a = a0 + (a1 - a0) * t
                L = (L0 + (L1 - L0) * t) * s * (0.7 + 0.3 * t)
                col, dk = ("#1a1a1c", "#000") if t < 0.45 else ("#f6f6f4", "#b9bcbf")
                o.append(feather(P, base, (base[0] + math.cos(a) * L, base[1] + math.sin(a) * L), 22 * s, col, dk, "#ccc", 0.3))
            cov = [sh, (sh[0] + math.cos(arm_a) * 160 * s, sh[1] + math.sin(arm_a) * 160 * s), (sh[0] + math.cos(arm_a + 0.4) * 90 * s, sh[1] + math.sin(arm_a + 0.4) * 90 * s)]
            o.append(f'<path d="{catmull(cov)}" fill="#f2f2ef"/>')
            out.append(("<g opacity=\"0.92\">" if side == "far" else "<g>") + "".join(o) + "</g>")
    body = X([(-60, -370), (0, -410), (90, -400), (150, -360), (160, -310), (110, -275), (20, -270), (-50, -300)])
    g, _, bc = P.shaded(body, "#f2f2ef", "#ffffff", "#a8adb1", ldir=(-0.5 if not flip else 0.5, -0.86), rim="#fff7ea", rim_w=7 * s)
    out.append(g)
    out.append(P.strokes(body, int(700 * s), lambda x, y: 0.4 if not flip else 2.7, length=(8 * s, 18 * s), width=(0.5, 1.2), colors=("#fff", "#e3e4e2", "#bfc3c5"), op=(0.25, 0.6), clip=bc, seed=seed))
    # black tertial bustle
    bust = X([(90, -380), (150, -370), (215, -330), (230, -290), (180, -300), (120, -300)])
    out.append(f'<path d="{catmull(bust)}" fill="#141416"/>')
    for k in range(6):
        p = X([(110 + k * 12, -350 + k * 4), (200 + k * 6, -300 + k * 3)])
        out.append(P.path(f"M{p[0][0]:.1f} {p[0][1]:.1f} Q{(p[0][0] + p[1][0]) / 2:.1f} {(p[0][1] + p[1][1]) / 2 + 10 * s:.1f} {p[1][0]:.1f} {p[1][1]:.1f}", stroke="#3a3a3e", sw=1.2, op=0.6))
    # neck: black front, white nape stripe
    if pose == "dance":
        neck_sp = X([(-40, -380), (-70, -470), (-80, -560), (-70, -620)])
    else:
        neck_sp = X([(-40, -360), (-110, -380), (-160, -330), (-190, -280)])
    spn = smooth_spine(neck_sp, 40)
    nk = tube(spn, np.linspace(26 * s, 12 * s, len(spn)))
    g, _, nc = P.shaded(nk, "#1c1c1f", "#4a4a50", "#050506", ldir=(-0.5, -0.86), rim="#d8d8d0", rim_w=4 * s)
    out.append(g)
    nape = tube(spn[len(spn) // 6:], np.linspace(9 * s, 5 * s, len(spn) - len(spn) // 6))
    off = (8 * s if not flip else -8 * s)
    out.append(f'<g clip-path="{nc}"><path d="{catmull(nape)}" fill="#f4f4f1" transform="translate({off:.1f} 0)"/></g>')
    # head
    hx, hy = spn[-1]
    ang = math.atan2(spn[-1][1] - spn[-4][1], spn[-1][0] - spn[-4][0])
    head = ellipse_pts(hx, hy, 18 * s, 14 * s, 14, ang)
    g, _, hc = P.shaded(head, "#1c1c1f", "#4a4a4e", "#050505", ldir=(-0.5, -0.86))
    out.append(g)
    # red crown
    cr = (hx - math.sin(ang) * -6 * s, hy - 10 * s)
    out.append(f'<ellipse cx="{cr[0]:.1f}" cy="{cr[1]:.1f}" rx="{10 * s:.1f}" ry="{6 * s:.1f}" fill="{P.rad([(0, "#ff4a3a"), (1, "#b0140c")])}" transform="rotate({math.degrees(ang):.0f} {cr[0]:.1f} {cr[1]:.1f})"/>')
    # white cheek patch behind eye
    out.append(f'<ellipse cx="{hx - math.cos(ang) * 8 * s:.1f}" cy="{hy - math.sin(ang) * 8 * s + 3 * s:.1f}" rx="{8 * s:.1f}" ry="{5 * s:.1f}" fill="#eeeeea" opacity="0.9"/>')
    # beak
    bt = (hx + math.cos(ang) * 60 * s, hy + math.sin(ang) * 60 * s)
    bx0, by0 = hx + math.cos(ang) * 12 * s, hy + math.sin(ang) * 12 * s
    nx_, ny_ = -math.sin(ang), math.cos(ang)
    out.append(f'<path d="M{bx0 + nx_ * 6 * s:.1f} {by0 + ny_ * 6 * s:.1f} L{bt[0]:.1f} {bt[1]:.1f} L{bx0 - nx_ * 6 * s:.1f} {by0 - ny_ * 6 * s:.1f} Z" fill="{P.lin([(0, "#6f7266"), (1, "#c9c7a6")])}"/>')
    out.append(f'<circle cx="{hx + math.cos(ang) * 3 * s:.1f}" cy="{hy + math.sin(ang) * 3 * s - 2 * s:.1f}" r="{2.4 * s:.1f}" fill="#d9a43a"/><circle cx="{hx + math.cos(ang) * 3 * s:.1f}" cy="{hy + math.sin(ang) * 3 * s - 2 * s:.1f}" r="{1.2 * s:.1f}" fill="#000"/>')
    return "".join(out)


def rco():
    P = Plate("rco", seed=71)
    P.sky([(0, "#9fb3c4"), (0.45, "#e7d6c3"), (0.6, "#f6dfc4"), (1, "#d9d6cf")])
    P.add(P.glow(880, 300, 420, "#ffd9a8", 0.8))
    P.add(f'<circle cx="880" cy="300" r="46" fill="#ffe8c8"/>')
    P.ridge(430, 60, "#9aa1aa", seed=2, blur=6, octaves=3, op=0.7)
    # snowy marsh ground
    P.add(f'<path d="M-20 450 Q400 430 800 450 Q1000 460 1220 440 L1220 770 L-20 770 Z" fill="{P.lin([(0, "#e9e6e1"), (0.5, "#f5f3ef"), (1, "#c9ccd2")])}"/>')
    # icy water pools reflecting sun
    P.add(f'<ellipse cx="840" cy="520" rx="320" ry="30" fill="{P.lin([(0, "#e9c9a9"), (1, "#a8b5c2")])}" opacity="0.8" filter="{P.blur(2)}"/>')
    # reeds (dry, golden)
    P.grass(430, 520, 420, ["#b59b6b", "#c9ad7a", "#8f7650", "#d9c08e"], 50, 170, seed=3, lean=0.05, blur=2.2, wmin=1, wmax=2.6, x0=-20, x1=380)
    P.grass(430, 520, 300, ["#b59b6b", "#c9ad7a", "#8f7650", "#d9c08e"], 50, 170, seed=4, lean=-0.05, blur=2.2, wmin=1, wmax=2.6, x0=950, x1=1220)
    P.haze(380, 520, "#fbe9d6", 0.6)
    # snow texture
    sn = []
    rng = random.Random(5)
    for i in range(300):
        y = rng.uniform(480, 760)
        sn.append(f'<ellipse cx="{rng.uniform(0, 1200):.0f}" cy="{y:.0f}" rx="{rng.uniform(10, 60):.0f}" ry="{rng.uniform(1, 4):.1f}" fill="{rng.choice(["#ffffff", "#d7dbe2", "#c6ccd6"])}" opacity="{rng.uniform(0.2, 0.6):.2f}"/>')
    P.add(f'<g filter="{P.blur(1.2)}">' + "".join(sn) + "</g>")
    P.add(P.shadow(400, 690, 170, 18, 0.35, 10, "#4b5568"))
    P.add(P.shadow(860, 680, 150, 16, 0.35, 10, "#4b5568"))
    P.add(crane(P, 840, 680, 0.88, "bow", seed=3))
    P.add(crane(P, 380, 690, 0.95, "dance", seed=2, flip=True))
    # snow flakes floating
    P.bokeh(40, ["#ffffff"], 1.5, 4, (0, 0, 1200, 700), op=(0.4, 0.8), seed=7, blur=0.6)
    P.finish("Grus japonensis", 5, grade=("#ffd0a0", 0.12, "soft-light"), vignette=0.45)
    return P


# ================================================================= fairy-wren
def wren(P, ox, oy, s, male=True, seed=1, singing=False, flip=False):
    X = lambda pts: T(pts, ox, oy, s, flip)
    out = []
    # tail (long, cocked upward)
    tb = X([(40, -40)])[0]
    tl = []
    tc = "#22346e" if male else "#6f7b92"
    for k in range(5):
        a = (-1.25 + k * 0.06) if not flip else (math.pi + 1.25 - k * 0.06)
        L = (150 - abs(k - 2) * 8) * s
        tl.append(feather(P, tb, (tb[0] + math.cos(a) * L, tb[1] + math.sin(a) * L), 9 * s, tc, "#0c1022", "#9fb1d8", 0.25))
    out.append("".join(tl))
    body = X([(-38, -62), (-10, -86), (30, -84), (60, -60), (66, -30), (44, -4), (0, 6), (-34, -10), (-48, -36)])
    belly_c = ("#e9e6df", "#ffffff", "#a9a6a0") if male else ("#e4d8c4", "#f6efe2", "#a89a84")
    g, _, bc = P.shaded(body, *belly_c, ldir=(-0.55 if not flip else 0.55, -0.83), rim="#fff7e8", rim_w=4 * s)
    out.append(g)
    # back/mantle
    mant = X([(-24, -78), (10, -92), (48, -78), (70, -50), (40, -48), (0, -58)])
    mcol = ("#2a5fd0", "#7fc1ff", "#14327a") if male else ("#8b6a48", "#b8946c", "#4d3826")
    out.append(f'<g clip-path="{bc}"><path d="{catmull(mant)}" fill="{P.lin([(0, mcol[1]), (0.5, mcol[0]), (1, mcol[2])], 0, 0, 1, 1)}"/></g>')
    # wing (brown)
    wing = X([(-8, -60), (30, -66), (68, -46), (78, -24), (40, -22), (4, -36)])
    g, _, wc = P.shaded(wing, "#8a6a4c", "#c09b72", "#3f2c1c", ldir=(-0.55, -0.83))
    out.append(g)
    out.append(P.strokes(wing, int(160 * s), lambda x, y: 0.3 if not flip else 2.8, length=(6 * s, 14 * s), width=(0.5, 1.1), colors=("#3a2818", "#b08a62", "#6e5136"), op=(0.3, 0.7), clip=wc, seed=seed + 1))
    out.append(P.strokes(body, int(380 * s), lambda x, y: 1.4, length=(3 * s, 8 * s), width=(0.4, 0.9), colors=(belly_c[1], belly_c[0], belly_c[2]), op=(0.2, 0.55), clip=bc, seed=seed + 2))
    # head
    hc = X([(-40, -88)])[0]
    head = ellipse_pts(hc[0], hc[1], 26 * s, 24 * s, 16)
    hcol = ("#3d86ff", "#a9dcff", "#1a3e8c") if male else ("#8a6a4a", "#b99574", "#4f3a28")
    g, _, hcl = P.shaded(head, *hcol, ldir=(-0.55, -0.83), rim="#e6f4ff" if male else "#fff2e0", rim_w=3.5 * s)
    out.append(g)
    if male:
        # black eye-stripe & nape band, black throat
        sgn = -1 if not flip else 1
        out.append(f'<g clip-path="{hcl}"><path d="M{hc[0] + sgn * 34 * s:.1f} {hc[1] - 2 * s:.1f} Q{hc[0]:.1f} {hc[1] - 6 * s:.1f} {hc[0] - sgn * 34 * s:.1f} {hc[1] + 4 * s:.1f} L{hc[0] - sgn * 34 * s:.1f} {hc[1] + 12 * s:.1f} Q{hc[0]:.1f} {hc[1] + 4 * s:.1f} {hc[0] + sgn * 34 * s:.1f} {hc[1] + 6 * s:.1f} Z" fill="#0b0f1d"/></g>')
        out.append(f'<g clip-path="{bc}"><path d="{catmull(X([(-50, -70), (-20, -74), (-4, -52), (-30, -40), (-50, -48)]))}" fill="#0c1020"/></g>')
        # ear-coverts bright cyan
        ec = X([(-32, -95)])[0]
        out.append(f'<ellipse cx="{ec[0]:.1f}" cy="{ec[1]:.1f}" rx="{10 * s:.1f}" ry="{8 * s:.1f}" fill="#8fe6ff" opacity="0.9"/>')
    else:
        ec = X([(-54, -90)])[0]
        out.append(f'<ellipse cx="{ec[0]:.1f}" cy="{ec[1]:.1f}" rx="{12 * s:.1f}" ry="{8 * s:.1f}" fill="#d0753e" opacity="0.85"/>')
    out.append(P.strokes(head, int(180 * s), lambda x, y: math.atan2(y - hc[1], x - hc[0]) + 1.4, length=(3 * s, 6 * s), width=(0.4, 0.8), colors=(hcol[1], hcol[0], hcol[2]), op=(0.2, 0.5), clip=hcl, seed=seed + 3))
    e = X([(-52, -91)])[0]
    out.append(P.eye(e[0], e[1], 5 * s, iris="#160d08", pupil="#000"))
    # beak
    if singing:
        bk = X([(-62, -92), (-86, -102), (-66, -88), (-86, -80), (-62, -84)])
    else:
        bk = X([(-62, -93), (-84, -89), (-62, -83)])
    out.append(f'<path d="{catmull(bk) if singing else "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in bk) + " Z"}" fill="#141414"/>')
    # legs
    for dx in (-6, 12):
        p = X([(dx, 2), (dx - 4, 26)])
        out.append(P.path(f"M{p[0][0]:.1f} {p[0][1]:.1f} L{p[1][0]:.1f} {p[1][1]:.1f}", stroke="#4a3a2e", sw=2.4 * s))
    return "".join(out)


def woodland(P, seed=1, warm=True):
    P.sky([(0, "#c7d6b0" if warm else "#b7d0c4"), (0.6, "#e7d9a8" if warm else "#d6e3cf"), (1, "#a8b98a")])
    P.bokeh(26, ["#f8e7a8", "#fff6d0", "#e8f2c8"], 30, 80, (0, 0, 1200, 750), op=(0.12, 0.35), seed=seed, blur=10)
    P.bokeh(30, ["#6f8f4e", "#4d6b35", "#8fae5e"], 40, 120, (0, 0, 1200, 750), op=(0.3, 0.6), seed=seed + 1, blur=22)
    P.bokeh(24, ["#fff5c8", "#ffffff"], 8, 22, (0, 0, 1200, 750), op=(0.25, 0.55), seed=seed + 2, blur=5)


def branch(P, ctrl, w0, w1, seed=1, tone=("#6b5440", "#a8875f", "#2a1d12")):
    spn = smooth_spine(ctrl, 60)
    outl = tube(spn, np.linspace(w0, w1, len(spn)))
    g, d, c = P.shaded(outl, *tone, ldir=(-0.5, -0.86), rim="#f6e6c2", rim_w=4, tex=P.texture(0.4, 4, 0.55, seed=seed))
    P.add(g)
    P.add(P.strokes(outl, 260, lambda x, y: math.atan2(spn[-1][1] - spn[0][1], spn[-1][0] - spn[0][0]), length=(10, 30), width=(0.6, 1.6), colors=("#2a1d12", "#3d2c1d", "#c3a27a"), op=(0.25, 0.6), bend=0.05, clip=c, seed=seed))
    return spn


def sfwoa():
    P = Plate("sfwoa", seed=81)
    woodland(P, seed=3)
    branch(P, [(-40, 560), (300, 520), (700, 540), (1000, 500), (1240, 470)], 16, 9, seed=2)
    # twigs & eucalyptus leaves
    rng = random.Random(4)
    lv = []
    for (x, y) in [(980, 500), (1080, 482), (160, 540), (60, 552)]:
        for k in range(5):
            a = rng.uniform(-2.6, -0.4)
            L = rng.uniform(60, 110)
            pts = [(x, y), (x + math.cos(a) * L * 0.5 - math.sin(a) * 10, y + math.sin(a) * L * 0.5 + math.cos(a) * 10), (x + math.cos(a) * L, y + math.sin(a) * L), (x + math.cos(a) * L * 0.5 + math.sin(a) * 8, y + math.sin(a) * L * 0.5 - math.cos(a) * 8)]
            lv.append(f'<path d="{catmull(pts)}" fill="{rng.choice(["#6f8f6a", "#7e9c74", "#5d7a5a"])}" opacity="0.95"/>')
            lv.append(f'<path d="M{x} {y} L{x + math.cos(a) * L:.1f} {y + math.sin(a) * L:.1f}" stroke="#cfd9b8" stroke-width="0.8" opacity="0.5"/>')
    P.add(f'<g filter="{P.blur(1.2)}">' + "".join(lv) + "</g>")
    P.add(wren(P, 470, 520, 1.6, male=False, seed=5, flip=True))
    P.add(wren(P, 760, 534, 1.75, male=True, seed=6))
    P.finish("Malurus cyaneus · breeding pair", 7, grade=("#ffe0a0", 0.1, "soft-light"), vignette=0.45)
    return P


def isfoa():
    P = Plate("isfoa", seed=82)
    woodland(P, seed=9, warm=False)
    # golden wattle blossoms
    rng = random.Random(10)
    spn = branch(P, [(1240, 610), (900, 560), (600, 545), (350, 500), (120, 420)], 15, 7, seed=4, tone=("#5f4a3a", "#9a7a5c", "#241811"))
    wt = []
    for i in range(160):
        x = rng.uniform(0, 1200); y = rng.uniform(0, 750)
        if 420 < x < 760 and 300 < y < 560:
            continue
        r = rng.uniform(5, 11)
        wt.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="{P.rad([(0, "#fff4a0"), (0.6, "#f2c826"), (1, "#c79410")])}"/>')
    P.add(f'<g filter="{P.blur(3.5)}" opacity="0.85">' + "".join(wt) + "</g>")
    wt2 = []
    for i in range(40):
        k = rng.randint(5, len(spn) - 5)
        x, y = spn[k]
        if 470 < x < 700:
            continue
        for j in range(4):
            wt2.append(f'<circle cx="{x + rng.uniform(-40, 40):.0f}" cy="{y - rng.uniform(10, 60):.0f}" r="{rng.uniform(6, 10):.1f}" fill="{P.rad([(0, "#fff7b0"), (0.6, "#f4ce2e"), (1, "#c1900e")])}"/>')
    P.add(f'<g filter="{P.rough(2, 0.6, 1, 3)}">' + "".join(wt2) + "</g>")
    P.add(wren(P, 600, 540, 2.0, male=True, seed=12, singing=True))
    P.finish("Malurus cyaneus · enhanced variant", 3, grade=("#bfe0ff", 0.08, "soft-light"), vignette=0.45)
    return P


# ===================================================================== parrot
def parrot():
    P = Plate("parrot", seed=91)
    P.sky([(0, "#2f5a3a"), (0.5, "#4f7b4a"), (1, "#20402a")])
    P.bokeh(30, ["#9fcf7a", "#cfe9a0", "#6fa65a"], 30, 110, (0, 0, 1200, 750), op=(0.15, 0.4), seed=2, blur=24)
    P.bokeh(20, ["#fff6c8", "#e9f7c0"], 10, 30, (0, 0, 1200, 750), op=(0.2, 0.5), seed=3, blur=6)
    spn = branch(P, [(-40, 600), (300, 575), (650, 590), (1000, 560), (1240, 540)], 26, 16, seed=5, tone=("#6a5a48", "#a99278", "#2c2218"))
    ox, oy, s = 600, 590, 1.0
    X = lambda pts: T(pts, ox, oy, s)
    # tail: long maroon, hanging down-right
    tb = X([(40, -40)])[0]
    tl = []
    for k in range(6):
        a = 1.15 + k * 0.05
        L = 250 - abs(k - 2.5) * 12
        tl.append(feather(P, tb, (tb[0] + math.cos(a) * L, tb[1] + math.sin(a) * L), 14, "#8a2a2a", "#3a0d0d", "#e0a0a0", 0.25))
    P.add("".join(tl))
    body = X([(-60, -250), (-20, -290), (40, -280), (80, -220), (90, -140), (70, -60), (20, -10), (-30, -30), (-70, -100), (-80, -180)])
    g, _, bc = P.shaded(body, "#4f9a3a", "#9fdc6a", "#1f4a1c", ldir=(-0.55, -0.83), rim="#e6ffb8", rim_w=6)
    P.add(g)
    # scalloped grey-buff breast
    breast = X([(-78, -190), (-56, -232), (-14, -240), (10, -200), (12, -140), (-20, -110), (-62, -120)])
    P.add(f'<g clip-path="{bc}"><path d="{catmull(breast)}" fill="{P.lin([(0, "#c9c2a5"), (1, "#8f8a72")])}"/></g>')
    sc = []
    for r_ in range(7):
        for c_ in range(6):
            x, y = X([(-70 + c_ * 14 + (r_ % 2) * 7, -226 + r_ * 16)])[0]
            sc.append(f'<path d="M{x - 7:.1f} {y:.1f} q7 7 14 0" stroke="#4a463a" stroke-width="1.4" fill="none" opacity="0.7"/>')
    P.add(f'<g clip-path="{bc}">' + "".join(sc) + "</g>")
    # maroon belly patch
    bel = X([(-62, -110), (-20, -112), (10, -90), (-10, -50), (-50, -60)])
    P.add(f'<g clip-path="{bc}"><path d="{catmull(bel)}" fill="#8e2b2b" filter="{P.blur(3)}"/></g>')
    P.add(P.strokes(body, 900, lambda x, y: 1.6, length=(5, 12), width=(0.5, 1.1), colors=("#bff08a", "#5aa840", "#2f6a26", "#d9e9b0"), op=(0.2, 0.5), clip=bc, seed=6))
    # wing with blue primaries
    wing = X([(0, -250), (50, -260), (90, -200), (100, -110), (80, -40), (50, -60), (30, -130), (10, -200)])
    g, _, wc = P.shaded(wing, "#3f8f34", "#86cf5c", "#163d16", ldir=(-0.55, -0.83), rim="#d8ffaa", rim_w=4)
    P.add(g)
    pr = []
    for k in range(7):
        b = X([(40 + k * 5, -150 + k * 14)])[0]
        tip = X([(70 + k * 3, -40 + k * 6)])[0]
        pr.append(feather(P, b, tip, 10, "#2f5fbf", "#10224d", "#9fc0ff", 0.3))
    P.add(f'<g clip-path="{wc}">' + "".join(pr) + "</g>")
    cov = []
    for r_ in range(5):
        for c_ in range(4):
            x, y = X([(14 + c_ * 16 + r_ * 4, -230 + r_ * 22)])[0]
            cov.append(f'<path d="M{x - 9:.1f} {y:.1f} q9 9 18 0" stroke="#1f5a1c" stroke-width="1.3" fill="none" opacity="0.6"/>')
    P.add(f'<g clip-path="{wc}">' + "".join(cov) + "</g>")
    # head
    hc = X([(-40, -300)])[0]
    head = ellipse_pts(hc[0], hc[1], 52, 48, 16)
    g, _, hcl = P.shaded(head, "#5b5650", "#8f877c", "#24211e", ldir=(-0.55, -0.83), rim="#e6e0d0", rim_w=4)
    P.add(g)
    # green cheek patch
    ch = [(hc[0] - 46, hc[1] + 2), (hc[0] - 20, hc[1] - 12), (hc[0] + 14, hc[1] + 2), (hc[0] + 10, hc[1] + 36), (hc[0] - 30, hc[1] + 40)]
    P.add(f'<g clip-path="{hcl}"><path d="{catmull(ch)}" fill="{P.lin([(0, "#8fd65a"), (1, "#3f8f34")])}"/></g>')
    P.add(P.strokes(head, 400, lambda x, y: math.atan2(y - hc[1], x - hc[0]) + 1.5, length=(3, 8), width=(0.4, 0.9), colors=("#a59c8e", "#3c3833", "#b9e890"), op=(0.2, 0.5), clip=hcl, seed=7))
    # eye with white bare ring
    ex, ey = hc[0] - 22, hc[1] - 10
    P.add(f'<circle cx="{ex}" cy="{ey}" r="13" fill="#f2efe8"/>')
    P.add(P.eye(ex, ey, 8, iris="#3a2a20", pupil="#050302", pupil_r=0.6))
    # hooked beak
    beak = [(hc[0] - 46, hc[1] - 18), (hc[0] - 72, hc[1] - 12), (hc[0] - 84, hc[1] + 10), (hc[0] - 78, hc[1] + 30), (hc[0] - 70, hc[1] + 18), (hc[0] - 52, hc[1] + 16)]
    g, _, _ = P.shaded(beak, "#3a3634", "#8a8480", "#0d0c0b", ldir=(-0.55, -0.83), rim="#cfcac4", rim_w=3)
    P.add(g)
    P.add(f'<path d="M{hc[0] - 52} {hc[1] + 14} Q{hc[0] - 66} {hc[1] + 30} {hc[0] - 54} {hc[1] + 32} Z" fill="#2a2725"/>')
    # feet gripping (zygodactyl)
    for dx in (-30, 20):
        x, y = X([(dx, -14)])[0]
        P.add(P.path(f"M{x} {y} q-10 18 -22 26 M{x} {y} q4 20 0 30 M{x} {y} q12 16 20 24", stroke="#6f6a66", sw=7, extra='stroke-linecap="round"'))
    P.finish("Pyrrhura molinae", 18, grade=("#d0ff9a", 0.06, "soft-light"), vignette=0.55)
    return P


PLATES = {"sboa": sboa, "mesboa": mesboa, "bka": bka, "rco": rco, "sfwoa": sfwoa, "isfoa": isfoa, "parrot": parrot}
