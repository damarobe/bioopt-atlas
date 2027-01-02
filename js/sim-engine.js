/**
 * BioOpt Atlas — Simulation Engine (D-dimensional)
 *
 * One implementation of every optimizer, valid for any dimension D:
 *   • D = 2 drives the visual Simulation Lab (agents expose .x / .y),
 *   • D = 10 … 50 drives the high-dimensional benchmark.
 *
 * Contents
 *   1. Seeded PRNG (Mulberry32) + Gaussian, Mantegna Lévy (β = 1.5), Cauchy samplers
 *   2. Benchmark functions — 2D lab landscapes and an N-D shifted / rotated suite
 *   3. Optimizer factory with two budget modes:
 *        "iter" — run exactly T iterations
 *        "fe"   — run until exactly maxFE objective evaluations have been spent;
 *                 evaluations requested beyond the budget are refused (never counted),
 *                 and the schedule horizon T is re-estimated from the observed
 *                 evaluations-per-iteration so t/T reaches ≈ 1 at budget exhaustion.
 *   4. Optimizers: recent bio-inspired algorithms (2024–2026), classic insect-inspired algorithms,
 *      and PSO / DE baselines (see ALGO_LIST)
 *
 * Works in browsers (window.BioOptSim) and Node (module.exports).
 */
