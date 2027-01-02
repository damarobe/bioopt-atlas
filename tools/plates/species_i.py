"""Plates, batch 6: painted wolves (PWO), sunn pest on wheat (SPO), crisscross moss (CCMGO), parakeet flock (CL-PO)."""
import math
import random
from paint import catmull, ellipse_pts, f1, Plate
from species_b import savanna
from species_d import seg, jleg, antenna
from species_g import songbird
from species_h import mgo as _mgo


# ---------------------------------------------------------------- painted wolf
def wolf(P, ox, oy, s, flip=False, seed=1, head_down=0.0, gait=0.0):
    X = lambda pts: [(ox + (-x if flip else x) * s, oy + y * s) for x, y in pts]
    r = random.Random(seed)
    out = []
    # far legs
    for lx, ph in ((-50, 0.6), (60, -0.4)):
        sw = 14 * math.sin(gait + ph)
        p = X([(lx, -40), (lx + sw * 0.5, 10), (lx + sw, 52)])
        out.append(P.path(f"M{f1(p[0][0])} {f1(p[0][1])} Q{f1(p[1][0])} {f1(p[1][1])} {f1(p[2][0])} {f1(p[2][1])}", stroke="#2a1e14", sw=9 * s, extra='stroke-linecap="round"'))
    body = X([(-80, -50), (-40, -70), (30, -68), (80, -60), (96, -36), (80, -14), (20, -16), (-40, -12), (-84, -22)])
    g, _, bc = P.shaded(body, "#7a5a32", "#c8a060", "#2a1c10", ldir=(-0.5, -0.86), rim="#ffe8b8", rim_w=3 * s)
    out.append(g)
    # mottled coat: black, tan and white blotches
    bl = []
    for k in range(34):
        cx, cy = r.uniform(-90, 100), r.uniform(-72, -10)
        p = X([(cx, cy)])[0]
        col = r.choice(["#14100a", "#14100a", "#e8d8b0", "#a07838", "#f4ecd8"])
        bl.append(f'<ellipse cx="{f1(p[0])}" cy="{f1(p[1])}" rx="{f1(r.uniform(6, 16) * s)}" ry="{f1(r.uniform(4, 10) * s)}" fill="{col}" opacity="0.85" transform="rotate({r.uniform(-40, 40):.0f} {f1(p[0])} {f1(p[1])})"/>')
    out.append(f'<g clip-path="{bc}" filter="{P.blur(1.2)}">' + "".join(bl) + "</g>")
    out.append(P.strokes(body, int(500 * s), lambda x_, y_: 0.2 if not flip else 2.9, length=(3 * s, 8 * s), width=(0.4, 0.9), colors=("#2a1c10", "#c8a060", "#f0e0c0"), op=(0.15, 0.4), clip=bc, seed=seed + 3))
    # tail with white tip
    t0 = X([(90, -50)])[0]; t1 = X([(130, -20)])[0]; t2 = X([(140, 14)])[0]
    out.append(P.path(f"M{f1(t0[0])} {f1(t0[1])} Q{f1(t1[0])} {f1(t1[1])} {f1(t2[0])} {f1(t2[1])}", stroke="#2a1e14", sw=9 * s, extra='stroke-linecap="round"'))
    out.append(f'<circle cx="{f1(t2[0])}" cy="{f1(t2[1])}" r="{f1(7 * s)}" fill="#f4f0e4"/>')
    # near legs
    for lx, ph in ((-70, 0.0), (70, 1.2)):
        sw = 14 * math.sin(gait + ph)
        p = X([(lx, -30), (lx + sw * 0.5, 12), (lx + sw, 54)])
        out.append(P.path(f"M{f1(p[0][0])} {f1(p[0][1])} Q{f1(p[1][0])} {f1(p[1][1])} {f1(p[2][0])} {f1(p[2][1])}", stroke="#4a3420", sw=11 * s, extra='stroke-linecap="round"'))
        out.append(P.path(f"M{f1(p[1][0])} {f1(p[1][1])} L{f1(p[2][0])} {f1(p[2][1])}", stroke="#e8d8b0", sw=5 * s, op=0.6))
    # head: dark muzzle, round ears
    hy = -70 + 26 * head_down
    head = X([(-80, hy - 14), (-104, hy - 22), (-124, hy - 12), (-142, hy + 2), (-142, hy + 14), (-118, hy + 20), (-90, hy + 18), (-74, hy + 8)])
    g, _, hc = P.shaded(head, "#6a4a28", "#b08a50", "#1a120a", ldir=(-0.5, -0.86))
    out.append(g)
    mz = X([(-124, hy - 6), (-142, hy + 2), (-142, hy + 14), (-120, hy + 16), (-114, hy + 4)])
    out.append(f'<path d="{catmull(mz)}" fill="#0e0a06"/>')
    for ex in (-98, -86):
        e = X([(ex, hy - 18)])
        el = ellipse_pts(e[0][0], e[0][1] - 9 * s, 8 * s, 11 * s, 14)
        g, _, _ = P.shaded(el, "#2a1e14", "#5a4430", "#0a0604")
        out.append(g)
    ey = X([(-112, hy - 8)])[0]
    out.append(P.eye(ey[0], ey[1], 3.2 * s, iris="#3a2410", pupil="#000"))
    return "".join(out)


