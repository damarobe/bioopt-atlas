/**
 * BioOpt Atlas — statistics used by the Simulation Lab and the high-dimensional benchmark.
 * Pure functions, no dependencies. Browser: window.BioOptStats · Node: require("./stats.js").
 *
 *   quantile, summarize, rank (average ties)
 *   wilcoxonSignedRank — exact null distribution for n ≤ 25 without ties, otherwise the
 *                        normal approximation with tie and continuity correction (two-sided)
 *   friedman           — Friedman χ² with tie correction and average ranks
 *   chi2sf             — upper tail of the χ² distribution (regularised incomplete gamma)
 *   curveAtBudget      — best-so-far error of a run at given evaluation counts (step function)
 *
 * Performance metrics (single objective). "hits" is the first evaluation count at which a run reached a target
 * (−1 = never); maxFE the run's budget.
 *   ert                — expected running time to a target (Hansen et al., COCO): Σ FEs of all runs / #successes
 *   successProbability — share of runs that reached the target
 *   par10              — penalised average runtime: mean of hit FE, or 10·maxFE for an unsuccessful run
 *   sp1                — success performance 1 (Suganthan et al., CEC 2005): mean FEs of successful runs / p_s
 *   cvar               — conditional value at risk: mean of the worst (1 − α) share of the values (α = 0.9 → worst 10 %)
 *   nog                — normalised optimality gap of a run: (f_final − f*) / (f_init − f*)
 *   ecdfAt / aucEcdf   — fraction of (run, target) pairs hit by a budget; area under that curve on a log budget axis
 *   scalingExponent    — least-squares slope of log10 y against log10 D
 *   ksTest             — two-sample Kolmogorov–Smirnov statistic and asymptotic p-value
 *   performanceProfile — Dolan & Moré: share of problems on which a solver is within factor τ of the best
 *   dataProfile        — Moré & Wild: share of problems solved within a budget of κ·(D + 1) evaluations
 *   shapley            — Monte-Carlo Shapley values of portfolio members for a set function v(S)
 */
