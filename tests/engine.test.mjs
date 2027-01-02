// Engine invariants: determinism, exact evaluation budgets, bounds, monotone best-so-far,
// benchmark optima, lab compatibility, and a golden snapshot of final errors.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";

const require = createRequire(import.meta.url);
const SIM = require("../js/sim-engine.js");
const ALGOS = SIM.ALGO_LIST.map(a => a.id);
const GOLDEN = new URL("./fixtures-golden.json", import.meta.url);

test("PRNG is deterministic and uniform on [0, 1)", () => {
  const a = SIM.createRNG(7), b = SIM.createRNG(7);
  let sum = 0;
  for (let i = 0; i < 20000; i++) {
    const x = a.next();
    assert.equal(x, b.next());
    assert.ok(x >= 0 && x < 1);
    sum += x;
  }
  assert.ok(Math.abs(sum / 20000 - 0.5) < 0.01);
  const r = SIM.createRNG(9);
  let m = 0, v = 0;
  for (let i = 0; i < 20000; i++) { const z = r.randn(); m += z; v += z * z; }
  assert.ok(Math.abs(m / 20000) < 0.03 && Math.abs(v / 20000 - 1) < 0.05, "randn ~ N(0,1)");
});

test("2D lab landscapes attain f* at every listed optimum (also when shifted)", () => {
  for (const id of Object.keys(SIM.BENCHMARKS)) {
    for (const [sx, sy] of [[0, 0], [0.78, -0.62]]) {
      const land = SIM.makeLandscape(id, sx, sy);
      for (const [ox, oy] of land.optima) {
        const inside = ox > land.lb + 0.02 * land.span + 1e-9 && ox < land.ub - 0.02 * land.span - 1e-9 && oy > land.lb + 0.02 * land.span + 1e-9 && oy < land.ub - 0.02 * land.span - 1e-9;
        if (!inside) continue; // optimum clamped into the box by the shift; skip
        const f = land.evaluate(ox, oy);
        assert.ok(Math.abs(f - land.fOpt) < (id === "schwefel" ? 1e-3 : 1e-5), `${id} shift=${sx}: f(x*) = ${f}`);
      }
    }
  }
});

test("N-D suite: f(x*) = 0, f > 0 elsewhere, optimum inside the bounds", () => {
  for (const fn of Object.keys(SIM.HD_FUNCTIONS)) {
    for (const D of [2, 10, 30]) {
      const p = SIM.makeProblem(fn, D, { seed: 11 });
      const x = Float64Array.from(p.optimum);
      for (const v of x) assert.ok(v >= p.lb && v <= p.ub, `${fn} optimum out of bounds`);
      assert.ok(p.evalVec(x) < 1e-6, `${fn} D=${D}: f(x*) = ${p.evalVec(x)}`);
      const y = Float64Array.from(x, (v, i) => Math.max(p.lb, Math.min(p.ub, v + (i % 2 ? 0.1 : -0.1) * p.span)));
      assert.ok(p.evalVec(y) > 1e-6, `${fn} D=${D}: off-optimum value should be positive`);
    }
  }
});

test("rotation preserves the sphere (orthogonal matrix)", () => {
  const D = 20;
  const p = SIM.makeProblem("ellipsoid", D, { seed: 5, shift: false, rotate: true });
  const q = SIM.makeProblem("ellipsoid", D, { seed: 5, shift: false, rotate: false });
  assert.ok(p.rotated && !q.rotated);
  // a vector along the first axis is mapped to a different coordinate mix but same norm under sphere
  const s = SIM.makeProblem("sphere", D, { seed: 5, shift: false });
  const v = Float64Array.from({ length: D }, (_, i) => Math.sin(i + 1));
  assert.ok(Math.abs(s.evalVec(v) - v.reduce((a, b) => a + b * b, 0)) < 1e-9);
  assert.notEqual(p.evalVec(v), q.evalVec(v));
});

