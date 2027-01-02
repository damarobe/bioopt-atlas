"""Plates, batch 9: grey wolves (GWO), a humpback whale bubble net (WOA), a salp chain (SSA), a slime-mould network (SMA),
Harris's hawks over the desert (HHO) and hungry songbirds competing for seed (HGS)."""
import math
import random
from paint import Plate, catmull, ellipse_pts, f1
from species_k import coyote
from species_h import flyer, R
from species_g import songbird

GREY = dict(body=("#8a8a8e", "#d8d8dc", "#2e2e34"), saddle="#2a2a2e", tail="#6a6a70", leg="#a8a8ae", farleg="#4a4a50", head=("#9a9aa0", "#e8e8ec", "#34343a"))


def gwo():
    P = Plate("gwo", seed=64)
    P.sky([(0, "#1a2a4a"), (0.45, "#5a6a8a"), (0.62, "#b8b0c0"), (1, "#2a3040")])
    P.add(P.glow(880, 380, 300, "#ffe0c0", 0.4))
    P.canopy(380, "#1e2a34", n=60, rmin=20, rmax=60, seed=3, blur=3, op=0.8)
    r = random.Random(4)
    for _ in range(26):    # conifers
        x, h = r.uniform(-20, 1220), r.uniform(120, 260); y = 470
        P.add(f'<path d="M{x:.0f} {y - h:.0f} L{x - h * 0.22:.0f} {y:.0f} L{x + h * 0.22:.0f} {y:.0f} Z" fill="#1a242c" opacity="{r.uniform(0.6, 0.95):.2f}" filter="{P.blur(1.5)}"/>')
    P.rect_fill(P.lin([(0, "#d8e0ec"), (1, "#8a98b0")]), y=470, h=290)
    P.add(f'<g opacity="0.5">' + "".join(f'<ellipse cx="{r.uniform(0, 1200):.0f}" cy="{r.uniform(480, 760):.0f}" rx="{r.uniform(40, 140):.0f}" ry="{r.uniform(3, 8):.0f}" fill="#ffffff"/>' for _ in range(30)) + "</g>")
    pack = [(620, 600, 1.6, False, 0.9, 0.3), (330, 640, 1.3, False, 0.2, 1.2), (900, 640, 1.35, True, 0.3, 2.0), (180, 560, 0.8, False, 0.5, 0.7)]
    for k, (x, y, s, fl, hu, gt) in enumerate(sorted(pack, key=lambda p: p[1])):
        P.add(P.shadow(x, y + 56 * s, 100 * s, 9 * s, op=0.3, sd=6))
        svg = coyote(P, x, y, s, flip=fl, seed=20 + k, head_up=hu, gait=gt, pal=GREY)
        P.add((f'<g filter="{P.blur(1.2)}">' if s < 1 else "<g>") + svg + "</g>")
    P.add(f'<g opacity="0.7" filter="{P.blur(0.6)}">' + "".join(f'<circle cx="{r.uniform(0, 1200):.0f}" cy="{r.uniform(0, 760):.0f}" r="{r.uniform(1, 3):.1f}" fill="#ffffff"/>' for _ in range(160)) + "</g>")
    P.finish("Canis lupus · alpha, beta and delta lead the pack", 64, grade=("#dce8ff", 0.10, "soft-light"), vignette=0.55)
    return P


def humpback(P, x, y, s, a=0.0):
    X = lambda pts: [R(u, v, x, y, s, a) for u, v in pts]
    out = []
    for side in (1, -1):    # long pectoral fins
        p = X([(-40, side * 24), (10, side * 150), (40, side * 170), (30, side * 120), (-10, side * 30)])
        g, _, _ = P.shaded(p, "#2a3440", "#8a98a8", "#0a1018", ldir=(0.2, -0.95), rim="#d8e4f0", rim_w=2)
        out.append(g)
    flukes = X([(200, 0), (250, -70), (270, -60), (235, 0), (270, 60), (250, 70)])
    g, _, _ = P.shaded(flukes, "#242c36", "#6a7888", "#0a0e14", ldir=(0.2, -0.95)); out.append(g)
    body = X([(-170, 0), (-150, -40), (-80, -56), (40, -46), (160, -20), (210, 0), (160, 20), (40, 46), (-80, 56), (-150, 40)])
    g, _, bc = P.shaded(body, "#2a323c", "#7a8898", "#080c12", ldir=(0.2, -0.95), rim="#c8d8e8", rim_w=3)
    out.append(g)
    grooves = "".join(f'<path d="M{f1(X([(-160 + 8 * k, 6)])[0][0])} {f1(X([(-160 + 8 * k, 6)])[0][1])} Q{f1(X([(-80, 30 + k * 3)])[0][0])} {f1(X([(-80, 30 + k * 3)])[0][1])} {f1(X([(20, 44)])[0][0])} {f1(X([(20, 44)])[0][1])}" stroke="#d8e0e8" stroke-width="1.2" fill="none" opacity="0.35"/>' for k in range(6))
    out.append(f'<g clip-path="{bc}">{grooves}</g>')
    for k in range(9):      # tubercles on the head
        c = X([(-150 + 12 * k, -26 + 4 * math.sin(k))])[0]
        out.append(f'<circle cx="{f1(c[0])}" cy="{f1(c[1])}" r="{f1(3 * s)}" fill="#1a2028" opacity="0.8"/>')
    e = X([(-96, 20)])[0]
    out.append(P.eye(e[0], e[1], 3 * s, iris="#1a1a1a"))
    return "".join(out)


