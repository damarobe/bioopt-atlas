"""Plates: mammals, reptiles & aquatic — CPO, HO, EEFO, BSLO, EHO, PO(puma), FLO, GSO, WO."""
import math
import random
import numpy as np
from paint import Plate, catmull, sample_catmull, tube, smooth_spine, ellipse_pts, f1


def limb(P, ctrl, widths, base, light, dark, fur=None, n=160, seed=1, ldir=(-0.55, -0.83), rim=None):
    spn = smooth_spine(ctrl, 24)
    w = np.interp(np.linspace(0, 1, len(spn)), np.linspace(0, 1, len(widths)), widths)
    outl = tube(spn, w)
    g, d, c = P.shaded(outl, base, light, dark, ldir=ldir, rim=rim, rim_w=4)
    o = [g]
    if fur:
        ang = math.atan2(spn[-1][1] - spn[0][1], spn[-1][0] - spn[0][0])
        o.append(P.strokes(outl, n, lambda x, y: ang, length=(5, 12), width=(0.5, 1.1), colors=fur, op=(0.25, 0.65), clip=c, seed=seed))
    return "".join(o), spn


def water_surface(P, y0, top, bottom, seed=1, sun_x=None, ripples=260):
    rng = random.Random(seed)
    P.add(f'<rect x="0" y="{y0}" width="{P.w}" height="{P.h - y0}" fill="{P.lin([(0, top), (1, bottom)])}"/>')
    rp = []
    for i in range(ripples):
        y = y0 + (rng.random() ** 1.5) * (P.h - y0)
        w = 10 + (y - y0) * 0.35 * rng.random()
        x = rng.uniform(-20, P.w)
        if sun_x is not None and rng.random() < 0.45:
            x = sun_x + rng.gauss(0, 60 + (y - y0) * 0.4)
        rp.append(f'<rect x="{x:.0f}" y="{y:.1f}" width="{w:.1f}" height="{0.8 + (y - y0) * 0.008:.1f}" rx="1" fill="#fff6dc" opacity="{rng.uniform(0.1, 0.5):.2f}"/>')
    P.add("<g>" + "".join(rp) + "</g>")


# ======================================================================= CPO
def cpo(name="cpo", no=11, cap="Hystrix cristata", night=False):
    P = Plate(name, seed=101)
    if night:
        P.sky([(0, "#0e1428"), (0.5, "#2a3456"), (0.72, "#55607e"), (1, "#2a2a34")])
        P.add(P.glow(980, 160, 300, "#e8f0ff", 0.55)); P.add('<circle cx="980" cy="160" r="30" fill="#f4f6ff"/>')
    else:
        P.sky([(0, "#3b4f6a"), (0.5, "#b4876a"), (0.72, "#e3a874"), (1, "#7b5a43")])
        P.add(P.glow(980, 400, 360, "#ffc78a", 0.7))
    P.ridge(430, 90, "#5d5150", seed=2, blur=5, octaves=4, op=0.85)
    P.ridge(480, 70, "#4b3f3a", seed=3, blur=3, octaves=4)
    # scrub bushes
    P.canopy(470, "#3a3a2a", n=26, rmin=20, rmax=60, seed=4, blur=3, x0=-40, x1=380)
    P.canopy(480, "#35352a", n=22, rmin=20, rmax=50, seed=5, blur=3, x0=900, x1=1240)
    # rocky ground
    P.add(f'<path d="M-20 520 Q300 500 600 530 Q900 555 1220 520 L1220 770 L-20 770 Z" fill="{P.lin([(0, "#8a6d55"), (0.5, "#6a5241"), (1, "#3c2e24")])}" filter="{P.texture(0.12, 5, 0.65, seed=6)}"/>')
    rng = random.Random(7)
    st = []
    for i in range(90):
        x, y = rng.uniform(0, 1200), rng.uniform(540, 760)
        r = rng.uniform(3, 14) * (0.6 + (y - 520) / 260)
        st.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{r * 1.4:.1f}" ry="{r:.1f}" fill="{rng.choice(["#a5876c", "#7d6350", "#c2a487"])}"/>')
        st.append(f'<ellipse cx="{x:.0f}" cy="{y + r * 0.5:.0f}" rx="{r * 1.4:.1f}" ry="{r * 0.4:.1f}" fill="#2a1f18" opacity="0.4"/>')
    P.add("<g>" + "".join(st) + "</g>")
    P.grass(520, 600, 220, ["#7d7a4e", "#9b935c", "#5f5c3a"], 15, 45, seed=8, blur=1)
    cx, cy = 560, 560
    P.add(P.shadow(cx + 40, cy + 90, 300, 26, 0.55, 12, "#1d140e"))
    # quills: erected fan, banded black/white, behind body
    q = []
    for k in range(260):
        a = rng.uniform(-3.0, -0.25)
        root = (cx + 60 + math.cos(a) * 70 + rng.gauss(0, 18), cy - 10 + math.sin(a) * 45 + rng.gauss(0, 12))
        L = rng.uniform(150, 290) * (0.55 + 0.45 * math.sin(-a))
        a2 = a + rng.gauss(0, 0.06)
        tip = (root[0] + math.cos(a2) * L, root[1] + math.sin(a2) * L)
        w = rng.uniform(2.2, 4.2)
        dsh = f"{rng.uniform(10, 22):.0f} {rng.uniform(8, 16):.0f}"
        q.append(f'<path d="M{root[0]:.1f} {root[1]:.1f} L{tip[0]:.1f} {tip[1]:.1f}" stroke="#141110" stroke-width="{w:.1f}" stroke-linecap="round"/>')
        q.append(f'<path d="M{root[0]:.1f} {root[1]:.1f} L{tip[0]:.1f} {tip[1]:.1f}" stroke="#efe9de" stroke-width="{w * 0.85:.1f}" stroke-dasharray="{dsh}" stroke-dashoffset="{rng.uniform(0, 20):.0f}"/>')
        q.append(f'<path d="M{(root[0] * 0.15 + tip[0] * 0.85):.1f} {(root[1] * 0.15 + tip[1] * 0.85):.1f} L{tip[0]:.1f} {tip[1]:.1f}" stroke="#f8f4ec" stroke-width="{w * 0.7:.1f}" stroke-linecap="round"/>')
    P.add(f'<g>{"".join(q)}</g>')
    # body (dark, coarse)
    body = [(cx - 190, cy + 10), (cx - 150, cy - 50), (cx - 40, cy - 85), (cx + 100, cy - 80), (cx + 210, cy - 30), (cx + 240, cy + 40), (cx + 200, cy + 80), (cx + 60, cy + 92), (cx - 100, cy + 80), (cx - 180, cy + 55)]
    g, _, bc = P.shaded(body, "#2a2220", "#5c4b42", "#0a0807", ldir=(0.6, -0.8), rim="#f3c99a", rim_w=8)
    P.add(f'<g filter="{P.rough(6, 0.05, 2, 9)}">{g}</g>')
    P.add(P.strokes(body, 1500, lambda x, y: 0.1 + (y - cy) * 0.004, length=(10, 26), width=(0.7, 1.7), colors=("#0d0b0a", "#2e2622", "#55463d", "#b7a28d"), op=(0.3, 0.8), clip=bc, seed=9))
    # shorter quills overlapping body (rear)
    q2 = []
    for k in range(120):
        x = rng.uniform(cx - 30, cx + 220); y = rng.uniform(cy - 70, cy + 40)
        L = rng.uniform(40, 90); a = rng.uniform(-0.6, 0.2)
        q2.append(f'<path d="M{x:.0f} {y:.0f} l{math.cos(a) * L:.1f} {math.sin(a) * L:.1f}" stroke="#ece4d6" stroke-width="2.2" stroke-dasharray="9 7" stroke-linecap="round" opacity="0.85"/>')
    P.add(f'<g clip-path="{bc}">{"".join(q2)}</g>')
    # legs
    for (x0, y0, dx) in [(cx - 120, cy + 60, -10), (cx - 60, cy + 70, 6), (cx + 140, cy + 60, -6), (cx + 190, cy + 50, 10)]:
        lg, sp = limb(P, [(x0, y0), (x0 + dx, y0 + 40), (x0 + dx * 1.5, y0 + 78)], [26, 20, 16], "#201a18", "#4a3c34", "#070605", fur=("#0b0908", "#3a2f29"), seed=int(x0))
        P.add(lg)
        P.add(P.path(f"M{sp[-1][0] - 16:.0f} {sp[-1][1] + 6:.0f} q16 -8 34 0", stroke="#161210", sw=8, extra='stroke-linecap="round"'))
    # head
    head = [(cx - 300, cy + 30), (cx - 290, cy + 5), (cx - 250, cy - 30), (cx - 190, cy - 52), (cx - 140, cy - 40), (cx - 120, cy + 10), (cx - 150, cy + 50), (cx - 230, cy + 55), (cx - 285, cy + 48)]
    g, _, hc = P.shaded(head, "#2c2421", "#625046", "#0b0908", ldir=(0.6, -0.8), rim="#f2c595", rim_w=6)
    P.add(g)
    P.add(P.strokes(head, 500, lambda x, y: 0.2, length=(4, 10), width=(0.4, 0.9), colors=("#100d0c", "#3f342e", "#8a7565"), op=(0.25, 0.7), clip=hc, seed=10))
    # white bristle crest on head & nape
    cr = []
    for k in range(80):
        x = rng.uniform(cx - 220, cx - 60); y = rng.uniform(cy - 60, cy - 30)
        a = rng.uniform(-2.3, -1.1); L = rng.uniform(40, 90)
        cr.append(f'<path d="M{x:.0f} {y:.0f} q{math.cos(a) * L * 0.5 - 6:.1f} {math.sin(a) * L * 0.5:.1f} {math.cos(a) * L:.1f} {math.sin(a) * L:.1f}" stroke="{rng.choice(["#e8e0d2", "#c9bfae", "#fff9ef"])}" stroke-width="{rng.uniform(0.8, 1.6):.1f}" fill="none" opacity="0.85"/>')
    P.add("<g>" + "".join(cr) + "</g>")
    # nose, whiskers, eye, ear
    P.add(f'<ellipse cx="{cx - 296}" cy="{cy + 28}" rx="12" ry="10" fill="{P.rad([(0, "#5a3f37"), (1, "#1a110e")])}"/>')
    P.add(f'<ellipse cx="{cx - 300}" cy="{cy + 26}" rx="3" ry="2.5" fill="#000"/>')
    P.add(P.path(f"M{cx - 285} {cy + 30} q-60 -10 -110 -2 M{cx - 285} {cy + 34} q-56 6 -100 24 M{cx - 282} {cy + 26} q-50 -24 -96 -26", stroke="#e8dcc8", sw=0.9, op=0.55))
    P.add(P.eye(cx - 228, cy - 6, 6, iris="#1a0f0a", pupil="#000"))
    P.add(f'<ellipse cx="{cx - 168}" cy="{cy - 34}" rx="11" ry="8" fill="#3a2d28" stroke="#0f0b09" stroke-width="2"/>')
    P.finish(cap, no, grade=("#a8c0ff", 0.16, "soft-light") if night else ("#ffb070", 0.14, "soft-light"), vignette=0.6)
    return P


