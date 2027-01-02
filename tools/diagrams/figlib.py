"""
BioOpt Atlas — mechanism figure library.

Each figure is a 1200 x 720 editorial schematic with three panels:
  A  Search geometry   — agents, elite, operator vectors drawn on a real
                          filled-contour fitness landscape (matplotlib contours)
  B  Control schedule  — parameter curves computed from the published update
                          equations, phase bands, thresholds
  C  Phase logic       — the branch structure of one iteration (from pseudocode)
"""
import math
import random
import re
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

W, H = 1200, 720
INK = "#1d2a2e"
MUTED = "#5b6b70"
PAPER = "#fbfaf6"
RULE = "#e3ded2"
EXPLORE = "#0f8a80"
EXPLOIT = "#d97706"
ESCAPE = "#d6336c"
ELITE = "#c4501f"
PEER = "#4f6f8f"
NEUTRAL = "#7a8a8f"
KIND = {"explore": EXPLORE, "exploit": EXPLOIT, "escape": ESCAPE, "neutral": NEUTRAL, "select": "#5b5bd6"}
SANS = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif"
SERIF = "'STIX Two Text', 'Cambria Math', Georgia, 'Times New Roman', serif"
MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def math_text(s):
    """Tiny markup: X_{best} -> subscript, ^{t} -> superscript, *x* -> italic."""
    s = esc(s)
    s = re.sub(r"_\{([^}]*)\}", r'<tspan baseline-shift="sub" font-size="70%">\1</tspan>', s)
    s = re.sub(r"\^\{([^}]*)\}", r'<tspan baseline-shift="super" font-size="70%">\1</tspan>', s)
    s = re.sub(r"_([A-Za-z0-9]+)", r'<tspan baseline-shift="sub" font-size="70%">\1</tspan>', s)
    return s


