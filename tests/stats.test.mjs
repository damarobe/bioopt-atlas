// Statistics module checked against SciPy reference values (tests/fixtures-stats.json,
// generated with scipy.stats.wilcoxon / friedmanchisquare / chi2.sf).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const S = require("../js/stats.js");
const F = require("./fixtures-stats.json");
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);

test("quantile interpolates linearly (NumPy default)", () => {
  const v = [1, 2, 3, 4, 10];
  assert.equal(S.quantile(v, 0), 1);
  assert.equal(S.quantile(v, 1), 10);
  assert.equal(S.quantile(v, 0.5), 3);
  close(S.quantile(v, 0.25), 2, 1e-12, "q1");
  close(S.quantile([1, 2, 3, 4], 0.5), 2.5, 1e-12, "even median");
});

test("summarize: mean, sample SD, median, success rate", () => {
  const s = S.summarize([1, 2, 3, 4], 2.5);
  assert.equal(s.mean, 2.5);
  close(s.std, Math.sqrt(5 / 3), 1e-12, "sample sd");
  assert.equal(s.median, 2.5);
  assert.equal(s.success, 50);
});

test("rank uses average ranks for ties", () => {
  assert.deepEqual(S.rank([10, 20, 20, 5]).ranks, [2, 3.5, 3.5, 1]);
  assert.deepEqual(S.rank([3, 3, 3]).tieGroups, [3]);
});

test("Wilcoxon signed-rank, exact branch, matches SciPy", () => {
  const r = S.wilcoxonSignedRank(F.w_exact.a, F.w_exact.b);
  assert.equal(r.method, "exact");
  assert.equal(r.W, F.w_exact.W);
  close(r.p, F.w_exact.p, 1e-12, "exact p");
});

test("Wilcoxon signed-rank, normal approximation, matches SciPy", () => {
  const r = S.wilcoxonSignedRank(F.w_normal.a, F.w_normal.b);
  assert.equal(r.method, "normal");
  assert.equal(r.W, F.w_normal.W);
  close(r.p, F.w_normal.p, 1e-6, "normal p");
});

test("Wilcoxon: identical samples give p = 1, clear shift is significant", () => {
  const a = Array.from({ length: 20 }, (_, i) => i + 1);
  assert.equal(S.wilcoxonSignedRank(a, a).p, 1);
  const b = a.map(v => v + 5 + (v % 3) * 0.1);
  const r = S.wilcoxonSignedRank(a, b);
  assert.ok(r.p < 1e-4);
  assert.equal(r.favours, "a");
});

test("Friedman test matches SciPy", () => {
  const r = S.friedman(F.fried.table);
  close(r.chi2, F.fried.chi2, 1e-9, "chi2");
  close(r.p, F.fried.p, 1e-9, "p");
  assert.equal(r.meanRanks.length, F.fried.table[0].length);
  close(r.meanRanks.reduce((a, b) => a + b, 0), (r.meanRanks.length * (r.meanRanks.length + 1)) / 2, 1e-9, "rank sum");
});

test("chi-square survival function matches SciPy", () => {
  for (const [x, k, p] of F.chi2) close(S.chi2sf(x, k), p, 1e-9, `chi2sf(${x}, ${k})`);
});

test("curveAtBudget samples the best-so-far step function", () => {
  const h = [{ feCount: 10, bestErr: 5 }, { feCount: 30, bestErr: 2 }, { feCount: 60, bestErr: 1 }];
  assert.deepEqual(S.curveAtBudget(h, [0, 10, 29, 30, 59, 100]), [5, 5, 5, 2, 2, 1]);
});

// ---------------------------------------------------------------- post-hoc and multi-metric helpers
test("Nemenyi q_alpha matches Demšar (2006), Table 5", () => {
  const q05 = { 2: 1.960, 3: 2.343, 4: 2.569, 5: 2.728, 6: 2.850, 7: 2.949, 8: 3.031, 9: 3.102, 10: 3.164 };
  for (const [k, q] of Object.entries(q05)) assert.ok(Math.abs(S.nemenyiCD(Number(k), 10).qAlpha - q) < 2e-3, `k=${k}`);
  assert.ok(Math.abs(S.nemenyiCD(10, 10, 0.10).qAlpha - 2.920) < 2e-3);
  const { cd } = S.nemenyiCD(5, 14);
  assert.ok(Math.abs(cd - 2.728 * Math.sqrt(30 / 84)) < 2e-3);
});