def woa():
    P = Plate("woa", seed=65)
    P.sky([(0, "#8ad0e8"), (0.25, "#2a7aa0"), (0.7, "#0a3050"), (1, "#041420")])
    P.light_rays(600, -80, 11, 1.2, 900, "#e8f8ff", op=0.16, seed=3)
    r = random.Random(4)
    # bubble net: a rising spiral of bubbles
    bub = []
    for k in range(700):
        th = k * 0.06; rad = 60 + 330 * (1 - k / 700)
        cx, cy = 600 + rad * math.cos(th), 420 + 0.34 * rad * math.sin(th) - k * 0.42
        bub.append(f'<circle cx="{cx + r.uniform(-8, 8):.0f}" cy="{cy + r.uniform(-8, 8):.0f}" r="{r.uniform(1.5, 6):.1f}" fill="none" stroke="#e8f8ff" stroke-width="1" opacity="{r.uniform(0.3, 0.8):.2f}"/>')
    P.add(f'<g filter="{P.blur(0.5)}">' + "".join(bub) + "</g>")
    # krill/fish school trapped above
    P.add(f'<g opacity="0.8">' + "".join(f'<ellipse cx="{600 + r.gauss(0, 90):.0f}" cy="{120 + r.gauss(0, 30):.0f}" rx="5" ry="1.6" fill="#f8f0d8"/>' for _ in range(260)) + "</g>")
    P.add(humpback(P, 600, 470, 1.35, a=1.2))
    P.add(f'<g filter="{P.blur(3)}" opacity="0.6">' + humpback(P, 1020, 600, 0.6, a=1.45) + "</g>")
    P.finish("Megaptera novaeangliae · spiralling up through a bubble net", 65, grade=("#d8f4ff", 0.08, "soft-light"), vignette=0.55)
    return P


def salp(P, x, y, s, a, seed=1):
    X = lambda pts: [R(u, v, x, y, s, a) for u, v in pts]
    body = X([(-40, -16), (-10, -22), (30, -20), (44, -8), (44, 8), (30, 20), (-10, 22), (-40, 16), (-46, 0)])
    out = [f'<path d="{catmull(body)}" fill="{P.rad([(0, "#c8f0ff", 0.18), (0.8, "#7ad0f0", 0.28), (1, "#e8fbff", 0.7)])}" stroke="#e8fbff" stroke-width="1.4" stroke-opacity="0.7"/>']
    for k in range(5):     # muscle bands
        u = -30 + 15 * k; p0 = X([(u, -20)])[0]; p1 = X([(u + 4, 20)])[0]
        out.append(f'<path d="M{f1(p0[0])} {f1(p0[1])} Q{f1((p0[0] + p1[0]) / 2 + 3)} {f1((p0[1] + p1[1]) / 2)} {f1(p1[0])} {f1(p1[1])}" stroke="#d8f8ff" stroke-width="1.2" fill="none" opacity="0.5"/>')
    g = X([(0, 0)])[0]
    out.append(f'<ellipse cx="{f1(g[0])}" cy="{f1(g[1])}" rx="{f1(8 * s)}" ry="{f1(6 * s)}" fill="#e89a40" opacity="0.9"/>')
    return "".join(out)


def ssa():
    P = Plate("ssa", seed=66)
    P.sky([(0, "#0a3a5a"), (0.5, "#062238"), (1, "#020a14")])
    P.light_rays(300, -60, 8, 0.8, 800, "#c8f0ff", op=0.1, seed=3)
    P.bokeh(80, ["#a8e8ff", "#ffffff"], 1, 5, (0, 0, 1200, 760), op=(0.1, 0.5), seed=4, blur=0.5)
    # a long chain along a sinuous curve
    pts = [(80 + 20 * k, 560 - 260 * math.sin(k / 18) + 40 * math.sin(k / 5)) for k in range(54)]
    for k in range(0, len(pts) - 1, 2):
        (x0, y0), (x1, y1) = pts[k], pts[k + 1]
        a = math.atan2(y1 - y0, x1 - x0)
        s = 0.55 + 0.35 * math.sin(k / 54 * math.pi)
        P.add(salp(P, x0, y0, s, a, seed=k))
    # a second, distant chain
    P.add(f'<g filter="{P.blur(3)}" opacity="0.5">' + "".join(salp(P, 700 + 18 * k, 150 + 30 * math.sin(k / 4), 0.35, 0.3 * math.cos(k / 4)) for k in range(0, 24, 2)) + "</g>")
    P.finish("Salpidae · a chain of salps in the open ocean", 66, grade=("#d8f4ff", 0.08, "soft-light"), vignette=0.6)
    return P


