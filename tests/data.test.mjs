// Catalogue integrity: schema, js/data.js mirror, engine registry, assets, bibliography,
// and the bundled high-dimensional reference results.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const root = new URL("../", import.meta.url);
const read = (p) => fs.readFileSync(new URL(p, root), "utf8");
const DATA = JSON.parse(read("data/algorithms.json"));
const SIM = require("../js/sim-engine.js");

const REQUIRED = ["id", "acronym", "name", "year", "status", "family", "species", "habitat", "simSupported", "complexity", "tagline", "summary",
  "biologicalInspiration", "bioMapping", "algorithmDescription", "equations", "variables", "pseudocode", "operators", "strengths", "failureModes", "reportedBenchmarks", "reference"];

test("algorithms.json: schema, unique ids, count, years", () => {
  const ids = DATA.algorithms.map(a => a.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate ids");
  assert.equal(DATA.count, DATA.algorithms.length);
  for (const a of DATA.algorithms) {
    for (const k of REQUIRED) assert.ok(k in a, `${a.id}: missing ${k}`);
    assert.ok(a.year >= 1990 && a.year <= 2026, `${a.id}: year`);
    assert.equal(a.year, a.reference.year, `${a.id}: entry year matches reference year`);
    if (a.family === "Insects & Arachnids") assert.ok(typeof a.group === "string" && a.group, `${a.id}: insect group`);
    assert.ok(/^10\.\d{4,9}\//.test(a.reference.doi), `${a.id}: DOI`);
    assert.ok(a.equations.length > 0 && a.equations.every(e => e.tex && e.label), `${a.id}: equations`);
    if (a.predecessorId) assert.ok(ids.includes(a.predecessorId), `${a.id}: predecessor`);
  }
});

test("js/data.js mirrors data/algorithms.json exactly", () => {
  const ctx = { window: {} };
  vm.runInNewContext(read("js/data.js"), ctx);
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.BIOOPT_DATA)), DATA);
});

test("every simSupported algorithm is executable and every engine algorithm is catalogued or a baseline", () => {
  const engine = new Set(SIM.ALGO_LIST.map(a => a.id));
  for (const a of DATA.algorithms) if (a.simSupported) assert.ok(engine.has(a.id), `${a.id} flagged simSupported but not in engine`);
  for (const a of SIM.ALGO_LIST) if (a.kind !== "Baseline") assert.ok(DATA.algorithms.some(x => x.id === a.id), `${a.id} in engine but not in catalogue`);
});

test("plates, mechanism figures and BibTeX entries exist for every algorithm", () => {
  const bib = read("references/bioopt_atlas.bib");
  for (const a of DATA.algorithms) {
    assert.ok(fs.existsSync(new URL(`assets/plates/${a.id}.webp`, root)), `${a.id}: plate`);
    assert.ok(fs.existsSync(new URL(`assets/diagrams/${a.id}-mech.svg`, root)), `${a.id}: mechanism figure`);
    assert.ok(bib.includes(`{${a.reference.bibKey},`), `${a.id}: bib key ${a.reference.bibKey}`);
  }
});

test("bundled KaTeX is present (offline equations)", () => {
  for (const f of ["vendor/katex/katex.min.js", "vendor/katex/katex.min.css", "vendor/katex/fonts/KaTeX_Main-Regular.woff2"]) assert.ok(fs.existsSync(new URL(f, root)), f);
  assert.ok(!read("index.html").includes("cdn.jsdelivr.net"), "index.html should not depend on a CDN");
});

test("high-dimensional reference results are complete and consistent", () => {
  const p = new URL("data/hd-results.json", root);
  assert.ok(fs.existsSync(p), "data/hd-results.json missing — run node tools/hd-benchmark.mjs");
  const R = JSON.parse(fs.readFileSync(p, "utf8"));
  const ctx = { window: {} };
  vm.runInNewContext(read("js/hd-results.js"), ctx);
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.BIOOPT_HD_RESULTS)), R, "js/hd-results.js must mirror data/hd-results.json");
  const algos = SIM.ALGO_LIST.map(a => a.id), fns = SIM.HD_CORE;
  for (const D of Object.keys(R.results)) for (const f of fns) for (const a of algos) {
    const c = R.results[D][f] && R.results[D][f][a];
    assert.ok(c, `missing D=${D} ${f} ${a}`);
    assert.equal(c.errs.length, R.protocol.runs);
    assert.equal(c.curve.length, R.grid + 1);
    assert.ok(c.errs.every(v => Number.isFinite(v) && v >= 0));
    // analytics fields: per-run runtimes and the exploration (XPL%) curve
    assert.equal(c.ms.length, R.protocol.runs, `runtimes D=${D} ${f} ${a}`);
    assert.ok(c.ms.every(v => Number.isFinite(v) && v >= 0));
    assert.equal(c.xpl.length, R.grid + 1, `XPL curve D=${D} ${f} ${a}`);
    assert.ok(c.xpl.every(v => v >= 0 && v <= 100));
  }
});