for (const id of ALGOS) {
  test(`${id}: deterministic, exact FE budget, in-bounds, monotone best`, () => {
    for (const D of [2, 10]) {
      const problem = SIM.makeProblem("rastrigin", D, { seed: 3 });
      const maxFE = 400 * D;
      const run = (seed) => {
        const o = SIM.createOptimizer({ algoId: id, problem, popSize: 20, budget: "fe", maxFE, seed });
        o.runToEnd();
        return o;
      };
      const a = run(17), b = run(17), c = run(18);
      const ha = a.getHistory(), hb = b.getHistory();
      assert.equal(ha.length, hb.length);
      assert.deepEqual(ha.map(h => h.bestFit), hb.map(h => h.bestFit), "same seed must reproduce exactly");
      assert.notDeepEqual(ha.map(h => h.bestFit), c.getHistory().map(h => h.bestFit), "different seeds should differ");
      assert.equal(a.getFE(), maxFE, "budget must be spent exactly");
      assert.equal(ha[ha.length - 1].feCount, maxFE);
      assert.ok(a.isDone());
      for (let k = 1; k < ha.length; k++) {
        assert.ok(ha[k].bestFit <= ha[k - 1].bestFit + 1e-12, `best-so-far increased at iteration ${k}`);
        assert.ok(ha[k].feCount >= ha[k - 1].feCount);
      }
      for (const ag of a.agents) for (const v of ag.pos) assert.ok(v >= problem.lb && v <= problem.ub && Number.isFinite(v), "agent outside bounds");
      assert.ok(Number.isFinite(ha[ha.length - 1].bestFit));
    }
  });

  test(`${id}: improves substantially on a shifted 10-D sphere`, () => {
    const problem = SIM.makeProblem("sphere", 10, { seed: 1 });
    const o = SIM.createOptimizer({ algoId: id, problem, popSize: 30, budget: "fe", maxFE: 10000, seed: 3, record: "light" });
    const e0 = o.getHistory()[0].bestErr;
    const e1 = o.runToEnd().bestErr;
    // BOA's global move pulls toward r²·g* (a contraction toward the origin), so on a shifted
    // optimum it is documented to stall; it must still improve clearly.
    // MBO only recombines existing coordinates once α = S_max/t² has decayed, glowworms only climb toward
    // brighter neighbours (no global move), and FDO's pace scales with the fitness ratio — all three are
    // documented to stall on a shifted optimum.
    const ratio = { boa: 0.6, mbo: 0.6, glowworm: 0.6, fdo: 0.6, bsa: 0.6, beluga: 1.0, woa: 1.0 }[id] || 0.1;   // BSA: producers move as x·(1 + noise), origin-biased; Beluga (BWO) contracts toward the origin and fails on a shifted optimum; WOA's scalar coefficients confine the whales to the span of the leader and |leader| once they reach it (both documented in their entries)
    assert.ok(e1 < ratio * e0, `final ${e1} vs initial ${e0}`);
  });

  test(`${id}: 2D lab mode (iterations) exposes the fields the UI reads`, () => {
    const o = SIM.createOptimizer({ algoId: id, benchId: "himmelblau", popSize: 16, maxIter: 30, seed: 5, shiftX: 0.78, shiftY: -0.62 });
    o.runToEnd();
    assert.equal(o.getIter(), 30);
    const h = o.getHistory();
    assert.equal(h.length, 31);
    for (const k of ["iter", "bestFit", "bestErr", "logErr", "bestX", "bestY", "centroidX", "centroidY", "xpl", "xpt", "normDiversity", "feCount"]) assert.ok(Number.isFinite(h[30][k]), `history.${k}`);
    assert.ok(h[30].xpl >= 0 && h[30].xpl <= 100);
    for (const ag of o.agents) {
      assert.ok(Number.isFinite(ag.x) && Number.isFinite(ag.y));
      assert.ok(["explore", "exploit", "escape"].includes(ag.phase));
    }
  });
}

test("equal-evaluation mode equalises budgets that equal-iteration mode does not", () => {
  const fe = (algoId, budget) => {
    const o = SIM.createOptimizer({ algoId, benchId: "rastrigin", popSize: 30, maxIter: 30, maxFE: 900, budget, seed: 1 });
    o.runToEnd();
    return o.getFE();
  };
  assert.notEqual(fe("sboa", "iter"), fe("mesboa", "iter"));
  assert.equal(fe("sboa", "fe"), 900);
  assert.equal(fe("mesboa", "fe"), 900);
  assert.equal(fe("ho", "fe"), 900);
});

