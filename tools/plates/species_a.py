"""Plates: aye-aye (AAO), Atlantic puffin (APO), Euglena (ArtPO), sea star (SFOA)."""
import math
import random
import numpy as np
from paint import Plate, catmull, sample_catmull, tube, smooth_spine, ellipse_pts, f1


# ======================================================================= AAO
def aao():
    P = Plate("aao", seed=11)
    P.sky([(0, "#06121a"), (0.55, "#0c2230"), (1, "#12303a")])
    P.add(P.glow(980, 120, 380, "#a9c9d6", 0.55))
    P.add(f'<circle cx="980" cy="120" r="46" fill="{P.rad([(0, "#fbf6e4"), (0.8, "#e9e6d4"), (1, "#cfd8d4")])}"/>')
    P.add(f'<circle cx="992" cy="110" r="9" fill="#d4d6c7" opacity="0.6"/><circle cx="966" cy="132" r="6" fill="#d4d6c7" opacity="0.5"/>')
    # distant canopy layers (depth of field)
    P.canopy(330, "#0f2a33", n=50, rmin=30, rmax=90, seed=1, blur=8, op=0.9)
    P.bokeh(60, ["#7fb3b8", "#a8d0c8", "#d9efe5"], 3, 14, (0, 0, 1200, 460), op=(0.05, 0.25), seed=3, blur=3)
    P.canopy(470, "#0a1f27", n=40, rmin=40, rmax=110, seed=2, blur=5)
    P.haze(330, 600, "#2b5562", 0.35)
    # leaves silhouettes foreground right/left (blurred)
    rng = random.Random(4)
    leaves = []
    for i in range(26):
        cx = rng.choice([rng.uniform(-40, 180), rng.uniform(1020, 1240)])
        cy = rng.uniform(-40, 760)
        a = rng.uniform(0, math.pi)
        pts = [(cx, cy), (cx + 70 * math.cos(a) - 22 * math.sin(a), cy + 70 * math.sin(a) + 22 * math.cos(a)),
               (cx + 140 * math.cos(a), cy + 140 * math.sin(a)), (cx + 70 * math.cos(a) + 22 * math.sin(a), cy + 70 * math.sin(a) - 22 * math.cos(a))]
        leaves.append(f'<path d="{catmull(pts)}" fill="{rng.choice(["#06161c", "#0a2027", "#0c262c"])}"/>')
    P.add(f'<g filter="{P.blur(6)}">' + "".join(leaves) + "</g>")

    # ---- branch (mossy, moonlit)
    spine = smooth_spine([(-80, 690), (300, 615), (700, 565), (1000, 520), (1290, 455)], 80)
    widths = np.linspace(78, 48, len(spine))
    outline = tube(spine, widths)
    g, bd, bclip = P.shaded(outline, "#3b2c22", "#7d6a55", "#120c09", ldir=(0.5, -0.86), rim="#c8dde0", rim_w=7, tex=P.texture(0.55, 4, 0.55, seed=5))
    P.add(g)
    # bark furrows
    P.add(P.strokes(outline, 260, lambda x, y: -0.2, length=(20, 60), width=(0.8, 2.2), colors=("#1a120d", "#22170f", "#5d4b3b"), op=(0.25, 0.7), bend=0.08, clip=bclip, seed=6))
    # moss
    moss = []
    for i in range(140):
        t = rng.uniform(0, 1)
        k = int(t * (len(spine) - 1))
        x, y = spine[k]
        x += rng.gauss(0, 30); y -= widths[k] * rng.uniform(0.6, 1.0)
        moss.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{rng.uniform(3, 9):.1f}" fill="{rng.choice(["#2e4a2c", "#3c5e34", "#557a44", "#24391f"])}" opacity="{rng.uniform(0.5, 0.95):.2f}"/>')
    P.add(f'<g clip-path="{bclip}" filter="{P.rough(3, 0.2, 2, 8)}">' + "".join(moss) + "</g>")
    # a tapped cavity in bark with larva
    P.add(f'<ellipse cx="365" cy="612" rx="26" ry="15" fill="#0a0604" transform="rotate(-12 365 612)"/>')
    P.add(f'<ellipse cx="365" cy="612" rx="26" ry="15" fill="none" stroke="#8a6f52" stroke-width="2" opacity="0.6" transform="rotate(-12 365 612)"/>')
    P.add(f'<ellipse cx="362" cy="614" rx="11" ry="6.5" fill="{P.rad([(0, "#f3e3b5"), (1, "#b3955a")])}" transform="rotate(-12 362 614)"/>')
    P.add(P.path("M355 612 q3 5 1 9 M361 611 q3 5 1 9 M367 611 q3 5 1 9", stroke="#8c7243", sw=1.1, op=0.8))

    # ---- tail (bushy, hanging behind branch to lower right)
    tail_sp = smooth_spine([(770, 500), (860, 560), (900, 650), (880, 760)], 30)
    tail = tube(tail_sp, np.linspace(42, 70, len(tail_sp)))
    tg, td, tclip = P.shaded(tail, "#17191a", "#3e403f", "#060707", ldir=(0.55, -0.83), rim="#a9c3c6", rim_w=8)
    P.add(f'<g filter="{P.rough(9, 0.05, 2, 9)}">{tg}</g>')
    P.add(P.strokes(tail, 1300, lambda x, y: 1.3 + (x - 860) * 0.003, length=(16, 40), width=(0.7, 1.7),
                    colors=("#0b0c0c", "#2b2d2c", "#555652", "#a9a79c"), op=(0.25, 0.8), bend=0.35, seed=12))

    # ---- body (crouched, facing left, head low over branch)
    body = [(520, 520), (545, 455), (610, 415), (700, 405), (775, 430), (815, 480), (805, 535), (760, 566), (680, 580), (590, 575)]
    bg_, bdd, bclip2 = P.shaded(body, "#1d1e1d", "#4a4a45", "#070707", ldir=(0.55, -0.83), rim="#b5ccd0", rim_w=9)
    P.add(f'<g filter="{P.rough(8, 0.045, 2, 13)}">{bg_}</g>')
    bpoly = sample_catmull(body)

    def fur_col(x, y, r):
        top = max(0, min(1, (560 - y) / 160))
        c = r.random()
        if c < 0.12 + 0.18 * top:
            return r.choice(["#b9b6aa", "#d8d4c6", "#8f8c82"])  # pale guard hairs
        return r.choice(["#0a0a0a", "#1a1b1a", "#2a2b29", "#3b3b36"])
    P.add(P.strokes(bpoly, 2600, lambda x, y: 0.15 + (y - 480) * 0.004, length=(12, 34), width=(0.6, 1.5), shade_fn=fur_col, op=(0.3, 0.9), bend=0.3, seed=14))
    # hind leg & foot gripping branch
    hl = [(735, 520), (790, 530), (805, 575), (770, 600), (720, 590)]
    g2, _, hclip = P.shaded(hl, "#1b1c1b", "#3c3c38", "#060606", ldir=(0.55, -0.83), rim="#9db6ba", rim_w=6)
    P.add(g2)
    P.add(P.strokes(sample_catmull(hl), 300, lambda x, y: 1.2, length=(8, 18), width=(0.6, 1.2), colors=("#0b0b0b", "#2d2d2b", "#7a786f"), op=(0.3, 0.8), seed=15))
    for k in range(4):
        x0 = 735 + k * 16
        P.add(P.path(f"M{x0} 592 q6 14 2 26", stroke="#151515", sw=7, extra='stroke-linecap="round"'))
        P.add(P.path(f"M{x0 + 1} 594 q5 12 2 22", stroke="#4a4744", sw=1.5, op=0.6, extra='stroke-linecap="round"'))

    # ---- fore arm reaching to branch, with skeletal tapping middle finger
    arm = [(560, 500), (590, 520), (560, 575), (520, 605), (495, 598), (515, 560)]
    g3, _, _ = P.shaded(arm, "#1b1c1b", "#45443f", "#070707", ldir=(0.55, -0.83), rim="#a8c1c5", rim_w=5)
    P.add(g3)
    P.add(P.strokes(sample_catmull(arm), 380, lambda x, y: 2.0, length=(8, 18), width=(0.5, 1.1), colors=("#0b0b0b", "#2d2d2b", "#8a887f"), op=(0.3, 0.8), seed=16))
    # hand + fingers
    P.add(P.path("M500 600 q-14 6 -30 8", stroke="#2a2724", sw=8, extra='stroke-linecap="round"'))
    P.add(P.path("M505 603 q-10 10 -26 14", stroke="#2a2724", sw=6, extra='stroke-linecap="round"'))
    # thin third finger (bony, jointed) tapping the bark
    P.add(P.path("M492 598 L440 590 L398 604 L378 606", stroke="#3a332d", sw=3.6, extra='stroke-linecap="round" stroke-linejoin="round"'))
    P.add(P.path("M492 597 L440 589 L398 603", stroke="#8d7f70", sw=1.1, op=0.7, extra='stroke-linecap="round"'))
    for (x, y) in [(440, 590), (398, 604)]:
        P.add(f'<circle cx="{x}" cy="{y}" r="3.2" fill="#3f3730"/>')
    # tap ripples (subtle acoustic cue, physical not diagrammatic)
    for r_, o in [(14, 0.35), (26, 0.2), (40, 0.1)]:
        P.add(f'<ellipse cx="378" cy="608" rx="{r_}" ry="{r_ * 0.45}" fill="none" stroke="#d6eee9" stroke-width="1.2" opacity="{o}" transform="rotate(-12 378 608)"/>')

    # ---- head
    head = [(372, 478), (384, 432), (414, 376), (462, 352), (515, 358), (550, 392), (556, 440), (534, 482), (488, 504), (432, 506), (392, 500)]
    hg, hd, hclip3 = P.shaded(head, "#4b4a44", "#8f8b80", "#1a1918", ldir=(0.55, -0.83), rim="#d2e3e4", rim_w=7)
    P.add(f'<g filter="{P.rough(5, 0.06, 2, 21)}">{hg}</g>')
    # pale face mask
    face = [(378, 482), (398, 436), (440, 404), (492, 400), (528, 424), (532, 462), (500, 494), (440, 504), (398, 500)]
    P.add(f'<g clip-path="{hclip3}"><path d="{catmull(face)}" fill="{P.rad([(0, "#cfcabd"), (0.7, "#a29d90"), (1, "#5d5a53", 0)], cx=0.45, cy=0.55)}" filter="{P.blur(4)}"/></g>')
    hpoly = sample_catmull(head)
    P.add(P.strokes(hpoly, 900, lambda x, y: math.atan2(y - 420, x - 470), length=(5, 12), width=(0.4, 0.9),
                    colors=("#3a3935", "#6a675f", "#b4afa2", "#d7d2c4"), op=(0.25, 0.75), bend=0.2, seed=22))
    # ears — huge, leathery, thin, translucent edges
    for (cx, cy, rx, ry, rot, sd) in [(420, 300, 55, 86, -0.42, 31), (545, 292, 58, 90, 0.38, 32)]:
        ep = ellipse_pts(cx, cy, rx, ry, 18, rot, 0.04, sd)
        eg, ed, eclip = P.shaded(ep, "#1c1b1a", "#4b4842", "#050505", ldir=(0.6, -0.8), rim="#c9dadb", rim_w=6, ao=0.7)
        P.add(eg)
        inner = ellipse_pts(cx + 6 * math.cos(rot), cy + 8, rx * 0.68, ry * 0.72, 16, rot, 0.05, sd + 1)
        P.add(f'<path d="{catmull(inner)}" fill="{P.rad([(0, "#3e3430"), (0.8, "#231d1b"), (1, "#151312")], cx=0.5, cy=0.6)}" opacity="0.95"/>')
        # veins
        vs = []
        for k in range(6):
            a = rot - math.pi / 2 + (k - 2.5) * 0.25
            vs.append(f'M{f1(cx + 4)} {f1(cy + ry * 0.55)} q{f1(math.cos(a) * 18)} {f1(math.sin(a) * 30)} {f1(math.cos(a) * 30 + rng.uniform(-6, 6))} {f1(math.sin(a) * ry * 0.85)}')
        P.add(P.path(" ".join(vs), stroke="#584843", sw=1, op=0.45))
    # eyes: large, amber, with tapetum eyeshine
    for (ex, ey) in [(452, 424), (504, 420)]:
        P.add(f'<circle cx="{ex}" cy="{ey}" r="19" fill="#1a1917" opacity="0.9"/>')
        P.add(P.glow(ex, ey, 36, "#ffcf6a", 0.3))
        P.add(P.eye(ex, ey, 14, iris="#e8a131", pupil="#120a04", ring="#2c2620", catch=(0.3, -0.42), pupil_r=0.42))
    # muzzle & nose
    P.add(f'<ellipse cx="400" cy="482" rx="15" ry="10" transform="rotate(-25 400 482)" fill="{P.rad([(0, "#cfa79c"), (1, "#6f5049")])}"/>')
    P.add(P.path("M392 486 q8 6 18 -2", stroke="#3a2a26", sw=1.4, op=0.8))
    P.add(P.path("M404 494 q2 6 -1 9 M388 502 q24 8 46 -4", stroke="#2f2622", sw=1.3, op=0.7))
    # whiskers
    P.add(P.path("M405 484 q-50 -10 -92 0 M406 488 q-46 4 -84 22 M420 482 q40 -16 90 -14 M418 488 q46 0 84 16", stroke="#d8d6cc", sw=0.8, op=0.45))

    P.haze(600, 760, "#0c2028", 0.25)
    P.finish("Daubentonia madagascariensis", 1, grade=("#1d5d6b", 0.18, "soft-light"), vignette=0.65)
    return P


