"""Plates, batch 11: red-billed blue magpies (RBMO), lemmings on the tundra (ALA), walruses on sea ice (WaOA) and an
inflated pufferfish (PFOA)."""
import math
import random
from paint import Plate, catmull, ellipse_pts, f1
from species_h import flyer, fish, R
from species_g import songbird
from species_b import branch


def rbmo():
    P = Plate("rbmo", seed=75)
    P.sky([(0, "#2a4a3a"), (0.5, "#5a7a5a"), (1, "#1a2a1e")])
    P.light_rays(900, -40, 7, 0.8, 900, "#f8ffd8", op=0.12, seed=3)
    P.canopy(160, "#1e3a24", n=50, rmin=40, rmax=110, seed=4, blur=6, op=0.8)
    P.bokeh(50, ["#d8f0c0", "#fff8d8"], 6, 20, (0, 0, 1200, 500), seed=5)
    MAG = dict(body=("#2a5a9a", "#7aa8e0", "#0a1a3a"), under="#e8ecf0", tail="wedge", bill=("#d8201a", 0.9), head_white=False)
    for x, y, s, a, bl in [(560, 290, 1.25, 0.2, 0), (900, 200, 0.7, -0.3, 1.2), (260, 180, 0.6, 0.4, 1.6)]:
        svg = flyer(P, x, y, s, a=a, span=0.9, crook=0.4, seed=int(x), **MAG)
        tail = [R(u, v, x, y, s, a) for u, v in [(60, -6), (230, -18), (240, -8), (232, 8), (60, 6)]]
        svg = f'<path d="{catmull(tail)}" fill="#2a5aa0" opacity="0.95"/>' + f'<path d="M{f1(tail[1][0])} {f1(tail[1][1])} L{f1(tail[3][0])} {f1(tail[3][1])}" stroke="#ffffff" stroke-width="{f1(6 * s)}"/>' + svg
        hd = R(-52, 0, x, y, s, a)
        svg += f'<circle cx="{f1(hd[0])}" cy="{f1(hd[1])}" r="{f1(12 * s)}" fill="#0a0a0c"/>'
        P.add((f'<g filter="{P.blur(bl)}">' if bl else "<g>") + svg + "</g>")
    P.rect_fill(P.lin([(0, "#3a3a1e"), (1, "#1a1a0a")]), y=620, h=140)
    r = random.Random(6)
    P.add("".join(f'<ellipse cx="{r.uniform(300, 900):.0f}" cy="{r.uniform(640, 700):.0f}" rx="6" ry="3" fill="#c8302a"/>' for _ in range(18)))
    P.finish("Urocissa erythroryncha · a party of magpies closes in on food", 75, grade=("#e8ffd8", 0.08, "soft-light"), vignette=0.55)
    return P


def lemming(P, x, y, s, flip=False, seed=1):
    F = -1 if flip else 1
    X = lambda pts: [(x + F * u * s, y + v * s) for u, v in pts]
    out = []
    body = X([(-50, 0), (-40, -28), (0, -40), (40, -30), (56, -6), (48, 14), (0, 20), (-40, 16)])
    g, _, bc = P.shaded(body, "#a87a4a", "#e8c08a", "#3a2410", ldir=(-0.5, -0.86), rim="#fff0d0", rim_w=2 * s)
    out.append(g)
    out.append(f'<g clip-path="{bc}"><path d="{catmull(X([(-30, -30), (0, -40), (30, -32), (20, -18), (-20, -18)]))}" fill="#1a1208" opacity="0.85"/>'
               f'<path d="{catmull(X([(-46, 6), (0, 14), (46, 6), (0, 22)]))}" fill="#f0e0c0" opacity="0.7"/></g>')
    out.append(P.strokes(body, int(260 * s), lambda a, b: 0.2, length=(2 * s, 5 * s), width=(0.4, 0.8), colors=("#3a2410", "#f8e0b0"), op=(0.2, 0.5), clip=bc, seed=seed))
    hd = X([(-50, -14)])[0]
    e = X([(-54, -18)])[0]
    out.append(P.eye(e[0], e[1], 3 * s, iris="#0a0a0a"))
    for lx in (-30, 30):
        p = X([(lx, 16), (lx - 4, 26)])
        out.append(P.path(f"M{f1(p[0][0])} {f1(p[0][1])} L{f1(p[1][0])} {f1(p[1][1])}", stroke="#3a2410", sw=5 * s, extra='stroke-linecap="round"'))
    ear = X([(-36, -34)])[0]
    out.append(f'<circle cx="{f1(ear[0])}" cy="{f1(ear[1])}" r="{f1(5 * s)}" fill="#6a4a2a"/>')
    return "".join(out)


