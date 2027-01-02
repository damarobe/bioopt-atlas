/**
 * BioOpt Atlas — multi-objective engine: test problems, three standard baseline optimizers and the quality
 * indicators of the multi-objective panel. Pure functions, no dependencies.
 * Browser: window.BioOptMO · Node: require("./mo-engine.js").
 *
 * Problems   ZDT1, ZDT2, ZDT3, ZDT4, ZDT6 (Zitzler, Deb & Thiele 2000; two objectives)
 *            DTLZ1, DTLZ2 (Deb, Thiele, Laumanns & Zitzler 2002/2005; three objectives)
 * Optimizers NSGA-II (Deb et al. 2002), MOEA/D with Tchebycheff decomposition (Zhang & Li 2007),
 *            MOPSO with a crowding-distance archive (after Coello, Pulido & Lechuga 2004 and Sierra & Coello 2005).
 *            These are standard baselines, not catalogue entries.
 * Indicators hypervolume (exact; 2-D sweep, 3-D slicing), IGD+ (Ishibuchi et al. 2015), additive ε (Zitzler et al. 2003),
 *            R2 (Hansen & Jaszkiewicz 1998, Brockhoff et al. 2012), spacing (Schott 1995),
 *            generalized spread Δ* (Zhou, Jin, Zhang, Sendhoff & Tsang 2006), HV-AUC, attainment-surface uncertainty.
 * All objectives are minimised.
 */