# ======================================================================= APO
def apo():
    P = Plate("apo", seed=21)
    P.sky([(0, "#8fb9d6"), (0.45, "#c9dde6"), (0.62, "#e9eee8"), (1, "#b9c9c4")])
    # soft clouds
    rng = random.Random(3)
    cl = []
    for i in range(30):
        cl.append(f'<ellipse cx="{rng.uniform(-100, 1300):.0f}" cy="{rng.uniform(60, 260):.0f}" rx="{rng.uniform(60, 220):.0f}" ry="{rng.uniform(16, 40):.0f}" fill="#ffffff" opacity="{rng.uniform(0.15, 0.4):.2f}"/>')
    P.add(f'<g filter="{P.blur(14)}">' + "".join(cl) + "</g>")
    # sea far below
    P.add(f'<rect x="0" y="330" width="1200" height="420" fill="{P.lin([(0, "#7ea6b8"), (0.3, "#4f7f95"), (1, "#22495c")])}"/>')
    sea = []
    for i in range(260):
        y = 330 + (rng.random() ** 1.6) * 420
        w = 8 + (y - 330) * 0.25 * rng.random()
        sea.append(f'<rect x="{rng.uniform(0, 1200):.0f}" y="{y:.1f}" width="{w:.1f}" height="{0.8 + (y - 330) * 0.006:.1f}" fill="#e8f2f3" opacity="{rng.uniform(0.12, 0.45):.2f}"/>')
    P.add("<g>" + "".join(sea) + "</g>")
    P.haze(300, 380, "#e6eeec", 0.8)
    # distant sea stacks / headland
    P.ridge(352, 70, "#6f8783", seed=4, blur=3, octaves=3, op=0.75)
    P.add(f'<path d="M820 352 L860 250 L905 238 L940 300 L960 352 Z" fill="#5f7470" opacity="0.7" filter="{P.blur(2.5)}"/>')
    P.add(f'<path d="M980 352 L1000 290 L1030 286 L1042 352 Z" fill="#5f7470" opacity="0.6" filter="{P.blur(3)}"/>')
    # flying puffins far away (tiny, blurred)
    for (x, y, s) in [(1000, 180, 1.0), (1060, 205, 0.8), (230, 150, 0.7)]:
        P.add(f'<g transform="translate({x} {y}) scale({s})" filter="{P.blur(0.8)}"><ellipse cx="0" cy="0" rx="14" ry="6" fill="#1d1f22"/><path d="M-4 -2 L-12 -18 L4 -3 Z M2 2 L10 16 L-4 3 Z" fill="#1d1f22"/><path d="M-14 0 l-6 2 l6 1 Z" fill="#d86a2a"/></g>')
    # cliff top: grass + sea thrift (foreground)
    P.add(f'<path d="M-20 560 Q200 520 420 548 Q700 590 900 540 Q1080 505 1220 530 L1220 770 L-20 770 Z" fill="{P.lin([(0, "#6f8a45"), (0.4, "#4e6a33"), (1, "#283a1d")])}"/>')
    P.grass(530, 600, 500, ["#6f8f3e", "#88a64e", "#4d6b2b", "#a5b866"], 18, 55, seed=5, blur=1.2, op=0.9)
    # rocks at the lip
    for (x, y, rx, ry, sd) in [(170, 600, 120, 50, 1), (1020, 585, 140, 46, 2)]:
        rp = ellipse_pts(x, y, rx, ry, 12, 0.0, 0.18, sd)
        g, _, _ = P.shaded(rp, "#8b8a80", "#c9c4b4", "#3d3e3a", ldir=(-0.5, -0.86), tex=P.texture(0.08, 4, 0.6, seed=sd))
        P.add(g)
        P.add(f'<path d="{catmull(rp)}" fill="#cfd6a0" opacity="0.25" filter="{P.texture(0.3, 3, 0.8, seed=sd + 7, mode="screen")}"/>')
    # sea-thrift pink flower heads
    fl = []
    for i in range(70):
        x = rng.uniform(0, 1200); y = rng.uniform(560, 740)
        if 470 < x < 760 and y < 660:
            continue
        h = rng.uniform(25, 60)
        fl.append(f'<path d="M{x:.0f} {y:.0f} q{rng.uniform(-6, 6):.1f} {-h / 2:.1f} {rng.uniform(-8, 8):.1f} {-h:.1f}" stroke="#5f7a35" stroke-width="1.4" fill="none"/>')
        r_ = rng.uniform(7, 14)
        cx, cy = x, y - h
        for k in range(9):
            fl.append(f'<circle cx="{cx + rng.gauss(0, r_ * 0.4):.1f}" cy="{cy + rng.gauss(0, r_ * 0.35):.1f}" r="{r_ * 0.35:.1f}" fill="{rng.choice(["#e9a7c4", "#d784ab", "#f5c7da", "#c9769b"])}"/>')
    P.add(f'<g filter="{P.blur(0.6)}">' + "".join(fl) + "</g>")

    # ---- puffin (3/4 profile facing left), feet on grass
    P.add(P.shadow(615, 655, 120, 18, 0.5, 9))
    sil = [(486, 262), (506, 214), (556, 190), (614, 198), (652, 232), (664, 288), (690, 340), (735, 400), (762, 470), (768, 540), (748, 582),
           (690, 612), (612, 622), (540, 608), (494, 566), (468, 500), (466, 430), (478, 360), (482, 310)]
    g, sd_, sclip = P.shaded(sil, "#17181b", "#3d4148", "#050506", ldir=(-0.55, -0.83), rim="#cfdbe2", rim_w=8)
    P.add(g)
    # white breast & belly
    belly = [(462, 380), (490, 340), (545, 330), (600, 360), (640, 430), (668, 510), (676, 590), (620, 625), (545, 612), (492, 570), (466, 505), (458, 440)]
    P.add(f'<g clip-path="{sclip}"><path d="{catmull(belly)}" fill="{P.lin([(0, "#ffffff"), (0.55, "#ecebe6"), (1, "#9a9fa3")], 0.2, 0, 0.9, 1)}"/></g>')
    # black collar across throat
    P.add(f'<g clip-path="{sclip}"><path d="M470 325 Q530 352 600 330 L610 380 Q540 395 478 372 Z" fill="#17181b" filter="{P.blur(2)}"/></g>')
    # pale grey face disk
    face = [(472, 250), (495, 222), (540, 210), (585, 220), (605, 255), (598, 300), (560, 322), (515, 322), (485, 300)]
    P.add(f'<g clip-path="{sclip}"><path d="{catmull(face)}" fill="{P.rad([(0, "#f4f4f1"), (0.7, "#d7d9d7"), (1, "#9ea4a8")], cx=0.45, cy=0.45)}"/></g>')
    # crown & nape black cap
    P.add(f'<g clip-path="{sclip}"><path d="M470 240 Q520 190 600 196 Q655 210 670 260 Q630 238 590 232 Q540 226 495 246 Z" fill="#141518"/></g>')
    P.add(f'<g clip-path="{sclip}"><path d="M600 230 Q640 250 660 300 L640 340 Q620 290 590 262 Z" fill="#141518" filter="{P.blur(3)}"/></g>')
    # feather textures
    P.add(P.strokes(sample_catmull(belly), 900, lambda x, y: 1.75, length=(5, 12), width=(0.5, 1.1), colors=("#ffffff", "#e3e4e0", "#c3c7c8", "#a9afb2"), op=(0.25, 0.7), bend=0.4, clip=sclip, seed=7))
    P.add(P.strokes(sample_catmull(face), 500, lambda x, y: math.atan2(y - 270, x - 540) + 1.4, length=(4, 9), width=(0.4, 0.9), colors=("#ffffff", "#e5e6e4", "#b7bdc0"), op=(0.2, 0.6), bend=0.3, clip=sclip, seed=8))
    # wing
    wing = [(640, 330), (676, 330), (722, 390), (752, 460), (766, 540), (752, 574), (712, 560), (680, 490), (652, 410)]
    wg, _, wclip = P.shaded(wing, "#121316", "#363a41", "#030304", ldir=(-0.55, -0.83), rim="#b9c7cf", rim_w=5)
    P.add(wg)
    # feather rows on wing (scalloped)
    sc = []
    for row in range(7):
        for k in range(6):
            x = 630 + row * 14 + k * 6
            y = 360 + row * 26 + k * 12
            sc.append(f'<path d="M{x} {y} q14 6 26 -2" stroke="#4a5059" stroke-width="1.1" fill="none" opacity="0.6"/>')
    P.add(f'<g clip-path="{wclip}">' + "".join(sc) + "</g>")
    P.add(P.strokes(sample_catmull(wing), 400, lambda x, y: 1.1, length=(10, 22), width=(0.5, 1.2), colors=("#000000", "#2b2f35", "#555c66"), op=(0.25, 0.6), bend=0.2, clip=wclip, seed=9))
    # legs & webbed feet (orange)
    for (x0, dx) in [(575, -6), (622, 4)]:
        P.add(P.path(f"M{x0} 600 L{x0 + dx} 640", stroke="#e0662c", sw=10, extra='stroke-linecap="round"'))
        foot = [(x0 + dx - 32, 652), (x0 + dx - 4, 636), (x0 + dx + 18, 642), (x0 + dx + 8, 658), (x0 + dx - 20, 660)]
        fg, _, _ = P.shaded(foot, "#e66a2c", "#ffa165", "#8f3512", ldir=(-0.5, -0.86))
        P.add(fg)
    # beak: deep triangular, banded
    beak = [(492, 228), (470, 236), (430, 262), (408, 288), (416, 300), (452, 314), (492, 318), (500, 280)]
    bkg, _, bkc = P.shaded(beak, "#e05b2a", "#ff9a62", "#8d2b10", ldir=(-0.5, -0.86), rim="#ffd2b0", rim_w=4)
    P.add(bkg)
    P.add(f'<g clip-path="{bkc}"><path d="M480 220 Q490 270 486 330 L520 330 L520 220 Z" fill="{P.lin([(0, "#8aa0ad"), (1, "#4a5d68")], 0, 0, 1, 0)}"/>'
          f'<path d="M480 228 Q490 272 482 330" stroke="#f2c84b" stroke-width="5" fill="none"/>'
          f'<path d="M450 248 Q458 280 450 318" stroke="#f0b33f" stroke-width="3" fill="none" opacity="0.85"/>'
          f'<path d="M432 266 Q438 288 432 308" stroke="#c94a1e" stroke-width="2" fill="none" opacity="0.7"/></g>')
    P.add(P.path("M410 290 Q450 288 492 284", stroke="#4a160a", sw=1.6, op=0.8))
    # gape rosette
    P.add(f'<circle cx="496" cy="286" r="6" fill="#f2b84a"/>')
    # eye: dark with red ring and grey "eye-liner" triangles
    P.add(P.path("M520 250 l12 -16 l6 18 Z", fill="#4f5257", op=0.9))
    P.add(P.path("M548 262 l26 4 l-24 6 Z", fill="#4f5257", op=0.85))
    P.add(P.eye(538, 257, 8.5, iris="#2b1a12", pupil="#050303", ring="#d6443a", pupil_r=0.6))
    P.finish("Fratercula arctica", 10, grade=("#f4d7b0", 0.12, "soft-light"), vignette=0.45)
    return P