def pwo():
    P = Plate("pwo", seed=50)
    savanna(P, seed=5, sun=(980, 200), horizon=430)
    P.grass(430, 760, 900, ["#c8a860", "#a08840", "#e0c880", "#806830"], 20, 70, seed=6, blur=0.8)
    pack = [(620, 560, 1.7, False, 0.0, 0.3), (380, 600, 1.4, False, 0.2, 1.3), (860, 590, 1.3, True, 0.0, 2.1),
            (240, 520, 0.9, False, 0.4, 0.8), (1020, 520, 0.85, True, 0.0, 2.6), (500, 500, 0.8, False, 0.5, 1.9)]
    for k, (x, y, s, fl, hd, gt) in enumerate(sorted(pack, key=lambda p: p[1])):
        P.add(P.shadow(x, y + 56 * s, 110 * s, 10 * s, op=0.35, sd=6))
        bl = 0 if s > 1.2 else 1.2
        svg = wolf(P, x, y, s, flip=fl, seed=10 + k, head_down=hd, gait=gt)
        P.add((f'<g filter="{P.blur(bl)}">' if bl else "<g>") + svg + "</g>")
    P.grass(700, 770, 260, ["#b89850", "#d8c070", "#8a7038"], 30, 90, seed=8, blur=2.2)
    P.finish("Lycaon pictus · the pack rally before a hunt", 50, grade=("#ffd8a0", 0.10, "soft-light"), vignette=0.5)
    return P


# ---------------------------------------------------------------- sunn pest on a wheat ear
def wheat_ear(P, x, y, s, a=-0.2, seed=1, blur=0):
    r = random.Random(seed)
    out = []
    stem_end = (x - math.sin(a) * 300 * s, y + math.cos(a) * 300 * s)
    out.append(P.path(f"M{f1(stem_end[0])} {f1(stem_end[1] + 400)} L{f1(stem_end[0])} {f1(stem_end[1])} Q{f1(x)} {f1((y + stem_end[1]) / 2)} {f1(x)} {f1(y)}", stroke="#c8a050", sw=6 * s))
    for k in range(16):
        u = k / 15
        cx = x + math.sin(a) * (-u * 220 * s); cy = y - math.cos(a) * (u * 220 * s)
        for side in (-1, 1):
            gx = cx + side * 14 * s * (1 - 0.3 * u); gy = cy + 6 * s
            pts = ellipse_pts(gx, gy, 9 * s, 16 * s, 12, a + side * 0.35)
            g, _, _ = P.shaded(pts, "#d8b060", "#f8e0a0", "#8a6020", ldir=(-0.5, -0.86))
            out.append(g)
            aw = (gx + side * 30 * s, gy - 80 * s)
            out.append(P.path(f"M{f1(gx)} {f1(gy - 10 * s)} L{f1(aw[0])} {f1(aw[1])}", stroke="#e8c880", sw=1.2, op=0.8))
    svg = "".join(out)
    P.add((f'<g filter="{P.blur(blur)}">' if blur else "<g>") + svg + "</g>")


def shieldbug(P, x, y, s, a=0.0, seed=1):
    T = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * s, y + (u * math.sin(a) + v * math.cos(a)) * s)
    for side in (-1, 1):
        for k, (u, fx) in enumerate([(8, 1.0), (0, 0.2), (-8, -0.8)]):
            jleg(P, [T(u, side * 8), T(u + fx * 6, side * 22), T(u + fx * 14, side * 34)], 2.6 * s, 1.2 * s, "#5a3a1a")
    for side in (-1, 1):
        antenna(P, [T(24, side * 3), T(32, side * 10), T(42, side * 16)], 1.4 * s, "#4a2e14")
    shield = [T(22, 0), T(14, -16), T(-6, -20), T(-26, -14), T(-34, 0), T(-26, 14), T(-6, 20), T(14, 16)]
    g, _, sc = P.shaded(shield, "#8a6a3a", "#d0b078", "#3a2810", ldir=(-0.5, -0.86), rim="#fff0c8", rim_w=2.5)
    P.add(g)
    r = random.Random(seed)
    P.add(f'<g clip-path="{sc}">' + "".join(f'<circle cx="{f1(T(r.uniform(-30, 20), r.uniform(-18, 18))[0])}" cy="{f1(T(r.uniform(-30, 20), r.uniform(-18, 18))[1])}" r="{r.uniform(0.6, 1.6) * s:.1f}" fill="#3a2810" opacity="0.6"/>' for _ in range(80)) + "</g>")
    scut = [T(8, 0), T(-2, -9), T(-26, -4), T(-30, 0), T(-26, 4), T(-2, 9)]
    P.add(f'<path d="{catmull(scut)}" fill="#a08048" opacity="0.8"/>')
    seg(P, *T(24, 0), 7 * s, 9 * s, a, "#7a5a2a", "#c0a068", "#2a1a08", sheen=0.35, seed=seed)
    for side in (-1, 1):
        e = T(28, side * 6); P.add(f'<circle cx="{f1(e[0])}" cy="{f1(e[1])}" r="{f1(1.8 * s)}" fill="#3a1a0a"/>')