(function (global, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else global.BioOptMO = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  function createRNG(seed) {
    let s = (seed >>> 0) || 1;
    const next = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    return { next, randInt: (n) => Math.floor(next() * n), randn: () => { const u = Math.max(1e-12, next()); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * next()); } };
  }

  // ------------------------------------------------------------------ problems
  const g1 = (x) => { let s = 0; for (let i = 1; i < x.length; i++) s += x[i]; return 1 + 9 * s / (x.length - 1); };
  const PROBLEMS = {
    zdt1: { name: "ZDT1", M: 2, n: 30, lb: 0, ub: 1, ref: [1.1, 1.1], shape: "convex",
      f: (x) => { const g = g1(x); return [x[0], g * (1 - Math.sqrt(x[0] / g))]; },
      front: (k) => Array.from({ length: k }, (_, i) => { const a = i / (k - 1); return [a, 1 - Math.sqrt(a)]; }) },
    zdt2: { name: "ZDT2", M: 2, n: 30, lb: 0, ub: 1, ref: [1.1, 1.1], shape: "concave",
      f: (x) => { const g = g1(x); return [x[0], g * (1 - (x[0] / g) ** 2)]; },
      front: (k) => Array.from({ length: k }, (_, i) => { const a = i / (k - 1); return [a, 1 - a * a]; }) },
    zdt3: { name: "ZDT3", M: 2, n: 30, lb: 0, ub: 1, ref: [1.1, 1.1], shape: "disconnected (5 pieces)",
      f: (x) => { const g = g1(x), h = 1 - Math.sqrt(x[0] / g) - (x[0] / g) * Math.sin(10 * Math.PI * x[0]); return [x[0], g * h]; },
      front: (k) => nondominated(Array.from({ length: k * 20 }, (_, i) => { const a = i / (k * 20 - 1); return [a, 1 - Math.sqrt(a) - a * Math.sin(10 * Math.PI * a)]; })).filter((_, i, A) => i % Math.max(1, Math.round(A.length / k)) === 0) },
    zdt4: { name: "ZDT4", M: 2, n: 10, lb: [0, ...Array(9).fill(-5)], ub: [1, ...Array(9).fill(5)], ref: [1.1, 1.1], shape: "convex, 21⁹ local fronts",
      f: (x) => { let s = 0; for (let i = 1; i < x.length; i++) s += x[i] * x[i] - 10 * Math.cos(4 * Math.PI * x[i]); const g = 1 + 10 * (x.length - 1) + s; return [x[0], g * (1 - Math.sqrt(x[0] / g))]; },
      front: (k) => Array.from({ length: k }, (_, i) => { const a = i / (k - 1); return [a, 1 - Math.sqrt(a)]; }) },
    zdt6: { name: "ZDT6", M: 2, n: 10, lb: 0, ub: 1, ref: [1.1, 1.1], shape: "concave, non-uniform density",
      f: (x) => { const f1 = 1 - Math.exp(-4 * x[0]) * Math.sin(6 * Math.PI * x[0]) ** 6; let s = 0; for (let i = 1; i < x.length; i++) s += x[i]; const g = 1 + 9 * Math.pow(s / (x.length - 1), 0.25); return [f1, g * (1 - (f1 / g) ** 2)]; },
      front: (k) => Array.from({ length: k }, (_, i) => { const a = 0.2807753191 + (1 - 0.2807753191) * i / (k - 1); return [a, 1 - a * a]; }) },
    dtlz1: { name: "DTLZ1", M: 3, n: 7, lb: 0, ub: 1, ref: [0.55, 0.55, 0.55], shape: "linear simplex, 11⁵ − 1 local fronts",
      f: (x) => { const M = 3, k = x.length - M + 1; let s = 0; for (let i = M - 1; i < x.length; i++) s += (x[i] - 0.5) ** 2 - Math.cos(20 * Math.PI * (x[i] - 0.5)); const g = 100 * (k + s);
        return [0.5 * x[0] * x[1] * (1 + g), 0.5 * x[0] * (1 - x[1]) * (1 + g), 0.5 * (1 - x[0]) * (1 + g)]; },
      front: (k) => simplexLattice(3, Math.max(2, Math.round(Math.sqrt(2 * k)))).map(w => w.map(v => 0.5 * v)) },
    dtlz2: { name: "DTLZ2", M: 3, n: 12, lb: 0, ub: 1, ref: [1.1, 1.1, 1.1], shape: "spherical octant",
      f: (x) => { let g = 0; for (let i = 2; i < x.length; i++) g += (x[i] - 0.5) ** 2; const a = x[0] * Math.PI / 2, b = x[1] * Math.PI / 2;
        return [(1 + g) * Math.cos(a) * Math.cos(b), (1 + g) * Math.cos(a) * Math.sin(b), (1 + g) * Math.sin(a)]; },
      front: (k) => simplexLattice(3, Math.max(2, Math.round(Math.sqrt(2 * k)))).map(w => { const n = Math.hypot(...w); return w.map(v => v / n); }) }
  };
  const bound = (P, i, which) => { const b = P[which]; return Array.isArray(b) ? b[i] : b; };

  function simplexLattice(M, H) {
    const out = [];
    const rec = (left, depth, cur) => {
      if (depth === M - 1) { out.push(cur.concat([left / H])); return; }
      for (let i = 0; i <= left; i++) rec(left - i, depth + 1, cur.concat([i / H]));
    };
    rec(H, 0, []);
    return out;
  }

  // ------------------------------------------------------------------ dominance helpers
  const dominates = (a, b) => { let better = false; for (let i = 0; i < a.length; i++) { if (a[i] > b[i]) return false; if (a[i] < b[i]) better = true; } return better; };
  const weaklyDominates = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] > b[i]) return false; return true; };
  function nondominated(F) {
    const out = [];
    for (let i = 0; i < F.length; i++) {
      let dom = false;
      for (let j = 0; j < F.length && !dom; j++) if (j !== i && (dominates(F[j], F[i]) || (j < i && F[j].every((v, m) => v === F[i][m])))) dom = true;
      if (!dom) out.push(F[i]);
    }
    return out;
  }
  function fastNonDominatedSort(F) {
    const N = F.length, S = Array.from({ length: N }, () => []), n = new Int32Array(N), rank = new Int32Array(N), fronts = [[]];
    for (let p = 0; p < N; p++) for (let q = 0; q < N; q++) {
      if (p === q) continue;
      if (dominates(F[p], F[q])) S[p].push(q); else if (dominates(F[q], F[p])) n[p]++;
    }
    for (let p = 0; p < N; p++) if (n[p] === 0) { rank[p] = 0; fronts[0].push(p); }
    let i = 0;
    while (fronts[i].length) {
      const nxt = [];
      for (const p of fronts[i]) for (const q of S[p]) if (--n[q] === 0) { rank[q] = i + 1; nxt.push(q); }
      fronts.push(nxt); i++;
    }
    fronts.pop();
    return { fronts, rank };
  }
  function crowding(F, idx) {
    const d = new Map(idx.map(i => [i, 0]));
    if (idx.length <= 2) { idx.forEach(i => d.set(i, Infinity)); return d; }
    const M = F[idx[0]].length;
    for (let m = 0; m < M; m++) {
      const s = idx.slice().sort((a, b) => F[a][m] - F[b][m]);
      const lo = F[s[0]][m], hi = F[s[s.length - 1]][m];
      d.set(s[0], Infinity); d.set(s[s.length - 1], Infinity);
      if (hi - lo <= 0) continue;
      for (let k = 1; k < s.length - 1; k++) d.set(s[k], d.get(s[k]) + (F[s[k + 1]][m] - F[s[k - 1]][m]) / (hi - lo));
    }
    return d;
  }

  // ------------------------------------------------------------------ variation operators
  function sbx(rng, P, a, b, eta = 20, pc = 0.9) {
    const n = a.length, c1 = a.slice(), c2 = b.slice();
    if (rng.next() > pc) return [c1, c2];
    for (let i = 0; i < n; i++) {
      if (rng.next() > 0.5 || Math.abs(a[i] - b[i]) < 1e-14) continue;
      const lo = bound(P, i, "lb"), hi = bound(P, i, "ub");
      const y1 = Math.min(a[i], b[i]), y2 = Math.max(a[i], b[i]), u = rng.next();
      const calc = (beta) => { const alpha = 2 - Math.pow(beta, -(eta + 1)); return u <= 1 / alpha ? Math.pow(u * alpha, 1 / (eta + 1)) : Math.pow(1 / (2 - u * alpha), 1 / (eta + 1)); };
      const bq1 = calc(1 + 2 * (y1 - lo) / (y2 - y1)), bq2 = calc(1 + 2 * (hi - y2) / (y2 - y1));
      let v1 = 0.5 * ((y1 + y2) - bq1 * (y2 - y1)), v2 = 0.5 * ((y1 + y2) + bq2 * (y2 - y1));
      v1 = Math.min(hi, Math.max(lo, v1)); v2 = Math.min(hi, Math.max(lo, v2));
      if (rng.next() < 0.5) { c1[i] = v2; c2[i] = v1; } else { c1[i] = v1; c2[i] = v2; }
    }
    return [c1, c2];
  }
  function polyMut(rng, P, x, eta = 20, pm = null) {
    const n = x.length, p = pm == null ? 1 / n : pm, y = x.slice();
    for (let i = 0; i < n; i++) {
      if (rng.next() >= p) continue;
      const lo = bound(P, i, "lb"), hi = bound(P, i, "ub"), d = hi - lo;
      const d1 = (y[i] - lo) / d, d2 = (hi - y[i]) / d, u = rng.next(), mp = 1 / (eta + 1);
      let dq;
      if (u < 0.5) dq = Math.pow(2 * u + (1 - 2 * u) * Math.pow(1 - d1, eta + 1), mp) - 1;
      else dq = 1 - Math.pow(2 * (1 - u) + 2 * (u - 0.5) * Math.pow(1 - d2, eta + 1), mp);
      y[i] = Math.min(hi, Math.max(lo, y[i] + dq * d));
    }
    return y;
  }
  const randomX = (rng, P) => Array.from({ length: P.n }, (_, i) => bound(P, i, "lb") + rng.next() * (bound(P, i, "ub") - bound(P, i, "lb")));

  // ------------------------------------------------------------------ optimizers
  // Each returns { front: [[f...]], hvTrace: [[fe, hv]] } — the final non-dominated set and HV at checkpoints.
  function runNSGA2(P, { popSize, maxFE, rng, onCheckpoint }) {
    let X = Array.from({ length: popSize }, () => randomX(rng, P)), F = X.map(P.f), fe = popSize;
    onCheckpoint(fe, F);
    while (fe < maxFE) {
      const { rank, fronts: fr } = fastNonDominatedSort(F);
      const cd = new Map(); fr.forEach(f => crowding(F, f).forEach((v, k) => cd.set(k, v)));
      const tour = () => { const a = rng.randInt(X.length), b = rng.randInt(X.length); return rank[a] < rank[b] || (rank[a] === rank[b] && cd.get(a) > cd.get(b)) ? a : b; };
      const QX = [];
      while (QX.length < popSize) { const [c1, c2] = sbx(rng, P, X[tour()], X[tour()]); QX.push(polyMut(rng, P, c1)); if (QX.length < popSize) QX.push(polyMut(rng, P, c2)); }
      const take = Math.min(QX.length, maxFE - fe);
      const QF = QX.slice(0, take).map(P.f); fe += take;
      const RX = X.concat(QX.slice(0, take)), RF = F.concat(QF);
      const { fronts } = fastNonDominatedSort(RF);
      const keep = [];
      for (const f of fronts) {
        if (keep.length + f.length <= popSize) { keep.push(...f); continue; }
        const d = crowding(RF, f); keep.push(...f.slice().sort((a, b) => d.get(b) - d.get(a)).slice(0, popSize - keep.length)); break;
      }
      X = keep.map(i => RX[i]); F = keep.map(i => RF[i]);
      onCheckpoint(fe, F);
    }
    return nondominated(F);
  }

  function runMOEAD(P, { popSize, maxFE, rng, onCheckpoint }) {
    const W = P.M === 2 ? Array.from({ length: popSize }, (_, i) => [i / (popSize - 1), 1 - i / (popSize - 1)]) : simplexLattice(3, 12);
    const N = W.length, T = Math.min(20, N), nr = 2, delta = 0.9;
    const B = W.map(w => W.map((v, j) => [Math.hypot(...v.map((q, m) => q - w[m])), j]).sort((a, b) => a[0] - b[0]).slice(0, T).map(p => p[1]));
    let X = Array.from({ length: N }, () => randomX(rng, P)), F = X.map(P.f), fe = N;
    const z = F[0].map((_, m) => Math.min(...F.map(f => f[m])));
    const te = (f, w) => Math.max(...f.map((v, m) => Math.max(w[m], 1e-6) * Math.abs(v - z[m])));
    onCheckpoint(fe, F);
    while (fe < maxFE) {
      for (let i = 0; i < N && fe < maxFE; i++) {
        const pool = rng.next() < delta ? B[i] : Array.from({ length: N }, (_, j) => j);
        const a = pool[rng.randInt(pool.length)], b = pool[rng.randInt(pool.length)];
        const y = polyMut(rng, P, sbx(rng, P, X[a], X[b], 20, 1.0)[0]);
        const fy = P.f(y); fe++;
        for (let m = 0; m < P.M; m++) if (fy[m] < z[m]) z[m] = fy[m];
        let c = 0;
        const order = pool.slice().sort(() => rng.next() - 0.5);
        for (const j of order) { if (c >= nr) break; if (te(fy, W[j]) <= te(F[j], W[j])) { X[j] = y; F[j] = fy; c++; } }
      }
      onCheckpoint(fe, F);
    }
    return nondominated(F);
  }

  function runMOPSO(P, { popSize, maxFE, rng, onCheckpoint }) {
    const n = P.n, AMAX = popSize;
    let X = Array.from({ length: popSize }, () => randomX(rng, P)), F = X.map(P.f), fe = popSize;
    const V = X.map(() => new Array(n).fill(0));
    const PB = X.map(x => x.slice()), PF = F.map(f => f.slice());
    let A = [];       // archive of {x, f}
    const addArchive = (x, f) => {
      if (A.some(a => weaklyDominates(a.f, f))) return;
      A = A.filter(a => !dominates(f, a.f)); A.push({ x: x.slice(), f: f.slice() });
      if (A.length > AMAX) { const Fa = A.map(a => a.f), d = crowding(Fa, A.map((_, i) => i)); let worst = 0; for (let i = 1; i < A.length; i++) if (d.get(i) < d.get(worst)) worst = i; A.splice(worst, 1); }
    };
    X.forEach((x, i) => addArchive(x, F[i]));
    onCheckpoint(fe, A.map(a => a.f));
    let it = 0; const T = Math.ceil((maxFE - popSize) / popSize);
    while (fe < maxFE) {
      const d = crowding(A.map(a => a.f), A.map((_, i) => i));
      const leader = () => { const a = rng.randInt(A.length), b = rng.randInt(A.length); return A[(d.get(a) > d.get(b)) ? a : b]; };
      for (let i = 0; i < popSize && fe < maxFE; i++) {
        const L = leader(), w = 0.1 + 0.4 * rng.next(), c1 = 1.5 + 0.5 * rng.next(), c2 = 1.5 + 0.5 * rng.next();
        for (let j = 0; j < n; j++) {
          const lo = bound(P, j, "lb"), hi = bound(P, j, "ub");
          V[i][j] = w * V[i][j] + c1 * rng.next() * (PB[i][j] - X[i][j]) + c2 * rng.next() * (L.x[j] - X[i][j]);
          const vmax = 0.5 * (hi - lo); V[i][j] = Math.max(-vmax, Math.min(vmax, V[i][j]));
          X[i][j] += V[i][j];
          if (X[i][j] < lo) { X[i][j] = lo; V[i][j] *= -1; } else if (X[i][j] > hi) { X[i][j] = hi; V[i][j] *= -1; }
        }
        // turbulence: non-uniform mutation on one third of the swarm (OMOPSO style), decaying with iterations
        if (i % 3 === 0) { const pmut = Math.pow(1 - it / Math.max(1, T), 5); X[i] = polyMut(rng, P, X[i], 20, Math.max(1 / n, pmut)); }
        F[i] = P.f(X[i]); fe++;
        if (dominates(F[i], PF[i]) || (!dominates(PF[i], F[i]) && rng.next() < 0.5)) { PB[i] = X[i].slice(); PF[i] = F[i].slice(); }
        addArchive(X[i], F[i]);
      }
      it++;
      onCheckpoint(fe, A.map(a => a.f));
    }
    return A.map(a => a.f);
  }

  const ALGOS = {
    nsga2: { name: "NSGA-II", year: 2002, run: runNSGA2, ref: "Deb, Pratap, Agarwal & Meyarivan, IEEE TEVC 6(2), 2002, doi:10.1109/4235.996017" },
    moead: { name: "MOEA/D (Tchebycheff)", year: 2007, run: runMOEAD, ref: "Zhang & Li, IEEE TEVC 11(6), 2007, doi:10.1109/TEVC.2007.892759" },
    mopso: { name: "MOPSO (crowding archive)", year: 2004, run: runMOPSO, ref: "Coello, Pulido & Lechuga, IEEE TEVC 8(3), 2004, doi:10.1109/TEVC.2004.826067" }
  };

  // ------------------------------------------------------------------ indicators
  function hv2(F, ref) {
    const P = nondominated(F.filter(f => f[0] < ref[0] && f[1] < ref[1])).sort((a, b) => a[0] - b[0]);
    let h = 0, prev = ref[1];
    for (const p of P) { if (p[1] < prev) { h += (ref[0] - p[0]) * (prev - p[1]); prev = p[1]; } }
    return h;
  }
  function hv3(F, ref) {
    const P = nondominated(F.filter(f => f.every((v, m) => v < ref[m]))).sort((a, b) => a[2] - b[2]);
    let h = 0;
    for (let k = 0; k < P.length; k++) {
      const z0 = P[k][2], z1 = k + 1 < P.length ? P[k + 1][2] : ref[2];
      if (z1 > z0) h += hv2(P.slice(0, k + 1).map(p => [p[0], p[1]]), [ref[0], ref[1]]) * (z1 - z0);
    }
    return h;
  }
  const hypervolume = (F, ref) => (ref.length === 2 ? hv2(F, ref) : hv3(F, ref));

  function igdPlus(F, R) {
    let s = 0;
    for (const r of R) { let best = Infinity; for (const a of F) { let d = 0; for (let m = 0; m < r.length; m++) { const t = Math.max(a[m] - r[m], 0); d += t * t; } if (d < best) best = d; } s += Math.sqrt(best); }
    return s / R.length;
  }
  function epsilonAdditive(F, R) {
    let worst = -Infinity;
    for (const r of R) { let best = Infinity; for (const a of F) { let e = -Infinity; for (let m = 0; m < r.length; m++) e = Math.max(e, a[m] - r[m]); if (e < best) best = e; } if (best > worst) worst = best; }
    return worst;
  }
  function r2(F, W, z) {
    let s = 0;
    for (const w of W) { let best = Infinity; for (const a of F) { let u = -Infinity; for (let m = 0; m < w.length; m++) u = Math.max(u, w[m] * Math.abs(a[m] - z[m])); if (u < best) best = u; } s += best; }
    return s / W.length;
  }
  function spacing(F) {
    if (F.length < 2) return 0;
    const d = F.map((a, i) => { let b = Infinity; F.forEach((c, j) => { if (j !== i) { let t = 0; for (let m = 0; m < a.length; m++) t += Math.abs(a[m] - c[m]); if (t < b) b = t; } }); return b; });
    const mu = d.reduce((x, y) => x + y, 0) / d.length;
    return Math.sqrt(d.reduce((x, y) => x + (y - mu) ** 2, 0) / (d.length - 1));
  }
  // Δ* of Zhou et al. (2006): extremes e_m are the reference-front points that minimise each objective.
  function generalizedSpread(F, R) {
    if (F.length < 2) return 1;
    const M = R[0].length, dist = (a, b) => Math.hypot(...a.map((v, m) => v - b[m]));
    const ext = Array.from({ length: M }, (_, m) => R.reduce((p, q) => (q[m] < p[m] ? q : p)));
    const nn = F.map((a, i) => { let b = Infinity; F.forEach((c, j) => { if (j !== i) b = Math.min(b, dist(a, c)); }); return b; });
    const mu = nn.reduce((x, y) => x + y, 0) / nn.length;
    const de = ext.reduce((s, e) => s + Math.min(...F.map(a => dist(a, e))), 0);
    const num = de + nn.reduce((s, v) => s + Math.abs(v - mu), 0), den = de + F.length * mu;
    return den > 0 ? num / den : 0;
  }
  // HV-AUC: trapezoidal mean of HV/HV_ref over a checkpoint trace [[fe, hv]] normalised to the budget.
  function hvAuc(trace, hvRef, maxFE) {
    if (!trace.length) return 0;
    let a = 0;
    const pts = trace[0][0] > 0 ? [[0, 0]].concat(trace) : trace;
    for (let k = 1; k < pts.length; k++) a += (pts[k][0] - pts[k - 1][0]) * (pts[k][1] + pts[k - 1][1]) / 2;
    const last = pts[pts.length - 1];
    if (last[0] < maxFE) a += (maxFE - last[0]) * last[1];
    return a / (maxFE * hvRef);
  }
  // Empirical attainment function on a grid over the box [lo, ref]; returns the share of the box attained by
  // ≥ q_lo of the runs but not by ≥ q_hi of them (volume between the 10 % and 90 % attainment surfaces).
  function attainmentUncertainty(fronts, lo, ref, { qLo = 0.1, qHi = 0.9, grid = null } = {}) {
    const M = ref.length, G = grid || (M === 2 ? 160 : 32), R = fronts.length;
    let inBand = 0, total = 0;
    const idx = new Array(M).fill(0), z = new Array(M);
    const loop = (d) => {
      if (d === M) {
        let c = 0;
        for (const F of fronts) { for (const a of F) if (weaklyDominates(a, z)) { c++; break; } }
        total++;
        const e = c / R;
        if (e >= qLo - 1e-12 && e < qHi - 1e-12) inBand++;
        return;
      }
      for (let i = 0; i < G; i++) { z[d] = lo[d] + (ref[d] - lo[d]) * (i + 0.5) / G; loop(d + 1); }
    };
    loop(0);
    return inBand / total;
  }
  // 2-D attainment surfaces: for each f1 on a grid, the f2 level attained by a share q of the runs.
  function attainmentSurfaces2D(fronts, xs, qs = [0.1, 0.5, 0.9]) {
    const per = fronts.map(F => xs.map(x => { let b = Infinity; for (const a of F) if (a[0] <= x && a[1] < b) b = a[1]; return b; }));
    return qs.map(q => xs.map((_, k) => { const v = per.map(p => p[k]).sort((a, b) => a - b); const i = Math.min(v.length - 1, Math.max(0, Math.ceil(q * v.length) - 1)); return v[i]; }));
  }

  function weightVectors(M, H) { return M === 2 ? Array.from({ length: H + 1 }, (_, i) => [i / H, 1 - i / H]) : simplexLattice(M, H); }

  return { createRNG, PROBLEMS, ALGOS, simplexLattice, dominates, weaklyDominates, nondominated, fastNonDominatedSort, crowding, sbx, polyMut,
    hypervolume, igdPlus, epsilonAdditive, r2, spacing, generalizedSpread, hvAuc, attainmentUncertainty, attainmentSurfaces2D, weightVectors };
});