def sma():
    P = Plate("sma", seed=67)
    P.rect_fill(P.rad([(0, "#5a3a22"), (0.6, "#3a2414"), (1, "#140a04")], cx=0.5, cy=0.5, r=0.75))
    r = random.Random(3)
    P.add(f'<g filter="{P.blur(2)}" opacity="0.7">' + "".join(f'<ellipse cx="{r.uniform(0, 1200):.0f}" cy="{r.uniform(0, 760):.0f}" rx="{r.uniform(30, 90):.0f}" ry="{r.uniform(12, 30):.0f}" fill="{r.choice(["#6a4a2a", "#4a3018", "#7a5a30", "#3a2a14"])}" transform="rotate({r.uniform(0, 180):.0f})"/>' for _ in range(70)) + "</g>")
    foods = [(220, 180), (980, 160), (1040, 600), (300, 620), (640, 380)]
    for fx, fy in foods:   # oat flakes
        g, _, _ = P.shaded(ellipse_pts(fx, fy, 30, 20, 14, jitter=0.1, seed=fx), "#d8c8a0", "#fff4d8", "#8a7a50", ldir=(-0.5, -0.86))
        P.add(g)
    veins = []
    def grow(x, y, ang, w, depth):
        if depth == 0 or w < 0.6: return
        L = r.uniform(40, 90)
        nx, ny = x + L * math.cos(ang), y + L * math.sin(ang)
        mx, my = (x + nx) / 2 + r.uniform(-15, 15), (y + ny) / 2 + r.uniform(-15, 15)
        veins.append((f"M{x:.0f} {y:.0f} Q{mx:.0f} {my:.0f} {nx:.0f} {ny:.0f}", w))
        for _ in range(r.choice((1, 2, 2))):
            grow(nx, ny, ang + r.uniform(-0.7, 0.7), w * r.uniform(0.6, 0.85), depth - 1)
    # thick tubes between food sources (the shortest-path network)
    for (ax, ay), (bx, by) in [(foods[4], foods[0]), (foods[4], foods[1]), (foods[4], foods[2]), (foods[4], foods[3]), (foods[0], foods[3])]:
        mx, my = (ax + bx) / 2 + r.uniform(-50, 50), (ay + by) / 2 + r.uniform(-50, 50)
        veins.append((f"M{ax} {ay} Q{mx:.0f} {my:.0f} {bx} {by}", 11))
    for k in range(18):
        grow(640 + r.uniform(-40, 40), 380 + r.uniform(-40, 40), r.uniform(0, 2 * math.pi), 5, 6)
    P.add("".join(f'<path d="{d}" stroke="#8a6a08" stroke-width="{w + 2:.1f}" fill="none" stroke-linecap="round" opacity="0.7"/>' for d, w in veins))
    P.add("".join(f'<path d="{d}" stroke="#f4c820" stroke-width="{w:.1f}" fill="none" stroke-linecap="round"/>' for d, w in veins))
    P.add("".join(f'<path d="{d}" stroke="#fff4a0" stroke-width="{max(0.5, w * 0.3):.1f}" fill="none" stroke-linecap="round" opacity="0.8"/>' for d, w in veins))
    for fx, fy in foods:
        P.add(f'<ellipse cx="{fx}" cy="{fy}" rx="44" ry="32" fill="#f4c820" opacity="0.55" filter="{P.blur(4)}"/>')
    P.finish("Physarum polycephalum · tubes thicken toward the food", 67, grade=("#fff0c8", 0.10, "soft-light"), vignette=0.6)
    return P


HAWK = dict(body=("#3a2418", "#8a5a38", "#140a06"), under="#8a4a2a", tail="wedge", bill=("#3a3a42", 0.3), head_white=False)