test("CD cliques are maximal and ordered", () => {
  const g = S.cdCliques([1.0, 1.5, 3.0, 3.2, 6.0], 1.0);
  assert.deepEqual(g, [[0, 1], [2, 3]]);
  assert.deepEqual(S.cdCliques([1, 2, 3], 0.5), []);
});

test("Taylor statistics satisfy the law of cosines", () => {
  const ref = [1, 2, 3, 4, 5, 6], t = [1.2, 1.8, 3.5, 3.9, 5.5, 5.8];
  const s = S.taylorStats(t, ref);
  assert.ok(Math.abs(s.crmsd ** 2 - (s.sdTest ** 2 + s.sdRef ** 2 - 2 * s.sdTest * s.sdRef * s.r)) < 1e-12);
  assert.ok(s.r > 0.98 && s.r <= 1);
  const same = S.taylorStats(ref, ref);
  assert.ok(Math.abs(same.r - 1) < 1e-12 && same.crmsd < 1e-9);
});

test("Pareto front and histogram", () => {
  assert.deepEqual(S.paretoFront([[1, 5], [2, 2], [3, 3], [5, 1], [2, 2.5]]), [0, 1, 3]);
  const h = S.histogram([0, 0.1, 0.5, 0.99, 1, 2, -1], 0, 1, 2);
  assert.deepEqual(h.counts, [3, 4]);
});

test("runtime metrics: ERT, success probability, PAR-10, SP1 on a hand-computed case", () => {
  const hits = [100, -1, 300], maxFE = 1000;
  assert.equal(S.ert(hits, maxFE), (100 + 1000 + 300) / 2);
  assert.equal(S.successProbability(hits), 2 / 3);
  assert.equal(S.par10(hits, maxFE), (100 + 10000 + 300) / 3);
  assert.ok(Math.abs(S.sp1(hits) - 200 / (2 / 3)) < 1e-9);
  assert.equal(S.ert([-1, -1], 10), Infinity);
});

test("CVaR90 is the mean of the worst 10 % and NOG is clipped to [0, 1]", () => {
  assert.equal(S.cvar([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.9), 10);
  assert.equal(S.cvar(Array.from({ length: 20 }, (_, i) => i + 1), 0.9), 19.5);
  assert.equal(S.nog(5, 10), 0.5);
  assert.equal(S.nog(20, 10), 1);
  assert.equal(S.nog(0, 0), 0);
});

test("ECDF area: exact step integration on a log budget axis", () => {
  assert.equal(S.aucEcdf([[10, -1]], 1, 100), 0.25);
  assert.equal(S.aucEcdf([[1, 1]], 1, 100), 1);
  assert.equal(S.ecdfAt([[10, 50], [-1, 20]], 20), 0.5);
  assert.ok(Math.abs(S.scalingExponent([10, 30], [100, 900]) - 2) < 1e-12);
});

test("KS test, performance and data profiles, Shapley efficiency", () => {
  const k = S.ksTest([1, 2, 3, 4, 5], [6, 7, 8, 9, 10]);
  assert.equal(k.D, 1); assert.ok(k.p < 0.01);
  assert.equal(S.ksTest([1, 2, 3], [1, 2, 3]).p, 1);
  assert.deepEqual(S.performanceProfile([[1, 2], [2, Infinity]], [1, 2]), [[1, 1], [0, 0.5]]);
  assert.deepEqual(S.dataProfile([[10, 100]], [2, 2], [5, 50]), [[0.5, 1]]);
  const phi = S.shapley(3, m => m.filter(Boolean).length ? 1 : 0, 400);
  assert.ok(Math.abs(phi.reduce((a, b) => a + b, 0) - 1) < 1e-9, "Shapley values sum to v(N) − v(∅)");
});
