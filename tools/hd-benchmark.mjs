#!/usr/bin/env node
/**
 * BioOpt Atlas — reference benchmarks.
 *
 * Suites (--suite):
 *   core    shifted & rotated 10-function suite, D = 10 and 30, 10 runs   → data/hd-results.json, js/hd-results.js
 *                                                     per-run detail          → data/hd-runs.json,    js/hd-runs.js
 *   ext     25 extended functions (after pyMetaheuristic's list), D = 10, 5 runs → data/hd-ext.json, js/hd-ext.js
 *   robust  the 6 rotatable core functions WITHOUT rotation, D = 10, 10 runs  → data/hd-robust.json, js/hd-robust.js
 *   scale   the core suite at D = 5 and 20, 5 runs (with D = 10/30 from core gives 4 dimensions) → data/hd-scale.json, js/hd-scale.js
 *
 * Every run records: final error, best-so-far error on a 41-point linear FE grid (median kept), on a 16-point log FE grid
 * (kept per run, for ECDF/EAF figures), the first evaluation count at which the error reached each of 21 targets
 * 10^2 … 10^-8 (step 10^0.5; −1 = never), the exploration share, and wall-clock time.
 *
 * Usage: node tools/hd-benchmark.mjs [--suite core] [--dims 10,30] [--runs 10] [--factor 2000] [--pop 30] [--workers 2] [--algos id1,id2]
 *   --algos runs only the listed optimizers and merges them into the existing files of that suite.
 */
import { createRequire } from "node:module";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SIM = require(path.join(ROOT, "js/sim-engine.js"));
const STATS = require(path.join(ROOT, "js/stats.js"));
const GRID = 40, LOGN = 16;
const TARGETS = Array.from({ length: 21 }, (_, k) => 2 - 0.5 * k); // log10 targets

function runJob({ algoId, fnId, D, runs, factor, pop, baseSeed, rotate }) {
  const maxFE = factor * D;
  const grid = Array.from({ length: GRID + 1 }, (_, g) => Math.round((maxFE * g) / GRID));
  const lgrid = Array.from({ length: LOGN }, (_, g) => Math.round(Math.exp(Math.log(pop) + (Math.log(maxFE) - Math.log(pop)) * g / (LOGN - 1))));
  const errs = [], curves = [], xcurves = [], times = [], hits = [], lcurves = [];
  for (let r = 0; r < runs; r++) {
    const problem = SIM.makeProblem(fnId, D, { shift: true, rotate, seed: 2024 });
    const t0 = performance.now();
    const opt = SIM.createOptimizer({ algoId, problem, popSize: pop, budget: "fe", maxFE, seed: baseSeed + r * 7919, record: "light", trackXpl: true });
    const st = opt.runToEnd();
    times.push(performance.now() - t0);
    errs.push(st.bestErr);
    const hist = opt.getHistory();
    curves.push(STATS.curveAtBudget(hist, grid).map(v => Math.log10(Math.max(1e-12, v))));
    lcurves.push(STATS.curveAtBudget(hist, lgrid).map(v => Number(Math.log10(Math.max(1e-12, v)).toFixed(2))));
    const h = TARGETS.map(() => -1);
    let k = 0;
    for (const e of hist) { const le = Math.log10(Math.max(1e-12, e.bestErr)); while (k < TARGETS.length && le <= TARGETS[k] + 1e-12) { h[k] = Math.min(e.feCount, maxFE); k++; } if (k === TARGETS.length) break; }
    hits.push(h);
    let q = 0;
    xcurves.push(grid.map(gv => { while (q + 1 < hist.length && hist[q + 1].feCount <= gv) q++; return hist[q].xpl ?? 100; }));
  }
  const med = (arr) => grid.map((_, g) => STATS.quantile(arr.map(c => c[g]).sort((a, b) => a - b), 0.5));
  const meanX = (arr) => grid.map((_, g) => arr.reduce((a, c) => a + c[g], 0) / arr.length);
  return { algoId, fnId, D, errs, median: med(curves), xpl: meanX(xcurves), times, hits, lcurves, lgrid };
}

