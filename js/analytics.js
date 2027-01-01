/**
 * BioOpt Atlas — Performance Analytics.
 *
 * Eight views of the bundled reference benchmark (js/hd-results.js) and of the hyperparameter
 * sweeps (js/sensitivity-results.js):
 *   Nemenyi critical-difference diagram · box-and-whisker plots · error histograms · radar charts ·
 *   Taylor diagram · exploration / exploitation balance · Pareto fronts · sensitivity surfaces.
 * Every view is drawn on a canvas with no external libraries and carries a "how to read" text and
 * a data-driven summary sentence.
 */
(function (global) {
  "use strict";
  const SIM = global.BioOptSim;
  const S = global.BioOptStats;
  const REF = global.BIOOPT_HD_RESULTS;
  const SENS = global.BIOOPT_SENSITIVITY;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L10 = (v) => Math.log10(Math.max(1e-12, v));
  const SHORT = { de: "DE", pso: "PSO", po_puma: "PO", parrot: "Parrot", artpo: "ArtPO", acor: "ACO_R", glowworm: "GSO-G", choa: "ChOA", coyote: "COA", beluga: "Beluga", aoa_arch: "AOA" };
  const short = (id) => SHORT[id] || id.toUpperCase();
  const INK = "#e6f0f1", MUTED = "#8fa6ad", GRIDC = "rgba(150,185,195,0.14)", AXIS = "rgba(170,200,210,0.45)";
  const FONT = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif", MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

  // ------------------------------------------------------------------ colours
  function hslHex(h, s, l) {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
    return "#" + [f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, "0")).join("");
  }
  const COLORS = (() => {
    const ids = SIM.ALGO_LIST.map(a => a.id).filter(i => i !== "pso" && i !== "de");
    const out = {};
    ids.forEach((id, k) => { out[id] = hslHex(Math.round((k * 360) / ids.length + 12) % 360, 72, k % 2 ? 66 : 56); });
    out.pso = "#e5e7eb"; out.de = "#9ca3af";
    return out;
  })();
  const alpha = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };
  // perceptual-ish sequential map for errors (low = teal/yellow, high = deep purple)
  const STOPS = [[0, [253, 231, 37]], [0.25, [94, 201, 98]], [0.5, [33, 145, 140]], [0.75, [59, 82, 139]], [1, [68, 1, 84]]];
  function cmap(t) {
    t = Math.max(0, Math.min(1, t));
    let i = 0;
    while (i < STOPS.length - 2 && t > STOPS[i + 1][0]) i++;
    const [t0, c0] = STOPS[i], [t1, c1] = STOPS[i + 1], u = (t - t0) / (t1 - t0);
    return `rgb(${c0.map((v, j) => Math.round(v + (c1[j] - v) * u)).join(",")})`;
  }

  // ------------------------------------------------------------------ canvas helpers
  function setup(canvas, height) {
    const dpr = Math.min(2, global.devicePixelRatio || 1);
    const cs = getComputedStyle(canvas.parentElement);
    const W = Math.max(280, canvas.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
    const H = typeof height === "function" ? height(W) : height;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    return { ctx, W, H };
  }
  function text(ctx, s, x, y, { size = 11, color = INK, align = "left", base = "middle", weight = 400, font = FONT, rot = 0 } = {}) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
    ctx.fillText(s, 0, 0);
    ctx.restore();
  }
  function line(ctx, x0, y0, x1, y1, color = AXIS, w = 1, dash) {
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = w;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.restore();
  }
  function niceTicks(lo, hi, n = 5) {
    const span = hi - lo || 1, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => span / s <= n + 0.5) || 10 * mag;
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Number(v.toPrecision(10)));
    return out;
  }
  const expLabel = (v) => {
    if (Math.abs(v - Math.round(v)) < 1e-9) return `1e${Math.round(v)}`;
    const x = Math.pow(10, v);
    return x >= 1e4 || x < 1e-3 ? x.toExponential(1).replace("e+", "e") : Number(x.toPrecision(2)).toString();
  };

  // ------------------------------------------------------------------ data access
  const DIMS = REF ? Object.keys(REF.results) : [];
  const FNS = REF ? Object.keys(REF.functions) : [];
  const ALL = REF ? REF.algorithms.map(a => a.id) : [];
  const st = { scope: DIMS.join("+"), fn: "rastrigin", fnD: DIMS[0], algos: [], radarN: 6, xplAlgo: null, paretoMode: "cost", histMode: "fn", sensAlgo: "pso", sensFn: "rastrigin", sensView: "contour", rotY: -0.7, rotX: 0.55 };
  const problems = () => {
    const ds = st.scope.split("+");
    const out = [];
    for (const D of ds) for (const f of FNS) out.push({ D, f });
    return out;
  };
  const R = (D, f, a) => REF.results[D][f][a];

  // Friedman mean ranks of the selected algorithms over the selected problems (metric: mean final error)
  function rankSelected(algos) {
    const blocks = problems();
    const table = blocks.map(({ D, f }) => algos.map(a => R(D, f, a).mean));
    const fr = algos.length > 1 && blocks.length > 1 ? S.friedman(table) : { meanRanks: algos.map(() => 1), p: 1, chi2: 0, df: 0 };
    return { ...fr, N: blocks.length };
  }

  // ------------------------------------------------------------------ 1. Nemenyi CD diagram
  function drawCD() {
    const algos = st.algos;
    const fr = rankSelected(algos);
    const k = algos.length, N = fr.N;
    const { cd, qAlpha } = S.nemenyiCD(k, N, 0.05);
    const order = algos.map((a, i) => i).sort((x, y) => fr.meanRanks[x] - fr.meanRanks[y]);
    const half = Math.ceil(k / 2);
    const rowH = 19;
    const canvas = $("anCD");
    const { ctx, W, H } = setup(canvas, 120 + rowH * half);
    const padL = 150, padR = 150, axY = 62;
    const x = (r) => padL + ((r - 1) / Math.max(1, k - 1)) * (W - padL - padR);
    // axis
    line(ctx, x(1), axY, x(k), axY, INK, 1.4);
    const step = k > 20 ? 5 : k > 10 ? 2 : 1;
    for (let r = 1; r <= k; r++) {
      const major = r === 1 || r === k || r % step === 0;
      line(ctx, x(r), axY - (major ? 6 : 3), x(r), axY, INK, 1);
      if (major) text(ctx, String(r), x(r), axY - 14, { size: 10.5, align: "center", color: MUTED, font: MONO });
    }
    text(ctx, "mean rank (1 = best)", x(1), 12, { size: 10, color: MUTED, font: MONO });
    // CD bar
    const cdPx = x(1 + cd) - x(1);
    const cx0 = x(1);
    line(ctx, cx0, 22, cx0 + cdPx, 22, "#fdba74", 2.2);
    line(ctx, cx0, 17, cx0, 27, "#fdba74", 2.2); line(ctx, cx0 + cdPx, 17, cx0 + cdPx, 27, "#fdba74", 2.2);
    text(ctx, `CD = ${cd.toFixed(2)}`, cx0 + cdPx / 2, 12, { size: 10.5, color: "#fdba74", align: "center", font: MONO });
    // cliques (thick bars)
    const groups = S.cdCliques(fr.meanRanks, cd);
    groups.forEach((g, gi) => {
      const r0 = fr.meanRanks[g[0]], r1 = fr.meanRanks[g[g.length - 1]];
      const yy = axY + 8 + gi * 5;
      line(ctx, x(r0) - 3, yy, x(r1) + 3, yy, "rgba(253,186,116,0.9)", 3);
    });
    const yStart = axY + 16 + groups.length * 5;
    // labels: best half to the left, worst half to the right
    order.forEach((i, pos) => {
      const r = fr.meanRanks[i], a = algos[i];
      const left = pos < half;
      const row = left ? pos : k - 1 - pos;
      const yy = yStart + 8 + row * rowH;
      const ex = left ? padL - 10 : W - padR + 10;
      ctx.save(); ctx.strokeStyle = alpha(COLORS[a], 0.85); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x(r), axY); ctx.lineTo(x(r), yy); ctx.lineTo(ex, yy); ctx.stroke(); ctx.restore();
      ctx.fillStyle = COLORS[a]; ctx.beginPath(); ctx.arc(x(r), axY, 3.2, 0, 2 * Math.PI); ctx.fill();
      text(ctx, `${short(a)}  ${r.toFixed(2)}`, left ? ex - 4 : ex + 4, yy, { size: 11, align: left ? "right" : "left", color: INK, weight: 600 });
    });
    canvas.style.height = H + "px";
    // explanation
    const best = algos[order[0]];
    const tiedWithBest = order.filter(i => fr.meanRanks[i] - fr.meanRanks[order[0]] < cd).map(i => short(algos[i]));
    const worst = order.filter(i => fr.meanRanks[i] - fr.meanRanks[order[0]] >= cd).map(i => short(algos[i]));
    $("anCDRead").innerHTML = `Friedman test over ${N} problems: χ² = ${fr.chi2.toFixed(1)}, df = ${fr.df}, p ${fr.p < 1e-4 ? "&lt; 10⁻⁴" : "= " + fr.p.toPrecision(2)}. With k = ${k} algorithms, q<sub>0.05</sub> = ${qAlpha.toFixed(3)} and CD = ${cd.toFixed(2)} ranks. <b>${esc(short(best))}</b> ranks first; ${tiedWithBest.length > 1 ? `${tiedWithBest.length - 1} other algorithm${tiedWithBest.length > 2 ? "s" : ""} (${esc(tiedWithBest.slice(1).join(", "))}) ${tiedWithBest.length > 2 ? "are" : "is"} within one CD of it and cannot be called worse at α = 0.05` : "no other algorithm is within one CD of it"}${worst.length ? `; ${worst.length} ${worst.length === 1 ? "is" : "are"} significantly worse than it` : ""}.${fr.p > 0.05 ? " <b>The Friedman test itself is not significant, so the post-hoc comparison should not be interpreted.</b>" : ""}`;
  }

  // ------------------------------------------------------------------ 2. box-and-whisker plots
  function drawBox() {
    const D = st.fnD, f = st.fn;
    const rows = st.algos.map(a => {
      const v = R(D, f, a).errs.map(L10).sort((p, q) => p - q);
      const q1 = S.quantile(v, 0.25), q2 = S.quantile(v, 0.5), q3 = S.quantile(v, 0.75), iqr = q3 - q1;
      const lo = v.find(z => z >= q1 - 1.5 * iqr), hi = [...v].reverse().find(z => z <= q3 + 1.5 * iqr);
      return { a, v, q1, q2, q3, lo, hi, out: v.filter(z => z < lo || z > hi) };
    }).sort((p, q) => p.q2 - q.q2 || p.q3 - q.q3);
    const rowH = 22;
    const canvas = $("anBox");
    const { ctx, W } = setup(canvas, 56 + rowH * rows.length);
    const padL = 78, padR = 18, top = 14;
    const all = rows.flatMap(r => r.v);
    let lo = Math.floor(Math.min(...all)), hi = Math.ceil(Math.max(...all));
    if (hi - lo < 1) { lo -= 0.5; hi += 0.5; }
    const x = (v) => padL + ((v - lo) / (hi - lo)) * (W - padL - padR);
    const yb = top + rowH * rows.length;
    for (const t of niceTicks(lo, hi, 7)) {
      line(ctx, x(t), top, x(t), yb, GRIDC, 1);
      text(ctx, expLabel(t), x(t), yb + 12, { size: 10, align: "center", color: MUTED, font: MONO });
    }
    text(ctx, "final error |f(x*) − f*| (log scale) · each dot is one run", padL, yb + 30, { size: 10.5, color: MUTED });
    rows.forEach((r, i) => {
      const yc = top + rowH * i + rowH / 2, c = COLORS[r.a];
      text(ctx, short(r.a), padL - 8, yc, { size: 11, align: "right", weight: 600 });
      line(ctx, x(r.lo), yc, x(r.q1), yc, c, 1.3); line(ctx, x(r.q3), yc, x(r.hi), yc, c, 1.3);
      line(ctx, x(r.lo), yc - 5, x(r.lo), yc + 5, c, 1.3); line(ctx, x(r.hi), yc - 5, x(r.hi), yc + 5, c, 1.3);
      ctx.fillStyle = alpha(c, 0.28); ctx.strokeStyle = c; ctx.lineWidth = 1.3;
      const bw = Math.max(2, x(r.q3) - x(r.q1));
      ctx.fillRect(x(r.q1), yc - 7, bw, 14); ctx.strokeRect(x(r.q1), yc - 7, bw, 14);
      line(ctx, x(r.q2), yc - 8, x(r.q2), yc + 8, "#ffffff", 2.2);
      // runs as jittered dots (outliers ringed)
      r.v.forEach((v, j) => {
        const jy = yc + ((j * 7919) % 11 - 5) * 0.9;
        ctx.beginPath(); ctx.arc(x(v), jy, 1.8, 0, 2 * Math.PI); ctx.fillStyle = alpha(c, 0.75); ctx.fill();
      });
      r.out.forEach(v => { ctx.beginPath(); ctx.arc(x(v), yc, 4, 0, 2 * Math.PI); ctx.strokeStyle = "#fda4af"; ctx.lineWidth = 1.2; ctx.stroke(); });
    });
    const b = rows[0], w = rows[rows.length - 1];
    const widest = [...rows].sort((p, q) => (q.q3 - q.q1) - (p.q3 - p.q1))[0];
    const nOut = rows.reduce((s, r) => s + r.out.length, 0);
    $("anBoxRead").innerHTML = `${esc(REF.functions[f].name)}, D = ${D}, ${b.v.length} runs per algorithm. Lowest median: <b>${esc(short(b.a))}</b> (${expLabel(b.q2)}); highest: ${esc(short(w.a))} (${expLabel(w.q2)}). The widest interquartile range, ${(widest.q3 - widest.q1).toFixed(2)} decades, belongs to ${esc(short(widest.a))}, the least predictable result across seeds. ${nOut} run(s) fall outside the 1.5 × IQR whiskers.`;
  }

  // ------------------------------------------------------------------ 3. error histograms
  function drawHist() {
    const canvas = $("anHist");
    const { ctx, W, H } = setup(canvas, (w) => Math.max(250, Math.min(340, w * 0.55)));
    const padL = 46, padR = 14, top = 16, bot = 44;
    let series, lo, hi, xlabel, fmtX;
    const sel = st.algos;
    if (st.histMode === "fn") {
      const D = st.fnD, f = st.fn;
      const vals = sel.map(a => R(D, f, a).errs.map(L10));
      const all = vals.flat();
      lo = Math.floor(Math.min(...all)); hi = Math.ceil(Math.max(...all)); if (hi - lo < 1) { lo -= 0.5; hi += 0.5; }
      series = { all, per: sel.map((a, i) => ({ a, v: vals[i] })) };
      xlabel = `final error on ${REF.functions[f].name}, D = ${D} (log scale)`; fmtX = expLabel;
    } else {
      // normalised error: per problem, min–max of log10 mean error over all algorithms → [0, 1]
      const blocks = problems();
      const per = sel.map(a => ({ a, v: [] }));
      for (const { D, f } of blocks) {
        const runsAll = ALL.flatMap(a => R(D, f, a).errs.map(L10));
        const mn = Math.min(...runsAll), mx = Math.max(...runsAll), sp = mx - mn || 1;
        sel.forEach((a, i) => R(D, f, a).errs.forEach(e => per[i].v.push((L10(e) - mn) / sp)));
      }
      series = { all: per.flatMap(p => p.v), per };
      lo = 0; hi = 1; xlabel = "normalised log error per problem (0 = best run of any algorithm, 1 = worst)"; fmtX = (v) => v.toFixed(1);
    }
    const bins = 24;
    const hAll = S.histogram(series.all, lo, hi, bins);
    const top4 = series.per.map(p => ({ ...p, med: S.quantile([...p.v].sort((a, b) => a - b), 0.5) })).sort((a, b) => a.med - b.med);
    const pick = [top4[0], top4[Math.floor(top4.length / 3)], top4[Math.floor((2 * top4.length) / 3)], top4[top4.length - 1]].filter((p, i, arr) => p && arr.indexOf(p) === i);
    const hs = pick.map(p => ({ ...p, h: S.histogram(p.v, lo, hi, bins) }));
    const dens = (h, n) => h.counts.map(c => c / Math.max(1, n));
    const yMax = Math.max(...dens(hAll, series.all.length), ...hs.flatMap(p => dens(p.h, p.v.length))) * 1.08;
    const x = (v) => padL + ((v - lo) / (hi - lo)) * (W - padL - padR);
    const y = (d) => H - bot - (d / yMax) * (H - top - bot);
    for (const t of niceTicks(0, yMax, 4)) { line(ctx, padL, y(t), W - padR, y(t), GRIDC); text(ctx, (t * 100).toFixed(0) + "%", padL - 6, y(t), { size: 10, align: "right", color: MUTED, font: MONO }); }
    for (const t of niceTicks(lo, hi, 7)) text(ctx, fmtX(t), x(t), H - bot + 12, { size: 10, align: "center", color: MUTED, font: MONO });
    text(ctx, xlabel, padL, H - 12, { size: 10.5, color: MUTED });
    // pooled distribution of all selected algorithms (filled)
    const da = dens(hAll, series.all.length);
    ctx.fillStyle = "rgba(148,180,190,0.22)";
    da.forEach((d, b) => { const x0 = x(hAll.edges[b]), x1 = x(hAll.edges[b + 1]); ctx.fillRect(x0 + 0.5, y(d), x1 - x0 - 1, y(0) - y(d)); });
    // selected algorithms (step outlines)
    hs.forEach(p => {
      const d = dens(p.h, p.v.length);
      ctx.save(); ctx.strokeStyle = COLORS[p.a]; ctx.lineWidth = 2; ctx.beginPath();
      d.forEach((v, b) => { const x0 = x(p.h.edges[b]), x1 = x(p.h.edges[b + 1]); if (b === 0) ctx.moveTo(x0, y(0)); ctx.lineTo(x0, y(v)); ctx.lineTo(x1, y(v)); });
      ctx.lineTo(x(hi), y(0)); ctx.stroke(); ctx.restore();
    });
    line(ctx, padL, y(0), W - padR, y(0), AXIS);
    $("anHistLegend").innerHTML = `<span><i style="background:rgba(148,180,190,0.45)"></i>all ${sel.length} selected (pooled)</span>` + hs.map(p => `<span><i style="background:${COLORS[p.a]}"></i>${esc(short(p.a))} · median ${fmtX(p.med)}</span>`).join("");
    const pooled = [...series.all].sort((a, b) => a - b);
    const skew = (S.quantile(pooled, 0.75) - S.quantile(pooled, 0.5)) - (S.quantile(pooled, 0.5) - S.quantile(pooled, 0.25));
    $("anHistRead").innerHTML = `${series.all.length.toLocaleString()} final errors pooled over the selection. Outlines show the best-, two middle- and worst-placed algorithms by median. The pooled distribution is ${Math.abs(skew) < 0.05 * (hi - lo) ? "roughly symmetric" : skew > 0 ? "right-skewed (a long tail of poor runs)" : "left-skewed (a long tail of very good runs)"}${countModes(da) > 1 ? " and multimodal — typically a group that solves the problem to the numerical floor and a group trapped in a local basin" : ""}.`;
  }
  function countModes(d) {
    let m = 0;
    const thr = Math.max(...d) * 0.15;
    for (let i = 0; i < d.length; i++) if (d[i] > thr && (i === 0 || d[i] >= d[i - 1]) && (i === d.length - 1 || d[i] > d[i + 1])) m++;
    return m;
  }

  // ------------------------------------------------------------------ 4. radar chart
  const RADAR_METRICS = [
    { key: "best", label: "Best" }, { key: "mean", label: "Mean" }, { key: "worst", label: "Worst" },
    { key: "std", label: "SD" }, { key: "ms", label: "Runtime" }
  ];
  function radarScores() {
    // per problem and metric: min–max normalise log10(value) over all algorithms, score = 1 − normalised (bigger = better)
    const blocks = problems();
    const score = {};
    ALL.forEach(a => { score[a] = RADAR_METRICS.map(() => 0); });
    for (const { D, f } of blocks) {
      RADAR_METRICS.forEach((m, mi) => {
        const val = (a) => {
          const r = R(D, f, a);
          if (m.key === "ms") return Math.log10(Math.max(0.01, S.quantile([...r.ms].sort((p, q) => p - q), 0.5)));
          return L10(r[m.key]);
        };
        const vs = ALL.map(val), mn = Math.min(...vs), mx = Math.max(...vs), sp = mx - mn;
        ALL.forEach((a, i) => { score[a][mi] += sp > 1e-12 ? 1 - (vs[i] - mn) / sp : 1; });
      });
    }
    ALL.forEach(a => { score[a] = score[a].map(v => v / blocks.length); });
    return score;
  }
  function drawRadar() {
    const fr = rankSelected(st.algos);
    const order = st.algos.map((a, i) => i).sort((x, y) => fr.meanRanks[x] - fr.meanRanks[y]).map(i => st.algos[i]);
    const show = order.slice(0, Math.min(st.radarN, order.length));
    const sc = radarScores();
    const canvas = $("anRadar");
    const { ctx, W, H } = setup(canvas, (w) => Math.max(300, Math.min(400, w * 0.78)));
    const cx = W / 2, cy = H / 2 + 6, Rr = Math.min(W, H) / 2 - 48, n = RADAR_METRICS.length;
    const ang = (i) => -Math.PI / 2 + (2 * Math.PI * i) / n;
    for (let g = 1; g <= 5; g++) {
      ctx.beginPath();
      for (let i = 0; i <= n; i++) { const a = ang(i % n), rr = (Rr * g) / 5; ctx[i ? "lineTo" : "moveTo"](cx + rr * Math.cos(a), cy + rr * Math.sin(a)); }
      ctx.strokeStyle = GRIDC; ctx.lineWidth = 1; ctx.stroke();
      text(ctx, (g / 5).toFixed(1), cx + 4, cy - (Rr * g) / 5, { size: 9, color: MUTED, font: MONO });
    }
    RADAR_METRICS.forEach((m, i) => {
      const a = ang(i);
      line(ctx, cx, cy, cx + Rr * Math.cos(a), cy + Rr * Math.sin(a), AXIS);
      text(ctx, m.label, cx + (Rr + 20) * Math.cos(a), cy + (Rr + 16) * Math.sin(a), { size: 11.5, weight: 700, align: "center" });
    });
    show.forEach(a => {
      const v = sc[a];
      ctx.beginPath();
      v.forEach((s, i) => { const an = ang(i), rr = Rr * s; ctx[i ? "lineTo" : "moveTo"](cx + rr * Math.cos(an), cy + rr * Math.sin(an)); });
      ctx.closePath();
      ctx.fillStyle = alpha(COLORS[a], 0.12); ctx.fill();
      ctx.strokeStyle = COLORS[a]; ctx.lineWidth = 2; ctx.stroke();
      v.forEach((s, i) => { const an = ang(i), rr = Rr * s; ctx.beginPath(); ctx.arc(cx + rr * Math.cos(an), cy + rr * Math.sin(an), 2.6, 0, 2 * Math.PI); ctx.fillStyle = COLORS[a]; ctx.fill(); });
    });
    $("anRadarLegend").innerHTML = show.map(a => `<span><i style="background:${COLORS[a]}"></i>${esc(short(a))} · area ${(area(sc[a]) * 100).toFixed(0)}%</span>`).join("");
    const fastest = [...show].sort((p, q) => sc[q][4] - sc[p][4])[0];
    const robust = [...show].sort((p, q) => sc[q][3] - sc[p][3])[0];
    const balanced = [...show].sort((p, q) => area(sc[q]) - area(sc[p]))[0];
    $("anRadarRead").innerHTML = `Showing the ${show.length} best-ranked of the selected algorithms. Largest polygon (best all-round profile): <b>${esc(short(balanced))}</b>. Most consistent across runs (SD axis): ${esc(short(robust))}. Fastest wall-clock time per run: ${esc(short(fastest))}. A polygon pulled in on one axis only shows a specific weakness — for example good best-case results with a poor worst case point to unreliable convergence.`;
  }
  function area(v) {
    let s = 0;
    for (let i = 0; i < v.length; i++) s += v[i] * v[(i + 1) % v.length];
    return s / v.length; // normalised so that the full pentagon = 1
  }

  // ------------------------------------------------------------------ 5. Taylor diagram
  function drawTaylor() {
    const blocks = problems();
    const prof = (a) => blocks.map(({ D, f }) => L10(R(D, f, a).median));
    const ref = blocks.map(({ D, f }) => Math.min(...ALL.map(a => L10(R(D, f, a).median))));
    const pts = st.algos.map(a => ({ a, ...S.taylorStats(prof(a), ref) }));
    const sdRef = pts[0] ? pts[0].sdRef : 1;
    const canvas = $("anTaylor");
    const { ctx, W, H } = setup(canvas, (w) => Math.max(300, Math.min(420, w * 0.78)));
    const maxS = Math.max(1.6, ...pts.map(p => p.sdTest / sdRef)) * 1.08;
    const ox = 56, oy = H - 40, Rr = Math.min(W - ox - 26, oy - 20);
    const P = (s, r) => { const th = Math.acos(Math.max(-1, Math.min(1, r))); return [ox + (s / maxS) * Rr * Math.cos(th), oy - (s / maxS) * Rr * Math.sin(th)]; };
    // SD arcs
    for (const s of niceTicks(0, maxS, 4)) {
      if (s <= 0) continue;
      ctx.beginPath(); ctx.arc(ox, oy, (s / maxS) * Rr, -Math.PI / 2, 0); ctx.strokeStyle = Math.abs(s - 1) < 1e-9 ? "rgba(253,186,116,0.55)" : GRIDC; ctx.lineWidth = 1; ctx.stroke();
      text(ctx, s.toFixed(1), ox + (s / maxS) * Rr, oy + 12, { size: 10, align: "center", color: MUTED, font: MONO });
    }
    // correlation rays
    for (const r of [0, 0.2, 0.4, 0.6, 0.7, 0.8, 0.9, 0.95, 0.99]) {
      const [x1, y1] = P(maxS, r);
      line(ctx, ox, oy, x1, y1, GRIDC, 1, [3, 4]);
      text(ctx, r.toFixed(2).replace(/0$/, ""), x1 + 6 * Math.cos(Math.acos(r)), y1 - 6 * Math.sin(Math.acos(r)), { size: 9.5, color: MUTED, align: "left", font: MONO });
    }
    text(ctx, "correlation with the virtual-best profile", ox + Rr * 0.72, oy - Rr * 0.98, { size: 10.5, color: MUTED, align: "center" });
    line(ctx, ox, oy, ox + Rr, oy, AXIS); line(ctx, ox, oy, ox, oy - Rr, AXIS);
    text(ctx, "normalised SD (σ / σ_ref)", ox + Rr / 2, oy + 28, { size: 10.5, color: MUTED, align: "center" });
    // centred RMSD contours around the reference point
    const [rx, ry] = P(1, 1);
    ctx.save();
    ctx.beginPath(); ctx.arc(ox, oy, Rr, -Math.PI / 2, 0); ctx.lineTo(ox, oy); ctx.closePath(); ctx.clip();
    for (const c of [0.25, 0.5, 0.75, 1.0, 1.25]) {
      ctx.beginPath(); ctx.arc(rx, ry, (c / maxS) * Rr, Math.PI, 2 * Math.PI); ctx.arc(rx, ry, (c / maxS) * Rr, 0, Math.PI);
      ctx.strokeStyle = "rgba(110,231,183,0.28)"; ctx.setLineDash([2, 3]); ctx.lineWidth = 1; ctx.stroke();
      text(ctx, c.toFixed(2), rx - (c / maxS) * Rr * 0.71, ry - (c / maxS) * Rr * 0.71, { size: 9, color: "rgba(110,231,183,0.75)", font: MONO });
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(rx, ry, 6, 0, 2 * Math.PI); ctx.fillStyle = "#fdba74"; ctx.fill();
    text(ctx, "virtual best", rx + 8, ry + 12, { size: 10.5, color: "#fdba74", weight: 700 });
    pts.forEach(p => {
      const [x, y] = P(p.sdTest / sdRef, p.r);
      ctx.beginPath(); ctx.arc(x, y, 5, 0, 2 * Math.PI); ctx.fillStyle = COLORS[p.a]; ctx.fill();
      ctx.strokeStyle = "#0b141a"; ctx.lineWidth = 1; ctx.stroke();
      text(ctx, short(p.a), x + 7, y - 7, { size: 10, color: COLORS[p.a], weight: 600 });
    });
    const byDist = [...pts].sort((a, b) => a.crmsd - b.crmsd);
    const byBias = [...pts].sort((a, b) => a.bias - b.bias);
    $("anTaylorTable").innerHTML = `<table class="an-mini"><thead><tr><th></th><th>r</th><th>σ/σ<sub>ref</sub></th><th>CRMSD/σ<sub>ref</sub></th><th>bias (decades)</th></tr></thead><tbody>${byDist.slice(0, 8).map(p => `<tr><td><i style="background:${COLORS[p.a]}"></i>${esc(short(p.a))}</td><td>${p.r.toFixed(3)}</td><td>${(p.sdTest / sdRef).toFixed(2)}</td><td>${(p.crmsd / sdRef).toFixed(2)}</td><td>${p.bias.toFixed(2)}</td></tr>`).join("")}</tbody></table>`;
    $("anTaylorRead").innerHTML = `The reference is the virtual best solver: for each of the ${blocks.length} problems, the lowest median log error reached by any of the ${ALL.length} optimizers. Closest to it in pattern (smallest centred RMSD): <b>${esc(short(byDist[0].a))}</b>. Smallest mean gap to the reference (bias column, not visible in the diagram): <b>${esc(short(byBias[0].a))}</b>, ${byBias[0].bias.toFixed(2)} decades above it on average. Centred statistics ignore that offset, so read the diagram together with the table.`;
  }

  // ------------------------------------------------------------------ 6. exploration vs exploitation
  function meanXpl(a) {
    const blocks = problems();
    const g = REF.grid + 1;
    const out = new Array(g).fill(0);
    let n = 0;
    for (const { D, f } of blocks) { const c = R(D, f, a).xpl; if (!c) continue; c.forEach((v, i) => { out[i] += v; }); n++; }
    return n ? out.map(v => v / n) : null;
  }
  function drawXpl() {
    const a = st.xplAlgo && st.algos.includes(st.xplAlgo) ? st.xplAlgo : st.algos[0];
    st.xplAlgo = a;
    const curve = meanXpl(a);
    const c1 = $("anXplArea");
    const { ctx, W, H } = setup(c1, (w) => Math.max(220, Math.min(280, w * 0.5)));
    const padL = 44, padR = 12, top = 14, bot = 40;
    const x = (i) => padL + (i / REF.grid) * (W - padL - padR), y = (v) => top + (1 - v / 100) * (H - top - bot);
    if (!curve) { text(ctx, "No XPL data in the bundled results — regenerate them with tools/hd-benchmark.mjs.", 20, H / 2, { color: MUTED }); return; }
    ctx.beginPath(); ctx.moveTo(x(0), y(0)); curve.forEach((v, i) => ctx.lineTo(x(i), y(v))); ctx.lineTo(x(REF.grid), y(0)); ctx.closePath();
    ctx.fillStyle = "rgba(45,212,191,0.55)"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x(0), y(100)); curve.forEach((v, i) => ctx.lineTo(x(i), y(v))); ctx.lineTo(x(REF.grid), y(100)); ctx.closePath();
    ctx.fillStyle = "rgba(251,146,60,0.45)"; ctx.fill();
    ctx.beginPath(); curve.forEach((v, i) => ctx[i ? "lineTo" : "moveTo"](x(i), y(v))); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6; ctx.stroke();
    for (const t of [0, 25, 50, 75, 100]) { line(ctx, padL, y(t), W - padR, y(t), GRIDC); text(ctx, t + "%", padL - 6, y(t), { size: 10, align: "right", color: MUTED, font: MONO }); }
    for (const t of [0, 0.25, 0.5, 0.75, 1]) text(ctx, `${Math.round(t * 100)}%`, x(t * REF.grid), H - bot + 12, { size: 10, align: "center", color: MUTED, font: MONO });
    text(ctx, "share of the evaluation budget used", padL, H - 12, { size: 10.5, color: MUTED });
    text(ctx, "XPL% exploration", padL + 8, y(8), { size: 11, weight: 700, color: "#0b141a" });
    text(ctx, "XPT% exploitation", W - padR - 8, y(92), { size: 11, weight: 700, color: "#0b141a", align: "right" });
    // bars: time-averaged XPL% for all selected algorithms
    const rows = st.algos.map(id => { const c = meanXpl(id); return { id, v: c ? c.reduce((s, z) => s + z, 0) / c.length : 0, half: c ? c.findIndex(z => z < 50) / REF.grid : 0 }; }).sort((p, q) => q.v - p.v);
    const c2 = $("anXplBars");
    const rowH = 17;
    const g = setup(c2, 22 + rowH * rows.length);
    const bx = (v) => 70 + (v / 100) * (g.W - 70 - 46);
    rows.forEach((r, i) => {
      const yy = 10 + i * rowH;
      text(g.ctx, short(r.id), 64, yy + 6, { size: 10.5, align: "right", weight: r.id === a ? 800 : 500, color: r.id === a ? "#fff" : INK });
      g.ctx.fillStyle = "rgba(45,212,191,0.75)"; g.ctx.fillRect(bx(0), yy, bx(r.v) - bx(0), 12);
      g.ctx.fillStyle = "rgba(251,146,60,0.55)"; g.ctx.fillRect(bx(r.v), yy, bx(100) - bx(r.v), 12);
      text(g.ctx, `${r.v.toFixed(0)} : ${(100 - r.v).toFixed(0)}`, g.W - 4, yy + 6, { size: 10, align: "right", color: MUTED, font: MONO });
    });
    c2.onclick = (e) => { const i = Math.floor((e.offsetY - 10) / rowH); if (rows[i]) { st.xplAlgo = rows[i].id; $("anXplAlgo").value = rows[i].id; drawXpl(); } };
    const avg = curve.reduce((s, z) => s + z, 0) / curve.length;
    const cross = curve.findIndex(z => z < 50);
    $("anXplRead").innerHTML = `<b>${esc(short(a))}</b> spends on average ${avg.toFixed(0)}% of the run exploring and ${(100 - avg).toFixed(0)}% exploiting (averaged over ${problems().length} problems)${cross > 0 ? `; diversity falls below half its maximum after ${Math.round((cross / REF.grid) * 100)}% of the budget` : cross === 0 ? "; diversity collapses almost immediately" : "; diversity never falls below half its maximum"}. Most algorithms are XPT-dominated by the end; a very early collapse suggests premature convergence, a high XPL% to the end suggests the population never settles.`;
  }

  // ------------------------------------------------------------------ 7. Pareto fronts
  function drawPareto() {
    const algos = st.algos;
    const fr = rankSelected(algos);
    const blocks = problems();
    const xs = algos.map(a => {
      if (st.paretoMode === "cost") return S.quantile(blocks.map(({ D, f }) => S.quantile([...R(D, f, a).ms].sort((p, q) => p - q), 0.5)).sort((p, q) => p - q), 0.5);
      return blocks.reduce((s, { D, f }) => { const v = R(D, f, a).errs.map(L10); const m = v.reduce((p, q) => p + q, 0) / v.length; return s + Math.sqrt(v.reduce((p, q) => p + (q - m) ** 2, 0) / v.length); }, 0) / blocks.length;
    });
    const pts = algos.map((a, i) => [st.paretoMode === "cost" ? Math.log10(Math.max(0.01, xs[i])) : xs[i], fr.meanRanks[i]]);
    const front = S.paretoFront(pts).sort((i, j) => pts[i][0] - pts[j][0]);
    const canvas = $("anPareto");
    const { ctx, W, H } = setup(canvas, (w) => Math.max(280, Math.min(380, w * 0.62)));
    const padL = 48, padR = 16, top = 16, bot = 44;
    let x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0]));
    const y0 = 1, y1 = Math.max(2, ...pts.map(p => p[1]));
    const dx = (x1 - x0) * 0.08 || 0.5; x0 -= dx; x1 += dx;
    const X = (v) => padL + ((v - x0) / (x1 - x0)) * (W - padL - padR), Y = (v) => top + ((v - y0) / (y1 - y0 || 1)) * (H - top - bot);
    for (const t of niceTicks(y0, y1, 5)) { line(ctx, padL, Y(t), W - padR, Y(t), GRIDC); text(ctx, t.toFixed(0), padL - 6, Y(t), { size: 10, align: "right", color: MUTED, font: MONO }); }
    for (const t of niceTicks(x0, x1, 6)) { line(ctx, X(t), top, X(t), H - bot, GRIDC); text(ctx, st.paretoMode === "cost" ? fmtMs(Math.pow(10, t)) : t.toFixed(2), X(t), H - bot + 12, { size: 10, align: "center", color: MUTED, font: MONO }); }
    text(ctx, st.paretoMode === "cost" ? "median wall-clock time per run (log scale) →  cheaper on the left" : "mean SD of log₁₀ error across runs →  more consistent on the left", padL, H - 12, { size: 10.5, color: MUTED });
    text(ctx, "mean rank ↓ better", padL + 4, top + 2, { size: 10, color: MUTED, base: "top" });
    // dominated region shading and the front as a staircase
    ctx.save(); ctx.fillStyle = "rgba(45,212,191,0.07)"; ctx.beginPath();
    ctx.moveTo(X(pts[front[0]][0]), Y(y1));
    front.forEach((i, k) => { const [px, py] = pts[i]; ctx.lineTo(X(px), Y(py)); if (k + 1 < front.length) ctx.lineTo(X(pts[front[k + 1]][0]), Y(py)); });
    ctx.lineTo(X(x1), Y(pts[front[front.length - 1]][1])); ctx.lineTo(X(x1), Y(y1)); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.save(); ctx.strokeStyle = "#5eead4"; ctx.lineWidth = 2; ctx.beginPath();
    front.forEach((i, k) => { const [px, py] = pts[i]; if (k === 0) ctx.moveTo(X(px), Y(py)); else { ctx.lineTo(X(px), Y(pts[front[k - 1]][1])); ctx.lineTo(X(px), Y(py)); } });
    ctx.stroke(); ctx.restore();
    pts.forEach((p, i) => {
      const on = front.includes(i), a = algos[i];
      ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), on ? 6 : 4, 0, 2 * Math.PI);
      ctx.fillStyle = on ? COLORS[a] : alpha(COLORS[a], 0.55); ctx.fill();
      if (on) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke(); }
      text(ctx, short(a), X(p[0]) + 7, Y(p[1]) - 7, { size: on ? 11 : 9.5, weight: on ? 700 : 400, color: on ? "#fff" : MUTED });
    });
    $("anParetoRead").innerHTML = `${front.length} of ${algos.length} selected algorithms are Pareto-optimal (no other selected algorithm is at least as good on both axes and strictly better on one): <b>${front.map(i => esc(short(algos[i]))).join(", ")}</b>. ${st.paretoMode === "cost"
      ? "Moving along the front trades accuracy for speed; every algorithm off the front is beaten by a front member that is both faster and better ranked. Runtimes are wall-clock measurements on the machine that produced the reference results and include each algorithm's bookkeeping (e.g. O(N²) neighbour searches), which matters when evaluations are cheap; for expensive objectives the equal evaluation budget makes cost almost identical."
      : "Moving along the front trades average accuracy for consistency across seeds; an algorithm far to the right gives very different results from run to run."}`;
  }
  const fmtMs = (v) => (v >= 1000 ? (v / 1000).toFixed(v >= 1e4 ? 0 : 1) + " s" : v >= 10 ? v.toFixed(0) + " ms" : v.toFixed(1) + " ms");

  // ------------------------------------------------------------------ 8. sensitivity surfaces
  function drawSens() {
    const info = SENS && SENS.algorithms[st.sensAlgo];
    const canvas = $("anSens");
    if (!info) { const { ctx, H } = setup(canvas, 260); text(ctx, "No sensitivity results bundled — run node tools/sensitivity.mjs.", 20, H / 2, { color: MUTED }); return; }
    const Z = info.surfaces[st.sensFn].map(row => row.map(c => c[0]));
    const nx = info.xs.length, ny = info.ys.length;
    const flat = Z.flat(), zmin = Math.min(...flat), zmax = Math.max(...flat), zs = zmax - zmin || 1;
    const tz = (z) => (z - zmin) / zs;
    const fmtV = (v) => (Math.abs(v) >= 100 || Number.isInteger(v) ? String(v) : Number(v.toPrecision(3)).toString());
    if (st.sensView === "contour") {
      const { ctx, W, H } = setup(canvas, (w) => Math.max(300, Math.min(420, w * 0.66)));
      const padL = 64, padR = 70, top = 16, bot = 48;
      const cw = (W - padL - padR) / nx, ch = (H - top - bot) / ny;
      // bilinear-upsampled heat map
      const up = 6;
      const bil = (u, v) => {
        u = Math.max(0, Math.min(nx - 1, u)); v = Math.max(0, Math.min(ny - 1, v));
        const i0 = Math.min(nx - 2, Math.floor(u)), j0 = Math.min(ny - 2, Math.floor(v)), fu = u - i0, fv = v - j0;
        return Z[j0][i0] * (1 - fu) * (1 - fv) + Z[j0][i0 + 1] * fu * (1 - fv) + Z[j0 + 1][i0] * (1 - fu) * fv + Z[j0 + 1][i0 + 1] * fu * fv;
      };
      for (let j = 0; j < ny * up; j++) for (let i = 0; i < nx * up; i++) {
        const u = (i + 0.5) / up - 0.5, v = (j + 0.5) / up - 0.5;
        ctx.fillStyle = cmap(tz(bil(u, v)));
        ctx.fillRect(padL + (i * cw) / up, top + ((ny * up - 1 - j) * ch) / up, cw / up + 0.6, ch / up + 0.6);
      }
      // iso-lines by marching squares on the cell-centre grid
      const P = (u, v) => [padL + cw / 2 + u * cw, top + ch / 2 + (ny - 1 - v) * ch];
      for (const lvl of niceTicks(zmin, zmax, 7)) {
        ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1; ctx.beginPath();
        for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
          const c = [Z[j][i], Z[j][i + 1], Z[j + 1][i + 1], Z[j + 1][i]];
          const corners = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
          const cuts = [];
          for (let e = 0; e < 4; e++) {
            const a = c[e], b = c[(e + 1) % 4];
            if ((a - lvl) * (b - lvl) < 0) { const t = (lvl - a) / (b - a); const [u0, v0] = corners[e], [u1, v1] = corners[(e + 1) % 4]; cuts.push(P(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t)); }
          }
          for (let q = 0; q + 1 < cuts.length; q += 2) { ctx.moveTo(...cuts[q]); ctx.lineTo(...cuts[q + 1]); }
        }
        ctx.stroke(); ctx.restore();
      }
      info.xs.forEach((v, i) => text(ctx, fmtV(v), padL + cw * (i + 0.5), H - bot + 12, { size: 10, align: "center", color: MUTED, font: MONO }));
      info.ys.forEach((v, j) => text(ctx, fmtV(v), padL - 6, top + ch * (ny - 1 - j + 0.5), { size: 10, align: "right", color: MUTED, font: MONO }));
      text(ctx, info.labels[0] + (info.log[0] ? " (log-spaced)" : ""), padL + (W - padL - padR) / 2, H - 14, { size: 11, align: "center", color: INK, weight: 600 });
      text(ctx, info.labels[1] + (info.log[1] ? " (log-spaced)" : ""), 14, top + (H - top - bot) / 2, { size: 11, align: "center", color: INK, weight: 600, rot: -Math.PI / 2 });
      // default and best cells
      const near = (arr, v) => arr.reduce((b, x, i) => (Math.abs(x - v) < Math.abs(arr[b] - v) ? i : b), 0);
      const di = near(info.xs, info.defaults[0]), dj = near(info.ys, info.defaults[1]);
      let bi = 0, bj = 0;
      Z.forEach((row, j) => row.forEach((z, i) => { if (z < Z[bj][bi]) { bi = i; bj = j; } }));
      const [dxp, dyp] = P(di, dj), [bxp, byp] = P(bi, bj);
      star(ctx, dxp, dyp, 8, "#ffffff");
      ctx.beginPath(); ctx.arc(bxp, byp, 8, 0, 2 * Math.PI); ctx.strokeStyle = "#ff4d6d"; ctx.lineWidth = 2.5; ctx.stroke();
      colorbar(ctx, W - padR + 18, top, 14, H - top - bot, zmin, zmax);
      sensRead(info, Z, bi, bj, di, dj, zmin, zmax);
    } else {
      const { ctx, W, H } = setup(canvas, (w) => Math.max(320, Math.min(460, w * 0.5)));
      const cy = Math.cos(st.rotY), sy = Math.sin(st.rotY), cx = Math.cos(st.rotX), sx = Math.sin(st.rotX);
      const sc = Math.min(W * 0.3, H * 0.42);
      const proj = (u, v, z) => {
        // u, v in [-1, 1] on the floor; z in [0, 1] is height (low error = low surface).
        // Yaw by rotY about the vertical axis, then view from an elevation of rotX.
        const Zz = z * 1.1 - 0.55;
        const x1 = u * cy - v * sy, y1 = u * sy + v * cy;
        return [W / 2 + x1 * sc, H / 2 + 10 + (y1 * sx - Zz * cx) * sc, y1 * cx + Zz * sx];
      };
      const uu = (i) => (i / (nx - 1)) * 2 - 1, vv = (j) => (j / (ny - 1)) * 2 - 1;
      const quads = [];
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const cs = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => proj(uu(a), vv(b), tz(Z[b][a])));
        const zm = (Z[j][i] + Z[j][i + 1] + Z[j + 1][i] + Z[j + 1][i + 1]) / 4;
        quads.push({ cs, depth: cs.reduce((s, c) => s + c[2], 0) / 4, z: zm });
      }
      // floor grid and axes
      const fl = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => proj(a, b, 0));
      ctx.beginPath(); fl.forEach((p, k) => ctx[k ? "lineTo" : "moveTo"](p[0], p[1])); ctx.closePath(); ctx.fillStyle = "rgba(255,255,255,0.03)"; ctx.fill(); ctx.strokeStyle = GRIDC; ctx.stroke();
      quads.sort((a, b) => a.depth - b.depth).forEach(q => {
        ctx.beginPath(); q.cs.forEach((p, k) => ctx[k ? "lineTo" : "moveTo"](p[0], p[1])); ctx.closePath();
        ctx.fillStyle = cmap(tz(q.z)); ctx.fill(); ctx.strokeStyle = "rgba(10,20,26,0.55)"; ctx.lineWidth = 0.8; ctx.stroke();
      });
      // put tick labels on the two floor edges nearest to the viewer
      const ve = proj(0, 1, 0)[2] > proj(0, -1, 0)[2] ? 1 : -1, ue = proj(1, 0, 0)[2] > proj(-1, 0, 0)[2] ? 1 : -1;
      info.xs.forEach((v, i) => { const q = proj(uu(i), ve * 1.12, 0); text(ctx, fmtV(v), q[0], q[1], { size: 9.5, color: MUTED, align: "center", font: MONO }); });
      info.ys.forEach((v, j) => { const q = proj(ue * 1.12, vv(j), 0); text(ctx, fmtV(v), q[0], q[1], { size: 9.5, color: MUTED, align: "center", font: MONO }); });
      const lx = proj(0, ve * 1.32, 0), ly = proj(ue * 1.36, 0, 0);
      text(ctx, info.labels[0], lx[0], lx[1], { size: 10.5, color: INK, align: "center", weight: 600 });
      text(ctx, info.labels[1], ly[0], ly[1], { size: 10.5, color: INK, align: "center", weight: 600 });
      text(ctx, "drag to rotate · height and colour = median log₁₀ error", 12, H - 12, { size: 10.5, color: MUTED });
      colorbar(ctx, W - 40, 20, 14, H - 70, zmin, zmax);
      let bi = 0, bj = 0;
      Z.forEach((row, j) => row.forEach((z, i) => { if (z < Z[bj][bi]) { bi = i; bj = j; } }));
      const near = (arr, v) => arr.reduce((b, x, i) => (Math.abs(x - v) < Math.abs(arr[b] - v) ? i : b), 0);
      sensRead(info, Z, bi, bj, near(info.xs, info.defaults[0]), near(info.ys, info.defaults[1]), zmin, zmax);
    }
  }
  function star(ctx, x, y, r, c) {
    ctx.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r; ctx[k ? "lineTo" : "moveTo"](x + rr * Math.cos(a), y + rr * Math.sin(a)); }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = "#0b141a"; ctx.lineWidth = 1; ctx.stroke();
  }
  function colorbar(ctx, x, y, w, h, zmin, zmax) {
    for (let k = 0; k < h; k++) { ctx.fillStyle = cmap(1 - k / h); ctx.fillRect(x, y + k, w, 1.2); }
    ctx.strokeStyle = AXIS; ctx.strokeRect(x, y, w, h);
    for (const t of niceTicks(zmin, zmax, 5)) text(ctx, expLabel(t), x + w + 4, y + h * (1 - (t - zmin) / (zmax - zmin || 1)), { size: 9.5, color: MUTED, font: MONO });
  }
  function sensRead(info, Z, bi, bj, di, dj, zmin, zmax) {
    const zDef = Z[dj][di], zBest = Z[bj][bi];
    // which axis matters more: average range along x (rows) vs along y (columns)
    const rx = Z.reduce((s, row) => s + (Math.max(...row) - Math.min(...row)), 0) / Z.length;
    const ry = Z[0].map((_, i) => Z.map(r => r[i])).reduce((s, col) => s + (Math.max(...col) - Math.min(...col)), 0) / Z[0].length;
    const flatShare = Z.flat().filter(z => z - zBest < 0.5).length / Z.flat().length;
    $("anSensRead").innerHTML = `${esc(info.name)} on ${esc(SENS.functions.includes(st.sensFn) ? REF.functions[st.sensFn].name : st.sensFn)}, D = ${SENS.protocol.D}, ${SENS.protocol.runs} runs per cell, ${esc(SENS.protocol.budget)}. Best cell (red ring): ${esc(info.labels[0])} = ${info.xs[bi]}, ${esc(info.labels[1])} = ${info.ys[bj]} with median error ${expLabel(zBest)}; the engine's default (white star) gives ${expLabel(zDef)}, ${(zDef - zBest).toFixed(2)} decades worse. Across the grid the median error spans ${(zmax - zmin).toFixed(1)} decades; changing <b>${rx >= ry ? esc(info.labels[0]) : esc(info.labels[1])}</b> moves the result more (mean range ${Math.max(rx, ry).toFixed(2)} vs ${Math.min(rx, ry).toFixed(2)} decades). ${Math.round(flatShare * 100)}% of the settings are within half a decade of the best, ${flatShare > 0.4 ? "so the algorithm is fairly robust to these two parameters" : "so careful tuning matters for this algorithm"}.`;
  }

  // ------------------------------------------------------------------ wiring
  const PRESETS = {
    top10: () => { const fr = rankSelectedAll(); return fr.slice(0, 10); },
    recent: () => SIM.ALGO_LIST.filter(a => a.kind === "Recent" || a.kind === "Variant").map(a => a.id),
    classic: () => SIM.ALGO_LIST.filter(a => a.kind === "Classic").map(a => a.id).concat(["pso", "de"]),
    all: () => ALL.slice()
  };
  function rankSelectedAll() {
    const fr = rankSelected(ALL);
    return ALL.map((a, i) => i).sort((x, y) => fr.meanRanks[x] - fr.meanRanks[y]).map(i => ALL[i]);
  }
  function drawAll() {
    if (st.algos.length < 2) { $("anSelNote").textContent = "Select at least two algorithms."; return; }
    $("anSelNote").textContent = `${st.algos.length} selected · ${problems().length} problems (${st.scope.split("+").map(d => "D = " + d).join(" and ")} × ${FNS.length} functions)`;
    const xa = $("anXplAlgo");
    xa.innerHTML = st.algos.map(a => `<option value="${a}">${esc(short(a))}</option>`).join("");
    if (!st.algos.includes(st.xplAlgo)) st.xplAlgo = st.algos[0];
    xa.value = st.xplAlgo;
    for (const fn of [drawCD, drawBox, drawHist, drawRadar, drawTaylor, drawXpl, drawPareto, drawSens]) {
      try { fn(); } catch (e) { console.error(e); }
    }
    document.dispatchEvent(new CustomEvent("bioopt:selection", { detail: { algos: st.algos.slice(), scope: st.scope } }));
  }
  function renderChips() {
    $("anAlgoChips").innerHTML = SIM.ALGO_LIST.map(a => `<button type="button" class="an-chip ${st.algos.includes(a.id) ? "on" : ""}" data-id="${a.id}" style="--c:${COLORS[a.id]}"><i></i>${esc(short(a.id))}</button>`).join("");
  }
  function init() {
    if (!$("analytics")) return;
    if (!REF) { $("anBody").innerHTML = `<p class="hd-note">No reference benchmark bundled — run <code>node tools/hd-benchmark.mjs</code>.</p>`; return; }
    st.algos = PRESETS.top10().concat(["pso", "de"].filter(b => !PRESETS.top10().includes(b)));
    // scope
    const sc = $("anScope");
    if (DIMS.length > 1) sc.add(new Option(`Pooled: ${DIMS.map(d => "D = " + d).join(" + ")}`, DIMS.join("+")));
    DIMS.forEach(D => sc.add(new Option(`D = ${D} only`, D)));
    sc.value = st.scope;
    sc.onchange = () => { st.scope = sc.value; drawAll(); };
    // function + dimension for per-function views
    const fs = $("anFn"), fd = $("anFnD");
    FNS.forEach(f => fs.add(new Option(REF.functions[f].name, f)));
    DIMS.forEach(D => fd.add(new Option(`D = ${D}`, D)));
    fs.value = st.fn; fd.value = st.fnD;
    fs.onchange = () => { st.fn = fs.value; drawBox(); drawHist(); };
    fd.onchange = () => { st.fnD = fd.value; drawBox(); drawHist(); };
    renderChips();
    $("anAlgoChips").onclick = (e) => {
      const b = e.target.closest(".an-chip");
      if (!b) return;
      const id = b.dataset.id;
      st.algos = st.algos.includes(id) ? st.algos.filter(x => x !== id) : st.algos.concat([id]);
      b.classList.toggle("on");
      drawAll();
    };
    $("anPresets").onclick = (e) => {
      const p = e.target.dataset.preset;
      if (!p || !PRESETS[p]) return;
      st.algos = PRESETS[p]();
      renderChips(); drawAll();
    };
    $("anHistMode").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; st.histMode = b.dataset.mode; seg($("anHistMode"), b); drawHist(); };
    $("anParetoMode").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; st.paretoMode = b.dataset.mode; seg($("anParetoMode"), b); drawPareto(); };
    $("anRadarN").onchange = (e) => { st.radarN = +e.target.value; drawRadar(); };
    $("anXplAlgo").onchange = (e) => { st.xplAlgo = e.target.value; drawXpl(); };
    // sensitivity controls
    const sa = $("anSensAlgo"), sf = $("anSensFn");
    if (SENS) {
      Object.keys(SENS.algorithms).forEach(a => sa.add(new Option(SENS.algorithms[a].name, a)));
      SENS.functions.forEach(f => sf.add(new Option(REF.functions[f] ? REF.functions[f].name : f, f)));
      sa.value = st.sensAlgo; sf.value = st.sensFn;
    }
    sa.onchange = () => { st.sensAlgo = sa.value; drawSens(); };
    sf.onchange = () => { st.sensFn = sf.value; drawSens(); };
    $("anSensView").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; st.sensView = b.dataset.view; seg($("anSensView"), b); drawSens(); };
    const sc3 = $("anSens");
    let drag = null;
    sc3.addEventListener("pointerdown", (e) => { if (st.sensView !== "surface") return; drag = { x: e.clientX, y: e.clientY, ry: st.rotY, rx: st.rotX }; sc3.setPointerCapture(e.pointerId); });
    sc3.addEventListener("pointermove", (e) => { if (!drag) return; st.rotY = drag.ry + (e.clientX - drag.x) * 0.01; st.rotX = Math.max(0.05, Math.min(1.45, drag.rx + (e.clientY - drag.y) * 0.01)); drawSens(); });
    sc3.addEventListener("pointerup", () => { drag = null; });
    $("anMeta").textContent = `Reference results generated ${REF.generated} · ${REF.protocol.runs} runs · ${REF.protocol.factor} × D evaluations · N = ${REF.protocol.popSize}` + (SENS ? ` · sensitivity sweeps generated ${SENS.generated}` : "");
    // draw lazily when the section first scrolls into view
    const io = new IntersectionObserver((ents) => { if (ents.some(x => x.isIntersecting)) { drawAll(); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe($("analytics"));
    let rz;
    global.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(drawAll, 150); });
  }
  function seg(root, b) { root.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b)); }

  global.BioOptAnalytics = { init, drawAll, selection: () => ({ algos: st.algos.slice(), scope: st.scope }),
    util: { setup, text, line, niceTicks, expLabel, COLORS, alpha, cmap, short, esc, INK, MUTED, GRIDC, AXIS, FONT, MONO } };
  document.addEventListener("DOMContentLoaded", init);
})(window);