(function (global, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else global.BioOptStats = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  function quantile(sorted, p) {
    if (!sorted.length) return NaN;
    const x = (sorted.length - 1) * p;
    const a = Math.floor(x), b = Math.ceil(x);
    return sorted[a] + (sorted[b] - sorted[a]) * (x - a);
  }

  function summarize(arr, threshold) {
    const thr = threshold === undefined ? 1e-2 : threshold;
    const s = arr.slice().sort((a, b) => a - b);
    const n = s.length;
    const mean = s.reduce((a, b) => a + b, 0) / n;
    const sd = n > 1 ? Math.sqrt(s.reduce((a, b) => a + (b - mean) * (b - mean), 0) / (n - 1)) : 0;
    return { n, best: s[0], q1: quantile(s, 0.25), median: quantile(s, 0.5), q3: quantile(s, 0.75), mean, std: sd, worst: s[n - 1], success: (arr.filter(v => v < thr).length / n) * 100 };
  }

  /** Average ranks (1-based), ties share the mean rank. Returns { ranks, tieGroups } */
  function rank(values) {
    const idx = values.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
    const ranks = new Array(values.length);
    const tieGroups = [];
    for (let i = 0; i < idx.length;) {
      let j = i;
      while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
      const r = (i + j + 2) / 2;
      for (let k = i; k <= j; k++) ranks[idx[k][1]] = r;
      if (j > i) tieGroups.push(j - i + 1);
      i = j + 1;
    }
    return { ranks, tieGroups };
  }

  function normSf(z) {
    // complementary error function based upper tail, accurate to ~1e-7
    const t = 1 / (1 + 0.5 * Math.abs(z) / Math.SQRT2);
    const y = t * Math.exp(-z * z / 2 - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    const tail = 0.5 * y;
    return z >= 0 ? tail : 1 - tail;
  }

  /**
   * Two-sided Wilcoxon signed-rank test on paired samples a, b (H0: median of a − b is 0).
   * Zero differences are discarded (Wilcoxon's method).
   */
  function wilcoxonSignedRank(a, b, opts) {
    const eps = (opts && opts.zeroTol) || 0;
    const d = [];
    for (let i = 0; i < a.length; i++) { const v = a[i] - b[i]; if (Math.abs(v) > eps) d.push(v); }
    const n = d.length;
    if (n === 0) return { n, W: NaN, Wplus: 0, Wminus: 0, p: 1, method: "none", favours: null };
    const { ranks, tieGroups } = rank(d.map(Math.abs));
    let Wp = 0, Wm = 0;
    for (let i = 0; i < n; i++) { if (d[i] > 0) Wp += ranks[i]; else Wm += ranks[i]; }
    const W = Math.min(Wp, Wm);
    let p, method;
    if (n <= 25 && tieGroups.length === 0) {
      // exact distribution of W+ by dynamic programming over rank subsets
      const maxS = (n * (n + 1)) / 2;
      let cnt = new Float64Array(maxS + 1);
      cnt[0] = 1;
      for (let k = 1; k <= n; k++) {
        const nxt = Float64Array.from(cnt);
        for (let s = k; s <= maxS; s++) nxt[s] += cnt[s - k];
        cnt = nxt;
      }
      const total = Math.pow(2, n);
      let tail = 0;
      for (let s = 0; s <= W; s++) tail += cnt[s];
      p = Math.min(1, (2 * tail) / total);
      method = "exact";
    } else {
      const mu = (n * (n + 1)) / 4;
      let v = (n * (n + 1) * (2 * n + 1)) / 24;
      for (const tg of tieGroups) v -= (tg * tg * tg - tg) / 48;
      const z = (W - mu + 0.5) / Math.sqrt(v);
      p = Math.min(1, 2 * normSf(Math.abs(z)));
      method = "normal";
    }
    return { n, W, Wplus: Wp, Wminus: Wm, p, method, favours: Wp < Wm ? "a" : Wp > Wm ? "b" : null };
  }

  // log Γ (Lanczos)
  function gammaln(x) {
    const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, tmp = x + 5.5;
    tmp -= (x + 0.5) * Math.log(tmp);
    let ser = 1.000000000190015;
    for (let j = 0; j < 6; j++) ser += g[j] / ++y;
    return -tmp + Math.log((2.5066282746310005 * ser) / x);
  }
  // regularised upper incomplete gamma Q(a, x)
  function gammaQ(a, x) {
    if (x <= 0) return 1;
    if (x < a + 1) {
      let ap = a, sum = 1 / a, del = sum;
      for (let n = 0; n < 500; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-15) break; }
      return 1 - sum * Math.exp(-x + a * Math.log(x) - gammaln(a));
    }
    let b = x + 1 - a, c = 1 / 1e-300, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) {
      const an = -i * (i - a);
      b += 2;
      d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 1e-15) break;
    }
    return Math.exp(-x + a * Math.log(x) - gammaln(a)) * h;
  }
  const chi2sf = (x, k) => gammaQ(k / 2, x / 2);

  /**
   * Friedman test. table[b][k] = score of algorithm k on block (problem) b; lower is better.
   * Returns { meanRanks, chi2, df, p }.
   */
  function friedman(table) {
    const nB = table.length, k = table[0].length;
    const sums = new Array(k).fill(0);
    let tieCorr = 0;
    for (const row of table) {
      const { ranks, tieGroups } = rank(row);
      for (let j = 0; j < k; j++) sums[j] += ranks[j];
      for (const t of tieGroups) tieCorr += t * t * t - t;
    }
    const meanRanks = sums.map(s => s / nB);
    let chi2 = (12 / (nB * k * (k + 1))) * sums.reduce((a, s) => a + s * s, 0) - 3 * nB * (k + 1);
    const C = 1 - tieCorr / (nB * (k * k * k - k));
    if (C > 0) chi2 /= C;
    const df = k - 1;
    return { meanRanks, chi2, df, p: chi2sf(Math.max(0, chi2), df) };
  }

  /** Best-so-far error of one run sampled at evaluation counts `grid` (history: [{feCount, bestErr}]) */
  function curveAtBudget(history, grid) {
    const out = new Array(grid.length);
    let h = 0;
    for (let g = 0; g < grid.length; g++) {
      while (h + 1 < history.length && history[h + 1].feCount <= grid[g]) h++;
      out[g] = history[h].feCount <= grid[g] ? history[h].bestErr : history[0].bestErr;
    }
    return out;
  }


  // ------------------------------------------------------------ post-hoc and multi-metric helpers
  // Standard normal CDF via erfc (Numerical Recipes Chebyshev fit, |error| < 1.2e-7)
  function normCdf(x) {
    const z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 +
      t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? 1 - r / 2 : r / 2;
  }
  // CDF of the studentized range of k standard normals with infinite degrees of freedom:
  // P(Q ≤ q) = k ∫ φ(z) [Φ(z) − Φ(z − q)]^(k−1) dz   (Simpson's rule on [−8, 8])
  function srangeCdf(q, k) {
    const n = 1600, a = -8, b = 8, h = (b - a) / n;
    let acc = 0;
    for (let i = 0; i <= n; i++) {
      const z = a + i * h;
      const f = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI) * Math.pow(Math.max(0, normCdf(z) - normCdf(z - q)), k - 1);
      acc += f * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
    }
    return Math.min(1, k * acc * h / 3);
  }
  function srangeQuantile(p, k) {
    let lo = 0, hi = 12;
    for (let it = 0; it < 60; it++) {
      const mid = (lo + hi) / 2;
      if (srangeCdf(mid, k) < p) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  // Nemenyi critical difference (Demšar, 2006): CD = q_α √(k(k+1)/(6N)), q_α = studentized-range quantile / √2
  function nemenyiCD(k, N, alpha = 0.05) {
    const qa = srangeQuantile(1 - alpha, k) / Math.SQRT2;
    return { qAlpha: qa, cd: qa * Math.sqrt((k * (k + 1)) / (6 * N)) };
  }
  // Maximal groups of algorithms (sorted by mean rank) whose rank spread is below CD; groups contained in others are dropped
  function cdCliques(meanRanks, cd) {
    const idx = meanRanks.map((r, i) => i).sort((a, b) => meanRanks[a] - meanRanks[b]);
    const groups = [];
    for (let s = 0; s < idx.length; s++) {
      let e = s;
      while (e + 1 < idx.length && meanRanks[idx[e + 1]] - meanRanks[idx[s]] < cd) e++;
      if (e > s && !groups.some(g => g[0] <= s && g[1] >= e)) groups.push([s, e]);
    }
    return groups.map(([s, e]) => idx.slice(s, e + 1));
  }
  // Taylor-diagram statistics of a test series against a reference series (Taylor, 2001)
  function taylorStats(test, ref) {
    const n = Math.min(test.length, ref.length);
    let mt = 0, mr = 0;
    for (let i = 0; i < n; i++) { mt += test[i]; mr += ref[i]; }
    mt /= n; mr /= n;
    let st = 0, sr = 0, cov = 0;
    for (let i = 0; i < n; i++) { const a = test[i] - mt, b = ref[i] - mr; st += a * a; sr += b * b; cov += a * b; }
    st = Math.sqrt(st / n); sr = Math.sqrt(sr / n);
    const r = st > 0 && sr > 0 ? cov / n / (st * sr) : 0;
    const crmsd = Math.sqrt(Math.max(0, st * st + sr * sr - 2 * st * sr * r));
    return { r, sdTest: st, sdRef: sr, crmsd, bias: mt - mr };
  }
  // Non-dominated subset for minimisation of every coordinate; returns indices
  function paretoFront(points) {
    const out = [];
    for (let i = 0; i < points.length; i++) {
      let dominated = false;
      for (let j = 0; j < points.length && !dominated; j++) {
        if (i === j) continue;
        const a = points[j], b = points[i];
        let le = true, lt = false;
        for (let d = 0; d < a.length; d++) { if (a[d] > b[d]) le = false; if (a[d] < b[d]) lt = true; }
        if (le && lt) dominated = true;
      }
      if (!dominated) out.push(i);
    }
    return out;
  }
  // Histogram with fixed bin edges
  function histogram(values, lo, hi, bins) {
    const counts = new Array(bins).fill(0), w = (hi - lo) / bins;
    for (const v of values) {
      if (!isFinite(v)) continue;
      let b = Math.floor((v - lo) / w);
      if (b < 0) b = 0; if (b >= bins) b = bins - 1;
      counts[b]++;
    }
    return { counts, edges: Array.from({ length: bins + 1 }, (_, i) => lo + i * w) };
  }

  // ------------------------------------------------------------------ performance metrics
  function ert(hits, maxFE) {
    let sum = 0, succ = 0;
    for (const h of hits) { if (h >= 0) { sum += h; succ++; } else sum += maxFE; }
    return succ ? sum / succ : Infinity;
  }
  function successProbability(hits) {
    if (!hits.length) return NaN;
    return hits.filter(h => h >= 0).length / hits.length;
  }
  function par10(hits, maxFE) {
    if (!hits.length) return NaN;
    return hits.reduce((a, h) => a + (h >= 0 ? h : 10 * maxFE), 0) / hits.length;
  }
  function sp1(hits) {
    const s = hits.filter(h => h >= 0);
    if (!s.length) return Infinity;
    return (s.reduce((a, b) => a + b, 0) / s.length) / (s.length / hits.length);
  }
  function cvar(values, alpha = 0.9) {
    if (!values.length) return NaN;
    const v = values.slice().sort((a, b) => b - a);
    const k = Math.max(1, Math.ceil((1 - alpha) * v.length - 1e-9));
    let s = 0;
    for (let i = 0; i < k; i++) s += v[i];
    return s / k;
  }
  function nog(fFinal, fInit) {
    if (!(fInit > 0)) return fFinal > 0 ? 1 : 0;
    return Math.max(0, Math.min(1, fFinal / fInit));
  }
  // hitsList: array of per-run target-hit arrays (all with the same targets); returns the ECDF value at budget b
  function ecdfAt(hitsList, b) {
    let n = 0, k = 0;
    for (const h of hitsList) for (const v of h) { n++; if (v >= 0 && v <= b) k++; }
    return n ? k / n : NaN;
  }
  // Area under the ECDF on a log10 budget axis between lo and hi, normalised to [0, 1] (step integration, exact).
  function aucEcdf(hitsList, lo, hi) {
    const L0 = Math.log10(lo), L1 = Math.log10(hi), W = L1 - L0;
    let n = 0, acc = 0;
    for (const h of hitsList) for (const v of h) {
      n++;
      if (v >= 0 && v <= hi) acc += (L1 - Math.log10(Math.max(lo, v))) / W;
    }
    return n ? acc / n : NaN;
  }
  function scalingExponent(dims, ys) {
    const pts = dims.map((d, i) => [Math.log10(d), Math.log10(ys[i])]).filter(p => isFinite(p[0]) && isFinite(p[1]));
    if (pts.length < 2) return NaN;
    const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    let sxy = 0, sxx = 0;
    for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) * (x - mx); }
    return sxx > 0 ? sxy / sxx : NaN;
  }
  // Kolmogorov distribution tail, Q_KS(λ) = 2 Σ (−1)^{k−1} e^{−2k²λ²}
  function ksSf(lam) {
    if (lam < 1e-3) return 1;
    let s = 0;
    for (let k = 1; k <= 100; k++) { const t = 2 * Math.pow(-1, k - 1) * Math.exp(-2 * k * k * lam * lam); s += t; if (Math.abs(t) < 1e-12) break; }
    return Math.max(0, Math.min(1, s));
  }
  function ksTest(a, b) {
    const x = a.slice().sort((p, q) => p - q), y = b.slice().sort((p, q) => p - q);
    const n = x.length, m = y.length;
    let i = 0, j = 0, d = 0;
    while (i < n && j < m) {
      const v = Math.min(x[i], y[j]);
      while (i < n && x[i] <= v) i++;
      while (j < m && y[j] <= v) j++;
      d = Math.max(d, Math.abs(i / n - j / m));
    }
    const ne = n * m / (n + m), sq = Math.sqrt(ne);
    return { D: d, p: ksSf((sq + 0.12 + 0.11 / sq) * d) };   // Stephens' small-sample correction
  }
  // cost[s][p] ≥ 0 (Infinity = unsolved); returns the profile ρ_s(τ) for each τ in taus
  function performanceProfile(cost, taus) {
    const S = cost.length, P = cost[0].length;
    const best = Array.from({ length: P }, (_, p) => Math.min(...cost.map(c => c[p])));
    return cost.map(c => taus.map(tau => {
      let k = 0;
      for (let p = 0; p < P; p++) if (isFinite(c[p]) && isFinite(best[p]) && c[p] <= tau * best[p] * (1 + 1e-12)) k++;
      return k / P;
    }));
  }
  // cost[s][p]: evaluations to solve problem p (Infinity = unsolved); dims[p]; returns d_s(κ) for each κ
  function dataProfile(cost, dims, kappas) {
    const P = dims.length;
    return cost.map(c => kappas.map(k => { let n = 0; for (let p = 0; p < P; p++) if (c[p] <= k * (dims[p] + 1)) n++; return n / P; }));
  }
  // value(maskArray of booleans) → number; Monte-Carlo permutations with a seeded LCG
  function shapley(n, value, perms = 300, seed = 7) {
    let st = seed >>> 0;
    const rnd = () => ((st = (st * 1664525 + 1013904223) >>> 0) / 4294967296);
    const phi = new Array(n).fill(0);
    const empty = value(new Array(n).fill(false));
    for (let r = 0; r < perms; r++) {
      const ord = Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
      const mask = new Array(n).fill(false);
      let prev = empty;
      for (const i of ord) { mask[i] = true; const v = value(mask); phi[i] += v - prev; prev = v; }
    }
    return phi.map(v => v / perms);
  }

  return { quantile, summarize, rank, wilcoxonSignedRank, friedman, chi2sf, gammaln, normSf, curveAtBudget,
    normCdf, srangeCdf, srangeQuantile, nemenyiCD, cdCliques, taylorStats, paretoFront, histogram,
    ert, successProbability, par10, sp1, cvar, nog, ecdfAt, aucEcdf, scalingExponent, ksSf, ksTest, performanceProfile, dataProfile, shapley };
});
