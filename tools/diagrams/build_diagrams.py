"""Generate the bespoke mechanism schematics -> assets/diagrams/<id>.svg"""
import math
import pathlib
import numpy as np
from scipy import stats
from figlib import Fig, EXPLORE, EXPLOIT, ESCAPE, ELITE, PEER, INK, MUTED

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "diagrams"
B = (0.42, -0.18)
T_ITERS = 100


def lerp(p, q, t):
    return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)


def add(p, v, s=1.0):
    return (p[0] + v[0] * s, p[1] + v[1] * s)


def sub(p, q):
    return (p[0] - q[0], p[1] - q[1])


# ---------------------------------------------------------------- AAO
def aao(F):
    F.frame("AAO", "Aye-Aye Optimizer — percussion, localisation, extraction", "R(t) = R_0 · exp(−α t/T)")
    F.landscape(B)
    xi, r1, r2 = (-0.55, 0.35), (-0.2, 0.7), (-0.62, -0.42)
    F.agent(r1, "peer", "X_{r1}", (10, -8)); F.agent(r2, "peer", "X_{r2}", (10, 16))
    F.arrow(r2, r1, "peer", 1.6, "4 4", label="X_{r1} − X_{r2}", loff=(-58, 0))
    F.agent(xi, "explore", "X_i", (-30, -10))
    pull = lerp(xi, B, 0.55)
    F.arrow(xi, pull, "explore", 2.6, label="R(t)(X_{best} − X_i)", loff=(-4, -12))
    newp = add(pull, (0.12, 0.26))
    F.arrow(pull, newp, "peer", 2.2, label="β n⊙ΔX", loff=(34, 4))
    F.agent(newp, "new", "X_i^{t+1}", (12, -6))
    F.box(B, 0.17, 0.17, "exploit", label="extraction cavity  X_best ± γR(t)|X_best − X_i|")
    F.agent((0.33, -0.05), "exploit"); F.agent((0.52, -0.3), "exploit")
    F.agent(B, "best", "X_{best}", (14, 22))
    F.cloud((0.0, -0.6), 6, 0.12, seed=2)
    a = 3.0
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Tapping radius & phase schedule"); F.panel_label(F.C, "C", "Per-agent phase logic")
    F.schedule(curves=[("R(t)/R_0  (α = 3 shown)", lambda t: math.exp(-a * t), EXPLOIT)],
               bands=[(0, 1 / 3, "Percussion", "explore"), (1 / 3, 2 / 3, "Localisation", "select"), (2 / 3, 1, "Extraction", "exploit")], ylabel="radius")
    F.flow("for each agent i  (greedy acceptance, soft boundary repair)", [
        ("t < T/3", "Broad differential tapping  X_i + βn⊙(X_{r1} − X_{r2})", "explore"),
        ("T/3 ≤ t < 2T/3", "Contract toward X_{best} by R(t) with acoustic noise", "select"),
        ("t ≥ 2T/3", "Fine extraction inside cavity around X_{best}", "exploit"),
        ("x ∉ [L_b, U_b]", "Exponential pull back toward reference point", "escape")])
    F.chips(["Adaptive Decay Radius", "Elite Attraction", "Differential Vector", "Soft Boundary Repair", "Greedy Selection"])


# ---------------------------------------------------------------- GSO
def gso(F):
    F.frame("GSO", "Glider Snake Optimizer — undulating glide, controlled landing", "L(t) = (1 − t/T)² cos(πt/2T)")
    F.landscape(B)
    xi = (-0.72, 0.62)
    d = sub(B, xi)
    L = math.hypot(*d); u = (d[0] / L, d[1] / L); nrm = (-u[1], u[0])
    pts = []
    for k in range(60):
        t = k / 59
        amp = 0.13 * math.sin(2 * math.pi * 2.2 * t) * (1 - t) ** 0.8
        p = add(lerp(xi, B, t * 0.9), nrm, amp)
        pts.append(p)
    F.poly(pts, "explore", 2.6)
    F.agent(xi, "explore", "X_i", (-14, -14))
    F.arrow(xi, lerp(xi, B, 0.92), "muted", 1.3, "3 4", shorten=24)
    F.note(lerp(xi, B, 0.35), "L(t)·sin(2πr₁)·(X_best − X_i)", (22, -30), EXPLORE, 12)
    pr, pq = (-0.3, -0.62), (0.05, -0.42)
    F.agent(pr, "peer", "X_{r1}", (-34, 14)); F.agent(pq, "peer", "X_{r2}", (10, 18))
    F.arrow(pr, pq, "peer", 1.6, "4 4", label="r₂(X_{r1} − X_{r2})", loff=(0, 22))
    # landing: damped cosine around best
    land = [add(B, (0.3 * math.cos(2 * math.pi * k / 7) * (1 - k / 30) * (0.6 + 0.4 * (k % 2)), 0.2 * math.sin(2 * math.pi * k / 7) * (1 - k / 30))) for k in range(26)]
    F.poly(land, "exploit", 1.8, None, True, True, 0.9)
    F.agent(B, "best", "X_{best}", (16, 26))
    F.note(B, "damped cosine landing  |X_best − X_i|·L(t)cos(2πr₃)", (-210, 120), EXPLOIT, 12)
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Lift-to-drag decay & glide probability"); F.panel_label(F.C, "C", "Per-agent phase logic")
    F.schedule(curves=[("L(t)", lambda t: (1 - t) ** 2 * math.cos(math.pi * t / 2), EXPLORE),
                       ("P(glide) = 0.5(1 − t/T) + 0.2", lambda t: 0.5 * (1 - t) + 0.2, EXPLOIT, "6 4")], ylabel="value")
    F.flow("for each snake i  (clamp + keep improvement)", [
        ("r < 0.5(1 − t/T) + 0.2", "Aerial glide: sinusoidal undulation + peer differential", "explore"),
        ("otherwise", "Targeted landing: damped cosine descent on X_{best}", "exploit")])
    F.chips(["Trigonometric Wave", "Elite Attraction", "Differential Vector", "Adaptive Decay Radius"])


# ---------------------------------------------------------------- ISFOA
def isfoa(F):
    F.frame("ISFOA", "Improved Superb Fairy-wren — chaotic init + heavy-tailed elite mutation", "X_new = X_best + X_best · t(df = iter)")
    F.landscape(B)
    # chebyshev chaotic init points
    z = 0.7
    for k in range(1, 24):
        z = math.cos(k * math.acos(max(-1, min(1, z))))
        w = math.cos((k + 7) * math.acos(max(-1, min(1, z * 0.93))))
        F.agent((0.92 * z, 0.92 * w), "ghost", r=4)
    F.note((-0.95, -0.93), "Chebyshev chaotic initialisation  z_{k+1} = cos(k·arccos z_k)", (0, 4), MUTED, 11.5)
    # heavy-tailed cloud around best (Cauchy-ish) vs gaussian
    rng = np.random.default_rng(4)
    for k in range(26):
        v = rng.standard_cauchy(2) * 0.05
        v = np.clip(v, -0.5, 0.5)
        F.agent((B[0] + v[0], B[1] + v[1]), "escape", r=4)
    for k in range(26):
        v = rng.normal(0, 0.05, 2)
        F.agent((B[0] + v[0], B[1] + v[1]), "exploit", r=3.6)
    F.circle(B, 0.22, "exploit", "4 4", 0.06)
    F.circle(B, 0.62, "escape", "6 6", 0.03)
    F.note(add(B, (0.0, 0.34)), "Cauchy jumps (escape)", (-60, 0), ESCAPE, 12)
    F.note(add(B, (0.0, -0.14)), "Gaussian refinement", (-50, 22), EXPLOIT, 12)
    F.agent(B, "best", "X_{best}", (16, -14))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Tail mass of t(df = iter) & gain k(t)"); F.panel_label(F.C, "C", "Iteration pipeline")
    F.schedule(curves=[("P(|t_{df}| > 3),  df = 1 + tT", lambda t: 2 * stats.t.sf(3, 1 + t * T_ITERS) / (2 * stats.t.sf(3, 1)), ESCAPE),
                       ("k(t) / 0.2 = sin(π/2 − πt/2T)", lambda t: math.sin(math.pi / 2 - math.pi * t / 2), EXPLOIT, "6 4")],
               ylabel="normalised", note="Cauchy-like early → Gaussian-like late")
    F.flow("per iteration", [
        ("init", "Chebyshev chaotic map spreads the initial flock", "neutral"),
        ("each bird", "Base SFWOA phase (growth / breeding / evasion) × w(t)", "explore"),
        ("top candidates", "Hybrid mutation X_{best}(1 + λ₁C(0,1) + λ₂N(0,1))", "escape"),
        ("elite", "Student-t perturbation around X_{best}; keep if better", "exploit")])
    F.chips(["Chaotic Map", "Cauchy Mutation", "Gaussian Perturbation", "t-Distribution", "Elite Attraction", "Greedy Selection"])


