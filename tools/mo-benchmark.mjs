#!/usr/bin/env node
/**
 * BioOpt Atlas — multi-objective reference benchmark → data/mo-results.json, js/mo-results.js
 *
 * ZDT1–4, ZDT6 (2 objectives, 20,000 evaluations) and DTLZ1, DTLZ2 (3 objectives, 30,000 evaluations), 10 runs each,
 * population 100 (91 weight vectors for MOEA/D on 3 objectives). For every run: the final non-dominated set, HV at 20
 * checkpoints, and the indicators HV, IGD+, additive ε, R2, spacing and generalized spread Δ*; per problem and
 * algorithm: HV-AUC per run, attainment-surface uncertainty, 10/50/90 % attainment surfaces (2-D), and the final front
 * of the median-HV run.
 *
 * Usage: node tools/mo-benchmark.mjs [--runs 10]
 */
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MO = require(path.join(ROOT, "js/mo-engine.js"));
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith("--") ? a.concat([[v.slice(2), arr[i + 1]]]) : a), []));
const RUNS = Number(args.runs || 10), POP = 100, CK = 20;
const BUDGET = { 2: 20000, 3: 30000 };
const r4 = (v) => Number(v.toPrecision(5));

// Reference HV: exact closed forms for DTLZ1/DTLZ2; a dense sample of the analytic front for the ZDT problems.
const HVREF = {};
for (const [id, P] of Object.entries(MO.PROBLEMS)) {
  if (id === "dtlz1") HVREF[id] = 0.55 ** 3 - 0.5 ** 3 / 6;
  else if (id === "dtlz2") HVREF[id] = 1.1 ** 3 - Math.PI / 6;
  else HVREF[id] = MO.hypervolume(P.front(id === "zdt3" ? 4000 : 20000), P.ref);
}

const out = { generated: new Date().toISOString().slice(0, 10), engine: "js/mo-engine.js",
  protocol: { runs: RUNS, popSize: POP, budget: BUDGET, checkpoints: CK, seeds: "4000 + 101·r", r2Weights: "101 (2-D) / 91 (3-D) uniform weights, ideal point 0" },
  problems: {}, algorithms: Object.fromEntries(Object.entries(MO.ALGOS).map(([k, a]) => [k, { name: a.name, year: a.year, ref: a.ref }])), results: {} };
const t0 = Date.now();
for (const [pid, P] of Object.entries(MO.PROBLEMS)) {
  const maxFE = BUDGET[P.M], R = P.front(P.M === 2 ? 500 : 600), W = MO.weightVectors(P.M, P.M === 2 ? 100 : 12), z0 = new Array(P.M).fill(0);
  const drawRef = P.M === 2 ? P.front(160) : P.front(200);
  out.problems[pid] = { name: P.name, M: P.M, n: P.n, ref: P.ref, shape: P.shape, hvRef: r4(HVREF[pid]), maxFE, front: drawRef.map(f => f.map(r4)) };
  out.results[pid] = {};
  for (const aid of Object.keys(MO.ALGOS)) {
    const runs = [];
    for (let r = 0; r < RUNS; r++) {
      const rng = MO.createRNG(4000 + 101 * r);
      const marks = Array.from({ length: CK }, (_, k) => Math.round(maxFE * (k + 1) / CK));
      const trace = [];
      let next = 0;
      const onCheckpoint = (fe, F) => { while (next < marks.length && fe >= marks[next]) { trace.push([marks[next], MO.hypervolume(F, P.ref)]); next++; } if (!trace.length && fe > 0) trace.unshift([fe, MO.hypervolume(F, P.ref)]); };
      const front = MO.ALGOS[aid].run(P, { popSize: POP, maxFE, rng, onCheckpoint });
      while (trace.length && trace[trace.length - 1][0] < maxFE) trace.push([maxFE, MO.hypervolume(front, P.ref)]);
      runs.push({ front, trace,
        hv: MO.hypervolume(front, P.ref), igdp: MO.igdPlus(front, R), eps: MO.epsilonAdditive(front, R), r2: MO.r2(front, W, z0),
        sp: MO.spacing(front), gs: MO.generalizedSpread(front, R), auc: MO.hvAuc(trace, HVREF[pid], maxFE) });
    }
    const lo = new Array(P.M).fill(0);
    const unc = MO.attainmentUncertainty(runs.map(x => x.front), lo, P.ref);
    const order = runs.map((x, i) => i).sort((a, b) => runs[a].hv - runs[b].hv), med = runs[order[Math.floor(RUNS / 2)]];
    const rec = { hv: runs.map(x => r4(x.hv)), hvRel: runs.map(x => r4(x.hv / HVREF[pid])), igdp: runs.map(x => r4(x.igdp)), eps: runs.map(x => r4(x.eps)),
      r2: runs.map(x => r4(x.r2)), sp: runs.map(x => r4(x.sp)), gs: runs.map(x => r4(x.gs)), auc: runs.map(x => r4(x.auc)), unc: r4(unc),
      traces: runs.map(x => x.trace.map(([fe, hv]) => r4(hv / HVREF[pid]))), traceFE: runs[0].trace.map(t => t[0]),
      front: med.front.slice().sort((a, b) => a[0] - b[0]).filter((_, i, A) => i % Math.max(1, Math.ceil(A.length / 120)) === 0).map(f => f.map(r4)),
      size: runs.map(x => x.front.length) };
    if (P.M === 2) {
      const xs = Array.from({ length: 101 }, (_, k) => P.ref[0] * k / 100);
      rec.eaf = { xs: xs.map(r4), levels: [0.1, 0.5, 0.9], surfaces: MO.attainmentSurfaces2D(runs.map(x => x.front), xs).map(s => s.map(v => (isFinite(v) ? r4(v) : null))) };
    }
    out.results[pid][aid] = rec;
    process.stdout.write(`  ${pid} ${aid}: HV/HVref median ${rec.hvRel.slice().sort((a, b) => a - b)[Math.floor(RUNS / 2)]} · ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
  }
}
fs.writeFileSync(path.join(ROOT, "data/mo-results.json"), JSON.stringify(out));
fs.writeFileSync(path.join(ROOT, "js/mo-results.js"), `// Generated by tools/mo-benchmark.mjs — do not edit by hand.\nwindow.BIOOPT_MO_RESULTS = ${JSON.stringify(out)};\n`);
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