(function (global, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else global.BioOptSim = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  // ------------------------------------------------------------------ 1. PRNG
  function createRNG(seed) {
    let a = (seed >>> 0) || 1337;
    function next() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    let spare = null;
    function randn() {
      if (spare !== null) { const v = spare; spare = null; return v; }
      let u = 0, v = 0;
      while (u <= 1e-12) u = next();
      while (v <= 1e-12) v = next();
      const mag = Math.sqrt(-2.0 * Math.log(u));
      spare = mag * Math.sin(2.0 * Math.PI * v);
      return mag * Math.cos(2.0 * Math.PI * v);
    }
    const SIGMA_U = 0.6965745025576968; // Mantegna, beta = 1.5
    function levy() {
      const u = randn() * SIGMA_U;
      const v = Math.abs(randn()) + 1e-9;
      const s = u / Math.pow(v, 1 / 1.5);
      return Math.max(-8, Math.min(8, s));
    }
    function cauchy() {
      const u = Math.max(0.015, Math.min(0.985, next()));
      return Math.tan(Math.PI * (u - 0.5));
    }
    function randInt(n) { return Math.floor(next() * n); }
    // Student-t variate (df > 0) via normal / sqrt(chi2/df)
    function studentT(df) {
      const z = randn();
      let chi = 0;
      const k = Math.max(1, Math.round(df));
      if (k <= 30) { for (let i = 0; i < k; i++) { const g = randn(); chi += g * g; } }
      else { chi = k + Math.sqrt(2 * k) * randn(); }
      return z / Math.sqrt(Math.max(1e-12, chi / k));
    }
    return { next, randn, levy, cauchy, randInt, studentT };
  }

  // ------------------------------------------------------------------ 2. Functions (N-D)
  const PI2 = 2 * Math.PI;
  const FN = {
    sphere: (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return s; },
    rastrigin: (x) => { let s = 10 * x.length; for (let i = 0; i < x.length; i++) s += x[i] * x[i] - 10 * Math.cos(PI2 * x[i]); return s; },
    ackley: (x) => {
      const D = x.length; let a = 0, b = 0;
      for (let i = 0; i < D; i++) { a += x[i] * x[i]; b += Math.cos(PI2 * x[i]); }
      return -20 * Math.exp(-0.2 * Math.sqrt(a / D)) - Math.exp(b / D) + 20 + Math.E;
    },
    rosenbrock: (x) => { let s = 0; for (let i = 0; i < x.length - 1; i++) { const a = 1 - x[i], b = x[i + 1] - x[i] * x[i]; s += a * a + 100 * b * b; } return s; },
    griewank: (x) => { let s = 0, p = 1; for (let i = 0; i < x.length; i++) { s += x[i] * x[i]; p *= Math.cos(x[i] / Math.sqrt(i + 1)); } return s / 4000 - p + 1; },
    schwefel: (x) => { let s = 418.98288727243369 * x.length; for (let i = 0; i < x.length; i++) s -= x[i] * Math.sin(Math.sqrt(Math.abs(x[i]))); return Math.max(0, s); },
    levy: (x) => {
      const D = x.length; const w = (v) => 1 + (v - 1) / 4;
      let s = Math.pow(Math.sin(Math.PI * w(x[0])), 2);
      for (let i = 0; i < D - 1; i++) { const wi = w(x[i]); s += (wi - 1) * (wi - 1) * (1 + 10 * Math.pow(Math.sin(Math.PI * wi + 1), 2)); }
      const wd = w(x[D - 1]);
      return s + (wd - 1) * (wd - 1) * (1 + Math.pow(Math.sin(PI2 * wd), 2));
    },
    zakharov: (x) => { let a = 0, b = 0; for (let i = 0; i < x.length; i++) { a += x[i] * x[i]; b += 0.5 * (i + 1) * x[i]; } return a + b * b + b * b * b * b; },
    ellipsoid: (x) => { const D = x.length; let s = 0; for (let i = 0; i < D; i++) s += Math.pow(1e6, D > 1 ? i / (D - 1) : 0) * x[i] * x[i]; return s; },
    styblinski: (x) => { let s = 0; for (let i = 0; i < x.length; i++) { const v = x[i]; s += v * v * v * v - 16 * v * v + 5 * v; } return s / 2 + 39.16616570377142 * x.length; }
  };

  // ------------------------------------------------------------------ extended functions (list after pyMetaheuristic's test_functions)
  const sq = (v) => v * v;
  const FNX = {
    alpine1: (x) => { let s = 0; for (const v of x) s += Math.abs(v * Math.sin(v) + 0.1 * v); return s; },
    bentcigar: (x) => { let s = 0; for (let i = 1; i < x.length; i++) s += x[i] * x[i]; return x[0] * x[0] + 1e6 * s; },
    discus: (x) => { let s = 0; for (let i = 1; i < x.length; i++) s += x[i] * x[i]; return 1e6 * x[0] * x[0] + s; },
    dixonprice: (x) => { let s = sq(x[0] - 1); for (let i = 1; i < x.length; i++) s += (i + 1) * sq(2 * x[i] * x[i] - x[i - 1]); return s; },
    egrr: (x) => { const D = x.length; let s = 0; for (let i = 0; i < D; i++) { const xn = x[(i + 1) % D]; const g = 100 * sq(x[i] * x[i] - xn) + sq(x[i] - 1); s += g * g / 4000 - Math.cos(g) + 1; } return s; },
    happycat: (x) => { const D = x.length; let r2 = 0, sx = 0; for (const v of x) { r2 += v * v; sx += v; } return Math.pow(Math.abs(r2 - D), 0.25) + (0.5 * r2 + sx) / D + 0.5; },
    hgbat: (x) => { const D = x.length; let r2 = 0, sx = 0; for (const v of x) { r2 += v * v; sx += v; } return Math.sqrt(Math.abs(r2 * r2 - sx * sx)) + (0.5 * r2 + sx) / D + 0.5; },
    katsuura: (x) => {
      const D = x.length; let p = 1;
      for (let i = 0; i < D; i++) { let inner = 0; for (let j = 1; j <= 32; j++) { const t2 = Math.pow(2, j) * x[i]; inner += Math.abs(t2 - Math.round(t2)) / Math.pow(2, j); } p *= Math.pow(1 + (i + 1) * inner, 10 / Math.pow(D, 1.2)); }
      return p - 1;
    },
    pinter: (x) => {
      const D = x.length; let s = 0;
      for (let i = 0; i < D; i++) {
        const sub = x[(i - 1 + D) % D], add = x[(i + 1) % D], k = i + 1;
        const A = sub * Math.sin(x[i]) + Math.sin(add), Bv = sub * sub - 2 * x[i] + 3 * add - Math.cos(x[i]) + 1;
        s += k * x[i] * x[i] + 20 * k * sq(Math.sin(A)) + k * Math.log10(1 + k * Bv * Bv);
      }
      return s;
    },
    qing: (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += sq(x[i] * x[i] - (i + 1)); return s; },
    quintic: (x) => { let s = 0; for (const v of x) s += Math.abs(Math.pow(v, 5) - 3 * Math.pow(v, 4) + 4 * Math.pow(v, 3) + 2 * v * v - 10 * v - 4); return s; },
    ridge: (x) => { let c = 0, s = 0; for (const v of x) { c += v; s += c * c; } return s; },
    salomon: (x) => { let r = 0; for (const v of x) r += v * v; r = Math.sqrt(r); return 1 - Math.cos(PI2 * r) + 0.1 * r; },
    schumer: (x) => { let s = 0; for (const v of x) s += v * v * v * v; return s; },
    schwefel221: (x) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return m; },
    schwefel222: (x) => { let s = 0, p = 1; for (const v of x) { s += Math.abs(v); p *= Math.abs(v); } return s + p; },
    sumpowers: (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += Math.pow(Math.abs(x[i]), i + 2); return s; },
    rotellipsoid: (x) => { let c = 0, s = 0; for (const v of x) { c += v * v; s += c; } return s; },
    step2: (x) => { let s = 0; for (const v of x) s += sq(Math.floor(v + 0.5)); return s; },
    trid: (x) => { let s = 0; for (let i = 0; i < x.length; i++) { s += sq(x[i] - 1); if (i) s -= x[i] * x[i - 1]; } return s; },
    weierstrass: (x) => {
      const a = 0.5, b = 3, K = 20; let s1 = 0, s2 = 0;
      for (let k = 0; k <= K; k++) s2 += Math.pow(a, k) * Math.cos(Math.PI * Math.pow(b, k));
      for (const v of x) for (let k = 0; k <= K; k++) s1 += Math.pow(a, k) * Math.cos(PI2 * Math.pow(b, k) * (v + 0.5));
      return s1 - x.length * s2;
    },
    whitley: (x) => { let s = 0; for (const xi of x) for (const xj of x) { const t = 100 * sq(xi * xi - xj) + sq(1 - xj); s += t * t / 4000 - Math.cos(t) + 1; } return s; },
    cosmix: (x) => { let s = 0, c = 0; for (const v of x) { s += v * v; c += Math.cos(5 * Math.PI * v); } return s - 0.1 * c; },
    csendes: (x) => { let s = 0; for (const v of x) if (v !== 0) s += Math.pow(v, 6) * (2 + Math.sin(1 / v)); return s; },
    chungreynolds: (x) => { let s = 0; for (const v of x) s += v * v; return s * s; },
    // 2-D only
    beale: (x) => sq(1.5 - x[0] + x[0] * x[1]) + sq(2.25 - x[0] + x[0] * x[1] * x[1]) + sq(2.625 - x[0] + x[0] * x[1] ** 3),
    bohachevsky1: (x) => x[0] ** 2 + 2 * x[1] ** 2 - 0.3 * Math.cos(3 * Math.PI * x[0]) - 0.4 * Math.cos(4 * Math.PI * x[1]) + 0.7,
    bohachevsky2: (x) => x[0] ** 2 + 2 * x[1] ** 2 - 0.3 * Math.cos(3 * Math.PI * x[0]) * Math.cos(4 * Math.PI * x[1]) + 0.3,
    bohachevsky3: (x) => x[0] ** 2 + 2 * x[1] ** 2 - 0.3 * Math.cos(3 * Math.PI * x[0] + 4 * Math.PI * x[1]) + 0.3,
    booth: (x) => sq(x[0] + 2 * x[1] - 7) + sq(2 * x[0] + x[1] - 5),
    branin: (x) => sq(x[1] - 5.1 / (4 * Math.PI * Math.PI) * x[0] ** 2 + 5 / Math.PI * x[0] - 6) + 10 * (1 - 1 / (8 * Math.PI)) * Math.cos(x[0]) + 10,
    bukin6: (x) => 100 * Math.sqrt(Math.abs(x[1] - 0.01 * x[0] ** 2)) + 0.01 * Math.abs(x[0] + 10),
    crossintray: (x) => -0.0001 * Math.pow(Math.abs(Math.sin(x[0]) * Math.sin(x[1]) * Math.exp(Math.abs(100 - Math.hypot(x[0], x[1]) / Math.PI))) + 1, 0.1),
    dropwave: (x) => { const r = Math.hypot(x[0], x[1]); return -(1 + Math.cos(12 * r)) / (0.5 * r * r + 2); },
    easom: (x) => -Math.cos(x[0]) * Math.cos(x[1]) * Math.exp(-sq(x[0] - Math.PI) - sq(x[1] - Math.PI)),
    eggholder: (x) => -(x[1] + 47) * Math.sin(Math.sqrt(Math.abs(x[0] / 2 + x[1] + 47))) - x[0] * Math.sin(Math.sqrt(Math.abs(x[0] - (x[1] + 47)))),
    goldsteinprice: (x) => {
      const [a, b] = x;
      return (1 + sq(a + b + 1) * (19 - 14 * a + 3 * a * a - 14 * b + 6 * a * b + 3 * b * b)) * (30 + sq(2 * a - 3 * b) * (18 - 32 * a + 12 * a * a + 48 * b - 36 * a * b + 27 * b * b));
    },
    holdertable: (x) => -Math.abs(Math.sin(x[0]) * Math.cos(x[1]) * Math.exp(Math.abs(1 - Math.hypot(x[0], x[1]) / Math.PI))),
    matyas: (x) => 0.26 * (x[0] ** 2 + x[1] ** 2) - 0.48 * x[0] * x[1],
    mccormick: (x) => Math.sin(x[0] + x[1]) + sq(x[0] - x[1]) - 1.5 * x[0] + 2.5 * x[1] + 1,
    michalewicz: (x) => { let s = 0; for (let i = 0; i < x.length; i++) s -= Math.sin(x[i]) * Math.pow(Math.sin((i + 1) * x[i] * x[i] / Math.PI), 20); return s; },
    schaffer2: (x) => { const r2 = x[0] ** 2 + x[1] ** 2; return 0.5 + (sq(Math.sin(x[0] ** 2 - x[1] ** 2)) - 0.5) / sq(1 + 0.001 * r2); },
    schaffer4: (x) => { const r2 = x[0] ** 2 + x[1] ** 2; return 0.5 + (sq(Math.cos(Math.sin(Math.abs(x[0] ** 2 - x[1] ** 2)))) - 0.5) / sq(1 + 0.001 * r2); },
    schaffer6: (x) => { const r2 = x[0] ** 2 + x[1] ** 2; return 0.5 + (sq(Math.sin(Math.sqrt(r2))) - 0.5) / sq(1 + 0.001 * r2); },
    sixhump: (x) => 4 * x[0] ** 2 - 2.1 * x[0] ** 4 + x[0] ** 6 / 3 + x[0] * x[1] - 4 * x[1] ** 2 + 4 * x[1] ** 4,
    threehump: (x) => 2 * x[0] ** 2 - 1.05 * x[0] ** 4 + x[0] ** 6 / 6 + x[0] * x[1] + x[1] ** 2,
  };
  Object.assign(FN, FNX);

  // 2D landscapes for the visual lab (unchanged definitions)
  const BENCHMARKS = {
    rastrigin: { id: "rastrigin", name: "Rastrigin", category: "Multimodal", bounds: [-5.12, 5.12], optima: [[0, 0]], fOpt: 0,
      desc: "Highly multimodal regular cosine lattice with dozens of symmetric local traps.", evalRaw: (x, y) => FN.rastrigin([x, y]) },
    ackley: { id: "ackley", name: "Ackley", category: "Multimodal Funnel", bounds: [-5, 5], optima: [[0, 0]], fOpt: 0,
      desc: "Nearly flat outer plateau surrounding a steep, narrow global optimum funnel.", evalRaw: (x, y) => FN.ackley([x, y]) },
    rosenbrock: { id: "rosenbrock", name: "Rosenbrock", category: "Curved Valley", bounds: [-2.5, 2.5], optima: [[1, 1]], fOpt: 0,
      desc: "Classic non-convex narrow parabolic valley; finding the valley is easy, traversing to (1,1) is hard.", evalRaw: (x, y) => FN.rosenbrock([x, y]) },
    schwefel: { id: "schwefel", name: "Schwefel (Deceptive)", category: "Deceptive / Non-Origin", bounds: [-500, 500], optima: [[420.9687, 420.9687]], fOpt: 0,
      desc: "Geometrically deceptive landscape whose global optimum sits near the corner (420.97, 420.97)—exposes origin bias!", evalRaw: (x, y) => FN.schwefel([x, y]) },
    sphere: { id: "sphere", name: "Sphere", category: "Unimodal Convex", bounds: [-5.12, 5.12], optima: [[0, 0]], fOpt: 0,
      desc: "Smooth isotropic bowl testing pure convergence speed and numerical precision.", evalRaw: (x, y) => x * x + y * y },
    griewank: { id: "griewank", name: "Griewank", category: "Multimodal Coupled", bounds: [-10, 10], optima: [[0, 0]], fOpt: 0,
      desc: "Product-cosine interactions creating dense micro-ripples across a quadratic basin.", evalRaw: (x, y) => FN.griewank([x, y]) },
    himmelblau: { id: "himmelblau", name: "Himmelblau (4 Optima)", category: "Multi-Basin", bounds: [-5, 5],
      optima: [[3.0, 2.0], [-2.805118, 3.131312], [-3.77931, -3.283186], [3.584428, -1.848126]], fOpt: 0,
      desc: "Four distinct global minima with f*=0 testing multi-basin exploration.",
      evalRaw: (x, y) => { const p1 = x * x + y - 11, p2 = x + y * y - 7; return p1 * p1 + p2 * p2; } },
    levy13: { id: "levy13", name: "Lévy N.13", category: "Rugged Ridges", bounds: [-10, 10], optima: [[1, 1]], fOpt: 0,
      desc: "Steep sinusoidal ripples surrounding an off-origin global minimum at (1, 1).",
      evalRaw: (x, y) => {
        const s1 = Math.sin(3 * Math.PI * x), s2 = Math.sin(3 * Math.PI * y), s3 = Math.sin(2 * Math.PI * y);
        return s1 * s1 + (x - 1) * (x - 1) * (1 + s2 * s2) + (y - 1) * (y - 1) * (1 + s3 * s3);
      } },
    // ---- added from the pyMetaheuristic function list (display domains noted where narrowed)
    beale: { id: "beale", name: "Beale", category: "Flat Valley", bounds: [-4.5, 4.5], optima: [[3, 0.5]], fOpt: 0, desc: "Sharp ridges in the corners around a flat valley ending at (3, 0.5).", evalRaw: (x, y) => FN.beale([x, y]) },
    bohachevsky1: { id: "bohachevsky1", name: "Bohachevsky 1", category: "Bowl + Ripples", bounds: [-5, 5], optima: [[0, 0]], fOpt: 0, desc: "Elliptic bowl with separable cosine ripples (shown on [−5, 5]; usual domain [−100, 100]).", evalRaw: (x, y) => FN.bohachevsky1([x, y]) },
    bohachevsky2: { id: "bohachevsky2", name: "Bohachevsky 2", category: "Bowl + Ripples", bounds: [-5, 5], optima: [[0, 0]], fOpt: 0, desc: "As Bohachevsky 1 but with a product of cosines, so the ripples are non-separable.", evalRaw: (x, y) => FN.bohachevsky2([x, y]) },
    bohachevsky3: { id: "bohachevsky3", name: "Bohachevsky 3", category: "Bowl + Ripples", bounds: [-5, 5], optima: [[0, 0]], fOpt: 0, desc: "Ripples run diagonally (cosine of a sum), coupling the two variables.", evalRaw: (x, y) => FN.bohachevsky3([x, y]) },
    booth: { id: "booth", name: "Booth", category: "Unimodal Plate", bounds: [-10, 10], optima: [[1, 3]], fOpt: 0, desc: "Plate-shaped convex quadratic with an off-origin minimum at (1, 3).", evalRaw: (x, y) => FN.booth([x, y]) },
    branin: { id: "branin", name: "Branin RCOS", category: "Multi-Basin", bounds: [-5, 15], optima: [[-Math.PI, 12.275], [Math.PI, 2.275], [3 * Math.PI, 2.475]], fOpt: 0.39788735772973816, desc: "Three equal global minima in a curved valley (usual domain x₁ ∈ [−5, 10], x₂ ∈ [0, 15]).", evalRaw: (x, y) => FN.branin([x, y]) },
    bukin6: { id: "bukin6", name: "Bukin N.6", category: "Ridge", bounds: [-15, 5], optima: [[-10, 1]], fOpt: 0, desc: "A non-differentiable parabolic ridge; almost every point on it is a local minimum (usual domain x₁ ∈ [−15, −5], x₂ ∈ [−3, 3]).", evalRaw: (x, y) => FN.bukin6([x, y]) },
    crossintray: { id: "crossintray", name: "Cross-in-Tray", category: "Multimodal", bounds: [-10, 10], optima: [[1.349406609, 1.349406609], [-1.349406609, 1.349406609], [1.349406609, -1.349406609], [-1.349406609, -1.349406609]], fOpt: -2.062611870822739, desc: "Four symmetric global minima between cross-shaped ridges.", evalRaw: (x, y) => FN.crossintray([x, y]) },
    dropwave: { id: "dropwave", name: "Drop-Wave", category: "Concentric Rings", bounds: [-5.12, 5.12], optima: [[0, 0]], fOpt: -1, desc: "Concentric ripples of decreasing height around a single central well.", evalRaw: (x, y) => FN.dropwave([x, y]) },
    easom: { id: "easom", name: "Easom", category: "Needle in a Haystack", bounds: [-25, 25], optima: [[Math.PI, Math.PI]], fOpt: -1, desc: "Flat almost everywhere with one narrow well at (π, π) (shown on [−25, 25]; usual domain [−100, 100]).", evalRaw: (x, y) => FN.easom([x, y]) },
    eggholder: { id: "eggholder", name: "Eggholder", category: "Rugged / Corner Optimum", bounds: [-512, 512], optima: [[512, 404.2319]], fOpt: -959.6406627106155, desc: "Deep, irregular ridges; the global minimum lies on the boundary at (512, 404.23).", evalRaw: (x, y) => FN.eggholder([x, y]) },
    goldsteinprice: { id: "goldsteinprice", name: "Goldstein–Price", category: "Multi-Basin", bounds: [-2, 2], optima: [[0, -1]], fOpt: 3, desc: "Several local minima of very different depth; values span many orders of magnitude.", evalRaw: (x, y) => FN.goldsteinprice([x, y]) },
    holdertable: { id: "holdertable", name: "Hölder Table", category: "Multimodal / Corner Optima", bounds: [-10, 10], optima: [[8.05502347, 9.66459003], [-8.05502347, 9.66459003], [8.05502347, -9.66459003], [-8.05502347, -9.66459003]], fOpt: -19.20850256788675, desc: "Four global minima near the corners of the domain, surrounded by many local wells.", evalRaw: (x, y) => FN.holdertable([x, y]) },
    matyas: { id: "matyas", name: "Matyas", category: "Unimodal Plate", bounds: [-10, 10], optima: [[0, 0]], fOpt: 0, desc: "Nearly flat, slightly tilted plate; tests progress on very small gradients.", evalRaw: (x, y) => FN.matyas([x, y]) },
    mccormick: { id: "mccormick", name: "McCormick", category: "Tilted Valley", bounds: [-3, 4], optima: [[-0.5471975602214493, -1.5471975602214493]], fOpt: -1.913222954981037, desc: "A smooth tilted valley with one minimum (usual domain x₁ ∈ [−1.5, 4], x₂ ∈ [−3, 4]).", evalRaw: (x, y) => FN.mccormick([x, y]) },
    michalewicz: { id: "michalewicz", name: "Michalewicz (m = 10)", category: "Steep Channels", bounds: [0, Math.PI], optima: [[2.20290552014618, 1.5707963267948966]], fOpt: -1.8013034100985537, desc: "Long flat plateaus cut by steep narrow channels; the optimum is hard to find without gradient information.", evalRaw: (x, y) => FN.michalewicz([x, y]) },
    schaffer2: { id: "schaffer2", name: "Schaffer N.2", category: "Oscillating", bounds: [-25, 25], optima: [[0, 0]], fOpt: 0, desc: "Hyperbolic oscillations of sin(x² − y²) damped with distance (shown on [−25, 25]).", evalRaw: (x, y) => FN.schaffer2([x, y]) },
    schaffer4: { id: "schaffer4", name: "Schaffer N.4", category: "Oscillating", bounds: [-25, 25], optima: [[0, 1.25313], [0, -1.25313], [1.25313, 0], [-1.25313, 0]], fOpt: 0.29257863203598045, desc: "Four global minima close to the origin, inside a field of oscillations.", evalRaw: (x, y) => FN.schaffer4([x, y]) },
    schaffer6: { id: "schaffer6", name: "Schaffer F6", category: "Concentric Rings", bounds: [-25, 25], optima: [[0, 0]], fOpt: 0, desc: "Concentric rings of local minima nearly as deep as the global one.", evalRaw: (x, y) => FN.schaffer6([x, y]) },
    sixhump: { id: "sixhump", name: "Six-Hump Camel", category: "Multi-Basin", bounds: [-2, 2], optima: [[0.0898420131, -0.7126564033], [-0.0898420131, 0.7126564033]], fOpt: -1.031628453489877, desc: "Six local minima, two of them global (shown on [−2, 2]; usual x₁ ∈ [−3, 3], x₂ ∈ [−2, 2]).", evalRaw: (x, y) => FN.sixhump([x, y]) },
    threehump: { id: "threehump", name: "Three-Hump Camel", category: "Multi-Basin", bounds: [-5, 5], optima: [[0, 0]], fOpt: 0, desc: "Three local minima, the global one at the origin.", evalRaw: (x, y) => FN.threehump([x, y]) },
    alpine1: { id: "alpine1", name: "Alpine N.1", category: "Non-Differentiable", bounds: [-10, 10], optima: [[0, 0]], fOpt: 0, desc: "Absolute values create kinked, non-differentiable ridges between many local minima.", evalRaw: (x, y) => FN.alpine1([x, y]) },
    salomon: { id: "salomon", name: "Salomon", category: "Concentric Rings", bounds: [-10, 10], optima: [[0, 0]], fOpt: 0, desc: "Radially symmetric rings of local minima (shown on [−10, 10]; usual domain [−100, 100]).", evalRaw: (x, y) => FN.salomon([x, y]) },
    styblinski2d: { id: "styblinski2d", name: "Styblinski–Tang", category: "Off-Origin Multimodal", bounds: [-5, 5], optima: [[-2.903534, -2.903534]], fOpt: 0, desc: "Four basins; the global one is off the origin at (−2.90, −2.90).", evalRaw: (x, y) => FN.styblinski([x, y]) },
    zakharov2d: { id: "zakharov2d", name: "Zakharov", category: "Unimodal Plate", bounds: [-5, 10], optima: [[0, 0]], fOpt: 0, desc: "Unimodal plate whose quartic term makes far regions very steep.", evalRaw: (x, y) => FN.zakharov([x, y]) },
    step2: { id: "step2", name: "Step 2", category: "Plateaus", bounds: [-10, 10], optima: [[0, 0]], fOpt: 0, desc: "Piecewise-constant terraces: no gradient information inside a step.", evalRaw: (x, y) => FN.step2([x, y]) },
    schwefel222: { id: "schwefel222", name: "Schwefel 2.22", category: "Non-Differentiable", bounds: [-10, 10], optima: [[0, 0]], fOpt: 0, desc: "Sum plus product of absolute values: a kinked bowl.", evalRaw: (x, y) => FN.schwefel222([x, y]) }
  };

  function makeLandscape(benchId, shiftFracX, shiftFracY) {
    const b = BENCHMARKS[benchId] || BENCHMARKS.rastrigin;
    const [lb, ub] = b.bounds;
    const span = ub - lb;
    const sx = (shiftFracX || 0) * span * 0.28;
    const sy = (shiftFracY || 0) * span * 0.28;
    const optima = b.optima.map(([ox, oy]) => [
      Math.max(lb + 0.02 * span, Math.min(ub - 0.02 * span, ox + sx)),
      Math.max(lb + 0.02 * span, Math.min(ub - 0.02 * span, oy + sy))
    ]);
    return {
      ...b, dim: 2, lb, ub, span, sx, sy, optima,
      evaluate(x, y) { return b.evalRaw(x - sx, y - sy); },
      evalVec(v) { return b.evalRaw(v[0] - sx, v[1] - sy); }
    };
  }

  // N-D suite for the high-dimensional benchmark (CEC-style shifted & rotated variants)
  const HD_FUNCTIONS = {
    sphere: { name: "Sphere", bounds: [-100, 100], kind: "Unimodal", rotate: false },
    ellipsoid: { name: "High-conditioned elliptic", bounds: [-100, 100], kind: "Unimodal, ill-conditioned", rotate: true },
    zakharov: { name: "Zakharov", bounds: [-10, 10], kind: "Unimodal, plate-shaped", rotate: false },
    rosenbrock: { name: "Rosenbrock", bounds: [-10, 10], kind: "Valley, non-separable", rotate: true },
    rastrigin: { name: "Rastrigin", bounds: [-5.12, 5.12], kind: "Multimodal", rotate: true },
    ackley: { name: "Ackley", bounds: [-32, 32], kind: "Multimodal funnel", rotate: true },
    griewank: { name: "Griewank", bounds: [-600, 600], kind: "Multimodal", rotate: true },
    levy: { name: "Lévy", bounds: [-10, 10], kind: "Multimodal", rotate: true },
    schwefel: { name: "Schwefel 2.26", bounds: [-500, 500], kind: "Deceptive, optimum near the bound", rotate: false, noShift: true },
    styblinski: { name: "Styblinski–Tang", bounds: [-5, 5], kind: "Multimodal, off-origin", rotate: false, noShift: true },
    // ---- extended suite (ext: true), after pyMetaheuristic's scalable functions; optimum moved to the shift vector via xopt
    alpine1: { ext: true, name: "Alpine N.1", bounds: [-10, 10], kind: "Non-differentiable, multimodal", rotate: true },
    bentcigar: { ext: true, name: "Bent Cigar", bounds: [-100, 100], kind: "Unimodal, ill-conditioned", rotate: true },
    discus: { ext: true, name: "Discus", bounds: [-100, 100], kind: "Unimodal, ill-conditioned", rotate: true },
    dixonprice: { ext: true, name: "Dixon–Price", bounds: [-10, 10], kind: "Valley, non-separable", rotate: false, xopt: (D) => Array.from({ length: D }, (_, i) => Math.pow(2, -(Math.pow(2, i + 1) - 2) / Math.pow(2, i + 1))) },
    egrr: { ext: true, name: "Expanded Griewank + Rosenbrock", bounds: [-5, 5], kind: "Multimodal, non-separable", rotate: true, xopt: (D) => new Array(D).fill(1) },
    happycat: { ext: true, name: "HappyCat", bounds: [-100, 100], kind: "Multimodal, narrow ring", rotate: true, xopt: (D) => new Array(D).fill(-1) },
    hgbat: { ext: true, name: "HGBat", bounds: [-100, 100], kind: "Multimodal, narrow ring", rotate: true, xopt: (D) => new Array(D).fill(-1) },
    katsuura: { ext: true, name: "Katsuura", bounds: [-100, 100], kind: "Fractal, nowhere differentiable", rotate: true },
    pinter: { ext: true, name: "Pintér", bounds: [-10, 10], kind: "Multimodal, non-separable", rotate: false },
    qing: { ext: true, name: "Qing", bounds: [-500, 500], kind: "Multimodal, separable", rotate: false, xopt: (D) => Array.from({ length: D }, (_, i) => Math.sqrt(i + 1)) },
    quintic: { ext: true, name: "Quintic", bounds: [-10, 10], kind: "Multimodal, separable", rotate: false, xopt: (D) => new Array(D).fill(-1) },
    ridge: { ext: true, name: "Ridge (Schwefel 1.2)", bounds: [-100, 100], kind: "Unimodal, non-separable", rotate: false },
    salomon: { ext: true, name: "Salomon", bounds: [-100, 100], kind: "Multimodal, rings", rotate: false },
    schumer: { ext: true, name: "Schumer–Steiglitz", bounds: [-100, 100], kind: "Unimodal, quartic", rotate: true },
    schwefel221: { ext: true, name: "Schwefel 2.21", bounds: [-100, 100], kind: "Unimodal, max-norm", rotate: false },
    schwefel222: { ext: true, name: "Schwefel 2.22", bounds: [-10, 10], kind: "Unimodal, non-differentiable", rotate: false },
    sumpowers: { ext: true, name: "Sum of Different Powers", bounds: [-1, 1], kind: "Unimodal, anisotropic", rotate: false },
    rotellipsoid: { ext: true, name: "Rotated Hyper-Ellipsoid", bounds: [-65.536, 65.536], kind: "Unimodal, non-separable", rotate: false },
    step2: { ext: true, name: "Step 2", bounds: [-100, 100], kind: "Plateaus", rotate: false },
    trid: { ext: true, name: "Trid", bounds: [-100, 100], kind: "Unimodal, non-separable", rotate: false, xopt: (D) => Array.from({ length: D }, (_, i) => (i + 1) * (D - i)), fopt: (D) => -D * (D + 4) * (D - 1) / 6 },
    weierstrass: { ext: true, name: "Weierstrass", bounds: [-0.5, 0.5], kind: "Fractal, multimodal", rotate: true },
    whitley: { ext: true, name: "Whitley", bounds: [-10.24, 10.24], kind: "Multimodal, non-separable", rotate: false, xopt: (D) => new Array(D).fill(1) },
    cosmix: { ext: true, name: "Cosine Mixture", bounds: [-1, 1], kind: "Multimodal, separable", rotate: false, fopt: (D) => -0.1 * D },
    csendes: { ext: true, name: "Csendes", bounds: [-1, 1], kind: "Unimodal, oscillating", rotate: false },
    chungreynolds: { ext: true, name: "Chung–Reynolds", bounds: [-100, 100], kind: "Unimodal, quartic", rotate: false }
  };
  const HD_CORE = Object.keys(HD_FUNCTIONS).filter(k => !HD_FUNCTIONS[k].ext);
  const HD_EXT = Object.keys(HD_FUNCTIONS).filter(k => HD_FUNCTIONS[k].ext);

  function randomRotation(D, rng) {
    // Gram–Schmidt on a Gaussian matrix -> orthogonal matrix (row-major Float64Array)
    const M = new Float64Array(D * D);
    for (let i = 0; i < D * D; i++) M[i] = rng.randn();
    for (let i = 0; i < D; i++) {
      for (let k = 0; k < i; k++) {
        let dot = 0;
        for (let j = 0; j < D; j++) dot += M[i * D + j] * M[k * D + j];
        for (let j = 0; j < D; j++) M[i * D + j] -= dot * M[k * D + j];
      }
      let n = 0;
      for (let j = 0; j < D; j++) n += M[i * D + j] * M[i * D + j];
      n = Math.sqrt(n) || 1;
      for (let j = 0; j < D; j++) M[i * D + j] /= n;
    }
    return M;
  }

  /** Build an N-D problem. opts: { shift: bool, rotate: bool, seed } */
  function makeProblem(fnId, D, opts) {
    const meta = HD_FUNCTIONS[fnId];
    if (!meta) throw new Error(`Unknown function ${fnId}`);
    const o = Object.assign({ shift: true, rotate: true, seed: 2024 }, opts || {});
    const [lb, ub] = meta.bounds;
    const span = ub - lb;
    const rng = createRNG((o.seed * 2654435761 + D * 97 + fnId.length * 131) >>> 0);
    const shift = new Float64Array(D);
    if (o.shift && !meta.noShift) for (let i = 0; i < D; i++) shift[i] = (lb + ub) / 2 + (rng.next() * 2 - 1) * 0.8 * (span / 2);
    const R = o.rotate && meta.rotate ? randomRotation(D, rng) : null;
    const f = FN[fnId];
    const z = new Float64Array(D), y = new Float64Array(D);
    const off = fnId === "rosenbrock" || fnId === "levy" ? 1 : 0; // optimum moved from the 1-vector to the shift vector
    const xo = meta.xopt ? meta.xopt(D) : null, fo = meta.fopt ? meta.fopt(D) : 0;
    const evalVec = (v) => {
      for (let i = 0; i < D; i++) y[i] = v[i] - shift[i];
      if (R) {
        for (let i = 0; i < D; i++) { let s = 0; for (let j = 0; j < D; j++) s += R[i * D + j] * y[j]; z[i] = s + off + (xo ? xo[i] : 0); }
        return f(z) - fo;
      }
      if (off) for (let i = 0; i < D; i++) y[i] += off;
      if (xo) for (let i = 0; i < D; i++) y[i] += xo[i];
      return f(y) - fo;
    };
    let opt = Array.from(shift);
    if (fnId === "schwefel") opt = new Array(D).fill(420.968746);
    if (fnId === "styblinski") opt = new Array(D).fill(-2.903534);
    return { id: fnId, name: meta.name, kind: meta.kind, dim: D, lb, ub, span, fOpt: 0, optimum: opt, evalVec, rotated: !!R, shifted: !!(o.shift && !meta.noShift) };
  }

  // ------------------------------------------------------------------ 3. Registry
  const ALGO_LIST = [
    { id: "sboa", name: "SBOA — Secretary Bird (2024)", year: 2024, kind: "Recent" },
    { id: "mesboa", name: "MESBOA — Multi-Pop SBOA (2025)", year: 2025, kind: "Variant" },
    { id: "aao", name: "AAO — Aye-Aye Optimizer (2026)", year: 2026, kind: "Recent" },
    { id: "gso", name: "GSO — Glider Snake (2026)", year: 2026, kind: "Recent" },
    { id: "isfoa", name: "ISFOA — Improved Fairy-wren (2026)", year: 2026, kind: "Variant" },
    { id: "sfoa", name: "SFOA — Starfish OA (2025)", year: 2025, kind: "Recent" },
    { id: "rco", name: "RCO — Red-Crowned Crane (2025)", year: 2025, kind: "Recent" },
    { id: "sfwoa", name: "SFWOA — Superb Fairy-wren (2025)", year: 2025, kind: "Recent" },
    { id: "bka", name: "BKA — Black-Winged Kite (2024)", year: 2024, kind: "Recent" },
    { id: "apo", name: "APO — Arctic Puffin (2024)", year: 2024, kind: "Recent" },
    { id: "cpo", name: "CPO — Crested Porcupine (2024)", year: 2024, kind: "Recent" },
    { id: "ho", name: "HO — Hippopotamus OA (2024)", year: 2024, kind: "Recent" },
    { id: "artpo", name: "ArtPO — Artificial Protozoa (2024)", year: 2024, kind: "Recent" },
    { id: "eefo", name: "EEFO — Electric Eel (2024)", year: 2024, kind: "Recent" },
    { id: "bslo", name: "BSLO — Blood-Sucking Leech (2024)", year: 2024, kind: "Recent" },
    { id: "eho", name: "EHO — Elk Herd (2024)", year: 2024, kind: "Recent" },
    { id: "po_puma", name: "PO — Puma Optimizer (2024)", year: 2024, kind: "Recent" },
    { id: "parrot", name: "PO-Parrot — Parrot Optimizer (2024)", year: 2024, kind: "Recent" },
    { id: "flo", name: "FLO — Frilled Lizard (2024)", year: 2024, kind: "Recent" },
    { id: "wo", name: "WO — Walrus Optimizer (2024)", year: 2024, kind: "Recent" },
    { id: "acor", name: "ACO_R — Ant Colony, continuous (2008)", year: 2008, kind: "Classic" },
    { id: "abc", name: "ABC — Artificial Bee Colony (2007)", year: 2007, kind: "Classic" },
    { id: "fa", name: "FA — Firefly Algorithm (2009)", year: 2009, kind: "Classic" },
    { id: "mfo", name: "MFO — Moth-Flame Optimization (2015)", year: 2015, kind: "Classic" },
    { id: "boa", name: "BOA — Butterfly Optimization (2019)", year: 2019, kind: "Classic" },
    { id: "da", name: "DA — Dragonfly Algorithm (2016)", year: 2016, kind: "Classic" },
    { id: "alo", name: "ALO — Ant Lion Optimizer (2015)", year: 2015, kind: "Classic" },
    { id: "goa", name: "GOA — Grasshopper Optimisation (2017)", year: 2017, kind: "Classic" },
    { id: "sso", name: "SSO — Social Spider Optimization (2013)", year: 2013, kind: "Classic" },
    { id: "bwo", name: "BWO — Black Widow Optimization (2020)", year: 2020, kind: "Classic" },
    { id: "foa", name: "FOA — Fruit Fly Optimization (2012)", year: 2012, kind: "Classic" },
    { id: "dfo", name: "DFO — Dispersive Flies Optimisation (2014)", year: 2014, kind: "Classic" },
    { id: "mbo", name: "MBO — Monarch Butterfly Optimization (2019)", year: 2019, kind: "Classic" },
    { id: "bas", name: "BAS — Beetle Antennae Search (2017)", year: 2017, kind: "Classic" },
    { id: "glowworm", name: "GSO-G — Glowworm Swarm Optimization (2009)", year: 2009, kind: "Classic" },
    { id: "fdo", name: "FDO — Fitness Dependent Optimizer (2019)", year: 2019, kind: "Classic" },
    { id: "slo", name: "SLO — Seven-spot Ladybird Optimization (2013)", year: 2013, kind: "Classic" },
    { id: "bso", name: "BSO — Beetle Swarm Optimization (2018)", year: 2018, kind: "Classic" },
    { id: "cs", name: "CS — Cuckoo Search (2009)", year: 2009, kind: "Classic" },
    { id: "ba", name: "BA — Bat Algorithm (2010)", year: 2010, kind: "Classic" },
    { id: "fpa", name: "FPA — Flower Pollination (2012)", year: 2012, kind: "Classic" },
    { id: "cso", name: "CSO — Chicken Swarm Optimization (2014)", year: 2014, kind: "Classic" },
    { id: "bsa", name: "BSA — Bird Swarm Algorithm (2016)", year: 2016, kind: "Classic" },
    { id: "bes", name: "BES — Bald Eagle Search (2020)", year: 2020, kind: "Classic" },
    { id: "mfbo", name: "MFBO — Magnificent Frigatebird Optimization (2024)", year: 2024, kind: "Recent" },
  { id: "mgo", name: "MGO — Moss Growth Optimization (2024)", year: 2024, kind: "Recent" },
  { id: "sbfo", name: "SBFO — Sharpbelly Fish Optimization (2025)", year: 2025, kind: "Recent" },
  { id: "gbfio", name: "GBFIO — Grizzly Bear Fat Increase Optimizer (2025)", year: 2025, kind: "Recent" },
  { id: "ssmo", name: "SSMO — Sooty Shearwater Migration Optimizer (2026)", year: 2026, kind: "Recent" },
  { id: "pwo", name: "PWO — Painted Wolf Optimization (2026)", year: 2026, kind: "Recent" },
  { id: "spo", name: "SPO — Sunn Pest Optimization (2026)", year: 2026, kind: "Recent" },
  { id: "ccmgo", name: "CCMGO — Crisscross Moss Growth (2025)", year: 2025, kind: "Variant" },
  { id: "clpo", name: "CL-PO — Comprehensive-Learning Parrot (2026)", year: 2026, kind: "Variant" },
  { id: "bepso", name: "BEPSO — Biased Eavesdropping PSO (2024)", year: 2024, kind: "Recent" },
  { id: "ahpso", name: "AHPSO — Altruistic Heterogeneous PSO (2024)", year: 2024, kind: "Recent" },
  { id: "mscpo", name: "MSCPO — Multi-Strategy Crested Porcupine (2026)", year: 2026, kind: "Variant" },
  { id: "bea", name: "BEA — Bacterial Evolutionary (1999)", year: 1999, kind: "Classic" },
  { id: "choa", name: "ChOA — Chimp Optimization (2020)", year: 2020, kind: "Classic" },
  { id: "coyote", name: "COA — Coyote Optimization (2018)", year: 2018, kind: "Classic" },
  { id: "cvo", name: "CVO — Coronavirus Optimization (2022)", year: 2022, kind: "Classic" },
  { id: "beluga", name: "BWO — Beluga Whale Optimization (2022)", year: 2022, kind: "Classic" },
  { id: "aoa_arch", name: "AOA — Archimedes Optimization (2021)", year: 2021, kind: "Classic" },
  { id: "aca", name: "ACA — Andean Condor (2019)", year: 2019, kind: "Classic" },
  { id: "gwo", name: "GWO — Grey Wolf Optimizer (2014)", year: 2014, kind: "Classic" },
  { id: "woa", name: "WOA — Whale Optimization (2016)", year: 2016, kind: "Classic" },
  { id: "ssa", name: "SSA — Salp Swarm (2017)", year: 2017, kind: "Classic" },
  { id: "sma", name: "SMA — Slime Mould (2020)", year: 2020, kind: "Classic" },
  { id: "hho", name: "HHO — Harris Hawks (2019)", year: 2019, kind: "Classic" },
  { id: "hgs", name: "HGS — Hunger Games Search (2021)", year: 2021, kind: "Classic" },
  { id: "mpa", name: "MPA — Marine Predators (2020)", year: 2020, kind: "Classic" },
  { id: "avoa", name: "AVOA — African Vultures (2021)", year: 2021, kind: "Classic" },
  { id: "gto", name: "GTO — Gorilla Troops (2021)", year: 2021, kind: "Classic" },
  { id: "poa", name: "POA — Pelican Optimization (2022)", year: 2022, kind: "Classic" },
  { id: "tso", name: "TSO — Tuna Swarm (2021)", year: 2021, kind: "Classic" },
  { id: "rbmo", name: "RBMO — Red-billed Blue Magpie (2024)", year: 2024, kind: "Recent" },
  { id: "ala", name: "ALA — Artificial Lemming (2025)", year: 2025, kind: "Recent" },
  { id: "waoa", name: "WaOA — Walrus Optimization (2023)", year: 2023, kind: "Classic" },
  { id: "pfoa", name: "PFOA — Pufferfish Optimization (2024)", year: 2024, kind: "Recent" },
    { id: "pso", name: "PSO — Particle Swarm (1995 Baseline)", year: 1995, kind: "Baseline" },
    { id: "de", name: "DE/rand/1/bin — Diff. Evolution (1997 Baseline)", year: 1997, kind: "Baseline" }
  ];

  const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113,
    127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229];
  function halton(index, base) {
    let f = 1, r = 0, i = index;
    while (i > 0) { f /= base; r += f * (i % base); i = Math.floor(i / base); }
    return r;
  }

  // Tunable hyperparameters exposed for sensitivity studies (defaults are the engine's own values)
  const HYPERPARAMS = {
    pso: { w: { label: "inertia weight w (constant)", def: 0.6, range: [0.2, 1.0] }, c: { label: "acceleration c1 = c2", def: 1.6, range: [0.5, 2.5] } },
    de: { F: { label: "scale factor F", def: 0.65, range: [0.2, 1.0] }, CR: { label: "crossover rate CR", def: 0.85, range: [0.0, 1.0] } },
    abc: { limitFactor: { label: "abandonment limit / (N·D)", def: 0.5, range: [0.1, 2.1] }, popSize: { label: "colony size N", def: 30, range: [10, 90], integer: true } },
    fa: { gammaScale: { label: "absorption γ (× 2/(D·span²))", def: 1, range: [0.0625, 16], log: true }, alpha0: { label: "random-walk α0", def: 0.2, range: [0.0, 0.8] } },
    bwo: { CR: { label: "cannibalism rate CR", def: 0.44, range: [0.1, 0.9] }, PM: { label: "mutation rate PM", def: 0.4, range: [0.0, 0.8] } }
  };

  // ------------------------------------------------------------------ 4. Optimizer
  /**
   * config: {
   *   algoId, popSize, seed, stepScale, escapeRate,
   *   budget: "iter" | "fe"   (default "iter"), maxIter, maxFE,
   *   problem  — N-D problem from makeProblem()  OR  benchId + shiftX/shiftY for the 2D lab,
   *   record   — "full" (default, per-iteration telemetry) | "light" (FE + error only)
   *   trackXpl — with record "light", also record the exploration percentage XPL% each iteration
   *   params   — optional hyperparameter overrides (see HYPERPARAMS), e.g. { w: 0.7, c: 1.5 } for PSO
   * }
   */
  function createOptimizer(config) {
    const c = Object.assign({ algoId: "sboa", benchId: "rastrigin", popSize: 30, maxIter: 120, seed: 42, shiftX: 0, shiftY: 0,
      stepScale: 1.0, escapeRate: 0.2, budget: "iter", maxFE: null, record: "full" }, config || {});
    const algoId = c.algoId;
    if (!ALGO_LIST.some(a => a.id === algoId)) throw new Error(`Unknown algorithm ${algoId}`);
    const land = c.problem || makeLandscape(c.benchId, c.shiftX, c.shiftY);
    const D = land.dim || 2;
    const lb = land.lb, ub = land.ub, span = land.span;
    const rng = createRNG(c.seed);
    const N = Math.max(8, Math.min(200, c.popSize | 0));
    const feMode = c.budget === "fe";
    const maxFE = feMode ? Math.max(N + 1, c.maxFE || N * (c.maxIter || 120)) : Infinity;
    let T = feMode ? Math.max(5, Math.ceil(maxFE / N) - 1) : Math.max(5, Math.min(5000, c.maxIter | 0));
    const stepScale = c.stepScale, escapeRate = c.escapeRate;
    const full = c.record !== "light";
    const trackXpl = full || !!c.trackXpl;
    const prm = c.params || {};
    const P = (k, d) => (prm[k] !== undefined && prm[k] !== null && isFinite(prm[k]) ? Number(prm[k]) : d);

    let fe = 0;
    const clampv = (v) => (v < lb ? lb : v > ub ? ub : v);
    function evalVec(v) {
      if (fe >= maxFE) return Infinity;
      fe++;
      return land.evalVec(v);
    }
    const vec = () => new Float64Array(D);
    const randomVec = () => { const v = vec(); for (let j = 0; j < D; j++) v[j] = lb + rng.next() * span; return v; };

    // initial population (ISFOA uses Chebyshev chaotic initialisation)
    const agents = [];
    let z = 0.7;
    for (let i = 0; i < N; i++) {
      let pos;
      if (algoId === "isfoa") {
        pos = vec();
        for (let j = 0; j < D; j++) {
          z = Math.cos((i * D + j + 1) * Math.acos(Math.max(-1, Math.min(1, z))));
          if (!isFinite(z) || Math.abs(z) > 1) z = rng.next() * 2 - 1;
          pos[j] = lb + (z + 1) / 2 * span;
        }
      } else pos = randomVec();
      const fit = evalVec(pos);
      const vel = vec();
      for (let j = 0; j < D; j++) vel[j] = (rng.next() - 0.5) * span * 0.1;
      agents.push({ pos, fit, vel, pbest: Float64Array.from(pos), pfit: fit, phase: "explore", stall: 0, x: pos[0], y: pos[1] });
    }
    const feInit = fe;
    let best = { pos: Float64Array.from(agents[0].pos), fit: agents[0].fit };
    let second = { pos: Float64Array.from(agents[0].pos), fit: Infinity };
    function refreshBest() {
      for (const ag of agents) if (ag.fit < best.fit) { best = { pos: Float64Array.from(ag.pos), fit: ag.fit }; }
      let s = null;
      for (const ag of agents) if (ag.fit > best.fit && (!s || ag.fit < s.fit)) s = ag;
      if (s) second = { pos: Float64Array.from(s.pos), fit: s.fit };
    }
    refreshBest();

    let iter = 0;
    let maxDiv = 0;
    let prevEliteMean = Float64Array.from(best.pos);
    const history = [];
    // algorithm-specific memory
    const mem = { poScore: { explore: 0, exploit: 0 }, poUnused: { explore: 0, exploit: 0 }, cur: null };

    // dimension-wise diversity (Hussain et al., 2019): mean |median_j − x_ij|; XPL% = 100 · Div / max Div
    function xplNow() {
      let div = 0;
      const col = new Float64Array(N);
      for (let j = 0; j < D; j++) {
        for (let i = 0; i < N; i++) col[i] = agents[i].pos[j];
        col.sort();
        const med = col[Math.floor(N / 2)];
        let s = 0;
        for (let i = 0; i < N; i++) s += Math.abs(med - col[i]);
        div += s / N;
      }
      div /= D;
      if (div > maxDiv) maxDiv = div;
      return maxDiv > 1e-15 ? Math.min(100, (div / maxDiv) * 100) : 0;
    }
    function computeStats() {
      const err = Math.max(1e-12, Math.abs(best.fit - land.fOpt));
      if (!full && !trackXpl) return { iter, bestErr: err, logErr: Math.log10(err), bestFit: best.fit, feCount: fe };
      if (!full) return { iter, bestErr: err, logErr: Math.log10(err), bestFit: best.fit, feCount: fe, xpl: xplNow() };
      const cen = vec();
      for (const ag of agents) for (let j = 0; j < D; j++) cen[j] += ag.pos[j] / N;
      let div = 0;
      const col = new Float64Array(N);
      for (let j = 0; j < D; j++) {
        for (let i = 0; i < N; i++) col[i] = agents[i].pos[j];
        const sorted = Array.from(col).sort((a, b) => a - b);
        const med = sorted[Math.floor(N / 2)];
        let s = 0;
        for (let i = 0; i < N; i++) s += Math.abs(med - col[i]);
        div += s / N;
      }
      div /= D;
      if (div > maxDiv) maxDiv = div;
      let rad = 0;
      const pc = { explore: 0, exploit: 0, escape: 0 };
      for (const ag of agents) {
        let d2 = 0;
        for (let j = 0; j < D; j++) { const d = ag.pos[j] - cen[j]; d2 += d * d; }
        rad += Math.sqrt(d2);
        pc[ag.phase] = (pc[ag.phase] || 0) + 1;
      }
      rad /= N;
      const xpl = maxDiv > 1e-15 ? Math.min(100, (div / maxDiv) * 100) : 0;
      return {
        iter, bestFit: best.fit, bestErr: err, logErr: Math.log10(err),
        bestX: best.pos[0], bestY: best.pos[1], centroidX: cen[0], centroidY: cen[1],
        diversity: rad, normDiversity: rad / (span * Math.sqrt(D / 2)), xpl, xpt: 100 - xpl, feCount: fe, phaseCounts: pc
      };
    }
    history.push(computeStats());

    // ---- helpers
    function pick(ex) { let r = rng.randInt(N); let g = 0; while ((r === ex || (Array.isArray(ex) && ex.includes(r))) && g++ < 20) r = rng.randInt(N); return r; }
    function pickN(k, excl) {
      const out = [];
      let g = 0;
      while (out.length < k && g++ < 200) { const r = rng.randInt(N); if (r !== excl && !out.includes(r)) out.push(r); }
      while (out.length < k) out.push(rng.randInt(N));
      return out;
    }
    function centroid() { const m = vec(); for (const ag of agents) for (let j = 0; j < D; j++) m[j] += ag.pos[j] / N; return m; }
    const frac = () => Math.min(1, iter / T);
    function repair(v, soft) {
      for (let j = 0; j < D; j++) {
        if (v[j] < lb || v[j] > ub || !isFinite(v[j])) {
          if (soft) {
            const decay = Math.exp(-3 * frac());
            v[j] = clampv(best.pos[j] + decay * (rng.next() - 0.5) * span * 0.2);
          } else v[j] = isFinite(v[j]) ? clampv(v[j]) : lb + rng.next() * span;
        }
      }
      return v;
    }
    /** greedy acceptance */
    function tryMove(ag, cand, phase, soft) {
      ag.phase = phase;
      if (fe >= maxFE) return false;
      repair(cand, soft);
      const f = evalVec(cand);
      if (f <= ag.fit) {
        ag.pos = cand; ag.fit = f; ag.stall = 0;
        if (f < best.fit) best = { pos: Float64Array.from(cand), fit: f };
        return true;
      }
      ag.stall++;
      return false;
    }
    /** unconditional replacement (algorithms without greedy selection) */
    function moveTo(ag, cand, phase) {
      ag.phase = phase;
      if (fe >= maxFE) return;
      repair(cand, false);
      const f = evalVec(cand);
      ag.stall = f < ag.fit ? 0 : ag.stall + 1;
      ag.pos = cand; ag.fit = f;
      if (f < best.fit) best = { pos: Float64Array.from(cand), fit: f };
    }
    /** elitist merge of a candidate pool into the population (keeps best N) */
    function mergeSelect(cands) {
      const pool = agents.map(a => ({ pos: a.pos, fit: a.fit, phase: a.phase })).concat(cands);
      pool.sort((a, b) => a.fit - b.fit);
      for (let i = 0; i < N; i++) {
        const p = pool[i];
        agents[i].pos = Float64Array.from(p.pos); agents[i].fit = p.fit; agents[i].phase = p.phase;
        if (p.fit < best.fit) best = { pos: Float64Array.from(p.pos), fit: p.fit };
      }
    }
    function evalCand(v, phase) {
      repair(v, false);
      return { pos: v, fit: evalVec(v), phase };
    }
    const order = () => agents.map((_, i) => i).sort((a, b) => agents[a].fit - agents[b].fit);
    const done = () => (feMode ? fe >= maxFE : iter >= T);

    // ---- one iteration
    function step() {
      if (done()) return history[history.length - 1];
      iter++;
      const t = frac();
      const mean = centroid();
      const X = (i) => agents[i].pos;
      const B = best.pos;

      switch (algoId) {
        case "sboa": {
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec();
            let ph;
            if (t < 1 / 3) {
              const r1 = pick(i), r2 = pick(r1);
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * (X(r1)[j] - X(r2)[j]) * rng.next();
              ph = "explore";
            } else if (t < 2 / 3) {
              const f = Math.exp(Math.pow(t, 4));
              for (let j = 0; j < D; j++) v[j] = B[j] + stepScale * f * (rng.randn() - 0.5) * (B[j] - ag.pos[j]);
              ph = "exploit";
            } else {
              const cf = Math.pow(Math.max(1e-6, 1 - t), 2 * t);
              for (let j = 0; j < D; j++) v[j] = B[j] + stepScale * cf * ag.pos[j] * 0.5 * rng.levy();
              ph = "escape";
            }
            tryMove(ag, v, ph, false);
          }
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec();
            if (rng.next() < 0.5) {
              const cc = Math.pow(1 - t, 2);
              for (let j = 0; j < D; j++) v[j] = B[j] + (2 * rng.randn() - 1) * cc * ag.pos[j] * 0.35 * stepScale;
              tryMove(ag, v, "exploit", false);
            } else {
              const r = pick(i), K = rng.next() < 0.5 ? 1 : 2;
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + rng.next() * (X(r)[j] - K * ag.pos[j]);
              tryMove(ag, v, "explore", false);
            }
          }
          break;
        }
        case "mesboa": {
          const ord = order();
          const topK = Math.max(3, Math.floor(N * 0.25));
          const em = vec();
          for (let k = 0; k < topK; k++) for (let j = 0; j < D; j++) em[j] += X(ord[k])[j] / topK;
          const trend = vec();
          for (let j = 0; j < D; j++) trend[j] = B[j] - prevEliteMean[j];
          prevEliteMean = em;
          const expCut = Math.max(3, Math.floor(N * (0.55 - 0.3 * t)));
          for (let rank = 0; rank < N; rank++) {
            const i = ord[rank], ag = agents[i], v = vec();
            if (rank >= N - expCut) {
              const r1 = pick(i), r2 = pick(r1);
              const useLevy = rng.next() < escapeRate;
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * (X(r1)[j] - X(r2)[j]) * (useLevy ? 0.25 * rng.levy() : rng.next()) + 0.5 * rng.next() * trend[j];
              tryMove(ag, v, useLevy ? "escape" : "explore", true);
            } else {
              const cc = Math.pow(1 - t, 2);
              for (let j = 0; j < D; j++) v[j] = B[j] + stepScale * (0.5 * cc * rng.randn() * (B[j] - ag.pos[j]) + 0.35 * rng.next() * trend[j] + 0.02 * cc * span * rng.randn());
              tryMove(ag, v, "exploit", true);
            }
          }
          break;
        }
        case "aao": {
          const R = Math.exp(-3.5 * t);
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec();
            if (t < 0.33) {
              const r1 = pick(i), r2 = pick(r1);
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * (R * (B[j] - ag.pos[j]) + 0.65 * rng.randn() * (X(r1)[j] - X(r2)[j]));
              tryMove(ag, v, "explore", true);
            } else if (t < 0.72) {
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * R * (B[j] - ag.pos[j]) + 0.35 * R * rng.randn() * Math.abs(B[j] - ag.pos[j] + 1e-4 * span);
              tryMove(ag, v, "exploit", true);
            } else {
              for (let j = 0; j < D; j++) v[j] = B[j] + stepScale * R * (2 * rng.next() - 1) * (Math.abs(B[j] - ag.pos[j]) + 0.015 * span);
              tryMove(ag, v, "exploit", true);
            }
          }
          break;
        }
        case "gso": {
          const L = Math.pow(1 - t, 1.5) * Math.cos(0.5 * Math.PI * t);
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec();
            if (rng.next() < 0.55 * (1 - t) + 0.15) {
              const r1 = pick(i), r2 = pick(r1);
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * (L * Math.sin(PI2 * rng.next()) * (B[j] - ag.pos[j]) + rng.next() * (X(r1)[j] - X(r2)[j]));
              tryMove(ag, v, "explore", false);
            } else {
              for (let j = 0; j < D; j++) v[j] = B[j] + stepScale * L * Math.cos(PI2 * rng.next()) * (Math.abs(B[j] - ag.pos[j]) + 0.01 * span);
              tryMove(ag, v, "exploit", false);
            }
          }
          break;
        }
        case "sfoa": {
          const theta = 0.5 * Math.PI * t;
          const Et = (1 - t) * Math.cos(theta);
          if (rng.next() > 0.5) {
            for (let i = 0; i < N; i++) {
              const ag = agents[i], v = Float64Array.from(ag.pos);
              if (D > 5) {
                // five random "arms" move toward the best with cos/sin modulation
                const dims = pickDimensions(5);
                const a1 = (2 * rng.next() - 1) * Math.PI;
                for (const p of dims) v[p] = ag.pos[p] + stepScale * a1 * (B[p] - ag.pos[p]) * (rng.next() < 0.5 ? Math.cos(theta) : Math.sin(theta));
              } else {
                const k1 = pick(i), k2 = pick(k1);
                const A1 = (2 * rng.next() - 1) * stepScale, A2 = (2 * rng.next() - 1) * stepScale;
                const p = rng.randInt(D);
                v[p] = Et * ag.pos[p] + A1 * (X(k1)[p] - ag.pos[p]) + A2 * (X(k2)[p] - ag.pos[p]);
              }
              tryMove(ag, v, "explore", false);
            }
          } else {
            const dm = [];
            for (let m = 0; m < 5; m++) { const idx = rng.randInt(N); const d = vec(); for (let j = 0; j < D; j++) d[j] = B[j] - X(idx)[j]; dm.push(d); }
            for (let i = 0; i < N - 1; i++) {
              const ag = agents[i], v = vec();
              const m1 = rng.randInt(5), m2 = rng.randInt(5);
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * (rng.next() * dm[m1][j] + rng.next() * dm[m2][j]);
              tryMove(ag, v, "exploit", false);
            }
            const last = agents[N - 1], v = vec();
            const reg = Math.exp(-t * N * 0.25);
            for (let j = 0; j < D; j++) v[j] = reg * last.pos[j];
            tryMove(last, v, "escape", false);
          }
          break;
        }
        case "rco": {
          const cc = Math.pow(1 - t, 2);
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec(), p = rng.next();
            if (p < 0.35 * (1 - t) + 0.15) {
              const r1 = pick(i);
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * (rng.next() * (X(r1)[j] - ag.pos[j]) + (1 - t) * rng.next() * (mean[j] - ag.pos[j]));
              tryMove(ag, v, "explore", false);
            } else if (p < 0.65) {
              const l = 2 * rng.next() - 1, sp = Math.exp(0.6 * l) * Math.cos(PI2 * l);
              for (let j = 0; j < D; j++) v[j] = B[j] + stepScale * sp * Math.abs(B[j] - ag.pos[j]);
              tryMove(ag, v, "exploit", false);
            } else if (p < 1 - escapeRate * 0.5) {
              for (let j = 0; j < D; j++) v[j] = B[j] + stepScale * cc * rng.randn() * (B[j] - ag.pos[j] + 0.01 * span);
              tryMove(ag, v, "exploit", false);
            } else {
              const K = rng.next() < 0.5 ? 1 : 2;
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * 0.15 * rng.levy() * (B[j] - K * mean[j]);
              tryMove(ag, v, "escape", false);
            }
          }
          break;
        }
        case "bka": {
          const nF = 0.05 * Math.exp(-2 * t * t);
          for (let i = 0; i < N; i++) {
            const ag = agents[i];
            let v = vec();
            const r = rng.next();
            if (0.9 < r) for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * nF * (1 + Math.sin(r)) * ag.pos[j];
            else for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * nF * (2 * rng.next() - 1) * ag.pos[j];
            tryMove(ag, v, "exploit", false);
            const peer = agents[pick(i)];
            const cs = 0.18 * stepScale * rng.cauchy();
            const m = 2 * Math.sin(rng.next() + Math.PI / 2);
            v = vec();
            if (ag.fit < peer.fit) for (let j = 0; j < D; j++) v[j] = ag.pos[j] + cs * (ag.pos[j] - B[j]);
            else for (let j = 0; j < D; j++) v[j] = ag.pos[j] + cs * (B[j] - m * ag.pos[j]);
            tryMove(ag, v, Math.abs(cs) > 0.6 ? "escape" : "explore", false);
          }
          break;
        }
        case "cpo": {
          const Tc = 2, cycleLen = Math.max(1, T / Tc);
          const Nmin = Math.max(6, Math.floor(N * 0.45));
          const activeN = Math.max(Nmin, Math.round(Nmin + (N - Nmin) * (1 - ((iter % cycleLen) / cycleLen))));
          const gamma = 2 * rng.next() * Math.pow(1 - t, t);
          const ord = order();
          for (let idx = 0; idx < activeN; idx++) {
            const i = ord[idx], ag = agents[i];
            const v = Float64Array.from(ag.pos);
            const r1 = pick(i), r2 = pick(r1), r3 = pick(r2);
            const y = vec();
            for (let j = 0; j < D; j++) y[j] = 0.5 * (ag.pos[j] + X(r1)[j]);
            if (rng.next() < rng.next()) {
              if (rng.next() < rng.next()) for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * rng.randn() * Math.abs(2 * rng.next() * B[j] - y[j]) * 0.35;
              else for (let j = 0; j < D; j++) if (rng.next() < 0.5) v[j] = y[j] + stepScale * rng.next() * (X(r1)[j] - X(r2)[j]);
              tryMove(ag, v, "explore", false);
            } else {
              const delta = rng.next() < 0.5 ? 1 : -1;
              if (rng.next() < 0.65) {
                const Si = Math.exp(ag.fit / (Math.abs(best.fit) + 1e-6 + Math.abs(ag.fit)));
                for (let j = 0; j < D; j++) v[j] = X(r1)[j] + stepScale * 0.4 * Si * (X(r2)[j] - X(r3)[j]) - 0.05 * delta * gamma;
              } else {
                const tau4 = rng.next();
                for (let j = 0; j < D; j++) v[j] = B[j] + (0.2 * (1 - tau4) + tau4) * (B[j] - ag.pos[j]) * stepScale;
              }
              tryMove(ag, v, "exploit", false);
            }
          }
          break;
        }
        case "ho": {
          const half = Math.floor(N / 2);
          for (let i = 0; i < half; i++) {
            const ag = agents[i], v = vec(), I1 = rng.next() < 0.5 ? 1 : 2;
            for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * rng.next() * (B[j] - I1 * ag.pos[j]);
            tryMove(ag, v, "explore", false);
          }
          for (let i = half; i < N; i++) {
            const ag = agents[i];
            const P = randomVec();
            const pf = evalVec(P);
            const v = vec();
            for (let j = 0; j < D; j++) v[j] = pf < ag.fit ? P[j] + 0.25 * stepScale * rng.levy() * (P[j] - ag.pos[j]) : ag.pos[j] + 0.25 * stepScale * rng.levy() * (B[j] - ag.pos[j]);
            tryMove(ag, v, "escape", false);
          }
          const loc = (span * 0.25) / Math.max(1, iter);
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec();
            for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * (2 * rng.next() - 1) * loc;
            tryMove(ag, v, "exploit", false);
          }
          break;
        }
        case "eefo": {
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec();
            const E = 4 * Math.sin(1 - t) * Math.log(1 / Math.max(1e-6, rng.next()));
            if (E > 1) {
              const jj = pick(i), C = 0.5 * rng.randn() * stepScale;
              if (agents[jj].fit < ag.fit) for (let j = 0; j < D; j++) v[j] = X(jj)[j] + C * (mean[j] - ag.pos[j]);
              else for (let j = 0; j < D; j++) v[j] = ag.pos[j] + C * (mean[j] - X(jj)[j]);
              tryMove(ag, v, "explore", false);
            } else {
              const mode = rng.next();
              if (mode < 1 / 3) {
                const rad = (1 - t) * 0.12 * span;
                for (let j = 0; j < D; j++) v[j] = B[j] + stepScale * rng.randn() * rad;
                tryMove(ag, v, "exploit", false);
              } else if (mode < 2 / 3) {
                const r = rng.next(), eta = Math.exp(r * (1 - t)) * Math.cos(PI2 * r);
                for (let j = 0; j < D; j++) v[j] = B[j] + stepScale * eta * (B[j] - ag.pos[j]);
                tryMove(ag, v, "exploit", false);
              } else {
                for (let j = 0; j < D; j++) v[j] = B[j] + stepScale * 0.2 * rng.levy() * (B[j] - ag.pos[j]);
                tryMove(ag, v, "escape", false);
              }
            }
          }
          break;
        }

        // ---------------------------------------------------------- newly simulated algorithms
        case "apo": {
          // Arctic Puffin Optimization (Wang et al., 2024): population-level switch on B
          const Bf = 2 * Math.log(1 / Math.max(1e-9, rng.next())) * (1 - t);
          const cands = [];
          if (Bf > 0.5) {
            for (let i = 0; i < N; i++) {
              const ag = agents[i], r = pick(i), Y = vec();
              const alpha = rng.randn();
              const R = Math.round(0.5 * (0.05 + rng.next())) * alpha;
              for (let j = 0; j < D; j++) Y[j] = ag.pos[j] + stepScale * (ag.pos[j] - X(r)[j]) * rng.levy() + R;
              const Z = vec();
              const sw = Math.tan((rng.next() - 0.5) * Math.PI * 0.95);
              for (let j = 0; j < D; j++) Z[j] = Y[j] * Math.max(-4, Math.min(4, sw));
              if (fe < maxFE) cands.push(evalCand(Y, "explore"));
              if (fe < maxFE) cands.push(evalCand(Z, "escape"));
            }
          } else {
            const F = 0.5;
            for (let i = 0; i < N; i++) {
              const r1 = pick(i), r2 = pick(r1), r3 = pick(r2), W = vec();
              const useL = rng.next() >= 0.5;
              for (let j = 0; j < D; j++) W[j] = X(r1)[j] + stepScale * F * (useL ? rng.levy() : 1) * (X(r2)[j] - X(r3)[j]);
              const f = 0.1 * (rng.next() - 1) * (1 - t);
              const Y = vec();
              for (let j = 0; j < D; j++) Y[j] = W[j] * (1 + f);
              const Z = vec();
              const beta = rng.next() < 0.5 ? F : rng.next();
              for (let j = 0; j < D; j++) Z[j] = W[j] + beta * (X(r1)[j] - X(r2)[j]);
              if (fe < maxFE) cands.push(evalCand(W, "exploit"));
              if (fe < maxFE) cands.push(evalCand(Y, "exploit"));
              if (fe < maxFE) cands.push(evalCand(Z, "escape"));
            }
          }
          mergeSelect(cands.filter(cd => isFinite(cd.fit)));
          break;
        }
        case "bslo": {
          // Blood-Sucking Leech Optimizer (Bai et al., 2024)
          const m = 0.8, nDir = Math.floor(m * N);
          const W1 = (1 - t) * 0.12 * stepScale;
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec();
            if (i < nDir) {
              const wave = Math.sin(PI2 * rng.next());
              if (t < 0.5) {
                for (let j = 0; j < D; j++) { const L1 = (2 * rng.next() - 1) * stepScale; v[j] = ag.pos[j] + W1 * wave * ag.pos[j] - L1 * (B[j] - ag.pos[j]); }
                tryMove(ag, v, "explore", false);
              } else {
                for (let j = 0; j < D; j++) { const L2 = (2 * rng.next() - 1) * stepScale; v[j] = B[j] + W1 * wave * B[j] - L2 * Math.abs(B[j] - ag.pos[j]); }
                tryMove(ag, v, "exploit", false);
              }
            } else {
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * rng.levy() * (B[j] - ag.pos[j]);
              tryMove(ag, v, "escape", false);
            }
          }
          // re-tracking: re-seed stagnating leeches
          const limit = 10;
          for (const ag of agents) {
            if (ag.stall > limit && fe < maxFE && rng.next() < escapeRate + 0.3) {
              const v = randomVec();
              ag.pos = v; ag.fit = evalVec(v); ag.stall = 0; ag.phase = "escape";
              if (ag.fit < best.fit) best = { pos: Float64Array.from(v), fit: ag.fit };
            }
          }
          break;
        }
        case "eho": {
          // Elk Herd Optimizer (Al-Betar et al., 2024): rutting -> calving -> selection
          const Br = 0.2, nB = Math.max(1, Math.floor(Br * N));
          const ord = order();
          const bulls = ord.slice(0, nB);
          const worst = agents[ord[N - 1]].fit;
          const w = bulls.map(b => (worst - agents[b].fit) + 1e-12);
          const ws = w.reduce((a, b) => a + b, 0);
          const owner = new Array(N).fill(-1);
          for (let k = nB; k < N; k++) {
            let r = rng.next() * ws, b = 0;
            while (b < nB - 1 && r > w[b]) { r -= w[b]; b++; }
            owner[ord[k]] = bulls[b];
          }
          const cands = [];
          for (let i = 0; i < N && fe < maxFE; i++) {
            const v = vec();
            if (owner[i] === -1) {
              const h = bulls[rng.randInt(nB)] === i ? pick(i) : bulls[rng.randInt(nB)];
              for (let j = 0; j < D; j++) v[j] = X(i)[j] + rng.next() * stepScale * (X(h)[j] - X(i)[j]);
              cands.push(evalCand(v, "exploit"));
            } else {
              const bull = owner[i], r = pick(i);
              for (let j = 0; j < D; j++) v[j] = X(i)[j] + 2 * rng.next() * stepScale * (X(bull)[j] - X(i)[j]) + 2 * rng.next() * stepScale * (X(r)[j] - X(i)[j]);
              cands.push(evalCand(v, "explore"));
            }
          }
          mergeSelect(cands.filter(cd => isFinite(cd.fit)));
          break;
        }
        case "po_puma": {
          // Puma Optimizer (Abdollahzadeh et al., 2024): hyper-heuristic phase selection
          const runExplore = () => {
            const before = best.fit;
            for (let i = 0; i < N; i++) {
              const ag = agents[i];
              const [a, b, c2, d] = pickN(4, i);
              const G = 2 * rng.next() - 1;
              const Zv = vec();
              for (let j = 0; j < D; j++) Zv[j] = X(a)[j] + stepScale * G * (X(a)[j] - X(b)[j]) + stepScale * G * ((X(a)[j] - X(b)[j]) - (X(c2)[j] - X(d)[j]));
              const v = Float64Array.from(ag.pos);
              const jr = rng.randInt(D);
              for (let j = 0; j < D; j++) if (rng.next() < 0.5 || j === jr) v[j] = Zv[j];
              tryMove(ag, v, "explore", false);
            }
            return Math.max(0, before - best.fit);
          };
          const runExploit = () => {
            const before = best.fit;
            for (let i = 0; i < N; i++) {
              const ag = agents[i], v = vec();
              if (rng.next() >= 0.5) {
                const beta = rng.next() < 0.5 ? 0 : 1, alpha = 2 * rng.next() - 1;
                for (let j = 0; j < D; j++) v[j] = (mean[j] * (1 + 0.1 * rng.randn()) - Math.pow(-1, beta) * ag.pos[j] * 0.1) / (1 + Math.abs(alpha * rng.next()));
                for (let j = 0; j < D; j++) v[j] = 0.5 * (v[j] + B[j]) + 0.05 * span * (1 - t) * rng.randn() * stepScale;
              } else {
                const r1 = pick(i), r5 = -rng.next();
                for (let j = 0; j < D; j++) v[j] = B[j] + stepScale * Math.exp(r5) * (2 * rng.next() - 1) * (X(r1)[j] - ag.pos[j]);
              }
              tryMove(ag, v, "exploit", false);
            }
            return Math.max(0, before - best.fit);
          };
          if (iter <= 3) {
            mem.poScore.explore += runExplore();
            mem.poScore.exploit += runExploit();
          } else {
            const ph = mem.poScore.explore + mem.poUnused.explore >= mem.poScore.exploit + mem.poUnused.exploit ? "explore" : "exploit";
            const gain = ph === "explore" ? runExplore() : runExploit();
            const other = ph === "explore" ? "exploit" : "explore";
            mem.poScore[ph] = 0.7 * mem.poScore[ph] + gain;            // immediate + decayed historical reward
            mem.poUnused[ph] = 0;
            mem.poUnused[other] += 0.02 * (Math.abs(best.fit) + 1e-9);  // stagnation / diversity bonus f3
          }
          break;
        }
        case "parrot": {
          // Parrot Optimizer (Lian et al., 2024) — no greedy selection, as in the paper
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec();
            const st = 1 + rng.randInt(4);
            if (st === 1) {
              const k = rng.next() * Math.pow(Math.max(1e-9, 1 - t), 2 * t);
              for (let j = 0; j < D; j++) v[j] = (ag.pos[j] - B[j]) * rng.levy() * stepScale + k * mean[j];
              moveTo(ag, v, "explore");
            } else if (st === 2) {
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + B[j] * rng.levy() * stepScale * 0.1 + rng.next() * stepScale * 0.1 * span / 10;
              moveTo(ag, v, "exploit");
            } else if (st === 3) {
              if (rng.next() < 0.5) for (let j = 0; j < D; j++) v[j] = ag.pos[j] + 0.2 * rng.next() * (1 - t) * (mean[j] - ag.pos[j]);
              else for (let j = 0; j < D; j++) v[j] = ag.pos[j] + 0.2 * rng.next() * Math.exp(-t / Math.max(1e-3, rng.next())) * (mean[j] - ag.pos[j]);
              moveTo(ag, v, "exploit");
            } else {
              const c1 = rng.next() * Math.cos(0.5 * Math.PI * t), c2 = Math.cos(rng.next() * Math.PI) * Math.pow(t, 2 / T);
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + c1 * (B[j] - ag.pos[j]) - c2 * (ag.pos[j] - B[j]);
              moveTo(ag, v, "escape");
            }
          }
          break;
        }
        case "flo": {
          // Frilled Lizard Optimization (Falahah et al., 2024) — parameter-free
          for (let i = 0; i < N; i++) {
            const ag = agents[i];
            const pool = [];
            for (let k = 0; k < N; k++) if (agents[k].fit < ag.fit) pool.push(k);
            const SP = pool.length ? X(pool[rng.randInt(pool.length)]) : B;
            const I = rng.next() < 0.5 ? 1 : 2;
            let v = vec();
            for (let j = 0; j < D; j++) v[j] = ag.pos[j] + rng.next() * (SP[j] - I * ag.pos[j]);
            tryMove(ag, v, "explore", false);
            v = vec();
            for (let j = 0; j < D; j++) v[j] = ag.pos[j] + (1 - 2 * rng.next()) * span / Math.max(1, iter);
            tryMove(ag, v, "exploit", false);
          }
          break;
        }
        case "wo": {
          // Walrus Optimizer (Han et al., 2024): Danger = A·R with A = 2α, α = 1 − t/T, R = 2r − 1
          const alpha = 1 - t;
          const danger = 2 * alpha * (2 * rng.next() - 1);
          const safety = rng.next();
          const beta = 1 - 1 / (1 + Math.exp(10 * (0.5 - t)));
          const nM = Math.round(0.45 * N), nF = Math.round(0.45 * N);
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec();
            if (Math.abs(danger) >= 1) {
              const [m, n] = pickN(2, i);
              const r3 = rng.next();
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + stepScale * (X(m)[j] - X(n)[j]) * beta * r3 * r3;
              moveTo(ag, v, "explore");
            } else if (safety >= 0.5) {
              if (i < nM) {
                for (let j = 0; j < D; j++) v[j] = lb + halton(iter * N + i + 1, PRIMES[j % PRIMES.length]) * span;
                moveTo(ag, v, "explore");
              } else if (i < nM + nF) {
                const male = X(rng.randInt(Math.max(1, nM)));
                for (let j = 0; j < D; j++) v[j] = ag.pos[j] + alpha * (male[j] - ag.pos[j]) + (1 - alpha) * (B[j] - ag.pos[j]);
                moveTo(ag, v, "exploit");
              } else {
                const P = rng.next();
                for (let j = 0; j < D; j++) { const O = B[j] + ag.pos[j] * 0.05 * rng.levy(); v[j] = O - ag.pos[j] * P * 0.1 + (1 - P) * (B[j] - ag.pos[j]) * 0.5; }
                moveTo(ag, v, "escape");
              }
            } else if (Math.abs(danger) >= 0.5) {
              const r4 = rng.next();
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] * (2 * rng.next() - 1) * 0.1 + B[j] - Math.abs(B[j] - ag.pos[j]) * r4 * r4 * (2 * rng.next() - 1);
              moveTo(ag, v, "escape");
            } else {
              const S = second.fit < Infinity ? second.pos : B;
              for (let j = 0; j < D; j++) {
                const a1 = beta * rng.next() - beta, a2 = beta * rng.next() - beta;
                const b1 = Math.tan(rng.next() * Math.PI * 0.49), b2 = Math.tan(rng.next() * Math.PI * 0.49);
                const X1 = B[j] - a1 * Math.min(4, b1) * Math.abs(B[j] - ag.pos[j]);
                const X2 = S[j] - a2 * Math.min(4, b2) * Math.abs(S[j] - ag.pos[j]);
                v[j] = (X1 + X2) / 2;
              }
              moveTo(ag, v, "exploit");
            }
          }
          break;
        }
        case "artpo": {
          // Artificial Protozoa Optimizer (Wang et al., 2024)
          const ord = order();
          const rankOf = new Array(N);
          ord.forEach((idx, r) => { rankOf[idx] = r; });
          const pah = 0.5 * (1 + Math.cos(Math.PI * t));
          const pdf = 0.1 * rng.next();
          const nDR = Math.ceil(N * pdf);
          const drSet = new Set(pickN(Math.max(0, nDR), -1));
          const f = rng.next() * (1 + Math.cos(Math.PI * t));
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = Float64Array.from(ag.pos);
            const nMask = Math.max(1, Math.ceil(D * (rankOf[i] + 1) / N));
            const mask = pickDimensions(Math.min(D, nMask));
            if (drSet.has(i)) {
              const pdr = 0.5 * (1 + Math.cos((1 - (rankOf[i] + 1) / N) * Math.PI));
              if (rng.next() < pdr) { const r = randomVec(); for (let j = 0; j < D; j++) v[j] = r[j]; tryMove(ag, v, "escape", false); ag.phase = "escape"; continue; }
              const sgn = rng.next() < 0.5 ? 1 : -1;
              const mr = pickDimensions(Math.max(1, Math.ceil(D * rng.next())));
              for (const j of mr) v[j] = ag.pos[j] + sgn * rng.next() * (lb + rng.next() * span) * 0.1;
              tryMove(ag, v, "escape", false);
              continue;
            }
            if (rng.next() < pah) {
              const jj = pick(i), km = ord[Math.max(0, rankOf[i] - 1)], kp = ord[Math.min(N - 1, rankOf[i] + 1)];
              const wa = Math.exp(-Math.abs(agents[km].fit / (agents[kp].fit + 1e-12)));
              for (const j of mask) v[j] = ag.pos[j] + stepScale * f * (X(jj)[j] - ag.pos[j] + wa * (X(km)[j] - X(kp)[j]));
              tryMove(ag, v, "explore", false);
            } else {
              const im = ord[Math.max(0, rankOf[i] - 1)], ip = ord[Math.min(N - 1, rankOf[i] + 1)];
              const wh = Math.exp(-Math.abs(agents[im].fit / (agents[ip].fit + 1e-12)));
              for (const j of mask) {
                const near = (1 + rng.randn() * (1 - t) * 0.1) * ag.pos[j] + (B[j] - ag.pos[j]) * 0.3 * rng.next();
                v[j] = ag.pos[j] + stepScale * f * (near - ag.pos[j] + wh * (X(im)[j] - X(ip)[j]));
              }
              tryMove(ag, v, "exploit", false);
            }
          }
          break;
        }
        case "sfwoa":
        case "isfoa": {
          // Superb Fairy-wren Optimization (Jia et al., 2025); ISFOA adds adaptive weight + mutations (2026)
          const k = 0.2 * Math.sin(Math.PI / 2 - (Math.PI * t) / 2);
          const w = algoId === "isfoa" ? 0.9 - 0.5 * Math.pow(t, 2) : 1;
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec();
            const r = rng.next();
            const s = rng.next() * 20 + rng.next() * 20;
            if (r > 0.5) {
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + w * stepScale * span * (2 * rng.next() - 1) * 0.1 * (1 - t);
              tryMove(ag, v, "explore", false);
            } else if (s < 20) {
              const pc = rng.next();
              for (let j = 0; j < D; j++) v[j] = B[j] + w * stepScale * k * (B[j] - ag.pos[j]) * pc + (ag.pos[j] - B[j]) * (1 - pc) * 0.5;
              tryMove(ag, v, "exploit", false);
            } else {
              for (let j = 0; j < D; j++) v[j] = B[j] + w * stepScale * rng.levy() * (ag.pos[j] - B[j]);
              tryMove(ag, v, "escape", false);
            }
          }
          if (algoId === "isfoa") {
            const ord = order();
            const l1 = 1 - t * t, l2 = t * t;
            for (let q = 0; q < Math.max(1, Math.floor(N * 0.1)); q++) {
              const ag = agents[ord[q]], v = vec();
              for (let j = 0; j < D; j++) v[j] = B[j] * (1 + 0.1 * (l1 * rng.cauchy() + l2 * rng.randn())) + 1e-3 * span * rng.randn() * l1;
              tryMove(ag, v, "escape", false);
            }
            const ag = agents[ord[0]], v = vec();
            for (let j = 0; j < D; j++) v[j] = B[j] + B[j] * 0.1 * rng.studentT(Math.max(1, iter));
            tryMove(ag, v, "exploit", false);
          }
          break;
        }

        // ---------------------------------------------------------- classic insect-inspired algorithms (batch 1)
        case "acor": {
          // ACO_R (Socha & Dorigo, 2008): solution archive of size k = N, Gaussian-kernel sampling
          const q = 0.1, xi = 0.85;
          const ord = order();
          const k = N;
          const w = new Float64Array(k);
          let ws = 0;
          for (let l = 0; l < k; l++) { w[l] = Math.exp(-(l * l) / (2 * q * q * k * k)) / (q * k * Math.sqrt(2 * Math.PI)); ws += w[l]; }
          const cands = [];
          for (let a = 0; a < N && fe < maxFE; a++) {
            let r = rng.next() * ws, l = 0;
            while (l < k - 1 && r > w[l]) { r -= w[l]; l++; }
            const guide = X(ord[l]);
            const v = vec();
            for (let j = 0; j < D; j++) {
              let s = 0;
              for (let e = 0; e < k; e++) s += Math.abs(X(ord[e])[j] - guide[j]);
              const sigma = (xi * s) / (k - 1);
              v[j] = guide[j] + stepScale * sigma * rng.randn();
            }
            cands.push(evalCand(v, l < Math.max(1, Math.round(0.2 * k)) ? "exploit" : "explore"));
          }
          mergeSelect(cands.filter(cd => isFinite(cd.fit)));
          break;
        }
        case "abc": {
          // Artificial Bee Colony (Karaboga & Basturk, 2007): SN = N food sources, N onlookers, scouts
          const limit = Math.max(2, Math.round(P("limitFactor", 0.5) * N * D));
          const neighbour = (i, phase) => {
            const ag = agents[i], kk = pick(i), j = rng.randInt(D);
            const v = Float64Array.from(ag.pos);
            v[j] = ag.pos[j] + stepScale * (2 * rng.next() - 1) * (ag.pos[j] - X(kk)[j]);
            tryMove(ag, v, phase, false);
          };
          for (let i = 0; i < N; i++) neighbour(i, "explore");          // employed bees
          const fit = agents.map(ag => (ag.fit >= 0 ? 1 / (1 + ag.fit) : 1 + Math.abs(ag.fit)));
          const fs = fit.reduce((a, b) => a + b, 0);
          for (let o = 0; o < N; o++) {                                  // onlooker bees (roulette)
            let r = rng.next() * fs, i = 0;
            while (i < N - 1 && r > fit[i]) { r -= fit[i]; i++; }
            neighbour(i, "exploit");
          }
          let worst = -1;                                                // one scout per cycle
          for (let i = 0; i < N; i++) if (agents[i].stall > limit && (worst < 0 || agents[i].stall > agents[worst].stall)) worst = i;
          if (worst >= 0 && fe < maxFE) {
            const ag = agents[worst], v = randomVec();
            ag.pos = v; ag.fit = evalVec(v); ag.stall = 0; ag.phase = "escape";
            if (ag.fit < best.fit) best = { pos: Float64Array.from(v), fit: ag.fit };
          }
          break;
        }
        case "fa": {
          // Firefly Algorithm (Yang, 2009): attraction β0·exp(−γ r²) toward every brighter firefly
          const beta0 = P("beta0", 1), gamma = P("gammaScale", 1) * 2 / (D * span * span); // γ scaled so that γ·r² is O(1) for typical distances
          const alpha = P("alpha0", 0.2) * Math.pow(0.97, iter) * stepScale;
          const old = agents.map(a => Float64Array.from(a.pos));
          const oldF = agents.map(a => a.fit);
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = Float64Array.from(old[i]);
            let moved = false;
            for (let jj = 0; jj < N; jj++) {
              if (oldF[jj] >= oldF[i]) continue;
              let r2 = 0;
              for (let j = 0; j < D; j++) { const d = old[jj][j] - v[j]; r2 += d * d; }
              const beta = beta0 * Math.exp(-gamma * r2);
              for (let j = 0; j < D; j++) v[j] += beta * (old[jj][j] - v[j]) + alpha * (rng.next() - 0.5) * span;
              moved = true;
            }
            if (!moved) for (let j = 0; j < D; j++) v[j] += alpha * (rng.next() - 0.5) * span;
            moveTo(ag, v, moved ? "exploit" : "explore");
          }
          break;
        }
        case "mfo": {
          // Moth-Flame Optimization (Mirjalili, 2015): logarithmic spiral around a shrinking set of flames
          if (!mem.flames) mem.flames = agents.map(a => ({ pos: Float64Array.from(a.pos), fit: a.fit })).sort((a, b) => a.fit - b.fit);
          const flameNo = Math.max(1, Math.round(N - iter * (N - 1) / T));
          const a = -1 + iter * (-1 / T);
          const b = 1;
          for (let i = 0; i < N; i++) {
            const ag = agents[i];
            const F = mem.flames[Math.min(i, flameNo - 1)].pos;
            const v = vec();
            for (let j = 0; j < D; j++) {
              const dist = Math.abs(F[j] - ag.pos[j]);
              const tt = (a - 1) * rng.next() + 1;
              v[j] = dist * Math.exp(b * tt) * Math.cos(2 * Math.PI * tt) * stepScale + F[j];
            }
            moveTo(ag, v, i < flameNo ? (flameNo > N / 2 ? "explore" : "exploit") : "exploit");
          }
          const pool = mem.flames.concat(agents.map(m => ({ pos: Float64Array.from(m.pos), fit: m.fit })));
          pool.sort((p1, p2) => p1.fit - p2.fit);
          mem.flames = pool.slice(0, N);
          break;
        }
        case "boa": {
          // Butterfly Optimization Algorithm (Arora & Singh, 2019): fragrance f = c·I^a, switch p = 0.8
          if (mem.c === undefined) mem.c = 0.01;
          const p = 0.8, aexp = 0.1;
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec();
            const frag = mem.c * Math.pow(Math.abs(ag.fit) + 1e-12, aexp) * stepScale;
            const r = rng.next();
            if (rng.next() < p) {
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + (r * r * B[j] - ag.pos[j]) * frag;
              tryMove(ag, v, "exploit", false);
            } else {
              const [jx, kx] = pickN(2, i);
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + (r * r * X(jx)[j] - X(kx)[j]) * frag;
              tryMove(ag, v, "explore", false);
            }
          }
          mem.c = mem.c + 0.025 / (mem.c * T);
          break;
        }
        case "da": {
          // Dragonfly Algorithm (Mirjalili, 2016): separation, alignment, cohesion, food, enemy + Lévy
          const w = 0.9 - (iter * 0.5) / T;
          const myc = Math.max(0, 0.1 - iter * (0.1 / (T / 2)));
          const radius = (span / 4) + span * (iter / T) * 2;
          const dmax = span / 10;
          let worstAg = agents[0];
          for (const ag of agents) if (ag.fit > worstAg.fit) worstAg = ag;
          const Fd = B, En = worstAg.pos;
          const old = agents.map(a => Float64Array.from(a.pos));
          const oldV = agents.map(a => Float64Array.from(a.vel));
          for (let i = 0; i < N; i++) {
            const ag = agents[i];
            const s = 2 * rng.next() * myc, al = 2 * rng.next() * myc, co = 2 * rng.next() * myc, fo = 2 * rng.next(), en = myc;
            const S = vec(), A = vec(), C = vec();
            let nn = 0;
            for (let k = 0; k < N; k++) {
              if (k === i) continue;
              let d2 = 0;
              for (let j = 0; j < D; j++) { const d = old[k][j] - old[i][j]; d2 += d * d; }
              if (Math.sqrt(d2) <= radius * Math.sqrt(D / 2) && d2 > 0) {
                nn++;
                for (let j = 0; j < D; j++) { S[j] -= old[k][j] - old[i][j]; A[j] += oldV[k][j]; C[j] += old[k][j]; }
              }
            }
            const v = vec();
            if (nn > 0) {
              for (let j = 0; j < D; j++) {
                const Aj = A[j] / nn, Cj = C[j] / nn - old[i][j];
                const Fj = Fd[j] - old[i][j], Ej = En[j] + old[i][j];
                let dv = stepScale * (s * S[j] + al * Aj + co * Cj + fo * Fj + en * Ej) + w * ag.vel[j];
                dv = Math.max(-dmax, Math.min(dmax, dv));
                ag.vel[j] = dv;
                v[j] = old[i][j] + dv;
              }
              moveTo(ag, v, myc > 0.03 ? "explore" : "exploit");
            } else {
              for (let j = 0; j < D; j++) { v[j] = old[i][j] + 0.01 * rng.levy() * old[i][j] * stepScale; ag.vel[j] = 0; }
              moveTo(ag, v, "escape");
            }
          }
          break;
        }
        case "alo": {
          // Ant Lion Optimizer (Mirjalili, 2015): bounded random walks around a roulette antlion and the elite
          if (!mem.antlions) mem.antlions = agents.map(a => ({ pos: Float64Array.from(a.pos), fit: a.fit })).sort((a, b) => a.fit - b.fit);
          const tt = Math.min(1, iter / T);
          let wexp = 1;
          if (tt > 0.95) wexp = 6; else if (tt > 0.9) wexp = 5; else if (tt > 0.75) wexp = 4; else if (tt > 0.5) wexp = 3; else if (tt > 0.1) wexp = 2;
          const I = tt > 0.1 ? Math.pow(10, wexp) * tt : 1;
          const L = Math.max(8, Math.min(64, Math.round(T)));     // random-walk length (discretised to ≤ 64 steps for speed)
          const step = Math.max(1, Math.min(L, Math.round(tt * L)));
          const fitW = mem.antlions.map(a => 1 / (1 + Math.max(0, a.fit - mem.antlions[0].fit)));
          const fwS = fitW.reduce((x, y) => x + y, 0);
          const walkAround = (centre) => {
            const out = vec();
            for (let j = 0; j < D; j++) {
              // c^t = lb / I, d^t = ub / I, each re-centred on the antlion with a random sign (Mirjalili, 2015)
              const c = (rng.next() < 0.5 ? lb / I : -lb / I) + centre[j];
              const d = (rng.next() >= 0.5 ? ub / I : -ub / I) + centre[j];
              let s = 0, mn = 0, mx = 0, at = 0;
              for (let k = 1; k <= L; k++) {
                s += rng.next() > 0.5 ? 1 : -1;
                if (s < mn) mn = s; if (s > mx) mx = s;
                if (k === step) at = s;
              }
              out[j] = mx - mn > 0 ? ((at - mn) * (d - c)) / (mx - mn) + c : centre[j];
            }
            return out;
          };
          for (let i = 0; i < N; i++) {
            const ag = agents[i];
            let r = rng.next() * fwS, sel = 0;
            while (sel < N - 1 && r > fitW[sel]) { r -= fitW[sel]; sel++; }
            const RA = walkAround(mem.antlions[sel].pos);
            const RE = walkAround(mem.antlions[0].pos);
            const v = vec();
            for (let j = 0; j < D; j++) v[j] = (RA[j] + RE[j]) / 2;
            moveTo(ag, v, I > 100 ? "exploit" : "explore");
          }
          const pool = mem.antlions.concat(agents.map(a => ({ pos: Float64Array.from(a.pos), fit: a.fit })));
          pool.sort((p1, p2) => p1.fit - p2.fit);
          mem.antlions = pool.slice(0, N);
          if (mem.antlions[0].fit < best.fit) best = { pos: Float64Array.from(mem.antlions[0].pos), fit: mem.antlions[0].fit };
          break;
        }
        case "goa": {
          // Grasshopper Optimisation Algorithm (Saremi, Mirjalili & Lewis, 2017)
          const cmax = 1, cmin = 1e-5;
          const cc = cmax - iter * ((cmax - cmin) / T);
          const sfun = (r) => 0.5 * Math.exp(-r / 1.5) - Math.exp(-r);
          const old = agents.map(a => Float64Array.from(a.pos));
          for (let i = 0; i < N; i++) {
            const ag = agents[i], Sv = vec();
            for (let k = 0; k < N; k++) {
              if (k === i) continue;
              let d2 = 0;
              for (let j = 0; j < D; j++) { const d = old[k][j] - old[i][j]; d2 += d * d; }
              const dist = Math.sqrt(d2) + 1e-14;
              const sij = sfun(2 + (dist % 2));
              for (let j = 0; j < D; j++) Sv[j] += ((ub - lb) * cc / 2) * sij * ((old[k][j] - old[i][j]) / dist);
            }
            const v = vec();
            for (let j = 0; j < D; j++) v[j] = cc * Sv[j] * stepScale + B[j];
            moveTo(ag, v, cc > 0.5 ? "explore" : "exploit");
          }
          break;
        }

        // ================================================== classic insects, batch 2
        case "sso": {
          // Social Spider Optimization (Cuevas et al., 2013): females / males, vibrations, mating
          if (!mem.sso) {
            const nf = Math.max(2, Math.floor((0.9 - rng.next() * 0.25) * N));
            mem.sso = { nf };
          }
          const nf = Math.min(N - 1, mem.sso.nf);
          let fb = Infinity, fw = -Infinity;
          for (const ag of agents) { if (ag.fit < fb) fb = ag.fit; if (ag.fit > fw) fw = ag.fit; }
          const wgt = agents.map(ag => (fw - fb > 0 ? (fw - ag.fit) / (fw - fb) : 1));
          // distances are normalised by the box diagonal so exp(-d²) stays informative in any dimension
          const diag2 = span * span * D;
          const vib = (i, j) => {
            let d2 = 0;
            for (let k = 0; k < D; k++) { const e = X(i)[k] - X(j)[k]; d2 += e * e; }
            return wgt[j] * Math.exp(-(d2 / diag2) * 25);
          };
          let ib = 0;
          for (let i = 1; i < N; i++) if (agents[i].fit < agents[ib].fit) ib = i;
          const nearestBetter = (i, from, to) => {
            let jb = -1, db = Infinity;
            for (let j = from; j < to; j++) {
              if (j === i || wgt[j] <= wgt[i]) continue;
              let d2 = 0;
              for (let k = 0; k < D; k++) { const e = X(i)[k] - X(j)[k]; d2 += e * e; }
              if (d2 < db) { db = d2; jb = j; }
            }
            return jb;
          };
          const newPos = [];
          for (let i = 0; i < nf; i++) {                                   // females
            const v = vec(), a = rng.next(), b = rng.next(), dl = rng.next();
            const c = nearestBetter(i, 0, N);
            const sign = rng.next() < 0.7 ? 1 : -1;                         // PF = 0.7 attraction / repulsion
            for (let k = 0; k < D; k++) {
              const tc = c >= 0 ? vib(i, c) * (X(c)[k] - X(i)[k]) : 0;
              const tb = vib(i, ib) * (X(ib)[k] - X(i)[k]);
              v[k] = X(i)[k] + sign * (a * tc + b * tb) + dl * (rng.next() - 0.5) * stepScale * span * 0.05 * (1 - t);
            }
            newPos.push([i, v, sign > 0 ? "exploit" : "explore"]);
          }
          const mw = [];
          for (let i = nf; i < N; i++) mw.push(wgt[i]);
          const med = mw.slice().sort((p, q) => p - q)[Math.floor(mw.length / 2)];
          let wsum = 0;
          const wmean = vec();
          for (let i = nf; i < N; i++) { wsum += wgt[i]; for (let k = 0; k < D; k++) wmean[k] += wgt[i] * X(i)[k]; }
          for (let k = 0; k < D; k++) wmean[k] = wsum > 0 ? wmean[k] / wsum : mean[k];
          const dominant = [];
          for (let i = nf; i < N; i++) {                                    // males
            const v = vec(), a = rng.next(), dl = rng.next();
            if (wgt[i] > med) {
              dominant.push(i);
              let jf = -1, db = Infinity;
              for (let j = 0; j < nf; j++) {
                let d2 = 0;
                for (let k = 0; k < D; k++) { const e = X(i)[k] - X(j)[k]; d2 += e * e; }
                if (d2 < db) { db = d2; jf = j; }
              }
              for (let k = 0; k < D; k++) v[k] = X(i)[k] + a * vib(i, jf) * (X(jf)[k] - X(i)[k]) + dl * (rng.next() - 0.5) * stepScale * span * 0.05 * (1 - t);
              newPos.push([i, v, "exploit"]);
            } else {
              for (let k = 0; k < D; k++) v[k] = X(i)[k] + a * (wmean[k] - X(i)[k]);
              newPos.push([i, v, "explore"]);
            }
          }
          for (const [i, v, ph] of newPos) moveTo(agents[i], v, ph);
          // mating: each dominant male mates with the females inside radius r = Σ(ub − lb) / (2D)
          const rMate = (span * D) / (2 * D);
          for (const m of dominant) {
            if (fe >= maxFE) break;
            const group = [m];
            for (let j = 0; j < nf; j++) {
              let d2 = 0;
              for (let k = 0; k < D; k++) { const e = X(m)[k] - X(j)[k]; d2 += e * e; }
              if (Math.sqrt(d2) <= rMate) group.push(j);
            }
            if (group.length < 2) continue;
            const wg = group.map(g => Math.max(1e-12, (fw - agents[g].fit) / Math.max(1e-300, fw - fb)));
            const ws = wg.reduce((p, q) => p + q, 0);
            const child = vec();
            for (let k = 0; k < D; k++) {
              let r = rng.next() * ws, q = 0;
              while (q < group.length - 1 && r > wg[q]) { r -= wg[q]; q++; }
              child[k] = X(group[q])[k];
            }
            repair(child, false);
            const fc = evalVec(child);
            let iw = 0;
            for (let i = 1; i < N; i++) if (agents[i].fit > agents[iw].fit) iw = i;
            if (fc < agents[iw].fit) {
              const ag = agents[iw];
              ag.pos = child; ag.fit = fc; ag.phase = "exploit"; ag.stall = 0;
              if (fc < best.fit) best = { pos: Float64Array.from(child), fit: fc };
            }
          }
          break;
        }
        case "bwo": {
          // Black Widow Optimization (Hayyolalam & Pourhaji Kazem, 2020): procreate, cannibalise, mutate
          const PP = P("PP", 0.6), CR = P("CR", 0.44), PM = P("PM", 0.4);
          const ord = order();
          const nr = Math.max(2, Math.round(PP * N) & ~1);
          const parents = ord.slice(0, nr);
          const pool = [];
          const pairs = Math.max(1, Math.round(D / 2));
          for (let p = 0; p + 1 < parents.length; p += 2) {
            if (fe >= maxFE) break;
            const ia = rng.next() < 0.5 ? parents[p] : parents[p + 1];
            const ib = ia === parents[p] ? parents[p + 1] : parents[p];
            // the fitter parent is the mother; the father is eaten (sexual cannibalism)
            const mom = agents[ia].fit <= agents[ib].fit ? ia : ib, dad = mom === ia ? ib : ia;
            const brood = [];
            for (let c = 0; c < pairs && fe < maxFE; c++) {
              const y1 = vec(), y2 = vec();
              for (let k = 0; k < D; k++) {
                const al = rng.next();
                y1[k] = al * X(mom)[k] + (1 - al) * X(dad)[k];
                y2[k] = al * X(dad)[k] + (1 - al) * X(mom)[k];
              }
              brood.push(evalCand(y1, "explore"));
              if (fe < maxFE) brood.push(evalCand(y2, "explore"));
            }
            brood.push({ pos: Float64Array.from(X(mom)), fit: agents[mom].fit, phase: "exploit" });
            brood.sort((u, w) => u.fit - w.fit);
            const keep = Math.max(1, Math.round((1 - CR) * brood.length));   // sibling cannibalism
            for (let q = 0; q < keep; q++) pool.push(brood[q]);
          }
          const nm = Math.max(1, Math.round(PM * N));
          for (let q = 0; q < nm && fe < maxFE; q++) {                       // mutation: swap two coordinates
            const src = agents[parents[rng.randInt(parents.length)]].pos;
            const v = Float64Array.from(src);
            if (D > 1) {
              const a = rng.randInt(D);
              let b = rng.randInt(D);
              if (b === a) b = (a + 1) % D;
              const tmp = v[a]; v[a] = v[b]; v[b] = tmp;
            } else v[0] = lb + rng.next() * span;
            pool.push(evalCand(v, "escape"));
          }
          pool.sort((u, w) => u.fit - w.fit);
          if (pool.length < N) {                                             // too few survivors: keep the best old widows
            for (const i of ord) { if (pool.length >= N) break; pool.push({ pos: Float64Array.from(X(i)), fit: agents[i].fit, phase: agents[i].phase }); }
            pool.sort((u, w) => u.fit - w.fit);
          }
          for (let i = 0; i < N; i++) {
            const p = pool[i];
            agents[i].pos = Float64Array.from(p.pos); agents[i].fit = p.fit; agents[i].phase = p.phase;
            if (p.fit < best.fit) best = { pos: Float64Array.from(p.pos), fit: p.fit };
          }
          break;
        }
        case "foa": {
          // Fruit Fly Optimization (Pan, 2012), direct-coordinate form: osphresis search, vision flight
          if (!mem.foa) mem.foa = { swarm: Float64Array.from(B), fit: best.fit };
          const L = 0.05 * span * stepScale;                                 // fixed random flight range
          let jb = -1;
          for (let i = 0; i < N; i++) {
            const v = vec();
            for (let k = 0; k < D; k++) v[k] = mem.foa.swarm[k] + L * (2 * rng.next() - 1);
            moveTo(agents[i], v, "explore");
            if (jb < 0 || agents[i].fit < agents[jb].fit) jb = i;
          }
          if (agents[jb].fit < mem.foa.fit) {                               // vision: swarm flies to the best smell
            mem.foa.swarm = Float64Array.from(X(jb)); mem.foa.fit = agents[jb].fit;
            agents[jb].phase = "exploit";
          }
          break;
        }
        case "dfo": {
          // Dispersive Flies Optimisation (al-Rifaie, 2014): ring neighbours, swarm best, disturbance
          const DELTA = 0.001;
          let sb = 0;
          for (let i = 1; i < N; i++) if (agents[i].fit < agents[sb].fit) sb = i;
          const snap = agents.map(a => ({ pos: Float64Array.from(a.pos), fit: a.fit }));
          for (let i = 0; i < N; i++) {
            if (i === sb) continue;                                           // elitist: the best fly is not updated
            const l = (i - 1 + N) % N, r = (i + 1) % N;
            const nb = snap[l].fit < snap[r].fit ? l : r;
            const v = vec();
            let disturbed = false;
            for (let k = 0; k < D; k++) {
              if (rng.next() < DELTA) { v[k] = lb + rng.next() * span; disturbed = true; }
              else v[k] = snap[nb].pos[k] + rng.next() * (snap[sb].pos[k] - snap[i].pos[k]);
            }
            moveTo(agents[i], v, disturbed ? "escape" : "exploit");
          }
          break;
        }
        case "mbo": {
          // Monarch Butterfly Optimization (Wang, Deb & Cui, 2019): migration + butterfly adjusting
          const p = 5 / 12, peri = 1.2, BAR = 5 / 12, Smax = 1.0, KEEP = 2;
          const ord = order();
          const n1 = Math.ceil(p * N);
          const land1 = ord.slice(0, n1), land2 = ord.slice(n1);
          const elite = ord.slice(0, KEEP).map(i => ({ pos: Float64Array.from(X(i)), fit: agents[i].fit }));
          const alpha = Smax / (iter * iter);
          const snapX = agents.map(a => Float64Array.from(a.pos));
          const news = [];
          for (const i of land1) {                                          // migration operator
            const v = vec();
            for (let k = 0; k < D; k++) {
              const r = rng.next() * peri;
              const src = r <= p ? land1[rng.randInt(land1.length)] : (land2.length ? land2[rng.randInt(land2.length)] : land1[rng.randInt(land1.length)]);
              v[k] = snapX[src][k];
            }
            news.push([i, v, "explore"]);
          }
          for (const j of land2) {                                          // butterfly adjusting operator
            const v = vec();
            const r3 = land2[rng.randInt(land2.length)];
            for (let k = 0; k < D; k++) {
              if (rng.next() <= p) v[k] = B[k];
              else {
                v[k] = snapX[r3][k];
                if (rng.next() > BAR) v[k] += alpha * (rng.levy() - 0.5) * stepScale * span * 0.1;
              }
            }
            news.push([j, v, "exploit"]);
          }
          for (const [i, v, ph] of news) moveTo(agents[i], v, ph);
          // elitism: the KEEP best of the previous generation replace the current worst
          const ow = order().reverse();
          for (let q = 0; q < KEEP && q < ow.length; q++) {
            const w = agents[ow[q]];
            if (elite[q].fit < w.fit) { w.pos = elite[q].pos; w.fit = elite[q].fit; w.phase = "exploit"; }
          }
          break;
        }
        case "bas": {
          // Beetle Antennae Search (Jiang & Li, 2017): one beetle per agent, two antennae probes
          if (!mem.bas) mem.bas = { d: 0.1 * span, delta: 0.2 * span * stepScale };
          const { d, delta } = mem.bas;
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], b = vec();
            let nb = 0;
            for (let k = 0; k < D; k++) { b[k] = rng.randn(); nb += b[k] * b[k]; }
            nb = Math.sqrt(nb) + 1e-12;
            const xr = vec(), xl = vec();
            for (let k = 0; k < D; k++) { b[k] /= nb; xr[k] = ag.pos[k] + d * b[k]; xl[k] = ag.pos[k] - d * b[k]; }
            repair(xr, false); repair(xl, false);
            const fr = evalVec(xr), fl = evalVec(xl);
            if (fr < best.fit) best = { pos: Float64Array.from(xr), fit: fr };
            if (fl < best.fit) best = { pos: Float64Array.from(xl), fit: fl };
            const sg = Math.sign(fr - fl);
            const v = vec();
            for (let k = 0; k < D; k++) v[k] = ag.pos[k] - delta * b[k] * sg;
            moveTo(ag, v, "exploit");
          }
          mem.bas.d = 0.95 * d + 0.002 * span;                              // antenna length (d ← 0.95d + 0.01 in the paper's units)
          mem.bas.delta = 0.95 * delta;                                      // step size
          break;
        }
        case "glowworm": {
          // Glowworm Swarm Optimization (Krishnanand & Ghose, 2009): luciferin, adaptive decision range
          const RHO = 0.4, GAMMA = 0.6, BETA = 0.08, NT = 5;
          const rs = 0.5 * span * Math.sqrt(D / 2), s = 0.01 * span * stepScale;
          if (!mem.gw) mem.gw = { l: new Float64Array(N).fill(5), rd: new Float64Array(N).fill(rs) };
          const { l, rd } = mem.gw;
          for (let i = 0; i < N; i++) l[i] = (1 - RHO) * l[i] + GAMMA * (-agents[i].fit);   // minimisation: J = −f
          const snapX = agents.map(a => Float64Array.from(a.pos));
          for (let i = 0; i < N; i++) {
            const nbr = [], dist = [];
            for (let j = 0; j < N; j++) {
              if (j === i || l[j] <= l[i]) continue;
              let d2 = 0;
              for (let k = 0; k < D; k++) { const e = snapX[j][k] - snapX[i][k]; d2 += e * e; }
              const dd = Math.sqrt(d2);
              if (dd < rd[i] && dd > 0) { nbr.push(j); dist.push(dd); }
            }
            if (nbr.length) {
              const w = nbr.map(j => l[j] - l[i]);
              const ws = w.reduce((p, q) => p + q, 0);
              let r = rng.next() * ws, q = 0;
              while (q < nbr.length - 1 && r > w[q]) { r -= w[q]; q++; }
              const j = nbr[q], v = vec();
              for (let k = 0; k < D; k++) v[k] = snapX[i][k] + s * (snapX[j][k] - snapX[i][k]) / dist[q];
              moveTo(agents[i], v, "exploit");
            } else agents[i].phase = "explore";
            rd[i] = Math.min(rs, Math.max(0, rd[i] + BETA * (NT - nbr.length)));
          }
          break;
        }
        case "fdo": {
          // Fitness Dependent Optimizer (Abdullah & Ahmed, 2019): fitness-weighted pace, Lévy r in [−1, 1]
          const WF = 0;
          if (!mem.fdo) mem.fdo = agents.map(() => vec());
          const pace = mem.fdo;
          for (let i = 0; i < N; i++) {
            if (fe >= maxFE) break;
            const ag = agents[i];
            const r = Math.max(-1, Math.min(1, rng.levy()));
            const fw = ag.fit === 0 ? 0 : Math.abs(best.fit / ag.fit) - WF;
            const p = vec();
            if (fw === 1 || fw === 0 || !isFinite(fw) || fw > 1 || fw < 0) for (let k = 0; k < D; k++) p[k] = ag.pos[k] * r * stepScale;
            else if (r < 0) for (let k = 0; k < D; k++) p[k] = -(ag.pos[k] - B[k]) * fw;
            else for (let k = 0; k < D; k++) p[k] = (ag.pos[k] - B[k]) * fw;
            const v = vec();
            for (let k = 0; k < D; k++) v[k] = ag.pos[k] + p[k];
            if (tryMove(ag, v, r < 0 ? "exploit" : "explore", false)) { pace[i] = p; continue; }
            // otherwise retry with the previous successful pace
            let nz = false;
            for (let k = 0; k < D; k++) if (pace[i][k] !== 0) { nz = true; break; }
            if (nz && fe < maxFE) {
              const v2 = vec();
              for (let k = 0; k < D; k++) v2[k] = ag.pos[k] + pace[i][k];
              tryMove(ag, v2, "exploit", false);
            }
          }
          break;
        }
        // ================================================== classic insects, batch 3
        case "slo": {
          // Seven-spot Ladybird Optimization (Wang, Zhu & Huang, 2013): patches, extensive / intensive search,
          // dispersal of stalled ladybirds around gbest. The paper splits every dimension in two (2^D patches,
          // 20 ladybirds each); with a fixed population the atlas splits only the first b coordinates (2^b patches,
          // b chosen so that each patch holds about five ladybirds on average).
          const LIMIT = 100;
          if (!mem.slo) {
            const b = Math.max(1, Math.min(D, Math.floor(Math.log2(N / 5))));
            mem.slo = { b, lbest: new Map() };
          }
          const { b, lbest } = mem.slo;
          const mid = lb + span / 2;
          const patchOf = (x) => { let p = 0; for (let k = 0; k < b; k++) if (x[k] >= mid) p |= 1 << k; return p; };
          for (const ag of agents) {                         // refresh patch memories with the ladybirds' own bests
            const p = patchOf(ag.pbest), cur = lbest.get(p);
            if (!cur || ag.pfit < cur.fit) lbest.set(p, { pos: Float64Array.from(ag.pbest), fit: ag.pfit });
          }
          const c = 10 - 8 * t, vmax = 0.2 * span;
          for (const ag of agents) {
            if (fe >= maxFE) break;
            const v = vec();
            if (ag.stall > LIMIT) {                          // dispersal around gbest
              for (let k = 0; k < D; k++) v[k] = B[k] + (2 * rng.next() - 1) * 0.01 * span;
              ag.stall = 0;
              moveTo(ag, v, "escape");
            } else {
              const intensive = rng.next() < 0.5;            // the paper gives no switching rule: 50 / 50
              const L = lbest.get(patchOf(ag.pos));
              const target = intensive && L ? L.pos : ag.pbest;
              const eps = (intensive ? 1e-8 : 1e-4) * span;
              for (let k = 0; k < D; k++) {
                let vel = c * rng.next() * (target[k] - ag.pos[k]) + rng.next() * eps;
                vel = Math.max(-vmax, Math.min(vmax, vel)) * stepScale;
                v[k] = ag.pos[k] + vel;
              }
              moveTo(ag, v, intensive ? "exploit" : "explore");
            }
            if (ag.fit < ag.pfit) { ag.pbest = Float64Array.from(ag.pos); ag.pfit = ag.fit; ag.stall = 0; }
            else ag.stall++;
          }
          break;
        }
        case "bso": {
          // Beetle Swarm Optimization (Wang & Yang, 2018): PSO velocity + beetle-antennae increment.
          // Values the paper leaves unspecified are set here: λ = 0.4, c1 = c2 = 2, δ0 = 1 (δ multiplies V),
          // d = δ / 2, |V| ≤ 0.2·span. The sign is taken so that the increment moves toward the better antenna.
          const LAMBDA = 0.4, C1 = 2, C2 = 2, ETA = 0.95, vmax = 0.2 * span;
          if (!mem.bso) mem.bso = { delta: 1 };
          const delta = mem.bso.delta, d = delta / 2;
          const w = 0.9 - 0.5 * t;
          for (const ag of agents) {
            if (fe >= maxFE) break;
            const xr = vec(), xl = vec();
            for (let k = 0; k < D; k++) { xr[k] = ag.pos[k] + ag.vel[k] * d / 2; xl[k] = ag.pos[k] - ag.vel[k] * d / 2; }
            repair(xr, false); repair(xl, false);
            const fr = evalVec(xr), fl = evalVec(xl);
            if (fr < best.fit) best = { pos: Float64Array.from(xr), fit: fr };
            if (fl < best.fit) best = { pos: Float64Array.from(xl), fit: fl };
            const sg = -Math.sign(fr - fl);                  // + when the right antenna (along +V) smells better
            const v = vec();
            for (let k = 0; k < D; k++) {
              const xi = delta * ag.vel[k] * sg;
              v[k] = ag.pos[k] + LAMBDA * ag.vel[k] + (1 - LAMBDA) * xi;
            }
            moveTo(ag, v, Math.abs(sg) > 0 && delta > 0.05 ? "explore" : "exploit");
            if (ag.fit < ag.pfit) { ag.pbest = Float64Array.from(ag.pos); ag.pfit = ag.fit; }
            for (let k = 0; k < D; k++) {
              ag.vel[k] = Math.max(-vmax, Math.min(vmax, w * ag.vel[k] + C1 * rng.next() * (ag.pbest[k] - ag.pos[k]) + C2 * rng.next() * (B[k] - ag.pos[k])));
            }
          }
          mem.bso.delta = ETA * delta;
          break;
        }
        // ================================================== batch 4 (Nature-Inspired-Algorithms list)
        case "cs": {
          // Cuckoo Search (Yang & Deb, 2009), following Yang's reference implementation:
          // Lévy flights scaled by 0.01·(x − best), greedy nest replacement, then a fraction pa of
          // components rebuilt by a biased random walk between two random nests.
          const PA = 0.25;
          for (const ag of agents) {
            if (fe >= maxFE) break;
            const v = vec();
            for (let k = 0; k < D; k++) v[k] = ag.pos[k] + 0.01 * rng.levy() * (ag.pos[k] - B[k]) * rng.randn() * stepScale;
            tryMove(ag, v, "explore", false);
          }
          const snap = agents.map(a => Float64Array.from(a.pos));
          const p1 = agents.map((_, i) => i).sort(() => rng.next() - 0.5), p2 = agents.map((_, i) => i).sort(() => rng.next() - 0.5);
          for (let i = 0; i < N; i++) {
            if (fe >= maxFE) break;
            const r = rng.next(), v = vec();
            let any = false;
            for (let k = 0; k < D; k++) {
              const discovered = rng.next() > PA;
              v[k] = snap[i][k] + (discovered ? r * (snap[p1[i]][k] - snap[p2[i]][k]) : 0);
              any = any || discovered;
            }
            if (any) tryMove(agents[i], v, "escape", false);
          }
          break;
        }
        case "ba": {
          // Bat Algorithm (Yang, 2010), standard version of Yang's code: frequency-tuned velocities,
          // local walk around the best when rand < r, acceptance if better and rand > A.
          if (!mem.ba) { mem.ba = { A: 1, t: 0 }; agents.forEach(a => a.vel.fill(0)); }
          const ALPHA = 0.97, GAMMA = 0.1, FMIN = 0, FMAX = 2;
          const r = 1 - Math.exp(-GAMMA * mem.ba.t);
          mem.ba.A *= ALPHA;
          const A = mem.ba.A;
          for (const ag of agents) {
            if (fe >= maxFE) break;
            const fr = FMIN + (FMAX - FMIN) * rng.next(), s = vec();
            for (let k = 0; k < D; k++) { ag.vel[k] += (ag.pos[k] - B[k]) * fr; s[k] = ag.pos[k] + ag.vel[k]; }
            let local = false;
            if (rng.next() < r) { local = true; for (let k = 0; k < D; k++) s[k] = B[k] + 0.01 * span * rng.randn() * A * stepScale; }
            repair(s, false);
            const f = evalVec(s);
            if (f < best.fit) best = { pos: Float64Array.from(s), fit: f };
            ag.phase = local ? "exploit" : "explore";
            if (f <= ag.fit && rng.next() > A) { ag.pos = s; ag.fit = f; ag.stall = 0; } else ag.stall++;
          }
          mem.ba.t++;
          break;
        }
        case "fpa": {
          // Flower Pollination Algorithm (Yang, 2012): global pollination by Lévy flight toward the best
          // with probability p = 0.8 (L = 0.01·Lévy, as in Yang's code), else local pollination; greedy.
          const P = 0.8;
          const snap = agents.map(a => Float64Array.from(a.pos));
          for (let i = 0; i < N; i++) {
            if (fe >= maxFE) break;
            const ag = agents[i], v = vec();
            const global = rng.next() < P;
            if (global) for (let k = 0; k < D; k++) v[k] = ag.pos[k] + 0.01 * rng.levy() * (ag.pos[k] - B[k]) * stepScale;
            else {
              const j = rng.randInt(N), kk = rng.randInt(N), e = rng.next();
              for (let k = 0; k < D; k++) v[k] = ag.pos[k] + e * (snap[j][k] - snap[kk][k]);
            }
            tryMove(ag, v, global ? "explore" : "exploit", false);
          }
          break;
        }
        case "cso": {
          // Chicken Swarm Optimization (Meng et al., 2014), following the authors' MATLAB code:
          // roosters, hens (with a mate rooster) and chicks (with a mother hen); hierarchy rebuilt every G iterations.
          const G = 10, rNum = Math.max(1, Math.round(N * 0.15)), hNum = Math.max(1, Math.round(N * 0.7)), cNum = N - rNum - hNum;
          const mNum = Math.max(1, Math.round(hNum * 0.5));
          if (!mem.cso || (iter - 1) % G === 0) {
            const sorted = agents.map((_, i) => i).sort((a, b) => agents[a].pfit - agents[b].pfit);
            const hens = sorted.slice(rNum, rNum + hNum);
            const mothers = hens.slice().sort(() => rng.next() - 0.5).slice(0, mNum);
            const mate = hens.map((_, h) => (h < rNum ? h : rng.randInt(rNum)));           // every rooster has ≥ 1 hen
            mem.cso = { sorted, mate, mother: Array.from({ length: Math.max(0, cNum) }, () => mothers[rng.randInt(mNum)]) };
          }
          const { sorted, mate, mother } = mem.cso;
          const PX = (r) => agents[sorted[r]].pbest, PF = (r) => agents[sorted[r]].pfit;
          const newPos = [];
          for (let r = 0; r < rNum; r++) {                       // roosters
            let o = rng.randInt(rNum); if (rNum > 1) while (o === r) o = rng.randInt(rNum);
            const sigma = PF(r) <= PF(o) ? 1 : Math.exp((PF(o) - PF(r)) / (Math.abs(PF(r)) + 1e-300));
            const v = vec();
            for (let k = 0; k < D; k++) v[k] = PX(r)[k] * (1 + sigma * rng.randn() * stepScale);
            newPos.push([sorted[r], v, "explore"]);
          }
          for (let h = 0; h < hNum; h++) {                       // hens
            const r = rNum + h, m = mate[h];
            let o = rng.randInt(r + 1); while (o === m) o = rng.randInt(r + 1);   // a better-ranked chicken (not the mate)
            const c1 = Math.min(1, Math.exp((PF(r) - PF(m)) / (Math.abs(PF(r)) + 1e-300)));
            const c2 = Math.min(1, Math.exp(PF(o) - PF(r)));
            const v = vec(), a = rng.next, ra = vec();
            for (let k = 0; k < D; k++) v[k] = PX(r)[k] + (PX(m)[k] - PX(r)[k]) * c1 * rng.next() + (PX(o)[k] - PX(r)[k]) * c2 * rng.next();
            newPos.push([sorted[r], v, "exploit"]);
          }
          for (let c = 0; c < cNum; c++) {                       // chicks follow their mother
            const r = rNum + hNum + c, mo = mother[c], FL = 0.5 + 0.4 * rng.next();
            const v = vec(), mpos = agents[mo].pbest;
            for (let k = 0; k < D; k++) v[k] = PX(r)[k] + (mpos[k] - PX(r)[k]) * FL;
            newPos.push([sorted[r], v, "exploit"]);
          }
          for (const [i, v, ph] of newPos) {
            const ag = agents[i];
            moveTo(ag, v, ph);
            if (ag.fit < ag.pfit) { ag.pbest = Float64Array.from(ag.pos); ag.pfit = ag.fit; }
          }
          break;
        }
        case "bsa": {
          // Bird Swarm Algorithm (Meng et al., 2016), following the authors' MATLAB code:
          // foraging or vigilance every iteration, producer/scrounger flight every FQ iterations.
          const FQ = 10, C1 = 1.5, C2 = 1.5, A1 = 1, A2 = 1;
          // the code's vigilance exponents assume positive fitness; shift so that the best personal fitness is 0
          const fmin = Math.min(...agents.map(a => a.pfit));
          const pf = agents.map(a => a.pfit - fmin);
          const sumP = pf.reduce((s, v) => s + v, 0) + 1e-300;
          const meanP = vec();
          for (const a of agents) for (let k = 0; k < D; k++) meanP[k] += a.pbest[k] / N;
          const snapX = agents.map(a => Float64Array.from(a.pos));
          const newPos = [];
          if (iter % FQ !== 0) {
            for (let i = 0; i < N; i++) {
              const x = snapX[i], v = vec();
              if (rng.next() < 0.8 + 0.2 * rng.next()) {
                const r1 = rng.next(), r2 = rng.next();
                for (let k = 0; k < D; k++) v[k] = x[k] + C1 * r1 * (B[k] - x[k]) + C2 * r2 * (agents[i].pbest[k] - x[k]);
                newPos.push([i, v, "exploit"]);
              } else {
                let p = rng.randInt(N); while (p === i) p = rng.randInt(N);
                const e1 = A1 * Math.exp(-pf[i] / sumP * N);
                const e2 = A2 * Math.exp(-((pf[p] - pf[i]) / (Math.abs(pf[p] - pf[i]) + 1e-300)) * (pf[p] / sumP) * N);
                const r1 = rng.next(), r2 = 2 * rng.next() - 1;
                for (let k = 0; k < D; k++) v[k] = x[k] + r1 * (meanP[k] - x[k]) * e1 + r2 * (agents[p].pbest[k] - x[k]) * e2;
                newPos.push([i, v, "explore"]);
              }
            }
          } else {
            // flight: the half that contains the best bird produces, the other half scrounges (authors' rule)
            const half = Math.floor(N / 2);
            let iMin = 0, iMax = 0;
            agents.forEach((a, i) => { if (a.pfit < agents[iMin].pfit) iMin = i; if (a.pfit > agents[iMax].pfit) iMax = i; });
            const choose = iMin < half && iMax < half ? 1 : iMin >= half && iMax < half ? 2 : iMin < half ? 3 : 4;
            const prodLo = choose < 3 ? half : 0, prodHi = choose < 3 ? N : half;
            const scrLo = choose < 3 ? 0 : half, scrHi = choose < 3 ? half : N;
            const producer = (i) => { const v = vec(), g = 1 + rng.randn() * stepScale; for (let k = 0; k < D; k++) v[k] = snapX[i][k] * g; newPos.push([i, v, "explore"]); };
            for (let i = prodLo; i < prodHi; i++) producer(i);
            if ((choose === 1 || choose === 4)) producer(iMin);
            for (let i = scrLo; i < scrHi; i++) {
              if ((choose === 1 || choose === 4) && i === iMin) continue;
              const p = prodLo + rng.randInt(prodHi - prodLo), FL = 0.5 + 0.4 * rng.next(), v = vec();
              for (let k = 0; k < D; k++) v[k] = snapX[i][k] + (agents[p].pbest[k] - snapX[i][k]) * FL;
              newPos.push([i, v, "exploit"]);
            }
          }
          for (const [i, v, ph] of newPos) {
            const ag = agents[i];
            moveTo(ag, v, ph);
            if (ag.fit < ag.pfit) { ag.pbest = Float64Array.from(ag.pos); ag.pfit = ag.fit; }
          }
          break;
        }
        case "bes": {
          // Bald Eagle Search (Alsattar, Zaidan & Zaidan, 2020), following the authors' MATLAB code:
          // select space, search in space (polar spiral), swoop (hyperbolic spiral); greedy in every phase.
          const LM = 2, AA = 10, RR = 1.5;
          const meanOf = () => { const m = vec(); for (const a of agents) for (let k = 0; k < D; k++) m[k] += a.pos[k] / N; return m; };
          const polar = (swoop) => {
            const xs = new Float64Array(N), ys = new Float64Array(N);
            let mx = 1e-300, my = 1e-300;
            for (let q = 0; q < N; q++) {
              const th = swoop ? AA * Math.PI * Math.exp(rng.next()) : AA * Math.PI * rng.next();
              const r = swoop ? th : th + RR * rng.next();
              xs[q] = swoop ? r * Math.sinh(th) : r * Math.sin(th);
              ys[q] = swoop ? r * Math.cosh(th) : r * Math.cos(th);
              mx = Math.max(mx, Math.abs(xs[q])); my = Math.max(my, Math.abs(ys[q]));
            }
            return [xs.map(v => v / mx), ys.map(v => v / my)];
          };
          let M = meanOf();
          for (const ag of agents) {                             // 1. select space
            if (fe >= maxFE) break;
            const v = vec();
            for (let k = 0; k < D; k++) v[k] = best.pos[k] + LM * rng.next() * (M[k] - ag.pos[k]);
            tryMove(ag, v, "explore", false);
          }
          M = meanOf();
          for (let i = 0; i < N - 1; i++) {                       // 2. search in space
            if (fe >= maxFE) break;
            const [xs, ys] = polar(false);
            let j = rng.randInt(N); while (j === i) j = rng.randInt(N);
            const ag = agents[i], v = vec();
            for (let k = 0; k < D; k++) v[k] = ag.pos[k] + ys[i] * (ag.pos[k] - agents[j].pos[k]) + xs[i] * (ag.pos[k] - M[k]);
            tryMove(ag, v, "explore", false);
          }
          M = meanOf();
          for (let i = 0; i < N; i++) {                           // 3. swoop
            if (fe >= maxFE) break;
            const [xs, ys] = polar(true);
            const ag = agents[i], v = vec();
            for (let k = 0; k < D; k++) v[k] = rng.next() * best.pos[k] + xs[i] * (ag.pos[k] - 2 * M[k]) + ys[i] * (ag.pos[k] - 2 * best.pos[k]);
            tryMove(ag, v, "exploit", false);
          }
          break;
        }
        case "mfbo": {
          // Magnificent Frigatebird Optimization (Hamadneh et al., CMC 2024), Eqs. 4–8:
          // phase 1 attacks a randomly chosen better bird, x + (1 − 2r)(SS − I·x), I ∈ {1, 2};
          // phase 2 refines toward the best, x + (1 − 2r)(best − x)/t. Both greedy (≤).
          for (let i = 0; i < N; i++) {
            if (fe >= maxFE) break;
            const ag = agents[i];
            const pool = [];
            for (let k = 0; k < N; k++) if (agents[k].fit < ag.fit) pool.push(k);
            const SS = pool.length ? X(pool[rng.randInt(pool.length)]) : B;
            let v = vec();
            for (let j = 0; j < D; j++) { const I = rng.next() < 0.5 ? 1 : 2; v[j] = ag.pos[j] + (1 - 2 * rng.next()) * (SS[j] - I * ag.pos[j]); }
            tryMove(ag, v, "explore", false);
            const Bn = best.pos;
            v = vec();
            for (let j = 0; j < D; j++) v[j] = ag.pos[j] + (1 - 2 * rng.next()) * (Bn[j] - ag.pos[j]) / Math.max(1, iter);
            tryMove(ag, v, "exploit", false);
          }
          break;
        }
        case "ccmgo":
        case "mgo": {
          // CCMGO (Yue & Li, Biomimetics 2025) = MGO with a growing division count and a crisscross pass.
          const CC = algoId === "ccmgo";
          // Moss Growth Optimization (Zheng et al., JCDE 2024), following the MGO core as published in the
          // authors' group's code: wind direction from a best-anchored partition, spore dispersal
          // (step1 / step2 with d1 = 0.2, w = 2), dual propagation (p = 0.8, then 0.5 single-dimension /
          // crossover with the best), and cryptobiosis: the base population is NOT updated greedily; every
          // trial is recorded, and after rec_num = 10 records each moss restarts from its best record.
          const W = 2, REC = 10, D1 = 0.2;
          if (!mem.mgo) mem.mgo = { base: agents.map(a => Float64Array.from(a.pos)), baseFit: agents.map(a => a.fit), rec: 1, rX: [], rF: [] };
          const M = mem.mgo;
          const bx = best.pos;
          // wind direction
          let rows = M.base.map((_, i) => i);
          const perm = Array.from({ length: D }, (_, j) => j).sort(() => rng.next() - 0.5);
          const prog = feMode ? fe / maxFE : t;
          const divNum = Math.max(1, Math.floor(CC ? (prog + 1) * D / 4 : D / 4));
          for (let q = 0; q < divNum; q++) {
            const d = perm[q], th = bx[d];
            let keep = rows.filter(i => M.base[i][d] > th);
            if (keep.length < rows.length / 2) keep = rows.filter(i => !(M.base[i][d] > th));
            rows = keep;
          }
          const Dw = vec();
          for (const i of rows) for (let j = 0; j < D; j++) Dw[j] += (bx[j] - M.base[i][j]) / rows.length;
          const a = rows.length / N, gam = 1 / Math.sqrt(Math.max(0, 1 - a * a));
          const E = 1 - t;
          const s1 = vec(), s2 = vec(), act = new Uint8Array(D);
          for (let j = 0; j < D; j++) {
            s1[j] = W * (rng.next() - 0.5) * E;
            s2[j] = 0.1 * W * (rng.next() - 0.5) * E * (1 + 0.5 * (1 + Math.tanh(a / gam)) * E);
            act[j] = 1.5 - 10 * rng.next() >= 0.5 ? 1 : 0;
          }
          const s3 = 0.1 * (rng.next() - 0.5) * E;
          if (M.rec === 1) { M.rX = [M.base.map(p => Float64Array.from(p))]; M.rF = [M.baseFit.slice()]; M.rec = 2; }
          const recX = [], recF = [];
          for (let i = 0; i < N; i++) {
            if (fe >= maxFE) { recX.push(M.base[i]); recF.push(M.baseFit[i]); continue; }
            const v = Float64Array.from(M.base[i]);
            const st = rng.next() > D1 ? s1 : s2;
            for (let j = 0; j < D; j++) v[j] += st[j] * Dw[j];
            let ph = "explore";
            if (rng.next() < 0.8) {
              ph = "exploit";
              if (rng.next() > 0.5) v[perm[0]] = best.pos[perm[0]] + s3 * Dw[perm[0]];
              else for (let j = 0; j < D; j++) if (act[j]) v[j] = best.pos[j];
            }
            for (let j = 0; j < D; j++) v[j] = clampv(v[j]);
            const f = evalVec(v);
            recX.push(v); recF.push(f);
            const ag = agents[i];
            ag.phase = ph; ag.stall = f < ag.fit ? 0 : ag.stall + 1;
            ag.pos = v; ag.fit = f;           // displayed agents are the latest trials
            if (f < best.fit) best = { pos: Float64Array.from(v), fit: f };
          }
          M.rX.push(recX); M.rF.push(recF); M.rec++;
          if (M.rec > REC) {
            for (let i = 0; i < N; i++) {
              let k = 0;
              for (let r = 1; r < M.rF.length; r++) if (M.rF[r][i] < M.rF[k][i]) k = r;
              M.base[i] = Float64Array.from(M.rX[k][i]); M.baseFit[i] = M.rF[k][i];
              agents[i].pos = Float64Array.from(M.base[i]); agents[i].fit = M.baseFit[i]; agents[i].phase = "escape";
            }
            M.rec = 1;
          }
          if (CC) {
            // horizontal crossover between random pairs, then vertical crossover between two dimensions; greedy on the base
            const permN = Array.from({ length: N }, (_, i) => i).sort(() => rng.next() - 0.5);
            const tryBase = (i, v) => {
              if (fe >= maxFE) return;
              for (let j = 0; j < D; j++) v[j] = clampv(v[j]);
              const f = evalVec(v);
              if (f < M.baseFit[i]) {
                M.base[i] = v; M.baseFit[i] = f;
                agents[i].pos = Float64Array.from(v); agents[i].fit = f; agents[i].phase = "exploit";
                const last = M.rX.length - 1;   // keep the gain in the current record so cryptobiosis cannot lose it
                if (M.rec > 1 && last >= 0 && f < M.rF[last][i]) { M.rX[last][i] = Float64Array.from(v); M.rF[last][i] = f; }
                if (f < best.fit) best = { pos: Float64Array.from(v), fit: f };
              }
            };
            for (let q = 0; q + 1 < N; q += 2) {
              const i = permN[q], k = permN[q + 1];
              const xi = Float64Array.from(M.base[i]), xk = Float64Array.from(M.base[k]);
              const hi = vec(), hk = vec();
              for (let j = 0; j < D; j++) {
                const r1 = rng.next(), r2 = rng.next(), c1 = 2 * rng.next() - 1, c2 = 2 * rng.next() - 1;
                hi[j] = r1 * xi[j] + (1 - r1) * xk[j] + c1 * (xi[j] - xk[j]);
                hk[j] = r2 * xk[j] + (1 - r2) * xi[j] + c2 * (xk[j] - xi[j]);
              }
              tryBase(i, hi); tryBase(k, hk);
            }
            if (D > 1) for (let i = 0; i < N; i++) {
              const j1 = rng.randInt(D); let j2 = rng.randInt(D); if (j2 === j1) j2 = (j1 + 1) % D;
              const v = Float64Array.from(M.base[i]), r3 = rng.next();
              v[j1] = r3 * M.base[i][j1] + (1 - r3) * M.base[i][j2];
              tryBase(i, v);
            }
          }
          break;
        }
        case "sbfo": {
          // Sharpbelly Fish Optimization (Liu et al., Biomimetics 2025), following the authors' SFO.m:
          // v = s·r⊙(best − x) + α·r⊙(best − x) [+ δ·N(0,1) w.p. Pf] [+ 0.2(ub − lb)(2r − 1) if stagnant ≥ Ts],
          // s = 1 − f_i / (max f + ε); positions replaced unconditionally; stagnation counted per iteration.
          const ALPHA = 0.3, TS = 5, PF = 0.4, DELTA = 0.05 * span;
          if (!mem.sbfo) mem.sbfo = { stall: 0, last: best.fit };
          const fits = agents.map(a => a.fit);
          let fmax = -Infinity; for (const f of fits) if (f > fmax) fmax = f;
          const Bn = Float64Array.from(best.pos);
          const stagn = mem.sbfo.stall >= TS;
          const prevBest = best.fit;
          for (let i = 0; i < N; i++) {
            if (fe >= maxFE) break;
            const ag = agents[i], v = vec();
            const s = 1 - fits[i] / (fmax + 2.2e-16);
            const dist = rng.next() < PF;
            for (let j = 0; j < D; j++) {
              let dv = s * rng.next() * (Bn[j] - ag.pos[j]) + ALPHA * rng.next() * (Bn[j] - ag.pos[j]);
              if (dist) dv += DELTA * rng.randn();
              if (stagn) dv += 0.2 * span * (2 * rng.next() - 1);
              v[j] = ag.pos[j] + dv;
            }
            moveTo(ag, v, stagn ? "escape" : dist ? "explore" : "exploit");
          }
          if (best.fit < prevBest) mem.sbfo.stall = 0; else mem.sbfo.stall++;
          break;
        }
        case "gbfio": {
          // Grizzly Bear Fat Increase Optimizer (Dehghani et al., Biomimetics 2025), Eqs. 1–21:
          // searching toward the five best (fish, honey, shell, corpse, plants) with r1 = 2r·r, r2 = r·r,
          // r3 = r²·r, r4 = r⁴·r, r5 = r⁸·r; hunting (β ≤ 0.7, prey = best, A = α(2r − 1), α: 2.5 → 0) or
          // cub care (coyote = best of three random bears, B = ρ(2r − 1), ρ: 1.25 → 0); fishing, 25 greedy
          // multiplicative steps x ← (1 + F)x with F = η·γ·cos(2πr), η = 0.3, γ: 1 → 0. All greedy.
          const ALPHA = 2.5 * (1 - t), RHO = 1.25 * (1 - t), ETA = 0.3, GAM = 1 - t, NF = 25;
          for (let i = 0; i < N; i++) {
            if (fe >= maxFE) break;
            const ag = agents[i];
            const ord = order(), L = [0, 1, 2, 3, 4].map(k => X(ord[Math.min(k, N - 1)]));
            let v = vec();
            for (let j = 0; j < D; j++) {
              const r = () => rng.next();
              const c = [2 * r() * r(), r() * r(), r() ** 2 * r(), r() ** 4 * r(), r() ** 8 * r()];
              let s = ag.pos[j];
              for (let k = 0; k < 5; k++) s += c[k] * (L[k][j] - ag.pos[j]);
              v[j] = s;
            }
            tryMove(ag, v, "explore", false);
            v = vec();
            if (rng.next() <= 0.7) {
              const Bn = best.pos;
              for (let j = 0; j < D; j++) {
                const dX = 2 * rng.next() * ag.pos[j] - rng.next() * Bn[j];
                v[j] = ag.pos[j] - ALPHA * (2 * rng.next() - 1) * dX;
              }
            } else {
              const tri = pickN(3, i).sort((a, b) => agents[a].fit - agents[b].fit);
              const cy = X(tri[0]), c1 = X(tri[1]), c2 = X(tri[2]);
              const B1 = RHO * (2 * rng.next() - 1);
              for (let j = 0; j < D; j++) {
                const d1 = 2 * rng.next() * c1[j] - rng.next() * cy[j], d2 = 2 * rng.next() * c2[j] - rng.next() * cy[j];
                v[j] = ag.pos[j] - B1 * d1 - B1 * d2;
              }
            }
            tryMove(ag, v, "exploit", false);
            for (let f = 0; f < NF && fe < maxFE; f++) {
              const w = vec();
              for (let j = 0; j < D; j++) w[j] = (1 + ETA * GAM * Math.cos(2 * Math.PI * rng.next())) * ag.pos[j];
              tryMove(ag, w, "exploit", false);
            }
          }
          break;
        }
        case "ssmo": {
          // Sooty Shearwater Migration Optimizer (Lin, Song & Zhao, Biomimetics 2026), Eqs. 2–20:
          // ranks → L = max(2, round(0.15N)) elites, M = max(5, round(0.6N)); elite guidance
          // E = γ Σ_k e^(−k/L)(S_k − S)/‖S_k − S‖, γ ∈ [0.6, 1.4]; wind W = η(S_r2 − S_r3), η ~ N(0.5, 0.1²),
          // r2 from ranks 1..M; molting G = ψ(best − S), ψ ∈ [0.8, 1.4]; S̃ = S + μE + (1 − μ)G + W, μ = 1 − t²;
          // median-split masked Gaussian foraging (q = 0.8); clip; strictly greedy.
          const ord = order();
          const L = Math.max(2, Math.round(0.15 * N)), M = Math.min(N, Math.max(5, Math.round(0.6 * N)));
          const mu = 1 - t * t, Q = 0.8;
          const sortedF = ord.map(k => agents[k].fit);
          const med = N % 2 ? sortedF[(N - 1) / 2] : 0.5 * (sortedF[N / 2 - 1] + sortedF[N / 2]);
          const snap = agents.map(a => Float64Array.from(a.pos));
          const Bn = Float64Array.from(best.pos);
          for (let i = 0; i < N; i++) {
            if (fe >= maxFE) break;
            const ag = agents[i], S = snap[i];
            const Ev = vec();
            for (let k = 1; k <= L; k++) {
              const Sk = snap[ord[k - 1]];
              let nrm = 0; for (let j = 0; j < D; j++) nrm += (Sk[j] - S[j]) ** 2;
              nrm = Math.sqrt(nrm) + 1e-15;
              const w = Math.exp(-k / L);
              for (let j = 0; j < D; j++) Ev[j] += w * (Sk[j] - S[j]) / nrm;
            }
            const gam = 0.6 + 0.8 * rng.next(), eta = 0.5 + 0.1 * rng.randn(), psi = 0.8 + 0.6 * rng.next();
            const r2 = snap[ord[rng.randInt(M)]], r3 = snap[rng.randInt(N)];
            const bad = ag.fit > med;
            const p = (bad ? 0.35 : 0.12) * Q, c = (bad ? 0.03 : 0.005) * Q;
            const v = vec();
            for (let j = 0; j < D; j++) {
              v[j] = S[j] + mu * gam * Ev[j] + (1 - mu) * psi * (Bn[j] - S[j]) + eta * (r2[j] - r3[j]);
              if (rng.next() < p) v[j] += c * span * rng.randn();
              v[j] = clampv(v[j]);
            }
            ag.phase = bad ? "explore" : "exploit";
            if (fe >= maxFE) break;
            const f = evalVec(v);
            if (f < ag.fit) { ag.pos = v; ag.fit = f; ag.stall = 0; if (f < best.fit) best = { pos: Float64Array.from(v), fit: f }; }
            else ag.stall++;
          }
          break;
        }
        case "clpo": {
          // CL-PO (Yu & Zhang, Biomimetics 2026): Parrot Optimizer; a parrot whose personal best has not improved for
          // δ = 2 iterations uses comprehensive learning instead of a random PO behaviour: per dimension, with
          // probability Pc (a = 0, b = 0.5, by rank, best = 1) copy the better of two random peers' personal bests;
          // x ← x + r(pbest_f − x); the personal best is updated greedily.
          if (!mem.clpo) mem.clpo = { sc: new Int32Array(N) };
          const sc = mem.clpo.sc, DELTA = 2;
          const rankOf = new Int32Array(N); order().forEach((k, r) => { rankOf[k] = r; });
          for (let i = 0; i < N; i++) {
            if (fe >= maxFE) break;
            const ag = agents[i], v = vec();
            let ph;
            if (sc[i] >= DELTA) {
              const Pc = 0.5 * (Math.exp(10 * rankOf[i] / N) - 1) / (Math.exp(10) - 1);
              const src = new Int32Array(D).fill(i);
              let own = true;
              for (let j = 0; j < D; j++) if (rng.next() < Pc) {
                const [k1, k2] = pickN(2, i); src[j] = agents[k1].pfit <= agents[k2].pfit ? k1 : k2; own = false;
              }
              if (own) { const j = rng.randInt(D); let k3 = pick(i), g = 0; while (agents[k3].pfit >= ag.pfit && g++ < 10) k3 = pick(i); src[j] = k3; }
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + rng.next() * (agents[src[j]].pbest[j] - ag.pos[j]);
              ph = "exploit";
            } else {
              const st = 1 + rng.randInt(4);
              if (st === 1) {
                const k = rng.next() * Math.pow(Math.max(1e-9, 1 - t), 2 * t);
                for (let j = 0; j < D; j++) v[j] = (ag.pos[j] - B[j]) * rng.levy() * stepScale + k * mean[j];
                ph = "explore";
              } else if (st === 2) {
                for (let j = 0; j < D; j++) v[j] = ag.pos[j] + B[j] * rng.levy() * stepScale * 0.1 + rng.next() * stepScale * 0.1 * span / 10;
                ph = "exploit";
              } else if (st === 3) {
                if (rng.next() < 0.5) for (let j = 0; j < D; j++) v[j] = ag.pos[j] + 0.2 * rng.next() * (1 - t) * (mean[j] - ag.pos[j]);
                else for (let j = 0; j < D; j++) v[j] = ag.pos[j] + 0.2 * rng.next() * Math.exp(-t / Math.max(1e-3, rng.next())) * (mean[j] - ag.pos[j]);
                ph = "exploit";
              } else {
                const c1 = rng.next() * Math.cos(0.5 * Math.PI * t), c2 = Math.cos(rng.next() * Math.PI) * Math.pow(t, 2 / T);
                for (let j = 0; j < D; j++) v[j] = ag.pos[j] + c1 * (B[j] - ag.pos[j]) - c2 * (ag.pos[j] - B[j]);
                ph = "escape";
              }
            }
            moveTo(ag, v, ph);
            if (ag.fit < ag.pfit) { ag.pfit = ag.fit; ag.pbest = Float64Array.from(ag.pos); sc[i] = 0; } else sc[i]++;
          }
          break;
        }
        case "pwo": {
          // Painted Wolf Optimization (Sheikhi, CMC 2026), following the author's PWO.m: a voting rally decides the
          // whole pack's phase each iteration. Exploration (rally < threshold): per dimension j, with p = 0.5 the WHOLE
          // vector is set to the scalar X_rand,j − A1·|(2·AI·r1 + r2)X_rand,j − x_j|, otherwise to
          // (alpha − mean) − rally·|alpha − x|. Exploitation: x_j ← alpha_j − (rally + a·A1·AI)|alpha_j − x_j|.
          // Moves are unconditional; a is floored at 1e-12 so the last iteration does not divide by zero.
          const VI = 0.04;
          if (mem.pwoAlpha === undefined) { let bi = 0; for (let i = 1; i < N; i++) if (agents[i].fit < agents[bi].fit) bi = i; mem.pwoAlpha = bi; }
          const a = Math.max(1e-12, 2 * (1 - t));
          const AI = Math.abs(VI / a);
          const Ab = Float64Array.from(best.pos), As = best.fit;
          let rally = 0;
          for (let i = 0; i < N; i++) if (i !== mem.pwoAlpha && agents[i].fit - AI * As <= As) rally += VI;
          const E0 = 2 * rng.next() - rng.next();
          const thr = Math.round(a * E0 / AI + rng.next());
          const Pm = agents.map(g => Float64Array.from(g.pos));
          const sum = vec(); for (const p of Pm) for (let d = 0; d < D; d++) sum[d] += p[d];   // running pack sum for mean(Positions)
          const setRow = (i, fn) => { const p = Pm[i]; for (let d = 0; d < D; d++) { const nv = fn(d); sum[d] += nv - p[d]; p[d] = nv; } };
          const explore = rally < thr;
          for (let i = 0; i < N; i++) {
            for (let j = 0; j < D; j++) {
              const r1 = rng.next(), r2 = rng.next(), A1 = 2 * a * r1 - a;
              if (explore) {
                if (rng.next() < 0.5) {
                  const xr = Pm[Math.floor(N * rng.next())][j];
                  const Dx = Math.abs((2 * AI * r1 + r2) * xr - Pm[i][j]);
                  const val = xr - A1 * Dx;
                  setRow(i, () => val);
                } else {
                  const mu = Float64Array.from(sum, v => v / N), old = Float64Array.from(Pm[i]);
                  setRow(i, d => (Ab[d] - mu[d]) - rally * Math.abs(Ab[d] - old[d]));
                }
              } else {
                const A2 = rally + a * A1 * AI;
                const nv = Ab[j] - A2 * Math.abs(Ab[j] - Pm[i][j]);
                sum[j] += nv - Pm[i][j]; Pm[i][j] = nv;
              }
            }
          }
          for (let i = 0; i < N; i++) {
            if (fe >= maxFE) break;
            const prev = best.fit;
            moveTo(agents[i], Pm[i], explore ? "explore" : "exploit");
            if (best.fit < prev) mem.pwoAlpha = i;
          }
          break;
        }
        case "spo": {
          // Sunn Pest Optimization (Diri, Biomimetics 2026), Eqs. 1–18 and Algorithm 1: wind w: 0.9 → 0.2; Lévy migration
          // (t < 0.4T) or differential migration, both unconditional; stagnation counter (1e-10) with a diversity override;
          // Carabid (stag ≥ 8: re-seed ⌈20 %⌉ of the above-mean members), Beauveria (stag ≥ 16: ⌈0.3D⌉ coordinates
          // farthest from the best re-drawn around it, σ = 0.01·range, greedy), Parasitoid (stag ≥ 24: re-seed ⌊0.3(N − 1)⌋
          // non-elite members, stag ← 0); elitism copies the best over the worst ⌊0.1N⌋.
          if (!mem.spo) {
            let d0 = 0; const c0 = centroid();
            for (const g of agents) for (let j = 0; j < D; j++) d0 += (g.pos[j] - c0[j]) ** 2 / N;
            mem.spo = { stag: 0, last: best.fit, thr: Math.max(d0 * 1e-4, 1e-10) };
          }
          const S = mem.spo, w = 0.9 - 0.7 * t;
          const Bn = Float64Array.from(best.pos), lev = t < 0.4;
          const snap = agents.map(g => Float64Array.from(g.pos));
          for (let i = 0; i < N; i++) {
            if (fe >= maxFE) break;
            const v = vec(), x = snap[i];
            if (lev) for (let j = 0; j < D; j++) v[j] = x[j] + 0.01 * rng.levy() * (x[j] - Bn[j]) + 0.3 * w * rng.next() * (Bn[j] - x[j]);
            else {
              const r1 = snap[rng.randInt(N)], r2 = snap[rng.randInt(N)];
              for (let j = 0; j < D; j++) v[j] = x[j] + 1.5 * w * rng.next() * (Bn[j] - x[j]) + 0.5 * rng.next() * (r1[j] - r2[j]);
            }
            moveTo(agents[i], v, lev ? "explore" : "exploit");
          }
          if (best.fit < S.last - 1e-10) S.stag = 0; else S.stag++;
          S.last = best.fit;
          { let dv = 0; const c = centroid(); for (const g of agents) for (let j = 0; j < D; j++) dv += (g.pos[j] - c[j]) ** 2 / N; if (dv < S.thr) S.stag = Math.max(S.stag, 24); }
          const reseed = (g) => { if (fe >= maxFE) return; moveTo(g, randomVec(), "escape"); };
          if (S.stag >= 8) {
            let mf = 0; for (const g of agents) mf += g.fit / N;
            const W = agents.filter(g => g.fit > mf).sort((p, q) => q.fit - p.fit);
            for (let k = 0; k < Math.ceil(0.2 * W.length); k++) reseed(W[k]);
          }
          if (S.stag >= 16) {
            const nd = Math.max(1, Math.ceil(0.3 * D));
            for (const g of agents) {
              if (fe >= maxFE) break;
              const bb = best.pos;
              const dims = Array.from({ length: D }, (_, j) => j).sort((p, q) => Math.abs(g.pos[q] - bb[q]) - Math.abs(g.pos[p] - bb[p])).slice(0, nd);
              const v = Float64Array.from(g.pos);
              for (const j of dims) v[j] = bb[j] + 0.01 * span * rng.randn();
              ag_try: { if (fe >= maxFE) break ag_try; for (const j of dims) v[j] = clampv(v[j]); const f = evalVec(v); if (f < g.fit) { g.pos = v; g.fit = f; g.phase = "exploit"; if (f < best.fit) best = { pos: Float64Array.from(v), fit: f }; } }
            }
          }
          if (S.stag >= 24) {
            const ord = order(), elite = ord[0];
            const others = ord.slice(1).sort(() => rng.next() - 0.5).slice(0, Math.floor(0.3 * (N - 1)));
            for (const k of others) if (k !== elite) reseed(agents[k]);
            S.stag = 0;
          }
          const ord = order(), ne = Math.floor(0.1 * N);
          for (let k = 0; k < ne; k++) { const g = agents[ord[N - 1 - k]]; g.pos = Float64Array.from(best.pos); g.fit = best.fit; }
          break;
        }
        case "bepso": {
          // Biased Eavesdropping PSO (Varna & Husbands), following the authors' BEPSO.m (github.com/FTVarna/BEPSO):
          // sigmoid inertia 0.99 → 0.2 (±0.15 by fitness), c1: 2.5 → 0.5, c2: 0.5 → 2.5, |v| ≤ 0.15·span; synchronous
          // update. Improving particles broadcast mutated "calls" to up to n/8 nearest particles within a signal radius;
          // receivers accept or take an alternative guide according to group membership and a learned bias (±1 / 0,
          // threshold 20); every 20 iterations the swarm switches between broadcast mode and a three-subswarm mode.
          const n = N, hd = Math.max(1, Math.floor(n / 2));
          if (!mem.bepso) {
            mem.bepso = {
              V: agents.map(() => vec()), bias: Int8Array.from({ length: n }, () => rng.randInt(3) - 1),
              pos: new Float64Array(n), neg: new Float64Array(n), guided: new Uint8Array(n), guidance: agents.map(() => vec()),
              multi: false, group: new Int8Array(n), inA: new Uint8Array(n), prevF: new Float64Array(n),
            };
            for (const g of agents) { g.pbest = Float64Array.from(g.pos); g.pfit = g.fit; }
          }
          const S = mem.bepso, maxV = 0.15 * span;
          const rMin = 0.01 * span * D, rMax = 0.10 * span * D, rMid = 0.5 * (rMin + rMax);
          const lim = Math.round(n / 8), early = iter < 0.9 * T;
          const inert = 0.99 + (0.20 - 0.99) / (1 + Math.exp(-5 * (2 * t - 1)));
          const c1 = 2.5 - 2 * t, c2 = 0.5 + 2 * t, mscale = Math.pow(1 - 1 / Math.max(2, T), 5);
          let nb = 0; for (let i = 0; i < n; i++) if (S.bias[i] !== 0) nb++;
          if (nb >= 0.8 * n) { S.bias.fill(0); S.pos.fill(0); S.neg.fill(0); }
          if (iter % 20 === 0) { S.multi = !S.multi; if (S.multi) for (let i = 0; i < n; i++) S.group[i] = S.bias[i] + 1; }
          let lbest = null;
          if (early && S.multi) {
            lbest = [null, null, null];
            for (let gI = 0; gI < 3; gI++) { let b = -1; for (let i = 0; i < n; i++) if (S.group[i] === gI && (b < 0 || agents[i].fit < agents[b].fit)) b = i; if (b >= 0) lbest[gI] = Float64Array.from(agents[b].pos); else lbest[gI] = vec(); }
          }
          if (early && (iter === 1 || iter % 10 === 0)) {
            const perm = Array.from({ length: n }, (_, i) => i).sort(() => rng.next() - 0.5);
            S.inA.fill(0); for (let k = 0; k < hd; k++) S.inA[perm[k]] = 1;
          }
          let meanF = 0; for (const g of agents) meanF += g.fit / n;
          const prevX = agents.map(g => Float64Array.from(g.pos));
          const GX = Float64Array.from(best.pos);
          const lowW = Math.max(inert - 0.15, 0.2), highW = Math.min(inert + 0.15, 0.99);
          const newX = [];
          for (let i = 0; i < n; i++) {
            const ag = agents[i], w = ag.fit >= meanF ? highW : lowW;
            let guide = GX, ph = "exploit";
            if (early && S.multi) { guide = lbest[S.group[i]]; ph = "select"; }
            else if (early && S.guided[i]) {
              guide = S.guidance[i]; ph = "explore";
              if (S.bias[i] === 0) {
                const resp = 0.01 * (ag.fit - S.prevF[i]) ** 2;
                if (ag.fit < S.prevF[i]) S.pos[i] += resp; else S.neg[i] -= resp;
                if (S.neg[i] <= -20) S.bias[i] = -1; else if (S.pos[i] >= 20) S.bias[i] = 1;
              }
              S.guided[i] = 0;
            }
            const V = S.V[i], x = vec();
            for (let j = 0; j < D; j++) {
              let v = w * V[j] + c1 * rng.next() * (ag.pbest[j] - ag.pos[j]) + c2 * rng.next() * (guide[j] - ag.pos[j]);
              V[j] = Math.min(Math.max(v, -maxV), maxV);
              x[j] = clampv(ag.pos[j] + V[j]);
            }
            ag.phase = ph; newX.push(x);
          }
          for (let i = 0; i < n; i++) S.prevF[i] = agents[i].fit;
          for (let i = 0; i < n; i++) {
            if (fe >= maxFE) break;
            const ag = agents[i], f = evalVec(newX[i]);
            ag.stall = f < ag.fit ? 0 : ag.stall + 1;
            ag.pos = newX[i]; ag.fit = f;
            if (f < ag.pfit) { ag.pfit = f; ag.pbest = Float64Array.from(newX[i]); }
            if (f < best.fit) best = { pos: Float64Array.from(newX[i]), fit: f };
          }
          if (early) {
            meanF = 0; for (const g of agents) meanF += g.fit / n;
            for (let s = 0; s < n; s++) {
              if (!(agents[s].fit < S.prevF[s])) continue;
              const Xs = agents[s].pos, rr = rng.next();
              const origin = vec(); for (let j = 0; j < D; j++) origin[j] = Xs[j] + rr * (prevX[s][j] - Xs[j]);
              const dist = agents.map(g => { let q = 0; for (let j = 0; j < D; j++) q += (g.pos[j] - origin[j]) ** 2; return Math.sqrt(q); });
              const radius = (rng.randInt(2) === 0 || agents[s].fit < meanF) ? rMin + rng.next() * (rMid - rMin) : rMid + rng.next() * (rMax - rMid);
              let rec = []; for (let i = 0; i < n; i++) if (dist[i] < radius) rec.push(i);
              if (lim === 0) rec = [];
              else if (rec.length > lim) { const keep = rec.slice().sort((a, b) => dist[a] - dist[b] || a - b).slice(0, lim); const ks = new Set(keep); rec = rec.filter(i => ks.has(i)); }
              if (!rec.length) continue;
              const calls = rec.map(() => {
                const c = Float64Array.from(Xs);
                for (let j = 0; j < D; j++) if (rng.next() < 0.1) {
                  const dr = rng.next();
                  if (Math.round(rng.next()) === 0) c[j] = Xs[j] + dr * (ub - Xs[j]) * mscale;
                  else c[j] = Xs[j] - dr * (Xs[j] - lb) * mscale;
                }
                return c;
              });
              rec.forEach((id, k) => {
                const same = id !== s && S.inA[id] === S.inA[s];
                const accept = S.bias[id] === 1 || (same && S.bias[id] === 0) || (!same && S.bias[id] === -1);
                if (accept) S.guidance[id] = calls[k];
                else if (rec.length > 4) {
                  const ids = rec.slice().sort(() => rng.next() - 0.5).slice(0, 4);
                  const a1 = rng.next(), a2 = rng.next(), g = vec();
                  for (let j = 0; j < D; j++) {
                    const p1 = agents[ids[0]].pos[j] + a1 * (agents[ids[1]].pos[j] - agents[ids[0]].pos[j]);
                    const p2 = agents[ids[2]].pos[j] + a2 * (agents[ids[3]].pos[j] - agents[ids[2]].pos[j]);
                    g[j] = 0.5 * (p1 + p2);
                  }
                  S.guidance[id] = g;
                } else if (rng.randInt(2) === 0) {
                  const inRec = new Set(rec), perm = Array.from({ length: n }, (_, i) => i).sort(() => rng.next() - 0.5);
                  const o = perm.find(q => !inRec.has(q));
                  S.guidance[id] = Float64Array.from(agents[o === undefined ? s : o].pos);
                } else {
                  const samp = Array.from({ length: n }, (_, i) => i).sort(() => rng.next() - 0.5).slice(0, hd);
                  let bk = samp[0], bm = -1;
                  for (const q of samp) { let m = 0; for (let j = 0; j < D; j++) m += (agents[q].pos[j] - Xs[j]) ** 2 / D; if (m > bm) { bm = m; bk = q; } }
                  S.guidance[id] = Float64Array.from(agents[bk].pos);
                }
                S.guided[id] = 1;
              });
            }
          }
          break;
        }
        case "ahpso": {
          // Altruistic Heterogeneous PSO (Varna & Husbands), following the authors' AHPSO.m (github.com/FTVarna/AHPSO)
          // with its default settings (paired-particle model off, α = 20 potential lenders, energies redrawn every
          // iteration, lend/borrow counts reset every 5). Inactive particles (E_c < E_a) either follow the least
          // altruistic particle's pbest or borrow energy; successful borrowers follow the most altruistic pbest.
          const n = N, C = 0.15, maxV = 0.15 * span, ALPHA = Math.min(20, n - 1);
          if (!mem.ahpso) {
            mem.ahpso = { V: agents.map(() => vec()), Ec: Float64Array.from({ length: n }, () => 0.1 + 0.9 * rng.next()),
              Ea: Float64Array.from({ length: n }, () => 0.5 + 0.5 * rng.next()),
              L: Float64Array.from({ length: n }, () => 1 + rng.randInt(5)), Bn: Float64Array.from({ length: n }, () => 1 + rng.randInt(5)) };
            for (const g of agents) { g.pbest = Float64Array.from(g.pos); g.pfit = g.fit; }
          }
          const S = mem.ahpso, Ec = S.Ec, Ea = S.Ea, L = S.L, Bc = S.Bn;
          const w0 = 0.99 + (0.2 - 0.99) / (1 + Math.exp(-5 * (2 * t - 1)));
          const c1 = 2.5 - 2 * t, c2 = 0.5 + 2 * t;
          let beta = 0.7;
          if (rng.next() >= 0.5) { beta = 0; for (let i = 0; i < n; i++) beta += L[i] / Bc[i] / n; }
          let delta = 0; for (let i = 0; i < n; i++) if (Ec[i] >= Ea[i]) delta++;
          const altruist = (most, i) => {
            let k = -1, bv = most ? -Infinity : Infinity;
            for (let q = 0; q < n; q++) {
              if (!most && q === i) continue;
              const a = L[q] / Bc[q];
              if (most ? a > bv : a < bv) { bv = a; k = q; }
            }
            return k;
          };
          for (let i = 0; i < n; i++) {
            if (fe >= maxFE) break;
            const ag = agents[i];
            let mf = 0; for (const g of agents) mf += g.fit / n;
            const w = ag.fit >= mf ? Math.min(w0 + C, 0.99) : Math.max(w0 - C, 0.2);
            const V = S.V[i];
            let target = best.pos, ph = "exploit", damp = 1;
            if (iter < 0.9 * T && Ec[i] < Ea[i]) {
              const phi = (L[i] / Bc[i]) * (delta / n);
              if (phi < beta) { target = agents[altruist(false, i)].pbest; ph = "explore"; }
              else {
                let lenders = Array.from({ length: n }, (_, q) => q).sort(() => rng.next() - 0.5).slice(0, ALPHA).filter(q => q !== i);
                const Er = (Ea[i] - Ec[i]) / ALPHA;
                let Eb = 0;
                for (const q of lenders) if (Ec[q] >= Er) { Ec[q] -= Er; Eb += Er; L[q]++; }
                Ec[i] = Math.min(1, Math.max(0, Ec[i] + Eb)); Bc[i]++;
                if (Ec[i] >= Ea[i]) { target = agents[altruist(true, i)].pbest; ph = "select"; }
                else {
                  const m = vec(), h = lenders.slice(0, Math.round(ALPHA / 2));
                  for (const q of h) for (let j = 0; j < D; j++) m[j] += agents[q].pos[j] / h.length;
                  target = m; damp = Ec[i]; ph = "escape";
                }
              }
            }
            const x = vec();
            for (let j = 0; j < D; j++) {
              let v = (w * V[j] + c1 * rng.next() * (ag.pbest[j] - ag.pos[j]) + c2 * rng.next() * (target[j] - ag.pos[j])) * damp;
              V[j] = Math.min(Math.max(v, -maxV), maxV);
              x[j] = clampv(ag.pos[j] + V[j]);
            }
            moveTo(ag, x, ph);
            if (ag.fit < ag.pfit) { ag.pfit = ag.fit; ag.pbest = Float64Array.from(ag.pos); }
          }
          for (let i = 0; i < n; i++) { Ec[i] = 0.1 + 0.9 * rng.next(); Ea[i] = 0.5 + 0.5 * rng.next(); }
          if (iter % 5 === 0) for (let i = 0; i < n; i++) { L[i] = 1 + rng.randInt(10); Bc[i] = 1 + rng.randInt(10); }
          break;
        }
        case "mscpo": {
          // MSCPO (Fan et al., Biomimetics 2026) on top of the atlas's CPO: Kent-chaotic opposition initialisation
          // (r = 0.4, 10 iterations), APO-DME replacing the first defence (uniform or Lévy difference step, F_L = 0.5),
          // ADDP replacing the second (binary-mask mid point with CPO's y = (x + x_r)/2, plus F(x_r1 − x_r2) + F(x_best − x)
          // with p = 0.5), the third (odour) defence unchanged, PDAP replacing the fourth (η = sin 2πU1 + cos 2πU2,
          // peer-relative direction). Cyclic population reduction and greedy acceptance as in CPO.
          if (!mem.mscpo) {
            mem.mscpo = true;
            for (const g of agents) {
              if (fe >= maxFE) break;
              const kx = vec();
              for (let j = 0; j < D; j++) { let K = rng.next(); for (let m = 0; m < 10; m++) K = K <= 0.4 ? K / 0.4 : (1 - K) / 0.6; kx[j] = lb + K * (ub - lb); }
              const fk = evalVec(kx);
              const op = vec(); for (let j = 0; j < D; j++) op[j] = clampv(lb + ub - kx[j]);
              const fo = fe < maxFE ? evalVec(op) : Infinity;
              const [bx, bf] = fo < fk ? [op, fo] : [kx, fk];
              if (bf < g.fit) { g.pos = bx; g.fit = bf; if (bf < best.fit) best = { pos: Float64Array.from(bx), fit: bf }; }
            }
          }
          const Tc = 2, cycleLen = Math.max(1, T / Tc);
          const Nmin = Math.max(6, Math.floor(N * 0.45));
          const activeN = Math.min(N, Math.max(Nmin, Math.round(Nmin + (N - Nmin) * (1 - ((iter % cycleLen) / cycleLen)))));
          const gamma = 2 * rng.next() * Math.pow(1 - t, t);
          const ord = order();
          for (let idx = 0; idx < activeN; idx++) {
            if (fe >= maxFE) break;
            const i = ord[idx], ag = agents[i];
            const v = Float64Array.from(ag.pos);
            const r1 = pick(i), r2 = pick(r1), r3 = pick(r2);
            if (rng.next() < rng.next()) {
              if (rng.next() < rng.next()) {
                if (rng.next() < 0.5) { const e = rng.next(); for (let j = 0; j < D; j++) v[j] = ag.pos[j] + e * (X(r1)[j] - X(r2)[j]); }
                else for (let j = 0; j < D; j++) v[j] = ag.pos[j] + 0.5 * rng.levy() * (X(r1)[j] - X(r2)[j]);
              } else {
                const Fw = rng.next(), extra = rng.next() > 0.5;
                for (let j = 0; j < D; j++) {
                  const y = 0.5 * (ag.pos[j] + X(r1)[j]);
                  const U1 = rng.next() < 0.5 ? 1 : 0, U2 = rng.next() < 0.5 ? 1 : 0;
                  let m = U1 * ag.pos[j] + (1 - U1) * (y + U2 * (X(r1)[j] - X(r2)[j]));
                  if (extra) m += Fw * (X(r1)[j] - X(r2)[j]) + Fw * (best.pos[j] - ag.pos[j]);
                  v[j] = m;
                }
              }
              tryMove(ag, v, "explore", false);
            } else {
              const delta = rng.next() < 0.5 ? 1 : -1;
              if (rng.next() < 0.65) {
                const Si = Math.exp(ag.fit / (Math.abs(best.fit) + 1e-6 + Math.abs(ag.fit)));
                for (let j = 0; j < D; j++) v[j] = X(r1)[j] + stepScale * 0.4 * Si * (X(r2)[j] - X(r3)[j]) - 0.05 * delta * gamma;
              } else {
                const eta = Math.sin(2 * Math.PI * rng.next()) + Math.cos(2 * Math.PI * rng.next());
                const k = pick(i), Pk = X(k), I = rng.next() < 0.5 ? 1 : 2;
                if (ag.fit > agents[k].fit) for (let j = 0; j < D; j++) v[j] = ag.pos[j] + eta * (Pk[j] - I * ag.pos[j]);
                else for (let j = 0; j < D; j++) v[j] = ag.pos[j] + eta * (ag.pos[j] - Pk[j]);
              }
              tryMove(ag, v, "exploit", false);
            }
          }
          break;
        }
        case "bea": {
          // Bacterial Evolutionary Algorithm (Nawa & Furuhashi 1999), following A. Dik's MQL5 port (article 23232):
          // bacterial mutation segment by segment (Nc = 2 clones per bacterium with the segment redrawn uniformly; the best
          // clone replaces the bacterium only if strictly better; no unchanged reference clone), then nTrans = 2 gene-transfer
          // epochs in which every bacterium of the worse half receives a block of round(0.2·D) coordinates from a random
          // member of the better half and is accepted unconditionally.
          const NC = 2, NSEG = Math.min(10, D), NTR = 2, TL = Math.min(D, Math.max(1, Math.round(0.2 * D)));
          for (let sg = 0; sg < NSEG && fe < maxFE; sg++) {
            const a0 = Math.floor(sg * D / NSEG), a1 = Math.floor((sg + 1) * D / NSEG);
            for (let i = 0; i < N && fe < maxFE; i++) {
              const ag = agents[i];
              let bx = null, bf = Infinity;
              for (let c = 0; c < NC && fe < maxFE; c++) {
                const v = Float64Array.from(ag.pos);
                for (let j = a0; j < a1; j++) v[j] = lb + rng.next() * span;
                const f = evalVec(v);
                if (f < best.fit) best = { pos: Float64Array.from(v), fit: f };
                if (f < bf) { bf = f; bx = v; }
              }
              if (bx && bf < ag.fit) { ag.pos = bx; ag.fit = bf; ag.stall = 0; ag.phase = "exploit"; } else { ag.stall++; ag.phase = "explore"; }
            }
          }
          for (let e = 0; e < NTR && fe < maxFE; e++) {
            const ord = order(), half = Math.floor(N / 2);
            for (let q = N - half; q < N && fe < maxFE; q++) {
              const rec = agents[ord[q]], src = agents[ord[rng.randInt(Math.max(1, half))]];
              const st = rng.randInt(D - TL + 1);
              const v = Float64Array.from(rec.pos);
              for (let j = st; j < st + TL; j++) v[j] = src.pos[j];
              moveTo(rec, v, "escape");
            }
          }
          break;
        }
        case "choa": {
          // Chimp Optimization Algorithm (Khishe & Mosavi 2020) in A. Dik's continuous BChimp port (article 23132):
          // four best-ever leaders (attacker, barrier, chaser, driver); A_k = f·C1G_k·(2r − 1) (zero-mean, fixing the
          // published bias), C_k = C2G_k·r, D_k = |C_k·L_k − m_i·x|, x ← mean_k(L_k − A_k·D_k); static chaotic multiplier
          // m_i from a piecewise map (P = 0.4, x0 = 0.7); no chaotic replacement phase; moves are unconditional.
          if (!mem.choa) {
            const m = new Float64Array(N); let cx = 0.7; const Pm = 0.4;
            for (let i = 0; i < N; i++) {
              m[i] = cx;
              if (cx < Pm) cx = cx / Pm; else if (cx < 0.5) cx = (cx - Pm) / (0.5 - Pm); else if (cx < 1 - Pm) cx = (1 - Pm - cx) / (0.5 - Pm); else cx = (1 - cx) / Pm;
            }
            mem.choa = { m, L: [] };
          }
          const S = mem.choa;
          const insert = (pos, fit) => {
            if (S.L.some(l => l.fit === fit)) return;
            S.L.push({ pos: Float64Array.from(pos), fit }); S.L.sort((a, b) => a.fit - b.fit); if (S.L.length > 4) S.L.length = 4;
          };
          for (const g of agents) insert(g.pos, g.fit);
          const u1 = Math.cbrt(t), u3 = t * t * t, fc = 2 - 2 * t;
          const C1 = [1.95 - 2 * u1, 1.95 - 2 * u1, -2 * u3 + 2.5, -2 * u3 + 2.5];
          const C2 = [2 * u1 + 0.5, 2 * u3 + 0.5, 2 * u1 + 0.5, 2 * u3 + 0.5];
          const Ls = [0, 1, 2, 3].map(k => S.L[Math.min(k, S.L.length - 1)].pos);
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], v = vec();
            for (let j = 0; j < D; j++) {
              let sum = 0;
              for (let k = 0; k < 4; k++) {
                const A = fc * C1[k] * (2 * rng.next() - 1), C = C2[k] * rng.next();
                const Dk = Math.abs(C * Ls[k][j] - S.m[i] * ag.pos[j]);
                sum += Ls[k][j] - A * Dk;
              }
              v[j] = sum / 4;
            }
            moveTo(ag, v, t < 0.5 ? "explore" : "exploit");
            insert(ag.pos, ag.fit);
          }
          break;
        }
        case "coyote": {
          // Coyote Optimization Algorithm (Pierezan & Coelho 2018), following A. Dik's MQL5 port (article 23053): packs of
          // 5; per pack the alpha (best), the cultural tendency (coordinate-wise median), social moves
          // x + r1(alpha − x_rc1) + r2(tend − x_rc2) and one pup per pack (one forced coordinate from each parent, others
          // from a parent with (1 − Ps)/2 each or random with Ps = 1/D) placed in the worst (oldest on ties) slot; greedy
          // strict acceptance; pack exchange with probability 0.005·5².
          const NCOY = 5;
          if (!mem.coy) {
            const perm = Array.from({ length: N }, (_, i) => i).sort(() => rng.next() - 0.5);
            const nP = Math.max(1, Math.floor(N / NCOY)), packs = [];
            for (let p = 0; p < nP; p++) packs.push(perm.slice(p * NCOY, p === nP - 1 ? N : (p + 1) * NCOY));
            mem.coy = { packs, age: new Int32Array(N) };
          }
          const S = mem.coy, packs = S.packs;
          if (packs.length > 1 && rng.next() < 0.005 * NCOY * NCOY) {
            const p1 = rng.randInt(packs.length); let p2 = rng.randInt(packs.length); if (p2 === p1) p2 = (p1 + 1) % packs.length;
            const a = rng.randInt(packs[p1].length), b = rng.randInt(packs[p2].length);
            const tmp = packs[p1][a]; packs[p1][a] = packs[p2][b]; packs[p2][b] = tmp;
          }
          const snap = agents.map(g => ({ pos: Float64Array.from(g.pos), fit: g.fit }));
          const Ps = 1 / D;
          for (const pk of packs) {
            if (fe >= maxFE) break;
            let al = pk[0], worst = pk[0];
            for (const c of pk) { if (snap[c].fit < snap[al].fit) al = c; if (snap[c].fit > snap[worst].fit || (snap[c].fit === snap[worst].fit && S.age[c] > S.age[worst])) worst = c; }
            const tend = vec();
            for (let j = 0; j < D; j++) { const col = pk.map(c => snap[c].pos[j]).sort((a, b) => a - b); const h = col.length >> 1; tend[j] = col.length % 2 ? col[h] : 0.5 * (col[h - 1] + col[h]); }
            for (const c of pk) {
              if (fe >= maxFE) break;
              const ag = agents[c];
              let v;
              if (c === worst && pk.length >= 3) {
                const others = pk.filter(q => q !== c); const pa = others[rng.randInt(others.length)]; let pb = others[rng.randInt(others.length)]; if (pb === pa) pb = others[(others.indexOf(pa) + 1) % others.length];
                const j1 = rng.randInt(D); let j2 = rng.randInt(D); if (D > 1 && j2 === j1) j2 = (j1 + 1) % D;
                v = vec();
                for (let j = 0; j < D; j++) {
                  if (j === j1) v[j] = snap[pa].pos[j]; else if (j === j2) v[j] = snap[pb].pos[j];
                  else { const r = rng.next(); v[j] = r < Ps ? lb + rng.next() * span : r < Ps + (1 - Ps) / 2 ? snap[pa].pos[j] : snap[pb].pos[j]; }
                }
                const f = evalVec(v.map(clampv));
                if (f < best.fit) best = { pos: Float64Array.from(v.map(clampv)), fit: f };
                if (f < ag.fit) { ag.pos = Float64Array.from(v.map(clampv)); ag.fit = f; S.age[c] = 0; ag.phase = "escape"; ag.stall = 0; }
                else ag.stall++;
                continue;
              }
              const mates = pk.filter(q => q !== c);
              const rc1 = mates.length ? mates[rng.randInt(mates.length)] : c;
              let rc2 = mates.length > 1 ? mates[rng.randInt(mates.length)] : rc1; if (mates.length > 1 && rc2 === rc1) rc2 = mates[(mates.indexOf(rc1) + 1) % mates.length];
              const r1 = rng.next(), r2 = rng.next();
              v = vec();
              for (let j = 0; j < D; j++) v[j] = snap[c].pos[j] + r1 * (snap[al].pos[j] - snap[rc1].pos[j]) + r2 * (tend[j] - snap[rc2].pos[j]);
              tryMove(ag, v, c === al ? "explore" : "exploit", false);
            }
          }
          for (let i = 0; i < N; i++) S.age[i]++;
          break;
        }
        case "cvo": {
          // Corona Virus Optimization in A. Dik's MQL5 port (article 22887): an infected pool (up to 4N carriers, seeded with
          // the best 5); each epoch N candidates, R0 = 5 per carrier from the best carriers, v = carrier + ρ·N(0,1)·(I/P)·(ub − lb)
          // per coordinate (ρ = 0.1, I = pool size, P = pool capacity); candidates no worse than their carrier become infected;
          // if the epoch's best beats the global best the pool is replaced by the new infections, otherwise they are appended;
          // the pool is sorted and truncated.
          const R0 = 5, RHO = 0.1, CAP = 4 * N, BASE = 5;
          if (!mem.cvo) mem.cvo = { pool: order().slice(0, Math.min(BASE, N)).map(k => ({ pos: Float64Array.from(agents[k].pos), fit: agents[k].fit })) };
          const S = mem.cvo, I = S.pool.length, lam = RHO * (I / CAP) * span;
          const gb = best.fit, fresh = [];
          let lbF = Infinity;
          for (let k = 0; k < N && fe < maxFE; k++) {
            const car = S.pool[Math.floor(k / R0) % I];
            const v = vec(); for (let j = 0; j < D; j++) v[j] = clampv(car.pos[j] + lam * rng.randn());
            const ag = agents[k]; ag.pos = v; ag.fit = evalVec(v); ag.phase = "explore";
            if (ag.fit < best.fit) best = { pos: Float64Array.from(v), fit: ag.fit };
            if (ag.fit <= car.fit) { fresh.push({ pos: Float64Array.from(v), fit: ag.fit }); ag.phase = "exploit"; }
            lbF = Math.min(lbF, ag.fit);
          }
          if (fresh.length) {
            S.pool = lbF < gb ? fresh : S.pool.concat(fresh);
            S.pool.sort((a, b) => a.fit - b.fit); if (S.pool.length > CAP) S.pool.length = CAP;
          }
          break;
        }
        case "beluga": {
          // Beluga Whale Optimization (Zhong, Li & Meng 2022) in A. Dik's MQL5 port of the original (article 22686): one
          // evaluation per whale; Bf = B0(1 − t/2), Wf = 0.1 − 0.05t; whale fall if Bf ≤ Wf (r5·x − r6·x_r + r7·X_step,
          // X_step = (ub − lb)·exp(−C2·t), C2 = 2·Wf·N); exploration if Bf > 0.5 (paired swimming with sin/cos, one r1, r2
          // per whale); otherwise Lévy exploitation r3·best − r4·x + C1·0.05·Lévy·(x_r − x), C1 = 2r4(1 − t); greedy.
          const Wf = 0.1 - 0.05 * t;
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], Bf = (1 - 0.5 * t) * rng.next(), r = pick(i), xr = X(r), v = vec();
            let ph;
            if (Bf <= Wf) {
              const r5 = rng.next(), r6 = rng.next(), r7 = rng.next(), stp = span * Math.exp(-2 * Wf * N * t);
              for (let j = 0; j < D; j++) v[j] = r5 * ag.pos[j] - r6 * xr[j] + r7 * stp;
              ph = "escape";
            } else if (Bf > 0.5) {
              const r1 = rng.next(), r2 = rng.next(), p1 = rng.randInt(D);
              for (let j = 0; j < D; j++) {
                const pj = rng.randInt(D), tr = j % 2 === 0 ? Math.sin(PI2 * r2) : Math.cos(PI2 * r2);
                v[j] = ag.pos[pj] + (xr[p1] - ag.pos[pj]) * (1 + r1) * tr;
              }
              ph = "explore";
            } else {
              const r3 = rng.next(), r4 = rng.next(), C1 = 2 * r4 * (1 - t);
              for (let j = 0; j < D; j++) v[j] = r3 * best.pos[j] - r4 * ag.pos[j] + C1 * 0.05 * rng.levy() * (xr[j] - ag.pos[j]);
              ph = "exploit";
            }
            tryMove(ag, v, ph, false);
          }
          break;
        }
        case "aoa_arch": {
          // Archimedes Optimization Algorithm (Hashim et al. 2021), physics-inspired, following A. Dik's MQL5 port (article
          // 22648) with the schedule as described there (TF = exp((t − T)/T), d = exp((T − t)/T) − t/T): densities and
          // volumes drift toward the best object's; acceleration from a random object (TF < 0.45, collision) or the best,
          // normalised over all objects and coordinates to [0.1, 0.9]; exploration x + 2·r·a·(x_rand − x)·d (TF < 0.4) or
          // exploitation x_best ± 6·r·a·(min(2·TF, 1)·x_best − x)·d (sign by p = 2r − 0.5); greedy, attributes kept.
          if (!mem.aoa) mem.aoa = { den: agents.map(() => Float64Array.from({ length: D }, () => rng.next())), vol: agents.map(() => Float64Array.from({ length: D }, () => rng.next())),
            acc: agents.map(() => Float64Array.from({ length: D }, () => lb + rng.next() * span)), bi: order()[0] };
          const S = mem.aoa;
          const TF = Math.min(1, Math.exp(t - 1)), dd = Math.exp(1 - t) - t;
          const r = rng.next(), b = S.bi;
          const bden = Float64Array.from(S.den[b]), bvol = Float64Array.from(S.vol[b]), bacc = Float64Array.from(S.acc[b]);
          for (let i = 0; i < N; i++) for (let j = 0; j < D; j++) { S.den[i][j] += r * (bden[j] - S.den[i][j]); S.vol[i][j] += r * (bvol[j] - S.vol[i][j]); }
          const tmp = agents.map(() => vec());
          let amin = Infinity, amax = -Infinity;
          for (let i = 0; i < N; i++) {
            const mr = rng.randInt(N);
            for (let j = 0; j < D; j++) {
              const den = Math.max(1e-12, rng.next() * S.den[i][j] * S.vol[i][j]);
              tmp[i][j] = TF < 0.45 ? (S.den[mr][j] + S.vol[mr][j] * S.acc[mr][j]) / den : (bden[j] + bvol[j] * bacc[j]) / den;
              if (tmp[i][j] < amin) amin = tmp[i][j]; if (tmp[i][j] > amax) amax = tmp[i][j];
            }
          }
          for (let i = 0; i < N; i++) for (let j = 0; j < D; j++) S.acc[i][j] = amax > amin ? 0.9 * (tmp[i][j] - amin) / (amax - amin) + 0.1 : 0.1;
          const Tt = Math.min(2 * TF, 1), snap = agents.map(g => Float64Array.from(g.pos)), Bn = Float64Array.from(best.pos);
          for (let i = 0; i < N && fe < maxFE; i++) {
            const v = vec();
            if (TF < 0.4) { const xr = snap[rng.randInt(N)]; for (let j = 0; j < D; j++) v[j] = snap[i][j] + 2 * rng.next() * S.acc[i][j] * (xr[j] - snap[i][j]) * dd; }
            else { const sgn = 2 * rng.next() - 0.5 < 0.5 ? 1 : -1; for (let j = 0; j < D; j++) v[j] = Bn[j] + sgn * 6 * rng.next() * S.acc[i][j] * (Tt * Bn[j] - snap[i][j]) * dd; }
            const prev = best.fit;
            tryMove(agents[i], v, TF < 0.4 ? "explore" : "exploit", false);
            if (best.fit < prev) S.bi = i;
          }
          break;
        }
        case "aca": {
          // Andean Condor Algorithm (Almonacid & Soto) in A. Dik's MQL5 port (article 22525), whose balancing rule is
          // reconstructed: condors ranked by fitness; rank/N < DP = 0.5 → intensification, otherwise exploration; each
          // status flipped with PC = 0.2. Exploration redraws ⌊D/2⌋ random coordinates uniformly; intensification adds one
          // of U(0.3·lb, 0.3·ub), U(0.1·lb, 0.1·ub), U(−1, 1), U(−0.05, 0.05) to one coordinate; accepted if not worse.
          const ord = order(), DP = 0.5, PC = 0.2;
          const rankOf = new Int32Array(N); ord.forEach((k, r) => { rankOf[k] = r; });
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i];
            let intens = rankOf[i] / N < DP;
            if (rng.next() < PC) intens = !intens;
            const v = Float64Array.from(ag.pos);
            if (intens) {
              const j = rng.randInt(D), k = rng.randInt(4);
              const inc = k === 0 ? 0.3 * (lb + rng.next() * span) : k === 1 ? 0.1 * (lb + rng.next() * span) : k === 2 ? 2 * rng.next() - 1 : 0.1 * rng.next() - 0.05;
              v[j] += inc;
            } else {
              const nd = Math.max(1, Math.floor(D / 2));
              const dims = Array.from({ length: D }, (_, j) => j).sort(() => rng.next() - 0.5).slice(0, nd);
              for (const j of dims) v[j] = lb + rng.next() * span;
            }
            for (let j = 0; j < D; j++) v[j] = clampv(v[j]);
            const f = evalVec(v);
            if (f < best.fit) best = { pos: Float64Array.from(v), fit: f };
            if (f <= ag.fit) { ag.stall = f < ag.fit ? 0 : ag.stall + 1; ag.pos = v; ag.fit = f; } else ag.stall++;
            ag.phase = intens ? "exploit" : "explore";
          }
          break;
        }
        case "gwo": {
          // Grey Wolf Optimizer (Mirjalili, Mirjalili & Lewis 2014), after EvoloPy's GWO.py (Faris, Aljarah, Mirjalili et al.):
          // alpha, beta, delta = three best positions found so far; a = 2 → 0; per coordinate and leader k:
          // A = 2a·r1 − a, C = 2·r2, D = |C·L_k − x|, X_k = L_k − A·D; x ← (X1 + X2 + X3)/3, unconditional.
          // The reference code shifts only the scores when a new alpha or beta appears; here the positions shift with them.
          if (!mem.gwo) mem.gwo = [];
          const L = mem.gwo;
          const insert = (pos, fit) => {
            if (L.some(l => l.fit === fit)) return;
            L.push({ pos: Float64Array.from(pos), fit }); L.sort((x, y) => x.fit - y.fit); if (L.length > 3) L.length = 3;
          };
          for (const g of agents) insert(g.pos, g.fit);
          const a = 2 - 2 * t;
          const Ls = [0, 1, 2].map(k => L[Math.min(k, L.length - 1)].pos);
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], v = vec();
            for (let j = 0; j < D; j++) {
              let s = 0;
              for (let k = 0; k < 3; k++) { const A = 2 * a * rng.next() - a, C = 2 * rng.next(); s += Ls[k][j] - A * Math.abs(C * Ls[k][j] - ag.pos[j]); }
              v[j] = s / 3;
            }
            moveTo(ag, v, a > 1 ? "explore" : "exploit");
            insert(ag.pos, ag.fit);
          }
          break;
        }
        case "woa": {
          // Whale Optimization Algorithm (Mirjalili & Lewis 2016), after EvoloPy's WOA.py: per whale A = 2a·r1 − a, C = 2·r2,
          // l ~ U(a2, 1) with a2 = −1 → −2, p ~ U(0, 1); p < 0.5: encircle the leader (|A| < 1) or a random whale (|A| ≥ 1);
          // p ≥ 0.5: logarithmic spiral |L − x|·e^{bl}·cos(2πl) + L with b = 1. Moves are unconditional.
          const a = 2 - 2 * t, a2 = -1 - t, Bl = best.pos;
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], v = vec();
            const A = 2 * a * rng.next() - a, C = 2 * rng.next(), l = (a2 - 1) * rng.next() + 1, p = rng.next();
            let ph = "exploit";
            if (p < 0.5 && Math.abs(A) >= 1) {
              const xr = X(rng.randInt(N));
              for (let j = 0; j < D; j++) v[j] = xr[j] - A * Math.abs(C * xr[j] - ag.pos[j]);
              ph = "explore";
            } else if (p < 0.5) {
              for (let j = 0; j < D; j++) v[j] = Bl[j] - A * Math.abs(C * Bl[j] - ag.pos[j]);
            } else {
              const sp = Math.exp(l) * Math.cos(2 * Math.PI * l);
              for (let j = 0; j < D; j++) v[j] = Math.abs(Bl[j] - ag.pos[j]) * sp + Bl[j];
            }
            moveTo(ag, v, ph);
          }
          break;
        }
        case "ssa": {
          // Salp Swarm Algorithm (Mirjalili et al. 2017), after EvoloPy's SSA.py: c1 = 2·exp(−(4t/T)²); the first half of the
          // chain are leaders, x_j = F_j ± c1·((ub − lb)·c2 + lb) with the sign set by c3 < 0.5; every other salp moves to the
          // midpoint of itself and its predecessor in the chain. Moves are unconditional; F is the best position found.
          const it1 = Math.max(1, iter), c1 = 2 * Math.exp(-Math.pow(4 * it1 / T, 2)), F = best.pos;
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], v = vec();
            if (i < N / 2) {
              for (let j = 0; j < D; j++) { const c2 = rng.next(), c3 = rng.next(), step = c1 * (span * c2 + lb); v[j] = c3 < 0.5 ? F[j] + step : F[j] - step; }
              moveTo(ag, v, c1 > 0.5 ? "explore" : "exploit");
            } else {
              const prev = agents[i - 1].pos;
              for (let j = 0; j < D; j++) v[j] = (ag.pos[j] + prev[j]) / 2;
              moveTo(ag, v, "exploit");
            }
          }
          break;
        }
        case "sma": {
          // Slime Mould Algorithm (Li, Chen, Wang, Heidari & Mirjalili 2020), after the authors' SMA.m: z = 0.03 random
          // relocation; W = 1 ± r·log10((bF − f)/(bF − wF) + 1) for the better (+) and worse (−) half; p = tanh|f − DF|;
          // a = atanh(1 − t/T), b = 1 − t/T; per coordinate: r < p → x = X_b + vb·(W·X_A − X_B), else x = vc·x.
          // Moves are unconditional; the fitness values used are those of the current positions.
          const ord = order(), bF = agents[ord[0]].fit, wF = agents[ord[N - 1]].fit, Sg = bF - wF - 1e-300;
          const W = new Array(N);
          ord.forEach((idx, rk) => {
            const w = new Float64Array(D), lg = Math.log10((bF - agents[idx].fit) / Sg + 1);
            for (let j = 0; j < D; j++) w[j] = rk < N / 2 ? 1 + rng.next() * lg : 1 - rng.next() * lg;
            W[idx] = w;
          });
          const it1 = Math.min(T, iter + 1), aa = Math.atanh(Math.max(-1 + 1e-12, Math.min(1 - 1e-12, 1 - it1 / T))), bb = 1 - it1 / T;
          const Xb = Float64Array.from(best.pos), DF = best.fit, snap = agents.map(g => Float64Array.from(g.pos));
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i];
            if (rng.next() < 0.03) { moveTo(ag, randomVec(), "escape"); continue; }
            const p = Math.tanh(Math.abs(ag.fit - DF)), v = vec();
            for (let j = 0; j < D; j++) {
              const vb = -aa + 2 * aa * rng.next(), vc = -bb + 2 * bb * rng.next();
              if (rng.next() < p) { const A = rng.randInt(N), Bk = rng.randInt(N); v[j] = Xb[j] + vb * (W[i][j] * snap[A][j] - snap[Bk][j]); }
              else v[j] = vc * ag.pos[j];
            }
            moveTo(ag, v, p > 0.5 ? "explore" : "exploit");
          }
          break;
        }
        case "hho": {
          // Harris Hawks Optimization (Heidari et al. 2019), after the authors' HHO.m: E = 2(1 − t/T)·(2r − 1).
          // |E| ≥ 1: perch on a random hawk (q < 0.5) or relative to the rabbit and the flock mean (q ≥ 0.5).
          // |E| < 1: hard or soft besiege (r ≥ 0.5, unconditional), or progressive rapid dives (r < 0.5): try
          // Y = X_rabbit − E·|J·X_rabbit − x| (x = flock mean for |E| < 0.5), then Z = Y + S·Lévy(1.5); keep the first
          // that improves. The reference code re-evaluates the current hawk before each comparison; its stored fitness is used here.
          const E1 = 2 * (1 - t), Xr = Float64Array.from(best.pos), m = centroid();
          const dive = (ag, base) => {
            const J = 2 * (1 - rng.next()), E = ag._E, Y = vec();
            for (let j = 0; j < D; j++) Y[j] = Xr[j] - E * Math.abs(J * Xr[j] - base[j]);
            repair(Y, false);
            const fy = evalVec(Y);
            if (fy < ag.fit) { ag.pos = Y; ag.fit = fy; ag.stall = 0; if (fy < best.fit) best = { pos: Float64Array.from(Y), fit: fy }; ag.phase = "exploit"; return; }
            if (fe >= maxFE) return;
            const Z = vec();
            for (let j = 0; j < D; j++) Z[j] = Y[j] + rng.next() * rng.levy();
            repair(Z, false);
            const fz = evalVec(Z);
            ag.phase = "exploit";
            if (fz < ag.fit) { ag.pos = Z; ag.fit = fz; ag.stall = 0; if (fz < best.fit) best = { pos: Float64Array.from(Z), fit: fz }; } else ag.stall++;
          };
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], E = E1 * (2 * rng.next() - 1), v = vec();
            ag._E = E;
            if (Math.abs(E) >= 1) {
              if (rng.next() < 0.5) { const xr = X(rng.randInt(N)), r1 = rng.next(), r2 = rng.next(); for (let j = 0; j < D; j++) v[j] = xr[j] - r1 * Math.abs(xr[j] - 2 * r2 * ag.pos[j]); }
              else { const r3 = rng.next(), r4 = rng.next(); for (let j = 0; j < D; j++) v[j] = (Xr[j] - m[j]) - r3 * (span * r4 + lb); }
              moveTo(ag, v, "explore");
            } else {
              const r = rng.next();
              if (r >= 0.5 && Math.abs(E) < 0.5) { for (let j = 0; j < D; j++) v[j] = Xr[j] - E * Math.abs(Xr[j] - ag.pos[j]); moveTo(ag, v, "exploit"); }
              else if (r >= 0.5) { const J = 2 * (1 - rng.next()); for (let j = 0; j < D; j++) v[j] = (Xr[j] - ag.pos[j]) - E * Math.abs(J * Xr[j] - ag.pos[j]); moveTo(ag, v, "exploit"); }
              else dive(ag, Math.abs(E) >= 0.5 ? ag.pos : m);
            }
          }
          break;
        }
        case "hgs": {
          // Hunger Games Search (Yang, Chen, Heidari & Gandomi 2021), after the authors' HGS.m: hunger grows each
          // iteration by max(100·(1 + r), (f − BF)/(WF − BF)·r·2·(ub − lb)) and resets to 0 for agents at the best fitness;
          // W1 = hunger·N/ΣH·r with probability l = 0.03 (else 1), W2 = 2r·(1 − e^{−|H − ΣH|}); E = sech|f − BF|;
          // x_j = W1·X_b,j ± R·W2·|X_b,j − x_j|, R ~ U(−shrink, shrink), shrink = 2(1 − t/T), sign + when r > E;
          // with probability 0.03 a whole agent is scaled, x ← x·(1 + N(0, 1)). X_b is drawn from the positions that
          // reached the best fitness since it last improved. Deviations from HGS.m: the scaling uses the whole vector
          // (HGS.m multiplies by the last coordinate, X(i,j)); the weights cover every coordinate (HGS.m starts at j = 2).
          if (!mem.hgs) mem.hgs = { H: new Float64Array(N), worst: -Infinity, pool: [], lastBest: Infinity };
          const S = mem.hgs, ord = order(), bf = agents[ord[0]].fit, wf = agents[ord[N - 1]].fit;
          if (best.fit < S.lastBest) { S.pool = []; S.lastBest = best.fit; }
          if (wf > S.worst) S.worst = wf;
          const BF = best.fit, den = S.worst - BF || 1e-300;
          let sumH = 0;
          const VC1 = new Float64Array(N);
          for (let i = 0; i < N; i++) {
            const ag = agents[i];
            VC1[i] = 1 / Math.cosh(Math.min(700, Math.abs(ag.fit - BF)));
            if (ag.fit === BF) { S.H[i] = 0; S.pool.push(Float64Array.from(ag.pos)); if (S.pool.length > N) S.pool.shift(); }
            else { const tr = rng.next(), c = (ag.fit - BF) / den * tr * 2 * span; S.H[i] += c < 100 ? 100 * (1 + tr) : c; sumH += S.H[i]; }
          }
          if (!S.pool.length) S.pool.push(Float64Array.from(best.pos));
          const shrink = 2 * (1 - t);
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], v = vec();
            if (rng.next() < 0.03) { const g = 1 + rng.randn(); for (let j = 0; j < D; j++) v[j] = ag.pos[j] * g; moveTo(ag, v, "escape"); continue; }
            const XB = S.pool[rng.randInt(S.pool.length)];
            for (let j = 0; j < D; j++) {
              const w2 = (1 - Math.exp(-Math.abs(S.H[i] - sumH))) * rng.next() * 2;
              const w1 = rng.next() < 0.03 && sumH > 0 ? S.H[i] * N / sumH * rng.next() : 1;
              const r = rng.next(), R = 2 * shrink * r - shrink;
              v[j] = r > VC1[i] ? w1 * XB[j] + R * w2 * Math.abs(XB[j] - ag.pos[j]) : w1 * XB[j] - R * w2 * Math.abs(XB[j] - ag.pos[j]);
            }
            moveTo(ag, v, shrink > 1 ? "explore" : "exploit");
          }
          break;
        }
        case "mpa": {
          // Marine Predators Algorithm (Faramarzi, Heidarinejad, Mirjalili & Gandomi 2020), after the authors' MPA.m.
          // Three stages by iteration: t < T/3 Brownian exploration of every prey; T/3–2T/3 half Lévy (first half of the
          // population), half Brownian around the elite; t > 2T/3 Lévy around the elite. P = 0.5, CF = (1 − t/T)^(2t/T),
          // Lévy steps scaled by 0.05. Marine memory keeps the better of old and new position (greedy). Then FADs: with
          // probability 0.2, x += CF·(lb + r·(ub − lb))·U (U: coordinates with r < 0.2); otherwise x += (0.2(1 − r) + r)·(x_a − x_b)
          // for two random permutations; also kept only if better (the memory step of the next iteration in MPA.m).
          const itc = iter, Tm = T, P = 0.5, FADs = 0.2, CF = Math.pow(1 - t, 2 * t), El = Float64Array.from(best.pos);
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], v = vec();
            for (let j = 0; j < D; j++) {
              const R = rng.next(), RB = rng.randn(), RL = 0.05 * rng.levy();
              if (itc < Tm / 3) v[j] = ag.pos[j] + P * R * RB * (El[j] - RB * ag.pos[j]);
              else if (itc < 2 * Tm / 3 && i >= N / 2) v[j] = El[j] + P * CF * RB * (RB * El[j] - ag.pos[j]);
              else if (itc < 2 * Tm / 3) v[j] = ag.pos[j] + P * R * RL * (El[j] - RL * ag.pos[j]);
              else v[j] = El[j] + P * CF * RL * (RL * El[j] - ag.pos[j]);
            }
            tryMove(ag, v, itc < Tm / 3 ? "explore" : itc < 2 * Tm / 3 ? (i >= N / 2 ? "exploit" : "explore") : "exploit", false);
          }
          const snap = agents.map(g => Float64Array.from(g.pos));
          const permA = Array.from({ length: N }, (_, k) => k), permB = permA.slice();
          for (let k = N - 1; k > 0; k--) { let q = rng.randInt(k + 1); [permA[k], permA[q]] = [permA[q], permA[k]]; q = rng.randInt(k + 1); [permB[k], permB[q]] = [permB[q], permB[k]]; }
          const fad = rng.next() < FADs, rr = rng.next();
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], v = vec();
            if (fad) for (let j = 0; j < D; j++) v[j] = ag.pos[j] + (rng.next() < FADs ? CF * (lb + rng.next() * span) : 0);
            else for (let j = 0; j < D; j++) v[j] = ag.pos[j] + (FADs * (1 - rr) + rr) * (snap[permA[i]][j] - snap[permB[i]][j]);
            tryMove(ag, v, "escape", false);
          }
          break;
        }
        case "avoa": {
          // African Vultures Optimization Algorithm (Abdollahzadeh, Gharehchopogh & Mirjalili 2021), after the authors' AVOA.m:
          // best vultures BV1 (best so far) and BV2 (second, as AVOA.m records it); R = BV1 with probability 0.8, else BV2.
          // a = U(−2, 2)·(sin^γ(πt/2T) + cos(πt/2T) − 1), γ = 2.5; P1 = (2r + 1)(1 − t/T) + a; F = P1·(2r − 1) per vulture.
          // |F| ≥ 1 exploration (p1 = 0.6); 0.5 ≤ |F| < 1 rotating flight / siege (p3 = 0.6); |F| < 0.5 competition at the
          // food (p2 = 0.4: average of the two best-vulture moves, else a Lévy move). Moves are unconditional.
          if (!mem.avoa) mem.avoa = { b2: null, f2: Infinity };
          const S = mem.avoa;
          for (const g of agents) if (g.fit > best.fit && g.fit < S.f2) { S.f2 = g.fit; S.b2 = Float64Array.from(g.pos); }
          const B1 = Float64Array.from(best.pos), B2 = S.b2 || B1;
          const ph = 0.5 * Math.PI * t, aC = (-2 + 4 * rng.next()) * (Math.pow(Math.sin(ph), 2.5) + Math.cos(ph) - 1);
          const P1 = (2 * rng.next() + 1) * (1 - t) + aC;
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], x = ag.pos, F = P1 * (2 * rng.next() - 1), Rv = rng.next() <= 0.8 ? B1 : B2, v = vec();
            let phs;
            if (Math.abs(F) >= 1) {
              phs = "explore";
              if (rng.next() < 0.6) { const r = 2 * rng.next(); for (let j = 0; j < D; j++) v[j] = Rv[j] - Math.abs(r * Rv[j] - x[j]) * F; }
              else { const r1 = rng.next(), r2 = rng.next(); for (let j = 0; j < D; j++) v[j] = Rv[j] - F + r1 * (span * r2 + lb); }
            } else if (Math.abs(F) < 0.5) {
              phs = "exploit";
              if (rng.next() < 0.4) {
                for (let j = 0; j < D; j++) {
                  const A = B1[j] - (B1[j] * x[j]) / (B1[j] - x[j] * x[j]) * F, Bq = B2[j] - (B2[j] * x[j]) / (B2[j] - x[j] * x[j]) * F;
                  v[j] = (A + Bq) / 2;
                }
              } else for (let j = 0; j < D; j++) v[j] = Rv[j] - Math.abs(Rv[j] - x[j]) * F * rng.levy();
            } else {
              phs = "exploit";
              if (rng.next() < 0.6) { const r = 2 * rng.next(), q = rng.next(); for (let j = 0; j < D; j++) v[j] = Math.abs(r * Rv[j] - x[j]) * (F + q) - (Rv[j] - x[j]); }
              else { const r1 = rng.next(), r2 = rng.next(); for (let j = 0; j < D; j++) { const s1 = Rv[j] * (r1 * x[j] / (2 * Math.PI)) * Math.cos(x[j]), s2 = Rv[j] * (r2 * x[j] / (2 * Math.PI)) * Math.sin(x[j]); v[j] = Rv[j] - (s1 + s2); } }
            }
            moveTo(ag, v, phs);
            if (ag.fit > best.fit && ag.fit < S.f2) { S.f2 = ag.fit; S.b2 = Float64Array.from(ag.pos); }
          }
          break;
        }
        case "gto": {
          // Artificial Gorilla Troops Optimizer (Abdollahzadeh, Soleimanian Gharehchopogh & Mirjalili 2021), after the
          // authors' GTO.m. Two greedy phases per iteration. Exploration: with p = 0.03 migrate to a random place; else with
          // probability 0.5 (r − a)·X_r + C·Z·x, or x − C·(C·(x − GX_r) + r·(x − GX_s)); a = (cos 2r + 1)(1 − t/T), C = a(2r − 1).
          // Exploitation: a ≥ W = 0.8 follow the silverback, C·|mean(GX)|·(x − X_sb) + x; else compete for adult females,
          // X_sb − (X_sb(2r − 1) − x(2r − 1))·β·h with β = 3 and h ~ N(0, 1) per coordinate or one value.
          // GX holds the candidate positions of the troop, as in GTO.m.
          if (!mem.gto) mem.gto = agents.map(g => Float64Array.from(g.pos));
          const GX = mem.gto, a = (Math.cos(2 * rng.next()) + 1) * (1 - t), C = a * (2 * rng.next() - 1);
          const newGX = [];
          for (let i = 0; i < N; i++) {
            const x = agents[i].pos, v = vec();
            if (rng.next() < 0.03) for (let j = 0; j < D; j++) v[j] = span * rng.next() + lb;
            else if (rng.next() >= 0.5) { const Xr = X(rng.randInt(N)), r = rng.next(); for (let j = 0; j < D; j++) v[j] = (r - a) * Xr[j] + C * (-a + 2 * a * rng.next()) * x[j]; }
            else { const G1 = GX[rng.randInt(N)], G2 = GX[rng.randInt(N)], r = rng.next(); for (let j = 0; j < D; j++) v[j] = x[j] - C * (C * (x[j] - G1[j]) + r * (x[j] - G2[j])); }
            repair(v, false); newGX.push(v);
          }
          for (let i = 0; i < N && fe < maxFE; i++) tryMove(agents[i], Float64Array.from(newGX[i]), "explore", false);
          const mG = vec(); for (const g of newGX) for (let j = 0; j < D; j++) mG[j] += g[j] / N;
          const Sb = Float64Array.from(best.pos), out = [];
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], x = ag.pos, v = vec();
            if (a >= 0.8) for (let j = 0; j < D; j++) v[j] = C * Math.abs(mG[j]) * (x[j] - Sb[j]) + x[j];
            else {
              const vecH = rng.next() >= 0.5, h1 = rng.randn(), r1 = rng.next();
              for (let j = 0; j < D; j++) v[j] = Sb[j] - (Sb[j] * (2 * r1 - 1) - x[j] * (2 * r1 - 1)) * (3 * (vecH ? rng.randn() : h1));
            }
            repair(v, false); out.push(Float64Array.from(v));
            tryMove(ag, v, "exploit", false);
          }
          mem.gto = out.length === N ? out : newGX;
          break;
        }
        case "poa": {
          // Pelican Optimization Algorithm (Trojovský & Dehghani 2022), from the paper (Sensors 22, 855, open access):
          // a prey position is drawn at random each iteration; phase 1 (moving toward prey): x + r·(p − I·x) if F_p < F_i,
          // else x + r·(x − p), I ∈ {1, 2} per pelican; phase 2 (winging on the water surface): x + R(1 − t/T)(2r − 1)·x,
          // R = 0.2. Both phases accept a move only if it improves. Evaluating the prey costs one evaluation per iteration.
          const prey = randomVec(), Fp = evalVec(prey);
          if (Fp < best.fit) best = { pos: Float64Array.from(prey), fit: Fp };
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], x = ag.pos, v = vec(), I = 1 + rng.randInt(2);
            if (Fp < ag.fit) for (let j = 0; j < D; j++) v[j] = x[j] + rng.next() * (prey[j] - I * x[j]);
            else for (let j = 0; j < D; j++) v[j] = x[j] + rng.next() * (x[j] - prey[j]);
            tryMove(ag, v, "explore", false);
            if (fe >= maxFE) break;
            const w = vec(), x2 = ag.pos;
            for (let j = 0; j < D; j++) w[j] = x2[j] + 0.2 * (1 - t) * (2 * rng.next() - 1) * x2[j];
            tryMove(ag, w, "exploit", false);
          }
          break;
        }
        case "tso": {
          // Tuna Swarm Optimization (Xie, Han, Zhou, Zhang, Han & Tang 2021), from the paper (Comput. Intell. Neurosci. 2021,
          // 9210050, open access): with z = 0.05 a tuna is regenerated at random; else with probability 0.5 spiral foraging
          // x' = α1·R + β·(R − x) + α2·x_prev, R = a random point while rand > t/T (Algorithm 1) and the best otherwise;
          // else parabolic foraging x' = X_b + r·(X_b − x) + TF·p²·(X_b − x) or TF·p²·x (each with probability 0.5).
          // α1 = a + (1 − a)t/T, α2 = (1 − a) − (1 − a)t/T, a = 0.7; β = e^{bl}·cos(2πb), l = e^{3cos(((T + 1/t) − 1)π)};
          // p = (1 − t/T)^{t/T}; TF = ±1. x_prev is the tuna in front (the tuna itself for the first). Unconditional moves.
          const aa = 0.7, it1 = Math.max(1, iter), a1 = aa + (1 - aa) * t, a2 = (1 - aa) - (1 - aa) * t;
          const pp = Math.pow(1 - t, t), Xb = Float64Array.from(best.pos);
          const l = Math.exp(3 * Math.cos(((T + 1 / it1) - 1) * Math.PI));
          const snap = agents.map(g => Float64Array.from(g.pos));
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], x = snap[i], v = vec();
            if (rng.next() < 0.05) { moveTo(ag, randomVec(), "escape"); continue; }
            if (rng.next() < 0.5) {
              const Rf = rng.next() > t ? randomVec() : Xb, prev = i === 0 ? Rf : snap[i - 1], b = rng.next(), beta = Math.exp(b * l) * Math.cos(2 * Math.PI * b);
              for (let j = 0; j < D; j++) v[j] = a1 * Rf[j] + beta * (Rf[j] - x[j]) + a2 * (i === 0 ? x[j] : prev[j]);
              moveTo(ag, v, Rf === Xb ? "exploit" : "explore");
            } else {
              const TF = rng.next() < 0.5 ? 1 : -1;
              if (rng.next() < 0.5) { const r = rng.next(); for (let j = 0; j < D; j++) v[j] = Xb[j] + r * (Xb[j] - x[j]) + TF * pp * pp * (Xb[j] - x[j]); }
              else for (let j = 0; j < D; j++) v[j] = TF * pp * pp * x[j];
              moveTo(ag, v, "exploit");
            }
          }
          break;
        }
        case "rbmo": {
          // Red-billed Blue Magpie Optimizer (Fu et al. 2024), after the authors' RBMO.m. Two phases per iteration, each
          // followed by food storage (keep the better of old and new). Search: x + r·(mean of p ∈ [2, 5] random magpies − x_R1)
          // or, with probability 1 − ε (ε = 0.5), the mean of q ∈ [10, N] random magpies. Attack: X_food + CF·(mean − x)⊙N(0, 1),
          // CF = (1 − t/T)^(2t/T). As in RBMO.m the loop updates a working copy in place, so later magpies see earlier candidates.
          const meanOf = (W, k) => { const m = vec(); const idx = []; while (idx.length < k) { const r = rng.randInt(N); if (!idx.includes(r)) idx.push(r); } for (const r of idx) for (let j = 0; j < D; j++) m[j] += W[r][j] / k; return m; };
          const Wk = agents.map(g => Float64Array.from(g.pos)), cand1 = [];
          for (let i = 0; i < N; i++) {
            const p = 2 + rng.randInt(4), q = Math.min(N, 10 + rng.randInt(Math.max(1, N - 9))), M = rng.next() < 0.5 ? meanOf(Wk, p) : meanOf(Wk, q);
            const R1 = Wk[rng.randInt(N)], r = rng.next(), v = vec();
            for (let j = 0; j < D; j++) v[j] = Wk[i][j] + (M[j] - R1[j]) * r;
            repair(v, false); Wk[i] = v; cand1.push(v);
          }
          for (let i = 0; i < N && fe < maxFE; i++) tryMove(agents[i], Float64Array.from(cand1[i]), "explore", false);
          const CF = Math.pow(1 - t, 2 * t), W2 = agents.map(g => Float64Array.from(g.pos)), cand2 = [];
          for (let i = 0; i < N; i++) {
            const p = 2 + rng.randInt(4), q = Math.min(N, 10 + rng.randInt(Math.max(1, N - 9))), M = rng.next() < 0.5 ? meanOf(W2, p) : meanOf(W2, q);
            const Xf = best.pos, v = vec();
            for (let j = 0; j < D; j++) v[j] = Xf[j] + CF * (M[j] - W2[i][j]) * rng.randn();
            repair(v, false); W2[i] = v; cand2.push(v);
          }
          for (let i = 0; i < N && fe < maxFE; i++) tryMove(agents[i], Float64Array.from(cand2[i]), "exploit", false);
          break;
        }
        case "ala": {
          // Artificial Lemming Algorithm (Xiao, Cui, Abu Khurma & Castillo 2025), after the authors' ALA.m (function-evaluation
          // version): θ = 2·atan(1 − FE/maxFE), E = 2·ln(1/r)·θ per lemming, F = ±1 per iteration. E > 1: migration
          // (p = 0.3; X* + F·RB⊙(r1⊙(X* − x) + (1 − r1)⊙(x − x_rand))) or digging (x + F·r·(1 + sin(FE/2))·(X* − x_rand));
          // E ≤ 1: foraging (X* + F·x·spiral·r, spiral = |X* − x|·(sin 2πr + cos 2πr)) or evading (X* + F·G·Lévy⊙(X* − x),
          // G = 2·sign(r − 0.5)(1 − FE/maxFE)). Candidates are computed from the positions at the start of the iteration and
          // accepted only if better.
          const FEr = feMode ? fe / maxFE : t, th = 2 * Math.atan(1 - FEr), Fs = rng.next() < 0.5 ? 1 : -1, Xs = Float64Array.from(best.pos);
          const snap = agents.map(g => Float64Array.from(g.pos)), cands = [], phs = [];
          for (let i = 0; i < N; i++) {
            const x = snap[i], v = vec(), E = 2 * Math.log(1 / Math.max(1e-300, rng.next())) * th;
            if (E > 1) {
              if (rng.next() < 0.3) { const xr = snap[rng.randInt(N)]; for (let j = 0; j < D; j++) { const r1 = 2 * rng.next() - 1; v[j] = Xs[j] + Fs * rng.randn() * (r1 * (Xs[j] - x[j]) + (1 - r1) * (x[j] - xr[j])); } }
              else { const xr = snap[rng.randInt(N)], r2 = rng.next() * (1 + Math.sin(0.5 * fe)); for (let j = 0; j < D; j++) v[j] = x[j] + Fs * r2 * (Xs[j] - xr[j]); }
              phs.push("explore");
            } else {
              if (rng.next() < 0.5) {
                let rad = 0; for (let j = 0; j < D; j++) rad += (Xs[j] - x[j]) ** 2; rad = Math.sqrt(rad);
                const r3 = rng.next(), sp = rad * (Math.sin(2 * Math.PI * r3) + Math.cos(2 * Math.PI * r3)), r = rng.next();
                for (let j = 0; j < D; j++) v[j] = Xs[j] + Fs * x[j] * sp * r;
              } else { const G = 2 * Math.sign(rng.next() - 0.5) * (1 - FEr); for (let j = 0; j < D; j++) v[j] = Xs[j] + Fs * G * rng.levy() * (Xs[j] - x[j]); }
              phs.push("exploit");
            }
            cands.push(v);
          }
          for (let i = 0; i < N && fe < maxFE; i++) tryMove(agents[i], cands[i], phs[i], false);
          break;
        }
        case "waoa": {
          // Walrus Optimization Algorithm (Trojovský & Dehghani 2023), from the open-access paper (Sci. Rep. 13, 8775).
          // Phase 1 feeding: x + r·(SW − I·x), SW the strongest walrus, I ∈ {1, 2} per coordinate. Phase 2 migration toward a
          // random walrus k ≠ i: x + r·(x_k − I·x) if F_k < F_i, else x + r·(x − x_k). Phase 3 escaping: x + lb/t + (ub/t − r·lb/t),
          // as Eq. 7 is printed (see the entry). Each phase keeps a move only if it improves; an iteration costs 3N evaluations.
          const it1 = Math.max(1, iter);
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i];
            let v = vec(); const SW = best.pos;
            for (let j = 0; j < D; j++) v[j] = ag.pos[j] + rng.next() * (SW[j] - (1 + rng.randInt(2)) * ag.pos[j]);
            tryMove(ag, v, "explore", false);
            if (fe >= maxFE) break;
            let k = rng.randInt(N); if (k === i) k = (k + 1) % N;
            const xk = X(k), Fk = agents[k].fit; v = vec();
            for (let j = 0; j < D; j++) v[j] = Fk < ag.fit ? ag.pos[j] + rng.next() * (xk[j] - (1 + rng.randInt(2)) * ag.pos[j]) : ag.pos[j] + rng.next() * (ag.pos[j] - xk[j]);
            tryMove(ag, v, "explore", false);
            if (fe >= maxFE) break;
            v = vec();
            for (let j = 0; j < D; j++) v[j] = ag.pos[j] + lb / it1 + (ub / it1 - rng.next() * lb / it1);
            tryMove(ag, v, "exploit", false);
          }
          break;
        }
        case "pfoa": {
          // Pufferfish Optimization Algorithm (Al-Baik, Alomari, Alssayed, Gochhait, Leonova, Dutta, Malik, Montazeri & Dehghani 2024),
          // from the open-access paper (Biomimetics 9, 65). Phase 1 predator attack: choose SP at random among the members
          // better than x and move x + r·(SP − I·x), I ∈ {1, 2}; the best member has no better member and skips this phase
          // (the paper does not say what it does). Phase 2 defence: x + (1 − 2r)·(ub − lb)/t. r and I per coordinate;
          // each phase keeps a move only if it is not worse (Eqs. 6 and 8; Algorithm 1 writes <).
          const it1 = Math.max(1, iter);
          for (let i = 0; i < N && fe < maxFE; i++) {
            const ag = agents[i], better = [];
            for (let k = 0; k < N; k++) if (k !== i && agents[k].fit < ag.fit) better.push(k);
            if (better.length) {
              const SP = X(better[rng.randInt(better.length)]), v = vec();
              for (let j = 0; j < D; j++) v[j] = ag.pos[j] + rng.next() * (SP[j] - (1 + rng.randInt(2)) * ag.pos[j]);
              tryMove(ag, v, "explore", false);
              if (fe >= maxFE) break;
            }
            const w = vec();
            for (let j = 0; j < D; j++) w[j] = ag.pos[j] + (1 - 2 * rng.next()) * span / it1;
            tryMove(ag, w, "exploit", false);
          }
          break;
        }
        // ---------------------------------------------------------- baselines
        case "pso": {
          const w = prm.w !== undefined ? P("w", 0.6) : 0.85 - 0.5 * t, c1 = P("c", 1.6) * stepScale, c2 = P("c", 1.6) * stepScale, vmax = span * 0.25;
          for (let i = 0; i < N; i++) {
            const ag = agents[i], v = vec();
            for (let j = 0; j < D; j++) {
              ag.vel[j] = Math.max(-vmax, Math.min(vmax, w * ag.vel[j] + c1 * rng.next() * (ag.pbest[j] - ag.pos[j]) + c2 * rng.next() * (B[j] - ag.pos[j])));
              v[j] = ag.pos[j] + ag.vel[j];
            }
            let sp = 0;
            for (let j = 0; j < D; j++) sp += ag.vel[j] * ag.vel[j];
            moveTo(ag, v, Math.sqrt(sp) > span * 0.04 * Math.sqrt(D / 2) ? "explore" : "exploit");
            if (ag.fit < ag.pfit) { ag.pbest = Float64Array.from(ag.pos); ag.pfit = ag.fit; }
          }
          break;
        }
        case "de": {
          const F = P("F", 0.65) * stepScale, CR = P("CR", 0.85);
          for (let i = 0; i < N; i++) {
            const ag = agents[i];
            const [r1, r2, r3] = pickN(3, i);
            const jr = rng.randInt(D), v = vec();
            let d2 = 0;
            for (let j = 0; j < D; j++) {
              v[j] = rng.next() < CR || j === jr ? X(r1)[j] + F * (X(r2)[j] - X(r3)[j]) : ag.pos[j];
              d2 += (v[j] - ag.pos[j]) * (v[j] - ag.pos[j]);
            }
            tryMove(ag, v, Math.sqrt(d2) > span * 0.06 * Math.sqrt(D / 2) ? "explore" : "exploit", false);
          }
          break;
        }
      }

      refreshBest();
      for (const ag of agents) { ag.x = ag.pos[0]; ag.y = ag.pos[1]; }
      if (feMode && fe < maxFE) {
        const per = (fe - feInit) / iter;
        T = Math.max(iter + 1, Math.round(iter + (maxFE - fe) / Math.max(1, per)));
      } else if (feMode) T = iter;
      const st = computeStats();
      history.push(st);
      return st;
    }

    function pickDimensions(k) {
      const idx = Array.from({ length: D }, (_, j) => j);
      for (let q = 0; q < Math.min(k, D); q++) { const r = q + rng.randInt(D - q); const tmp = idx[q]; idx[q] = idx[r]; idx[r] = tmp; }
      return idx.slice(0, Math.min(k, D));
    }

    function runToEnd() {
      let guard = 0;
      while (!done() && guard++ < 1e6) {
        const before = fe;
        step();
        if (feMode && fe === before) break; // budget fully spent mid-iteration
      }
      return history[history.length - 1];
    }

    return {
      algoId, benchId: c.benchId, land, agents, dim: D,
      getBest: () => ({ x: best.pos[0], y: best.pos[1], pos: best.pos, fit: best.fit }),
      getIter: () => iter,
      getMaxIter: () => T,
      getFE: () => fe,
      getMaxFE: () => maxFE,
      isDone: done,
      getHistory: () => history,
      step, runToEnd
    };
  }

  // ------------------------------------------------------------------ 5. Batch (2D lab, synchronous)
  function runBatchBenchmark(opts) {
    const o = Object.assign({ trials: 20, baseSeed: 100, budget: "fe" }, opts);
    const resA = [], resB = [];
    let winsA = 0, winsB = 0, ties = 0, feA = 0, feB = 0;
    for (let k = 0; k < o.trials; k++) {
      const seed = o.baseSeed + k * 7919;
      const base = { benchId: o.benchId, popSize: o.popSize, maxIter: o.maxIter, maxFE: o.maxFE, budget: o.budget, seed, shiftX: o.shiftX, shiftY: o.shiftY, stepScale: o.stepScale, escapeRate: o.escapeRate, record: "light" };
      const sA = createOptimizer(Object.assign({}, base, { algoId: o.algoA })).runToEnd();
      resA.push(sA.bestErr); feA += sA.feCount;
      if (o.algoB) {
        const sB = createOptimizer(Object.assign({}, base, { algoId: o.algoB })).runToEnd();
        resB.push(sB.bestErr); feB += sB.feCount;
        if (Math.abs(sA.bestErr - sB.bestErr) <= 1e-12) ties++; else if (sA.bestErr < sB.bestErr) winsA++; else winsB++;
      }
    }
    const summ = (arr, tot) => {
      const s = arr.slice().sort((a, b) => a - b), n = s.length, mean = s.reduce((a, b) => a + b, 0) / n;
      return { best: s[0], median: n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, mean, std: Math.sqrt(s.reduce((a, b) => a + (b - mean) ** 2, 0) / n), worst: s[n - 1], successRate: arr.filter(v => v < 1e-2).length / n * 100, meanFE: Math.round(tot / n) };
    };
    return { trials: o.trials, algoA: o.algoA, algoB: o.algoB, statsA: summ(resA, feA), statsB: o.algoB ? summ(resB, feB) : null, winsA, winsB, ties, errsA: resA, errsB: resB };
  }

  return { createRNG, FN, BENCHMARKS, HD_FUNCTIONS, HD_CORE, HD_EXT, ALGO_LIST, HYPERPARAMS, makeLandscape, makeProblem, createOptimizer, runBatchBenchmark };
});