def ala():
    P = Plate("ala", seed=76)
    P.sky([(0, "#5a80b0"), (0.5, "#c8d4e0"), (0.7, "#e8e0d0"), (1, "#8a8060")])
    P.ridge(430, 60, "#8a98a8", seed=3, blur=3, op=0.8, octaves=3)
    P.rect_fill(P.lin([(0, "#8a8a5a"), (1, "#4a4a2a")]), y=470, h=290)
    P.grass(470, 770, 700, ["#8a8a4a", "#a8a060", "#6a6a3a", "#c8b880"], 8, 30, seed=4, blur=0.6)
    r = random.Random(5)
    for k in range(10):   # lichen and stones
        x, y = r.uniform(0, 1200), r.uniform(520, 740)
        g, _, _ = P.shaded(ellipse_pts(x, y, r.uniform(20, 50), r.uniform(10, 22), 12, jitter=0.15, seed=k), "#8a8a8a", "#d0d0c8", "#3a3a3a", ldir=(-0.5, -0.86)); P.add(g)
    # migration stream of lemmings
    for k in range(14):
        x = 120 + 75 * k + r.uniform(-20, 20); y = 560 + 60 * math.sin(k / 3) + r.uniform(-10, 10); s = 0.6 + 0.5 * (y - 480) / 280
        P.add(P.shadow(x, y + 22 * s, 50 * s, 6 * s, op=0.3, sd=4))
        P.add(lemming(P, x, y, s, flip=False, seed=k))
    # burrow entrance
    P.add(f'<ellipse cx="1000" cy="700" rx="60" ry="22" fill="#1a120a"/>')
    # owl overhead (predator)
    P.add(f'<g filter="{P.blur(1.5)}">' + flyer(P, 820, 170, 0.8, a=0.1, span=1.0, crook=0.3, body=("#e8e4dc", "#ffffff", "#8a8680"), under="#f4f0e8", tail="wedge", bill=("#2a2a2a", 0.4), head_white=True, seed=8) + "</g>")
    P.finish("Lemmus lemmus · a migration watched by a snowy owl", 76, grade=("#f0f4ff", 0.08, "soft-light"), vignette=0.5)
    return P


def walrus(P, x, y, s, flip=False, seed=1):
    F = -1 if flip else 1
    X = lambda pts: [(x + F * u * s, y + v * s) for u, v in pts]
    out = []
    body = X([(-110, 10), (-90, -40), (-40, -70), (30, -60), (100, -30), (150, 0), (160, 20), (100, 30), (0, 36), (-90, 34)])
    g, _, bc = P.shaded(body, "#a06a50", "#e0a888", "#4a2618", ldir=(-0.5, -0.86), rim="#ffe8d8", rim_w=3 * s)
    out.append(g)
    out.append(P.strokes(body, int(220 * s), lambda a, b: 0.1, length=(6 * s, 16 * s), width=(0.6, 1.2), colors=("#6a3a28", "#f0c0a8"), op=(0.2, 0.5), clip=bc, seed=seed))
    flip_ = X([(-20, 30), (-50, 60), (0, 56), (10, 30)])
    g, _, _ = P.shaded(flip_, "#7a4a38", "#b07a60", "#3a1a10", ldir=(-0.5, -0.86)); out.append(g)
    snout = X([(-120, -10), (-110, -34), (-84, -40), (-70, -20), (-84, 4), (-110, 8)])
    g, _, _ = P.shaded(snout, "#b07a60", "#f0c0a8", "#5a3020", ldir=(-0.5, -0.86)); out.append(g)
    for tx in (-104, -90):
        p = X([(tx, -6), (tx - 4, 60), (tx + 4, 60), (tx + 6, -6)])
        out.append(f'<path d="{catmull(p)}" fill="{P.lin([(0, "#fff8ec"), (1, "#d8c8a8")])}"/>')
    e = X([(-82, -46)])[0]
    out.append(P.eye(e[0], e[1], 2.8 * s, iris="#1a0a06"))
    return "".join(out)


def waoa():
    P = Plate("waoa", seed=77)
    P.sky([(0, "#7a9ac8"), (0.5, "#d8e0f0"), (0.62, "#f0f0f4"), (1, "#5a7a9a")])
    P.rect_fill(P.lin([(0, "#3a6a8a"), (1, "#123048")]), y=440, h=320)
    r = random.Random(3)
    ice = [(-20, 560), (200, 520), (520, 500), (880, 520), (1220, 540), (1220, 760), (-20, 760)]
    g, _, ic = P.shaded(ice, "#c8dce8", "#ffffff", "#7a98b0", ldir=(-0.3, -0.95), rim="#ffffff", rim_w=3); P.add(g)
    P.add(f'<g opacity="0.6">' + "".join(f'<path d="M{r.uniform(0, 1200):.0f} {r.uniform(450, 510):.0f} q20 -4 40 0" stroke="#e8f8ff" stroke-width="1.5" fill="none"/>' for _ in range(60)) + "</g>")
    herd = [(560, 560, 1.4, False), (300, 590, 1.0, True), (860, 580, 1.1, False), (150, 540, 0.7, False), (1040, 545, 0.75, True)]
    for k, (x, y, s, fl) in enumerate(sorted(herd, key=lambda h: h[1])):
        P.add(P.shadow(x, y + 36 * s, 130 * s, 10 * s, op=0.25, sd=6))
        P.add((f'<g filter="{P.blur(1)}">' if s < 0.9 else "<g>") + walrus(P, x, y, s, flip=fl, seed=k) + "</g>")
    P.finish("Odobenus rosmarus · a herd hauled out on the ice", 77, grade=("#f0f8ff", 0.08, "soft-light"), vignette=0.5)
    return P