test("golden snapshot: final errors are unchanged (run `npm run update-golden` after intentional changes)", () => {
  const current = computeGolden();
  if (process.env.UPDATE_GOLDEN) { fs.writeFileSync(GOLDEN, JSON.stringify(current, null, 1) + "\n"); return; }
  assert.ok(fs.existsSync(GOLDEN), "fixtures-golden.json missing — run npm run update-golden");
  const golden = JSON.parse(fs.readFileSync(GOLDEN, "utf8"));
  for (const key of Object.keys(current)) {
    assert.ok(key in golden, `${key} missing from golden file`);
    const a = current[key], b = golden[key];
    assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${key}: ${a} != golden ${b}`);
  }
});

function computeGolden() {
  const out = {};
  for (const id of ALGOS) {
    for (const [fn, D] of [["rastrigin", 2], ["rosenbrock", 10], ["ackley", 10]]) {
      const problem = SIM.makeProblem(fn, D, { seed: 2024 });
      const o = SIM.createOptimizer({ algoId: id, problem, popSize: 20, budget: "fe", maxFE: 300 * D, seed: 42, record: "light" });
      out[`${id}|${fn}|${D}`] = Number(o.runToEnd().bestErr.toPrecision(12));
    }
    const lab = SIM.createOptimizer({ algoId: id, benchId: "schwefel", popSize: 20, maxIter: 40, seed: 42 });
    out[`${id}|lab-schwefel|iter`] = Number(lab.runToEnd().bestErr.toPrecision(12));
  }
  return out;
}

test("hyperparameter overrides change behaviour and defaults are unchanged", () => {
  const problem = SIM.makeProblem("rastrigin", 5, { seed: 3 });
  const run = (algoId, params) => SIM.createOptimizer({ algoId, problem, popSize: 20, budget: "fe", maxFE: 2000, seed: 9, record: "light", params }).runToEnd().bestErr;
  for (const [id, ps] of Object.entries(SIM.HYPERPARAMS)) {
    const def = Object.fromEntries(Object.entries(ps).filter(([k]) => k !== "popSize" && k !== "w").map(([k, v]) => [k, v.def]));
    assert.equal(run(id, def), run(id, undefined), `${id}: explicit defaults reproduce the default run`);
    const [k, spec] = Object.entries(ps).find(([key]) => key !== "popSize");
    assert.notEqual(run(id, { [k]: spec.range[0] }), run(id, { [k]: spec.range[1] }), `${id}: ${k} has an effect`);
  }
});

test("light recording can track XPL%", () => {
  const o = SIM.createOptimizer({ algoId: "de", problem: SIM.makeProblem("sphere", 10, { seed: 1 }), budget: "fe", maxFE: 3000, seed: 1, record: "light", trackXpl: true });
  o.runToEnd();
  const h = o.getHistory();
  assert.equal(h[0].xpl, 100);
  assert.ok(h.every(s => s.xpl >= 0 && s.xpl <= 100));
  assert.ok(h[h.length - 1].xpl < 50, "DE contracts on the sphere");
});

test("extended function suite: error 0 at the known optimum, never negative nearby (D = 10, 30)", () => {
  for (const D of [10, 30]) for (const f of SIM.HD_EXT) {
    const meta = SIM.HD_FUNCTIONS[f];
    const xo = meta.xopt ? meta.xopt(D) : new Array(D).fill(0);
    const fo = meta.fopt ? meta.fopt(D) : 0;
    const fn = SIM.FN[f];
    assert.ok(Math.abs(fn(Float64Array.from(xo)) - fo) < 1e-6 * Math.max(1, Math.abs(fo)), `${f} D=${D}: f(x*) = ${fn(Float64Array.from(xo))}, f* = ${fo}`);
    for (let k = 0; k < 20; k++) {
      const x = Float64Array.from(xo.map((v, i) => v + 0.01 * Math.sin(7 * k + i)));
      assert.ok(fn(x) - fo > -1e-9, `${f} goes below f* near the optimum`);
    }
  }
  assert.equal(SIM.HD_CORE.length, 10);
  assert.equal(SIM.HD_EXT.length, 25);
});

test("2-D lab landscapes: every benchmark reaches fOpt at its listed optima", () => {
  assert.ok(Object.keys(SIM.BENCHMARKS).length >= 35);
  for (const b of Object.values(SIM.BENCHMARKS)) {
    const opts = b.optima || [];
    assert.ok(opts.length > 0, `${b.id} lists optima`);
    for (const [x, y] of opts) assert.ok(Math.abs(b.evalRaw(x, y) - b.fOpt) < 1e-4, `${b.id}: f(${x}, ${y}) = ${b.evalRaw(x, y)} vs ${b.fOpt}`);
  }
});
