/**
 * BioOpt Atlas — runtime and anytime performance panel.
 * A metrics table (effectiveness, efficiency, robustness, scalability) and fifteen figures modelled on the
 * IOHinspector gallery, computed in the browser from the bundled reference runs:
 *   js/hd-results.js (core suite, D = 10/30), js/hd-runs.js (per-run target hits and log-grid curves),
 *   js/hd-scale.js (D = 5), js/hd-robust.js (no rotation), js/hd-ext.js (extended 25-function suite).
 * The algorithm selection and problem scope are shared with the Performance Analytics panel above.
 */
(function (global) {
  "use strict";
  const S = global.BioOptStats, SIM = global.BioOptSim;
  const CORE = global.BIOOPT_HD_RESULTS, RUNS = global.BIOOPT_HD_RUNS, SCALE = global.BIOOPT_HD_SCALE, ROBUST = global.BIOOPT_HD_ROBUST, EXT = global.BIOOPT_HD_EXT;
  const $ = (id) => document.getElementById(id);
  const L10 = (v) => Math.log10(Math.max(1e-12, v));

  let U = null;            // helpers shared with analytics.js
  const st = { algos: [], scope: "", fn: "rastrigin", D: "10", ti: 6, algoA: null, algoB: null, sort: "rank", sortDir: 1, heatMode: "alg", profMode: "perf", eafMode: "single" };

  // ------------------------------------------------------------------ data access
  const TARGETS = RUNS ? RUNS.targets : [];
  const targetLabel = (ti) => `1e${TARGETS[ti] % 1 === 0 ? TARGETS[ti] : TARGETS[ti].toFixed(1)}`;
  const dimsInScope = () => (st.scope ? st.scope.split("+") : Object.keys(CORE.results));
  const coreFns = () => Object.keys(CORE.functions);
  function runsOf(D, f, a) {
    const D_ = String(D);
    if (CORE.results[D_] && CORE.results[D_][f] && CORE.results[D_][f][a] && RUNS && RUNS.results[D_] && RUNS.results[D_][f] && RUNS.results[D_][f][a]) {
      const c = CORE.results[D_][f][a], r = RUNS.results[D_][f][a];
      return { errs: c.errs, hits: r.hits, lc: r.lc, lgrid: r.lgrid, maxFE: c.maxFE, ms: c.ms, median: c.median };
    }
    if (SCALE && SCALE.results[D_] && SCALE.results[D_][f] && SCALE.results[D_][f][a]) { const c = SCALE.results[D_][f][a]; return { errs: c.errs, hits: c.hits, lc: c.lc, lgrid: c.lgrid, maxFE: c.maxFE, ms: c.ms, median: c.median }; }
    return null;
  }
  const problems = () => { const out = []; for (const D of dimsInScope()) for (const f of coreFns()) out.push({ D, f }); return out; };
  const color = (a) => U.COLORS[a] || "#9ca3af";

  // ------------------------------------------------------------------ metrics
  function metricsFor(a) {
    const ti = st.ti, P = problems();
    let nogLog = 0, nogN = 0, cv = 0, ps = 0, par = 0, ms = 0, msN = 0, nP = 0;
    const ertRel = [], sp1Rel = [], hitsD = [];
    for (const { D, f } of P) {
      const r = runsOf(D, f, a); if (!r) continue;
      nP++;
      r.errs.forEach((e, k) => { const init = Math.pow(10, r.lc[k][0]); nogLog += Math.log10(Math.max(1e-16, S.nog(e, init))); nogN++; });
      cv += S.cvar(r.errs.map(L10), 0.9);
      const h = r.hits.map(x => x[ti]);
      ps += S.successProbability(h);
      par += S.par10(h, r.maxFE) / r.maxFE;
      ertRel.push(S.ert(h, r.maxFE) / Number(D));
      sp1Rel.push(S.sp1(h) / Number(D));
      r.hits.forEach(hr => hitsD.push(hr.map(v => (v >= 0 ? v / Number(D) : -1))));
      r.ms.forEach(v => { ms += v; msN++; });
    }
    if (!nP) return null;
    const med = (arr) => { const v = arr.slice().sort((x, y) => x - y); return v.length ? v[Math.floor((v.length - 1) / 2)] : NaN; };
    return { a, nog: Math.pow(10, nogLog / Math.max(1, nogN)), cvar: cv / nP, ps: ps / nP, par10: par / nP, ert: med(ertRel), ertSolved: ertRel.filter(isFinite).length, sp1: med(sp1Rel), nP,
      auc: S.aucEcdf(hitsD, 1, CORE.protocol.factor), ms: ms / Math.max(1, msN), rob: robustness(a), scale: scaling(a) };
  }
  function robustness(a) {
    if (!ROBUST) return NaN;
    const fns = Object.keys(ROBUST.results[10] || {});
    let s = 0, n = 0;
    for (const f of fns) { const u = ROBUST.results[10][f][a], r = CORE.results[10] && CORE.results[10][f] && CORE.results[10][f][a]; if (!u || !r) continue; s += L10(r.median) - L10(u.median); n++; }
    return n ? s / n : NaN;
  }
  function ertAt(D, f, a, ti) { const r = runsOf(D, f, a); return r ? S.ert(r.hits.map(x => x[ti]), r.maxFE) : NaN; }
  const allDims = () => [...new Set([...(SCALE ? Object.keys(SCALE.results) : []), ...Object.keys(CORE.results)])].map(Number).sort((x, y) => x - y);
  function scaling(a) {
    const dims = allDims(), ex = [];
    for (const f of coreFns()) {
      const ds = [], ys = [];
      dims.forEach(D => { const e = ertAt(D, f, a, st.ti); if (isFinite(e)) { ds.push(D); ys.push(e); } });
      if (ds.length >= 2) ex.push(S.scalingExponent(ds, ys));
    }
    if (!ex.length) return { v: NaN, n: 0 };
    ex.sort((x, y) => x - y);
    return { v: ex[Math.floor((ex.length - 1) / 2)], n: ex.length };
  }
  function meanRanks(algos) {
    const P = problems(), sum = new Array(algos.length).fill(0);
    let n = 0;
    for (const { D, f } of P) {
      const vals = algos.map(a => { const r = runsOf(D, f, a); return r ? r.median : Infinity; });
      const { ranks } = S.rank(vals);
      ranks.forEach((r, i) => (sum[i] += r)); n++;
    }
    return sum.map(s => s / Math.max(1, n));
  }

  // ------------------------------------------------------------------ table
  const COLS = [
    { k: "rank", h: "Mean rank", g: "Effectiveness", dir: 1, fmt: v => v.toFixed(2) },
    { k: "nog", h: "NOG", g: "Effectiveness", dir: 1, fmt: v => v.toExponential(1) },
    { k: "cvar", h: "CVaR₉₀", g: "Effectiveness", dir: 1, fmt: v => v.toFixed(2) },
    { k: "ps", h: "P(success)", g: "Effectiveness", dir: -1, fmt: v => (100 * v).toFixed(0) + "%" },
    { k: "ert", h: "ERT / D", g: "Efficiency", dir: 1, fmt: (v, m) => (isFinite(v) ? Math.round(v).toLocaleString("en") : "∞") + `<small>${m.ertSolved}/${m.nP}</small>` },
    { k: "sp1", h: "SP1 / D", g: "Efficiency", dir: 1, fmt: v => (isFinite(v) ? Math.round(v).toLocaleString("en") : "∞") },
    { k: "par10", h: "PAR-10", g: "Efficiency", dir: 1, fmt: v => v.toFixed(2) },
    { k: "auc", h: "AUC-ECDF", g: "Efficiency", dir: -1, fmt: v => v.toFixed(3) },
    { k: "ms", h: "Time / run", g: "Efficiency", dir: 1, fmt: v => (v >= 1000 ? (v / 1000).toFixed(1) + " s" : v.toFixed(0) + " ms") },
    { k: "rob", h: "Rotation Δ", g: "Robustness & scaling", dir: 1, fmt: v => (isFinite(v) ? (v >= 0 ? "+" : "") + v.toFixed(2) : "—") },
    { k: "scale", h: "Scaling exp.", g: "Robustness & scaling", dir: 1, fmt: (v) => (isFinite(v.v) ? v.v.toFixed(2) + `<small>${v.n} fn</small>` : "—") }
  ];
  const sortVal = (m, k) => (k === "scale" ? (isFinite(m.scale.v) ? m.scale.v : Infinity) : isFinite(m[k]) ? m[k] : Infinity);
  let lastMetrics = [];
  function drawTable() {
    const algos = st.algos, mr = meanRanks(algos);
    const M = algos.map((a, i) => { const m = metricsFor(a); if (m) m.rank = mr[i]; return m; }).filter(Boolean);
    lastMetrics = M;
    const col = COLS.find(c => c.k === st.sort) || COLS[0];
    M.sort((x, y) => (sortVal(x, col.k) - sortVal(y, col.k)) * col.dir * st.sortDir);
    const best = {};
    COLS.forEach(c => { const v = M.map(m => sortVal(m, c.k)).filter(isFinite); if (v.length) best[c.k] = c.dir > 0 ? Math.min(...v) : Math.max(...v); });
    const groups = [["", 1], ["Effectiveness", 4], ["Efficiency", 5], ["Robustness & scaling", 2]];
    const head = `<tr class="pm-groups">${groups.map(([g, n]) => `<th colspan="${n}">${g}</th>`).join("")}</tr><tr><th>Algorithm</th>${COLS.map(c => `<th data-k="${c.k}" class="${st.sort === c.k ? "is-sort" : ""}">${c.h} <span>${c.dir > 0 ? "↓" : "↑"}</span></th>`).join("")}</tr>`;
    const rows = M.map(m => `<tr><td><i class="sw" style="background:${color(m.a)}"></i>${U.esc(short(m.a))}</td>${COLS.map(c => `<td class="${sortVal(m, c.k) === best[c.k] ? "is-best" : ""}">${c.fmt(m[c.k], m)}</td>`).join("")}</tr>`).join("");
    $("pmTable").innerHTML = `<table class="pm-table"><thead>${head}</thead><tbody>${rows}</tbody></table>`;
    $("pmTable").querySelectorAll("th[data-k]").forEach(th => th.addEventListener("click", () => { const k = th.dataset.k; if (st.sort === k) st.sortDir *= -1; else { st.sort = k; st.sortDir = 1; } drawTable(); }));
    const top = M.slice().sort((x, y) => x.rank - y.rank)[0], topAuc = M.slice().sort((x, y) => y.auc - x.auc)[0];
    if (top) $("pmTableRead").innerHTML = `On ${top.nP} problems (${dimsInScope().map(d => "D = " + d).join(", ")}), <b>${short(top.a)}</b> has the best mean rank of the selection and <b>${short(topAuc.a)}</b> the largest area under the runtime ECDF (${topAuc.auc.toFixed(3)}). Target for ERT, SP1, P(success) and PAR-10: error ≤ ${targetLabel(st.ti)}.`;
  }
  const short = (a) => (U ? U.short(a) : a);

  // ------------------------------------------------------------------ plotting primitives
  function frame(ctx, W, H, { l = 56, r = 14, t = 16, b = 40 } = {}) { return { x0: l, y0: t, w: W - l - r, h: H - t - b }; }
  function axes(ctx, box, xl, yl, { xlabel = "", ylabel = "", xfmt = (v) => String(v), yfmt = (v) => String(v), xt = null, yt = null } = {}) {
    const sx = (v) => box.x0 + (v - xl[0]) / (xl[1] - xl[0]) * box.w, sy = (v) => box.y0 + box.h - (v - yl[0]) / (yl[1] - yl[0]) * box.h;
    (yt || U.niceTicks(yl[0], yl[1], 5)).forEach(v => { U.line(ctx, box.x0, sy(v), box.x0 + box.w, sy(v), U.GRIDC); U.text(ctx, yfmt(v), box.x0 - 6, sy(v), { size: 10, color: U.MUTED, align: "right", font: U.MONO }); });
    (xt || U.niceTicks(xl[0], xl[1], 6)).forEach(v => { U.line(ctx, sx(v), box.y0, sx(v), box.y0 + box.h, U.GRIDC); U.text(ctx, xfmt(v), sx(v), box.y0 + box.h + 12, { size: 10, color: U.MUTED, align: "center", font: U.MONO }); });
    U.line(ctx, box.x0, box.y0 + box.h, box.x0 + box.w, box.y0 + box.h, U.AXIS);
    U.line(ctx, box.x0, box.y0, box.x0, box.y0 + box.h, U.AXIS);
    if (xlabel) U.text(ctx, xlabel, box.x0 + box.w / 2, box.y0 + box.h + 28, { size: 11, color: U.MUTED, align: "center" });
    if (ylabel) U.text(ctx, ylabel, 14, box.y0 + box.h / 2, { size: 11, color: U.MUTED, align: "center", rot: -Math.PI / 2 });
    return { sx, sy };
  }
  function poly(ctx, pts, col, w = 1.8, dash) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
  }
  function stepPoly(ctx, pts, col, w = 1.8) { const out = []; pts.forEach(([x, y], i) => { if (i) out.push([x, pts[i - 1][1]]); out.push([x, y]); }); poly(ctx, out, col, w); }
  function band(ctx, lo, hi, col) { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); lo.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); hi.slice().reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill(); ctx.restore(); }
  function legend(ctx, items, x, y, maxW) {
    let cx = x, cy = y;
    ctx.save(); ctx.font = `600 10.5px ${U.FONT}`;
    for (const [lab, col] of items) { const w = ctx.measureText(lab).width + 22; if (cx + w > x + maxW) { cx = x; cy += 15; } ctx.fillStyle = col; ctx.fillRect(cx, cy - 4, 10, 8); U.text(ctx, lab, cx + 14, cy, { size: 10.5, color: U.INK, weight: 600 }); cx += w; }
    ctx.restore();
    return cy;
  }
  const divCol = (t) => { t = Math.max(-1, Math.min(1, t)); const a = Math.abs(t); return t >= 0 ? `rgba(45,212,191,${0.1 + 0.85 * a})` : `rgba(244,114,182,${0.1 + 0.85 * a})`; };
  function heat(ctx, box, rows, cols, val, colFn, { rowLab = (r) => r, colLab = (c) => c, cellText = null, colRot = false } = {}) {
    const cw = box.w / cols.length, ch = box.h / rows.length;
    rows.forEach((r, i) => cols.forEach((c, j) => {
      const v = val(i, j); ctx.fillStyle = colFn(v, i, j); ctx.fillRect(box.x0 + j * cw + 0.5, box.y0 + i * ch + 0.5, cw - 1, ch - 1);
      if (cellText && cw > 24 && ch > 12) { const s = cellText(v, i, j); if (s) U.text(ctx, s, box.x0 + (j + 0.5) * cw, box.y0 + (i + 0.5) * ch, { size: 9.5, color: "#041014", align: "center", font: U.MONO, weight: 700 }); }
    }));
    rows.forEach((r, i) => U.text(ctx, rowLab(r), box.x0 - 6, box.y0 + (i + 0.5) * ch, { size: 10, color: U.INK, align: "right" }));
    cols.forEach((c, j) => U.text(ctx, colLab(c), box.x0 + (j + 0.5) * cw, box.y0 - 8, { size: 9.5, color: U.MUTED, align: colRot ? "left" : "center", rot: colRot ? -Math.PI / 3 : 0, font: U.MONO }));
  }

  // ------------------------------------------------------------------ 1. ECDF (fixed-target runtime distribution)
  function drawECDF() {
    const { ctx, W, H } = U.setup($("pmECDF"), (w) => Math.max(300, w * 0.46));
    const box = frame(ctx, W, H, { b: 44 }), F = CORE.protocol.factor;
    const { sx, sy } = axes(ctx, box, [0, Math.log10(F)], [0, 1], { xlabel: "evaluations / D (log₁₀)", ylabel: "fraction of (problem, run, target) pairs", xfmt: (v) => (v % 1 === 0 ? `1e${v}` : ""), xt: [0, 1, 2, 3, Math.log10(F)].filter((v, i, A) => A.indexOf(v) === i) });
    const xs = Array.from({ length: 81 }, (_, k) => k / 80 * Math.log10(F));
    const vals = [];
    st.algos.forEach(a => {
      const hl = []; problems().forEach(({ D, f }) => { const r = runsOf(D, f, a); if (r) r.hits.forEach(h => hl.push(h.map(v => (v >= 0 ? v / Number(D) : -1)))); });
      if (!hl.length) return;
      poly(ctx, xs.map(x => [sx(x), sy(S.ecdfAt(hl, Math.pow(10, x)))]), color(a), 1.8);
      vals.push([a, S.ecdfAt(hl, F)]);
    });
    vals.sort((x, y) => y[1] - x[1]);
    if (vals.length) $("pmECDFRead").innerHTML = `At the full budget, <b>${short(vals[0][0])}</b> solves the largest share of the ${TARGETS.length} targets (${(100 * vals[0][1]).toFixed(0)} %)${vals.length > 1 ? `; <b>${short(vals[vals.length - 1][0])}</b> the smallest (${(100 * vals[vals.length - 1][1]).toFixed(0)} %)` : ""}. A curve that rises early is fast; one that ends high is effective.`;
  }

  // ------------------------------------------------------------------ 2. fixed-budget convergence with IQR band
  function drawFixedBudget() {
    const { ctx, W, H } = U.setup($("pmFB"), (w) => Math.max(300, w * 0.46));
    const box = frame(ctx, W, H, { b: 44 });
    const series = st.algos.map(a => ({ a, r: runsOf(st.D, st.fn, a) })).filter(x => x.r);
    if (!series.length) return;
    const lg = series[0].r.lgrid.map(Math.log10);
    let lo = Infinity, hi = -Infinity;
    const qs = series.map(({ a, r }) => {
      const q = lg.map((_, g) => { const v = r.lc.map(c => c[g]).sort((x, y) => x - y); return [S.quantile(v, 0.25), S.quantile(v, 0.5), S.quantile(v, 0.75)]; });
      q.forEach(([x, , z]) => { lo = Math.min(lo, x); hi = Math.max(hi, z); });
      return { a, q };
    });
    lo = Math.floor(lo); hi = Math.ceil(hi); if (hi - lo < 1) hi = lo + 1;
    const { sx, sy } = axes(ctx, box, [lg[0], lg[lg.length - 1]], [lo, hi], { xlabel: "evaluations (log₁₀)", ylabel: "best-so-far error (log₁₀)", xfmt: (v) => `1e${v.toFixed(1).replace(".0", "")}`, yfmt: (v) => `1e${v}` });
    qs.forEach(({ a, q }) => {
      if (qs.length <= 8) band(ctx, lg.map((x, g) => [sx(x), sy(q[g][0])]), lg.map((x, g) => [sx(x), sy(q[g][2])]), U.alpha(color(a), 0.12));
      poly(ctx, lg.map((x, g) => [sx(x), sy(q[g][1])]), color(a), 1.9);
    });
    const fin = qs.map(({ a, q }) => [a, q[q.length - 1][1]]).sort((x, y) => x[1] - y[1]);
    $("pmFBRead").innerHTML = `On ${CORE.functions[st.fn].name}, D = ${st.D}: <b>${short(fin[0][0])}</b> ends lowest (median 1e${fin[0][1].toFixed(1)}). ${qs.length > 8 ? "Bands are hidden for more than eight algorithms." : "Shaded bands are the interquartile range over runs."}`;
  }

  // ------------------------------------------------------------------ 3. ERT vs dimension
  function drawERTDim() {
    const { ctx, W, H } = U.setup($("pmERTD"), (w) => Math.max(300, w * 0.46));
    const box = frame(ctx, W, H, { b: 44 }), dims = allDims();
    const pts = st.algos.map(a => ({ a, p: dims.map(D => [D, ertAt(D, st.fn, a, st.ti)]).filter(([, e]) => isFinite(e)) })).filter(x => x.p.length);
    const ly = pts.flatMap(x => x.p.map(([, e]) => Math.log10(e)));
    const yl = ly.length ? [Math.floor(Math.min(...ly)), Math.ceil(Math.max(...ly))] : [2, 6];
    if (yl[1] - yl[0] < 1) yl[1] = yl[0] + 1;
    const xl = [Math.log10(dims[0]) - 0.08, Math.log10(dims[dims.length - 1]) + 0.08];
    const { sx, sy } = axes(ctx, box, xl, yl, { xlabel: "dimension D (log scale)", ylabel: "ERT in evaluations (log₁₀)", xt: dims.map(Math.log10), xfmt: (v) => String(Math.round(Math.pow(10, v))), yfmt: (v) => `1e${v}` });
    // reference slopes: linear and quadratic scaling from the left edge
    const x0 = Math.log10(dims[0]), y0 = yl[0] + 0.3;
    [[1, "∝ D"], [2, "∝ D²"]].forEach(([k, lab]) => { const x1 = xl[1] - 0.02; poly(ctx, [[sx(x0), sy(y0)], [sx(x1), sy(y0 + k * (x1 - x0))]], "rgba(200,220,230,0.35)", 1, [4, 4]); U.text(ctx, lab, sx(x1) - 4, sy(y0 + k * (x1 - x0)) - 8, { size: 10, color: U.MUTED, align: "right" }); });
    pts.forEach(({ a, p }) => { const q = p.map(([D, e]) => [sx(Math.log10(D)), sy(Math.log10(e))]); poly(ctx, q, color(a), 1.8); q.forEach(([x, y]) => { ctx.fillStyle = color(a); ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }); });
    const solved = pts.length, miss = st.algos.length - solved;
    const ex = pts.filter(x => x.p.length >= 2).map(({ a, p }) => [a, S.scalingExponent(p.map(q => q[0]), p.map(q => q[1]))]).sort((x, y) => x[1] - y[1]);
    $("pmERTDRead").innerHTML = `${CORE.functions[st.fn].name}, target ${targetLabel(st.ti)}: ${solved} of ${st.algos.length} algorithms reach it in at least one dimension${miss ? ` (${miss} never do and are not drawn)` : ""}.${ex.length ? ` Flattest growth: <b>${short(ex[0][0])}</b> (ERT ∝ D<sup>${ex[0][1].toFixed(2)}</sup>).` : ""}`;
  }

  // ------------------------------------------------------------------ 4. target × budget heatmap
  function drawHeat() {
    const a = st.algoA, r = runsOf(st.D, st.fn, a);
    const { ctx, W, H } = U.setup($("pmHeat"), (w) => Math.max(300, w * 0.46));
    if (!r) return;
    const box = frame(ctx, W, H, { l: 60, t: 22, b: 44 });
    const lg = r.lgrid, T = TARGETS.map((_, i) => i);
    const frac = (rr, ti, b) => rr.hits.filter(h => h[ti] >= 0 && h[ti] <= b).length / rr.hits.length;
    const others = st.algos.map(x => runsOf(st.D, st.fn, x)).filter(Boolean);
    const val = (i, j) => { const v = frac(r, T[T.length - 1 - i], lg[j]); if (st.heatMode === "alg") return v; return v - Math.max(...others.map(o => frac(o, T[T.length - 1 - i], lg[j]))); };
    const cw = box.w / lg.length, ch = box.h / T.length;
    for (let i = 0; i < T.length; i++) for (let j = 0; j < lg.length; j++) { const v = val(i, j); ctx.fillStyle = st.heatMode === "alg" ? (v > 0 ? U.cmap(1 - v) : "#0d1a21") : divCol(v); ctx.fillRect(box.x0 + j * cw + 0.5, box.y0 + i * ch + 0.5, cw - 1, ch - 1); }
    T.forEach((ti, i) => { const t = T[T.length - 1 - i]; if (TARGETS[t] % 2 === 0) U.text(ctx, `1e${TARGETS[t]}`, box.x0 - 6, box.y0 + (i + 0.5) * ch, { size: 10, color: U.MUTED, align: "right", font: U.MONO }); });
    lg.forEach((b, j) => { if (j % 3 === 0 || j === lg.length - 1) U.text(ctx, b >= 1e4 ? `${(b / 1000).toFixed(0)}k` : String(b), box.x0 + (j + 0.5) * cw, box.y0 + box.h + 12, { size: 10, color: U.MUTED, align: "center", font: U.MONO }); });
    U.text(ctx, "evaluations (log-spaced)", box.x0 + box.w / 2, box.y0 + box.h + 30, { size: 11, color: U.MUTED, align: "center" });
    U.text(ctx, "target error", 14, box.y0 + box.h / 2, { size: 11, color: U.MUTED, align: "center", rot: -Math.PI / 2 });
    U.text(ctx, st.heatMode === "alg" ? `${short(a)} · share of runs at target` : `${short(a)} minus the best of the selection`, box.x0, 10, { size: 11, color: U.INK, weight: 700 });
    const full = T.filter(ti => frac(r, ti, lg[lg.length - 1]) >= 0.5).map(ti => TARGETS[ti]);
    $("pmHeatRead").innerHTML = `${short(a)} on ${CORE.functions[st.fn].name}, D = ${st.D}: at least half of its runs reach ${full.length ? `error 1e${Math.min(...full)}` : "none of the targets"} within the budget.`;
  }

  // ------------------------------------------------------------------ 5. pairwise KS tests  6. win fractions
  function drawKS() {
    const A = st.algos.filter(a => runsOf(st.D, st.fn, a)).slice(0, 24);
    const n = A.length, cell = 28;
    const { ctx, W, H } = U.setup($("pmKS"), (w) => Math.max(300, Math.min(w * 0.95, 110 + n * cell)));
    const sz = Math.min(W - 90, H - 80), box = { x0: 80, y0: 60, w: sz, h: sz };
    const E = A.map(a => runsOf(st.D, st.fn, a).errs.map(L10)), med = E.map(e => S.quantile(e.slice().sort((x, y) => x - y), 0.5));
    let sig = 0;
    heat(ctx, box, A, A, (i, j) => (i === j ? null : S.ksTest(E[i], E[j]).p), (p, i, j) => {
      if (p == null) return "#0b141a";
      if (p < 0.05 && i < j) sig++;
      const s = Math.min(1, -Math.log10(Math.max(1e-6, p)) / 4);
      return p < 0.05 ? divCol(med[i] < med[j] ? s : -s) : "rgba(120,140,150,0.18)";
    }, { rowLab: short, colLab: short, colRot: true });
    $("pmKSRead").innerHTML = `${sig} of ${n * (n - 1) / 2} pairs have significantly different final-error distributions (KS, p < 0.05, not corrected for multiple tests)${st.algos.length > 24 ? "; only the first 24 selected algorithms are shown" : ""}.`;
  }
  function drawWin() {
    const A = st.algos.slice(0, 24), n = A.length, P = problems();
    const { ctx, W, H } = U.setup($("pmWin"), (w) => Math.max(300, Math.min(w * 0.95, 110 + n * 28)));
    const sz = Math.min(W - 90, H - 80), box = { x0: 80, y0: 60, w: sz, h: sz };
    const M = A.map(a => P.map(({ D, f }) => { const r = runsOf(D, f, a); return r ? r.median : Infinity; }));
    const win = (i, j) => { let w = 0; for (let p = 0; p < P.length; p++) w += M[i][p] < M[j][p] ? 1 : M[i][p] === M[j][p] ? 0.5 : 0; return w / P.length; };
    const tot = A.map((_, i) => A.reduce((s, _2, j) => s + (i === j ? 0 : win(i, j)), 0) / Math.max(1, n - 1));
    heat(ctx, box, A, A, (i, j) => (i === j ? null : win(i, j)), (v) => (v == null ? "#0b141a" : divCol((v - 0.5) * 2)), { rowLab: short, colLab: short, colRot: true, cellText: (v) => (v == null ? "" : (100 * v).toFixed(0)) });
    const bi = tot.indexOf(Math.max(...tot));
    if (n) $("pmWinRead").innerHTML = `<b>${short(A[bi])}</b> has the lower median error against the average opponent on ${(100 * tot[bi]).toFixed(0)} % of the ${P.length} problems.`;
  }

  // ------------------------------------------------------------------ 7. violins
  function drawViolin() {
    const A = st.algos.filter(a => runsOf(st.D, st.fn, a));
    const { ctx, W, H } = U.setup($("pmViolin"), (w) => Math.max(280, w * 0.34));
    const box = frame(ctx, W, H, { b: 56 });
    const E = A.map(a => runsOf(st.D, st.fn, a).errs.map(L10));
    const all = E.flat(); if (!all.length) return;
    const yl = [Math.floor(Math.min(...all)), Math.ceil(Math.max(...all)) + (Math.max(...all) === Math.min(...all) ? 1 : 0)];
    const { sy } = axes(ctx, box, [0, A.length], yl, { ylabel: "final error (log₁₀)", yfmt: (v) => `1e${v}`, xt: [] });
    const cw = box.w / A.length;
    A.forEach((a, i) => {
      const e = E[i], sd = Math.max(0.15, 1.06 * Math.sqrt(e.reduce((s, v) => s + (v - e.reduce((x, y) => x + y, 0) / e.length) ** 2, 0) / e.length) * Math.pow(e.length, -0.2));
      const ys = Array.from({ length: 40 }, (_, k) => yl[0] + (yl[1] - yl[0]) * k / 39);
      const dens = ys.map(y => e.reduce((s, v) => s + Math.exp(-0.5 * ((y - v) / sd) ** 2), 0));
      const mx = Math.max(...dens), cx = box.x0 + (i + 0.5) * cw, hw = cw * 0.42;
      band(ctx, ys.map((y, k) => [cx - hw * dens[k] / mx, sy(y)]), ys.map((y, k) => [cx + hw * dens[k] / mx, sy(y)]), U.alpha(color(a), 0.55));
      const sorted = e.slice().sort((x, y) => x - y);
      U.line(ctx, cx - hw * 0.5, sy(S.quantile(sorted, 0.5)), cx + hw * 0.5, sy(S.quantile(sorted, 0.5)), "#fff", 2);
      e.forEach(v => { ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fillRect(cx - 1, sy(v) - 1, 2, 2); });
      if (cw > 18) U.text(ctx, short(a), cx, box.y0 + box.h + 10, { size: 9.5, color: U.INK, align: "left", rot: Math.PI / 4 });
    });
    const spread = A.map((a, i) => [a, Math.max(...E[i]) - Math.min(...E[i])]).sort((x, y) => x[1] - y[1]);
    if (spread.length) $("pmViolinRead").innerHTML = `Narrowest spread: <b>${short(spread[0][0])}</b> (${spread[0][1].toFixed(2)} decades between best and worst run); widest: <b>${short(spread[spread.length - 1][0])}</b> (${spread[spread.length - 1][1].toFixed(2)}).`;
  }

  // ------------------------------------------------------------------ 8. runtime histogram
  function drawRTHist() {
    const A = st.algos.filter(a => runsOf(st.D, st.fn, a)).slice(0, 8);
    const { ctx, W, H } = U.setup($("pmRTH"), (w) => Math.max(280, w * 0.34));
    const box = frame(ctx, W, H, { b: 44, t: 30 });
    const maxFE = CORE.protocol.factor * Number(st.D), L0 = Math.log10(CORE.protocol.popSize), L1 = Math.log10(maxFE), B = 16;
    const hist = A.map(a => { const h = runsOf(st.D, st.fn, a).hits.map(x => x[st.ti]); const c = new Array(B).fill(0); let miss = 0; h.forEach(v => { if (v < 0) { miss++; return; } c[Math.min(B - 1, Math.floor((Math.log10(Math.max(1, v)) - L0) / (L1 - L0) * B))]++; }); return { a, c, miss, n: h.length }; });
    const ym = Math.max(1, ...hist.flatMap(h => h.c));
    const { sx, sy } = axes(ctx, box, [L0, L1], [0, ym], { xlabel: `evaluations to reach ${targetLabel(st.ti)} (log₁₀)`, ylabel: "runs", xfmt: (v) => `1e${v.toFixed(1).replace(".0", "")}` });
    hist.forEach(({ a, c }) => poly(ctx, c.flatMap((v, k) => [[sx(L0 + (L1 - L0) * k / B), sy(v)], [sx(L0 + (L1 - L0) * (k + 1) / B), sy(v)]]), color(a), 1.8));
    legend(ctx, hist.map(h => [`${short(h.a)} (${h.n - h.miss}/${h.n})`, color(h.a)]), box.x0, 12, box.w);
    const solved = hist.filter(h => h.miss < h.n).length;
    $("pmRTHRead").innerHTML = `${solved} of ${hist.length} shown algorithms reach ${targetLabel(st.ti)} in at least one run (the legend counts successful runs).${st.algos.length > 8 ? " Only the first eight selected algorithms are drawn." : ""}`;
  }

  // ------------------------------------------------------------------ 9. empirical attainment function
  function eafGrid(r, levels) { return levels.map(y => r.lgrid.map((_, g) => r.lc.filter(c => c[g] <= y).length / r.lc.length)); }
  function drawEAF() {
    const ra = runsOf(st.D, st.fn, st.algoA), rb = runsOf(st.D, st.fn, st.algoB);
    const { ctx, W, H } = U.setup($("pmEAF"), (w) => Math.max(300, w * 0.42));
    if (!ra) return;
    const box = frame(ctx, W, H, { l: 60, t: 24, b: 44 });
    const vals = ra.lc.flat().concat(rb && st.eafMode === "diff" ? rb.lc.flat() : []);
    const lo = Math.floor(Math.min(...vals)), hi = Math.ceil(Math.max(...vals));
    const NL = 48, levels = Array.from({ length: NL }, (_, k) => lo + (hi - lo) * k / (NL - 1));
    const A = eafGrid(ra, levels), Bg = rb ? eafGrid(rb, levels) : null;
    const lg = ra.lgrid.map(Math.log10);
    const { sx, sy } = axes(ctx, box, [lg[0], lg[lg.length - 1]], [lo, hi], { xlabel: "evaluations (log₁₀)", ylabel: "error level (log₁₀)", xfmt: (v) => `1e${v.toFixed(1).replace(".0", "")}`, yfmt: (v) => `1e${v}` });
    const cw = box.w / (lg.length - 1), chh = box.h / (NL - 1);
    for (let i = 0; i < NL; i++) for (let j = 0; j < lg.length; j++) {
      const v = st.eafMode === "diff" && Bg ? A[i][j] - Bg[i][j] : A[i][j];
      ctx.fillStyle = st.eafMode === "diff" && Bg ? divCol(v) : (v > 0 ? U.cmap(1 - v) : "#0d1a21");
      ctx.fillRect(sx(lg[j]) - cw / 2, sy(levels[i]) - chh / 2, cw + 0.6, chh + 0.6);
    }
    if (st.eafMode !== "diff") [[0.1, "10 %"], [0.5, "50 %"], [0.9, "90 %"]].forEach(([q, lab], k) => {
      const pts = lg.map((x, j) => { let y = hi; for (let i = 0; i < NL; i++) if (A[i][j] >= q) { y = levels[i]; break; } return [sx(x), sy(y)]; });
      poly(ctx, pts, ["#fff", "#fde68a", "#f472b6"][k], 1.6, k === 1 ? null : [5, 3]);
      U.text(ctx, lab, pts[pts.length - 1][0] - 4, pts[pts.length - 1][1] - 8, { size: 10, color: "#fff", align: "right", weight: 700 });
    });
    U.text(ctx, st.eafMode === "diff" && rb ? `${short(st.algoA)} − ${short(st.algoB)} (teal: ${short(st.algoA)} attains more often)` : `${short(st.algoA)} · colour = share of runs that have reached the level`, box.x0, 11, { size: 11, color: U.INK, weight: 700 });
    const endMed = (r) => S.quantile(r.lc.map(c => c[c.length - 1]).sort((x, y) => x - y), 0.5);
    $("pmEAFRead").innerHTML = st.eafMode === "diff" && rb ? `Final median levels: ${short(st.algoA)} 1e${endMed(ra).toFixed(1)}, ${short(st.algoB)} 1e${endMed(rb).toFixed(1)}. Teal regions are (budget, error) pairs that ${short(st.algoA)} attains in more runs than ${short(st.algoB)}; pink the reverse.` : `The gap between the 10 % and 90 % attainment surfaces at the final budget is ${(S.quantile(ra.lc.map(c => c[c.length - 1]).sort((x, y) => x - y), 0.9) - S.quantile(ra.lc.map(c => c[c.length - 1]).sort((x, y) => x - y), 0.1)).toFixed(2)} decades: a measure of how much ${short(st.algoA)} depends on its seed here.`;
  }

  // ------------------------------------------------------------------ 10. Shapley portfolio contribution
  function drawShapley() {
    const A = st.algos.slice(0, 40), P = problems(), T = TARGETS.length;
    const { ctx, W, H } = U.setup($("pmShap"), (w) => Math.max(260, 40 + Math.min(A.length, 20) * 18));
    // value(S) = AUC of the ECDF of the virtual best solver of S: for each (problem, target) the smallest ERT among S
    const ERT = A.map(a => P.map(({ D, f }) => TARGETS.map((_, ti) => { const e = ertAt(D, f, a, ti); return isFinite(e) ? e / Number(D) : Infinity; })));
    const F = CORE.protocol.factor, LW = Math.log10(F);
    const value = (mask) => { let acc = 0; for (let p = 0; p < P.length; p++) for (let t = 0; t < T; t++) { let b = Infinity; for (let i = 0; i < A.length; i++) if (mask[i] && ERT[i][p][t] < b) b = ERT[i][p][t]; if (b <= F) acc += (LW - Math.log10(Math.max(1, b))) / LW; } return acc / (P.length * T); };
    const phi = S.shapley(A.length, value, A.length > 20 ? 60 : 160, 11);
    const ord = A.map((a, i) => [a, phi[i]]).sort((x, y) => y[1] - x[1]).slice(0, 20);
    const box = { x0: 80, y0: 14, w: W - 140, h: H - 28 }, mx = Math.max(1e-9, ...ord.map(x => x[1])), bh = box.h / ord.length;
    ord.forEach(([a, v], k) => { const y = box.y0 + k * bh; ctx.fillStyle = color(a); ctx.fillRect(box.x0, y + 2, Math.max(0, v / mx * box.w), bh - 4); U.text(ctx, short(a), box.x0 - 6, y + bh / 2, { size: 10, color: U.INK, align: "right" }); U.text(ctx, v.toFixed(3), box.x0 + Math.max(0, v / mx * box.w) + 5, y + bh / 2, { size: 10, color: U.MUTED, font: U.MONO }); });
    const full = value(A.map(() => true));
    $("pmShapRead").innerHTML = `The virtual best of the ${A.length} selected algorithms reaches an ECDF area of ${full.toFixed(3)}; <b>${short(ord[0][0])}</b> contributes most of it (${ord[0][1].toFixed(3)}). A small value means the algorithm is good but redundant: others already solve what it solves.`;
  }

  // ------------------------------------------------------------------ 11. ECDF difference with DKW band
  function drawCumDiff() {
    const ra = runsOf(st.D, st.fn, st.algoA), rb = runsOf(st.D, st.fn, st.algoB);
    const { ctx, W, H } = U.setup($("pmCD2"), (w) => Math.max(260, w * 0.42));
    if (!ra || !rb) return;
    const box = frame(ctx, W, H, { b: 44 });
    const a = ra.errs.map(L10), b = rb.errs.map(L10), all = a.concat(b);
    const lo = Math.floor(Math.min(...all)), hi = Math.ceil(Math.max(...all)) + (Math.max(...all) === Math.min(...all) ? 1 : 0);
    const ecdf = (v, x) => v.filter(q => q <= x).length / v.length;
    const eps = Math.sqrt(Math.log(4 / 0.05) / (2 * a.length)) + Math.sqrt(Math.log(4 / 0.05) / (2 * b.length));   // DKW for each ECDF at α/2
    const { sx, sy } = axes(ctx, box, [lo, hi], [-1, 1], { xlabel: "final error level (log₁₀)", ylabel: `F_${short(st.algoA)} − F_${short(st.algoB)}`, xfmt: (v) => `1e${v}` });
    const xs = Array.from({ length: 121 }, (_, k) => lo + (hi - lo) * k / 120);
    const d = xs.map(x => ecdf(a, x) - ecdf(b, x));
    band(ctx, xs.map((x, k) => [sx(x), sy(Math.max(-1, d[k] - eps))]), xs.map((x, k) => [sx(x), sy(Math.min(1, d[k] + eps))]), "rgba(94,234,212,0.14)");
    U.line(ctx, box.x0, sy(0), box.x0 + box.w, sy(0), U.AXIS, 1, [4, 3]);
    stepPoly(ctx, xs.map((x, k) => [sx(x), sy(d[k])]), "#5eead4", 2);
    const pos = d.some((v, k) => v - eps > 0), neg = d.some((v, k) => v + eps < 0);
    $("pmCD2Read").innerHTML = pos && !neg ? `The band lies above zero somewhere and never below: <b>${short(st.algoA)}</b> reaches low error levels in more runs than ${short(st.algoB)} on ${CORE.functions[st.fn].name} (95 % DKW band).` : neg && !pos ? `The band lies below zero somewhere and never above: <b>${short(st.algoB)}</b> is better here (95 % DKW band).` : pos && neg ? "The difference changes sign: each algorithm is better at some error levels." : `The band contains zero everywhere: with ${a.length} runs each, the two distributions cannot be told apart.`;
  }

  // ------------------------------------------------------------------ 12. performance and data profiles
  function drawProfiles() {
    const A = st.algos, P = problems();
    const { ctx, W, H } = U.setup($("pmProf"), (w) => Math.max(300, w * 0.42));
    const box = frame(ctx, W, H, { b: 44 });
    if (st.profMode === "perf") {
      const cost = A.map(a => P.map(({ D, f }) => ertAt(D, f, a, st.ti)));
      const taus = Array.from({ length: 61 }, (_, k) => Math.pow(10, k / 60 * 3));
      const prof = S.performanceProfile(cost, taus);
      const { sx, sy } = axes(ctx, box, [0, 3], [0, 1], { xlabel: "performance ratio τ (log₁₀): ERT / best ERT on the problem", ylabel: "share of problems ρ(τ)", xfmt: (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.pow(10, Math.round(v))) : ""), xt: [0, 1, 2, 3] });
      prof.forEach((p, i) => stepPoly(ctx, taus.map((t, k) => [sx(Math.log10(t)), sy(p[k])]), color(A[i]), 1.8));
      const win = prof.map((p, i) => [A[i], p[0]]).sort((x, y) => y[1] - x[1]);
      $("pmProfRead").innerHTML = `At τ = 1 (fastest on the problem), <b>${short(win[0][0])}</b> wins ${(100 * win[0][1]).toFixed(0)} % of the ${P.length} problems at target ${targetLabel(st.ti)}. Curves that reach 1 quickly are robust; their right end is the share of problems solved at all.`;
    } else {
      const cost = A.map(a => P.map(({ D, f }) => { const r = runsOf(D, f, a); if (!r) return Infinity; const h = r.hits.map(x => x[st.ti]).filter(v => v >= 0).sort((x, y) => x - y); return h.length * 2 > r.hits.length ? h[Math.floor(r.hits.length / 2)] : Infinity; }));
      const dims = P.map(p => Number(p.D)), K = CORE.protocol.factor;
      const kap = Array.from({ length: 61 }, (_, k) => Math.pow(10, k / 60 * Math.log10(K)));
      const prof = S.dataProfile(cost, dims, kap);
      const { sx, sy } = axes(ctx, box, [0, Math.log10(K)], [0, 1], { xlabel: "budget κ in simplex gradients, κ·(D + 1) evaluations (log₁₀)", ylabel: "share of problems solved d(κ)", xfmt: (v) => `1e${v}` });
      prof.forEach((p, i) => stepPoly(ctx, kap.map((t, k) => [sx(Math.log10(t)), sy(p[k])]), color(A[i]), 1.8));
      const fin = prof.map((p, i) => [A[i], p[p.length - 1]]).sort((x, y) => y[1] - x[1]);
      $("pmProfRead").innerHTML = `A problem counts as solved when the median run reaches ${targetLabel(st.ti)}. <b>${short(fin[0][0])}</b> solves the most (${(100 * fin[0][1]).toFixed(0)} %) within the budget.`;
    }
  }

  // ------------------------------------------------------------------ 13. atlas: ECDF per function
  function drawAtlas() {
    const fns = coreFns(), cols = 5, rowsN = Math.ceil(fns.length / cols);
    const { ctx, W, H } = U.setup($("pmAtlas"), (w) => Math.max(260, rowsN * Math.min(200, w / cols * 0.78) + 20));
    const cw = W / cols, ch = (H - 20) / rowsN, F = CORE.protocol.factor;
    fns.forEach((f, k) => {
      const bx = { x0: (k % cols) * cw + 26, y0: Math.floor(k / cols) * ch + 22, w: cw - 38, h: ch - 44 };
      ctx.strokeStyle = U.GRIDC; ctx.strokeRect(bx.x0, bx.y0, bx.w, bx.h);
      U.text(ctx, CORE.functions[f].name, bx.x0, bx.y0 - 9, { size: 10.5, color: U.INK, weight: 700 });
      [0, 0.5, 1].forEach(v => U.text(ctx, String(v), bx.x0 - 4, bx.y0 + bx.h * (1 - v), { size: 8.5, color: U.MUTED, align: "right", font: U.MONO }));
      st.algos.forEach(a => {
        const hl = []; dimsInScope().forEach(D => { const r = runsOf(D, f, a); if (r) r.hits.forEach(h => hl.push(h.map(v => (v >= 0 ? v / Number(D) : -1)))); });
        if (!hl.length) return;
        poly(ctx, Array.from({ length: 33 }, (_, q) => { const x = q / 32 * Math.log10(F); return [bx.x0 + bx.w * q / 32, bx.y0 + bx.h * (1 - S.ecdfAt(hl, Math.pow(10, x)))]; }), color(a), 1.3);
      });
    });
    $("pmAtlasRead").innerHTML = "Each panel is the runtime ECDF of one function (x: evaluations / D on a log axis from 1 to the budget; y: share of run–target pairs reached). Flat panels near zero are problems that no selected algorithm solves to any of the tighter targets.";
  }

  // ------------------------------------------------------------------ 14. extended suite heatmap  15. robustness bars
  function drawExt() {
    const el = $("pmExt");
    if (!EXT) { el.replaceWith(Object.assign(document.createElement("p"), { className: "hd-note", textContent: "Extended-suite results are not bundled. Run node tools/hd-benchmark.mjs --suite ext." })); return; }
    const fns = Object.keys(EXT.results[10]), A = st.algos.filter(a => EXT.results[10][fns[0]][a]).slice(0, 30);
    const { ctx, W, H } = U.setup(el, () => 110 + A.length * 17);
    const med = A.map(a => fns.map(f => L10(EXT.results[10][f][a].median)));
    const ranks = A.map(() => 0);
    fns.forEach((f, j) => { const { ranks: r } = S.rank(A.map((_, i) => med[i][j])); r.forEach((v, i) => (ranks[i] += v / fns.length)); });
    const ord = A.map((_, i) => i).sort((x, y) => ranks[x] - ranks[y]);
    const mn = fns.map((_, j) => Math.min(...A.map((_, i) => med[i][j]))), mxv = fns.map((_, j) => Math.max(...A.map((_, i) => med[i][j])));
    const box = { x0: 82, y0: 96, w: W - 140, h: H - 104 };
    heat(ctx, box, ord, fns, (i, j) => { const v = med[ord[i]][j]; return mxv[j] > mn[j] ? (v - mn[j]) / (mxv[j] - mn[j]) : 0; }, (v) => U.cmap(v), { rowLab: (i) => short(A[i]), colLab: (f) => SIM.HD_FUNCTIONS[f].name.split(" ")[0].slice(0, 12), colRot: true });
    ord.forEach((i, k) => U.text(ctx, ranks[i].toFixed(1), box.x0 + box.w + 8, box.y0 + (k + 0.5) * box.h / ord.length, { size: 10, color: U.MUTED, font: U.MONO }));
    U.text(ctx, "rank", box.x0 + box.w + 8, box.y0 - 8, { size: 9.5, color: U.MUTED, font: U.MONO });
    if (ord.length) $("pmExtRead").innerHTML = `Over the ${fns.length} extended functions (D = 10, ${EXT.protocol.runs} runs), <b>${short(A[ord[0]])}</b> has the best mean rank (${ranks[ord[0]].toFixed(1)}). Colour is the median log error scaled per column: yellow is the best in the selection, purple the worst.`;
  }
  function drawRobust() {
    const el = $("pmRob");
    const A = st.algos.map(a => [a, robustness(a)]).filter(x => isFinite(x[1])).sort((x, y) => x[1] - y[1]);
    const { ctx, W, H } = U.setup(el, () => Math.max(160, 30 + Math.min(A.length, 30) * 16));
    if (!A.length) return;
    const show = A.length > 30 ? A.slice(0, 15).concat(A.slice(-15)) : A;
    const lim = Math.max(0.5, ...show.map(x => Math.abs(x[1])));
    const box = { x0: 80, y0: 12, w: W - 130, h: H - 24 }, mid = box.x0 + box.w / 2, bh = box.h / show.length;
    U.line(ctx, mid, box.y0, mid, box.y0 + box.h, U.AXIS);
    show.forEach(([a, v], k) => { const y = box.y0 + k * bh, w = v / lim * box.w / 2; ctx.fillStyle = v > 0 ? "rgba(244,114,182,0.8)" : "rgba(45,212,191,0.8)"; ctx.fillRect(Math.min(mid, mid + w), y + 2, Math.abs(w), bh - 4); U.text(ctx, short(a), box.x0 - 6, y + bh / 2, { size: 10, color: U.INK, align: "right" }); U.text(ctx, (v >= 0 ? "+" : "") + v.toFixed(2), v >= 0 ? mid + w + 4 : mid + w - 4, y + bh / 2, { size: 9.5, color: U.MUTED, align: v >= 0 ? "left" : "right", font: U.MONO }); });
    const worst = A[A.length - 1], best = A[0];
    $("pmRobRead").innerHTML = `Rotating the problem costs <b>${short(worst[0])}</b> the most (${worst[1].toFixed(2)} decades of median error, averaged over the ${Object.keys(ROBUST.results[10]).length} rotatable functions at D = 10); <b>${short(best[0])}</b> is the least affected (${best[1].toFixed(2)}). Large positive values point to coordinate-wise moves that exploit separability.`;
  }

  // ------------------------------------------------------------------ orchestration
  function fillControls() {
    const fnSel = $("pmFn"), dSel = $("pmD"), tSel = $("pmTarget");
    coreFns().forEach(f => fnSel.add(new Option(CORE.functions[f].name, f)));
    fnSel.value = st.fn;
    allDims().forEach(D => dSel.add(new Option(`D = ${D}`, String(D))));
    dSel.value = st.D;
    TARGETS.forEach((t, i) => tSel.add(new Option(`error ≤ 1e${t % 1 === 0 ? t : t.toFixed(1)}`, String(i))));
    tSel.value = String(st.ti);
    fnSel.addEventListener("change", () => { st.fn = fnSel.value; drawAll(); });
    dSel.addEventListener("change", () => { st.D = dSel.value; drawAll(); });
    tSel.addEventListener("change", () => { st.ti = Number(tSel.value); drawAll(); });
    $("pmA").addEventListener("change", (e) => { st.algoA = e.target.value; drawAll(); });
    $("pmB").addEventListener("change", (e) => { st.algoB = e.target.value; drawAll(); });
    const seg = (id, key) => $(id).addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; st[key] = b.dataset.v; $(id).querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b)); drawAll(); });
    seg("pmHeatSeg", "heatMode"); seg("pmProfSeg", "profMode"); seg("pmEAFSeg", "eafMode");
    $("pmCsv").addEventListener("click", () => {
      const rows = [["algorithm", ...COLS.map(c => c.h)]].concat(lastMetrics.map(m => [m.a, ...COLS.map(c => (c.k === "scale" ? m.scale.v : m[c.k]))]));
      const blob = new Blob([rows.map(r => r.join(",")).join("\n")], { type: "text/csv" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `bioopt_metrics_${st.scope}_target${TARGETS[st.ti]}.csv`; a.click();
    });
  }
  function syncAB() {
    const A = st.algos;
    if (!A.includes(st.algoA)) st.algoA = A[0];
    if (!A.includes(st.algoB) || st.algoB === st.algoA) st.algoB = A.find(a => a !== st.algoA) || A[0];
    ["pmA", "pmB"].forEach((id, k) => { const s = $(id); s.innerHTML = ""; A.forEach(a => s.add(new Option(short(a), a))); s.value = k ? st.algoB : st.algoA; });
  }
  function drawAll() {
    if (!st.algos.length) return;
    syncAB();
    $("pmMeta").textContent = `${st.algos.length} algorithms · problems: ${dimsInScope().map(d => "D = " + d).join(" + ")} × ${coreFns().length} functions · figures on ${CORE.functions[st.fn].name}, D = ${st.D} · target ${targetLabel(st.ti)}`;
    for (const fn of [drawTable, drawECDF, drawFixedBudget, drawERTDim, drawHeat, drawKS, drawWin, drawViolin, drawRTHist, drawEAF, drawShapley, drawCumDiff, drawProfiles, drawAtlas, drawExt, drawRobust]) {
      try { fn(); } catch (e) { console.error(fn.name, e); }
    }
  }
  function init() {
    if (!$("perf") || !CORE || !RUNS || !global.BioOptAnalytics) return;
    U = global.BioOptAnalytics.util;
    fillControls();
    const sel = global.BioOptAnalytics.selection();
    st.algos = sel.algos; st.scope = sel.scope;
    document.addEventListener("bioopt:selection", (e) => { st.algos = e.detail.algos; st.scope = e.detail.scope; drawAll(); });
    let t = null;
    global.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(drawAll, 200); });
    drawAll();
  }
  global.BioOptPerf = { init, metricsFor: (a) => metricsFor(a) };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(init, 0));
  else setTimeout(init, 0);
})(typeof window !== "undefined" ? window : globalThis);