def spo():
    P = Plate("spo", seed=51)
    P.sky([(0, "#8ab4d8"), (0.5, "#e0e8d8"), (1, "#c8a860")])
    P.add(P.glow(980, 140, 560, "#fff8e0", 0.8))
    P.ridge(330, 80, "#8a98a0", seed=3, blur=6)
    P.add(f'<rect x="0" y="360" width="1200" height="400" fill="{P.lin([(0, "#d8b860"), (1, "#a08030")])}"/>')
    r = random.Random(4)
    for k in range(70):
        wheat_ear(P, r.uniform(-20, 1220), r.uniform(380, 520), r.uniform(0.25, 0.45), a=r.uniform(-0.3, 0.1), seed=k, blur=3)
    for k in range(10):
        wheat_ear(P, r.uniform(-20, 1220), r.uniform(560, 700), r.uniform(0.6, 0.9), a=r.uniform(-0.3, 0.1), seed=100 + k, blur=1.2)
    wheat_ear(P, 640, 520, 1.6, a=-0.15, seed=7)
    shieldbug(P, 600, 380, 3.2, a=-1.7, seed=9)
    # migrants arriving on the wind
    for k, (x, y, s) in enumerate([(960, 160, 0.9), (1060, 230, 0.7), (880, 260, 0.6)]):
        P.add(f'<g filter="{P.blur(1.5)}">'); shieldbug(P, x, y, s, a=2.6, seed=20 + k); P.add("</g>")
    P.add(P.path("M1140 120 C 1000 180 900 220 760 300", stroke="#ffffff", sw=1.6, op=0.4, extra='stroke-dasharray="4 8"'))
    P.finish("Eurygaster integriceps · on a wheat ear", 51, grade=("#ffe8b0", 0.10, "soft-light"), vignette=0.45)
    return P


# ---------------------------------------------------------------- CCMGO: reuse the moss scene with a different seed and crop
def ccmgo():
    return _mgo(name="ccmgo", no=52, cap="Bryophyta · neighbouring cushions intergrowing", sd=7, warm=True)


def clpo():
    P = Plate("clpo", seed=53)
    P.sky([(0, "#7aa8c8"), (0.5, "#c8dcc0"), (1, "#3a5a2a")])
    P.add(P.glow(300, 100, 560, "#fff8e0", 0.7))
    P.canopy(380, "#3a5a28", n=60, rmin=40, rmax=120, seed=3, blur=12, op=0.85)
    P.add(P.path("M-20 520 C 300 480 700 500 1220 450", stroke="#5a3a1e", sw=26))
    P.add(P.path("M-20 520 C 300 480 700 500 1220 450", stroke="#8a6040", sw=8, op=0.5))
    G = dict(body=("#3a8a3a", "#78c860", "#145014"), belly=("#a8c878", "#d0e8a0", "#6a8a40"), wingc=("#2a7a3a", "#5ab060", "#0e3a14"),
             head=("#5a4a3a", "#8a7a6a", "#2a2018"), tail=("#a83020", "#401008"), beak=("#2a2a2a", 16, 12), eye_iris="#2a1a10", legs="#5a5a5a")
    birds = [(240, 470, 1.4, False, 0), (470, 470, 1.6, True, -6), (720, 460, 1.4, False, 8), (960, 440, 1.3, True, 0)]
    for k, (x, y, s, fl, pose) in enumerate(birds):
        P.add(songbird(P, x, y, s, tail_len=150, tail_angle=1.25, flip=fl, seed=30 + k, pose=pose, **G))
    # one bird learning from a neighbour (dotted line)
    P.add(P.path("M500 330 Q 600 300 690 330", stroke="#ffffff", sw=2, op=0.6, extra='stroke-dasharray="4 6"'))
    P.finish("Pyrrhura molinae · flock-mates learning from each other", 53, grade=("#e8ffd0", 0.08, "soft-light"), vignette=0.45)
    return P


PLATES = {"pwo": pwo, "spo": spo, "ccmgo": ccmgo, "clpo": clpo}
