"""Plates, batch 7: mixed-species flock with contact calls (BEPSO), vampire bats sharing food (AHPSO),
crested porcupine at night (MSCPO)."""
import math
import random
from paint import Plate, catmull, ellipse_pts, f1
from species_b import branch, woodland
from species_c import cpo as _cpo
from species_g import songbird


TIT = dict(body=("#6a8a3a", "#a0c060", "#344a18"), belly=("#e8c830", "#fff070", "#a08010"), wingc=("#4a6a7a", "#7a9aaa", "#1e3038"),
           head=("#141414", "#3a3a3a", "#000000"), tail=("#3a4a5a", "#141a20"), beak=("#1a1a1a", 14, 7), eye_iris="#1a1a1a", legs="#5a6a7a")
BLUE = dict(body=("#7a9a6a", "#a8c890", "#3a5a2a"), belly=("#e8d850", "#fff890", "#a89020"), wingc=("#3a6ab0", "#6a9ad8", "#1a3a6a"),
            head=("#3a70c0", "#70a8f0", "#1a3a70"), tail=("#3a6ab0", "#1a3060"), beak=("#1a1a1a", 10, 6), eye_iris="#1a1a1a", legs="#5a6a8a")
NUT = dict(body=("#6a7a90", "#9aaac0", "#2e3a4a"), belly=("#d8a070", "#f0c898", "#8a5a30"), wingc=("#5a6a80", "#8a9ab0", "#2a3444"),
           head=("#6a7a90", "#9aaac0", "#2e3a4a"), tail=("#4a5a70", "#1e2632"), beak=("#2a2a2a", 22, 7), eye_iris="#1a1a1a", legs="#8a7a5a")


def calls(P, x, y, n=4, r0=30, dr=26, a0=-0.9, a1=0.9, col="#fff8d8", op=0.7):
    out = []
    for k in range(n):
        r = r0 + k * dr
        p0 = (x + r * math.cos(a0), y + r * math.sin(a0)); p1 = (x + r * math.cos(a1), y + r * math.sin(a1))
        out.append(f'<path d="M{f1(p0[0])} {f1(p0[1])} A{r} {r} 0 0 1 {f1(p1[0])} {f1(p1[1])}" stroke="{col}" stroke-width="{3 - k * 0.5:.1f}" fill="none" opacity="{op - k * 0.13:.2f}" stroke-linecap="round"/>')
    P.add("".join(out))


def bepso():
    P = Plate("bepso", seed=54)
    woodland(P, seed=5, warm=True)
    branch(P, [(-40, 470), (300, 450), (640, 470), (980, 430), (1240, 450)], 26, 14, seed=6)
    branch(P, [(520, 470), (620, 360), (760, 250), (900, 200)], 14, 6, seed=7)
    # caller (great tit) on the upper twig, calls fanning out
    P.add(songbird(P, 780, 250, 1.1, tail_len=90, tail_angle=0.4, seed=11, flip=True, **TIT))
    calls(P, 700, 140, n=5, a0=math.pi - 0.9, a1=math.pi + 0.9)
    calls(P, 860, 140, n=4, r0=26, a0=-0.9, a1=0.9, op=0.55)
    # conspecific tits arriving, heterospecific blue tit and nuthatch eavesdropping on the main branch
    P.add(songbird(P, 260, 450, 1.0, tail_len=90, tail_angle=0.4, seed=12, **TIT))
    P.add(songbird(P, 470, 455, 1.0, tail_len=70, tail_angle=0.3, seed=13, flip=False, pose=-8, **BLUE))
    P.add(songbird(P, 1010, 432, 1.15, tail_len=60, tail_angle=0.15, seed=14, flip=True, **NUT))
    P.add(f'<g filter="{P.blur(1.6)}">' + songbird(P, 140, 220, 0.6, tail_len=80, tail_angle=0.4, seed=15, **TIT) + "</g>")
    P.add(P.path("M200 230 Q 450 120 690 170", stroke="#fff8d8", sw=1.6, op=0.4, extra='stroke-dasharray="4 7"'))
    P.finish("A mixed tit flock answering a contact call", 54, grade=("#ffe8b8", 0.10, "soft-light"), vignette=0.5)
    return P