# ======================================================================== HO
def ho():
    P = Plate("ho", seed=111)
    P.sky([(0, "#c38f62"), (0.4, "#f0c27e"), (0.55, "#f7d79c"), (1, "#d9a866")])
    P.add(P.glow(300, 300, 360, "#fff0c2", 0.9))
    P.add(f'<circle cx="300" cy="300" r="40" fill="#fff6dc"/>')
    P.ridge(380, 40, "#8b7451", seed=2, blur=4, op=0.75)
    P.canopy(400, "#5f5a35", n=40, rmin=12, rmax=40, seed=3, blur=3, op=0.85)
    P.add(f'<rect x="0" y="405" width="1200" height="20" fill="#6a5a3a" filter="{P.blur(3)}" opacity="0.8"/>')
    water_surface(P, 420, "#c99a5e", "#4a3d30", seed=4, sun_x=300, ripples=320)
    P.haze(390, 460, "#f7dcae", 0.5)
    # background hippo (only head-top)
    bg = [(820, 470), (840, 446), (880, 438), (940, 440), (975, 452), (990, 470)]
    g, _, _ = P.shaded(bg, "#5b4a45", "#8a7568", "#2a201d", ldir=(-0.6, -0.8), rim="#ffd8a0", rim_w=4)
    P.add(f'<g filter="{P.blur(1.4)}">{g}<circle cx="868" cy="444" r="5" fill="#2a1d18"/><ellipse cx="935" cy="438" rx="6" ry="5" fill="#4a3a35"/></g>')
    # main hippo: profile facing left, half submerged
    wl = 520  # waterline
    sil = [(300, wl), (300, 488), (318, 462), (360, 448), (430, 446), (500, 430), (560, 400), (600, 384), (640, 388), (690, 400), (760, 392), (850, 384), (950, 396), (1040, 430), (1100, wl)]
    g, d, hc = P.shaded(sil, "#5e4c48", "#9a8274", "#1e1715", ldir=(-0.55, -0.83), rim="#ffe0b0", rim_w=8, tex=P.texture(0.08, 4, 0.5, seed=5))
    P.add(g)
    # pink skin flush around eyes/ears & muzzle
    P.add(f'<g clip-path="{hc}"><ellipse cx="610" cy="420" rx="70" ry="40" fill="#c98476" opacity="0.45" filter="{P.blur(14)}"/>'
          f'<ellipse cx="380" cy="480" rx="90" ry="34" fill="#c58a7a" opacity="0.45" filter="{P.blur(16)}"/></g>')
    # wrinkles
    wr = []
    rng = random.Random(6)
    for k in range(30):
        x = rng.uniform(440, 720); y = rng.uniform(420, 510)
        wr.append(f'<path d="M{x:.0f} {y:.0f} q8 {rng.uniform(-6, 6):.0f} 18 {rng.uniform(8, 18):.0f}" stroke="#2a1e1b" stroke-width="1.2" fill="none" opacity="0.45"/>')
    P.add(f'<g clip-path="{hc}">' + "".join(wr) + "</g>")
    # wet specular highlights
    sp = []
    for k in range(40):
        x = rng.uniform(330, 1050); y = rng.uniform(384, 470)
        sp.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(4, 22):.0f}" ry="{rng.uniform(1.5, 4):.1f}" fill="#fff4dc" opacity="{rng.uniform(0.25, 0.7):.2f}"/>')
    P.add(f'<g clip-path="{hc}" filter="{P.blur(1.2)}">' + "".join(sp) + "</g>")
    # eye bump, ear, nostrils
    P.add(f'<ellipse cx="600" cy="392" rx="30" ry="16" fill="{P.rad([(0, "#8e7568"), (1, "#3a2c28")])}"/>')
    P.add(P.eye(598, 392, 7, iris="#3b2414", pupil="#0a0502"))
    P.add(P.path("M586 386 q12 -8 26 0", stroke="#2a1e1b", sw=2))
    P.add(f'<path d="M680 382 q8 -26 22 -22 q8 8 -4 28 Z" fill="{P.lin([(0, "#7e6560"), (1, "#3a2a26")])}"/>')
    P.add(f'<path d="M686 378 q6 -14 14 -12" stroke="#d99a8a" stroke-width="3" fill="none" opacity="0.7"/>')
    for (x, y) in [(340, 452), (372, 448)]:
        P.add(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="5" fill="#1c1310"/>')
        P.add(f'<ellipse cx="{x - 2}" cy="{y - 6}" rx="10" ry="3" fill="#fff" opacity="0.35"/>')
    # whisker stubble
    P.add(P.strokes([(310, 470), (430, 455), (440, 500), (310, 505)], 80, lambda x, y: -1.4, length=(2, 5), width=(0.6, 1), colors=("#2a1e1b",), op=(0.4, 0.8), seed=7))
    # reflection (mirrored, rippled)
    P.add(f'<g opacity="0.45" filter="{P.rough(14, 0.02, 2, 8)}"><g transform="translate(0 {2 * wl}) scale(1 -1)" filter="{P.blur(2.5)}"><path d="{d}" fill="#3a2d29"/></g></g>')
    # ripples around body
    for k, (rx, ry, o) in enumerate([(430, 18, 0.5), (500, 30, 0.3), (580, 46, 0.18)]):
        P.add(f'<ellipse cx="700" cy="{wl + 4}" rx="{rx}" ry="{ry}" fill="none" stroke="#ffeacb" stroke-width="2" opacity="{o}"/>')
    P.add(f'<rect x="0" y="{wl}" width="1200" height="6" fill="#ffe7bf" opacity="0.25" filter="{P.blur(2)}"/>')
    # cattle egret on its back
    ex, ey = 880, 384
    P.add(f'<ellipse cx="{ex}" cy="{ey - 24}" rx="22" ry="14" fill="{P.lin([(0, "#ffffff"), (1, "#d8d2c4")])}"/>')
    P.add(f'<path d="M{ex - 16} {ey - 30} q-10 -24 -4 -40 q8 -6 14 2 q-4 16 4 30 Z" fill="#fbf8f1"/>')
    P.add(f'<circle cx="{ex - 12}" cy="{ey - 70}" r="9" fill="#fff8ee"/><path d="M{ex - 20} {ey - 70} l-20 4 l20 3 Z" fill="#f0c040"/><circle cx="{ex - 15}" cy="{ey - 72}" r="1.8" fill="#000"/>')
    P.add(P.path(f"M{ex - 4} {ey - 12} l-2 14 M{ex + 6} {ey - 12} l2 14", stroke="#3a3020", sw=2.2))
    P.finish("Hippopotamus amphibius", 12, grade=("#ffb860", 0.14, "soft-light"), vignette=0.5)
    return P


# ====================================================================== EEFO
def eefo():
    P = Plate("eefo", seed=121)
    P.sky([(0, "#4b5a33"), (0.35, "#3a4426"), (1, "#16180c")])
    P.light_rays(500, -80, 12, 0.45, 900, "#e6d79a", op=0.13, seed=2, blur=20)
    rng = random.Random(3)
    # roots and submerged branches (silhouettes)
    rt = []
    for k in range(12):
        x = rng.uniform(-50, 1250)
        rt.append(f'<path d="M{x:.0f} -20 C{x + rng.uniform(-80, 80):.0f} 200 {x + rng.uniform(-120, 120):.0f} 400 {x + rng.uniform(-160, 160):.0f} 800" stroke="#1c1d0e" stroke-width="{rng.uniform(6, 22):.0f}" fill="none" opacity="0.7"/>')
    P.add(f'<g filter="{P.blur(6)}">' + "".join(rt) + "</g>")
    P.bokeh(80, ["#d9cf9a", "#a7a170"], 1, 3.5, (0, 0, 1200, 750), op=(0.15, 0.5), seed=4, blur=0.6)
    # leaf-litter bottom
    P.add(f'<path d="M-20 600 Q400 570 800 600 Q1000 615 1220 590 L1220 770 L-20 770 Z" fill="#2c2614"/>')
    ll = []
    for k in range(260):
        x, y = rng.uniform(-20, 1220), rng.uniform(590, 760)
        a = rng.uniform(0, 180)
        ll.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(8, 20):.0f}" ry="{rng.uniform(3, 7):.0f}" transform="rotate({a:.0f} {x:.0f} {y:.0f})" fill="{rng.choice(["#5a4620", "#6f5528", "#3e3016", "#83662f"])}" opacity="0.85"/>')
    P.add(f'<g filter="{P.blur(1.4)}">' + "".join(ll) + "</g>")
    P.haze(0, 760, "#4c5730", 0.18)
    # eel body: long S-curve
    spine = smooth_spine([(250, 300), (380, 270), (520, 330), (650, 420), (790, 440), (930, 390), (1060, 420), (1180, 500), (1260, 560)], 140)
    n = len(spine)
    ws = [42 * (0.72 + 0.28 * math.cos(min(math.pi, i / n * 1.2))) * (1 - 0.75 * (i / n) ** 2.2) + 3 for i in range(n)]
    ws[0] = 30; ws[1] = 36; ws[2] = 40
    outl = tube(spine, ws)
    g, d, ec = P.shaded(outl, "#2f2a20", "#6d6146", "#0b0906", ldir=(-0.3, -0.95), rim="#d6c58a", rim_w=6)
    # anal fin along the underside
    fin = []
    for i in range(10, n - 4):
        x, y = spine[i]
        a = math.atan2(spine[min(n - 1, i + 1)][1] - spine[i - 1][1], spine[min(n - 1, i + 1)][0] - spine[i - 1][0])
        nx, ny = -math.sin(a), math.cos(a)
        fin.append((x + nx * (ws[i] + 16 * (1 - i / n) + 4), y + ny * (ws[i] + 16 * (1 - i / n) + 4)))
    fin_poly = [tuple(spine[i]) for i in range(10, n - 4)][::-1] + fin
    P.add(f'<path d="{catmull(fin_poly)}" fill="#4a3d2a" opacity="0.55"/>')
    P.add(P.strokes(fin_poly, 300, lambda x, y: 1.6, length=(6, 18), width=(0.4, 0.8), colors=("#2a2218", "#7a6a4c"), op=(0.2, 0.5), seed=5))
    P.add(g)
    # orange-yellow throat & belly band on anterior third
    belly = tube(spine[:n // 2], [w * 0.5 for w in ws[:n // 2]])
    P.add(f'<g clip-path="{ec}"><path d="{catmull(belly)}" fill="{P.lin([(0, "#e09a3a"), (1, "#6a4a1a", 0)], 0, 0, 1, 0)}" transform="translate(0 22)" filter="{P.blur(8)}"/></g>')
    # mottling & lateral line pores
    mt = []
    for i in range(0, n, 2):
        x, y = spine[i]
        for k in range(2):
            mt.append(f'<ellipse cx="{x + rng.gauss(0, 6):.1f}" cy="{y + rng.gauss(-ws[i] * 0.3, ws[i] * 0.25):.1f}" rx="{rng.uniform(4, 12):.1f}" ry="{rng.uniform(2, 6):.1f}" fill="#151209" opacity="0.35"/>')
        if i % 4 == 0:
            mt.append(f'<circle cx="{x:.1f}" cy="{y - ws[i] * 0.05:.1f}" r="1.6" fill="#d9c890" opacity="0.6"/>')
    P.add(f'<g clip-path="{ec}">' + "".join(mt) + "</g>")
    # head detail
    hx, hy = spine[0]
    P.add(f'<path d="M{hx - 20} {hy + 8} q14 10 40 8" stroke="#120f09" stroke-width="2.5" fill="none"/>')
    P.add(P.eye(hx + 18, hy - 10, 5, iris="#5a4a2a", pupil="#050402"))
    P.add(f'<path d="M{hx - 22} {hy + 4} q-6 -4 -2 -10" stroke="#d6c58a" stroke-width="2" fill="none" opacity="0.6"/>')
    # small fish near the head + faint electric field
    for (x, y, s) in [(110, 260, 1.0), (140, 300, 0.8), (90, 330, 0.7)]:
        P.add(f'<g transform="translate({x} {y}) scale({s})"><ellipse cx="0" cy="0" rx="20" ry="8" fill="{P.lin([(0, "#cfd2b5"), (1, "#7d7f60")])}"/><path d="M18 0 l14 -9 l0 18 Z" fill="#a9ac8a"/><circle cx="-12" cy="-2" r="2" fill="#000"/></g>')
    arcs = []
    for k in range(7):
        a0 = rng.uniform(2.4, 3.8)
        pts = [(hx - 10, hy)]
        for j in range(5):
            r = 30 + j * 26
            pts.append((hx - 10 + math.cos(a0 + rng.gauss(0, 0.2)) * r, hy + math.sin(a0 + rng.gauss(0, 0.2)) * r))
        arcs.append(f'<path d="M{" L".join(f"{x:.0f} {y:.0f}" for x, y in pts)}" stroke="#bff3ff" stroke-width="1.4" fill="none" opacity="0.35"/>')
    P.add(f'<g style="mix-blend-mode:screen" filter="{P.blur(0.8)}">' + "".join(arcs) + "</g>")
    P.add(P.glow(hx - 60, hy, 160, "#9fe8ff", 0.12))
    P.finish("Electrophorus voltai", 14, grade=("#9a8a40", 0.14, "soft-light"), vignette=0.7)
    return P


# ====================================================================== BSLO
def leech(P, ctrl, w, seed=1, sucker=False):
    spn = smooth_spine(ctrl, 80)
    n = len(spn)
    ws = [w * (0.06 + 0.94 * math.sin(math.pi * (i + 0.5) / n) ** 0.6) for i in range(n)]
    outl = tube(spn, ws)
    g, d, c = P.shaded(outl, "#3c4423", "#7d8a48", "#10140a", ldir=(-0.4, -0.9), rim="#e6f0b0", rim_w=4, tex=P.texture(0.5, 3, 0.4, seed=seed))
    o = [g]
    # orange longitudinal stripes with black dots
    for off, col in [(-0.45, "#c9782a"), (0.45, "#c9782a"), (0, "#6b6a2c")]:
        stripe = [(x - math.sin(math.atan2(spn[min(n - 1, i + 1)][1] - spn[max(0, i - 1)][1], spn[min(n - 1, i + 1)][0] - spn[max(0, i - 1)][0])) * ws[i] * off,
                   y + math.cos(math.atan2(spn[min(n - 1, i + 1)][1] - spn[max(0, i - 1)][1], spn[min(n - 1, i + 1)][0] - spn[max(0, i - 1)][0])) * ws[i] * off) for i, (x, y) in enumerate(spn)]
        o.append(f'<g clip-path="{c}"><path d="{catmull(stripe, closed=False)}" stroke="{col}" stroke-width="{w * 0.16:.1f}" fill="none" opacity="0.85"/></g>')
    rng = random.Random(seed)
    dots = []
    for i in range(2, n - 2, 3):
        x, y = spn[i]
        dots.append(f'<circle cx="{x + rng.gauss(0, 2):.1f}" cy="{y + rng.gauss(0, ws[i] * 0.3):.1f}" r="{ws[i] * 0.08:.1f}" fill="#0b0d06" opacity="0.8"/>')
    # annuli rings
    ann = []
    for i in range(1, n - 1):
        x, y = spn[i]
        a = math.atan2(spn[i + 1][1] - spn[i - 1][1], spn[i + 1][0] - spn[i - 1][0])
        nx, ny = -math.sin(a), math.cos(a)
        ann.append(f"M{x + nx * ws[i]:.1f} {y + ny * ws[i]:.1f} L{x - nx * ws[i]:.1f} {y - ny * ws[i]:.1f}")
    o.append(f'<g clip-path="{c}"><path d="{" ".join(ann)}" stroke="#141a0b" stroke-width="0.9" opacity="0.4"/>' + "".join(dots) + "</g>")
    # specular wet highlight
    o.append(f'<g clip-path="{c}"><path d="{catmull(spn, closed=False)}" stroke="#f6ffd8" stroke-width="{w * 0.18:.1f}" fill="none" opacity="0.35" transform="translate({-w * 0.25:.1f} {-w * 0.35:.1f})" filter="{P.blur(2)}"/></g>')
    if sucker:
        x, y = spn[-1]
        o.append(f'<ellipse cx="{x:.0f}" cy="{y + 2:.0f}" rx="{w * 0.75:.1f}" ry="{w * 0.35:.1f}" fill="#262c14"/>')
    return "".join(o)


def bslo():
    P = Plate("bslo", seed=131)
    P.sky([(0, "#7fa58a"), (0.4, "#5f8a6c"), (1, "#24402e")])
    P.light_rays(800, -60, 10, 0.4, 900, "#f2f5d0", op=0.14, seed=2, blur=18)
    rng = random.Random(3)
    # submerged plant stems (blurred bg)
    P.grass(420, 520, 60, ["#3f6b45", "#4d7d50", "#335a3a"], 200, 420, seed=4, lean=0.02, wmin=3, wmax=7, blur=6, op=0.75)
    # muddy bottom with pebbles
    P.add(f'<path d="M-20 560 Q400 530 800 560 Q1000 575 1220 550 L1220 770 L-20 770 Z" fill="{P.lin([(0, "#6b6a48"), (1, "#3a3526")])}" filter="{P.texture(0.2, 4, 0.6, seed=5)}"/>')
    pb = []
    for k in range(70):
        x, y = rng.uniform(0, 1200), rng.uniform(570, 760)
        r = rng.uniform(6, 22) * (0.5 + (y - 560) / 200)
        pts = ellipse_pts(x, y, r * 1.3, r, 10, rng.uniform(0, 3), 0.15, k)
        pb.append(f'<path d="{catmull(pts)}" fill="{rng.choice(["#8d8667", "#a59c78", "#6f6a50", "#b9ae88"])}"/>')
        pb.append(f'<ellipse cx="{x - r * 0.3:.0f}" cy="{y - r * 0.4:.0f}" rx="{r * 0.5:.1f}" ry="{r * 0.25:.1f}" fill="#fff" opacity="0.18"/>')
    P.add("<g>" + "".join(pb) + "</g>")
    # big stone with attached leech
    stone = ellipse_pts(860, 600, 220, 90, 14, 0.05, 0.15, 9)
    g, _, _ = P.shaded(stone, "#7a7656", "#b6ae86", "#2e2c1e", ldir=(-0.4, -0.9), tex=P.texture(0.1, 4, 0.6, seed=9))
    P.add(g)
    P.add(f'<path d="{catmull(stone)}" fill="#6f8a3a" opacity="0.25" filter="{P.texture(0.25, 3, 0.9, seed=10, mode="screen")}"/>')
    # caustics on everything
    cz = []
    for i in range(140):
        x = rng.uniform(-50, 1250); y = rng.uniform(500, 760)
        cz.append(f'<path d="M{x:.0f} {y:.0f} q{rng.uniform(-30, 30):.0f} {rng.uniform(-10, 10):.0f} {rng.uniform(20, 60):.0f} {rng.uniform(-8, 8):.0f}" stroke="#fffbd8" stroke-width="{rng.uniform(1, 2.5):.1f}" fill="none" opacity="{rng.uniform(0.1, 0.3):.2f}"/>')
    P.add(f'<g filter="{P.blur(1.4)}" style="mix-blend-mode:screen">' + "".join(cz) + "</g>")
    # swimming leech (undulating) and attached leech
    P.add(P.shadow(520, 610, 260, 16, 0.3, 14, "#10140a"))
    P.add(leech(P, [(200, 360), (310, 330), (420, 380), (530, 420), (640, 380), (760, 340), (860, 360)], 26, seed=11))
    P.add(leech(P, [(760, 470), (820, 460), (900, 470), (960, 500), (1000, 540)], 22, seed=12, sucker=True))
    # foreground blurred plant
    P.grass(700, 760, 18, ["#2f5a35", "#3d6c40"], 220, 380, seed=13, lean=0.1, wmin=6, wmax=11, blur=9, x0=-40, x1=160)
    P.bokeh(40, ["#ffffff", "#e8f2d0"], 1.5, 4, (0, 0, 1200, 600), op=(0.25, 0.6), seed=14, blur=0.5)
    P.finish("Hirudo medicinalis", 15, grade=("#b9d08a", 0.12, "soft-light"), vignette=0.6)
    return P


# ======================================================================= EHO
def antler(P, base, s=1.0, seed=1, op=1.0):
    rng = random.Random(seed)
    bx, by = base
    main = [(bx, by), (bx + 34 * s, by - 62 * s), (bx + 100 * s, by - 118 * s), (bx + 190 * s, by - 146 * s), (bx + 280 * s, by - 140 * s)]
    spn = smooth_spine(main, 50)
    w = np.linspace(10 * s, 3.5 * s, len(spn))
    o = [f'<path d="{catmull(tube(spn, w))}" fill="{P.lin([(0, "#4a3826"), (0.6, "#8f7656"), (1, "#efe6d2")])}"/>']
    for t, L, a in [(0.06, 90, -2.55), (0.13, 80, -2.35), (0.38, 120, -1.85), (0.56, 115, -1.75), (0.74, 90, -1.6)]:
        i = int(t * (len(spn) - 1))
        x, y = spn[i]
        a += rng.uniform(-0.08, 0.08)
        tip = (x + math.cos(a) * L * s, y + math.sin(a) * L * s)
        mid = ((x + tip[0]) / 2 + 6 * s, (y + tip[1]) / 2 + 4 * s)
        tsp = smooth_spine([(x, y), mid, tip], 16)
        o.append(f'<path d="{catmull(tube(tsp, np.linspace(w[i] * 0.8, 1.8 * s, len(tsp))))}" fill="{P.lin([(0, "#5a4430"), (0.7, "#a58c6a"), (1, "#f4ecda")], 0, 1, 0, 0)}"/>')
    o.append(f'<path d="{catmull(spn, closed=False)}" stroke="#f5ecd8" stroke-width="{2 * s:.1f}" fill="none" opacity="0.4" transform="translate(-2 -2)"/>')
    return f'<g opacity="{op}">' + "".join(o) + "</g>"


ELK_RAW = [(232, 126), (250, 112), (284, 138), (306, 160), (332, 176), (360, 166), (376, 160), (366, 190), (392, 222), (440, 288), (500, 330), (620, 340),
       (760, 344), (820, 368), (838, 386), (838, 440), (816, 520), (812, 600), (814, 680), (818, 698), (792, 700), (790, 610), (782, 520), (762, 484),
       (680, 500), (560, 506), (524, 504), (524, 600), (522, 682), (524, 698), (498, 700), (498, 600), (488, 520), (470, 482), (430, 452), (380, 380),
       (322, 262), (282, 196), (256, 162), (240, 142)]


def etf(p):
    x, y = p
    if y < 340:
        k = (340 - y) / 340
        y = 340 - (340 - y) * 0.66
        x = x + (500 - x) * 0.22 * (1 - 0.3 * k) if x < 520 else x
    if y > 506:
        y = 506 + (y - 506) * 0.78
    return (x, y + 40)


ELK = [etf(p) for p in ELK_RAW]


def eho():
    P = Plate("eho", seed=141)
    P.sky([(0, "#8aa2b8"), (0.45, "#e9cfb0"), (0.6, "#f6dcb8"), (1, "#c9b08a")])
    P.add(P.glow(980, 330, 380, "#ffe6bc", 0.8))
    P.ridge(330, 170, "#8e98a6", seed=2, blur=5, octaves=4, op=0.85)
    P.ridge(380, 120, "#6f7b80", seed=3, blur=3, octaves=4, op=0.9)
    rng = random.Random(4)
    tr = []
    for k in range(70):
        x = rng.uniform(-20, 1220); h = rng.uniform(40, 120); y = 430 + rng.uniform(-10, 10)
        tr.append(f'<path d="M{x:.0f} {y - h:.0f} L{x + h * 0.22:.0f} {y:.0f} L{x - h * 0.22:.0f} {y:.0f} Z" fill="#3f4b3e"/>')
    P.add(f'<g filter="{P.blur(2.4)}" opacity="0.9">' + "".join(tr) + "</g>")
    P.haze(360, 480, "#f7e2c4", 0.75)
    P.add(f'<path d="M-20 450 Q400 430 800 455 Q1000 465 1220 445 L1220 770 L-20 770 Z" fill="{P.lin([(0, "#a6a36a"), (0.5, "#7f7d46"), (1, "#4c4a28")])}"/>')
    P.grass(450, 560, 600, ["#b9b277", "#8f8b52", "#d1c58a", "#6f6c3a"], 14, 40, seed=5, blur=1.4)
    # cows in the distance: same silhouette, small, grazing (head-down handled by rotation), blurred
    for (x, y, s, fl) in [(930, 500, 0.2, 1), (1030, 506, 0.18, -1), (170, 512, 0.2, 1)]:
        pts = [((px - 530) * s * fl + x, (py - 700) * s + y) for px, py in ELK]
        P.add(f'<path d="{catmull(pts)}" fill="#7a5a3e" opacity="0.85" filter="{P.blur(1.3)}"/>')
    P.add(P.shadow(650, 700, 300, 22, 0.45, 12, "#2a2414"))
    # far legs
    for pts in [[etf(p) for p in [(560, 480), (600, 480), (596, 600), (594, 684), (572, 690), (568, 600)]], [etf(p) for p in [(720, 470), (760, 480), (750, 600), (748, 684), (726, 690), (726, 600)]]]:
        g, _, _ = P.shaded(pts, "#3a2a1e", "#6a5038", "#140e08", ldir=(0.6, -0.8))
        P.add(g)
    g, d, bc = P.shaded(ELK, "#a98258", "#e1bd8c", "#4a3420", ldir=(0.6, -0.8), rim="#ffe6bc", rim_w=9)
    P.add(g)
    # coat zones: dark legs, dark neck/mane, pale rump
    P.add(f'<g clip-path="{bc}">'
          f'<path d="M300 170 L420 240 L520 370 L470 540 L390 430 Z" fill="#4a3424" opacity="0.85" filter="{P.blur(14)}"/>'
          f'<rect x="470" y="570" width="100" height="160" fill="#3a281a" opacity="0.8" filter="{P.blur(10)}"/>'
          f'<rect x="760" y="570" width="100" height="160" fill="#3a281a" opacity="0.8" filter="{P.blur(10)}"/>'
          f'<ellipse cx="820" cy="460" rx="40" ry="60" fill="#f2dfb8" filter="{P.blur(9)}"/></g>')
    def ang(x, y):
        if x < 480 and y < 510:
            return 1.9
        if y > 560:
            return 1.57
        return 0.05
    P.add(P.strokes(ELK, 3000, ang, length=(6, 15), width=(0.5, 1.2), colors=("#c8a47a", "#9a7a52", "#6e5436", "#e6cfa8"), op=(0.2, 0.55), clip=bc, seed=6))
    # shaggy mane fringe under neck
    P.add(P.strokes([etf(p) for p in [(380, 380), (430, 452), (470, 500), (440, 520), (380, 450), (340, 380)]], 360, lambda x, y: 1.75, length=(16, 36), width=(0.8, 1.6), colors=("#2a1c12", "#4e3624", "#6e5038"), op=(0.4, 0.85), bend=0.3, seed=8))
    # hooves
    for (x, y) in [etf((511, 698)), etf((805, 698))]:
        P.add(f'<path d="M{x - 14} {y} l28 0 l-4 -14 l-20 0 Z" fill="#15100a"/>')
    # face details
    nx_, ny_ = etf((238, 124)); P.add(f'<ellipse cx="{nx_:.0f}" cy="{ny_:.0f}" rx="9" ry="7" fill="#1a120c"/>')
    a1, a2, a3 = etf((234, 136)), etf((244, 156)), etf((262, 158))
    P.add(f'<path d="M{a1[0]:.0f} {a1[1]:.0f} Q{a2[0]:.0f} {a2[1]:.0f} {a3[0]:.0f} {a3[1]:.0f}" stroke="#1a100a" stroke-width="4" fill="none"/>')
    ex_, ey_ = etf((292, 168)); P.add(P.eye(ex_, ey_, 5.5, iris="#2a1608", pupil="#000"))
    ea = etf((360, 168)); P.add(f'<path d="M{ea[0]:.0f} {ea[1]:.0f} q26 -22 44 -20 q-6 18 -36 32 Z" fill="#6a4c32" stroke="#2a1c12" stroke-width="1.5"/>')
    b1 = etf((200, 96)); P.add(f'<ellipse cx="{b1[0] - 30:.0f}" cy="{b1[1]:.0f}" rx="60" ry="26" fill="#ffffff" opacity="0.35" filter="{P.blur(14)}"/>')
    P.add(f'<ellipse cx="{b1[0] - 70:.0f}" cy="{b1[1] - 20:.0f}" rx="50" ry="22" fill="#ffffff" opacity="0.22" filter="{P.blur(18)}"/>')
    P.add(antler(P, etf((322, 168)), 1.0, seed=2, op=0.75))
    P.add(antler(P, etf((312, 162)), 1.08, seed=1))
    P.grass(650, 760, 300, ["#9a955c", "#7a7440", "#c1b87c"], 30, 80, seed=10, blur=2.4, lean=0.2)
    P.finish("Cervus canadensis", 16, grade=("#ffcf98", 0.12, "soft-light"), vignette=0.5)
    return P


# ===================================================================== PUMA
def po_puma():
    P = Plate("po_puma", seed=151)
    P.sky([(0, "#4a5f7e"), (0.45, "#d99a6a"), (0.62, "#f2b07a"), (1, "#a0603e")])
    P.add(P.glow(260, 360, 360, "#ffd29a", 0.8))
    P.ridge(420, 200, "#a7684a", seed=2, blur=4, octaves=3, op=0.8)
    P.ridge(470, 140, "#8a4f36", seed=3, blur=2.5, octaves=4, op=0.95)
    P.haze(350, 520, "#ffcf98", 0.55)
    ledge = [(-20, 580), (200, 560), (460, 555), (760, 560), (980, 570), (1220, 585), (1220, 770), (-20, 770)]
    g, _, lc = P.shaded(ledge, "#8a5a3c", "#d1946a", "#3a2216", ldir=(-0.6, -0.8), tex=P.texture(0.06, 5, 0.65, seed=4))
    P.add(g)
    rng = random.Random(5)
    cr = []
    for k in range(40):
        x = rng.uniform(0, 1200); y = rng.uniform(580, 760)
        cr.append(f'<path d="M{x:.0f} {y:.0f} l{rng.uniform(20, 80):.0f} {rng.uniform(-6, 6):.0f}" stroke="#3a2216" stroke-width="{rng.uniform(1, 3):.1f}" opacity="0.5"/>')
        cr.append(f'<path d="M{x:.0f} {y - 2:.0f} l{rng.uniform(20, 80):.0f} {rng.uniform(-6, 6):.0f}" stroke="#f2c49a" stroke-width="1" opacity="0.35"/>')
    P.add(f'<g clip-path="{lc}">' + "".join(cr) + "</g>")
    P.add(P.shadow(660, 572, 300, 18, 0.55, 9, "#2a1408"))
    furc = ("#c99a6a", "#a8784c", "#e2bc8c", "#7d5636")
    # tail (long, thick, dark tip)
    tsp = smooth_spine([(855, 395), (930, 420), (985, 480), (1000, 545), (975, 585)], 40)
    tail = tube(tsp, np.linspace(19, 15, len(tsp)))
    g, _, tc = P.shaded(tail, "#b07f52", "#e0b583", "#4a2e1a", ldir=(-0.6, -0.8), rim="#ffd8a8", rim_w=4)
    P.add(g)
    P.add(f'<g clip-path="{tc}"><circle cx="{tsp[-1][0]:.0f}" cy="{tsp[-1][1]:.0f}" r="40" fill="#2a1c12" filter="{P.blur(7)}"/></g>')
    P.add(P.strokes(tail, 200, lambda x, y: 1.0, length=(4, 9), width=(0.5, 1), colors=furc, op=(0.2, 0.5), clip=tc, seed=3))
    # far legs (behind, darker)
    for pts in [[(600, 450), (628, 452), (632, 520), (630, 560), (604, 566), (606, 520)],
                [(782, 440), (816, 452), (822, 520), (830, 560), (802, 566), (790, 500)]]:
        g, _, _ = P.shaded(pts, "#8a5e3a", "#b9885a", "#3a2414", ldir=(-0.6, -0.8))
        P.add(g)
    sil = [(364, 352), (372, 330), (390, 310), (412, 296), (424, 268), (440, 292), (466, 290), (482, 270), (494, 302), (520, 326), (590, 344), (700, 348),
           (800, 352), (852, 378), (870, 420), (866, 462), (852, 510), (856, 548), (852, 566), (816, 568), (818, 530), (806, 478), (730, 470), (632, 472),
           (604, 480), (594, 530), (590, 566), (550, 568), (556, 520), (542, 452), (504, 404), (424, 392), (384, 380)]
    HS = 1.32
    def htf(p):
        x, y = p
        if x < 530:
            w = min(1, (530 - x) / 60)
            s_ = 1 + (HS - 1) * w
            return (530 + (x - 530) * s_, 352 + (y - 352) * s_)
        return p
    sil = [htf(p) for p in sil]
    g, d, bc = P.shaded(sil, "#b98a5a", "#edc493", "#4e3220", ldir=(-0.6, -0.8), rim="#ffe2b4", rim_w=8)
    P.add(g)
    # pale underparts & chest, darker dorsal line
    P.add(f'<g clip-path="{bc}"><path d="M520 420 Q600 490 800 468 L820 520 L500 520 Z" fill="#f2dcbc" opacity="0.55" filter="{P.blur(12)}"/>'
          f'<path d="M500 330 Q680 336 860 372" stroke="#6e4628" stroke-width="22" fill="none" opacity="0.35" filter="{P.blur(10)}"/>'
          f'<path d="M820 400 Q860 440 850 520" stroke="#5a3a20" stroke-width="18" fill="none" opacity="0.35" filter="{P.blur(9)}"/>'
          f'<path d="M560 440 Q600 470 600 560" stroke="#5a3a20" stroke-width="14" fill="none" opacity="0.3" filter="{P.blur(8)}"/></g>')
    def ang(x, y):
        if x < 520:
            return math.atan2(y - 340, x - 450) + 1.4
        if y > 470:
            return 1.57
        return 0.08
    P.add(P.strokes(sil, 2600, ang, length=(5, 12), width=(0.4, 1.0), colors=furc, op=(0.18, 0.5), clip=bc, seed=6))
    face_g = []
    _P_add = P.add
    P.add = face_g.append
    # face: muzzle white, black whisker-pad mark, nose, eye, ear interior
    P.add(f'<g clip-path="{bc}"><ellipse cx="392" cy="374" rx="30" ry="18" fill="#f8efe2" filter="{P.blur(3)}"/>'
          f'<ellipse cx="402" cy="366" rx="9" ry="7" fill="#2a1a10" opacity="0.75" filter="{P.blur(2.5)}"/>'
          f'<ellipse cx="428" cy="348" rx="16" ry="30" fill="#5a3a20" opacity="0.35" filter="{P.blur(6)}"/></g>')
    P.add(f'<path d="M362 350 q2 -10 12 -8 q4 6 -2 14 Z" fill="#b97a6a"/>')
    P.add(P.path("M372 368 q8 8 22 6", stroke="#2a1a10", sw=1.6, op=0.8))
    P.add(f'<path d="M402 326 q12 -10 26 -4" stroke="#2a1a10" stroke-width="2.5" fill="none" opacity="0.6"/>')
    P.add(P.eye(416, 330, 7, iris="#c9a43a", pupil="#120c04", ring="#2a1c12", pupil_r=0.42))
    P.add(f'<path d="M428 272 l6 18 l-12 2 Z" fill="#3a2414" opacity="0.8"/><path d="M482 274 l8 22 l-14 0 Z" fill="#3a2414" opacity="0.6"/>')
    P.add(P.path("M382 372 q-48 -6 -92 4 M384 376 q-44 6 -82 24 M386 368 q-42 -18 -86 -22", stroke="#fff8ea", sw=0.8, op=0.6))
    P.add = _P_add
    P.add(f'<g transform="translate(530 352) scale({HS}) translate(-530 -352)">' + ''.join(face_g) + '</g>')
    # paws
    for (x, y) in [(570, 566), (834, 566)]:
        P.add(f'<ellipse cx="{x}" cy="{y}" rx="24" ry="7" fill="{P.lin([(0, "#e2b480"), (1, "#7a5232")])}"/>')
    P.finish("Puma concolor", 17, grade=("#ff9a5a", 0.12, "soft-light"), vignette=0.55)
    return P


# ======================================================================= FLO
def flo():
    P = Plate("flo", seed=161)
    P.sky([(0, "#7ea6c8"), (0.5, "#e6d2a6"), (1, "#c29a5e")])
    P.ridge(430, 40, "#8b7b55", seed=2, blur=4, op=0.7)
    # eucalyptus trunks (blurred)
    for (x, w) in [(120, 40), (1020, 55), (1130, 30)]:
        P.add(f'<rect x="{x}" y="0" width="{w}" height="470" fill="{P.lin([(0, "#e2d8c4"), (1, "#a39a86")], 0, 0, 1, 0)}" filter="{P.blur(5)}"/>')
    P.canopy(-40, "#6f7d4a", n=30, rmin=40, rmax=110, seed=3, blur=10, op=0.6)
    P.add(f'<path d="M-20 440 L1220 430 L1220 770 L-20 770 Z" fill="{P.lin([(0, "#c4a265"), (1, "#7a5a32")])}" filter="{P.texture(0.2, 4, 0.5, seed=4)}"/>')
    P.grass(430, 520, 400, ["#d7bc7f", "#b9985a", "#a2814a"], 15, 50, seed=5, blur=1.6, lean=0.2)
    # fallen log
    spn = smooth_spine([(-40, 640), (300, 610), (700, 600), (1000, 620), (1240, 610)], 50)
    lg = tube(spn, np.linspace(70, 55, len(spn)))
    g, _, lc = P.shaded(lg, "#7a6248", "#c9ad88", "#2e2216", ldir=(-0.5, -0.86), tex=P.texture(0.25, 4, 0.6, seed=6))
    P.add(g)
    P.add(P.strokes(lg, 300, lambda x, y: 0, length=(20, 70), width=(0.8, 2), colors=("#3a2a1c", "#5a4430", "#e6d4b4"), op=(0.25, 0.6), bend=0.04, clip=lc, seed=7))
    P.add(P.shadow(600, 560, 220, 16, 0.5, 9, "#2a1a0c"))
    # lizard: upright posture (bipedal threat display) facing viewer-left
    sc = ("#8a6c4a", "#c9a676", "#3a2a1a")
    # tail
    tsp = smooth_spine([(690, 520), (790, 560), (900, 575), (1010, 560), (1100, 540)], 50)
    tail = tube(tsp, np.linspace(22, 4, len(tsp)))
    g, _, tc = P.shaded(tail, *sc, ldir=(-0.5, -0.86), rim="#ffe2b0", rim_w=3)
    P.add(g)
    P.add(P.strokes(tail, 300, lambda x, y: 0, length=(3, 6), width=(1, 2), colors=("#4a3622", "#b8946a", "#6a5034"), op=(0.3, 0.7), clip=tc, seed=8))
    # hind legs
    for ctrl in [[(640, 500), (690, 540), (660, 575)], [(700, 505), (760, 545), (730, 578)]]:
        l, s_ = limb(P, ctrl, [22, 14, 9], *sc, rim="#ffe2b0")
        P.add(l)
        P.add(P.path(f"M{s_[-1][0]:.0f} {s_[-1][1]:.0f} l-22 4 M{s_[-1][0]:.0f} {s_[-1][1]:.0f} l-14 10 M{s_[-1][0]:.0f} {s_[-1][1]:.0f} l6 10", stroke="#4a3622", sw=3, extra='stroke-linecap="round"'))
    # torso upright
    torso = [(560, 380), (600, 350), (650, 370), (700, 440), (715, 500), (680, 530), (630, 520), (590, 470), (565, 420)]
    g, _, tcl = P.shaded(torso, *sc, ldir=(-0.5, -0.86), rim="#ffe2b0", rim_w=5)
    P.add(g)
    P.add(P.strokes(torso, 700, lambda x, y: 1.0, length=(2, 5), width=(1.2, 2.2), colors=("#4a3622", "#d8b686", "#6a5034", "#2a1e12"), op=(0.25, 0.7), clip=tcl, seed=9))
    # frill: big extended collar (behind head)
    fc = (560, 330)
    frill = []
    pts = []
    for k in range(25):
        a = math.pi * 2 * k / 25
        r = 165 * (1 + 0.08 * math.sin(5 * a)) * (0.92 if math.sin(a) > 0 else 1.0)
        pts.append((fc[0] + math.cos(a) * r * 0.95, fc[1] + math.sin(a) * r * 0.82))
    fg = P.rad([(0, "#7a1e10"), (0.35, "#c9452a"), (0.65, "#e88a3a"), (0.88, "#f2c25a"), (1, "#5a3a1e")])
    frill.append(f'<path d="{catmull(pts)}" fill="{fg}" filter="{P.texture(0.6, 3, 0.35, seed=10)}"/>')
    frill.append(f'<path d="{catmull(pts)}" fill="none" stroke="#3a2412" stroke-width="3" opacity="0.7"/>')
    for k in range(14):
        a = -math.pi + k * (2 * math.pi / 14) + 0.1
        frill.append(f'<path d="M{fc[0]} {fc[1]} L{fc[0] + math.cos(a) * 160 * 0.95:.0f} {fc[1] + math.sin(a) * 160 * 0.82:.0f}" stroke="#4a1a0c" stroke-width="5" opacity="0.45"/>')
        frill.append(f'<path d="M{fc[0]} {fc[1]} L{fc[0] + math.cos(a) * 160 * 0.95:.0f} {fc[1] + math.sin(a) * 160 * 0.82:.0f}" stroke="#ffd9a0" stroke-width="1.4" opacity="0.4" transform="translate(-2 -2)"/>')
    # scales on frill
    fs = P.strokes(pts, 600, lambda x, y: math.atan2(y - fc[1], x - fc[0]), length=(2, 5), width=(1.5, 2.5), colors=("#7a2a14", "#f2b25a", "#a83a1e"), op=(0.2, 0.5), clip=P.clip(catmull(pts)), seed=11)
    frill.append(fs)
    P.add("".join(frill))
    # front limbs raised
    for ctrl in [[(590, 400), (560, 450), (580, 480)], [(640, 410), (650, 460), (676, 470)]]:
        l, s_ = limb(P, ctrl, [14, 10, 7], *sc, rim="#ffe2b0")
        P.add(l)
    # head with open mouth (yellow-pink gape)
    head = [(452, 326), (470, 292), (520, 276), (580, 284), (612, 312), (610, 352), (576, 376), (520, 380), (470, 362)]
    g, _, hc = P.shaded(head, "#7d6244", "#c9a878", "#33241a", ldir=(-0.5, -0.86), rim="#ffe8b8", rim_w=4)
    P.add(g)
    P.add(f'<path d="M452 322 L560 330 L456 374 Q446 350 452 322 Z" fill="{P.rad([(0, "#fff0b0"), (0.6, "#f4c46a"), (1, "#d07a4a")], cx=0.3)}" stroke="#3a2412" stroke-width="2"/>')
    P.add(P.path("M458 330 l6 6 l6 -6 l6 6 l6 -6 M460 366 l6 -5 l6 5 l6 -5", stroke="#fffaf0", sw=1.2, op=0.8))
    P.add(P.strokes(head, 300, lambda x, y: 0, length=(2, 4), width=(1.2, 2), colors=("#4a3622", "#d8b686"), op=(0.3, 0.6), clip=hc, seed=12))
    P.add(P.eye(556, 304, 7, iris="#c9902a", pupil="#100802", ring="#3a2a1a", pupil_r=0.4))
    P.finish("Chlamydosaurus kingii", 19, grade=("#ffc070", 0.12, "soft-light"), vignette=0.5)
    return P


# ======================================================================= GSO
def gso():
    P = Plate("gso", seed=171)
    P.sky([(0, "#cfe3d2"), (0.6, "#9fc3a6"), (1, "#5d8a68")])
    P.light_rays(900, -60, 10, 0.5, 900, "#fffbe0", op=0.2, seed=2, blur=22)
    # jungle depth layers
    for (x, w, b, c) in [(60, 90, 10, "#3f5a44"), (330, 50, 14, "#56725a"), (820, 70, 12, "#4a6650"), (1080, 120, 7, "#2c4232")]:
        P.add(f'<rect x="{x}" y="-20" width="{w}" height="800" fill="{c}" filter="{P.blur(b)}"/>')
    P.canopy(-60, "#3c6a48", n=40, rmin=50, rmax=130, seed=3, blur=16, op=0.7)
    P.bokeh(40, ["#e8f6c8", "#ffffff", "#c8e8a0"], 10, 40, (0, 0, 1200, 750), op=(0.15, 0.45), seed=4, blur=8)
    P.canopy(640, "#2c4a34", n=40, rmin=40, rmax=100, seed=5, blur=10, op=0.85)
    # foreground leaves (sharp) lower-left
    rng = random.Random(6)
    lv = []
    for k in range(10):
        x0, y0 = rng.uniform(-40, 220), rng.uniform(560, 780)
        a = rng.uniform(-1.2, -0.2); L = rng.uniform(160, 260)
        pts = [(x0, y0), (x0 + math.cos(a) * L * 0.5 - math.sin(a) * 40, y0 + math.sin(a) * L * 0.5 + math.cos(a) * 40), (x0 + math.cos(a) * L, y0 + math.sin(a) * L), (x0 + math.cos(a) * L * 0.5 + math.sin(a) * 40, y0 + math.sin(a) * L * 0.5 - math.cos(a) * 40)]
        lv.append(f'<path d="{catmull(pts)}" fill="{P.lin([(0, "#1f4a2a"), (1, "#4f8a4a")])}"/><path d="M{x0:.0f} {y0:.0f} L{x0 + math.cos(a) * L:.0f} {y0 + math.sin(a) * L:.0f}" stroke="#a8d08a" stroke-width="1.4" opacity="0.5"/>')
    P.add(f'<g filter="{P.blur(2.5)}">' + "".join(lv) + "</g>")
    # gliding snake: flattened S-body, viewed from below-side
    spine = smooth_spine([(240, 230), (360, 200), (470, 260), (560, 340), (660, 360), (760, 300), (860, 260), (960, 300), (1040, 380), (1110, 430)], 160)
    n = len(spine)
    ws = [20 * (0.55 + 0.45 * math.sin(math.pi * min(1, (i + 6) / (n * 0.95)))) * (1 - 0.8 * (i / n) ** 3) + 2 for i in range(n)]
    outl = tube(spine, ws)
    P.add(f'<path d="{catmull(outl)}" fill="#000" opacity="0.25" filter="{P.blur(14)}" transform="translate(30 140)"/>')
    g, d, sc = P.shaded(outl, "#1d2a1a", "#5f8a3a", "#050805", ldir=(-0.4, -0.9), rim="#e8ffb8", rim_w=4)
    P.add(g)
    # green scale pattern with black edges + red/orange dorsal spots
    pat = []
    for i in range(2, n - 2):
        x, y = spine[i]
        a = math.atan2(spine[i + 1][1] - spine[i - 1][1], spine[i + 1][0] - spine[i - 1][0])
        nx, ny = -math.sin(a), math.cos(a)
        for v in (-0.55, 0.0, 0.55):
            v += rng.uniform(-0.15, 0.15)
            px, py = x + nx * ws[i] * v, y + ny * ws[i] * v
            pat.append(f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="{ws[i] * 0.16:.1f}" ry="{ws[i] * 0.12:.1f}" transform="rotate({math.degrees(a):.0f} {px:.1f} {py:.1f})" fill="{rng.choice(["#8fd04a", "#6fb83a", "#a8e060"])}" opacity="0.8"/>')
        if i % 7 == 0:
            pat.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{ws[i] * 0.22:.1f}" fill="{rng.choice(["#e8502a", "#f07a2a", "#d83a20"])}"/>')

    P.add(f'<g clip-path="{sc}">' + "".join(pat) + "</g>")
    # head
    hx, hy = spine[0]
    head = ellipse_pts(hx - 16, hy + 2, 30, 17, 14, -0.15)
    g, _, hc = P.shaded(head, "#2a3a20", "#7aa04a", "#0a120a", ldir=(-0.4, -0.9), rim="#eaffc0", rim_w=3)
    P.add(g)
    P.add(f'<g clip-path="{hc}"><path d="M{hx - 50} {hy - 4} L{hx + 14} {hy - 6}" stroke="#ffe04a" stroke-width="3" opacity="0.7"/></g>')
    P.add(P.eye(hx - 24, hy - 4, 4.5, iris="#d9b84a", pupil="#000", pupil_r=0.5))
    P.add(P.path(f"M{hx - 46} {hy + 6} q14 4 28 2", stroke="#0a120a", sw=1.4))
    P.finish("Chrysopelea paradisi", 2, grade=("#d8ffb0", 0.08, "soft-light"), vignette=0.5)
    return P


# ======================================================================== WO
def walrus(P, ox, oy, s, seed=1, flip=False, tusks=True):
    X = lambda pts: [((-x if flip else x) * s + ox, y * s + oy) for x, y in pts]
    out = []
    body = X([(-150, -110), (-110, -170), (-20, -200), (90, -180), (200, -120), (280, -60), (320, -10), (250, 10), (100, 14), (-60, 10), (-160, -20), (-190, -70)])
    g, d, bc = P.shaded(body, "#9a6a54", "#d8a88a", "#3a2218", ldir=(-0.5 if not flip else 0.5, -0.86), rim="#fff0e2", rim_w=8 * s, tex=P.texture(0.06, 4, 0.55, seed=seed))
    out.append(g)
    rng = random.Random(seed)
    wr = []
    for k in range(int(60 * s)):
        x, y = X([(rng.uniform(-150, 260), rng.uniform(-170, 0))])[0]
        wr.append(f'<path d="M{x:.0f} {y:.0f} q{rng.uniform(-10, 10) * s:.1f} {12 * s:.1f} {rng.uniform(-6, 6) * s:.1f} {26 * s:.1f}" stroke="#4a2c20" stroke-width="{1.4 * s:.1f}" fill="none" opacity="0.45"/>')
    out.append(f'<g clip-path="{bc}">' + "".join(wr) + "</g>")
    out.append(P.strokes(body, int(500 * s), lambda x, y: 1.4, length=(2 * s, 5 * s), width=(0.5, 1), colors=("#c08a6a", "#6a4232", "#e8c0a0"), op=(0.2, 0.5), clip=bc, seed=seed + 1))
    # fore flipper
    fl = X([(-60, -20), (-20, -30), (10, 10), (-10, 30), (-80, 30)])
    g, _, _ = P.shaded(fl, "#7a4e3c", "#b88068", "#2e1a12", ldir=(-0.5, -0.86))
    out.append(g)
    # head
    hc = X([(-170, -120)])[0]
    head = X([(-230, -130), (-210, -175), (-160, -190), (-110, -165), (-100, -110), (-130, -70), (-200, -70), (-235, -95)])
    g, _, hcl = P.shaded(head, "#a06e58", "#deae90", "#3e241a", ldir=(-0.5 if not flip else 0.5, -0.86), rim="#fff0e2", rim_w=6 * s)
    out.append(g)
    # muzzle pad with whiskers
    mz = X([(-238, -110), (-215, -130), (-180, -126), (-168, -98), (-195, -80), (-232, -86)])
    out.append(f'<path d="{catmull(mz)}" fill="{P.rad([(0, "#e8bfa0"), (1, "#9a6a50")])}"/>')
    vb = []
    for k in range(40):
        x, y = X([(rng.uniform(-232, -175), rng.uniform(-122, -88))])[0]
        vb.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{1.4 * s:.1f}" fill="#5a3426"/>')
        vb.append(f'<path d="M{x:.1f} {y:.1f} l{(-1 if not flip else 1) * rng.uniform(4, 12) * s:.1f} {rng.uniform(2, 8) * s:.1f}" stroke="#f2e6d0" stroke-width="{0.9 * s:.1f}" opacity="0.8"/>')
    out.append("".join(vb))
    if tusks:
        for dx in (-206, -186):
            p = X([(dx, -84), (dx - 6, -20), (dx + 4, 40)])
            out.append(f'<path d="M{p[0][0]:.1f} {p[0][1]:.1f} Q{p[1][0]:.1f} {p[1][1]:.1f} {p[2][0]:.1f} {p[2][1]:.1f}" stroke="{P.lin([(0, "#e8dcc0"), (1, "#fffaf0")])}" stroke-width="{10 * s:.1f}" fill="none" stroke-linecap="round"/>')
            out.append(f'<path d="M{p[0][0]:.1f} {p[0][1]:.1f} Q{p[1][0]:.1f} {p[1][1]:.1f} {p[2][0]:.1f} {p[2][1]:.1f}" stroke="#a89470" stroke-width="{2 * s:.1f}" fill="none" opacity="0.5" transform="translate({3 * s:.1f} 0)"/>')
    e = X([(-185, -150)])[0]
    out.append(P.eye(e[0], e[1], 4.5 * s, iris="#2a140a", pupil="#000"))
    return "".join(out)


def wo():
    P = Plate("wo", seed=181)
    P.sky([(0, "#6f8fb0"), (0.5, "#c9d6e0"), (0.66, "#e9eef0"), (1, "#c0ccd6")])
    # icebergs far
    for (x, w, h, op) in [(150, 260, 90, 0.8), (880, 340, 120, 0.85), (1100, 180, 60, 0.7)]:
        P.add(f'<path d="M{x} 380 L{x + w * 0.2:.0f} {380 - h:.0f} L{x + w * 0.45:.0f} {380 - h * 0.8:.0f} L{x + w * 0.7:.0f} {380 - h * 1.1:.0f} L{x + w} 380 Z" fill="{P.lin([(0, "#ffffff"), (1, "#b6c8d8")], 0, 0, 1, 1)}" opacity="{op}" filter="{P.blur(2)}"/>')
    water_surface(P, 380, "#4f7590", "#13283a", seed=2, ripples=300)
    P.haze(350, 420, "#e8eef2", 0.6)
    # ice floe
    floe = [(-30, 520), (200, 470), (520, 455), (840, 470), (1100, 490), (1230, 520), (1230, 640), (900, 670), (500, 660), (100, 650), (-30, 620)]
    g, d, fc = P.shaded(floe, "#e6eef4", "#ffffff", "#9fb4c6", ldir=(-0.3, -0.95), tex=P.texture(0.05, 4, 0.35, seed=3))
    P.add(g)
    P.add(f'<path d="M-30 620 L100 650 L500 660 L900 670 L1230 640 L1230 690 L900 720 L500 712 L100 700 L-30 670 Z" fill="{P.lin([(0, "#7fc4d8"), (1, "#2a6a8a")])}" opacity="0.9"/>')
    P.add(f'<g opacity="0.35" filter="{P.blur(3)}"><path d="M-30 690 L1230 690 L1230 760 L-30 760 Z" fill="#cfe6f0"/></g>')
    # walruses
    P.add(P.shadow(880, 520, 200, 16, 0.3, 10, "#3a5266"))
    P.add(f'<g filter="{P.blur(1.2)}">' + walrus(P, 900, 525, 0.62, seed=4, flip=True) + "</g>")
    P.add(P.shadow(300, 520, 160, 14, 0.3, 10, "#3a5266"))
    P.add(f'<g filter="{P.blur(1.0)}">' + walrus(P, 260, 520, 0.55, seed=5, tusks=True) + "</g>")
    P.add(P.shadow(620, 640, 280, 22, 0.4, 12, "#3a5266"))
    P.add(walrus(P, 560, 630, 1.15, seed=6))
    P.bokeh(30, ["#ffffff"], 1.2, 3, (0, 0, 1200, 600), op=(0.4, 0.8), seed=7, blur=0.5)
    P.finish("Odobenus rosmarus", 20, grade=("#cfe0ff", 0.1, "soft-light"), vignette=0.5)
    return P


PLATES = {"cpo": cpo, "ho": ho, "eefo": eefo, "bslo": bslo, "eho": eho, "po_puma": po_puma, "flo": flo, "gso": gso, "wo": wo}