test("per-run data and the extra suites are complete: target hits, log-grid curves, mirrors", () => {
  const algos = SIM.ALGO_LIST.map(a => a.id);
  const load = (name, global) => {
    const p = new URL(`data/${name}.json`, root);
    assert.ok(fs.existsSync(p), `data/${name}.json missing — run node tools/hd-benchmark.mjs`);
    const R = JSON.parse(fs.readFileSync(p, "utf8"));
    const ctx = { window: {} };
    vm.runInNewContext(read(`js/${name}.js`), ctx);
    assert.deepEqual(JSON.parse(JSON.stringify(ctx.window[global])), R, `js/${name}.js must mirror data/${name}.json`);
    return R;
  };
  const checkDetail = (d, runs, label) => {
    assert.equal(d.hits.length, runs, `${label} hits`);
    assert.equal(d.lc.length, runs, `${label} curves`);
    for (const h of d.hits) { assert.equal(h.length, 21); let prev = 0; for (const v of h) { if (v < 0) continue; assert.ok(v >= prev, `${label}: hit times must not decrease with tighter targets`); prev = v; } }
    for (const c of d.lc) { assert.equal(c.length, d.lgrid.length); for (let k = 1; k < c.length; k++) assert.ok(c[k] <= c[k - 1] + 1e-9, `${label}: best-so-far curve increases`); }
  };
  const core = JSON.parse(fs.readFileSync(new URL("data/hd-results.json", root), "utf8"));
  const runs = load("hd-runs", "BIOOPT_HD_RUNS");
  assert.equal(runs.targets.length, 21);
  for (const D of Object.keys(core.results)) for (const f of SIM.HD_CORE) for (const a of algos) checkDetail(runs.results[D][f][a], core.protocol.runs, `core D=${D} ${f} ${a}`);
  for (const [name, global, fns] of [["hd-scale", "BIOOPT_HD_SCALE", SIM.HD_CORE], ["hd-robust", "BIOOPT_HD_ROBUST", SIM.HD_CORE.filter(f => SIM.HD_FUNCTIONS[f].rotate)], ["hd-ext", "BIOOPT_HD_EXT", SIM.HD_EXT]]) {
    const R = load(name, global);
    for (const D of Object.keys(R.results)) for (const f of fns) for (const a of algos) {
      const c = R.results[D][f] && R.results[D][f][a];
      assert.ok(c, `${name}: missing D=${D} ${f} ${a}`);
      assert.equal(c.errs.length, R.protocol.runs);
      checkDetail(c, R.protocol.runs, `${name} D=${D} ${f} ${a}`);
    }
  }
});

test("multi-objective results cover every problem, baseline and indicator", () => {
  const R = JSON.parse(fs.readFileSync(new URL("data/mo-results.json", root), "utf8"));
  const ctx = { window: {} };
  vm.runInNewContext(read("js/mo-results.js"), ctx);
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.BIOOPT_MO_RESULTS)), R, "js/mo-results.js must mirror data/mo-results.json");
  const MO = require("../js/mo-engine.js");
  for (const p of Object.keys(MO.PROBLEMS)) for (const a of Object.keys(MO.ALGOS)) {
    const r = R.results[p][a];
    for (const k of ["hv", "hvRel", "igdp", "eps", "r2", "sp", "gs", "auc"]) { assert.equal(r[k].length, R.protocol.runs, `${p} ${a} ${k}`); assert.ok(r[k].every(Number.isFinite)); }
    assert.ok(r.hvRel.every(v => v <= 1 + 1e-3), `${p} ${a}: HV cannot exceed the true front's`);
    assert.ok(r.unc >= 0 && r.unc <= 1);
    if (MO.PROBLEMS[p].M === 2) assert.equal(r.eaf.surfaces.length, 3);
  }
});

test("sensitivity sweeps cover every declared hyperparameter pair", () => {
  const p = new URL("data/sensitivity.json", root);
  assert.ok(fs.existsSync(p), "data/sensitivity.json missing — run node tools/sensitivity.mjs");
  const R = JSON.parse(fs.readFileSync(p, "utf8"));
  const ctx = { window: {} };
  vm.runInNewContext(read("js/sensitivity-results.js"), ctx);
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.BIOOPT_SENSITIVITY)), R, "js/sensitivity-results.js must mirror data/sensitivity.json");
  for (const [id, ps] of Object.entries(SIM.HYPERPARAMS)) {
    const a = R.algorithms[id];
    assert.ok(a, `sensitivity for ${id}`);
    assert.deepEqual([a.px, a.py], Object.keys(ps));
    for (const f of R.functions) {
      const z = a.surfaces[f];
      assert.equal(z.length, a.ys.length); assert.ok(z.every(row => row.length === a.xs.length));
      assert.ok(z.flat().every(c => c.length === 3 && c.every(Number.isFinite) && c[1] <= c[0] && c[0] <= c[2]));
    }
  }
});