def fmt(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


class Fig:
    def __init__(self, fid):
        self.fid = fid
        self.defs = []
        self.out = []
        self.n = 0
        # panel rectangles
        self.A = (36, 112, 548, 548)          # x, y, w, h  (square domain)
        self.B = (624, 112, 540, 262)
        self.C = (624, 398, 540, 262)
        self.defs.append(
            f'<marker id="{fid}ah" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="context-stroke"/></marker>')
        for k, c in KIND.items():
            self.defs.append(f'<marker id="{fid}ah_{k}" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="{c}"/></marker>')
        for k, c in [("ink", INK), ("elite", ELITE), ("peer", PEER), ("muted", MUTED)]:
            self.defs.append(f'<marker id="{fid}ah_{k}" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="{c}"/></marker>')
        self.defs.append(f'<filter id="{fid}sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.4" flood-color="#0b1a1e" flood-opacity="0.28"/></filter>')
        self.defs.append(f'<filter id="{fid}glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>')

    def uid(self):
        self.n += 1
        return f"{self.fid}u{self.n}"

    def add(self, s):
        self.out.append(s)

    # ------------------------------------------------------------ frame
    def frame(self, acr, title, rule):
        self.add(f'<rect width="{W}" height="{H}" fill="{PAPER}"/>')
        self.add(f'<rect x="0.5" y="0.5" width="{W - 1}" height="{H - 1}" fill="none" stroke="{RULE}"/>')
        self.add(f'<text x="36" y="46" font-family="{MONO}" font-size="13" font-weight="700" letter-spacing="2" fill="{ELITE}">{esc(acr)} · SEARCH MECHANISM</text>')
        self.add(f'<text x="36" y="80" font-family="{SERIF}" font-size="27" fill="{INK}">{esc(title)}</text>')
        self.add(f'<text x="1164" y="46" text-anchor="end" font-family="{SERIF}" font-style="italic" font-size="17" fill="{MUTED}">{math_text(rule)}</text>')
        self.add(f'<line x1="36" y1="96" x2="1164" y2="96" stroke="{RULE}" stroke-width="1.2"/>')

    def panel_label(self, rect, letter, text):
        x, y, w, h = rect
        if getattr(self, "_geo_open", False):
            self._pending = getattr(self, "_pending", []) + [(rect, letter, text)]
            return
        self.add(f'<text x="{x}" y="{y - 6}" font-family="{SANS}" font-size="12.5" font-weight="700" fill="{INK}" letter-spacing="1.2"><tspan fill="{ELITE}">{letter}</tspan>  {esc(text.upper())}</text>')

    def chips(self, ops):
        x = 36
        y = 690
        self.add(f'<text x="{x}" y="{y + 4}" font-family="{MONO}" font-size="11" fill="{MUTED}" letter-spacing="1.5">OPERATORS</text>')
        x += 96
        for op in ops:
            w = 14 + len(op) * 7.0
            self.add(f'<rect x="{x}" y="{y - 12}" width="{w:.0f}" height="22" rx="11" fill="#eef1ea" stroke="#d9ddd0"/>')
            self.add(f'<text x="{x + w / 2:.0f}" y="{y + 3}" text-anchor="middle" font-family="{SANS}" font-size="11.5" fill="{INK}">{esc(op)}</text>')
            x += w + 8

    # ------------------------------------------------------------ panel A
    def to_px(self, x, y):
        X, Y, Wd, Ht = self.A
        return (X + (x + 1) / 2 * Wd, Y + (1 - (y + 1) / 2) * Ht)

    def landscape(self, best=(0.42, -0.18), seed=3, extra=None):
        X0, Y0, Wd, Ht = self.A
        cid = self.uid()
        self.defs.append(f'<clipPath id="{cid}"><rect x="{X0}" y="{Y0}" width="{Wd}" height="{Ht}" rx="10"/></clipPath>')
        rng = np.random.default_rng(seed)
        g = np.linspace(-1, 1, 150)
        XX, YY = np.meshgrid(g, g)
        bx, by = best
        Z = 1.0 - 1.15 * np.exp(-((XX - bx) ** 2 + (YY - by) ** 2) / 0.09)
        bumps = extra or [(-0.55, 0.5, 0.55, 0.06), (-0.5, -0.55, 0.45, 0.05), (0.55, 0.62, 0.4, 0.04), (0.0, 0.15, 0.3, 0.03), (-0.1, -0.75, 0.3, 0.03)]
        for (cx, cy, a, s) in bumps:
            Z -= a * np.exp(-((XX - cx) ** 2 + (YY - cy) ** 2) / s)
        Z += 0.06 * np.sin(5.5 * XX) * np.cos(5 * YY) + 0.18 * (XX ** 2 + YY ** 2)
        levels = np.linspace(Z.min(), Z.max(), 13)
        fig = plt.figure()
        cs = plt.contourf(XX, YY, Z, levels=levels)
        cl = plt.contour(XX, YY, Z, levels=levels[1:-1])
        cols = ["#cfe5dc", "#d9eae1", "#e2eee5", "#e9f1e8", "#eef3eb", "#f2f4ee", "#f4f4ef", "#f5f3ee", "#f6f2ec", "#f6f1ea", "#f7f0e8", "#f7efe6"]
        out = [f'<g clip-path="url(#{cid})"><rect x="{X0}" y="{Y0}" width="{Wd}" height="{Ht}" fill="{cols[-1]}"/>']
        for i, p in enumerate(cs.get_paths()):
            d = self._mpl_path(p)
            if d:
                out.append(f'<path d="{d}" fill="{cols[min(i, len(cols) - 1)]}" fill-rule="evenodd"/>')
        for i, p in enumerate(cl.get_paths()):
            d = self._mpl_path(p, closed=False)
            if d:
                out.append(f'<path d="{d}" fill="none" stroke="#9fb9b0" stroke-width="{0.9 if i % 3 else 1.3}" opacity="{0.55 if i % 3 else 0.8}"/>')
        plt.close(fig)
        # faint coordinate grid
        for k in range(1, 8):
            x = X0 + Wd * k / 8
            y = Y0 + Ht * k / 8
            out.append(f'<line x1="{x:.1f}" y1="{Y0}" x2="{x:.1f}" y2="{Y0 + Ht}" stroke="#ffffff" stroke-width="0.8" opacity="0.55"/>')
            out.append(f'<line x1="{X0}" y1="{y:.1f}" x2="{X0 + Wd}" y2="{y:.1f}" stroke="#ffffff" stroke-width="0.8" opacity="0.55"/>')
        out.append("</g>")
        out.append(f'<rect x="{X0}" y="{Y0}" width="{Wd}" height="{Ht}" rx="10" fill="none" stroke="#c9d3cc" stroke-width="1.2"/>')
        out.append(f'<text x="{X0 + 12}" y="{Y0 + Ht - 12}" font-family="{MONO}" font-size="10.5" fill="{MUTED}">x₁ →</text>')
        out.append(f'<text x="{X0 + 12}" y="{Y0 + 22}" font-family="{MONO}" font-size="10.5" fill="{MUTED}">x₂ ↑</text>')
        self.add("".join(out))
        self.best = best
        gid = self.uid()
        self.defs.append(f'<clipPath id="{gid}"><rect x="{X0}" y="{Y0}" width="{Wd}" height="{Ht}" rx="10"/></clipPath>')
        self.add(f'<g clip-path="url(#{gid})">')
        self._geo_open = True

    def _mpl_path(self, p, closed=True):
        v = p.vertices
        codes = p.codes
        if len(v) == 0:
            return ""
        parts = []
        for i, (x, y) in enumerate(v):
            px, py = self.to_px(x, y)
            c = codes[i] if codes is not None else (1 if i == 0 else 2)
            if c == 1:
                parts.append(f"M{px:.1f} {py:.1f}")
            elif c == 79:
                parts.append("Z")
            else:
                parts.append(f"L{px:.1f} {py:.1f}")
        return "".join(parts)

    # primitives in domain coordinates
    def agent(self, p, kind="agent", label=None, lpos=(10, -10), r=None):
        x, y = self.to_px(*p)
        if kind == "best":
            self.add(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="22" fill="{ELITE}" opacity="0.18" filter="url(#{self.fid}glow)"/>')
            self.add(self._star(x, y, 13, 6, ELITE))
        elif kind == "second":
            self.add(self._star(x, y, 10, 4.6, "#e08a5a"))
        elif kind == "peer":
            self.add(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r or 6.5}" fill="#ffffff" stroke="{PEER}" stroke-width="2.4" filter="url(#{self.fid}sh)"/>')
        elif kind == "new":
            self.add(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r or 7.5}" fill="#ffffff" stroke="{INK}" stroke-width="2.2" stroke-dasharray="3 2.4"/>')
        elif kind == "ghost":
            self.add(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r or 4.5}" fill="{NEUTRAL}" opacity="0.45"/>')
        elif kind in KIND:
            self.add(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r or 7.5}" fill="{KIND[kind]}" stroke="#ffffff" stroke-width="2" filter="url(#{self.fid}sh)"/>')
        else:
            self.add(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r or 8}" fill="{INK}" stroke="#ffffff" stroke-width="2.2" filter="url(#{self.fid}sh)"/>')
        if label:
            self.label(p, label, lpos)

    def _star(self, x, y, R, r, col):
        pts = []
        for k in range(10):
            a = -math.pi / 2 + k * math.pi / 5
            rr = R if k % 2 == 0 else r
            pts.append(f"{x + rr * math.cos(a):.1f},{y + rr * math.sin(a):.1f}")
        return f'<polygon points="{" ".join(pts)}" fill="{col}" stroke="#ffffff" stroke-width="2" stroke-linejoin="round" filter="url(#{self.fid}sh)"/>'

    def label(self, p, text, off=(10, -10), color=INK, size=14, anchor="start", italic=True, halo=True, weight="normal"):
        x, y = self.to_px(*p)
        x += off[0]; y += off[1]
        fam = SERIF if italic else SANS
        st = ' font-style="italic"' if italic else ""
        hal = f'stroke="{PAPER}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"' if halo else ""
        self.add(f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-family="{fam}"{st} font-size="{size}" font-weight="{weight}" fill="{color}" {hal}>{math_text(text)}</text>')

    def note(self, p, text, off=(0, 0), color=MUTED, size=11.5, anchor="start"):
        x, y = self.to_px(*p)
        self.add(f'<text x="{x + off[0]:.1f}" y="{y + off[1]:.1f}" text-anchor="{anchor}" font-family="{SANS}" font-size="{size}" fill="{color}" stroke="{PAPER}" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">{math_text(text)}</text>')

    def arrow(self, p, q, kind="ink", width=2.4, dash=None, curve=0.0, label=None, loff=(0, -8), shorten=10, lsize=13.5):
        x1, y1 = self.to_px(*p); x2, y2 = self.to_px(*q)
        dx, dy = x2 - x1, y2 - y1
        L = math.hypot(dx, dy) + 1e-9
        x2s, y2s = x2 - dx / L * shorten, y2 - dy / L * shorten
        x1s, y1s = x1 + dx / L * 8, y1 + dy / L * 8
        col = KIND.get(kind, {"ink": INK, "elite": ELITE, "peer": PEER, "muted": MUTED}.get(kind, INK))
        da = f' stroke-dasharray="{dash}"' if dash else ""
        if curve:
            mx, my = (x1s + x2s) / 2 - dy / L * curve * L, (y1s + y2s) / 2 + dx / L * curve * L
            d = f"M{x1s:.1f} {y1s:.1f} Q{mx:.1f} {my:.1f} {x2s:.1f} {y2s:.1f}"
            lx, ly = (x1s + 2 * mx + x2s) / 4, (y1s + 2 * my + y2s) / 4
        else:
            d = f"M{x1s:.1f} {y1s:.1f} L{x2s:.1f} {y2s:.1f}"
            lx, ly = (x1s + x2s) / 2, (y1s + y2s) / 2
        self.add(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{width}"{da} stroke-linecap="round" marker-end="url(#{self.fid}ah_{kind if kind in KIND or kind in ("ink", "elite", "peer", "muted") else "ink"})"/>')
        if label:
            self.add(f'<text x="{lx + loff[0]:.1f}" y="{ly + loff[1]:.1f}" text-anchor="middle" font-family="{SERIF}" font-style="italic" font-size="{lsize}" fill="{col}" stroke="{PAPER}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">{math_text(label)}</text>')

    def circle(self, c, r, kind="exploit", dash="6 5", fill_op=0.07, width=1.8):
        x, y = self.to_px(*c)
        R = r / 2 * self.A[2]
        col = KIND.get(kind, kind)
        self.add(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{R:.1f}" fill="{col}" fill-opacity="{fill_op}" stroke="{col}" stroke-width="{width}" stroke-dasharray="{dash}"/>')

    def box(self, c, hw, hh, kind="exploit", dash="5 4", fill_op=0.07, label=None):
        x0, y0 = self.to_px(c[0] - hw, c[1] + hh)
        x1, y1 = self.to_px(c[0] + hw, c[1] - hh)
        col = KIND.get(kind, kind)
        self.add(f'<rect x="{x0:.1f}" y="{y0:.1f}" width="{x1 - x0:.1f}" height="{y1 - y0:.1f}" rx="4" fill="{col}" fill-opacity="{fill_op}" stroke="{col}" stroke-width="1.8" stroke-dasharray="{dash}"/>')
        if label:
            self.add(f'<text x="{x0 + 4:.1f}" y="{y0 - 6:.1f}" font-family="{SANS}" font-size="11.5" fill="{col}" stroke="{PAPER}" stroke-width="3.5" paint-order="stroke">{esc(label)}</text>')

    def poly(self, pts, kind="explore", width=2.0, dash=None, smooth=True, arrow=True, op=1.0):
        px = [self.to_px(*p) for p in pts]
        col = KIND.get(kind, {"ink": INK, "elite": ELITE, "peer": PEER, "muted": MUTED}.get(kind, kind))
        if smooth and len(px) > 2:
            d = f"M{px[0][0]:.1f} {px[0][1]:.1f}"
            for i in range(1, len(px) - 1):
                mx, my = (px[i][0] + px[i + 1][0]) / 2, (px[i][1] + px[i + 1][1]) / 2
                d += f" Q{px[i][0]:.1f} {px[i][1]:.1f} {mx:.1f} {my:.1f}"
            d += f" L{px[-1][0]:.1f} {px[-1][1]:.1f}"
        else:
            d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in px)
        da = f' stroke-dasharray="{dash}"' if dash else ""
        mk = f' marker-end="url(#{self.fid}ah_{kind})"' if arrow and (kind in KIND or kind in ("ink", "elite", "peer", "muted")) else ""
        self.add(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{width}"{da} stroke-linecap="round" stroke-linejoin="round" opacity="{op}"{mk}/>')

    def levy_path(self, start, n=9, scale=0.05, seed=1, bias=(0, 0)):
        rng = random.Random(seed)
        pts = [start]
        x, y = start
        for k in range(n):
            u = rng.gauss(0, 0.7); v = abs(rng.gauss(0, 1)) + 1e-3
            step = min(6, abs(u / v ** (1 / 1.5)))
            a = rng.uniform(0, 2 * math.pi)
            x = max(-0.95, min(0.95, x + math.cos(a) * step * scale + bias[0]))
            y = max(-0.95, min(0.95, y + math.sin(a) * step * scale + bias[1]))
            pts.append((x, y))
        return pts

    def brown_path(self, start, n=26, scale=0.03, seed=1, pull=None, k=0.0):
        rng = random.Random(seed)
        pts = [start]
        x, y = start
        for i in range(n):
            x += rng.gauss(0, scale); y += rng.gauss(0, scale)
            if pull:
                x += (pull[0] - x) * k; y += (pull[1] - y) * k
            pts.append((x, y))
        return pts

    def spiral(self, c, r0, turns=2.2, b=0.25, phase=0.0, n=120):
        pts = []
        for i in range(n):
            t = i / (n - 1)
            th = phase + t * turns * 2 * math.pi
            r = r0 * math.exp(-b * th)
            pts.append((c[0] + r * math.cos(th), c[1] + r * math.sin(th)))
        return pts

    def cloud(self, c, n, spread, seed=1, kind="ghost", r=4.5):
        rng = random.Random(seed)
        for i in range(n):
            self.agent((c[0] + rng.gauss(0, spread), c[1] + rng.gauss(0, spread)), kind, r=r)

    # ------------------------------------------------------------ panel B
    def close_geometry(self):
        if getattr(self, "_geo_open", False):
            self.add("</g>")
            self._geo_open = False
            for args in getattr(self, "_pending", []):
                self.panel_label(*args)
            self._pending = []
            # legend inside panel A (top-right)
            X0, Y0, Wd, Ht = self.A
            items = [("explore", "Exploration"), ("exploit", "Exploitation"), ("escape", "Escape / restart")]
            w = 312
            x = X0 + Wd - w - 10
            y = Y0 + 10
            self.add(f'<rect x="{x}" y="{y}" width="{w}" height="26" rx="13" fill="#ffffff" fill-opacity="0.92" stroke="#dfe3da"/>')
            cx = x + 14
            for k, lab in items:
                self.add(f'<circle cx="{cx}" cy="{y + 13}" r="5" fill="{KIND[k]}"/><text x="{cx + 9}" y="{y + 17}" font-family="{SANS}" font-size="11.5" fill="{INK}">{lab}</text>')
                cx += 22 + len(lab) * 6.4

    def schedule(self, curves=(), bands=(), hlines=(), ylim=(0, 1), ylabel="", stacked=None, bars=None, timeline=None, note=None, logy=False):
        self.close_geometry()
        X, Y, Wd, Ht = self.B
        pl, pr, pt, pb = 52, 18, 20, 38
        ax0, ay0 = X + pl, Y + pt
        aw, ah = Wd - pl - pr, Ht - pt - pb
        o = [f'<rect x="{X}" y="{Y}" width="{Wd}" height="{Ht}" rx="10" fill="#ffffff" stroke="{RULE}" stroke-width="1.2"/>']
        y0, y1 = ylim

        def sx(t):
            return ax0 + t * aw

        def sy(v):
            if logy:
                v = math.log10(max(v, 10 ** y0))
            return ay0 + ah * (1 - (v - y0) / (y1 - y0))
        for (t0, t1, lab, kind) in bands:
            col = KIND.get(kind, kind)
            o.append(f'<rect x="{sx(t0):.1f}" y="{ay0}" width="{sx(t1) - sx(t0):.1f}" height="{ah}" fill="{col}" opacity="0.08"/>')
            o.append(f'<text x="{(sx(t0) + sx(t1)) / 2:.1f}" y="{ay0 + 14}" text-anchor="middle" font-family="{SANS}" font-size="11" font-weight="600" fill="{col}">{esc(lab)}</text>')
            if t0 > 0:
                o.append(f'<line x1="{sx(t0):.1f}" y1="{ay0}" x2="{sx(t0):.1f}" y2="{ay0 + ah}" stroke="{col}" stroke-dasharray="3 3" opacity="0.6"/>')
        # axes & ticks
        ticks = [(y0 + (y1 - y0) * k / 4, k / 4) for k in range(5)]
        if logy:
            ticks = [(float(v), (v - y0) / (y1 - y0)) for v in range(int(y0), int(y1) + 1)]
        if timeline:
            ticks = []
        for v, fr in ticks:
            yy = ay0 + ah * (1 - fr)
            o.append(f'<line x1="{ax0}" y1="{yy:.1f}" x2="{ax0 + aw}" y2="{yy:.1f}" stroke="#eef0ea"/>')
            lab = (f"10<tspan baseline-shift=\"super\" font-size=\"75%\">{int(v)}</tspan>" if logy else (f"{v:.2f}".rstrip("0").rstrip(".") if abs(v) < 10 else f"{v:.0f}"))
            o.append(f'<text x="{ax0 - 8}" y="{yy + 4:.1f}" text-anchor="end" font-family="{MONO}" font-size="10" fill="{MUTED}">{lab}</text>')
        for k in range(6 if not (bars or timeline) else 0):
            t = k / 5
            o.append(f'<text x="{sx(t):.1f}" y="{ay0 + ah + 16}" text-anchor="middle" font-family="{MONO}" font-size="10" fill="{MUTED}">{t:.1f}</text>')
        o.append(f'<line x1="{ax0}" y1="{ay0 + ah}" x2="{ax0 + aw}" y2="{ay0 + ah}" stroke="{INK}" stroke-width="1.2"/>')
        o.append(f'<line x1="{ax0}" y1="{ay0}" x2="{ax0}" y2="{ay0 + ah}" stroke="{INK}" stroke-width="1.2"/>')
        if not bars:
            o.append(f'<text x="{ax0 + aw}" y="{ay0 + ah + 32}" text-anchor="end" font-family="{SERIF}" font-style="italic" font-size="13" fill="{MUTED}">t / T</text>')
        if ylabel:
            o.append(f'<text transform="translate({X + 14} {ay0 + ah / 2}) rotate(-90)" text-anchor="middle" font-family="{SERIF}" font-style="italic" font-size="13" fill="{MUTED}">{math_text(ylabel)}</text>')
        ts = np.linspace(0, 1, 241)
        if stacked:
            base = np.zeros_like(ts)
            for (lab, fn, kind) in stacked:
                v = np.array([fn(t) for t in ts])
                top = base + v
                col = KIND.get(kind, kind)
                pts = [f"{sx(t):.1f},{sy(b):.1f}" for t, b in zip(ts, base)] + [f"{sx(t):.1f},{sy(tp):.1f}" for t, tp in zip(ts[::-1], top[::-1])]
                o.append(f'<polygon points="{" ".join(pts)}" fill="{col}" opacity="0.78" stroke="#ffffff" stroke-width="1"/>')
                mid = len(ts) // 2
                cy = (sy(base[int(len(ts) * 0.72)]) + sy(top[int(len(ts) * 0.72)])) / 2
                if (sy(base[int(len(ts) * 0.72)]) - sy(top[int(len(ts) * 0.72)])) > 13:
                    o.append(f'<text x="{sx(0.72):.1f}" y="{cy + 4:.1f}" text-anchor="middle" font-family="{SANS}" font-size="11" font-weight="600" fill="#ffffff">{esc(lab)}</text>')
                base = top
        if bars:
            labels, vals, kind = bars
            n = len(vals)
            bw = aw / n * 0.62
            for i, (lab, v) in enumerate(zip(labels, vals)):
                cx = ax0 + aw * (i + 0.5) / n
                o.append(f'<rect x="{cx - bw / 2:.1f}" y="{sy(v):.1f}" width="{bw:.1f}" height="{sy(y0) - sy(v):.1f}" rx="3" fill="{KIND.get(kind, kind)}" opacity="{0.95 - i * 0.08:.2f}"/>')
                o.append(f'<text x="{cx:.1f}" y="{sy(v) - 6:.1f}" text-anchor="middle" font-family="{MONO}" font-size="10.5" fill="{INK}">{v:.2f}</text>')
                o.append(f'<text x="{cx:.1f}" y="{ay0 + ah + 16}" text-anchor="middle" font-family="{SANS}" font-size="10.5" fill="{MUTED}">{esc(lab)}</text>')
        if timeline:
            for (t0, t1, lab, kind, row) in timeline:
                yy = ay0 + 26 + row * 46
                col = KIND.get(kind, kind)
                o.append(f'<rect x="{sx(t0) + 1:.1f}" y="{yy:.1f}" width="{sx(t1) - sx(t0) - 2:.1f}" height="32" rx="6" fill="{col}" opacity="0.88"/>')
                o.append(f'<text x="{(sx(t0) + sx(t1)) / 2:.1f}" y="{yy + 20:.1f}" text-anchor="middle" font-family="{SANS}" font-size="11.5" font-weight="600" fill="#fff">{esc(lab)}</text>')
        for (v, lab, kind) in hlines:
            col = KIND.get(kind, kind)
            o.append(f'<line x1="{ax0}" y1="{sy(v):.1f}" x2="{ax0 + aw}" y2="{sy(v):.1f}" stroke="{col}" stroke-dasharray="5 4" stroke-width="1.4"/>')
            o.append(f'<text x="{ax0 + aw - 4}" y="{sy(v) - 5:.1f}" text-anchor="end" font-family="{SANS}" font-size="10.5" fill="{col}" stroke="#fff" stroke-width="3" paint-order="stroke">{esc(lab)}</text>')
        leg_y = ay0 + 8
        if curves and (stacked or bands):
            nlen = max(len(c[0]) for c in curves)
            bw_ = min(300, 40 + nlen * 6.8)
            o.append(f'<rect x="{ax0 + aw - 8 - 202:.1f}" y="{leg_y + 2 + (14 if bands else 0)}" width="{max(bw_, 200):.1f}" height="{len(curves) * 19 + 10}" rx="6" fill="#ffffff" fill-opacity="0.92" stroke="#e3e6df"/>')
        for i, c in enumerate(curves):
            lab, fn, color = c[0], c[1], c[2]
            dash = c[3] if len(c) > 3 else None
            v = np.array([fn(t) for t in ts])
            pts = " ".join(f"{sx(t):.1f},{min(ay0 + ah, max(ay0, sy(val))):.1f}" for t, val in zip(ts, v))
            da = f' stroke-dasharray="{dash}"' if dash else ""
            o.append(f'<polyline points="{pts}" fill="none" stroke="{color}" stroke-width="2.6"{da} stroke-linejoin="round"/>')
            lx = ax0 + aw - 8
            ly = leg_y + 18 + i * 19 + (14 if bands else 0)
            o.append(f'<line x1="{lx - 196}" y1="{ly - 4}" x2="{lx - 174}" y2="{ly - 4}" stroke="{color}" stroke-width="2.6"{da}/>')
            o.append(f'<text x="{lx - 168}" y="{ly}" font-family="{SERIF}" font-style="italic" font-size="13" fill="{INK}" stroke="#fff" stroke-width="3.5" paint-order="stroke">{math_text(lab)}</text>')
        if note:
            ny = ay0 + 14 if (bars or timeline) else ay0 + ah - 8
            nx = ax0 + aw - 6 if bars else ax0 + 6
            anc = "end" if bars else "start"
            o.append(f'<text x="{nx}" y="{ny}" text-anchor="{anc}" font-family="{SANS}" font-size="11" fill="{MUTED}" stroke="#fff" stroke-width="3" paint-order="stroke">{math_text(note)}</text>')
        self.add("".join(o))

    # ------------------------------------------------------------ panel C
    def flow(self, head, rows):
        """head: text of per-iteration loop; rows: [(condition, action, kind)]"""
        X, Y, Wd, Ht = self.C
        o = [f'<rect x="{X}" y="{Y}" width="{Wd}" height="{Ht}" rx="10" fill="#ffffff" stroke="{RULE}" stroke-width="1.2"/>']
        o.append(f'<text x="{X + 18}" y="{Y + 26}" font-family="{MONO}" font-size="11" fill="{MUTED}">{esc(head)}</text>')
        n = len(rows)
        top = Y + 40
        avail = Ht - 52
        rh = min(48, avail / n)
        spine_x = X + 30
        o.append(f'<line x1="{spine_x}" y1="{top}" x2="{spine_x}" y2="{top + rh * (n - 0.5):.1f}" stroke="{INK}" stroke-width="1.6"/>')
        for i, (cond, act, kind) in enumerate(rows):
            yc = top + rh * (i + 0.5)
            col = KIND.get(kind, kind)
            o.append(f'<line x1="{spine_x}" y1="{yc:.1f}" x2="{spine_x + 16}" y2="{yc:.1f}" stroke="{INK}" stroke-width="1.6"/>')
            cw = 196
            o.append(f'<rect x="{spine_x + 16}" y="{yc - rh * 0.36:.1f}" width="{cw}" height="{rh * 0.72:.1f}" rx="{rh * 0.36:.1f}" fill="#f3f4ef" stroke="#cfd5cc"/>')
            o.append(f'<text x="{spine_x + 16 + cw / 2}" y="{yc + 4.5:.1f}" text-anchor="middle" font-family="{SERIF}" font-style="italic" font-size="13" fill="{INK}">{math_text(cond)}</text>')
            ax = spine_x + 16 + cw
            o.append(f'<line x1="{ax}" y1="{yc:.1f}" x2="{ax + 22}" y2="{yc:.1f}" stroke="{col}" stroke-width="2" marker-end="url(#{self.fid}ah_{kind if kind in KIND else "ink"})"/>')
            bx = ax + 28
            bw = X + Wd - 16 - bx
            o.append(f'<rect x="{bx}" y="{yc - rh * 0.38:.1f}" width="{bw:.1f}" height="{rh * 0.76:.1f}" rx="7" fill="{col}" fill-opacity="0.1" stroke="{col}" stroke-width="1.6"/>')
            o.append(f'<rect x="{bx}" y="{yc - rh * 0.38:.1f}" width="5" height="{rh * 0.76:.1f}" rx="2" fill="{col}"/>')
            plain = re.sub(r"[_^]\{([^}]*)\}", r"\1", act)
            est = len(plain) * 6.95
            fs = 12.5 if est < bw - 22 else max(9.6, 12.5 * (bw - 22) / est)
            o.append(f'<text x="{bx + 14}" y="{yc + 4.5:.1f}" font-family="{SANS}" font-size="{fs:.1f}" fill="{INK}">{math_text(act)}</text>')
        self.add("".join(o))

    def svg(self, label):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{esc(label)}">'
                f'<defs>{"".join(self.defs)}</defs>{"".join(self.out)}</svg>')