def hho():
    P = Plate("hho", seed=68)
    P.sky([(0, "#4a80c0"), (0.5, "#a8c8e0"), (0.72, "#f0d8b0"), (1, "#c89060")])
    P.add(P.glow(900, 560, 320, "#fff0c8", 0.5))
    P.ridge(560, 60, "#c08a68", seed=3, blur=2, op=0.8, octaves=3)
    P.ridge(620, 30, "#a87050", seed=4, blur=1, octaves=3)
    P.rect_fill(P.lin([(0, "#d8a878"), (1, "#8a5a38")]), y=640, h=120)
    r = random.Random(5)
    for x, h in [(180, 260), (1040, 200), (760, 150)]:     # saguaros
        P.add(f'<g filter="{P.blur(0.6)}"><rect x="{x - 14}" y="{680 - h}" width="28" height="{h}" rx="14" fill="#3a5a30"/>'
              f'<path d="M{x - 14} {680 - h * 0.55} q-40 0 -40 -50 l0 -40" stroke="#3a5a30" stroke-width="22" fill="none" stroke-linecap="round"/>'
              f'<path d="M{x + 14} {680 - h * 0.4} q36 0 36 -44 l0 -30" stroke="#3a5a30" stroke-width="20" fill="none" stroke-linecap="round"/></g>')
    # rabbit (drawn into a group moved right, clear of the caption)
    _n0 = len(P.body)
    P.add(P.shadow(560, 716, 40, 6, op=0.35, sd=4))
    g, _, _ = P.shaded(ellipse_pts(560, 694, 34, 20, 16), "#a88a68", "#e0c8a8", "#4a3a2a", ldir=(-0.5, -0.86)); P.add(g)
    g, _, _ = P.shaded(ellipse_pts(532, 676, 14, 12, 12), "#a88a68", "#e0c8a8", "#4a3a2a", ldir=(-0.5, -0.86)); P.add(g)
    P.add('<path d="M528 666 q-6 -40 4 -46 q6 10 2 46 Z" fill="#a88a68"/><path d="M536 666 q2 -38 14 -42 q2 12 -6 44 Z" fill="#b89a78"/>')
    P.add('<circle cx="593" cy="690" r="6" fill="#fffaf0"/>')
    P.body[_n0:] = ['<g transform="translate(300,-24)">' + ''.join(P.body[_n0:]) + '</g>']
    for x, y, s, a, bl in [(560, 300, 1.35, 0.15, 0), (240, 180, 0.7, -0.3, 1.5), (960, 220, 0.8, 0.5, 1.2)]:
        svg = flyer(P, x, y, s, a=a, span=1.05, crook=0.3, seed=int(x), **HAWK)
        tb = R(80, 0, x, y, s, a)
        svg += f'<circle cx="{f1(tb[0])}" cy="{f1(tb[1])}" r="{f1(7 * s)}" fill="#f4f0e8" opacity="0.9"/>'
        P.add((f'<g filter="{P.blur(bl)}">' if bl else "<g>") + svg + "</g>")
    P.finish("Parabuteo unicinctus · a team closes in on a rabbit", 68, grade=("#fff0d8", 0.08, "soft-light"), vignette=0.5)
    return P


def hgs():
    P = Plate("hgs", seed=69)
    P.sky([(0, "#c8d8e0"), (0.6, "#e8e4d8"), (1, "#a89878")])
    P.canopy(160, "#5a7a5a", n=40, rmin=40, rmax=100, seed=3, blur=8, op=0.6)
    P.rect_fill(P.lin([(0, "#b8a078"), (1, "#7a6040")]), y=520, h=240)
    r = random.Random(4)
    P.add("".join(f'<ellipse cx="{600 + r.gauss(0, 160):.0f}" cy="{640 + r.gauss(0, 40):.0f}" rx="3" ry="2" fill="{r.choice(["#f0e0b0", "#d8b880", "#fff4d0"])}"/>' for _ in range(500)))
    birds = [(560, 600, 1.1, False, 0.9), (760, 620, 1.0, True, 0.6), (380, 630, 0.95, False, 0.2), (930, 590, 0.8, True, 0.9), (220, 580, 0.75, False, 0.5)]
    for k, (x, y, s, fl, pose) in enumerate(birds):
        P.add(P.shadow(x, y + 36 * s, 60 * s, 7 * s, op=0.3, sd=5))
        P.add(songbird(P, x, y, s, body=("#8a6a4a", "#c8a880", "#4a3420"), belly=("#e8d8c0", "#fff8ec", "#a89478"), head=("#6a4a30", "#a8845a", "#2a1a0e"),
                       tail=("#5a4028", "#2a1a0e"), tail_len=70, flip=fl, seed=30 + k, pose=10 * pose, beak=("#3a3028", 20, 11)))
    P.finish("Passer domesticus · hungry sparrows compete for seed", 69, grade=("#fff4e0", 0.08, "soft-light"), vignette=0.5)
    return P


PLATES = {"gwo": gwo, "woa": woa, "ssa": ssa, "sma": sma, "hho": hho, "hgs": hgs}