# ===================================================================== ArtPO
def artpo():
    P = Plate("artpo", seed=31)
    # brightfield / DIC microscope field
    P.rect_fill(P.rad([(0, "#eef3dc"), (0.55, "#d7e3c0"), (1, "#8d9e7c")], cx=0.52, cy=0.48, r=0.72))
    rng = random.Random(5)
    # out-of-focus debris & other cells
    deb = []
    for i in range(90):
        x, y = rng.uniform(0, 1200), rng.uniform(0, 750)
        r = rng.uniform(4, 30)
        deb.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="{rng.choice(["#9fb07a", "#b6c48e", "#7f915f", "#c9d3a8"])}" opacity="{rng.uniform(0.08, 0.3):.2f}"/>')
    P.add(f'<g filter="{P.blur(7)}">' + "".join(deb) + "</g>")
    fib = []
    for i in range(14):
        x, y = rng.uniform(0, 1200), rng.uniform(0, 750)
        fib.append(f'<path d="M{x:.0f} {y:.0f} q{rng.uniform(-120, 120):.0f} {rng.uniform(-80, 80):.0f} {rng.uniform(-240, 240):.0f} {rng.uniform(-60, 60):.0f}" stroke="#7d8d60" stroke-width="{rng.uniform(1, 4):.1f}" fill="none" opacity="0.18"/>')
    P.add(f'<g filter="{P.blur(3)}">' + "".join(fib) + "</g>")

    def euglena(cx, cy, L, Wd, ang, seed, focus=0.0, flag=True):
        r = random.Random(seed)
        c, s = math.cos(ang), math.sin(ang)

        def tf(u, v):  # u along body, v across
            return (cx + u * c - v * s, cy + u * s + v * c)
        # spindle outline: blunt anterior (u=+L/2), tapered posterior tail
        pts = []
        n = 26
        for i in range(n):
            t = i / (n - 1)
            u = L / 2 - t * L
            prof = math.sin(math.pi * min(1, t * 1.05)) ** 0.8 * (1 - 0.55 * t ** 3)
            pts.append(tf(u, Wd / 2 * prof))
        for i in range(n - 1, -1, -1):
            t = i / (n - 1)
            u = L / 2 - t * L
            prof = math.sin(math.pi * min(1, t * 1.05)) ** 0.8 * (1 - 0.55 * t ** 3)
            pts.append(tf(u, -Wd / 2 * prof * 0.92))
        d = catmull(pts)
        cid = P.clip(d)
        blur = f' filter="{P.blur(focus)}"' if focus else ""
        items = []
        # halo (phase contrast)
        items.append(f'<path d="{d}" fill="none" stroke="#ffffff" stroke-width="10" opacity="0.55" filter="{P.blur(5)}"/>')
        items.append(f'<path d="{d}" fill="{P.rad([(0, "#a8cf6a", 0.85), (0.7, "#6ea544", 0.8), (1, "#3f6d2a", 0.9)])}"/>')
        # chloroplast discs
        ch = []
        for k in range(55):
            u = r.uniform(-L * 0.42, L * 0.38); v = r.uniform(-Wd * 0.38, Wd * 0.38)
            x, y = tf(u, v)
            rr = r.uniform(Wd * 0.07, Wd * 0.12)
            ch.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rr * 1.5:.1f}" ry="{rr:.1f}" transform="rotate({math.degrees(ang + r.uniform(-0.6, 0.6)):.0f} {x:.1f} {y:.1f})" fill="{r.choice(["#3f7f26", "#4f932d", "#2f6a1d", "#5ea23a"])}" opacity="0.85"/>')
        items.append(f'<g clip-path="{cid}">' + "".join(ch) + "</g>")
        # paramylon granules (pale)
        pg = []
        for k in range(10):
            u = r.uniform(-L * 0.3, L * 0.25); v = r.uniform(-Wd * 0.25, Wd * 0.25)
            x, y = tf(u, v)
            pg.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{Wd * 0.1:.1f}" ry="{Wd * 0.05:.1f}" fill="#eef3d0" opacity="0.7" transform="rotate({math.degrees(ang):.0f} {x:.1f} {y:.1f})"/>')
        items.append(f'<g clip-path="{cid}">' + "".join(pg) + "</g>")
        # nucleus
        nx, ny = tf(-L * 0.05, 0)
        items.append(f'<ellipse cx="{nx:.1f}" cy="{ny:.1f}" rx="{Wd * 0.26:.1f}" ry="{Wd * 0.2:.1f}" fill="#c8d9a0" opacity="0.55" stroke="#5c7a39" stroke-width="1.2"/>')
        # pellicle spiral striations
        st = []
        for k in range(16):
            u0 = -L / 2 + k * L / 16
            a1, a2 = tf(u0, -Wd / 2), tf(u0 + L * 0.12, Wd / 2)
            st.append(f'M{a1[0]:.1f} {a1[1]:.1f} L{a2[0]:.1f} {a2[1]:.1f}')
        items.append(f'<g clip-path="{cid}"><path d="{" ".join(st)}" stroke="#264a16" stroke-width="0.9" opacity="0.35"/></g>')
        # rim highlight
        items.append(f'<path d="{d}" fill="none" stroke="#e9f5cf" stroke-width="2" opacity="0.7"/>')
        items.append(f'<path d="{d}" fill="none" stroke="#2b4b1b" stroke-width="1" opacity="0.6" transform="translate(1.5 1.5)"/>')
        # red eyespot (stigma) near anterior
        ex, ey = tf(L * 0.36, Wd * 0.12)
        items.append(f'<ellipse cx="{ex:.1f}" cy="{ey:.1f}" rx="{Wd * 0.11:.1f}" ry="{Wd * 0.08:.1f}" fill="#d2361d"/>')
        items.append(f'<ellipse cx="{ex:.1f}" cy="{ey:.1f}" rx="{Wd * 0.2:.1f}" ry="{Wd * 0.14:.1f}" fill="#e8492a" opacity="0.35" filter="{P.blur(2)}"/>')
        # reservoir
        rx_, ry_ = tf(L * 0.42, 0)
        items.append(f'<circle cx="{rx_:.1f}" cy="{ry_:.1f}" r="{Wd * 0.08:.1f}" fill="#f2f7df" opacity="0.8"/>')
        # flagellum
        if flag:
            fp = []
            for k in range(40):
                u = L / 2 + k * L * 0.022
                v = math.sin(k * 0.45 + seed) * Wd * 0.25 * (k / 40)
                fp.append(tf(u, v))
            items.append(f'<path d="{catmull(fp, closed=False)}" stroke="#3c5a2a" stroke-width="1.6" fill="none" opacity="0.75"/>')
            items.append(f'<path d="{catmull(fp, closed=False)}" stroke="#f1f7e2" stroke-width="0.6" fill="none" opacity="0.7" transform="translate(-1 -1)"/>')
        return f'<g{blur}>' + "".join(items) + "</g>"

    P.add(euglena(250, 170, 260, 54, -0.35, 2, focus=4.5))
    P.add(euglena(980, 620, 280, 58, 2.6, 3, focus=5.5))
    P.add(euglena(1040, 210, 230, 50, 2.0, 4, focus=2.5))
    P.add(euglena(600, 370, 520, 104, -0.18, 1, focus=0))
    P.add(euglena(380, 590, 330, 66, 0.42, 5, focus=1.2))
    # dormant cyst (round, thick wall, red pigment)
    cx, cy, r = 760, 575, 56
    P.add(f'<circle cx="{cx}" cy="{cy}" r="{r + 12}" fill="none" stroke="#ffffff" stroke-width="12" opacity="0.45" filter="{P.blur(5)}"/>')
    P.add(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{P.rad([(0, "#c97a3d"), (0.55, "#8f6a2c"), (0.85, "#5f6e2a"), (1, "#3e4c22")])}"/>')
    P.add(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#e8edc8" stroke-width="5" opacity="0.6"/>')
    P.add(f'<circle cx="{cx}" cy="{cy}" r="{r - 8}" fill="none" stroke="#4b3a1c" stroke-width="2" opacity="0.6"/>')
    gr = []
    for k in range(40):
        a = rng.uniform(0, 2 * math.pi); rr = rng.uniform(0, r - 14)
        gr.append(f'<circle cx="{cx + rr * math.cos(a):.1f}" cy="{cy + rr * math.sin(a):.1f}" r="{rng.uniform(2, 6):.1f}" fill="{rng.choice(["#b3542a", "#d27b3a", "#6d7a2c"])}" opacity="0.7"/>')
    P.add("<g>" + "".join(gr) + "</g>")
    # scale bar
    P.add('<rect x="1010" y="672" width="120" height="7" rx="1" fill="#1d2615" opacity="0.85"/>')
    P.add('<text x="1070" y="664" text-anchor="middle" font-family="ui-monospace, monospace" font-size="15" fill="#1d2615" opacity="0.85">20 µm</text>')
    # circular field stop
    fs = P.rad([(0, "#000", 0), (0.83, "#000", 0), (0.9, "#000", 0.55), (1, "#000", 0.92)], r=0.62)
    P.add(f'<rect width="1200" height="750" fill="{fs}"/>')
    P.finish("Euglena gracilis", 13, grade=("#c9e08a", 0.10, "soft-light"), vignette=0.4)
    return P


# ====================================================================== SFOA
def sfoa():
    P = Plate("sfoa", seed=41)
    P.sky([(0, "#1d6f86"), (0.35, "#145c72"), (0.7, "#0e4a5c"), (1, "#0b3a47")])
    P.light_rays(700, -60, 14, 0.5, 900, "#cfeff2", op=0.16, seed=2, blur=18)
    rng = random.Random(6)
    # distant reef silhouettes
    P.ridge(420, 110, "#0f4555", seed=3, blur=7, octaves=4, op=0.9, top_jag=0.25)
    P.bokeh(40, ["#bfe9ea", "#ffffff"], 1.5, 4.5, (0, 0, 1200, 500), op=(0.2, 0.6), seed=9, blur=0.8)  # particles
    P.ridge(480, 80, "#145463", seed=4, blur=4, octaves=4, top_jag=0.35)
    # sand floor
    P.add(f'<path d="M-20 470 Q300 440 620 460 Q900 478 1220 450 L1220 770 L-20 770 Z" fill="{P.lin([(0, "#7fa79c"), (0.35, "#b6b08f"), (1, "#8c7d5d")])}" filter="{P.texture(0.35, 4, 0.55, seed=5)}"/>')
    # sand ripples
    rp = []
    for i in range(70):
        y = rng.uniform(480, 760); x = rng.uniform(-50, 1200)
        rp.append(f'<path d="M{x:.0f} {y:.0f} q60 -{6 + (y - 470) * 0.02:.1f} 130 0" stroke="#e9dfb9" stroke-width="{1 + (y - 470) * 0.008:.1f}" fill="none" opacity="0.35"/>')
        rp.append(f'<path d="M{x:.0f} {y + 3:.0f} q60 -{6 + (y - 470) * 0.02:.1f} 130 0" stroke="#5b5038" stroke-width="1" fill="none" opacity="0.3"/>')
    P.add("<g>" + "".join(rp) + "</g>")
    # caustic light network on sand
    cz = []
    for i in range(160):
        x = rng.uniform(-50, 1250); y = rng.uniform(470, 760)
        cz.append(f'<path d="M{x:.0f} {y:.0f} q{rng.uniform(-30, 30):.0f} {rng.uniform(-10, 10):.0f} {rng.uniform(20, 60):.0f} {rng.uniform(-8, 8):.0f}" stroke="#fff8d9" stroke-width="{rng.uniform(1, 3):.1f}" fill="none" opacity="{rng.uniform(0.1, 0.35):.2f}"/>')
    P.add(f'<g filter="{P.blur(1.6)}" style="mix-blend-mode:screen">' + "".join(cz) + "</g>")
    # rocks and corals left/right
    for (x, y, rx, ry, col, sd) in [(110, 520, 190, 90, "#4d5a4d", 1), (1100, 500, 210, 110, "#46524a", 2), (980, 610, 90, 40, "#5f6a5a", 3)]:
        pts = ellipse_pts(x, y, rx, ry, 14, 0, 0.2, sd)
        g, _, _ = P.shaded(pts, col, "#8b9a83", "#1f2722", ldir=(-0.3, -0.95), tex=P.texture(0.12, 4, 0.7, seed=sd))
        P.add(g)
    # sea grass / soft coral fronds
    P.grass(470, 560, 90, ["#2f6a50", "#3f7d5d", "#255744"], 60, 170, seed=7, lean=0.05, wmin=2, wmax=4.5, blur=1.5, x0=-20, x1=260)
    P.grass(460, 540, 80, ["#2f6a50", "#3f7d5d", "#255744"], 60, 160, seed=8, lean=-0.05, wmin=2, wmax=4.5, blur=1.5, x0=960, x1=1220)
    # small fish (blurred background)
    for (x, y, s, c) in [(300, 220, 1.0, "#e7d27a"), (340, 250, 0.8, "#e7d27a"), (860, 160, 1.2, "#bfe0e8"), (900, 190, 0.9, "#bfe0e8")]:
        P.add(f'<g transform="translate({x} {y}) scale({s})" filter="{P.blur(1.8)}" opacity="0.8"><ellipse cx="0" cy="0" rx="18" ry="7" fill="{c}"/><path d="M16 0 l12 -8 l0 16 Z" fill="{c}"/></g>')

    # ---- sea star (perspective, lying on sand)
    cx, cy = 600, 560
    P.add(P.shadow(cx + 20, cy + 30, 300, 80, 0.55, 18, "#1e1a10"))
    arms = 5
    pts = []
    rot = -math.pi / 2 + 0.15
    for k in range(arms * 2):
        a = rot + k * math.pi / arms
        r = 290 if k % 2 == 0 else 92
        # slight curl of tips
        if k % 2 == 0:
            a += 0.06 * math.sin(k)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a) * 0.52))
    # densify with rounded tips
    dense = []
    for k in range(arms * 2):
        p = pts[k]; q = pts[(k + 1) % (arms * 2)]
        dense.append(p)
        mid = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
        # bulge arms outward
        vx, vy = mid[0] - cx, mid[1] - cy
        nn = math.hypot(vx, vy) + 1e-9
        dense.append((mid[0] + vx / nn * 14, mid[1] + vy / nn * 8))
    g, d, sclip = P.shaded(dense, "#d2542a", "#f59a5b", "#6d1f0e", ldir=(-0.25, -0.97), rim="#ffd7a6", rim_w=10, ao=0.75, tex=P.texture(0.25, 3, 0.4, seed=4))
    P.add(g)
    # arm ridge highlights + tubercle rows
    tb = []
    for k in range(arms):
        a = rot + 2 * k * math.pi / arms + 0.06 * math.sin(2 * k)
        for j in range(18):
            t = j / 18
            r = 18 + t * 255
            w = (1 - t) * 34 + 6
            for side in (-1, 0, 1):
                ang = a + side * (w / max(r, 30)) * 0.9
                x = cx + r * math.cos(ang); y = cy + r * math.sin(ang) * 0.52
                rr = (7.5 - t * 4.5) * (1.0 if side == 0 else 0.8)
                tb.append(f'<circle cx="{x:.1f}" cy="{y + 1.5:.1f}" r="{rr:.1f}" fill="#5f1a0a" opacity="0.45"/>')
                tb.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rr:.1f}" fill="{P.rad([(0, "#ffd3a0"), (0.5, "#f08a4a"), (1, "#b8431d")], fx=0.35, fy=0.3)}"/>')
    # central disc ring
    for k in range(10):
        a = k * 2 * math.pi / 10
        x = cx + 46 * math.cos(a); y = cy + 46 * math.sin(a) * 0.52
        tb.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="9" fill="{P.rad([(0, "#ffe0b0"), (0.5, "#f29150"), (1, "#a63a18")], fx=0.35, fy=0.3)}"/>')
    tb.append(f'<ellipse cx="{cx + 10}" cy="{cy - 6}" rx="10" ry="6" fill="#f4d9a4" opacity="0.9"/>')  # madreporite
    P.add(f'<g clip-path="{sclip}">' + "".join(tb) + "</g>")
    # fine skin papulae texture
    P.add(P.strokes(sample_catmull(dense), 1200, lambda x, y: rng.uniform(0, 6.28), length=(1.5, 3.5), width=(0.8, 1.6), colors=("#7a240c", "#ffb37a", "#c4502a"), op=(0.2, 0.55), clip=sclip, seed=12))
    # suspended particles foreground
    P.bokeh(30, ["#ffffff", "#d9f2ef"], 2, 7, (0, 0, 1200, 750), op=(0.15, 0.4), seed=13, blur=2.5)
    P.haze(0, 420, "#2b8aa0", 0.25)
    P.finish("Asteroidea (sea star)", 4, grade=("#2aa0b0", 0.12, "soft-light"), vignette=0.6)
    return P


PLATES = {"aao": aao, "apo": apo, "artpo": artpo, "sfoa": sfoa}