if (!isMainThread) {
  for (const job of workerData.jobs) parentPort.postMessage(runJob(job));
  parentPort.postMessage({ done: true });
} else {
  const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith("--") ? a.concat([[v.slice(2), arr[i + 1]]]) : a), []));
  const suite = args.suite || "core";
  const SUITES = {
    core: { dims: "10,30", runs: 10, fns: SIM.HD_CORE, rotate: true, file: "hd-results", runsFile: "hd-runs", global: "BIOOPT_HD_RESULTS" },
    ext: { dims: "10", runs: 5, fns: SIM.HD_EXT, rotate: true, file: "hd-ext", global: "BIOOPT_HD_EXT" },
    robust: { dims: "10", runs: 10, fns: SIM.HD_CORE.filter(f => SIM.HD_FUNCTIONS[f].rotate), rotate: false, file: "hd-robust", global: "BIOOPT_HD_ROBUST" },
    scale: { dims: "5,20", runs: 5, fns: SIM.HD_CORE, rotate: true, file: "hd-scale", global: "BIOOPT_HD_SCALE" },
  };
  const S = SUITES[suite];
  if (!S) { console.error("unknown suite " + suite); process.exit(1); }
  const dims = (args.dims || S.dims).split(",").map(Number);
  const runs = Number(args.runs || S.runs), factor = Number(args.factor || 2000), pop = Number(args.pop || 30);
  const nW = Number(args.workers || Math.max(1, Math.min(8, os.cpus().length)));
  const fns = S.fns;
  const algos = args.algos ? args.algos.split(",") : SIM.ALGO_LIST.map(a => a.id);
  const fileJ = path.join(ROOT, `data/${S.file}.json`);
  const prev = args.algos && fs.existsSync(fileJ) ? JSON.parse(fs.readFileSync(fileJ, "utf8")) : null;
  if (args.algos && !prev) { console.error(`--algos needs an existing data/${S.file}.json`); process.exit(1); }
  if (prev && (prev.protocol.runs !== runs || prev.protocol.factor !== factor || prev.protocol.popSize !== pop || dims.some(D => !prev.results[D]))) { console.error("protocol differs from the bundled results; run the full suite"); process.exit(1); }
  const prevRuns = prev && S.runsFile && fs.existsSync(path.join(ROOT, `data/${S.runsFile}.json`)) ? JSON.parse(fs.readFileSync(path.join(ROOT, `data/${S.runsFile}.json`), "utf8")) : null;
  const jobs = [];
  for (const D of dims) for (const fnId of fns) for (const algoId of algos) jobs.push({ algoId, fnId, D, runs, factor, pop, baseSeed: 1000 + D, rotate: S.rotate });
  // longest jobs first, alternate between workers
  jobs.sort((a, b) => b.D - a.D);
  const results = [];
  const t0 = Date.now();
  let pending = nW;
  for (let w = 0; w < nW; w++) {
    const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { jobs: jobs.filter((_, i) => i % nW === w) } });
    worker.on("message", (m) => {
      if (m.done) { if (--pending === 0) finish(); return; }
      results.push(m);
      if (results.length % 40 === 0) process.stdout.write(`  ${results.length}/${jobs.length} jobs · ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
    });
    worker.on("error", (e) => { console.error(e); process.exit(1); });
  }
  function finish() {
    const out = {
      generated: new Date().toISOString().slice(0, 10), suite,
      engine: "js/sim-engine.js",
      protocol: { dims, runs, budget: `${factor} × D evaluations`, factor, popSize: pop, shifted: true, rotated: S.rotate ? "where the function definition allows (see HD_FUNCTIONS)" : "no rotation", seeds: "1000 + D + 7919·r", targets: TARGETS, logGrid: "16 log-spaced evaluation counts from popSize to the budget" },
      functions: Object.fromEntries(fns.map(f => [f, { name: SIM.HD_FUNCTIONS[f].name, kind: SIM.HD_FUNCTIONS[f].kind, bounds: SIM.HD_FUNCTIONS[f].bounds }])),
      algorithms: SIM.ALGO_LIST.map(a => ({ id: a.id, name: a.name })),
      grid: GRID,
      machine: { cpu: os.cpus()[0]?.model || "unknown", node: process.version, note: "runtimes are wall-clock ms per run on this machine, single-threaded per worker" },
      results: {}
    };
    const detail = { generated: out.generated, targets: TARGETS, results: {} };
    if (prev) { out.results = prev.results; out.generated = String(prev.generated).replace(/ \(merged [^)]*\)/g, "") + " (merged " + out.generated + ")"; out.machine = prev.machine; }
    if (prevRuns) detail.results = prevRuns.results;
    const inline = !S.runsFile;
    for (const D of dims) {
      out.results[D] = out.results[D] || {}; detail.results[D] = detail.results[D] || {};
      for (const f of fns) {
        out.results[D][f] = out.results[D][f] || {}; detail.results[D][f] = detail.results[D][f] || {};
        for (const a of algos) {
          const r = results.find(x => x.D === D && x.fnId === f && x.algoId === a);
          const s = STATS.summarize(r.errs);
          const rec = { mean: s.mean, std: s.std, median: s.median, best: s.best, worst: s.worst, errs: r.errs.map(v => Number(v.toPrecision(5))), curve: r.median.map(v => Number(v.toFixed(3))),
            xpl: r.xpl.map(v => Number(v.toFixed(1))), ms: r.times.map(v => Number(v.toFixed(1))), maxFE: factor * D };
          const det = { hits: r.hits, lc: r.lcurves, lgrid: r.lgrid };
          if (inline) Object.assign(rec, det); else detail.results[D][f][a] = det;
          out.results[D][f][a] = rec;
        }
      }
    }
    fs.writeFileSync(fileJ, JSON.stringify(out));
    fs.writeFileSync(path.join(ROOT, `js/${S.file}.js`), `// Generated by tools/hd-benchmark.mjs — do not edit by hand.\nwindow.${S.global} = ${JSON.stringify(out)};\n`);
    if (S.runsFile) {
      fs.writeFileSync(path.join(ROOT, `data/${S.runsFile}.json`), JSON.stringify(detail));
      fs.writeFileSync(path.join(ROOT, `js/${S.runsFile}.js`), `// Generated by tools/hd-benchmark.mjs — do not edit by hand.\nwindow.BIOOPT_HD_RUNS = ${JSON.stringify(detail)};\n`);
    }
    console.log(`done: ${jobs.length} jobs in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
}
