"""
BioOpt Atlas — procedural naturalist painting toolkit.

Every biology plate is generated from code: smooth Catmull–Rom silhouettes,
multi-stop light gradients, procedural fur / feather / scale strokes clipped
to the body, depth-of-field background layers, atmospheric haze, contact
shadows, film grain and a vignette.  Output is a self-contained SVG
(1200 x 750) that is rasterised to WebP by render.py.
"""
import math
import random
import numpy as np
from matplotlib.path import Path as MPath

W, H = 1200, 750


def f1(v):
    return f"{v:.1f}".rstrip("0").rstrip(".") if abs(v - round(v)) > 1e-6 else str(int(round(v)))


# ---------------------------------------------------------------- geometry
def catmull(points, closed=True, tension=0.5):
    """Smooth path through points (Catmull–Rom -> cubic Bézier)."""
    pts = list(points)
    n = len(pts)
    if n < 3:
        return "M" + " L".join(f"{f1(x)} {f1(y)}" for x, y in pts)
    d = [f"M{f1(pts[0][0])} {f1(pts[0][1])}"]
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        p0 = pts[(i - 1) % n] if (closed or i > 0) else pts[0]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else pts[-1]
        k = tension / 3.0 * 2
        c1 = (p1[0] + (p2[0] - p0[0]) * k / 2, p1[1] + (p2[1] - p0[1]) * k / 2)
        c2 = (p2[0] - (p3[0] - p1[0]) * k / 2, p2[1] - (p3[1] - p1[1]) * k / 2)
        d.append(f"C{f1(c1[0])} {f1(c1[1])} {f1(c2[0])} {f1(c2[1])} {f1(p2[0])} {f1(p2[1])}")
    if closed:
        d.append("Z")
    return " ".join(d)


def sample_catmull(points, closed=True, per=12):
    """Dense polyline of the Catmull–Rom curve (for point-in-shape tests)."""
    pts = list(points)
    n = len(pts)
    out = []
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        if closed:
            p0 = np.array(pts[(i - 1) % n]); p3 = np.array(pts[(i + 2) % n])
        else:
            p0 = np.array(pts[max(0, i - 1)]); p3 = np.array(pts[min(n - 1, i + 2)])
        p1 = np.array(pts[i]); p2 = np.array(pts[(i + 1) % n])
        for s in range(per):
            t = s / per
            t2, t3 = t * t, t * t * t
            p = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
            out.append(tuple(p))
    if not closed:
        out.append(tuple(pts[-1]))
    return out


def ellipse_pts(cx, cy, rx, ry, n=16, rot=0.0, jitter=0.0, seed=0):
    r = random.Random(seed)
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n
        j = 1 + (r.uniform(-jitter, jitter) if jitter else 0)
        x, y = rx * math.cos(a) * j, ry * math.sin(a) * j
        c, s = math.cos(rot), math.sin(rot)
        out.append((cx + x * c - y * s, cy + x * s + y * c))
    return out


def tube(spine, widths, cap=True):
    """Closed outline around a spine polyline with per-node half-widths."""
    sp = np.array(spine, float)
    w = np.array(widths, float)
    left, right = [], []
    for i in range(len(sp)):
        a = sp[max(0, i - 1)]; b = sp[min(len(sp) - 1, i + 1)]
        t = b - a
        t = t / (np.linalg.norm(t) + 1e-9)
        nrm = np.array([-t[1], t[0]])
        left.append(tuple(sp[i] + nrm * w[i]))
        right.append(tuple(sp[i] - nrm * w[i]))
    return left + right[::-1]