def puffer(P, x, y, rad, seed=1):
    r = random.Random(seed)
    out = []
    for k in range(60):     # spines
        a = 2 * math.pi * k / 60 + r.uniform(-0.04, 0.04); L = rad * r.uniform(0.18, 0.28)
        p0 = (x + rad * 0.95 * math.cos(a), y + rad * 0.9 * math.sin(a)); p1 = (x + (rad + L) * math.cos(a), y + (rad * 0.9 + L) * math.sin(a))
        out.append(P.path(f"M{f1(p0[0])} {f1(p0[1])} L{f1(p1[0])} {f1(p1[1])}", stroke="#c8b070", sw=2.2, op=0.9))
    tail = [(x + rad * 0.9, y), (x + rad * 1.4, y - rad * 0.35), (x + rad * 1.3, y), (x + rad * 1.4, y + rad * 0.35)]
    out.append(f'<path d="{catmull(tail)}" fill="#c8a860" opacity="0.9"/>')
    body = ellipse_pts(x, y, rad, rad * 0.9, 28)
    g, _, bc = P.shaded(body, "#c8b070", "#fff4c8", "#5a4a20", ldir=(-0.5, -0.86), rim="#ffffff", rim_w=3)
    out.append(g)
    spots = "".join(f'<circle cx="{f1(x + r.uniform(-rad, rad) * 0.8)}" cy="{f1(y - r.uniform(0.1, 0.9) * rad * 0.8)}" r="{f1(r.uniform(3, 7))}" fill="#3a2a10" opacity="0.7"/>' for _ in range(40))
    out.append(f'<g clip-path="{bc}">{spots}<ellipse cx="{f1(x)}" cy="{f1(y + rad * 0.5)}" rx="{f1(rad * 0.9)}" ry="{f1(rad * 0.45)}" fill="#fffaf0" opacity="0.6"/></g>')
    e = (x - rad * 0.55, y - rad * 0.3)
    out.append(P.eye(e[0], e[1], rad * 0.12, iris="#2a4a2a"))
    m = (x - rad * 0.95, y + rad * 0.05)
    out.append(f'<ellipse cx="{f1(m[0])}" cy="{f1(m[1])}" rx="{f1(rad * 0.06)}" ry="{f1(rad * 0.04)}" fill="#3a2a10"/>')
    return "".join(out)


def pfoa():
    P = Plate("pfoa", seed=78)
    P.sky([(0, "#4ab0c8"), (0.4, "#1a7898"), (1, "#083048")])
    P.light_rays(600, -80, 11, 1.0, 900, "#e8fff8", op=0.15, seed=3)
    r = random.Random(4)
    for k in range(22):   # corals
        x = r.uniform(-20, 1220); h = r.uniform(60, 200); c = r.choice(["#e87a6a", "#f0a060", "#c86aa0", "#8ac8a0"])
        P.add(f'<path d="M{x:.0f} 770 C {x + r.uniform(-30, 30):.0f} {770 - h * 0.6:.0f} {x + r.uniform(-50, 50):.0f} {770 - h:.0f} {x + r.uniform(-20, 20):.0f} {770 - h:.0f}" stroke="{c}" stroke-width="{r.uniform(8, 16):.0f}" fill="none" stroke-linecap="round" opacity="0.75" filter="{P.blur(1.5)}"/>')
    P.add(puffer(P, 560, 380, 130, seed=5))
    P.add(fish(P, 940, 300, 1.2, a=math.pi, seed=3, op=0.95))
    P.add(f'<g filter="{P.blur(2)}" opacity="0.6">' + puffer(P, 200, 240, 40, seed=6) + "</g>")
    P.bokeh(50, ["#d8fff8"], 1, 4, (0, 0, 1200, 760), op=(0.1, 0.4), seed=7, blur=0.6)
    P.finish("Tetraodontidae · an inflated pufferfish repels a predator", 78, grade=("#d8fff8", 0.08, "soft-light"), vignette=0.55)
    return P


PLATES = {"rbmo": rbmo, "ala": ala, "waoa": waoa, "pfoa": pfoa}