def hanging_bat(P, x, y, s, seed=1, wrap=1.0):
    r = random.Random(seed)
    out = []
    # feet gripping the ceiling
    out.append(P.path(f"M{f1(x - 6 * s)} {f1(y)} l0 {f1(14 * s)} M{f1(x + 6 * s)} {f1(y)} l0 {f1(14 * s)}", stroke="#2a1a14", sw=2.2 * s))
    body = [(x - 22 * s * wrap, y + 14 * s), (x + 22 * s * wrap, y + 14 * s), (x + 26 * s, y + 60 * s), (x + 18 * s, y + 100 * s),
            (x, y + 112 * s), (x - 18 * s, y + 100 * s), (x - 26 * s, y + 60 * s)]
    g, _, bc = P.shaded(body, "#3a2a24", "#6a5244", "#120a08", ldir=(-0.5, -0.86), rim="#c8a080", rim_w=2 * s)
    out.append(g)
    out.append(P.strokes(body, int(180 * s), lambda x_, y_: 1.57, length=(3 * s, 7 * s), width=(0.4, 0.9), colors=("#1a100c", "#5a4234"), op=(0.2, 0.5), clip=bc, seed=seed))
    for side in (-1, 1):   # folded wing ridges
        out.append(P.path(f"M{f1(x + side * 20 * s)} {f1(y + 18 * s)} Q{f1(x + side * 30 * s)} {f1(y + 64 * s)} {f1(x + side * 12 * s)} {f1(y + 104 * s)}", stroke="#0e0806", sw=1.6 * s, op=0.8))
    # head at the bottom (upside down), ears pointing down
    hx, hy = x, y + 118 * s
    head = ellipse_pts(hx, hy, 13 * s, 12 * s, 14)
    g, _, _ = P.shaded(head, "#4a3428", "#7a5a46", "#1a100a")
    out.append(g)
    for side in (-1, 1):
        ear = [(hx + side * 6 * s, hy + 6 * s), (hx + side * 14 * s, hy + 26 * s), (hx + side * 12 * s, hy + 6 * s)]
        out.append(f'<path d="M{f1(ear[0][0])} {f1(ear[0][1])} L{f1(ear[1][0])} {f1(ear[1][1])} L{f1(ear[2][0])} {f1(ear[2][1])} Z" fill="#3a2418"/>')
        out.append(f'<circle cx="{f1(hx + side * 5 * s)}" cy="{f1(hy + 2 * s)}" r="{f1(1.8 * s)}" fill="#e8d0a0"/><circle cx="{f1(hx + side * 5 * s)}" cy="{f1(hy + 2 * s)}" r="{f1(1 * s)}" fill="#000"/>')
    out.append(f'<path d="M{f1(hx - 5 * s)} {f1(hy - 8 * s)} Q{f1(hx)} {f1(hy - 13 * s)} {f1(hx + 5 * s)} {f1(hy - 8 * s)}" fill="#b07060"/>')
    return "".join(out)


def ahpso():
    P = Plate("ahpso", seed=55)
    P.sky([(0, "#0e0a08"), (0.5, "#241a14"), (1, "#3a2a1e")])
    P.add(P.glow(880, 620, 520, "#ffb070", 0.35))   # cave mouth light
    r = random.Random(3)
    ceil = [(-20, 0), (1220, 0), (1220, 90)] + [(x, 90 + 40 * math.sin(x / 130) + r.uniform(-10, 10)) for x in range(1200, -40, -60)]
    g, _, cc = P.shaded(ceil, "#3a2e26", "#6a5444", "#140e0a", ldir=(0.3, 0.95))
    P.add(g)
    P.add(P.strokes(ceil, 900, lambda x_, y_: 0.1, length=(8, 26), width=(0.6, 1.6), colors=("#1a120c", "#5a4636", "#7a644e"), op=(0.2, 0.6), clip=cc, seed=4))
    for k in range(14):   # stalactites
        x = r.uniform(0, 1200); L = r.uniform(40, 140); y0 = 90 + 40 * math.sin(x / 130)
        P.add(f'<path d="M{x - 12:.0f} {y0:.0f} L{x + r.uniform(-3, 3):.0f} {y0 + L:.0f} L{x + 12:.0f} {y0:.0f} Z" fill="{P.lin([(0, "#5a4636"), (1, "#2a1e16")])}"/>')
    cluster = [(240, 0.9), (330, 1.1), (420, 1.0), (560, 1.3), (660, 1.2), (780, 1.0), (880, 0.9), (980, 1.05)]
    for k, (x, s) in enumerate(cluster):
        y0 = 90 + 40 * math.sin(x / 130) - 6
        P.add(hanging_bat(P, x, y0, s * 1.6, seed=10 + k))
    # food sharing between two neighbours (droplet passed mouth to mouth)
    x1, x2 = 560, 660
    y1 = 90 + 40 * math.sin(x1 / 130) - 6 + 118 * 1.3 * 1.6
    y2 = 90 + 40 * math.sin(x2 / 130) - 6 + 118 * 1.2 * 1.6
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2 + 30
    P.add(P.path(f"M{f1(x1 + 8)} {f1(y1 - 10)} Q{f1(mx)} {f1(my)} {f1(x2 - 8)} {f1(y2 - 10)}", stroke="#c8282a", sw=3, op=0.7, extra='stroke-dasharray="2 5"'))
    P.add(f'<circle cx="{f1(mx)}" cy="{f1(my - 8)}" r="5" fill="#d82a2a"/>')
    P.haze(650, 760, "#2a1e16", 0.6)
    P.finish("Desmodus rotundus · sharing food in the roost", 55, grade=("#ffb880", 0.10, "soft-light"), vignette=0.6)
    return P


def mscpo():
    return _cpo(name="mscpo", no=56, cap="Hystrix cristata · quills raised at night", night=True)


PLATES = {"bepso": bepso, "ahpso": ahpso, "mscpo": mscpo}