def smooth_spine(ctrl, n=60):
    return sample_catmull(ctrl, closed=False, per=max(2, n // max(1, len(ctrl) - 1)))


# ---------------------------------------------------------------- noise
def value_noise_1d(n, octaves=4, seed=0):
    rng = np.random.default_rng(seed)
    out = np.zeros(n)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        k = 2 ** (o + 2)
        knots = rng.uniform(-1, 1, k + 3)
        xs = np.linspace(0, k, n)
        i = xs.astype(int)
        f = xs - i
        f = f * f * (3 - 2 * f)
        out += amp * (knots[i] * (1 - f) + knots[i + 1] * f)
        tot += amp
        amp *= 0.5
    return out / tot


# ---------------------------------------------------------------- canvas
class Plate:
    def __init__(self, pid, w=W, h=H, seed=1):
        self.pid = pid
        self.w, self.h = w, h
        self.defs = []
        self.body = []
        self._n = 0
        self._blur = {}
        self.rng = random.Random(seed)
        self.nrng = np.random.default_rng(seed)

    def uid(self, tag="g"):
        self._n += 1
        return f"{self.pid}{tag}{self._n}"

    def add(self, s):
        self.body.append(s)

    # ---- paint servers
    def lin(self, stops, x1=0, y1=0, x2=0, y2=1, units="objectBoundingBox"):
        i = self.uid("L")
        st = "".join(self._stop(s) for s in stops)
        self.defs.append(f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" gradientUnits="{units}">{st}</linearGradient>')
        return f"url(#{i})"

    def rad(self, stops, cx=0.5, cy=0.5, r=0.5, fx=None, fy=None, units="objectBoundingBox", transform=None):
        i = self.uid("R")
        st = "".join(self._stop(s) for s in stops)
        fxs = f' fx="{fx}" fy="{fy}"' if fx is not None else ""
        tr = f' gradientTransform="{transform}"' if transform else ""
        self.defs.append(f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}"{fxs} gradientUnits="{units}"{tr}>{st}</radialGradient>')
        return f"url(#{i})"

    @staticmethod
    def _stop(s):
        off, col = s[0], s[1]
        op = s[2] if len(s) > 2 else 1
        return f'<stop offset="{off}" stop-color="{col}" stop-opacity="{op}"/>'

    # ---- filters
    def blur(self, sd):
        key = round(sd, 2)
        if key not in self._blur:
            i = self.uid("B")
            self.defs.append(f'<filter id="{i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="{sd}"/></filter>')
            self._blur[key] = f"url(#{i})"
        return self._blur[key]

    def rough(self, scale=2.5, freq=0.06, octaves=2, seed=3):
        i = self.uid("F")
        self.defs.append(
            f'<filter id="{i}" x="-5%" y="-5%" width="110%" height="110%">'
            f'<feTurbulence type="fractalNoise" baseFrequency="{freq}" numOctaves="{octaves}" seed="{seed}" result="n"/>'
            f'<feDisplacementMap in="SourceGraphic" in2="n" scale="{scale}" xChannelSelector="R" yChannelSelector="G"/></filter>')
        return f"url(#{i})"

    def texture(self, freq=0.9, octaves=3, opacity=0.35, seed=7, mode="multiply"):
        """Fine mottled texture multiplied onto the source (skin, bark, rock)."""
        i = self.uid("T")
        self.defs.append(
            f'<filter id="{i}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">'
            f'<feTurbulence type="fractalNoise" baseFrequency="{freq}" numOctaves="{octaves}" seed="{seed}" result="n"/>'
            f'<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  1.6 0 0 0 -0.55" result="g"/>'
            f'<feComposite in="g" in2="SourceAlpha" operator="in" result="gm"/>'
            f'<feComponentTransfer in="gm" result="gm2"><feFuncA type="linear" slope="{opacity}"/></feComponentTransfer>'
            f'<feBlend in="SourceGraphic" in2="gm2" mode="{mode}"/></filter>')
        return f"url(#{i})"

    def clip(self, d):
        i = self.uid("C")
        self.defs.append(f'<clipPath id="{i}"><path d="{d}"/></clipPath>')
        return f"url(#{i})"

    def mask_grad(self, grad_fill, x=0, y=0, w=None, h=None):
        i = self.uid("M")
        w = w or self.w; h = h or self.h
        self.defs.append(f'<mask id="{i}"><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{grad_fill}"/></mask>')
        return f"url(#{i})"

    # ---- primitives
    def path(self, d, fill="none", stroke=None, sw=1, op=1, extra=""):
        s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
        o = f' opacity="{op}"' if op != 1 else ""
        return f'<path d="{d}" fill="{fill}"{s}{o} {extra}/>'

    def rect_fill(self, fill, op=1, x=0, y=0, w=None, h=None, extra=""):
        w = w or self.w; h = h or self.h
        o = f' opacity="{op}"' if op != 1 else ""
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}"{o} {extra}/>')

    def group(self, items, extra=""):
        return f"<g {extra}>" + "".join(items) + "</g>"

    # ---- composite helpers
    def shaded(self, pts, base, light, dark, ldir=(-0.6, -0.8), rim=None, rim_w=6, ao=0.55, tex=None, closed=True, d=None, extra=""):
        """Volumetric body: gradient along light direction + core shadow + rim light."""
        d = d or catmull(pts, closed)
        lx, ly = ldir
        x1, y1 = 0.5 + lx * 0.5, 0.5 + ly * 0.5
        x2, y2 = 0.5 - lx * 0.5, 0.5 - ly * 0.5
        g = self.lin([(0, light), (0.45, base), (1, dark)], x1, y1, x2, y2)
        cid = self.clip(d)
        items = [self.path(d, fill=g, extra=(f'filter="{tex}"' if tex else ""))]
        # core shadow (inner occlusion) — blurred offset copy, clipped
        items.append(f'<g clip-path="{cid}"><path d="{d}" fill="none" stroke="#000" stroke-width="{rim_w * 4}" opacity="{ao * 0.5}" filter="{self.blur(rim_w * 1.6)}" transform="translate({-lx * rim_w * 1.2} {-ly * rim_w * 1.2})"/></g>')
        if rim:
            items.append(f'<g clip-path="{cid}"><path d="{d}" fill="none" stroke="{rim}" stroke-width="{rim_w}" opacity="0.75" filter="{self.blur(rim_w * 0.6)}" transform="translate({-lx * rim_w * 0.9} {-ly * rim_w * 0.9})"/></g>')
        return self.group(items, extra), d, cid

    def strokes(self, pts_or_poly, n, angle_fn, length=(6, 14), width=(0.6, 1.4), colors=("#333",),
                op=(0.35, 0.9), bend=0.25, clip=None, seed=1, shade_fn=None, cap="round"):
        """Procedural hair / feather barb strokes inside a polygon."""
        rng = random.Random(seed)
        poly = np.array(pts_or_poly)
        mp = MPath(poly)
        xmin, ymin = poly.min(0); xmax, ymax = poly.max(0)
        out = []
        tries = 0
        while len(out) < n and tries < n * 30:
            tries += 1
            x = rng.uniform(xmin, xmax); y = rng.uniform(ymin, ymax)
            if not mp.contains_point((x, y)):
                continue
            a = angle_fn(x, y) + rng.gauss(0, 0.12)
            L = rng.uniform(*length)
            dx, dy = math.cos(a) * L, math.sin(a) * L
            bx = -dy * bend * rng.uniform(-1, 1); by = dx * bend * rng.uniform(-1, 1)
            if shade_fn:
                col = shade_fn(x, y, rng)
            else:
                col = rng.choice(colors)
            w = rng.uniform(*width)
            o = rng.uniform(*op)
            out.append(f'<path d="M{f1(x)} {f1(y)}q{f1(dx / 2 + bx)} {f1(dy / 2 + by)} {f1(dx)} {f1(dy)}" stroke="{col}" stroke-width="{w:.2f}" stroke-opacity="{o:.2f}" fill="none" stroke-linecap="{cap}"/>')
        g = "".join(out)
        if clip:
            return f'<g clip-path="{clip}">{g}</g>'
        return f"<g>{g}</g>"

    def shadow(self, cx, cy, rx, ry, op=0.45, sd=10, color="#000"):
        return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{color}" opacity="{op}" filter="{self.blur(sd)}"/>'

    def glow(self, cx, cy, r, color, op=1):
        g = self.rad([(0, color, op), (0.35, color, op * 0.35), (1, color, 0)])
        return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{g}"/>'

    def eye(self, cx, cy, r, iris="#2a1a0c", pupil="#050505", ring=None, catch=(0.32, -0.38), pupil_r=0.55, slit=False):
        items = []
        items.append(f'<circle cx="{cx}" cy="{cy}" r="{r * 1.18}" fill="#000" opacity="0.55" filter="{self.blur(r * 0.25)}"/>')
        if ring:
            items.append(f'<circle cx="{cx}" cy="{cy}" r="{r * 1.08}" fill="{ring}"/>')
        ig = self.rad([(0, iris), (0.75, iris), (1, "#000")], fx=0.4, fy=0.35)
        items.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{ig}"/>')
        if slit:
            items.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{r * 0.18}" ry="{r * 0.8}" fill="{pupil}"/>')
        else:
            items.append(f'<circle cx="{cx}" cy="{cy}" r="{r * pupil_r}" fill="{pupil}"/>')
        hx, hy = catch
        items.append(f'<ellipse cx="{cx + hx * r}" cy="{cy + hy * r}" rx="{r * 0.26}" ry="{r * 0.2}" fill="#fff" opacity="0.92"/>')
        items.append(f'<circle cx="{cx - hx * r * 0.8}" cy="{cy - hy * r * 0.7}" r="{r * 0.09}" fill="#fff" opacity="0.5"/>')
        return "".join(items)

    # ---- environment
    def sky(self, stops):
        self.rect_fill(self.lin(stops, 0, 0, 0, 1))

    def ridge(self, y, amp, color, seed=0, blur=0, octaves=4, op=1, top_jag=0.0):
        xs = np.linspace(-20, self.w + 20, 120)
        nz = value_noise_1d(len(xs), octaves, seed)
        if top_jag:
            nz += top_jag * self.nrng.uniform(-1, 1, len(xs))
        ys = y - amp * (nz * 0.5 + 0.5)
        d = f"M-20 {self.h + 20} " + " ".join(f"L{f1(x)} {f1(yy)}" for x, yy in zip(xs, ys)) + f" L{self.w + 20} {self.h + 20} Z"
        flt = f' filter="{self.blur(blur)}"' if blur else ""
        o = f' opacity="{op}"' if op != 1 else ""
        self.add(f'<path d="{d}" fill="{color}"{flt}{o}/>')

    def canopy(self, y, color, n=40, rmin=20, rmax=60, seed=0, blur=0, op=1, x0=-40, x1=None):
        rng = random.Random(seed)
        x1 = x1 if x1 is not None else self.w + 40
        items = [f'<rect x="{x0}" y="{y}" width="{x1 - x0}" height="{self.h - y + 40}" fill="{color}"/>']
        for i in range(n):
            x = rng.uniform(x0, x1)
            r = rng.uniform(rmin, rmax)
            items.append(f'<circle cx="{f1(x)}" cy="{f1(y + rng.uniform(-r * 0.4, r * 0.6))}" r="{f1(r)}" fill="{color}"/>')
        flt = f'filter="{self.blur(blur)}"' if blur else ""
        self.add(f'<g {flt} opacity="{op}">' + "".join(items) + "</g>")

    def bokeh(self, n, colors, rmin, rmax, region, op=(0.08, 0.35), seed=0, blur=2):
        rng = random.Random(seed)
        x0, y0, x1, y1 = region
        items = []
        for _ in range(n):
            r = rng.uniform(rmin, rmax)
            c = rng.choice(colors)
            items.append(f'<circle cx="{f1(rng.uniform(x0, x1))}" cy="{f1(rng.uniform(y0, y1))}" r="{f1(r)}" fill="{c}" opacity="{rng.uniform(*op):.2f}"/>')
        self.add(f'<g filter="{self.blur(blur)}">' + "".join(items) + "</g>")

    def grass(self, y0, y1, n, colors, hmin=20, hmax=80, seed=0, lean=0.15, wmin=1.2, wmax=3.2, blur=0, op=1, x0=-10, x1=None):
        rng = random.Random(seed)
        x1 = x1 if x1 is not None else self.w + 10
        items = []
        for _ in range(n):
            x = rng.uniform(x0, x1); y = rng.uniform(y0, y1)
            hgt = rng.uniform(hmin, hmax) * (0.6 + 0.4 * (y - y0) / max(1, (y1 - y0)))
            ln = rng.gauss(lean, 0.25)
            w = rng.uniform(wmin, wmax)
            tx, ty = x + ln * hgt, y - hgt
            cx, cy = x + ln * hgt * 0.2, y - hgt * 0.6
            c = rng.choice(colors)
            items.append(f'<path d="M{f1(x - w)} {f1(y)} Q{f1(cx)} {f1(cy)} {f1(tx)} {f1(ty)} Q{f1(cx + w * 0.6)} {f1(cy)} {f1(x + w)} {f1(y)} Z" fill="{c}"/>')
        flt = f'filter="{self.blur(blur)}"' if blur else ""
        self.add(f'<g {flt} opacity="{op}">' + "".join(items) + "</g>")

    def light_rays(self, x, y, n, spread, length, color="#fff", op=0.12, seed=0, blur=14):
        rng = random.Random(seed)
        items = []
        for _ in range(n):
            a = math.pi / 2 + rng.uniform(-spread, spread)
            w = rng.uniform(12, 60)
            ex, ey = x + math.cos(a) * length, y + math.sin(a) * length
            nx, ny = -math.sin(a), math.cos(a)
            items.append(f'<path d="M{x} {y} L{f1(ex + nx * w)} {f1(ey + ny * w)} L{f1(ex - nx * w)} {f1(ey - ny * w)} Z" fill="{color}" opacity="{rng.uniform(op * 0.4, op):.3f}"/>')
        self.add(f'<g filter="{self.blur(blur)}" style="mix-blend-mode:screen">' + "".join(items) + "</g>")

    def haze(self, y0, y1, color, op=0.5):
        g = self.lin([(0, color, 0), (0.5, color, op), (1, color, 0)], 0, 0, 0, 1)
        self.add(f'<rect x="0" y="{y0}" width="{self.w}" height="{y1 - y0}" fill="{g}"/>')

    # ---- finishing
    def finish(self, species, plate_no, credit="BioOpt Atlas · procedural naturalist plate", grade=None, vignette=0.55, grain=0.10, caption=True):
        if grade:
            self.add(f'<rect width="{self.w}" height="{self.h}" fill="{grade[0]}" opacity="{grade[1]}" style="mix-blend-mode:{grade[2] if len(grade) > 2 else "soft-light"}"/>')
        vg = self.rad([(0, "#000", 0), (0.62, "#000", 0), (1, "#000", vignette)], r=0.75)
        self.add(f'<rect width="{self.w}" height="{self.h}" fill="{vg}"/>')
        gid = self.uid("G")
        self.defs.append(
            f'<filter id="{gid}" x="0" y="0" width="100%" height="100%">'
            f'<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" stitchTiles="stitch"/>'
            f'<feColorMatrix type="matrix" values="0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 {grain * 3:.2f} 0"/></filter>')
        self.add(f'<rect width="{self.w}" height="{self.h}" filter="url(#{gid})" style="mix-blend-mode:overlay"/>')
        if caption:
            cg = self.lin([(0, "#000", 0), (1, "#000", 0.62)], 0, 0, 0, 1)
            self.add(f'<rect x="0" y="{self.h - 120}" width="{self.w}" height="120" fill="{cg}"/>')
            self.add(f'<text x="34" y="{self.h - 40}" font-family="Georgia, \'Times New Roman\', serif" font-style="italic" font-size="30" fill="#f6f1e6" letter-spacing="0.3">{species}</text>')
            self.add(f'<text x="35" y="{self.h - 16}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13" fill="#e9e1cf" opacity="0.78" letter-spacing="2.2">PLATE {plate_no:02d}</text>')

    def svg(self, label):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" width="{self.w}" height="{self.h}" role="img" aria-label="{label}">'
                f'<defs>{"".join(self.defs)}</defs>{"".join(self.body)}</svg>')