# ---------------------------------------------------------------- SFOA
def sfoa(F):
    F.frame("SFOA", "Starfish Optimization — arm probing, two-directional preying, regeneration", "E_t = ((T − t)/T) cos θ,  θ = (π/2)(t/T)")
    F.landscape(B)
    xi = (-0.45, 0.42)
    F.agent(xi, "explore", "X_i", (-30, -12))
    for k in range(5):
        a = -math.pi / 2 + k * 2 * math.pi / 5 + 0.3
        F.arrow(xi, add(xi, (math.cos(a), math.sin(a)), 0.24), "explore", 1.8, shorten=4)
    F.note(xi, "5-arm radial probe (D > 5) / 1-D drift (D ≤ 5)", (-120, 92), EXPLORE, 12)
    m1, m2 = (0.0, 0.55), (0.78, 0.25)
    F.agent(m1, "peer", "X_{m1}", (10, -10)); F.agent(m2, "peer", "X_{m2}", (10, -10))
    F.arrow(m1, B, "peer", 1.4, "4 4", label="d_{m1}", loff=(-16, 0))
    F.arrow(m2, B, "peer", 1.4, "4 4", label="d_{m2}", loff=(16, -6))
    xj = (0.05, -0.55)
    F.agent(xj, "exploit", "X_j", (-28, 16))
    y1 = add(xj, sub(B, m1), 0.35)
    y2 = add(y1, sub(B, m2), 0.4)
    F.arrow(xj, y1, "exploit", 2.4, label="r₁d_{m1}", loff=(-30, 6))
    F.arrow(y1, y2, "exploit", 2.4, label="r₂d_{m2}", loff=(22, 16))
    F.agent(y2, "new", "Y_j", (12, 14))
    worst = (-0.78, -0.72)
    F.agent(worst, "escape", "X_N (worst)", (12, 18))
    F.arrow(worst, (-0.42, -0.4), "escape", 2, "5 4", label="exp(−tN/T)X_N", loff=(-14, -12))
    F.agent(B, "best", "X_{best}", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Energy factor & regeneration decay"); F.panel_label(F.C, "C", "Iteration logic  (G_p = 0.5)")
    F.schedule(curves=[("E_t = (1 − t/T) cos θ", lambda t: (1 - t) * math.cos(math.pi / 2 * t), EXPLORE),
                       ("cos θ", lambda t: math.cos(math.pi / 2 * t), PEER, "3 4"),
                       ("regeneration exp(−tN/T), N = 30", lambda t: math.exp(-t * 30), ESCAPE, "6 4")], ylabel="factor")
    F.flow("per iteration", [
        ("rand > G_p", "Exploration: 5-arm radial or benthic 1-D drift via E_t", "explore"),
        ("otherwise", "Preying: Y_i = X_i + r₁d_{m1} + r₂d_{m2}", "exploit"),
        ("agent N", "Regeneration (autotomy): Y_N = exp(−tN/T)·X_N", "escape"),
        ("all", "Clamp, evaluate, greedy update of X_i and X_{best}", "neutral")])
    F.chips(["Coordinate Subspace Sampling", "Two-Directional Preying", "Trigonometric Wave", "Differential Vector", "Regeneration Restart"])


# ---------------------------------------------------------------- RCO
def rco(F):
    F.frame("RCO", "Red-Crowned Crane — dispersal, dancing, roosting, escape", "X_best + e^{bℓ} cos(2πℓ) |X_best − X_i|")
    F.landscape(B)
    mean = (-0.18, 0.12)
    F.agent(mean, "peer", "X_{mean}", (12, -10))
    xi = (-0.7, 0.55)
    F.agent(xi, "explore", "X_i", (-28, -10))
    xr = (-0.75, -0.2)
    F.agent(xr, "peer", "X_{r1}", (-36, 18))
    F.arrow(xi, lerp(xi, xr, 0.6), "explore", 2.2, label="r₁(X_{r1} − X_i)", loff=(-56, 0))
    F.arrow(xi, lerp(xi, mean, 0.7), "explore", 2.2, label="(1 − t/T) r₂(X_mean − X_i)", loff=(40, -14))
    sp = F.spiral(B, 0.42, 1.9, 0.22, 2.4)
    F.poly(sp, "select", 2.2)
    F.note(add(B, (0.15, 0.45)), "crane dancing — logarithmic spiral", (-250, 10), "#5b5bd6", 12)
    F.cloud(B, 7, 0.05, seed=5, kind="exploit", r=4.5)
    xe = (0.72, 0.72)
    F.agent(xe, "escape", "X_k", (10, -10))
    lv = F.levy_path(xe, 6, 0.08, seed=4, bias=(-0.02, -0.06))
    F.poly(lv, "escape", 1.8, "5 4", False)
    F.note(xe, "predator escape — Lévy jump", (-170, 30), ESCAPE, 12)
    F.agent(B, "best", "X_{best}", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Behaviour-mode probabilities"); F.panel_label(F.C, "C", "Per-crane mode selection  p ~ U(0, 1)")
    pf = lambda t: 0.35 * (1 - t) + 0.15
    F.schedule(stacked=[("Foraging", pf, "explore"), ("Dancing", lambda t: 0.65 - pf(t), "select"), ("Roosting", lambda t: 0.25, "exploit"), ("Escape", lambda t: 0.10, "escape")], ylabel="probability")
    F.flow("for each crane i", [
        ("p < 0.35(1 − t/T) + 0.15", "Dispersing foraging: peer differential + centroid offset", "explore"),
        ("p < 0.65", "Crane dancing: spiral / oscillation around X_{best}", "select"),
        ("p < 0.90", "Communal roosting: Gaussian contraction onto X_{best}", "exploit"),
        ("otherwise", "Predator escape: Lévy(D)⊙(X_{best} − K·X_{mean})", "escape")])
    F.chips(["Spiral Path", "Centroid Guidance", "Lévy Flight", "Gaussian Perturbation", "Differential Vector"])


# ---------------------------------------------------------------- MESBOA
def mesboa(F):
    F.frame("MESBOA", "Multi-population Enhanced SBOA — explorer / exploiter pools + trend", "Δ_trend = X_best − mean(X_(1..k)^{t−1})")
    F.landscape(B)
    F.circle((-0.5, 0.45), 0.7, "explore", "6 5", 0.05)
    F.note((-0.5, 0.45), "explorer pool  |P_explore| = ⌊ρ(t)N⌋", (-120, -96), EXPLORE, 12)
    for k, p in enumerate([(-0.7, 0.6), (-0.35, 0.65), (-0.55, 0.25), (-0.25, 0.35), (-0.75, 0.3)]):
        F.agent(p, "explore", r=6)
    lv = F.levy_path((-0.35, 0.65), 6, 0.06, seed=7, bias=(0.01, -0.01))
    F.poly(lv, "explore", 1.6, "4 3", False)
    F.circle(B, 0.42, "exploit", "6 5", 0.06)
    F.note(B, "exploiter pool — Brownian exhaustion + camouflage", (-150, 112), EXPLOIT, 12)
    for p in [(0.3, -0.1), (0.52, -0.05), (0.5, -0.32), (0.32, -0.3)]:
        F.agent(p, "exploit", r=6)
    br = F.brown_path((0.3, -0.1), 18, 0.02, seed=3, pull=B, k=0.08)
    F.poly(br, "exploit", 1.4, None, False, False)
    prev = (0.05, 0.12)
    F.agent(prev, "ghost", "elite mean (t−1)", (-40, -14), r=6)
    F.arrow(prev, B, "elite", 3, label="Δ_trend", loff=(-30, -6))
    F.arrow((-0.25, 0.35), add((-0.25, 0.35), sub(B, prev), 0.9), "elite", 2, "5 4", label="η₂Δ_trend", loff=(0, 18))
    F.arrow((-0.2, -0.15), (0.1, -0.25), "muted", 1.6, "3 3")
    F.arrow((0.15, -0.38), (-0.18, -0.5), "muted", 1.6, "3 3")
    F.note((-0.05, -0.33), "periodic migration", (-40, 0), MUTED, 11)
    F.agent(B, "best", "X_{best}", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Inherited SBOA step scales"); F.panel_label(F.C, "C", "Per-iteration pipeline")
    F.schedule(curves=[("Brownian scale exp((t/T)⁴) / e", lambda t: math.exp(t ** 4) / math.e, EXPLOIT),
                       ("Lévy damping (1 − t/T)^{2t/T}", lambda t: (1 - t) ** (2 * t) if t < 1 else 0, EXPLORE, "6 4")], ylabel="scale")
    F.flow("per iteration", [
        ("rank", "Sort agents; update experience trend Δ_trend", "neutral"),
        ("explorer pool", "Differential search + Lévy flight + η₂Δ_trend", "explore"),
        ("exploiter pool", "Brownian exhaustion + camouflage / flight refinement", "exploit"),
        ("merge", "Clamp, greedy selection, migrate agents between pools", "select")])
    F.chips(["Multi-Population", "Experience Trend", "Lévy Flight", "Brownian Motion", "Differential Vector", "Greedy Selection"])


# ---------------------------------------------------------------- SFWOA
def sfwoa(F):
    F.frame("SFWOA", "Superb Fairy-wren — growth, breeding & feeding, predator avoidance", "k = 0.2 sin(π/2 − πt/2T)")
    F.landscape(B)
    xi = (-0.6, 0.5)
    F.agent(xi, "explore", "X_i", (-26, -10))
    F.box(xi, 0.28, 0.28, "explore", "5 4", 0.05, label="young-bird territory  (U_b − L_b)·r·(1 − t/T)")
    F.arrow(xi, add(xi, (0.2, -0.16)), "explore", 2)
    F.arrow(xi, add(xi, (-0.12, 0.2)), "explore", 2)
    xj = (0.0, 0.3)
    F.agent(xj, "exploit", "X_j", (-12, -14))
    F.arrow(xj, lerp(xj, B, 0.75), "exploit", 2.6, label="k(X_{best} − X_j)p_c", loff=(46, -4))
    xk = (0.55, 0.05)
    F.agent(xk, "escape", "X_k", (12, -10))
    lv = F.levy_path(B, 6, 0.07, seed=11, bias=(-0.03, -0.05))
    F.poly(lv, "escape", 1.8, "5 4", False)
    F.note((0.1, -0.62), "predator avoidance — Lévy(D)⊙(X_k − X_best)", (-120, 30), ESCAPE, 12)
    F.agent(B, "best", "X_{best}  (nest)", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Branch probabilities & feeding gain"); F.panel_label(F.C, "C", "Per-bird branch logic")
    F.schedule(stacked=[("Growth  r > 0.5", lambda t: 0.5, "explore"), ("Breeding  s < 20", lambda t: 0.25, "exploit"), ("Avoidance", lambda t: 0.25, "escape")],
               curves=[("k(t)/0.2", lambda t: math.sin(math.pi / 2 - math.pi * t / 2), INK, "6 4")], ylabel="probability")
    F.flow("for each bird i   (s = 20r₁ + 20r₂)", [
        ("r > 0.5", "Young bird growth: random territorial exploration", "explore"),
        ("s < 20", "Breeding & feeding: cooperative pull to X_{best} with k(t)", "exploit"),
        ("otherwise", "Predator avoidance: Lévy evasive leap around X_{best}", "escape")])
    F.chips(["Elite Attraction", "Lévy Flight", "Trigonometric Wave", "Risk-Gated Switching"])


# ---------------------------------------------------------------- SBOA
def sboa(F):
    F.frame("SBOA", "Secretary Bird Optimization — three hunting stages + evasion", "X_best + (1 − t/T)^{2t/T} X_i ⊙ R_L")
    F.landscape(B)
    xi, r1, r2 = (-0.7, 0.45), (-0.25, 0.78), (-0.78, -0.1)
    F.agent(r1, "peer", "X_{r1}", (10, -8)); F.agent(r2, "peer", "X_{r2}", (-40, 18))
    F.arrow(r2, r1, "peer", 1.4, "4 4")
    F.agent(xi, "explore", "X_i", (-30, -10))
    F.arrow(xi, add(xi, sub(r1, r2), 0.55), "explore", 2.6, label="①  (X_{r1} − X_{r2})⊙R₁", loff=(92, 0))
    br = F.brown_path(lerp((-0.05, 0.2), B, 0.2), 26, 0.03, seed=8, pull=B, k=0.06)
    F.poly(br, "select", 1.6, None, False)
    F.note((-0.05, 0.25), "② Brownian exhaustion around X_best", (-60, -14), "#5b5bd6", 12)
    lv = F.levy_path((0.75, 0.55), 6, 0.07, seed=12, bias=(-0.04, -0.07))
    F.poly(lv, "exploit", 2, "5 4", False)
    F.note((0.75, 0.55), "③ Lévy strike", (-60, -14), EXPLOIT, 12)
    F.circle(B, 0.26, "exploit", "4 4", 0.06)
    F.note(B, "C1 camouflage (2R_B − 1)(1 − t/T)²X_i", (-160, 92), EXPLOIT, 11.5)
    F.agent((0.62, -0.62), "escape", "X_{rand}", (10, 16))
    F.arrow((0.25, -0.6), (0.6, -0.62), "escape", 2, "5 4", label="C2 flight", loff=(0, 16))
    F.agent(B, "best", "X_{best}", (16, -14))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Hunting stages & step scales"); F.panel_label(F.C, "C", "Two sweeps per iteration")
    F.schedule(curves=[("exp((t/T)⁴)/e  (Brownian)", lambda t: math.exp(t ** 4) / math.e, "#5b5bd6"),
                       ("(1 − t/T)^{2t/T}  (Lévy)", lambda t: (1 - t) ** (2 * t) if t < 1 else 0, EXPLOIT, "6 4"),
                       ("(1 − t/T)²  (camouflage)", lambda t: (1 - t) ** 2, ESCAPE, "2 4")],
               bands=[(0, 1 / 3, "① Search", "explore"), (1 / 3, 2 / 3, "② Consume", "select"), (2 / 3, 1, "③ Attack", "exploit")], ylabel="scale")
    F.flow("hunting sweep, then evasion sweep (greedy accept each)", [
        ("t < T/3", "① Differential prey search", "explore"),
        ("T/3 ≤ t < 2T/3", "② Brownian motion exhaustion around X_{best}", "select"),
        ("t ≥ 2T/3", "③ Lévy-flight attack around X_{best}", "exploit"),
        ("rand < 0.5 | else", "C1 camouflage near X_{best} | C2 flight vs X_{rand}", "escape")])
    F.chips(["Differential Vector", "Brownian Motion", "Lévy Flight", "Elite Attraction", "Greedy Selection"])


# ---------------------------------------------------------------- BKA
def bka(F):
    F.frame("BKA", "Black-Winged Kite — hover/dive attack + Cauchy migration", "n(t) = 0.05 · exp(−2(t/T)²)")
    F.landscape(B)
    xi = (-0.42, 0.42)
    F.agent(xi, "explore", "X_i", (-28, -12))
    F.circle(xi, 0.34, "explore", "5 4", 0.05)
    F.note(xi, "hover / dive:  X_i + n(t)(1 + sin r)X_i", (-110, -96), EXPLORE, 12)
    rng = np.random.default_rng(3)
    xl = B
    xj = (-0.1, -0.5)
    F.agent(xj, "peer", "X_r", (-26, 18))
    for k in range(9):
        c = float(np.clip(np.tan(np.pi * (rng.uniform(0.03, 0.97) - 0.5)), -3, 3))
        v = sub(xl, xi)
        a = rng.normal(0, 0.45)
        v = (v[0] * math.cos(a) - v[1] * math.sin(a), v[0] * math.sin(a) + v[1] * math.cos(a))
        tgt = add(xi, v, 0.25 * c)
        F.arrow(xi, tgt, "escape" if abs(c) > 1.6 else "exploit", 1.4 if abs(c) < 1.6 else 2, None if abs(c) < 1.6 else "5 4", shorten=4)
    F.note((0.0, 0.25), "Cauchy C(0,1) migration steps toward / away from leader", (-60, -86), ESCAPE, 12)
    F.agent(B, "best", "X_L  (leader)", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Attack decay n(t)"); F.panel_label(F.C, "C", "Two phases per kite")
    F.schedule(curves=[("n(t) × 20", lambda t: math.exp(-2 * t * t), EXPLORE)], hlines=[(0.1, "P(hover) = 0.1  (p = 0.9 < r)", "explore")], ylabel="n(t)/0.05")
    F.flow("for each kite i", [
        ("p < r  (p = 0.9)", "Hover: X_i + n(t)(1 + sin r)X_i", "explore"),
        ("otherwise", "Dive: X_i + n(t)(2r − 1)X_i", "exploit"),
        ("f(X_i) < f(X_r)", "Migrate: X_i + C(0,1)(X_i − X_L)", "escape"),
        ("otherwise", "Follow leader: X_i + C(0,1)(X_L − mX_i)", "select")])
    F.chips(["Cauchy Mutation", "Elite Attraction", "Adaptive Decay Radius", "Greedy Selection"])


# ---------------------------------------------------------------- APO
def apo(F):
    F.frame("APO", "Arctic Puffin Optimization — aerial flight vs underwater foraging", "B = 2 ln(1/r)(1 − t/T)")
    F.landscape(B)
    xi, xr = (-0.6, 0.55), (-0.15, 0.75)
    F.agent(xr, "peer", "X_r", (10, -10))
    F.agent(xi, "explore", "X_i", (-26, -12))
    lv = F.levy_path(xi, 6, 0.07, seed=21, bias=(0.03, -0.04))
    F.poly(lv, "explore", 2, "5 4", False)
    yi = lv[-1]
    F.agent(yi, "new", "Y_i", (10, 18))
    F.arrow(yi, add(yi, (0.35, -0.05)), "escape", 2.4, label="Z_i = Y_i·tan((r − 0.5)π)", loff=(10, -12))
    F.note(xi, "aerial Lévy search  (X_i − X_r)⊙Levy(D)", (-40, 96), EXPLORE, 12)
    F.circle(B, 0.3, "exploit", "4 4", 0.07)
    F.cloud(B, 8, 0.05, seed=4, kind="exploit", r=4.5)
    F.note(B, "underwater: W_i(1 + f), f = 0.1(r − 1)(T − t)/T", (-170, 98), EXPLOIT, 12)
    F.box((0.62, 0.55), 0.3, 0.12, "select", "4 3", 0.06, label="merge {X, Y, Z} → keep best N")
    F.agent(B, "best", "X_{best}", (16, -14))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Probability of aerial phase"); F.panel_label(F.C, "C", "Population-level phase switch")
    F.schedule(curves=[("P(B > 0.5) = exp(−0.25/(1 − t/T))", lambda t: math.exp(-0.25 / max(1e-6, 1 - t)), EXPLORE),
                       ("|f|max = 0.1(1 − t/T) × 10", lambda t: (1 - t), EXPLOIT, "6 4")], ylabel="probability")
    F.flow("per iteration", [
        ("B > 0.5", "Aerial flight: Lévy search Y_i + tangent swoop Z_i", "explore"),
        ("otherwise", "Underwater: gathering W_i, intensifying Y_i, evading Z_i", "exploit"),
        ("always", "Elitist merge of candidate sets; keep top N", "select")])
    F.chips(["Lévy Flight", "Cauchy/Tangent Flight", "Elitist Merge Selection", "Differential Vector"])


# ---------------------------------------------------------------- CPO
def cpo(F):
    F.frame("CPO", "Crested Porcupine Optimizer — four defence tiers + cyclic population", "N(t) = N_min + (N_max − N_min)(1 − (t mod T/T_c)/(T/T_c))")
    F.landscape(B)
    for k, (r, lab, kind) in enumerate([(0.8, "Tier 1 · sight", "explore"), (0.6, "Tier 2 · sound", "explore"), (0.4, "Tier 3 · odour", "exploit"), (0.22, "Tier 4 · attack", "exploit")]):
        F.circle(B, r, kind, "6 5" if k < 2 else "4 4", 0.03 + k * 0.015)
        F.note(add(B, (-r * 0.72, r * 0.72)), lab, (-40, -4), KIND_COL(kind), 11.5)
    xi, xr = (-0.75, 0.45), (-0.45, 0.8)
    F.agent(xr, "peer", "X_r", (10, -8))
    F.agent(xi, "explore", "X_i", (-26, -12))
    yi = lerp(xi, xr, 0.5)
    F.agent(yi, "ghost", "Y_i", (-10, -12), r=5)
    F.arrow(xi, add(xi, sub(B, yi), 0.6), "explore", 2.2, label="τ₁|2τ₂X_CP − Y_i|", loff=(70, 0))
    xa = (0.75, 0.2)
    F.agent(xa, "exploit", "X_j", (10, -10))
    F.arrow(xa, lerp(xa, B, 0.8), "exploit", 3, label="F_i  (inelastic collision)", loff=(28, -12))
    F.agent(B, "best", "X_{CP}", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Cyclic population reduction (T_c = 2)"); F.panel_label(F.C, "C", "Tier selection per porcupine")
    nmin = 0.4
    F.schedule(curves=[("N(t)/N_max", lambda t: nmin + (1 - nmin) * (1 - ((t % 0.5) / 0.5)), INK)], hlines=[(nmin, "N_min", "neutral")], ylim=(0, 1.05), ylabel="active fraction")
    F.flow("for i = 1 … N(t)", [
        ("τ₈ < τ₉ & τ₆ < τ₇", "Tier 1 sight: τ₁|2τ₂X_CP − Y_i|", "explore"),
        ("τ₈ < τ₉ & else", "Tier 2 sound: masked Y_i + τ₃(X_{r1} − X_{r2})", "explore"),
        ("τ₈ ≥ τ₉ & τ₁₀ < T_f", "Tier 3 odour: diffusion S_i around X_{r1}", "exploit"),
        ("τ₈ ≥ τ₉ & else", "Tier 4 attack: collision force F_i toward X_CP", "exploit")])
    F.chips(["Population Reduction", "Binomial Crossover Mask", "Differential Vector", "Elite Attraction", "Greedy Selection"])


def KIND_COL(k):
    from figlib import KIND
    return KIND.get(k, k)


# ---------------------------------------------------------------- HO
def ho(F):
    F.frame("HO", "Hippopotamus Optimization — herd, defence, local evasion", "L_b^{loc} = L_b/t,  U_b^{loc} = U_b/t")
    F.landscape(B)
    mg = (-0.35, 0.35)
    for p in [(-0.5, 0.45), (-0.3, 0.52), (-0.22, 0.25), (-0.45, 0.22)]:
        F.agent(p, "ghost", r=5)
    F.circle(mg, 0.42, "explore", "4 4", 0.04)
    F.agent(mg, "peer", "MG_i", (-50, -8))
    xi = (-0.7, 0.75)
    F.agent(xi, "explore", "X_i", (-26, -10))
    F.arrow(xi, lerp(xi, B, 0.45), "explore", 2.4, label="y₁(X_dom − I₁X_i)", loff=(64, -4))
    F.arrow(mg, lerp(mg, B, 0.5), "explore", 1.8, "5 4", label="h₁(X_dom − I₂MG_i)", loff=(-10, 22))
    pp = (0.75, 0.72)
    F.agent(pp, "escape", "P (predator)", (-96, -12))
    xd = (0.45, 0.42)
    F.agent(xd, "escape", "X_k", (-30, -8))
    lv = F.levy_path(xd, 5, 0.06, seed=9, bias=(0.03, 0.02))
    F.poly(lv, "escape", 1.8, "5 4", False)
    F.note(pp, "Lévy defence relative to P", (-170, 26), ESCAPE, 12)
    xe = (0.1, -0.55)
    F.agent(xe, "exploit", "X_m", (-30, 18))
    for s, op in [(0.5, 0.25), (0.3, 0.45), (0.16, 0.7)]:
        F.box(xe, s / 2, s / 2, "exploit", "4 3", 0.02 + op * 0.06)
    F.note(xe, "refuge box shrinks as 1/t", (40, 50), EXPLOIT, 12)
    F.agent(B, "best", "X_{dom}", (16, -12))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Local refuge width & herd factor"); F.panel_label(F.C, "C", "Three sequential phases per iteration")
    F.schedule(curves=[("refuge width ∝ 1/t   (T = 100)", lambda t: 1 / (1 + t * (T_ITERS - 1)), EXPLOIT),
                       ("T_s = exp(−t/T)", lambda t: math.exp(-t), EXPLORE, "6 4")], ylabel="value")
    F.flow("per iteration (greedy retention in every phase)", [
        ("i ≤ N/2", "Phase 1 river herd: dominant + subgroup-mean pulls", "explore"),
        ("i > N/2", "Phase 2 defence: Lévy step vs spawned predator P", "escape"),
        ("all i", "Phase 3 evasion: uniform step inside [L_b/t, U_b/t]", "exploit")])
    F.chips(["Elite Attraction", "Centroid Guidance", "Lévy Flight", "Shrinking Local Box", "Greedy Selection"])


# ---------------------------------------------------------------- ArtPO
def artpo(F):
    F.frame("ArtPO", "Artificial Protozoa Optimizer — autotrophy, heterotrophy, dormancy", "p_{ah}(t) = ½(1 + cos(πt/T))")
    F.landscape(B)
    xi = (-0.55, 0.45)
    F.agent(xi, "explore", "X_i", (-26, -12))
    km, kp = (-0.15, 0.78), (-0.85, 0.05)
    F.agent(km, "peer", "X_{k−}", (10, -8)); F.agent(kp, "peer", "X_{k+}", (-44, 18))
    F.arrow(kp, km, "peer", 1.4, "4 4", label="w_a(X_{k−} − X_{k+})", loff=(-70, 0))
    xj = (0.0, 0.2)
    F.agent(xj, "peer", "X_j", (10, -10))
    F.arrow(xi, lerp(xi, xj, 0.8), "explore", 2.4, label="f(X_j − X_i + …)⊙M_f", loff=(30, -10))
    near = add(B, (-0.12, 0.1))
    xh = (0.1, -0.35)
    F.agent(xh, "exploit", "X_h", (-28, 16))
    F.agent(near, "ghost", "X_near", (-60, -10), r=6)
    F.arrow(xh, lerp(xh, near, 0.85), "exploit", 2.4)
    rng = np.random.default_rng(5)
    for k in range(5):
        p = (float(rng.uniform(-0.9, 0.9)), float(rng.uniform(-0.9, -0.55)))
        F.agent(p, "escape", r=5)
    F.note((-0.9, -0.85), "dormancy: stressed agents re-initialised uniformly in [L_b, U_b]", (0, 0), ESCAPE, 11.5)
    F.agent(B, "best", "X_{best}", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Autotrophic ↔ heterotrophic schedule"); F.panel_label(F.C, "C", "Per-protozoan branch logic")
    pah = lambda t: 0.5 * (1 + math.cos(math.pi * t))
    F.schedule(stacked=[("Autotrophic", pah, "explore"), ("Heterotrophic", lambda t: 1 - pah(t), "exploit")], ylabel="probability")
    F.flow("for each protozoan i (sorted by fitness)", [
        ("i ∈ D/R set & r < p_{dr}", "Dormancy: uniform re-initialisation", "escape"),
        ("i ∈ D/R set & else", "Reproduction: masked ± perturbation M_r", "select"),
        ("r < p_{ah}(t)", "Autotrophic: neighbour-pair differences, explore", "explore"),
        ("otherwise", "Heterotrophic: step toward nearby food X_near", "exploit")])
    F.chips(["Rank-Ordered Neighbors", "Binomial Crossover Mask", "Dormancy Restart", "Differential Vector", "Greedy Selection"])


# ---------------------------------------------------------------- EEFO
def eefo(F):
    F.frame("EEFO", "Electric Eel Foraging — interacting, resting, hunting, migrating", "E(t) = 4 sin(1 − t/T) · ln(1/r)")
    F.landscape(B)
    mean = (-0.25, 0.25)
    F.agent(mean, "peer", "X̄", (12, -10))
    xi, xj = (-0.75, 0.6), (-0.65, -0.15)
    F.agent(xi, "explore", "X_i", (-26, -10)); F.agent(xj, "peer", "X_j", (-30, 18))
    F.arrow(xj, add(xj, sub(mean, xi), 0.8), "explore", 2.4, label="X_j + C(X̄ − X_i)", loff=(40, 22))
    F.circle(B, 0.36, "exploit", "4 4", 0.06)
    F.note(B, "resting zone", (-46, -76), EXPLOIT, 11.5)
    sp = F.spiral(B, 0.3, 2.0, 0.18, 0.8)
    F.poly(sp, "exploit", 2)
    F.note(B, "hunting / curling  η = e^{r(1−t)/T} cos 2πr", (-150, 104), EXPLOIT, 11.5)
    hr = (0.72, 0.62)
    F.agent(hr, "ghost", "H_r (hunting zone)", (-60, -16), r=6)
    lv = F.levy_path((0.25, 0.05), 5, 0.06, seed=17, bias=(0.07, 0.08))
    F.poly(lv, "escape", 1.8, "5 4", False)
    F.note((0.35, 0.3), "migrating (Lévy)", (10, 0), ESCAPE, 11.5)
    F.agent(B, "best", "X_{best}", (16, -14))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Energy factor E(t)"); F.panel_label(F.C, "C", "Per-eel mode selection")
    F.schedule(curves=[("P(E > 1) = exp(−1/(4 sin(1 − t/T)))", lambda t: math.exp(-1 / max(1e-6, 4 * math.sin(1 - t))), EXPLORE),
                       ("mean E(t), normalised: sin(1 − t/T)/sin 1", lambda t: math.sin(1 - t) / math.sin(1), INK, "6 4")], ylabel="value")
    F.flow("for each eel i", [
        ("E > 1", "Interacting: peer churn about the centroid X̄", "explore"),
        ("E ≤ 1, r < 1/3", "Resting: local search inside zone around X_{best}", "exploit"),
        ("E ≤ 1, r < 2/3", "Hunting: cosine-curling spiral around X_{best}", "exploit"),
        ("E ≤ 1, else", "Migrating: Lévy displacement toward hunting zone", "escape")])
    F.chips(["Energy-Factor Switching", "Centroid Guidance", "Spiral Path", "Lévy Flight", "Gaussian Perturbation"])


# ---------------------------------------------------------------- BSLO
def bslo(F):
    F.frame("BSLO", "Blood-Sucking Leech — directional & directionless search, re-tracking", "X_prey + W₁X_prey − L₂|X_prey − X_i|")
    F.landscape(B)
    for k, p in enumerate([(-0.7, 0.4), (-0.45, 0.7), (-0.75, -0.2), (0.0, 0.65)]):
        d = sub(B, p)
        L = math.hypot(*d); u = (d[0] / L, d[1] / L); n = (-u[1], u[0])
        pts = [add(lerp(p, B, t * 0.8), n, 0.05 * math.sin(t * 14 + k)) for t in np.linspace(0, 1, 30)]
        F.poly(pts, "explore" if k < 2 else "exploit", 2)
        F.agent(p, "explore" if k < 2 else "exploit", r=6.5)
    F.note((-0.7, 0.4), "directional leeches (80%) — wave-modulated approach", (-14, -30), EXPLORE, 12)
    for k, s in enumerate([(0.65, 0.65), (-0.2, -0.7)]):
        F.agent(s, "escape", r=6.5)
        lv = F.levy_path(s, 5, 0.06, seed=30 + k)
        F.poly(lv, "escape", 1.8, "5 4", False)
    F.note((0.65, 0.65), "directionless (20%) — Lévy", (-150, -16), ESCAPE, 12)
    F.agent(B, "best", "X_{prey}", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Sub-population roles over time  (m = 0.8)"); F.panel_label(F.C, "C", "Per-iteration logic")
    F.schedule(stacked=[("Directional explore", lambda t: 0.8 if t < 0.5 else 0, "explore"), ("Directional exploit", lambda t: 0.8 if t >= 0.5 else 0, "exploit"), ("Directionless Lévy", lambda t: 0.2, "escape")],
               ylabel="fraction of N")
    F.flow("per iteration", [
        ("i ≤ ⌊mN⌋, t < T/2", "Directional exploration: X_i + W₁X_i − L₁(X_prey − X_i)", "explore"),
        ("i ≤ ⌊mN⌋, t ≥ T/2", "Directional exploitation near X_{prey}", "exploit"),
        ("i > ⌊mN⌋", "Directionless Lévy exploration", "escape"),
        ("stagnation", "Re-tracking: re-seed the worst leeches", "select")])
    F.chips(["Multi-Population", "Lévy Flight", "Elite Attraction", "Dormancy Restart"])


# ---------------------------------------------------------------- EHO
def eho(F):
    F.frame("EHO", "Elk Herd Optimizer — rutting, calving, selection", "p_j = |f(X_j)| / Σ_k |f(X_k)|")
    F.landscape(B)
    bulls = [B, (-0.55, 0.5), (0.5, 0.62)]
    harems = [[(0.25, -0.4), (0.62, -0.42), (0.2, 0.0)], [(-0.75, 0.3), (-0.35, 0.75), (-0.7, 0.75)], [(0.75, 0.4)]]
    for bi, (bp, hs) in enumerate(zip(bulls, harems)):
        F.circle(bp, 0.5 if bi == 0 else (0.42 if bi == 1 else 0.3), ["exploit", "explore", "select"][bi], "5 4", 0.05)
        for h in hs:
            F.agent(h, "ghost", r=6)
            F.arrow(h, lerp(h, bp, 0.7), "muted", 1.3, "3 3", shorten=6)
        if bi > 0:
            F.agent(bp, "peer", f"bull {bi + 1}", (10, -10))
    cow = harems[0][0]
    xr = (-0.1, -0.75)
    F.agent(xr, "peer", "X_r", (-30, 16))
    calf = add(add(cow, sub(B, cow), 0.5), sub(xr, cow), 0.3)
    F.agent(calf, "new", "calf", (10, 18))
    F.arrow(cow, calf, "exploit", 2.2, label="β(X_bull − X_i) + γ(X_r − X_i)", loff=(-30, 30))
    F.agent(B, "best", "bull 1", (16, -14))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Rutting: roulette harem allocation (example)"); F.panel_label(F.C, "C", "Three seasons per iteration")
    f = np.array([4.0, 2.6, 1.9, 1.2, 0.8, 0.5])
    F.schedule(bars=(["B1", "B2", "B3", "B4", "B5", "B6"], list(f / f.sum()), "exploit"), ylim=(0, 0.5), ylabel="p_j", note="B = ⌊B_r N⌋ bulls, B_r = 0.2")
    F.flow("per iteration", [
        ("rutting", "Top ⌊B_r N⌋ elk become bulls; roulette assigns harems", "select"),
        ("calving (bull)", "X_calf = X_i + α(X_h − X_i)", "explore"),
        ("calving (harem)", "Blend mother, bull and random herd member", "exploit"),
        ("selection", "Merge 2N parents + calves; keep best N", "neutral")])
    F.chips(["Multi-Population", "Roulette Selection", "Family Recombination", "Elitist Merge Selection"])


# ---------------------------------------------------------------- PO (puma)
def po_puma(F):
    F.frame("PO", "Puma Optimizer — hyper-heuristic switch between explore and exploit", "F_phase = PF₁f₁ + PF₂f₂ + PF₃f₃")
    F.landscape(B)
    xa, xb, xc, xd = (-0.45, 0.55), (-0.1, 0.8), (-0.75, -0.05), (-0.35, 0.15)
    for p, l in zip([xa, xb, xc, xd], ["X_a", "X_b", "X_c", "X_d"]):
        F.agent(p, "peer", l, (10, -8))
    F.arrow(xb, xa, "peer", 1.4, "4 4", label="X_a − X_b", loff=(0, -10))
    F.arrow(xd, xc, "peer", 1.4, "4 4", label="X_c − X_d", loff=(0, 22))
    z = add(add(xa, sub(xa, xb), 0.6), sub(sub(xa, xb), sub(xc, xd)), 0.5)
    F.arrow(xa, z, "explore", 2.6, label="Z_i = X_a + G(…)", loff=(-40, -6))
    F.agent(z, "new", "Z_i", (10, -8))
    xi = (0.75, 0.55)
    F.agent(xi, "exploit", "X_i", (10, -10))
    F.arrow(xi, lerp(xi, B, 0.85), "exploit", 3, label="sprint: X_best + e^{r₅}(X_{r1} − X_i)", loff=(-60, -18))
    F.circle((0.0, -0.45), 0.22, "exploit", "4 4", 0.06)
    F.note((0.0, -0.45), "ambush around mean(X)", (-60, 54), EXPLOIT, 12)
    F.agent(B, "best", "X_{best}", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Phase regime over the run"); F.panel_label(F.C, "C", "Hyper-heuristic decision")
    F.schedule(timeline=[(0, 0.03, "", "explore", 0), (0, 0.03, "", "exploit", 1),
                         (0.03, 1, "Experienced: one phase per iteration, chosen by score", "select", 0),
                         (0.03, 1, "Rewards f₁ (gain), f₂ (history), f₃ (diversity bonus)", "neutral", 1)],
               ylim=(0, 1), ylabel="", note="t = 1…3: inexperienced phase runs both operators and records gains")
    F.flow("for t ≥ 4", [
        ("F_explore > F_exploit", "Exploration: 4-vector differential + random dimension mix", "explore"),
        ("otherwise", "Exploitation: sprint to X_{best} or ambush around mean(X)", "exploit"),
        ("after phase", "Update its reward; add stagnation bonus f₃ to the other", "select")])
    F.chips(["Hyper-Heuristic Switching", "Differential Vector", "Centroid Guidance", "Gaussian Perturbation", "Greedy Selection"])


# ---------------------------------------------------------------- Parrot
def parrot(F):
    F.frame("PO-Parrot", "Parrot Optimizer — four equiprobable behaviours", "st ~ U{1, 2, 3, 4}")
    F.landscape(B)
    mean = (-0.2, 0.15)
    F.agent(mean, "peer", "X_{mean}", (12, -10))
    x1 = (-0.75, 0.65)
    F.agent(x1, "explore", "1 foraging", (-10, -14))
    lv = F.levy_path(x1, 5, 0.07, seed=41, bias=(0.04, -0.06))
    F.poly(lv, "explore", 1.8, "5 4", False)
    x2 = add(B, (0.08, 0.1))
    F.circle(B, 0.2, "exploit", "4 4", 0.07)
    F.note(B, "2 staying: X_i + X_best⊙Levy(D)", (20, -46), EXPLOIT, 11.5)
    x3 = (-0.7, -0.45)
    F.agent(x3, "select", "3 communicating", (-30, 22))
    F.arrow(x3, lerp(x3, mean, 0.7), "select", 2.2)
    x4 = (0.75, 0.6)
    F.agent(x4, "escape", "4 fear of strangers", (-150, -14))
    F.arrow(x4, add(x4, sub(B, x4), 0.5), "escape", 2.2, label="r cos(πt/2T)(X_best − X_i)", loff=(64, 0), curve=0.25)
    F.agent(B, "best", "X_{best}", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Behaviour probabilities & modulation"); F.panel_label(F.C, "C", "Per-parrot behaviour draw")
    F.schedule(stacked=[("Foraging", lambda t: 0.25, "explore"), ("Staying", lambda t: 0.25, "exploit"), ("Communicating", lambda t: 0.25, "select"), ("Fear", lambda t: 0.25, "escape")],
               curves=[("(1 − t/T)^{2t/T}", lambda t: (1 - t) ** (2 * t) if t < 1 else 0, INK, "6 4"), ("cos(πt/2T)", lambda t: math.cos(math.pi * t / 2), "#1d2a2e", "2 3")], ylabel="probability")
    F.flow("for each parrot i", [
        ("st = 1", "Foraging: Lévy toward X_{best} + centroid drift", "explore"),
        ("st = 2", "Staying: Lévy-modulated refinement on X_{best}", "exploit"),
        ("st = 3", "Communicating: converge on flock mean X_{mean}", "select"),
        ("st = 4", "Fear of strangers: cosine re-orientation", "escape")])
    F.chips(["Phase-Free Random Switching", "Lévy Flight", "Centroid Guidance", "Trigonometric Wave"])


# ---------------------------------------------------------------- FLO
def flo(F):
    F.frame("FLO", "Frilled Lizard Optimization — hunt a fitter target, retreat to the tree", "X_i + (1 − 2r)(U_b − L_b)/t")
    F.landscape(B)
    xi = (-0.65, 0.45)
    pool = [(-0.15, 0.3), (0.05, -0.05), (-0.3, -0.25), B]
    F.circle((-0.12, 0.0), 0.95, "select", "5 4", 0.03)
    F.note((-0.12, 0.0), "candidate prey pool CP_i = {X_k : f(X_k) < f(X_i)} ∪ {X_best}", (-200, -152), "#5b5bd6", 11.5)
    for p in pool[:-1]:
        F.agent(p, "peer", r=6)
    F.agent(xi, "explore", "X_i", (-26, -12))
    sp = pool[1]
    F.arrow(xi, lerp(xi, sp, 0.85), "explore", 2.8, label="r(SP_i − I·X_i)", loff=(-14, -12))
    F.note(sp, "SP_i", (10, 18), PEER, 12)
    xj = (0.6, 0.55)
    F.agent(xj, "exploit", "X_j", (10, -10))
    for s, op in [(0.5, 0.25), (0.25, 0.45), (0.12, 0.8)]:
        F.box(xj, s / 2, s / 2, "exploit", "4 3", 0.02 + op * 0.05)
    F.note(xj, "retreat step (U_b − L_b)/t", (-110, 74), EXPLOIT, 12)
    F.agent(B, "best", "X_{best}", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Retreat step width (log scale)"); F.panel_label(F.C, "C", "Two phases per lizard, every iteration")
    F.schedule(curves=[("(U_b − L_b)/t ÷ (U_b − L_b),  T = 100", lambda t: 1 / (1 + t * (T_ITERS - 1)), EXPLOIT)], ylim=(-2, 0), logy=True, ylabel="relative step")
    F.flow("for each lizard i (parameter-free)", [
        ("phase 1", "Hunting: move toward random fitter SP_i ∈ CP_i", "explore"),
        ("phase 2", "Treetop retreat: shrinking uniform local step", "exploit"),
        ("each phase", "Greedy acceptance", "neutral")])
    F.chips(["Fitter-Pool Targeting", "Shrinking Local Box", "Greedy Selection"])


# ---------------------------------------------------------------- WO
def wo(F):
    F.frame("WO", "Walrus Optimizer — danger / safety signals steer four behaviours", "Danger = A·R,  α = 1 − t/T")
    F.landscape(B)
    xm, xn = (-0.3, 0.8), (-0.8, 0.4)
    F.agent(xm, "peer", "X_m", (10, -8)); F.agent(xn, "peer", "X_n", (-36, -8))
    xi = (-0.6, -0.1)
    F.agent(xi, "explore", "X_i", (-28, 18))
    F.arrow(xi, add(xi, sub(xm, xn), 0.8), "explore", 2.6, label="migration (X_m − X_n)βr₃²", loff=(-60, 0))
    sec = (0.62, 0.45)
    F.agent(sec, "second", "X_{2nd}", (12, -10))
    xg = (0.1, 0.6)
    F.agent(xg, "exploit", "X_j", (-24, -12))
    x1 = lerp(xg, B, 0.6); x2 = lerp(xg, sec, 0.6)
    F.arrow(xg, x1, "exploit", 1.6, "4 4"); F.arrow(xg, x2, "exploit", 1.6, "4 4")
    g = lerp(x1, x2, 0.5)
    F.agent(g, "new", "(X₁ + X₂)/2", (12, 16))
    rng = np.random.default_rng(8)
    pts = [(float(a), float(b)) for a, b in zip(np.linspace(-0.9, 0.9, 7), [-0.75, -0.62, -0.82, -0.55, -0.7, -0.6, -0.8])]
    for p in pts:
        F.agent(p, "select", r=5)
    F.note((-0.9, -0.92), "roosting males placed on a Halton low-discrepancy sequence", (0, 0), "#5b5bd6", 11.5)
    F.agent(B, "best", "X_{best}", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Signal schedules"); F.panel_label(F.C, "C", "Signal-gated behaviour")
    F.schedule(curves=[("α(t) = 1 − t/T", lambda t: 1 - t, EXPLORE), ("β(t) sigmoid step", lambda t: 1 - 1 / (1 + math.exp(-10 * (t - 0.5))), EXPLOIT, "6 4")],
               hlines=[(0.5, "Safety threshold 0.5", "select")], ylabel="value")
    F.flow("per iteration", [
        ("|Danger| ≥ 1", "Migration: peer-difference displacement", "explore"),
        ("Safety ≥ 0.5", "Roosting: Halton males · blended females · Lévy juveniles", "select"),
        ("|Danger| ≥ 0.5", "Fleeing: radial local perturbation", "escape"),
        ("otherwise", "Gathering: average of X_{best}- and X_{2nd}-anchored moves", "exploit")])
    F.chips(["Multi-Population", "Quasi-Random Halton", "Lévy Flight", "Dual-Leader Guidance", "Energy-Factor Switching"])


# ================================================================ classic insects, batch 1
def acor(F):
    F.frame("ACO_R", "Ant Colony Optimization (continuous) — archive-guided Gaussian sampling", "σ_l = ξ · Σ_e |s_e − s_l| / (k − 1)  (per coordinate)")
    F.landscape(B)
    arch = [B, (0.2, 0.05), (0.55, 0.15), (0.05, -0.45), (-0.3, 0.2), (-0.55, -0.35), (-0.7, 0.55)]
    for k, p in enumerate(arch[1:], start=2):
        F.agent(p, "select", f"s_{k}", (10, -8), r=6.5 - 0.3 * k)
    F.agent(B, "best", "s_1", (16, 24))
    g = arch[2]
    sig = (0.16, 0.09)
    for m in (1.0, 2.0):
        F.box(g, sig[0] * m, sig[1] * m, "exploit", "5 4", 0.08 / m)
    F.note(g, "N(s_l, σ_l²) per coordinate", (-80, -74), EXPLOIT, 12)
    rng = np.random.default_rng(5)
    for _ in range(7):
        q = (g[0] + rng.normal(0, sig[0]), g[1] + rng.normal(0, sig[1]))
        F.agent(q, "new", r=5.5)
    F.arrow((-0.85, -0.75), g, "explore", 1.6, "4 4", label="roulette: p_l ∝ ω_l", loff=(-40, 22))
    F.note((-0.95, -0.9), "archive of k ranked solutions = pheromone trail", (0, 0), "#5b5bd6", 11.5)
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Rank weights ω_l (k = 30)"); F.panel_label(F.C, "C", "One iteration")
    k = 30
    F.schedule(curves=[("q = 0.1", lambda t: math.exp(-((t * (k - 1)) ** 2) / (2 * (0.1 * k) ** 2)), EXPLOIT),
                       ("q = 0.5", lambda t: math.exp(-((t * (k - 1)) ** 2) / (2 * (0.5 * k) ** 2)), EXPLORE, "6 4")],
               ylabel="ω_l / ω_1", note="x-axis: rank l from 1 (best) to k")
    F.flow("for each of m ants", [
        ("roulette on p_l", "Pick guiding archive solution s_l", "select"),
        ("each coordinate i", "Sample x ~ N(s_l, σ²) coordinate by coordinate", "explore"),
        ("after all ants", "Merge into archive, keep the k best (evaporation)", "exploit")])
    F.chips(["Rank-Ordered Neighbors", "Gaussian Perturbation", "Roulette Selection", "Elitist Merge Selection"])


def abc(F):
    F.frame("ABC", "Artificial Bee Colony — employed, onlooker and scout bees", "v_ij = x_ij + φ_ij (x_ij − x_kj),  φ ~ U(−1, 1)")
    F.landscape(B)
    xi, xk = (-0.4, 0.35), (0.25, 0.7)
    F.agent(xk, "peer", "x_k", (10, -8))
    F.agent(xi, "explore", "x_i", (-26, -12))
    # one-coordinate move: a horizontal segment through x_i
    F.arrow(add(xi, (-0.32, 0)), add(xi, (0.32, 0)), "explore", 1.6, "4 4", shorten=0)
    F.note(xi, "only coordinate j changes:  |Δ| ≤ |x_ij − x_kj|", (-110, 40), EXPLORE, 12)
    F.agent(add(xi, (0.22, 0)), "new", "v_i", (8, -12))
    # onlookers concentrate on rich sources
    for p, n in [(B, 9), ((0.3, -0.05), 5), ((-0.2, -0.45), 2)]:
        F.cloud(p, n, 0.06, seed=int(10 * (p[0] + 2)), kind="exploit", r=4)
    F.agent(B, "best", "best source", (16, 24))
    F.note((0.1, -0.75), "onlookers recruited ∝ fitness (waggle dance)", (-80, 0), EXPLOIT, 12)
    xs = (-0.75, -0.7)
    F.agent(xs, "ghost", "abandoned", (-20, 22), r=6)
    F.arrow(xs, (0.7, 0.7), "escape", 2.0, "6 5", curve=0.25, label="scout: random restart", loff=(-30, 8))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Onlooker selection probability"); F.panel_label(F.C, "C", "Three bee roles per cycle")
    F.schedule(bars=(["src 1", "src 2", "src 3", "src 4", "src 5"], [0.38, 0.24, 0.17, 0.12, 0.09], "exploit"),
               ylim=(0, 0.45), ylabel="p_i", note="p_i = fit_i / Σ fit,  fit = 1/(1 + f)")
    F.flow("each cycle", [
        ("employed bees", "One-coordinate move; greedy keep; else trial_i + 1", "explore"),
        ("onlooker bees", "Pick source by roulette p_i; same move", "exploit"),
        ("trial_i > limit", "Scout: abandon and re-initialise", "escape")])
    F.chips(["Differential Vector", "Roulette Selection", "Coordinate Subspace Sampling", "Dormancy Restart", "Greedy Selection"])


def fa(F):
    F.frame("FA", "Firefly Algorithm — distance-decaying attraction to brighter fireflies", "β(r) = β_0 · exp(−γ r²)")
    F.landscape(B)
    xi = (-0.35, 0.3)
    bright = [((-0.05, 0.05), 0.4), ((0.2, 0.45), 0.62), (B, 0.68), ((-0.7, -0.4), 0.78)]
    F.agent(xi, "explore", "x_i", (-26, -12))
    acc = (0.0, 0.0)
    for p, rr in bright:
        r = math.hypot(p[0] - xi[0], p[1] - xi[1])
        beta = math.exp(-3.0 * r * r)
        F.agent(p, "peer" if p != B else "best", None)
        F.arrow(xi, lerp(xi, p, max(0.32, 0.85 * beta)), "exploit", 1.2 + 3.0 * beta, None if beta > 0.3 else "4 4", shorten=4)
        acc = add(acc, sub(p, xi), beta)
    F.note((-0.05, 0.05), "β large (close)", (10, 26), EXPLOIT, 11.5)
    F.note((-0.7, -0.4), "β ≈ 0 (far, little pull)", (-60, 26), MUTED, 11.5)
    newp = add(xi, acc, 0.55)
    F.agent(newp, "new", "x_i^{t+1}", (10, -10))
    F.circle(newp, 0.07, "explore", "3 3", 0.08)
    F.note(newp, "+ α(rand − ½)", (14, 26), EXPLORE, 11.5)
    F.label(B, "x_best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Attractiveness vs distance"); F.panel_label(F.C, "C", "Pairwise update")
    F.schedule(curves=[("γ = 1", lambda t: math.exp(-1 * (2 * t) ** 2), EXPLORE), ("γ = 4", lambda t: math.exp(-4 * (2 * t) ** 2), EXPLOIT, "6 4"),
                       ("γ → 0", lambda t: 1.0, MUTED, "2 3")], ylim=(0, 1.08), ylabel="β/β_0", note="x-axis: distance r from 0 to 2")
    F.flow("for every pair (i, j)", [
        ("I_j brighter than I_i", "x_i ← x_i + β_0 exp(−γr²)(x_j − x_i)", "exploit"),
        ("always", "+ α(rand − ½), α shrinks each iteration", "explore"),
        ("end of sweep", "Rank fireflies, update brightest", "select")])
    F.chips(["Elite Attraction", "Fitter-Pool Targeting", "Adaptive Decay Radius"])


def mfo(F):
    F.frame("MFO", "Moth-Flame Optimization — logarithmic spirals around a shrinking set of flames", "S = D · exp(bτ) · cos(2πτ) + F_j,  τ ∈ [r, 1]")
    F.landscape(B)
    flames = [B, (0.15, 0.4), (-0.25, -0.35)]
    for k, f in enumerate(flames):
        if k == 0:
            F.agent(f, "best", "F_1", (16, 24))
        else:
            F.agent(f, "second", f"F_{k + 1}", (12, -10))
    mi = (-0.65, 0.6)
    F.agent(mi, "explore", "M_i", (-28, -12))
    f = flames[1]
    D = math.hypot(f[0] - mi[0], f[1] - mi[1])
    ph = math.atan2(mi[1] - f[1], mi[0] - f[0])
    sp = F.spiral(f, D, turns=1.6, b=0.33, phase=ph)
    F.poly(sp, "explore", 2.2, None, True, True)
    F.arrow(mi, f, "neutral", 1.3, "3 3", label="D_i = |F_j − M_i|", loff=(-20, -12))
    mi2 = (0.75, -0.65)
    F.agent(mi2, "exploit", "M_k", (10, 18))
    D2 = math.hypot(B[0] - mi2[0], B[1] - mi2[1])
    sp2 = F.spiral(B, D2, turns=1.2, b=0.6, phase=math.atan2(mi2[1] - B[1], mi2[0] - B[0]))
    F.poly(sp2, "exploit", 2.0, "5 4", True, True)
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Flame number and spiral range"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("n_F / N", lambda t: max(1 / 30, 1 - t * 29 / 30), EXPLOIT), ("|r| − 1 = t/T", lambda t: t, EXPLORE, "6 4")],
               ylabel="fraction", note="late in the run all moths orbit F_1")
    F.flow("per iteration", [
        ("merge & sort", "Flames ← best N of (flames ∪ moths)", "select"),
        ("moth i ≤ n_F", "Spiral around its own flame F_i", "explore"),
        ("moth i > n_F", "Spiral around the last flame F_{n_F}", "exploit")])
    F.chips(["Spiral Path", "Elite Attraction", "Elitist Merge Selection", "Population Reduction"])


def boa(F):
    F.frame("BOA", "Butterfly Optimization — fragrance-scaled global and local moves", "f_i = c · I_iᵃ,  switch p = 0.8")
    F.landscape(B)
    xi = (-0.55, 0.45)
    F.agent(xi, "explore", "x_i", (-26, -12))
    r2g = (B[0] * 0.55, B[1] * 0.55)
    F.agent(r2g, "ghost", "r²g*", (-4, 22), r=6)
    F.arrow(B, r2g, "neutral", 1.2, "3 3", shorten=6)
    F.arrow(xi, lerp(xi, r2g, 0.7), "exploit", 2.6, label="global (p): (r²g* − x_i)f_i", loff=(40, -12))
    xj, xk = (0.6, 0.65), (0.3, 0.8)
    F.agent(xj, "peer", "x_j", (10, -8)); F.agent(xk, "peer", "x_k", (-28, -8))
    loc = (xj[0] * 0.4 - xk[0], xj[1] * 0.4 - xk[1])
    F.arrow(xi, add(xi, loc, 0.35), "explore", 2.0, "5 4", label="local (1 − p): (r²x_j − x_k)f_i", loff=(30, 34))
    F.agent((0, 0), "ghost", "origin", (8, 18), r=4)
    F.agent(B, "best", "g*", (16, 24))
    F.note((-0.95, -0.85), "r² contracts every move toward the origin", (0, 0), MUTED, 11.5)
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Fragrance vs stimulus"); F.panel_label(F.C, "C", "Switch per butterfly")
    F.schedule(curves=[("a = 0.1", lambda t: t ** 0.1, EXPLOIT), ("a = 0.5", lambda t: t ** 0.5, EXPLORE, "6 4"), ("a = 1", lambda t: t, MUTED, "2 3")],
               hlines=[(0.8, "switch probability p = 0.8", "select")], ylabel="f / c", note="x-axis: stimulus intensity I")
    F.flow("for each butterfly", [
        ("rand < p", "Global: x_i + (r²g* − x_i)f_i", "exploit"),
        ("otherwise", "Local: x_i + (r²x_j − x_k)f_i", "explore"),
        ("end of iteration", "Greedy keep; c ← c + 0.025/(cT)", "select")])
    F.chips(["Elite Attraction", "Differential Vector", "Risk-Gated Switching", "Greedy Selection"])


def da(F):
    F.frame("DA", "Dragonfly Algorithm — separation, alignment, cohesion, food and enemy", "ΔX ← sS + aA + cC + fF + eE + wΔX")
    F.landscape(B)
    xi = (-0.25, 0.25)
    nb = [(-0.45, 0.45), (-0.05, 0.5), (-0.4, 0.05), (0.0, 0.15)]
    F.circle(xi, 0.38, "neutral", "4 4", 0.04)
    for p in nb:
        F.agent(p, "peer", None, r=5.5)
    F.agent(xi, "explore", "X", (-24, -12))
    cen = (sum(p[0] for p in nb) / 4, sum(p[1] for p in nb) / 4)
    F.arrow(xi, lerp(xi, cen, 1.6), "neutral", 1.8, label="C cohesion", loff=(-10, -12))
    sep = (sum(xi[0] - p[0] for p in nb) * 0.25, sum(xi[1] - p[1] for p in nb) * 0.25)
    F.arrow(xi, add(xi, sep, 1.5), "escape", 1.6, "4 4", label="S separation", loff=(-40, 22))
    F.arrow(xi, lerp(xi, B, 0.55), "exploit", 2.6, label="F food (X⁺)", loff=(10, -12))
    en = (-0.85, -0.75)
    F.agent(en, "ghost", "X⁻ enemy", (8, 22), r=7)
    F.arrow(xi, lerp(xi, en, -0.3), "select", 1.6, "4 4", label="E away from X⁻", loff=(0, -12))
    iso = (0.75, 0.75)
    F.agent(iso, "explore", None)
    lv = F.levy_path(iso, 5, 0.05, seed=9, bias=(-0.02, -0.03))
    F.poly(lv, "explore", 1.6, "5 4", False)
    F.note(iso, "no neighbours → Lévy flight", (-150, -18), EXPLORE, 11.5)
    F.agent(B, "best", "X⁺ food", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Behaviour weights"); F.panel_label(F.C, "C", "One dragonfly")
    F.schedule(curves=[("inertia w", lambda t: 0.9 - 0.5 * t, INK), ("neighbourhood radius", lambda t: 0.25 + 0.75 * t, EXPLOIT, "6 4"),
                       ("separation envelope", lambda t: max(0.0, 0.2 - 0.4 * t) * 4, ESCAPE, "2 3")], ylabel="relative value")
    F.flow("for each dragonfly", [
        ("has neighbours", "ΔX = sS + aA + cC + fF + eE + wΔX;  X += ΔX", "exploit"),
        ("no neighbours", "X += Lévy(d) × X", "explore"),
        ("each iteration", "Update X⁺ (best), X⁻ (worst), weights, radius", "select")])
    F.chips(["Centroid Guidance", "Elite Attraction", "Lévy Flight", "Adaptive Decay Radius"])


def alo(F):
    F.frame("ALO", "Ant Lion Optimizer — random walks inside shrinking traps", "Ant_i = (R_A + R_E) / 2,  trap bounds ÷ I")
    F.landscape(B)
    al = (-0.4, 0.4)
    F.agent(al, "second", "antlion (roulette)", (12, -12))
    F.agent(B, "best", "elite", (16, 24))
    for k, w in enumerate((0.42, 0.24, 0.12)):
        F.box(al, w, w, "explore", "5 4", 0.03 + 0.02 * k)
        F.box(B, w * 0.8, w * 0.8, "exploit", "5 4", 0.03 + 0.02 * k)
    F.note(al, "trap bounds shrink by I = 10ʷ · t/T", (-60, -118), EXPLORE, 12)
    wa = F.brown_path(al, 28, 0.035, seed=4, pull=al, k=0.25)
    F.poly(wa, "explore", 1.6, None, True, False)
    we = F.brown_path(B, 28, 0.03, seed=7, pull=B, k=0.25)
    F.poly(we, "exploit", 1.6, None, True, False)
    ra, re_ = wa[-1], we[-1]
    F.agent(ra, "peer", "R_A", (8, -10), r=5); F.agent(re_, "peer", "R_E", (8, 18), r=5)
    mid = lerp(ra, re_, 0.5)
    F.arrow(ra, mid, "neutral", 1.2, "3 3"); F.arrow(re_, mid, "neutral", 1.2, "3 3")
    F.agent(mid, "new", "ant", (10, -10))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Shrinking ratio I (log scale)"); F.panel_label(F.C, "C", "One iteration")
    def I_of(t):
        w = 2 if t > 0.1 else 0
        w = 3 if t > 0.5 else w
        w = 4 if t > 0.75 else w
        w = 5 if t > 0.9 else w
        w = 6 if t > 0.95 else w
        return max(1.0, (10 ** w) * t)
    F.schedule(curves=[("I(t) = 10ʷ · t/T", I_of, EXPLOIT)], ylim=(0, 6.2), logy=True, ylabel="I",
               note="w = 2…6 at t > 0.1T, 0.5T, 0.75T, 0.9T, 0.95T")
    F.flow("for each ant", [
        ("roulette on fitness", "Select an antlion; shrink its trap bounds by I", "select"),
        ("random walks", "R_A around antlion, R_E around elite (min–max normalised)", "explore"),
        ("after evaluation", "Ant = (R_A + R_E)/2; keep best as antlions", "exploit")])
    F.chips(["Brownian Motion", "Roulette Selection", "Elite Attraction", "Shrinking Local Box", "Elitist Merge Selection"])


def goa(F):
    F.frame("GOA", "Grasshopper Optimisation — social repulsion / attraction around the target", "s(r) = f · exp(−r/l) − exp(−r)")
    F.landscape(B)
    xi = (-0.2, 0.2)
    others = [(-0.32, 0.3), (-0.12, 0.05), (0.45, 0.55), (-0.75, -0.2), (0.1, 0.75)]
    F.agent(xi, "explore", "X_i", (-26, -12))
    for p in others:
        F.agent(p, "peer", None, r=5.5)
        dd = math.hypot(p[0] - xi[0], p[1] - xi[1]) * 4
        sv = 0.5 * math.exp(-dd / 1.5) - math.exp(-dd)
        kind = "escape" if sv < 0 else "explore"
        F.arrow(xi, add(xi, sub(p, xi), 0.9 * sv / max(1e-6, abs(sv)) * min(0.5, 0.3 + abs(sv))), kind, 1.6, None if sv > 0 else "4 4", shorten=4)
    F.circle(xi, 0.22, "neutral", "3 3", 0.04)
    F.note(xi, "comfort zone: repulsion inside, attraction outside", (-170, 92), MUTED, 11.5)
    F.agent(B, "best", "T̂  target", (16, 24))
    F.arrow(xi, B, "exploit", 2.4, label="X_i = c Σ(…) + T̂", loff=(30, 20))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Social force and comfort coefficient"); F.panel_label(F.C, "C", "One grasshopper")
    F.schedule(curves=[("s(r)·2 + 0.5  (r = 0…4)", lambda t: 2 * (0.5 * math.exp(-4 * t / 1.5) - math.exp(-4 * t)) + 0.5, ESCAPE),
                       ("c(t)  1 → 10⁻⁵", lambda t: 1 - t * (1 - 1e-5), EXPLOIT, "6 4")],
               hlines=[(0.5, "s = 0 (comfort distance ≈ 2.08)", "neutral")], ylabel="value")
    F.flow("for each grasshopper", [
        ("all j ≠ i", "Sum c (ub − lb)/2 s(d_ij) (x_j − x_i)/d_ij", "explore"),
        ("then", "Scale by c and add target T̂", "exploit"),
        ("each iteration", "c ← c_max − t(c_max − c_min)/T; update T̂", "select")])
    F.chips(["Elite Attraction", "Centroid Guidance", "Adaptive Decay Radius"])



# ================================================================ classic insects, batch 2
def sso(F):
    F.frame("SSO", "Social Spider Optimization — female and male rules linked by web vibrations", "Vib_ij = w_j · exp(−d_ij²)")
    F.landscape(B)
    fi = (-0.5, 0.35)
    sc = (-0.15, 0.15)
    F.agent(sc, "peer", "s_c (nearest heavier)", (10, -10))
    F.agent(fi, "explore", "female f_i", (-40, -14))
    F.arrow(fi, lerp(fi, sc, 0.7), "exploit", 2.0, label="α·Vibc", loff=(-30, 22))
    F.arrow(fi, lerp(fi, B, 0.45), "exploit", 2.6, label="β·Vibb", loff=(10, -12))
    F.arrow(fi, lerp(fi, sc, -0.45), "escape", 1.6, "4 4", label="repulsion (1 − PF)", loff=(-10, 26))
    mi = (0.65, 0.6)
    fj = (0.35, 0.4)
    F.agent(fj, "explore", None, r=6)
    F.agent(mi, "select", "dominant male", (10, -10))
    F.arrow(mi, lerp(mi, fj, 0.8), "select", 2.0, label="→ nearest female", loff=(4, -12))
    F.circle(mi, 0.38, "select", "4 4", 0.04)
    F.note(mi, "mating radius r", (-20, 70), "#5b5bd6", 11.5)
    mw = (-0.6, -0.6)
    F.agent(mw, "ghost", "weak male", (-20, 22), r=6)
    F.arrow(mw, (-0.25, -0.35), "neutral", 1.6, "3 3", label="→ weighted male mean", loff=(-40, 22))
    F.agent(B, "best", "s_b", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Vibration vs distance"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("w_j = 1", lambda t: math.exp(-(3 * t) ** 2), EXPLOIT), ("w_j = 0.5", lambda t: 0.5 * math.exp(-(3 * t) ** 2), EXPLORE, "6 4")],
               ylabel="Vib", note="x-axis: distance d (rescaled)")
    F.flow("each iteration", [
        ("females (PF = 0.7)", "Attract to s_c and s_b, else repel; + δ(rand − ½)", "exploit"),
        ("males: w > median", "Move toward the nearest female", "select"),
        ("males: w ≤ median", "Move toward the weighted male mean", "explore"),
        ("dominant + females in r", "Mate; offspring replaces the worst if better", "escape")])
    F.chips(["Multi-Population", "Elite Attraction", "Centroid Guidance", "Roulette Selection"])


def bwo(F):
    F.frame("BWO", "Black Widow Optimization — procreation, cannibalism, mutation", "y_1 = αx_1 + (1 − α)x_2,  y_2 = αx_2 + (1 − α)x_1")
    F.landscape(B)
    x1, x2 = (-0.55, 0.45), (0.1, -0.15)
    F.agent(x1, "peer", "x_1 (father)", (-50, -14))
    F.agent(x2, "explore", "x_2 (mother)", (10, 20))
    F.arrow(x1, x2, "neutral", 1.2, "3 3", shorten=6)
    rng = np.random.default_rng(4)
    kids = []
    for k in range(10):
        a = rng.uniform(0, 1, 2)
        p = (a[0] * x1[0] + (1 - a[0]) * x2[0], a[1] * x1[1] + (1 - a[1]) * x2[1])
        kids.append(p)
    for k, p in enumerate(kids):
        F.agent(p, "new" if k < 5 else "ghost", r=5.5)
    F.box(((x1[0] + x2[0]) / 2, (x1[1] + x2[1]) / 2), abs(x1[0] - x2[0]) / 2, abs(x1[1] - x2[1]) / 2, "exploit", "5 4", 0.05)
    F.note(x1, "children fill the box spanned by the parents", (-30, 110), EXPLOIT, 11.5)
    F.note((-0.15, 0.6), "father eaten · weaker siblings eaten", (0, 0), ESCAPE, 11.5)
    xm = (0.6, 0.6)
    F.agent(xm, "escape", "mutant", (10, -10))
    F.arrow((0.6, 0.25), xm, "escape", 1.6, "4 4", label="swap x_a ↔ x_b", loff=(10, 12))
    F.agent(B, "best", "best widow", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Fate of one brood"); F.panel_label(F.C, "C", "One generation")
    F.schedule(bars=(["brood + mother", "after cannibalism", "mutants (PM·N)"], [1.0, 0.56, 0.4], "exploit"), ylim=(0, 1.1), ylabel="relative count",
               note="PP = 0.6, CR = 0.44, PM = 0.4")
    F.flow("each generation", [
        ("best PP·N widows", "Pair at random; D/2 crossover pairs per couple", "explore"),
        ("each brood", "Remove father; keep best (1 − CR) of brood ∪ mother", "exploit"),
        ("PM·N widows", "Swap two coordinates (mutation)", "escape"),
        ("then", "Next population = best N of survivors ∪ mutants", "select")])
    F.chips(["Arithmetic Crossover", "Population Reduction", "Elitist Merge Selection", "Swap Mutation"])


def foa(F):
    F.frame("FOA", "Fruit Fly Optimization — smell-based scattering, vision-based swarm flight", "x_i = swarm + L(2·rand − 1)")
    F.landscape(B)
    sw = (-0.4, 0.3)
    F.box(sw, 0.2, 0.2, "explore", "5 4", 0.06)
    rng = np.random.default_rng(3)
    pts = [(sw[0] + rng.uniform(-0.2, 0.2), sw[1] + rng.uniform(-0.2, 0.2)) for _ in range(10)]
    bi = min(range(10), key=lambda i: math.hypot(pts[i][0] - B[0], pts[i][1] - B[1]))
    for k, p in enumerate(pts):
        F.agent(p, "exploit" if k == bi else "explore", None, r=5.5 if k != bi else 7)
    F.agent(sw, "select", "swarm location", (-110, -16))
    F.arrow(sw, pts[bi], "select", 2.4, label="vision: fly to best smell", loff=(12, 22))
    nxt = pts[bi]
    F.box(nxt, 0.2, 0.2, "exploit", "3 3", 0.03)
    F.note(sw, "osphresis: flies scatter in a fixed range L", (-90, -96), EXPLORE, 12)
    F.agent(B, "best", "optimum", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Flight range"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("L / span (fixed, 5 %)", lambda t: 0.5, EXPLORE)], ylim=(0, 1), ylabel="relative", note="no schedule: precision limited by L")
    F.flow("each iteration", [
        ("every fly", "Random flight around the swarm location (smell)", "explore"),
        ("best fly better than record", "Swarm flies to that fly (vision)", "exploit"),
        ("otherwise", "Swarm stays; flies scatter again", "select")])
    F.chips(["Shrinking Local Box", "Elite Attraction", "Greedy Selection"])


def dfo(F):
    F.frame("DFO", "Dispersive Flies Optimisation — ring neighbours, swarm best, rare disturbance", "x_id ← x_{nd} + U(0,1)(x_{sd} − x_id)")
    F.landscape(B)
    ring = [(0.0 + 0.7 * math.cos(2 * math.pi * k / 9 + 0.3), 0.15 + 0.62 * math.sin(2 * math.pi * k / 9 + 0.3)) for k in range(9)]
    F.poly(ring + [ring[0]], "neutral", 1.0, "3 4", True, False, op=0.7)
    for k, p in enumerate(ring):
        F.agent(p, "peer", None, r=5)
    xi = ring[2]; xl, xr = ring[1], ring[3]
    F.agent(xi, "explore", "x_i", (-10, -14))
    F.agent(xr, "select", "x_n (better neighbour)", (10, -10))
    F.arrow(xi, xr, "neutral", 1.2, "3 3")
    newp = add(xr, sub(B, xi), 0.5)
    F.arrow(xr, newp, "exploit", 2.4, label="U(0,1)(x_s − x_i)", loff=(10, -12))
    F.agent(newp, "new", "x_i^{t+1}", (10, 18))
    F.agent((0.85, -0.8), "escape", "disturbed (Δ)", (-90, 20))
    F.arrow(ring[6], (0.85, -0.8), "escape", 1.4, "5 4")
    F.agent(B, "best", "x_s", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Disturbance per iteration"); F.panel_label(F.C, "C", "One fly")
    F.schedule(curves=[("P(fly disturbed), D = 2", lambda t: 1 - (1 - 0.001) ** 2, ESCAPE), ("P(fly disturbed), D = 30", lambda t: 1 - (1 - 0.001) ** 30, EXPLORE, "6 4")],
               ylim=(0, 0.05), ylabel="probability", note="Δ = 0.001 per coordinate")
    F.flow("for each fly i ≠ best", [
        ("ring topology", "x_n ← better of left and right neighbour", "select"),
        ("each coordinate", "x_nd + U(0,1)(x_sd − x_id)", "exploit"),
        ("rand < Δ", "Reset the coordinate uniformly", "escape")])
    F.chips(["Ring Topology", "Elite Attraction", "Dormancy Restart"])


def mbo(F):
    F.frame("MBO", "Monarch Butterfly Optimization — migration between two lands + butterfly adjusting", "α = S_max / t²")
    F.landscape(B)
    F.box((-0.55, 0.45), 0.32, 0.32, "explore", "6 5", 0.05, label="Land 1 (⌈5N/12⌉ best)")
    F.box((0.45, -0.55), 0.35, 0.3, "exploit", "6 5", 0.05, label="Land 2")
    a1, a2 = (-0.7, 0.55), (-0.4, 0.3)
    F.agent(a1, "explore", "x_{r1}", (-30, -10)); F.agent(a2, "explore", "x_{r2}", (10, 18))
    child = (a1[0], a2[1])
    F.agent(child, "new", "x_i (coord-wise)", (10, 24))
    F.arrow(a1, child, "explore", 1.4, "3 3"); F.arrow(a2, child, "explore", 1.4, "3 3")
    j = (0.6, -0.7)
    F.agent(j, "exploit", "x_j", (10, 18))
    F.arrow(j, lerp(j, B, 0.85), "exploit", 2.4, label="copy x_best (p)", loff=(10, -12))
    lv = F.levy_path(j, 4, 0.06, seed=3, bias=(-0.04, 0.02))
    F.poly(lv, "escape", 1.6, "4 4", False)
    F.note(j, "+ α(dx − 0.5), Lévy", (-150, 30), ESCAPE, 11.5)
    F.agent(B, "best", "x_best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Lévy step weight α"); F.panel_label(F.C, "C", "Two operators")
    F.schedule(curves=[("α = 1/t²  (t = 1…100)", lambda t: 1 / (1 + 99 * t) ** 2, ESCAPE)], ylim=(-4, 0), logy=True, ylabel="α")
    F.flow("each generation", [
        ("Land 1, each coordinate", "r = 1.2·rand ≤ p ? copy Land-1 : copy Land-2", "explore"),
        ("Land 2, rand ≤ p", "Copy coordinate from x_best", "exploit"),
        ("Land 2, otherwise", "Copy Land-2 coordinate; + α(dx − 0.5) if rand > BAR", "escape"),
        ("then", "Elites of last generation replace the worst", "select")])
    F.chips(["Multi-Population", "Coordinate Subspace Sampling", "Elite Attraction", "Lévy Flight"])


def bas(F):
    F.frame("BAS", "Beetle Antennae Search — two-probe direction estimate", "x ← x − δ · b · sign(f(x_r) − f(x_l))")
    F.landscape(B)
    x = (-0.45, 0.35)
    b = (0.75, -0.25)
    nb = math.hypot(*b); b = (b[0] / nb, b[1] / nb)
    d = 0.22
    xr, xl = add(x, b, d), add(x, b, -d)
    F.agent(x, "explore", "x", (-20, -14))
    F.agent(xr, "peer", "x_r = x + d b", (8, -12)); F.agent(xl, "peer", "x_l = x − d b", (-90, 20))
    F.arrow(xl, xr, "neutral", 1.4, "3 3", shorten=6)
    newp = add(x, b, 0.32)
    F.arrow(x, newp, "exploit", 2.8, label="step δ toward the better antenna", loff=(-40, 26))
    F.agent(newp, "new", None)
    # a trajectory of successive steps with random directions
    rng = np.random.default_rng(5)
    p = newp
    path = [p]
    st = 0.28
    for k in range(9):
        a = rng.uniform(0, 2 * math.pi)
        bb = (math.cos(a), math.sin(a))
        fwd = (B[0] - p[0]) * bb[0] + (B[1] - p[1]) * bb[1]
        sg = 1 if fwd > 0 else -1
        p = add(p, bb, sg * st)
        st *= 0.8
        path.append(p)
    F.poly(path, "exploit", 1.6, "5 4", False, True)
    F.agent(B, "best", "optimum", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Antenna length and step size"); F.panel_label(F.C, "C", "One step")
    F.schedule(curves=[("δ_t / δ_0 = 0.95^t", lambda t: 0.95 ** (100 * t), EXPLOIT), ("d_t / d_0 (→ floor 0.01/0.05)", lambda t: 0.95 ** (100 * t) * 0.8 + 0.2, EXPLORE, "6 4")],
               ylabel="relative", note="x-axis: t / T with T = 100 steps")
    F.flow("each step", [
        ("random unit b", "Probe f at x + d b and x − d b", "explore"),
        ("compare", "x ← x − δ b sign(f(x_r) − f(x_l))", "exploit"),
        ("schedules", "d ← 0.95d + 0.01;  δ ← 0.95δ", "select")])
    F.chips(["Gradient Estimation", "Adaptive Decay Radius"])


def glowworm(F):
    F.frame("GSO-G", "Glowworm Swarm Optimization — luciferin, brighter neighbours, adaptive range", "ℓ_i ← (1 − ρ)ℓ_i + γJ(x_i)")
    F.landscape(B)
    peaks = [B, (-0.55, 0.5), (-0.5, -0.5)]
    for k, pk in enumerate(peaks):
        F.cloud(pk, 6, 0.05, seed=10 + k, kind="exploit", r=4.5)
    xi = (-0.2, 0.15)
    F.agent(xi, "explore", "x_i", (-26, -12))
    F.circle(xi, 0.36, "explore", "4 4", 0.04)
    F.note(xi, "decision range r_d (shrinks when crowded)", (-150, 108), EXPLORE, 11.5)
    nb = [(-0.38, 0.38), (0.02, -0.12), (-0.05, 0.4)]
    for p in nb:
        F.agent(p, "peer", None, r=6)
    F.arrow(xi, lerp(xi, nb[1], 0.75), "exploit", 2.4, label="step s toward j ~ p_ij ∝ ℓ_j − ℓ_i", loff=(10, 22))
    F.note((0.2, 0.75), "subgroups settle on several optima", (0, 0), EXPLOIT, 11.5)
    F.agent(B, "best", None)
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Decision-range dynamics"); F.panel_label(F.C, "C", "One glowworm")
    F.schedule(curves=[("r_d (crowded, |N| = 8)", lambda t: max(0.0, 1 - 0.24 * 100 * t * 0.08), ESCAPE), ("r_d (sparse, |N| = 2)", lambda t: 1.0, EXPLORE, "6 4")],
               ylabel="r_d / r_s", note="β = 0.08, n_t = 5")
    F.flow("each iteration", [
        ("all glowworms", "Luciferin: decay ρ = 0.4, add γ = 0.6 × J", "select"),
        ("brighter neighbours exist", "Roulette on ℓ_j − ℓ_i; step s toward x_j", "exploit"),
        ("none", "Stay; range grows by β(n_t − |N|)", "explore")])
    F.chips(["Roulette Selection", "Adaptive Decay Radius", "Multi-Population"])


def fdo(F):
    F.frame("FDO", "Fitness Dependent Optimizer — fitness-weighted pace with pace memory", "fw = |f(x*)/f(x_i)| − wf")
    F.landscape(B)
    xi = (-0.45, 0.4)
    F.agent(xi, "explore", "x_i", (-26, -12))
    F.arrow(xi, lerp(xi, B, 0.4), "exploit", 2.6, label="r < 0: −(x_i − x*)fw", loff=(14, -12))
    F.arrow(xi, lerp(xi, B, -0.25), "escape", 1.8, "4 4", label="r ≥ 0: (x_i − x*)fw", loff=(-20, -16))
    prev = add(xi, (0.25, 0.18))
    F.arrow(xi, prev, "select", 1.6, "3 3", label="retry previous pace", loff=(8, -10))
    xj = (0.6, 0.55)
    F.agent(xj, "explore", "x_j (fw ∈ {0, 1})", (10, -10))
    F.arrow(xj, (xj[0] * 0.55, xj[1] * 0.55), "neutral", 1.6, "3 3", label="x_j·r (origin-relative)", loff=(-60, 24))
    F.agent((0, 0), "ghost", "origin", (8, 18), r=4)
    F.agent(B, "best", "x*", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Fitness weight vs relative fitness"); F.panel_label(F.C, "C", "One scout bee")
    F.schedule(curves=[("fw = f*/f  (wf = 0)", lambda t: 1 / (1 + 9 * t), EXPLOIT)], ylabel="fw", note="x-axis: f(x_i)/f(x*) from 1 to 10")
    F.flow("for each scout", [
        ("fw = 0 or 1", "pace = x_i · r  (r Lévy in [−1, 1])", "explore"),
        ("0 < fw < 1", "pace = ±(x_i − x*)·fw by sign of r", "exploit"),
        ("not better", "Retry previous successful pace, else stay", "select")])
    F.chips(["Lévy Flight", "Elite Attraction", "Greedy Selection"])



# ================================================================ classic insects, batch 3
def slo(F):
    F.frame("SLO", "Seven-spot Ladybird Optimization — patch memories, two search modes, dispersal", "V = c·r·(target − X) + ε,  c: 10 → 2")
    F.landscape(B)
    F.box((-0.5, 0.5), 0.5, 0.5, "neutral", "6 5", 0.02, label="patch 1")
    F.box((0.5, 0.5), 0.5, 0.5, "neutral", "6 5", 0.02, label="patch 2")
    F.box((-0.5, -0.5), 0.5, 0.5, "neutral", "6 5", 0.02, label="patch 3")
    F.box((0.5, -0.5), 0.5, 0.5, "neutral", "6 5", 0.02, label="patch 4")
    xi = (-0.7, 0.75)
    sb = (-0.55, 0.45)
    lb = (-0.2, 0.25)
    F.agent(xi, "explore", "X_i", (-26, -12))
    F.agent(sb, "peer", "sbest_i", (-60, 20))
    F.agent(lb, "second", "lbest (patch 1)", (10, -12))
    F.arrow(xi, lerp(xi, sb, 0.9), "explore", 2.0, "5 4", label="extensive: c·r1·(S_i − X_i)", loff=(24, -6))
    xj = (-0.85, 0.15)
    F.agent(xj, "explore", "X_j", (-26, 18))
    F.arrow(xj, lerp(xj, lb, 0.85), "exploit", 2.4, label="intensive: c·r2·(L_i − X_i)", loff=(10, 30))
    st = (0.7, -0.8)
    F.agent(st, "ghost", "stalled > limit", (-40, 20), r=6)
    F.arrow(st, add(B, (0.06, 0.05)), "escape", 1.8, "4 4", curve=0.2, label="dispersal: gbest + φ·w", loff=(10, 10))
    F.circle(B, 0.1, "escape", "3 3", 0.05)
    F.agent(B, "best", "gbest", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Step coefficient and velocity clamp"); F.panel_label(F.C, "C", "One ladybird")
    F.schedule(curves=[("c(t) / 10", lambda t: (10 - 8 * t) / 10, EXPLOIT), ("V_max / span", lambda t: 0.2, ESCAPE, "6 4")], ylim=(0, 1.05), ylabel="relative")
    F.flow("each move", [
        ("stalled > limit", "Disperse to gbest + φ·w", "escape"),
        ("extensive", "Toward own best S_i, ε ≈ 1e−4", "explore"),
        ("intensive", "Toward patch best L_i, ε ≈ 1e−8", "exploit"),
        ("after evaluation", "Update sbest, lbest, gbest if improved", "select")])
    F.chips(["Multi-Population", "Elite Attraction", "Dormancy Restart", "Adaptive Decay Radius"])


def bso(F):
    F.frame("BSO", "Beetle Swarm Optimization — PSO velocity steering two antennae", "X ← X + λV + (1 − λ)ξ,  ξ = δ·V·sign(f(X_r) − f(X_l))")
    F.landscape(B)
    x = (-0.55, 0.35)
    pb = (-0.2, 0.7)
    V = (0.6, -0.26)
    F.agent(pb, "peer", "P_i (personal best)", (10, -10))
    F.agent(x, "explore", "X", (-24, -12))
    xr, xl = add(x, V, 0.5), add(x, V, -0.5)
    F.agent(xr, "peer", "X_r", (6, 20), r=5); F.agent(xl, "peer", "X_l", (-6, 22), r=5)
    F.arrow(xl, xr, "neutral", 1.2, "3 3", shorten=5)
    F.arrow(x, add(x, V, 1.0), "explore", 2.2, label="velocity V (PSO)", loff=(-20, -14))
    F.arrow(add(x, V, 1.0), add(x, V, 1.55), "exploit", 2.6, label="ξ toward better antenna", loff=(-10, -16))
    F.arrow(x, lerp(x, pb, 0.7), "neutral", 1.3, "4 4"); F.arrow(x, lerp(x, B, 0.35), "neutral", 1.3, "4 4")
    F.note((-0.95, -0.88), "V ← ωV + c1r1(P_i − X) + c2r2(P_g − X)", (0, 0), MUTED, 11.5)
    F.agent(B, "best", "P_g", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Inertia and antennae step"); F.panel_label(F.C, "C", "One beetle")
    F.schedule(curves=[("inertia ω (0.9 → 0.4)", lambda t: 0.9 - 0.5 * t, INK), ("δ = 0.95^k  (k = 0…100)", lambda t: 0.95 ** (100 * t), EXPLOIT, "6 4")], ylim=(0, 1.05), ylabel="value")
    F.flow("each beetle", [
        ("antennae", "Evaluate f at X ± V·d/2  (2 evaluations)", "explore"),
        ("move", "X ← X + λV + (1 − λ)·δ·V·sign", "exploit"),
        ("memory", "Update P_i, P_g; PSO velocity update; δ ← 0.95δ", "select")])
    F.chips(["Elite Attraction", "Gradient Estimation", "Adaptive Decay Radius"])



# ================================================================ batch 4 (Nature-Inspired-Algorithms list)
def cs(F):
    F.frame("CS", "Cuckoo Search — Lévy-flight eggs and abandoned nests", "x ← x + 0.01·Lévy(β)·(x − x_best),  p_a = 0.25")
    F.landscape(B)
    xi = (-0.5, 0.45)
    F.agent(xi, "explore", "nest x_i", (-40, -14))
    lv = F.levy_path(xi, 6, 0.06, seed=4, bias=(0.03, -0.02))
    F.poly(lv, "explore", 1.8, "5 4", False, True)
    F.agent(lv[-1], "new", "egg", (8, -10))
    F.note(xi, "step ∝ (x_i − x_best): long jumps far from the best", (-80, -60), EXPLORE, 11.5)
    F.agent(B, "best", "x_best (does not move)", (16, 24))
    pa, pb = (0.55, -0.55), (0.1, -0.7)
    F.agent(pa, "peer", "x_p1", (8, 18)); F.agent(pb, "peer", "x_p2", (-30, 18))
    ab = (-0.6, -0.4)
    F.agent(ab, "ghost", "discovered nest", (-60, 22), r=6)
    F.arrow(ab, add(ab, sub(pa, pb), 0.8), "escape", 2.0, "4 4", label="rebuild: x + r·K⊙(x_p1 − x_p2)", loff=(-20, -14))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Lévy step length distribution"); F.panel_label(F.C, "C", "One generation")
    F.schedule(curves=[("Lévy β = 1.5 (tail ∝ s^−2.5)", lambda t: min(1.0, (0.05 / (0.05 + t)) ** 1.5), EXPLORE), ("Gaussian", lambda t: math.exp(-(4 * t) ** 2), MUTED, "6 4")],
               ylabel="relative density", note="heavy tail: rare long jumps")
    F.flow("each generation", [
        ("every nest", "Lévy flight → new egg; replace nest if better", "explore"),
        ("fraction p_a", "Discovered components rebuilt by a random walk", "escape"),
        ("then", "Keep the best nest", "select")])
    F.chips(["Lévy Flight", "Elite Attraction", "Differential Vector", "Greedy Selection"])


def ba(F):
    F.frame("BA", "Bat Algorithm — frequency-tuned flight, loudness and pulse rate", "v ← v + (x − x*)·f,  f ∈ [f_min, f_max]")
    F.landscape(B)
    xi = (-0.6, 0.5)
    F.agent(xi, "explore", "bat x_i", (-40, -14))
    F.arrow(xi, add(xi, sub(B, xi), 0.5), "explore", 2.2, label="v ← v + (x − x*)·f", loff=(10, -14))
    F.arrow(xi, add(xi, sub(B, xi), 0.9), "explore", 1.2, "3 3")
    F.note(xi, "large f → long move · small f → short move", (-40, 74), MUTED, 11.5)
    F.agent(B, "best", "x*", (16, 24))
    F.cloud(B, 7, 0.08, seed=5, kind="exploit", r=4)
    F.circle(B, 0.16, "exploit", "3 3", 0.05)
    F.note(B, "rand < r: local walk x* + ε·A", (-60, 70), EXPLOIT, 11.5)
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Loudness and pulse rate"); F.panel_label(F.C, "C", "One bat")
    F.schedule(curves=[("loudness A = 0.97^t", lambda t: 0.97 ** (200 * t), ESCAPE), ("pulse rate r = 1 − e^(−0.1t)", lambda t: 1 - math.exp(-0.1 * 200 * t), EXPLOIT, "6 4")],
               ylim=(0, 1.05), ylabel="value", note="x-axis: t / T with T = 200 iterations")
    F.flow("each bat", [
        ("always", "Tune frequency; update velocity and position", "explore"),
        ("rand < r", "Replace by a local walk around x*", "exploit"),
        ("f_new ≤ f_i and rand > A", "Accept; A falls and r rises over time", "select")])
    F.chips(["Elite Attraction", "Gaussian Perturbation", "Greedy Selection", "Adaptive Decay Radius"])


def fpa(F):
    F.frame("FPA", "Flower Pollination — global Lévy pollination and local self-pollination", "global if rand < p = 0.8")
    F.landscape(B)
    xi = (-0.55, 0.5)
    F.agent(xi, "explore", "flower x_i", (-50, -14))
    lv = F.levy_path(xi, 4, 0.08, seed=7, bias=(0.05, -0.04))
    F.poly(lv, "explore", 1.8, "5 4", False, True)
    F.note(xi, "global: x + L·(x − g*), Lévy λ = 1.5", (10, 60), EXPLORE, 11.5)
    xj, xk = (0.45, 0.6), (0.2, 0.75)
    F.agent(xj, "peer", "x_j", (8, -10)); F.agent(xk, "peer", "x_k", (-28, -10))
    xl = (-0.6, -0.45)
    F.agent(xl, "exploit", "x_l", (-24, 20))
    F.arrow(xl, add(xl, sub(xj, xk), 0.9), "exploit", 2.2, label="local: x + ε·(x_j − x_k)", loff=(-40, 26))
    F.agent(B, "best", "g*", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Share of moves"); F.panel_label(F.C, "C", "One flower")
    F.schedule(bars=(["global (p)", "local (1 − p)"], [0.8, 0.2], "explore"), ylim=(0, 1), ylabel="probability", note="p = 0.8 in the paper's experiments")
    F.flow("each flower", [
        ("rand < p", "Global pollination: Lévy flight relative to g*", "explore"),
        ("otherwise", "Local pollination with two random flowers", "exploit"),
        ("evaluate", "Keep if better; update g*", "select")])
    F.chips(["Lévy Flight", "Differential Vector", "Elite Attraction", "Greedy Selection"])


def cso(F):
    F.frame("CSO", "Chicken Swarm Optimization — roosters, hens and chicks", "hierarchy rebuilt every G = 10 iterations")
    F.landscape(B)
    roost = (-0.35, 0.35)
    F.agent(roost, "select", "rooster", (10, -12))
    F.cloud(roost, 6, 0.1, seed=3, kind="explore", r=3.5)
    F.note(roost, "x·(1 + N(0, σ²))", (-100, -40), EXPLORE, 11.5)
    hen = (-0.75, 0.0)
    F.agent(hen, "exploit", "hen", (-30, 20))
    F.arrow(hen, lerp(hen, roost, 0.7), "exploit", 2.0, label="c1·r·(rooster − x)", loff=(-20, -22))
    F.arrow(hen, lerp(hen, B, 0.35), "exploit", 1.6, "4 4", label="c2·r·(better chicken − x)", loff=(10, 30))
    mom = (0.4, 0.55)
    F.agent(mom, "peer", "mother hen", (10, -10))
    for k, c in enumerate([(0.7, 0.75), (0.75, 0.4), (0.6, 0.85)]):
        F.agent(c, "new", None, r=4.5)
        F.arrow(c, lerp(c, mom, 0.7), "neutral", 1.2, "3 3")
    F.note((0.75, 0.4), "chicks: FL·(mother − x)", (-60, 30), MUTED, 11.5)
    F.agent((0, 0), "ghost", "origin", (8, 18), r=4)
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Population shares"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(bars=(["roosters", "hens", "chicks"], [0.15, 0.70, 0.15], "explore"), ylim=(0, 0.8), ylabel="share of N", note="half of the hens are mothers")
    F.flow("each iteration", [
        ("t mod G = 1", "Rank by fitness; assign roles, mates and mothers", "select"),
        ("roosters", "Gaussian search around own best (origin-relative)", "explore"),
        ("hens / chicks", "Follow rooster and better chickens / follow mother", "exploit")])
    F.chips(["Multi-Population", "Gaussian Perturbation", "Elite Attraction", "Fitter-Pool Targeting"])


def bsa(F):
    F.frame("BSA", "Bird Swarm Algorithm — foraging, vigilance and periodic flight", "flight every FQ = 10 iterations")
    F.landscape(B)
    xf = (-0.55, 0.45)
    pb = (-0.3, 0.7)
    F.agent(pb, "peer", "p_i", (10, -10))
    F.agent(xf, "exploit", "forager", (-46, -12))
    F.arrow(xf, lerp(xf, B, 0.5), "exploit", 2.4, label="C·r·(p_i − x) + S·r·(g − x)", loff=(10, -12))
    F.arrow(xf, lerp(xf, pb, 0.7), "exploit", 1.4, "4 4")
    xv = (-0.7, -0.45)
    cen = (-0.1, -0.1)
    F.agent(xv, "explore", "vigilant", (-40, 20))
    F.agent(cen, "ghost", "flock centre", (8, 18), r=5)
    F.arrow(xv, lerp(xv, cen, 0.75), "explore", 2.0, "5 4", label="A1·r·(mean − x)", loff=(-60, 26))
    prod = (0.55, -0.5)
    F.agent(prod, "escape", "producer", (10, 18))
    F.cloud(prod, 5, 0.12, seed=9, kind="escape", r=3.5)
    F.note(prod, "x·(1 + N(0,1))", (-30, 46), ESCAPE, 11.5)
    F.agent(B, "best", "g", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Behaviour over iterations"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(bars=(["forage (≈ 0.9)", "vigilance (≈ 0.1)", "flight (1 in 10)"], [0.9, 0.1, 0.1], "exploit"), ylim=(0, 1), ylabel="probability")
    F.flow("each iteration", [
        ("t mod FQ ≠ 0, rand < P", "Forage toward own and global best", "exploit"),
        ("t mod FQ ≠ 0, otherwise", "Vigilance toward the centre, compete with a bird", "explore"),
        ("t mod FQ = 0", "Producers search widely; scroungers follow", "escape")])
    F.chips(["Elite Attraction", "Centroid Guidance", "Multi-Population", "Gaussian Perturbation"])


def bes(F):
    F.frame("BES", "Bald Eagle Search — select, search on a spiral, swoop", "three greedy stages per iteration")
    F.landscape(B)
    m = (-0.25, 0.15)
    F.agent(m, "ghost", "P_mean", (8, 18), r=5)
    xi = (-0.7, 0.6)
    F.agent(xi, "explore", "eagle", (-36, -12))
    F.arrow(xi, add(B, sub(m, xi), 0.25), "select", 2.0, label="1 select: P_best + 2r(P_mean − P_i)", loff=(-10, -34))
    sp = F.spiral(m, 0.45, turns=1.6, b=0.25, phase=1.0)
    F.poly(sp, "explore", 1.8, "5 4", True, True)
    F.note(m, "2 search: polar spiral around P_mean", (20, 70), EXPLORE, 11.5)
    xs = (0.75, 0.75)
    F.agent(xs, "exploit", None)
    F.arrow(xs, add(B, (0.02, 0.04)), "exploit", 2.6, curve=-0.3, label="3 swoop", loff=(14, 20))
    F.agent(B, "best", "P_best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Spiral coefficients"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("search: r·sin θ (normalised)", lambda t: 0.5 + 0.5 * (10 * math.pi * t + 1.5 * 0.5) * math.sin(10 * math.pi * t) / (10 * math.pi + 0.75), EXPLORE),
                       ("search: r·cos θ (normalised)", lambda t: 0.5 + 0.5 * (10 * math.pi * t + 0.75) * math.cos(10 * math.pi * t) / (10 * math.pi + 0.75), EXPLOIT, "6 4")],
               ylim=(0, 1.35), ylabel="0.5 + x/2", note="x-axis: θ / (aπ), a = 10")
    F.flow("each iteration", [
        ("select space", "Around P_best toward the mean; keep if better", "select"),
        ("search in space", "Polar-spiral step; keep if better", "explore"),
        ("swoop", "Hyperbolic dive toward P_best; keep if better", "exploit")])
    F.chips(["Spiral Path", "Centroid Guidance", "Elite Attraction", "Greedy Selection"])



# ================================================================ batch 5 (open-access 2024–2026 list)
def mfbo(F):
    F.frame("MFBO", "Magnificent Frigatebird Optimization — rob a better bird, then skim near the best", "two greedy phases, parameter-free")
    F.landscape(B)
    xi = (-0.65, 0.5)
    F.agent(xi, "explore", "bird x_i", (-44, -14))
    for k, p in enumerate([(-0.2, 0.2), (0.3, 0.45), (0.1, -0.2)]):
        F.agent(p, "peer", "better" if k == 0 else None, (8, -10) if k == 0 else None)
    F.arrow(xi, lerp(xi, (0.3, 0.45), 0.85), "explore", 2.2, label="1: x + (1 − 2r)(SS − I·x)", loff=(-20, -16))
    F.note(xi, "SS drawn from the birds better than x_i", (-30, 70), EXPLORE, 11.5)
    xs = (0.62, -0.5)
    F.agent(xs, "exploit", None)
    F.arrow(xs, lerp(xs, B, 0.35), "exploit", 2.2, label="2: (1 − 2r)(best − x)/t", loff=(-10, 26))
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Phase-2 step scale"); F.panel_label(F.C, "C", "One bird")
    F.schedule(curves=[("1 / t", lambda t: 1 / max(1, 200 * t), EXPLOIT)], ylim=(0, 1.05), ylabel="step / (best − x)", note="x-axis: t / T with T = 200")
    F.flow("each bird", [
        ("phase 1", "Attack a random better bird; keep if no worse", "explore"),
        ("phase 2", "Step toward the best, shrinking as 1/t", "exploit"),
        ("then", "Update the best", "select")])
    F.chips(["Fitter-Pool Targeting", "Elite Attraction", "Adaptive Decay Radius", "Greedy Selection"])


def mgo(F):
    F.frame("MGO", "Moss Growth Optimization — wind, spores, dual propagation, cryptobiosis", "no greedy step: revive from the best of 10 records")
    F.landscape(B)
    sub = [(0.35, 0.55), (0.6, 0.35), (0.5, 0.7), (0.7, 0.6)]
    for p in sub: F.agent(p, "peer", None, r=5)
    F.note((0.55, 0.62), "subgroup beyond the best", (-40, -40), MUTED, 11.5)
    cen = (0.54, 0.55)
    F.arrow(cen, lerp(cen, B, 0.9), "neutral", 2.6, "6 4", label="D_wind = mean(best − x)", loff=(10, -14))
    xi = (-0.6, -0.4)
    F.agent(xi, "explore", "moss x_i", (-40, 22))
    F.arrow(xi, add(xi, sub2 := (0.25, 0.32)), "explore", 2.2, label="spores: x + step ⊙ D_wind", loff=(-30, -34))
    F.arrow(add(xi, sub2), lerp(add(xi, sub2), B, 0.5), "exploit", 1.8, "4 4", label="p = 0.8: copy from best", loff=(-10, 34))
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Step factor E = 1 − t/T"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("step1 amplitude w·E/2", lambda t: (1 - t), EXPLORE), ("step2 (×10)", lambda t: (1 - t) * (1 + (1 - t) * 0.75), EXPLOIT, "6 4")],
               ylim=(0, 1.8), ylabel="relative size", note="sawtooth: base population reset every 9 iterations")
    F.flow("each iteration", [
        ("all mosses", "Spore dispersal along the wind", "explore"),
        ("p = 0.8", "Dual propagation: copy from the best", "exploit"),
        ("every 10 records", "Cryptobiosis: revive from best record", "escape")])
    F.chips(["Elite Attraction", "Centroid Guidance", "Binomial Crossover Mask", "Dormancy Restart"])


def sbfo(F):
    F.frame("SBFO", "Sharpbelly Fish Optimization — swim, gather, disturb, disperse", "four velocity terms, unconditional moves")
    F.landscape(B)
    xi = (-0.6, 0.45)
    F.agent(xi, "explore", "fish x_i", (-40, -14))
    F.arrow(xi, lerp(xi, B, 0.45), "exploit", 2.6, label="swim s_i·r + gather α·r", loff=(0, -16))
    F.cloud(lerp(xi, B, 0.45), 6, 0.06, seed=3, kind="explore", r=3.5)
    F.note(lerp(xi, B, 0.45), "P_f = 0.4: + δ·N(0, 1)", (10, 30), EXPLORE, 11.5)
    xs = (0.55, -0.55)
    F.agent(xs, "escape", None)
    for k, d in enumerate([(-0.3, -0.25), (0.25, 0.3), (-0.2, 0.35)]):
        F.arrow(xs, add(xs, d), "escape", 1.4, "4 4")
    F.note(xs, "stagnant ≥ 5 iterations: ±0.2 span jump", (-140, 46), ESCAPE, 11.5)
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Swim speed"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("s = 1 − f / f_max", lambda t: 1 - t, EXPLOIT)], ylim=(0, 1.05), ylabel="s_i", note="x-axis: f_i / max f (worst fish swims slowest)")
    F.flow("each iteration", [
        ("every fish", "Swim + gather toward the best", "exploit"),
        ("rand < P_f", "Add a Gaussian escape jolt", "explore"),
        ("no gain for T_s", "Add a dispersal jump to every fish", "escape")])
    F.chips(["Elite Attraction", "Gaussian Perturbation", "Regeneration Restart"])


def gbfio(F):
    F.frame("GBFIO", "Grizzly Bear Fat Increase — five foods, hunt or guard cubs, fish", "27 evaluations per bear per iteration")
    F.landscape(B)
    leaders = [B, (0.15, 0.05), (0.1, 0.4), (-0.15, -0.3), (0.55, 0.45)]
    names = ["fish", "honey", "shell", "corpse", "plants"]
    for k, p in enumerate(leaders[1:]):
        F.agent(p, "peer", names[k + 1], (8, -10))
    xi = (-0.7, 0.55)
    F.agent(xi, "explore", "bear", (-36, -12))
    for k, p in enumerate(leaders):
        F.arrow(xi, lerp(xi, p, 0.5 - 0.08 * k), "explore", 2.4 - 0.4 * k, None if k else None)
    F.note(xi, "pull ∝ r1 > r2 > … > r5", (-20, 76), EXPLORE, 11.5)
    xf = (0.6, -0.55)
    F.agent(xf, "exploit", None)
    F.cloud(xf, 8, 0.05, seed=4, kind="exploit", r=3)
    F.note(xf, "fishing: 25 × x ← (1 + F)x", (-150, 40), EXPLOIT, 11.5)
    F.agent((0, 0), "ghost", "origin", (8, 18), r=4)
    F.agent(B, "best", "fish = best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Coefficients"); F.panel_label(F.C, "C", "One bear")
    F.schedule(curves=[("α (hunt)", lambda t: 2.5 * (1 - t) / 2.5, EXPLORE), ("ρ (care) / 1.25", lambda t: (1 - t), EXPLOIT, "6 4"), ("γ (fishing)", lambda t: (1 - t) * 0.98, ESCAPE, "2 3")],
               ylim=(0, 1.05), ylabel="relative", note="all fall linearly to 0")
    F.flow("each bear", [
        ("searching", "Pull toward the five best; greedy", "explore"),
        ("β ≤ 0.7 / else", "Hunt the best or guard cubs; greedy", "select"),
        ("fishing", "25 small multiplicative steps, each greedy", "exploit")])
    F.chips(["Elite Attraction", "Multi-Population", "Adaptive Decay Radius", "Greedy Selection"])


def ssmo(F):
    F.frame("SSMO", "Sooty Shearwater Migration — elites, wind, moult memory, foraging", "S + μE + (1 − μ)G + W,  μ = 1 − (t/T)²")
    F.landscape(B)
    el = [B, (0.3, -0.1), (0.15, 0.35)]
    for p in el[1:]: F.agent(p, "peer", None)
    F.note((0.3, -0.1), "elites", (-60, -14), MUTED, 11.5)
    xi = (-0.65, 0.45)
    F.agent(xi, "explore", "bird", (-36, -12))
    for p in el: F.arrow(xi, lerp(xi, p, 0.25), "explore", 1.4, "3 3")
    F.arrow(xi, lerp(xi, B, 0.55), "select", 2.6, label="μE + (1 − μ)G", loff=(10, -16))
    a, b = (-0.3, -0.6), (0.2, -0.75)
    F.agent(a, "ghost", "S_r2", (-30, 18), r=4); F.agent(b, "ghost", "S_r3", (8, 18), r=4)
    end = lerp(xi, B, 0.55)
    F.arrow(end, add(end, sub(b, a), -0.5), "escape", 1.8, "5 4", label="wind η(S_r2 − S_r3)", loff=(-120, 20))
    F.agent(B, "best", "S_best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Guidance vs memory"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("μ (elite guidance)", lambda t: 1 - t * t, EXPLORE), ("1 − μ (moult memory)", lambda t: t * t, EXPLOIT, "6 4")],
               ylim=(0, 1.05), ylabel="weight", note="x-axis: t / T")
    F.flow("each iteration", [
        ("sort", "Elites 15 %, pool 60 %, median split", "select"),
        ("each bird", "Migration: guidance + memory + wind", "explore"),
        ("then", "Masked foraging; keep if strictly better", "exploit")])
    F.chips(["Elite Attraction", "Differential Vector", "Binomial Crossover Mask", "Greedy Selection"])



# ================================================================ batch 6 (open-access list, continued)
def pwo(F):
    F.frame("PWO", "Painted Wolf Optimization — a pack-wide vote decides explore or exploit", "rally < round(a·E0/AI + r) → explore")
    F.landscape(B)
    xi = (-0.6, 0.55)
    F.agent(xi, "explore", "wolf", (-34, -12))
    F.poly([(-1, -1), (1, 1)], "neutral", 1.4, "6 5", False, False)
    F.note((0.6, 0.6), "diagonal x₁ = x₂", (-20, -20), MUTED, 11.5)
    F.arrow(xi, (-0.15, -0.15), "explore", 2.2, label="all coordinates ← one scalar", loff=(-20, 34))
    F.arrow(xi, lerp(xi, B, 0.4), "select", 1.8, "4 4", label="(α − mean) − rally·|α − x|", loff=(10, -16))
    xs = (0.75, -0.6)
    F.agent(xs, "exploit", None)
    F.arrow(xs, lerp(xs, B, 0.7), "exploit", 2.4, label="per-dim approach to α", loff=(-60, 30))
    F.agent(B, "best", "alpha", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Rally threshold scale"); F.panel_label(F.C, "C", "One iteration (whole pack)")
    F.schedule(curves=[("a·E0/AI ∝ a² (for E0 = 1)", lambda t: (1 - t) ** 2, EXPLORE)], ylim=(0, 1.05), ylabel="relative", note="rally ≤ 0.04(N − 1) ≈ 1.2: explore early, exploit late")
    F.flow("each iteration", [
        ("vote", "Wolves near the alpha add 0.04 each", "select"),
        ("rally < θ", "Explore: random-wolf jump or alpha–mean move", "explore"),
        ("rally ≥ θ", "Exploit: close in on the alpha per dimension", "exploit")])
    F.chips(["Elite Attraction", "Centroid Guidance", "Risk-Gated Switching"])


def spo(F):
    F.frame("SPO", "Sunn Pest Optimization — wind migration and three natural enemies", "stagnation triggers at 8, 16 and 24 iterations")
    F.landscape(B)
    xi = (-0.65, 0.5)
    F.agent(xi, "explore", "pest", (-34, -12))
    lv = F.levy_path(xi, 4, 0.06, seed=5, bias=(0.06, -0.04))
    F.poly(lv, "explore", 1.8, "5 4", False, True)
    F.note(xi, "t < 0.4T: Lévy + wind pull", (0, 74), EXPLORE, 11.5)
    xm = (0.7, 0.5)
    F.agent(xm, "exploit", None)
    F.arrow(xm, lerp(xm, B, 0.6), "exploit", 2.2, label="1.5w·r(best − x) + 0.5r(x_r1 − x_r2)", loff=(-200, -14))
    F.agent((0.5, -0.7), "escape", "re-seeded", (10, 16))
    F.cloud(B, 6, 0.06, seed=7, kind="exploit", r=3.5)
    F.note(B, "Beauveria: far coords ← best + noise", (-200, 46), EXPLOIT, 11.5)
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Wind coefficient"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("w: 0.9 → 0.2", lambda t: 0.9 - 0.7 * t, EXPLORE)], ylim=(0, 1), ylabel="w", note="Lévy migration until t = 0.4T")
    F.flow("each iteration", [
        ("migration", "Lévy (early) or differential move; no greedy test", "explore"),
        ("stag ≥ 8 / 16 / 24", "Carabid, Beauveria, Parasitoid restarts", "escape"),
        ("elitism", "Worst 10 % ← copies of the best", "select")])
    F.chips(["Lévy Flight", "Elite Attraction", "Differential Vector", "Regeneration Restart"])


def ccmgo(F):
    F.frame("CCMGO", "Crisscross Moss Growth — MGO plus horizontal and vertical crossover", "divide_num = (FEs/MaxFEs + 1)·D/4")
    F.landscape(B)
    xi, xk = (-0.55, 0.45), (0.05, 0.7)
    F.agent(xi, "explore", "x_i", (-28, -12)); F.agent(xk, "explore", "x_k", (8, -12))
    F.poly([xi, xk], "neutral", 1.2, "3 3", False, False)
    for c in (-0.6, 0.3, 1.3):
        p = lerp(xi, xk, 0.5 + 0.5 * c * 0.6)
        F.agent(p, "new", None, r=4)
    F.note(lerp(xi, xk, 0.5), "H = r x_i + (1 − r) x_k + c (x_i − x_k)", (-80, -34), EXPLORE, 11.5)
    xv = (0.7, -0.55)
    F.agent(xv, "exploit", None)
    F.arrow(xv, (0.7, 0.7 * 0.6 + -0.55 * 0.4), "exploit", 2.0, label="vertical: x_j1 ← r x_j1 + (1 − r) x_j2", loff=(-240, 0))
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Division count"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("divide_num / (D/4)", lambda t: 1 + t, EXPLORE)], ylim=(0, 2.1), ylabel="× D/4", note="more dimensions select the wind subgroup later")
    F.flow("each iteration", [
        ("MGO", "Wind, spores, dual propagation, cryptobiosis", "explore"),
        ("horizontal", "Random pairs crossover; greedy", "exploit"),
        ("vertical", "Blend two dimensions; greedy", "select")])
    F.chips(["Elite Attraction", "Centroid Guidance", "Arithmetic Crossover", "Dormancy Restart"])


def clpo(F):
    F.frame("CL-PO", "Comprehensive-Learning Parrot Optimizer — stagnant parrots learn per dimension", "trigger: no pbest gain for δ = 2 iterations")
    F.landscape(B)
    xi = (-0.6, 0.45)
    F.agent(xi, "explore", "stagnant parrot", (-80, -12))
    pa, pb = (0.1, 0.65), (0.3, 0.2)
    F.agent(pa, "peer", "pbest k₁", (8, -10)); F.agent(pb, "peer", "pbest k₂", (12, -8))
    ex = (pa[0], pb[1])
    F.agent(ex, "ghost", "exemplar", (-70, 20), r=5)
    F.poly([pa, ex], "neutral", 1.2, "3 3", False, False); F.poly([pb, ex], "neutral", 1.2, "3 3", False, False)
    F.note(ex, "x₁ from k₁, x₂ from k₂", (10, -40), MUTED, 11.5)
    F.arrow(xi, lerp(xi, ex, 0.7), "exploit", 2.4, label="x + r(exemplar − x)", loff=(-30, 30))
    xo = (0.75, -0.55)
    F.agent(xo, "select", None)
    F.cloud(xo, 5, 0.08, seed=4, kind="explore", r=3.5)
    F.note(xo, "others: one of PO's four behaviours", (-200, 40), EXPLORE, 11.5)
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Learning probability by rank"); F.panel_label(F.C, "C", "One parrot")
    F.schedule(curves=[("P_c = 0.5(e^{10r} − 1)/(e^{10} − 1)", lambda t: 0.5 * (math.exp(10 * t) - 1) / (math.exp(10) - 1), EXPLOIT)],
               ylim=(0, 0.55), ylabel="P_c", note="x-axis: rank / N (best = 0)")
    F.flow("each parrot", [
        ("sc < 2", "Random PO behaviour (unchanged)", "explore"),
        ("sc ≥ 2", "Learn from peers' personal bests", "exploit"),
        ("then", "Update personal best and sc", "select")])
    F.chips(["Lévy Flight", "Centroid Guidance", "Elite Attraction", "Rank-Ordered Neighbors"])



# ================================================================ batch 7 (open-access list, continued)
def bepso(F):
    F.frame("BEPSO", "Biased Eavesdropping PSO — improving particles call, biased listeners decide", "broadcast mode ↔ 3-subswarm mode every 20 iterations")
    F.landscape(B)
    snd = (-0.2, 0.25)
    F.agent(snd, "select", "caller (improved)", (10, -12))
    F.circle(snd, 0.38, "neutral", "4 4", 0.0)
    F.note(snd, "signal radius", (60, -80), MUTED, 11.5)
    for k, (p, kind, lab) in enumerate([((-0.45, 0.45), "explore", "same group: accept"), ((0.08, 0.5), "exploit", "bias −1: accept"), ((-0.5, 0.0), "escape", "bias +1 from other group…")]):
        F.agent(p, kind, None)
        F.arrow(p, lerp(p, snd, 0.6), kind, 1.6, "4 4")
    F.note((-0.45, 0.45), "accepts a mutated call", (-110, -20), EXPLORE, 11.5)
    F.note((-0.5, 0.0), "refuses → alternative guide", (-40, 34), ESCAPE, 11.5)
    xo = (0.7, -0.55)
    F.agent(xo, "exploit", None)
    F.arrow(xo, lerp(xo, B, 0.6), "exploit", 2.2, label="pbest + guide (PSO)", loff=(-60, 28))
    F.agent(B, "best", "gbest", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Coefficients"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("inertia (sigmoid)", lambda t: (0.99 - 0.79 / (1 + math.exp(-5 * (2 * t - 1)))), EXPLORE), ("c₁ / 2.5", lambda t: (2.5 - 2 * t) / 2.5, EXPLOIT, "6 4"), ("c₂ / 2.5", lambda t: (0.5 + 2 * t) / 2.5, ESCAPE, "2 3")],
               ylim=(0, 1.05), ylabel="relative", note="last 10 %: plain gbest PSO")
    F.flow("each iteration", [
        ("move", "PSO step toward pbest and guide; evaluate all", "exploit"),
        ("broadcast", "Improved particles send calls to ≤ n/8 nearby", "explore"),
        ("listen", "Accept by group and bias, else alternative guide", "select")])
    F.chips(["Elite Attraction", "Multi-Population", "Binomial Crossover Mask", "Arithmetic Crossover"])


def ahpso(F):
    F.frame("AHPSO", "Altruistic Heterogeneous PSO — inactive particles borrow energy", "active iff E_c ≥ E_a")
    F.landscape(B)
    xi = (-0.6, 0.45)
    F.agent(xi, "escape", "inactive", (-50, -12))
    lend = [(-0.1, 0.65), (0.1, 0.3), (-0.3, 0.1)]
    for p in lend:
        F.agent(p, "peer", None, r=5)
        F.arrow(p, lerp(p, xi, 0.6), "neutral", 1.2, "3 3")
    F.note((-0.1, 0.65), "lenders give (E_a − E_c)/α", (10, -14), MUTED, 11.5)
    alt = (0.25, -0.05)
    F.agent(alt, "select", "most altruistic pbest", (10, 18))
    F.arrow(xi, lerp(xi, alt, 0.7), "select", 2.4, label="borrower now active", loff=(-40, 34))
    xa = (0.72, -0.55)
    F.agent(xa, "exploit", None)
    F.arrow(xa, lerp(xa, B, 0.6), "exploit", 2.2, label="active: PSO", loff=(-20, 28))
    F.agent(B, "best", "gbest", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Coefficients"); F.panel_label(F.C, "C", "One particle")
    F.schedule(curves=[("inertia (sigmoid)", lambda t: (0.99 - 0.79 / (1 + math.exp(-5 * (2 * t - 1)))), EXPLORE), ("c₁ / 2.5", lambda t: (2.5 - 2 * t) / 2.5, EXPLOIT, "6 4"), ("c₂ / 2.5", lambda t: (0.5 + 2 * t) / 2.5, ESCAPE, "2 3")],
               ylim=(0, 1.05), ylabel="relative", note="energies redrawn every iteration")
    F.flow("each particle", [
        ("active", "Standard PSO step", "exploit"),
        ("φ < β", "Follow the least altruistic pbest", "explore"),
        ("borrow", "Most altruistic pbest, or lenders' mean (damped)", "select")])
    F.chips(["Elite Attraction", "Centroid Guidance", "Energy-Factor Switching", "Rank-Ordered Neighbors"])


def mscpo(F):
    F.frame("MSCPO", "Multi-Strategy Enhanced Crested Porcupine — three defences rebuilt", "KCOL start · APO-DME · ADDP · odour · PDAP")
    F.landscape(B)
    xi = (-0.6, 0.5)
    F.agent(xi, "explore", "porcupine", (-50, -12))
    a, b = (-0.2, 0.75), (0.15, 0.55)
    F.agent(a, "ghost", "x_r1", (8, -10), r=4); F.agent(b, "ghost", "x_r2", (8, 18), r=4)
    F.arrow(xi, add(xi, sub(b, a), 1.2), "explore", 2.2, label="sight: ε or Lévy·(x_r1 − x_r2)", loff=(-60, 30))
    xs = (0.1, -0.15)
    F.agent(xs, "select", None)
    F.arrow(xs, lerp(xs, B, 0.5), "select", 1.8, "4 4", label="sound: + F(x_best − x)", loff=(-40, 28))
    xp = (0.75, -0.6)
    F.agent(xp, "exploit", None)
    pp = (0.45, -0.75)
    F.agent(pp, "peer", "peer P", (-40, 18))
    F.arrow(xp, lerp(xp, pp, 0.8), "exploit", 2.0, label="attack: η(P − I·x)", loff=(10, -16))
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "PDAP step factor"); F.panel_label(F.C, "C", "One porcupine")
    F.schedule(curves=[("η = sin 2πu + cos 2πu", lambda t: (math.sin(2 * math.pi * t) + math.cos(2 * math.pi * t) + 2) / 4, EXPLOIT)],
               ylim=(0, 1.05), ylabel="(η + 2) / 4", note="η ∈ [−2, 2]")
    F.flow("each porcupine", [
        ("1st / 2nd", "APO-DME or ADDP difference steps", "explore"),
        ("3rd", "Odour defence (CPO, unchanged)", "select"),
        ("4th", "PDAP peer-relative periodic step", "exploit")])
    F.chips(["Chaotic Map", "Lévy Flight", "Differential Vector", "Trigonometric Wave"])


def bea(F):
    F.frame("BEA", "Bacterial Evolutionary Algorithm — segment mutation and gene transfer", "N_c = 2 clones · N_seg = min(10, D) · 2 transfers per epoch")
    F.landscape(B)
    x = (-0.55, 0.4)
    F.agent(x, "explore", "bacterium", (-40, 28))
    c1, c2 = (-0.55, -0.1), (0.05, 0.4)
    F.agent(c1, "ghost", "clone: x₂ redrawn", (10, 18), r=4); F.agent(c2, "ghost", "clone: x₁ redrawn", (8, -12), r=4)
    F.arrow(x, c1, "neutral", 1.4, "3 3"); F.arrow(x, c2, "explore", 2.2, label="best clone kept if better", loff=(-40, -18))
    w = (0.75, -0.6)
    F.agent(w, "escape", "worse half", (-30, 26))
    d = (0.0, -0.5)
    F.agent(d, "select", "donor (better half)", (-60, 24))
    F.arrow(d, (0.66, -0.6), "select", 2.4, "5 4", label="copy a block of 0.2·D genes", loff=(-10, -14))
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Evaluations per epoch"); F.panel_label(F.C, "C", "One epoch")
    F.schedule(bars=(["mutation", "transfer"], [0.86, 0.14], "explore"), ylim=(0, 1), ylabel="share of evaluations", note="N = 30, D = 10")
    F.flow("each epoch", [
        ("segment s", "N_c clones redraw segment s; keep best if better", "explore"),
        ("repeat", "for all N_seg segments", "neutral"),
        ("transfer", "worse half receives a block from the better half", "escape")])
    F.chips(["Coordinate Subspace Sampling", "Greedy Selection", "Family Recombination", "Fitter-Pool Targeting"])


def choa(F):
    F.frame("ChOA", "Chimp Optimization — four role leaders, role-specific schedules", "x ← mean_k(L_k − A_k·|C_k·L_k − m·x|)")
    F.landscape(B)
    L = [(B, "attacker"), ((0.2, 0.15), "barrier"), ((0.65, 0.2), "chaser"), ((0.5, -0.55), "driver")]
    for p, lab in L[1:]:
        F.agent(p, "peer", lab, (10, -10))
    F.agent(B, "best", "attacker", (16, 24))
    x = (-0.55, 0.45)
    F.agent(x, "explore", "chimp", (-50, -12))
    m = (sum(p[0] for p, _ in L) / 4, sum(p[1] for p, _ in L) / 4)
    for p, _ in L:
        F.arrow(x, lerp(x, p, 0.35), "neutral", 1.2, "3 3", shorten=4)
    F.agent(m, "ghost", "mean of four points", (10, 22), r=5)
    F.arrow(x, m, "exploit", 2.6, label="unconditional move", loff=(-60, -16))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Role coefficients"); F.panel_label(F.C, "C", "One chimp")
    F.schedule(curves=[("C1 (attacker, barrier)", lambda t: (1.95 - 2 * t ** (1 / 3) + 0.05) / 2.55, EXPLORE),
                       ("C1 (chaser, driver)", lambda t: (2.5 - 2 * t ** 3 + 0.05) / 2.55, EXPLOIT, "6 4"),
                       ("f = 2 − 2t", lambda t: (2 - 2 * t) / 2, ESCAPE, "2 3")], ylim=(0, 1.05), ylabel="relative", note="A = f·C1·(2r − 1)")
    F.flow("each chimp", [
        ("leaders", "four best-ever positions", "select"),
        ("points", "L_k − A_k·|C_k·L_k − m·x| for k = 1…4", "explore"),
        ("move", "mean of the four, accepted unconditionally", "exploit")])
    F.chips(["Elite Attraction", "Chaotic Map", "Adaptive Decay Radius", "Dual-Leader Guidance"])


def coyote(F):
    F.frame("COA", "Coyote Optimization — packs, alpha and cultural tendency", "x + r₁(α − x_rc1) + r₂(cult − x_rc2) · one pup per pack")
    F.landscape(B)
    pack = [(-0.65, 0.5), (-0.35, 0.65), (-0.2, 0.3), (-0.55, 0.15), (-0.05, 0.55)]
    for p in pack:
        F.agent(p, "ghost", None, r=4.5)
    F.circle((-0.36, 0.43), 0.42, "neutral", "4 4", 0.03)
    F.note((-0.36, 0.43), "pack of 5", (-40, -90), MUTED, 11.5)
    al = (-0.2, 0.3); F.agent(al, "select", "alpha", (10, 18))
    cu = (-0.36, 0.48); F.agent(cu, "peer", "median", (-60, -10), r=5)
    x = (-0.65, 0.5)
    F.agent(x, "explore", None)
    F.arrow(x, (-0.15, 0.05), "explore", 2.4, label="social step", loff=(-80, 30))
    pup = (0.25, 0.05)
    F.agent(pup, "escape", "pup → replaces worst", (10, -14))
    F.arrow((-0.05, 0.55), pup, "escape", 1.4, "3 3"); F.arrow((-0.35, 0.65), pup, "escape", 1.4, "3 3")
    other = (0.7, -0.45)
    F.circle(other, 0.25, "neutral", "4 4", 0.03); F.agent(other, "exploit", "another pack", (-40, 40))
    F.arrow((-0.55, 0.15), lerp((-0.55, 0.15), other, 0.85), "neutral", 1.2, "2 4", curve=0.2, label="exchange (p = 0.125)", loff=(-20, 24))
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Probabilities"); F.panel_label(F.C, "C", "One pack")
    F.schedule(bars=(["scatter 1/D", "parent 1", "parent 2"], [0.1, 0.45, 0.45], "escape"), ylim=(0, 1), ylabel="pup gene source", note="D = 10; two genes forced")
    F.flow("each pack", [
        ("social", "every coyote: alpha and median pull, greedy", "explore"),
        ("pup", "two parents + scatter; replaces worst if better", "escape"),
        ("age", "ages break ties for the worst", "neutral")])
    F.chips(["Multi-Population", "Differential Vector", "Centroid Guidance", "Family Recombination"])


def cvo(F):
    F.frame("CVO", "Corona Virus Optimization — carriers infect R₀ hosts each", "λ = ρ·(I/P)·(ub − lb) · pool reset on improvement")
    F.landscape(B)
    car = [(0.25, -0.05), (0.55, 0.05), (0.3, -0.4)]
    for k, p in enumerate(car):
        F.agent(p, "select", "carrier" if k == 0 else None, (-60, -12))
        F.circle(p, 0.16, "explore", "4 4", 0.05)
    F.cloud((0.25, -0.05), 5, 0.12, seed=3, kind="ghost", r=3.5)
    F.note((0.25, -0.05), "R₀ = 5 infections", (-140, 50), EXPLORE, 11.5)
    x = (-0.6, 0.5)
    F.agent(x, "neutral", "not infected", (-40, -14))
    F.note(x, "worse than carrier → dropped", (-40, 18), MUTED, 11.5)
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Spread radius vs pool size"); F.panel_label(F.C, "C", "One epoch")
    F.schedule(curves=[("λ / (ub − lb)", lambda t: 0.1 * t, EXPLORE)], ylim=(0, 0.11), ylabel="λ / span", note="x-axis: pool fill I/P")
    F.flow("each epoch", [
        ("spread", "carrier ⌊k/R₀⌋ → Gaussian candidate", "explore"),
        ("infect", "keep if no worse than its carrier", "select"),
        ("pool", "replace if best improved, else append; cut to 4N", "exploit")])
    F.chips(["Gaussian Perturbation", "Elitist Merge Selection", "Fitter-Pool Targeting", "Adaptive Decay Radius"])


def beluga(F):
    F.frame("BWO", "Beluga Whale Optimization — swim, hunt or fall", "B_f = B₀(1 − t/2) · W_f = 0.1 − 0.05t")
    F.landscape(B)
    x = (-0.55, 0.45)
    F.agent(x, "explore", "whale", (-50, -12))
    F.poly([x, (-0.3, 0.62), (-0.1, 0.45), (0.05, 0.6)], "explore", 2.0)
    F.note((-0.1, 0.6), "pair swim: sin / cos (B_f > 0.5)", (-60, -24), EXPLORE, 11.5)
    xe = (0.15, 0.1)
    F.agent(xe, "exploit", None)
    F.levy_path(xe, n=6, scale=0.06, seed=4, bias=(0.03, -0.03))
    F.note(xe, "Lévy hunt toward best", (14, 20), EXPLOIT, 11.5)
    xf = (0.75, 0.55)
    F.agent(xf, "escape", "whale fall", (-30, -14))
    F.arrow(xf, (0.7, -0.15), "escape", 2.0, "5 4", label="r₅x − r₆x_r + r₇X_step", loff=(-170, 0))
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Branch probabilities"); F.panel_label(F.C, "C", "One whale")
    F.schedule(curves=[("P(explore) = P(B_f > 0.5)", lambda t: max(0.0, 1 - 0.5 / (1 - 0.5 * t)), EXPLORE),
                       ("P(fall) = P(B_f ≤ W_f)", lambda t: (0.1 - 0.05 * t) / (1 - 0.5 * t), ESCAPE, "2 3")], ylim=(0, 0.55), ylabel="probability")
    F.flow("each whale", [
        ("B_f > 0.5", "paired swimming (exploration)", "explore"),
        ("W_f < B_f ≤ 0.5", "Lévy hunting toward the best", "exploit"),
        ("B_f ≤ W_f", "whale fall; greedy acceptance throughout", "escape")])
    F.chips(["Trigonometric Wave", "Lévy Flight", "Elite Attraction", "Regeneration Restart"])


def aoa_arch(F):
    F.frame("AOA", "Archimedes Optimization (physics) — collisions, then equilibrium", "TF = exp(t − 1) · d = exp(1 − t) − t")
    F.landscape(B)
    x = (-0.55, 0.45); xr = (0.05, 0.65)
    F.agent(x, "explore", "object", (-50, -12)); F.agent(xr, "ghost", "random object", (8, -10), r=4)
    F.arrow(x, lerp(x, xr, 0.6), "explore", 2.2, label="TF < 0.4: 2r·a·(x_rand − x)·d", loff=(-60, 30))
    xo = (0.75, -0.55)
    F.agent(xo, "exploit", None)
    F.arrow(xo, lerp(xo, B, 0.75), "exploit", 2.2, label="x_best ± 6r·a·(T·x_best − x)·d", loff=(-140, 30))
    F.circle(B, 0.2, "exploit", "4 4", 0.05)
    F.agent(B, "best", "best object", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Transfer and density factors"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("TF", lambda t: math.exp(t - 1), EXPLOIT), ("d / e", lambda t: (math.exp(1 - t) - t) / math.e, EXPLORE, "6 4")],
               hlines=[(0.4, "explore ↔ exploit (collision switch at 0.45)", "neutral")], ylim=(0, 1.05), ylabel="value")
    F.flow("each iteration", [
        ("attributes", "density and volume drift toward the best's", "select"),
        ("acceleration", "from a random object or the best; normalise to [0.1, 0.9]", "neutral"),
        ("move", "explore or exploit by TF; greedy", "exploit")])
    F.chips(["Elite Attraction", "Adaptive Decay Radius", "Phase-Free Random Switching", "Greedy Selection"])


def aca(F):
    F.frame("ACA", "Andean Condor Algorithm — rank decides circling or soaring", "DP = 0.5 · role flip PC = 0.2")
    F.landscape(B)
    xi = (0.05, -0.5)
    F.agent(xi, "exploit", "better half", (-70, -14))
    F.arrow(xi, (0.18, -0.5), "exploit", 2.0, shorten=2); F.arrow(xi, (0.05, -0.62), "exploit", 2.0, shorten=2)
    F.note(xi, "one coordinate ± small step", (-40, 32), EXPLOIT, 11.5)
    xe = (-0.55, 0.45)
    F.agent(xe, "explore", "worse half", (-50, -14))
    F.agent((-0.55, -0.35), "ghost", None, r=4); F.agent((0.35, 0.45), "ghost", None, r=4)
    F.arrow(xe, (-0.55, -0.3), "explore", 1.6, "4 4", label="redraw ⌊D/2⌋ coords", loff=(10, 0))
    F.arrow(xe, (0.3, 0.45), "explore", 1.6, "4 4")
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Intensification step sizes"); F.panel_label(F.C, "C", "One condor")
    F.schedule(bars=(["0.3·U(lb,ub)", "0.1·U(lb,ub)", "U(−1,1)", "U(±0.05)"], [1.0, 0.33, 0.1, 0.005], "exploit"),
               ylim=(0, 1), ylabel="relative size", note="bounds ±10")
    F.flow("each condor", [
        ("rank", "rank/N < 0.5 → intensify, else explore", "select"),
        ("flip", "swap role with probability 0.2", "neutral"),
        ("move", "keep if not worse", "exploit")])
    F.chips(["Coordinate Subspace Sampling", "Rank-Ordered Neighbors", "Hyper-Heuristic Switching", "Greedy Selection"])


def gwo(F):
    F.frame("GWO", "Grey Wolf Optimizer — three leaders, shrinking encirclement", "x ← (Xα + Xβ + Xδ)/3 · a: 2 → 0")
    F.landscape(B)
    Ls = [(B, "alpha"), ((0.15, 0.2), "beta"), ((0.6, 0.25), "delta")]
    for p, lab in Ls[1:]:
        F.agent(p, "peer", lab, (10, -10))
    F.agent(B, "best", "alpha", (16, 24))
    x = (-0.55, 0.45)
    F.agent(x, "explore", "wolf", (-40, -12))
    pts = [lerp(x, p, 0.75) for p, _ in Ls]
    for q in pts:
        F.arrow(x, q, "neutral", 1.2, "3 3", shorten=4)
    m = (sum(q[0] for q in pts) / 3, sum(q[1] for q in pts) / 3)
    F.agent(m, "ghost", "mean of the three points", (-60, 26), r=5)
    F.arrow(x, m, "exploit", 2.6, label="unconditional", loff=(-60, -16))
    F.circle(B, 0.22, "exploit", "4 4", 0.04)
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Step coefficient"); F.panel_label(F.C, "C", "One wolf")
    F.schedule(curves=[("a = 2(1 − t/T)", lambda t: (2 - 2 * t) / 2, EXPLORE), ("|A| ≥ 1 possible", lambda t: 1.0 if t < 0.5 else 0.0, ESCAPE, "2 3")],
               hlines=[(0.5, "a = 1: exploit only after", "neutral")], ylim=(0, 1.05), ylabel="a / 2")
    F.flow("each wolf", [
        ("leaders", "three best positions so far", "select"),
        ("points", "X_k = L_k − A·|C·L_k − x| per coordinate", "explore"),
        ("move", "mean of the three, unconditional", "exploit")])
    F.chips(["Elite Attraction", "Adaptive Decay Radius", "Dual-Leader Guidance"])


def woa(F):
    F.frame("WOA", "Whale Optimization — encircle or spiral", "p < 0.5: encircle (|A| < 1 best, else random) · p ≥ 0.5: spiral")
    F.landscape(B)
    x = (-0.6, 0.5)
    F.agent(x, "explore", "whale", (-40, -12))
    xr = (0.1, 0.65)
    F.agent(xr, "ghost", "random whale", (10, -12), r=4)
    F.arrow(x, lerp(x, xr, 0.8), "explore", 2.0, "5 4", label="|A| ≥ 1", loff=(-20, -14))
    xs = (0.78, -0.55)
    F.agent(xs, "exploit", "whale", (10, 24))
    spiral = [(B[0] + (xs[0] - B[0]) * math.exp(-0.5 * k / 8) * math.cos(k * 0.55), B[1] + (xs[1] - B[1]) * math.exp(-0.5 * k / 8) * math.cos(k * 0.55) + 0.18 * math.exp(-0.5 * k / 8) * math.sin(k * 0.55)) for k in range(0, 24)]
    F.poly(spiral, "exploit", 2.0)
    F.note(xs, "log spiral e^{l}·cos 2πl", (-150, -20), EXPLOIT, 11.5)
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Move probabilities"); F.panel_label(F.C, "C", "One whale")
    F.schedule(curves=[("P(random whale)", lambda t: 0.5 * max(0.0, 1 - 1 / max(1e-9, 2 - 2 * t)), EXPLORE), ("P(spiral)", lambda t: 0.5, EXPLOIT, "6 4")], ylim=(0, 0.55), ylabel="probability")
    F.flow("each whale", [
        ("draw", "A, C, l, p per whale", "neutral"),
        ("p < 0.5", "encircle the best (|A| < 1) or a random whale", "explore"),
        ("p ≥ 0.5", "spiral around the best; unconditional", "exploit")])
    F.chips(["Spiral Path", "Elite Attraction", "Phase-Free Random Switching", "Adaptive Decay Radius"])


def ssa(F):
    F.frame("SSA", "Salp Swarm — leaders sample around the food, followers average", "c₁ = 2·exp(−(4t/T)²)")
    F.landscape(B)
    chain = [(0.25, -0.05), (0.0, 0.1), (-0.2, 0.3), (-0.4, 0.45), (-0.6, 0.55), (-0.78, 0.6)]
    F.poly(chain, "neutral", 1.6, "3 3")
    for k, p in enumerate(chain):
        F.agent(p, "explore" if k < 2 else "exploit", "leaders" if k == 0 else ("followers" if k == 3 else None), (10, -14) if k == 0 else (-20, -16), r=5)
    F.poly([(B[0] - 0.22, B[1] - 0.22), (B[0] + 0.22, B[1] - 0.22), (B[0] + 0.22, B[1] + 0.22), (B[0] - 0.22, B[1] + 0.22), (B[0] - 0.22, B[1] - 0.22)], "explore", 1.4, "4 4", smooth=False, arrow=False)
    F.note((B[0] + 0.22, B[1] + 0.22), "F ± c₁·((ub − lb)c₂ + lb)", (-60, -14), EXPLORE, 11.5)
    F.arrow(chain[3], lerp(chain[3], chain[2], 0.5), "exploit", 2.2, label="midpoint with predecessor", loff=(-90, 28))
    F.agent(B, "best", "food", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Leader box size"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("c₁ / 2", lambda t: math.exp(-(4 * t) ** 2), EXPLORE)], ylim=(0, 1.05), ylabel="c₁ / 2", note="half-size by t ≈ 0.21")
    F.flow("each iteration", [
        ("leaders", "first half: sample around F", "explore"),
        ("followers", "x_i ← (x_i + x_{i−1})/2", "exploit"),
        ("food", "update F; all moves unconditional", "select")])
    F.chips(["Elite Attraction", "Ring Topology", "Adaptive Decay Radius"])


def sma(F):
    F.frame("SMA", "Slime Mould — fitness weights, approach or contract", "r < p = tanh|f − DF|: X_b + vb(W·X_A − X_B) · else vc·x")
    F.landscape(B)
    x = (-0.55, 0.45)
    F.agent(x, "explore", "poor agent (p high)", (-70, -14))
    xa, xb = (0.2, 0.6), (0.55, 0.35)
    F.agent(xa, "ghost", "X_A", (8, -10), r=4); F.agent(xb, "ghost", "X_B", (8, -10), r=4)
    tgt = (B[0] - 0.12, B[1] + 0.12)
    F.arrow(x, tgt, "explore", 2.4, label="around X_b by W·X_A − X_B", loff=(-40, 30))
    xg = (0.7, -0.6)
    F.agent(xg, "exploit", "good agent (p low)", (-120, 22))
    O = (0.0, 0.0)
    F.agent(O, "neutral", "origin", (8, 18), r=3.5)
    F.arrow(xg, lerp(xg, O, 0.6), "escape", 1.8, "5 4", label="x ← vc·x (toward 0)", loff=(-20, -14))
    F.agent(B, "best", "X_b", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Oscillation ranges"); F.panel_label(F.C, "C", "One agent")
    F.schedule(curves=[("a = artanh(1 − t/T) (clipped)", lambda t: min(3.0, math.atanh(max(-0.999999, min(0.999999, 1 - t)))) / 3, EXPLORE),
                       ("b = 1 − t/T", lambda t: (1 - t) / 3, EXPLOIT, "6 4")], ylim=(0, 1.05), ylabel="range / 3")
    F.flow("each agent", [
        ("relocate", "with probability 0.03: random position", "escape"),
        ("weights", "W > 1 better half, W < 1 worse half", "select"),
        ("move", "per coordinate: approach X_b or scale by vc", "explore")])
    F.chips(["Rank-Ordered Neighbors", "Differential Vector", "Elite Attraction", "Regeneration Restart"])


def hho(F):
    F.frame("HHO", "Harris Hawks — escaping energy picks the tactic", "E = 2(1 − t/T)(2r − 1)")
    F.landscape(B)
    x = (-0.6, 0.5)
    F.agent(x, "explore", "|E| ≥ 1: perch", (-40, -14))
    F.agent((0.1, 0.65), "ghost", "random hawk", (10, -12), r=4)
    F.arrow(x, (0.05, 0.6), "explore", 1.8, "5 4")
    xs = (0.75, 0.25)
    F.agent(xs, "exploit", "soft besiege", (-96, -14))
    F.arrow(xs, lerp(xs, B, 0.7), "exploit", 2.2)
    xh = (0.65, -0.6)
    F.agent(xh, "escape", "dives: Y, then Y + S·Lévy", (-150, 24))
    F.levy_path(lerp(xh, B, 0.5), n=5, scale=0.05, seed=3, bias=(-0.02, 0.03))
    F.arrow(xh, lerp(xh, B, 0.5), "escape", 1.8, "3 3")
    F.circle(B, 0.15, "exploit", "4 4", 0.05)
    F.agent(B, "best", "rabbit", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Tactic probabilities"); F.panel_label(F.C, "C", "One hawk")
    F.schedule(curves=[("P(|E| ≥ 1)", lambda t: max(0.0, 1 - 1 / max(1e-9, 2 - 2 * t)), EXPLORE), ("P(|E| < 0.5)", lambda t: min(1.0, 0.5 / max(1e-9, 2 - 2 * t)), ESCAPE, "6 4")], ylim=(0, 1.05), ylabel="probability")
    F.flow("each hawk", [
        ("|E| ≥ 1", "perch: random hawk or rabbit − flock mean", "explore"),
        ("|E| < 1, r ≥ 0.5", "soft or hard besiege, unconditional", "exploit"),
        ("|E| < 1, r < 0.5", "rapid dives; keep the first improvement", "escape")])
    F.chips(["Energy-Factor Switching", "Lévy Flight", "Elite Attraction", "Centroid Guidance"])


def hgs(F):
    F.frame("HGS", "Hunger Games Search — hunger-weighted approach", "x = W₁·X_b ± R·W₂·|X_b − x| · R ~ U(−s, s)")
    F.landscape(B)
    x = (-0.55, 0.45)
    F.agent(x, "explore", "hungry agent", (-60, -14))
    F.arrow(x, (B[0] - 0.1, B[1] + 0.15), "explore", 2.4, label="W₂ large: wide range", loff=(-40, 30))
    x2 = (0.7, -0.5)
    F.agent(x2, "exploit", "well-fed agent", (-110, 24))
    F.arrow(x2, lerp(x2, B, 0.8), "exploit", 2.0)
    F.circle(B, 0.2, "explore", "4 4", 0.04)
    x3 = (0.75, 0.6)
    F.agent(x3, "escape", "p = 0.03: x·(1 + N(0,1))", (-170, -14))
    F.arrow(x3, (0.5, 0.42), "escape", 1.6, "4 4")
    F.agent(B, "best", "X_b (best pool)", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Shrink factor"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("s = 2(1 − t/T)", lambda t: (2 - 2 * t) / 2, EXPLORE)], ylim=(0, 1.05), ylabel="s / 2")
    F.flow("each iteration", [
        ("hunger", "H grows with the fitness gap; 0 at the best", "select"),
        ("weights", "W₁ (p = 0.03), W₂ from H / ΣH", "neutral"),
        ("move", "W₁·X_b ± R·W₂·|X_b − x|, unconditional", "explore")])
    F.chips(["Elite Attraction", "Adaptive Decay Radius", "Gaussian Perturbation", "Risk-Gated Switching"])


def mpa(F):
    F.frame("MPA", "Marine Predators — Brownian, then Lévy, around the elite", "three stages by t/T · marine memory · FADs (p = 0.2)")
    F.landscape(B)
    x = (-0.6, 0.5)
    F.agent(x, "explore", "prey, stage 1", (-40, -14))
    F.levy_path(x, n=7, scale=0.03, seed=2, bias=(0.03, -0.01))
    F.note(x, "Brownian steps R_B", (-10, 26), EXPLORE, 11.5)
    x2 = (0.75, 0.45)
    F.agent(x2, "exploit", "stage 3", (-50, -14))
    F.levy_path(B, n=6, scale=0.05, seed=5, bias=(0.02, 0.02))
    F.arrow(x2, lerp(x2, B, 0.75), "exploit", 2.2, label="Elite + P·CF·R_L(R_L·Elite − x)", loff=(-180, 24))
    x3 = (0.7, -0.6)
    F.agent(x3, "escape", "FADs jump", (-70, 24))
    F.arrow(x3, (0.15, -0.55), "escape", 1.8, "5 4")
    F.agent(B, "best", "elite", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Stages and step control"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("CF = (1 − t/T)^(2t/T)", lambda t: (1 - t) ** (2 * t), EXPLOIT)], hlines=[(1 / 3, "stage 1 | 2 | 3 at t/T = 1/3, 2/3", "neutral")], ylim=(0, 1.05), ylabel="CF")
    F.flow("each iteration", [
        ("move", "stage-dependent Brownian or Lévy step", "explore"),
        ("memory", "keep the better of old and new", "select"),
        ("FADs", "random jump or difference move, greedy", "escape")])
    F.chips(["Brownian Motion", "Lévy Flight", "Elite Attraction", "Greedy Selection"])


def avoa(F):
    F.frame("AVOA", "African Vultures — satiation picks search, circling or competition", "F = P₁(2r − 1) · R = BV₁ (0.8) or BV₂ (0.2)")
    F.landscape(B)
    bv2 = (0.55, 0.2)
    F.agent(bv2, "peer", "BV₂", (10, -12))
    x = (-0.6, 0.5)
    F.agent(x, "explore", "|F| ≥ 1: search", (-40, -14))
    F.arrow(x, (-0.1, 0.3), "explore", 2.0, "5 4")
    xs = (0.75, -0.55)
    F.agent(xs, "exploit", "0.5 ≤ |F| < 1: circle", (-150, 24))
    F.circle(B, 0.28, "exploit", "4 4", 0.04)
    xc = (0.1, -0.35)
    F.agent(xc, "escape", "|F| < 0.5: compete", (-120, 22))
    F.arrow(xc, lerp(xc, B, 0.6), "escape", 2.0)
    F.arrow(xc, lerp(xc, bv2, 0.5), "escape", 1.4, "3 3")
    F.agent(B, "best", "BV₁", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Satiation envelope"); F.panel_label(F.C, "C", "One vulture")
    F.schedule(curves=[("(2·0.5 + 1)(1 − t/T)", lambda t: 2 * (1 - t) / 2, EXPLORE), ("disturbance envelope |a|/2", lambda t: abs(2 * (math.sin(math.pi * t / 2) ** 2.5 + math.cos(math.pi * t / 2) - 1)) / 2, ESCAPE, "6 4")],
               hlines=[(0.5, "|F| = 1", "neutral")], ylim=(0, 1.05), ylabel="P₁ / 2")
    F.flow("each vulture", [
        ("leader", "BV₁ with p = 0.8, else BV₂", "select"),
        ("|F| ≥ 1", "search around the leader", "explore"),
        ("|F| < 1", "circle, spiral or compete; unconditional", "exploit")])
    F.chips(["Dual-Leader Guidance", "Energy-Factor Switching", "Lévy Flight", "Spiral Path"])


def gto(F):
    F.frame("GTO", "Gorilla Troops — migrate, follow the silverback, or compete", "two greedy phases · a = (cos 2r + 1)(1 − t/T) · W = 0.8")
    F.landscape(B)
    x = (-0.6, 0.5)
    F.agent(x, "explore", "gorilla", (-40, -14))
    F.agent((-0.7, -0.55), "ghost", "migration (p = 0.03)", (10, 18), r=4)
    F.arrow(x, (-0.68, -0.5), "explore", 1.6, "4 4")
    F.agent((0.25, 0.65), "ghost", "other gorilla", (10, -10), r=4)
    F.arrow(x, (0.18, 0.62), "explore", 1.8)
    xf = (0.75, 0.35)
    F.agent(xf, "exploit", "a ≥ W: follow", (-30, -14))
    F.arrow(xf, lerp(xf, B, 0.6), "exploit", 2.2)
    xc = (0.7, -0.6)
    F.agent(xc, "escape", "a < W: compete, β·h", (-140, 24))
    F.cloud(B, 7, 0.12, seed=4, kind="ghost", r=3)
    F.arrow(xc, lerp(xc, B, 0.7), "escape", 1.8, "5 4")
    F.agent(B, "best", "silverback", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Control value a"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("a at cos 2r = 1", lambda t: (2 - 2 * t) / 2, EXPLORE), ("a at cos 2r = −0.42 (r = 1)", lambda t: (math.cos(2) + 1) * (1 - t) / 2, ESCAPE, "6 4")],
               hlines=[(0.4, "W = 0.8", "neutral")], ylim=(0, 1.05), ylabel="a / 2")
    F.flow("each iteration", [
        ("explore", "migrate, approach a gorilla, or move vs the troop", "explore"),
        ("greedy", "keep candidates that improve", "select"),
        ("exploit", "follow (a ≥ W) or compete; greedy", "exploit")])
    F.chips(["Elite Attraction", "Differential Vector", "Gaussian Perturbation", "Greedy Selection"])


def poa(F):
    F.frame("POA", "Pelican Optimization — dive at a random prey, then beat the water", "phase 2 step R(1 − t/T)(2r − 1)·x, R = 0.2")
    F.landscape(B)
    prey = (-0.3, -0.5)
    F.agent(prey, "ghost", "random prey p", (10, 18), r=5)
    x = (0.6, 0.5)
    F.agent(x, "explore", "pelican (F_p < F_i)", (-50, -14))
    F.arrow(x, lerp(x, prey, 0.6), "explore", 2.2, label="x + r(p − I·x)", loff=(10, 0))
    x2 = (-0.5, 0.3)
    F.agent(x2, "neutral", "pelican (F_p ≥ F_i)", (-60, 26))
    F.arrow(x2, (-0.62, 0.62), "neutral", 1.6, "4 4", label="away from p", loff=(10, 0))
    F.circle((0.42, -0.18), 0.12, "exploit", "4 4", 0.05)
    F.agent(B, "best", "best", (16, 24))
    F.note(B, "phase 2: local box ∝ |x|", (-40, 44), EXPLOIT, 11.5)
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Phase-2 radius"); F.panel_label(F.C, "C", "One pelican")
    F.schedule(curves=[("R(1 − t/T) / R", lambda t: 1 - t, EXPLOIT)], ylim=(0, 1.05), ylabel="relative radius")
    F.flow("each pelican", [
        ("prey", "a random position, evaluated once per iteration", "neutral"),
        ("phase 1", "toward p if better, else away; greedy", "explore"),
        ("phase 2", "x + R(1 − t/T)(2r − 1)·x; greedy", "exploit")])
    F.chips(["Greedy Selection", "Adaptive Decay Radius"])


def tso(F):
    F.frame("TSO", "Tuna Swarm — spiral behind the school or parabola round the prey", "z = 0.05 regenerate · spiral or parabola with p = 0.5")
    F.landscape(B)
    chain = [(-0.7, 0.55), (-0.45, 0.4), (-0.2, 0.3)]
    for k, p in enumerate(chain):
        F.agent(p, "explore", "school" if k == 0 else None, (-30, -14), r=5)
    F.poly(chain, "neutral", 1.4, "3 3", smooth=False, arrow=False)
    R0 = (0.1, 0.7)
    F.agent(R0, "ghost", "random reference (early)", (10, -10), r=4)
    F.arrow(chain[2], lerp(chain[2], R0, 0.7), "explore", 1.8, "5 4")
    spiral = [(B[0] + 0.35 * math.exp(-0.12 * k) * math.cos(0.6 * k), B[1] + 0.25 * math.exp(-0.12 * k) * math.sin(0.6 * k)) for k in range(22)]
    F.poly(spiral, "exploit", 1.8)
    xp = (0.78, -0.6)
    F.agent(xp, "exploit", "parabolic", (-80, 24))
    F.arrow(xp, lerp(xp, B, 0.8), "exploit", 2.0)
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Weights and reference"); F.panel_label(F.C, "C", "One tuna")
    F.schedule(curves=[("α₁ (a = 0.7)", lambda t: 0.7 + 0.3 * t, EXPLOIT), ("α₂", lambda t: 0.3 - 0.3 * t, EXPLORE, "6 4"), ("P(random reference) = 1 − t/T", lambda t: 1 - t, ESCAPE, "2 3")], ylim=(0, 1.05), ylabel="value")
    F.flow("each tuna", [
        ("z = 0.05", "regenerate at random", "escape"),
        ("spiral", "α₁R + β(R − x) + α₂·x_prev", "explore"),
        ("parabola", "around the best, or TF·p²·x; unconditional", "exploit")])
    F.chips(["Spiral Path", "Elite Attraction", "Ring Topology", "Regeneration Restart"])


def rbmo(F):
    F.frame("RBMO", "Red-billed Blue Magpie — party means, then a Gaussian attack", "party of 2–5 or 10–N · food storage after each phase")
    F.landscape(B)
    party = [(-0.5, 0.2), (-0.3, 0.45), (-0.1, 0.25), (-0.35, 0.05)]
    for p in party:
        F.agent(p, "ghost", None, r=4)
    m = (sum(p[0] for p in party) / 4, sum(p[1] for p in party) / 4)
    F.circle(m, 0.3, "neutral", "4 4", 0.03)
    F.agent(m, "peer", "party mean", (10, -12), r=5)
    xr = (-0.75, 0.65)
    F.agent(xr, "ghost", "x_R1", (10, -10), r=4)
    x = (-0.7, -0.35)
    F.agent(x, "explore", "magpie", (-40, 24))
    F.arrow(x, (x[0] + 0.6 * (m[0] - xr[0]), x[1] + 0.6 * (m[1] - xr[1])), "explore", 2.2, label="search: r·(mean − x_R1)", loff=(-20, 24))
    F.cloud(B, 8, 0.12, seed=3, kind="ghost", r=3)
    F.note(B, "attack: food + CF·(mean − x)·N(0,1)", (-60, 46), EXPLOIT, 11.5)
    F.agent(B, "best", "food", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Attack step factor"); F.panel_label(F.C, "C", "One iteration")
    F.schedule(curves=[("CF = (1 − t/T)^(2t/T)", lambda t: (1 - t) ** (2 * t), EXPLOIT)], ylim=(0, 1.05), ylabel="CF")
    F.flow("each iteration", [
        ("search", "x + r·(party mean − random magpie)", "explore"),
        ("attack", "food + CF·(party mean − x)⊙N(0, 1)", "exploit"),
        ("storage", "after each phase keep the better position", "select")])
    F.chips(["Centroid Guidance", "Differential Vector", "Elite Attraction", "Gaussian Perturbation"])


def ala(F):
    F.frame("ALA", "Artificial Lemming — energy picks migrate, dig, forage or evade", "E = 2·ln(1/r)·θ · θ = 2·atan(1 − FE/FE_max)")
    F.landscape(B)
    x = (-0.6, 0.5)
    F.agent(x, "explore", "E > 1: migrate", (-40, -14))
    F.arrow(x, lerp(x, B, 0.6), "explore", 2.0, "5 4")
    x2 = (-0.7, -0.4)
    F.agent(x2, "explore", "E > 1: dig", (-30, 24))
    F.arrow(x2, (-0.3, -0.6), "explore", 1.8)
    spiral = [(B[0] + 0.3 * math.exp(-0.1 * k) * math.cos(0.7 * k), B[1] + 0.22 * math.exp(-0.1 * k) * math.sin(0.7 * k)) for k in range(20)]
    F.poly(spiral, "exploit", 1.6)
    F.note(B, "forage: spiral", (30, -40), EXPLOIT, 11.5)
    xe = (0.75, -0.55)
    F.agent(xe, "escape", "evade: Lévy", (-90, 24))
    F.levy_path(lerp(xe, B, 0.4), n=5, scale=0.05, seed=4, bias=(-0.02, 0.02))
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Energy and exploration share"); F.panel_label(F.C, "C", "One lemming")
    F.schedule(curves=[("θ / (π/2)", lambda t: 2 * math.atan(1 - t) / (math.pi / 2), EXPLORE), ("P(E > 1) = exp(−1/(2θ))", lambda t: math.exp(-1 / max(1e-9, 2 * 2 * math.atan(1 - t))) if t < 1 else 0.0, ESCAPE, "6 4")], ylim=(0, 1.05), ylabel="value")
    F.flow("each lemming", [
        ("E > 1", "migrate (p = 0.3) or dig toward the best", "explore"),
        ("E ≤ 1", "forage on a spiral or evade with Lévy", "exploit"),
        ("greedy", "keep the candidate only if better", "select")])
    F.chips(["Energy-Factor Switching", "Brownian Motion", "Lévy Flight", "Spiral Path"])


def waoa(F):
    F.frame("WaOA", "Walrus Optimization — feed, migrate, escape (three greedy moves)", "escape step as printed: lb/t + (ub/t − r·lb/t)")
    F.landscape(B)
    x = (-0.6, 0.45)
    F.agent(x, "explore", "walrus", (-40, -14))
    F.arrow(x, lerp(x, B, 0.55), "explore", 2.2, label="feed: r·(SW − I·x)", loff=(-30, 28))
    xk = (0.15, 0.65)
    F.agent(xk, "ghost", "random walrus k", (10, -10), r=4)
    F.arrow(x, lerp(x, xk, 0.6), "explore", 1.6, "4 4", label="migrate", loff=(0, -12))
    xs = (0.65, -0.55)
    F.agent(xs, "exploit", "escape (one-sided)", (-130, 24))
    F.arrow(xs, (0.82, -0.55), "exploit", 2.0)
    F.arrow(xs, (0.65, -0.38), "exploit", 2.0)
    F.agent(B, "best", "SW", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Escape range"); F.panel_label(F.C, "C", "One walrus")
    F.schedule(curves=[("range ∝ 1/t (t = 1…T, T = 100)", lambda t: 1 / max(1, 1 + 99 * t), EXPLOIT)], ylim=(0, 1.05), ylabel="relative range")
    F.flow("each walrus", [
        ("feed", "toward the strongest walrus; greedy", "explore"),
        ("migrate", "toward a better random walrus, else away; greedy", "explore"),
        ("escape", "local step in [lb/t, ub/t]; greedy", "exploit")])
    F.chips(["Elite Attraction", "Differential Vector", "Shrinking Local Box", "Greedy Selection"])


def pfoa(F):
    F.frame("PFOA", "Pufferfish Optimization — approach a better member, then a shrinking local box", "same rules as the Kookaburra Optimization Algorithm (2023)")
    F.landscape(B)
    x = (-0.6, 0.45)
    F.agent(x, "explore", "member", (-40, -14))
    better = [(-0.1, 0.2), (0.15, -0.05), (0.2, 0.35)]
    for p in better:
        F.agent(p, "peer", None, r=4.5)
    F.note((0.2, 0.35), "better members CP_i", (10, -12), MUTED, 11.5)
    F.arrow(x, lerp(x, better[0], 0.7), "explore", 2.2, label="r·(SP − I·x)", loff=(-40, 28))
    xl = (0.7, -0.5)
    F.agent(xl, "exploit", "local move", (-70, 24))
    F.poly([(0.55, -0.65), (0.85, -0.65), (0.85, -0.35), (0.55, -0.35), (0.55, -0.65)], "exploit", 1.4, "4 4", smooth=False, arrow=False)
    F.agent(B, "best", "best", (16, 24))
    F.panel_label(F.A, "A", "Search geometry"); F.panel_label(F.B, "B", "Local box width"); F.panel_label(F.C, "C", "One member")
    F.schedule(curves=[("(ub − lb)/t, T = 100", lambda t: 1 / max(1, 1 + 99 * t), EXPLOIT)], ylim=(0, 1.05), ylabel="box / (ub − lb)")
    F.flow("each member", [
        ("select", "random member with better fitness", "select"),
        ("attack", "x + r·(SP − I·x); keep if not worse", "explore"),
        ("defence", "x + (1 − 2r)(ub − lb)/t; keep if not worse", "exploit")])
    F.chips(["Fitter-Pool Targeting", "Shrinking Local Box", "Greedy Selection"])


ALL = dict(aao=aao, gso=gso, isfoa=isfoa, sfoa=sfoa, rco=rco, mesboa=mesboa, sfwoa=sfwoa, sboa=sboa, bka=bka, apo=apo,
           cpo=cpo, ho=ho, artpo=artpo, eefo=eefo, bslo=bslo, eho=eho, po_puma=po_puma, parrot=parrot, flo=flo, wo=wo,
           acor=acor, abc=abc, fa=fa, mfo=mfo, boa=boa, da=da, alo=alo, goa=goa,
           sso=sso, bwo=bwo, foa=foa, dfo=dfo, mbo=mbo, bas=bas, glowworm=glowworm, fdo=fdo,
           slo=slo, bso=bso,
           cs=cs, ba=ba, fpa=fpa, cso=cso, bsa=bsa, bes=bes,
           mfbo=mfbo, mgo=mgo, sbfo=sbfo, gbfio=gbfio, ssmo=ssmo,
           pwo=pwo, spo=spo, ccmgo=ccmgo, clpo=clpo,
           bepso=bepso, ahpso=ahpso, mscpo=mscpo,
           bea=bea, choa=choa, coyote=coyote, cvo=cvo, beluga=beluga, aoa_arch=aoa_arch, aca=aca,
           gwo=gwo, woa=woa, ssa=ssa, sma=sma, hho=hho, hgs=hgs,
           mpa=mpa, avoa=avoa, gto=gto, poa=poa, tso=tso,
           rbmo=rbmo, ala=ala, waoa=waoa, pfoa=pfoa)

if __name__ == "__main__":
    import sys
    OUT.mkdir(parents=True, exist_ok=True)
    ids = sys.argv[1:] or list(ALL)
    for i in ids:
        F = Fig(i.replace("_", ""))
        ALL[i](F)
        (OUT / f"{i}-mech.svg").write_text(F.svg(f"{i.upper()} search mechanism schematic"), encoding="utf-8")
        print(i)
