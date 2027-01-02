// Multi-objective engine: indicator values on hand-computed cases, reference fronts, and the three baselines.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const MO = require("../js/mo-engine.js");
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);

test("hypervolume: exact on boxes and staircases in 2-D and 3-D", () => {
  close(MO.hypervolume([[0.5, 0.5]], [1, 1]), 0.25, 1e-12, "one point 2-D");
  close(MO.hypervolume([[0, 0.5], [0.5, 0]], [1, 1]), 0.75, 1e-12, "two points 2-D");
  close(MO.hypervolume([[0.5, 0.5], [0.6, 0.6]], [1, 1]), 0.25, 1e-12, "dominated point ignored");
  close(MO.hypervolume([[0.5, 0.5, 0.5]], [1, 1, 1]), 0.125, 1e-12, "one point 3-D");
  close(MO.hypervolume([[0, 0, 0.5], [0.5, 0.5, 0]], [1, 1, 1]), 0.5 + 0.25 - 0.125, 1e-12, "two boxes 3-D (inclusion–exclusion)");
  close(MO.hypervolume([[2, 0]], [1, 1]), 0, 0, "outside the reference box");
});

test("reference fronts reproduce the analytic hypervolumes", () => {
  close(MO.hypervolume(MO.PROBLEMS.zdt1.front(20000), [1.1, 1.1]), 0.1 + 2 / 3 + 0.11, 1e-4, "ZDT1");
  close(MO.hypervolume(MO.PROBLEMS.zdt2.front(20000), [1.1, 1.1]), 0.1 + 1 / 3 + 0.11, 1e-4, "ZDT2");
  // DTLZ fronts are lattices, so their HV approaches the closed form from below
  const h1 = MO.hypervolume(MO.PROBLEMS.dtlz1.front(600), [0.55, 0.55, 0.55]);
  assert.ok(h1 < 0.55 ** 3 - 0.5 ** 3 / 6 && h1 > 0.98 * (0.55 ** 3 - 0.5 ** 3 / 6));
  // points of the true front evaluate to themselves
  const x = [0.3, ...new Array(29).fill(0)];
  assert.deepEqual(MO.PROBLEMS.zdt1.f(x), [0.3, 1 - Math.sqrt(0.3)]);
  const y = [0.2, 0.7, ...new Array(10).fill(0.5)], f = MO.PROBLEMS.dtlz2.f(y);
  close(Math.hypot(...f), 1, 1e-12, "DTLZ2 front lies on the unit sphere");
});

test("IGD+, additive ε, R2, spacing and Δ* on hand-computed sets", () => {
  const R = [[0, 1], [1, 0]];
  assert.equal(MO.igdPlus(R, R), 0);
  close(MO.igdPlus([[0.5, 0.5]], R), 0.5, 1e-12, "IGD+ counts only the worse part of each difference");
  close(MO.epsilonAdditive([[0.5, 0.5]], R), 0.5, 1e-12, "ε₊");
  close(MO.epsilonAdditive([[-1, -1]], R), -1, 1e-12, "ε₊ negative when dominating every reference point");
  close(MO.r2([[0.5, 0.5]], [[1, 0], [0, 1], [0.5, 0.5]], [0, 0]), (0.5 + 0.5 + 0.25) / 3, 1e-12, "R2");
  close(MO.spacing([[0, 1], [0.5, 0.5], [1, 0]]), 0, 1e-12, "evenly spaced front");
  close(MO.generalizedSpread([[0, 1], [0.5, 0.5], [1, 0]], [[0, 1], [0.5, 0.5], [1, 0]]), 0, 1e-12, "Δ* of the reference itself");
});

test("HV-AUC and attainment-surface uncertainty", () => {
  close(MO.hvAuc([[50, 1], [100, 1]], 1, 100), 0.75, 1e-12, "linear ramp to 1 at half budget");
  const same = [[[0.5, 0.5]], [[0.5, 0.5]], [[0.5, 0.5]]];
  assert.equal(MO.attainmentUncertainty(same, [0, 0], [1, 1]), 0, "identical fronts: no uncertainty");
  const spread = Array.from({ length: 10 }, (_, k) => [[k / 10, k / 10]]);
  const u = MO.attainmentUncertainty(spread, [0, 0], [1, 1], { grid: 200 });
  close(u, 1 - (1 - 0.8) ** 2, 0.02, "all of the box is attained by ≥ 1 run, (1 − 0.8)² by ≥ 9 runs");
  const s = MO.attainmentSurfaces2D([[[0.2, 0.8], [0.8, 0.2]], [[0.2, 0.9], [0.9, 0.3]]], [0.5, 1.0], [0.5, 1]);
  assert.deepEqual(s, [[0.8, 0.2], [0.9, 0.3]]);
});

test("the three baselines respect the budget and approach the ZDT1 front", () => {
  const P = MO.PROBLEMS.zdt1, R = P.front(300);
  for (const id of Object.keys(MO.ALGOS)) {
    let lastFE = 0;
    const F = MO.ALGOS[id].run(P, { popSize: 40, maxFE: 4000, rng: MO.createRNG(3), onCheckpoint: (fe) => { lastFE = fe; } });
    assert.ok(lastFE <= 4000, `${id} spent ${lastFE}`);
    assert.ok(F.length > 0 && F.every(f => f.length === 2 && f.every(Number.isFinite)));
    assert.ok(MO.igdPlus(F, R) < 0.5, `${id} IGD+ ${MO.igdPlus(F, R)}`);
    const again = MO.ALGOS[id].run(P, { popSize: 40, maxFE: 4000, rng: MO.createRNG(3), onCheckpoint() {} });
    assert.deepEqual(again, F, `${id} is deterministic for a seed`);
  }
});
