/**
 * BioOpt Atlas — High-dimensional benchmark UI.
 * Reference results (js/hd-results.js, produced by tools/hd-benchmark.mjs) and an in-browser
 * runner that uses exactly the same engine, problems and equal-evaluation protocol.
 */
(function (global) {
  "use strict";
  const SIM = global.BioOptSim;
  const STATS = global.BioOptStats;
  const GRID = 40;

  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SHORTN = { de: "DE", pso: "PSO", po_puma: "PO", parrot: "Parrot", artpo: "ArtPO", choa: "ChOA", coyote: "COA", beluga: "Beluga", aoa_arch: "AOA" };
  const short = (id) => SHORTN[id] || id.toUpperCase();
  const fmt = (v) => (!isFinite(v) ? "—" : v === 0 || Math.abs(v) < 1e-12 ? "0" : Math.abs(v) < 1e-2 || Math.abs(v) >= 1e4 ? v.toExponential(2) : v.toPrecision(3));
  const fmtFE = (v) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(v >= 1e4 ? 0 : 1)}k` : String(Math.round(v)));

  function palette(ids) {
    const out = {};
    const rec = ids.filter(i => i !== "pso" && i !== "de");
    rec.forEach((id, k) => {
      const h = Math.round((k * 360) / Math.max(1, rec.length) + 12) % 360;
      const l = k % 2 ? 66 : 56;
      out[id] = hslHex(h, 72, l);
    });
    out.pso = "#e5e7eb"; out.de = "#9ca3af";
    return out;
  }
  function hslHex(h, s, l) {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
    return "#" + [f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, "0")).join("");
  }

  /** payload: { D, fns, algos, stats: {fn: {algo: {mean,std,median,errs,curve}}}, maxFE, meta } */
  function renderResults(body, payload, fnSelect) {
    const { fns, algos, stats } = payload;
    const table = fns.map(f => algos.map(a => stats[f][a].mean));
    const fr = algos.length > 1 && fns.length > 1 ? STATS.friedman(table) : null;
    const meanRanks = fr ? fr.meanRanks : algos.map(() => 1);
    const order = algos.map((a, i) => i).sort((x, y) => meanRanks[x] - meanRanks[y]);
    const cols = palette(SIM.ALGO_LIST.map(a => a.id));
    const maxRank = Math.max(...meanRanks);

    const bars = order.map((i, pos) => {
      const a = algos[i];
      const w = (meanRanks[i] / Math.max(1, maxRank)) * 100;
      return `<div class="rk-row"><span class="rk-pos">${pos + 1}</span><span class="rk-name"><i style="background:${cols[a]}"></i>${esc(short(a))}</span><span class="rk-bar"><b style="width:${w.toFixed(1)}%;background:${cols[a]}"></b></span><span class="rk-val">${meanRanks[i].toFixed(2)}</span></div>`;
    }).join("");

    const head = `<tr><th>Function</th>${order.map(i => `<th><i class="sw" style="background:${cols[algos[i]]}"></i>${esc(short(algos[i]))}</th>`).join("")}</tr>`;
    const rows = fns.map((f, fi) => {
      const { ranks } = STATS.rank(table[fi]);
      const meta = SIM.HD_FUNCTIONS[f];
      return `<tr><td class="fn-cell"><strong>${esc(meta.name)}</strong><small>${esc(meta.kind)}</small></td>${order.map(i => {
        const s = stats[f][algos[i]];
        const r = ranks[i];
        const tone = (r - 1) / Math.max(1, algos.length - 1);
        const bg = `rgba(${Math.round(45 + 200 * tone)},${Math.round(212 - 120 * tone)},${Math.round(191 - 90 * tone)},${(0.22 - 0.12 * Math.abs(tone - 0.5)).toFixed(3)})`;
        return `<td style="background:${bg}" class="${r === 1 ? "is-best" : ""}" title="median ${fmt(s.median)} · best ${fmt(s.best)} · worst ${fmt(s.worst)}">${fmt(s.mean)}<small>± ${fmt(s.std)}</small></td>`;
      }).join("")}</tr>`;
    }).join("");
    const rankRow = `<tr class="rank-row"><td><strong>Mean rank</strong><small>Friedman, lower is better</small></td>${order.map(i => `<td>${meanRanks[i].toFixed(2)}</td>`).join("")}</tr>`;

    const frTxt = fr ? `Friedman χ² = ${fr.chi2.toFixed(1)}, df = ${fr.df}, p ${fr.p < 1e-4 ? "< 1e-4" : "= " + fr.p.toPrecision(2)} across ${fns.length} functions.` : "Select at least two functions and two optimizers for the Friedman test.";
    body.innerHTML = `
      <div class="hd-summary">
        <div class="hd-rank-card"><h4>Average rank across functions</h4><div class="rk-list">${bars}</div><p class="hd-note">${esc(frTxt)}</p></div>
        <div class="hd-conv-card chart-card"><canvas class="hd-conv"></canvas><div class="hd-legend">${order.map(i => `<span><i style="background:${cols[algos[i]]}"></i>${esc(short(algos[i]))}</span>`).join("")}</div></div>
      </div>
      <div class="table-scroll hd-table-wrap"><table class="batch-table hd-table"><thead>${head}</thead><tbody>${rows}${rankRow}</tbody></table></div>
      <p class="hd-note">Cells: mean final error |f(x*) − f*| ± SD over ${payload.runs} runs at an equal budget of ${payload.maxFE.toLocaleString()} evaluations (${payload.factor} × D), D = ${payload.D}. Colour encodes the rank within each row; the best mean is in bold. Hover a cell for median, best and worst.</p>`;

    const canvas = body.querySelector(".hd-conv");
    const draw = () => {
      const f = fnSelect.value;
      const grid = Array.from({ length: (payload.grid || GRID) + 1 }, (_, g) => (payload.maxFE * g) / (payload.grid || GRID));
      const series = order.map(i => ({ label: short(algos[i]), color: cols[algos[i]], values: stats[f][algos[i]].curve, xs: grid, width: 1.6, dashed: algos[i] === "pso" || algos[i] === "de" }));
      global.BioOptLabUI.drawChart(canvas, series, { title: `MEDIAN CONVERGENCE · ${SIM.HD_FUNCTIONS[f].name.toUpperCase()} · D = ${payload.D}`, subtitle: "median log₁₀ error vs objective evaluations (equal budget)", yFmt: v => v.toFixed(1), xFmt: fmtFE, maxX: payload.maxFE, noLegend: true, aspect: 0.56 });
    };
    fnSelect.onchange = draw;
    draw();
    return { meanRanks, order, fr };
  }

  function toCSV(payload) {
    const lines = ["D,function,algorithm,mean,std,median,best,worst,runs,budget"];
    for (const f of payload.fns) for (const a of payload.algos) {
      const s = payload.stats[f][a];
      lines.push([payload.D, f, a, s.mean, s.std, s.median, s.best, s.worst, payload.runs, payload.maxFE].join(","));
    }
    return lines.join("\n");
  }
  function download(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function init() {
    const $ = (id) => document.getElementById(id);
    if (!$("hdRefPanel")) return;
    const REF = global.BIOOPT_HD_RESULTS;
    const fnIds = Object.keys(SIM.HD_FUNCTIONS);

    // tabs
    $("hdTabSeg").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $("hdTabSeg").querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b));
      $("hdRefPanel").hidden = b.dataset.tab !== "ref";
      $("hdLivePanel").hidden = b.dataset.tab !== "live";
      if (b.dataset.tab === "ref") renderRef();
    });

    // ---- reference results: core suite (D = 10, 30), D = 5, unrotated core, extended suite
    const refDim = $("hdRefDim"), refFn = $("hdRefFn");
    const SETS = [];
    if (REF) Object.keys(REF.results).forEach(D => SETS.push({ key: `core:${D}`, label: `Core · D = ${D}`, data: REF, D }));
    const SC = global.BIOOPT_HD_SCALE, RO = global.BIOOPT_HD_ROBUST, EX = global.BIOOPT_HD_EXT;
    if (SC) Object.keys(SC.results).forEach(D => SETS.push({ key: `scale:${D}`, label: `Core · D = ${D}`, data: SC, D }));
    if (RO) SETS.push({ key: "robust:10", label: "Core, not rotated · D = 10", data: RO, D: "10" });
    if (EX) SETS.push({ key: "ext:10", label: "Extended suite (25) · D = 10", data: EX, D: "10" });
    SETS.sort((a, b) => (a.key.startsWith("ext") - b.key.startsWith("ext")) || (a.key.startsWith("robust") - b.key.startsWith("robust")) || (Number(a.D) - Number(b.D)));
    const curSet = () => SETS.find(x => x.key === refDim.value) || SETS[0];
    fnIds.forEach(f => $("hdLiveFn").add(new Option(SIM.HD_FUNCTIONS[f].name + (SIM.HD_FUNCTIONS[f].ext ? " · ext" : ""), f)));
    function fillRefFns() {
      const set = curSet(), keep = refFn.value;
      refFn.innerHTML = "";
      Object.keys(set.data.results[set.D]).forEach(f => refFn.add(new Option(SIM.HD_FUNCTIONS[f] ? SIM.HD_FUNCTIONS[f].name : f, f)));
      refFn.value = [...refFn.options].some(o => o.value === keep) ? keep : (refFn.options[0] || {}).value;
    }
    let refPayload = null;
    function refToPayload(set) {
      const r = set.data.results[set.D], P = set.data.protocol;
      return { D: Number(set.D), fns: Object.keys(r), algos: set.data.algorithms.map(a => a.id).filter(a => r[Object.keys(r)[0]][a]), stats: r, maxFE: P.factor * Number(set.D), factor: P.factor, runs: P.runs, grid: set.data.grid };
    }
    function renderRef() {
      if (!SETS.length) { $("hdRefBody").innerHTML = `<p class="hd-note">No reference results bundled. Generate them with <code>node tools/hd-benchmark.mjs</code>.</p>`; return; }
      const set = curSet();
      refPayload = refToPayload(set);
      const P = set.data.protocol;
      $("hdRefMeta").textContent = `${P.runs} runs · ${P.factor} × D evaluations · N = ${P.popSize} · shifted${set.key.startsWith("robust") ? ", not rotated" : " & rotated"} · generated ${set.data.generated}`;
      renderResults($("hdRefBody"), refPayload, refFn);
    }
    SETS.forEach(x => refDim.add(new Option(x.label, x.key)));
    fillRefFns(); if ([...refFn.options].some(o => o.value === "rastrigin")) refFn.value = "rastrigin";
    refDim.addEventListener("change", () => { fillRefFns(); renderRef(); });
    $("hdRefCsv").addEventListener("click", () => refPayload && download(`bioopt_hd_reference_${refDim.value.replace(":", "_D")}.csv`, toCSV(refPayload)));

    // ---- live runner
    const fnList = $("hdFnList"), algoList = $("hdAlgoList");
    const defaultFns = ["ellipsoid", "rosenbrock", "rastrigin", "ackley", "griewank", "schwefel"];
    fnList.innerHTML = fnIds.map(f => `<label class="chk${SIM.HD_FUNCTIONS[f].ext ? " chk-ext" : ""}"><input type="checkbox" value="${f}" ${defaultFns.includes(f) ? "checked" : ""}/><span>${esc(SIM.HD_FUNCTIONS[f].name)}${SIM.HD_FUNCTIONS[f].ext ? " <i>ext</i>" : ""}</span></label>`).join("");
    const defaultAlgos = ["sboa", "gso", "rco", "eefo", "artpo", "wo", "pso", "de"];
    algoList.innerHTML = SIM.ALGO_LIST.map(a => `<label class="chk"><input type="checkbox" value="${a.id}" ${defaultAlgos.includes(a.id) ? "checked" : ""}/><span>${esc(short(a.id))}</span></label>`).join("");
    $("hdLivePanel").querySelector(".hd-presets").addEventListener("click", (e) => {
      const p = e.target.dataset.preset;
      if (!p) return;
      algoList.querySelectorAll("input").forEach(i => { i.checked = p === "all" || (p === "recent" && i.value !== "pso" && i.value !== "de"); });
      estimate();
    });
    const sel = (root) => [...root.querySelectorAll("input:checked")].map(i => i.value);
    function estimate() {
      const D = +$("hdDim").value, k = +$("hdFactor").value, runs = +$("hdRuns").value;
      const nf = sel(fnList).length, na = sel(algoList).length;
      const fe = D * k * runs * nf * na;
      const secs = fe * (0.4 + D * 0.03) / 1e6 * 1.4;
      $("hdEstimate").innerHTML = `${(nf * na * runs).toLocaleString()} runs · ${fmtFE(fe)} evaluations in total · roughly ${secs < 60 ? Math.max(1, Math.round(secs)) + " s" : Math.round(secs / 60) + " min"} in this browser`;
    }
    $("hdLivePanel").addEventListener("change", estimate);
    estimate();

    let running = false, livePayload = null;
    $("hdRunBtn").addEventListener("click", () => {
      if (running) { running = false; return; }
      const D = +$("hdDim").value, factor = +$("hdFactor").value, runs = +$("hdRuns").value, pop = +$("hdPop").value;
      const rotate = $("hdRotate").checked;
      const fns = sel(fnList), algos = sel(algoList);
      if (!fns.length || !algos.length) { $("hdLiveBody").innerHTML = `<p class="hd-note">Select at least one function and one optimizer.</p>`; return; }
      const maxFE = factor * D;
      const grid = Array.from({ length: GRID + 1 }, (_, g) => (maxFE * g) / GRID);
      const jobs = [];
      for (const f of fns) for (const a of algos) for (let r = 0; r < runs; r++) jobs.push({ f, a, r });
      const acc = {};
      fns.forEach(f => { acc[f] = {}; algos.forEach(a => { acc[f][a] = { errs: [], curves: [] }; }); });
      const problems = {};
      fns.forEach(f => { problems[f] = SIM.makeProblem(f, D, { shift: rotate, rotate, seed: 2024 }); });
      let q = 0;
      const t0 = performance.now();
      running = true;
      $("hdRunBtn").classList.add("is-running");
      $("hdRunBtn").textContent = "■ Stop";
      $("hdProgress").classList.add("is-active");
      const tick = () => {
        if (!running) return finish(true);
        const ts = performance.now();
        while (q < jobs.length && performance.now() - ts < 40) {
          const { f, a, r } = jobs[q++];
          const opt = SIM.createOptimizer({ algoId: a, problem: problems[f], popSize: pop, budget: "fe", maxFE, seed: 1000 + D + r * 7919, record: "light" });
          const st = opt.runToEnd();
          acc[f][a].errs.push(st.bestErr);
          acc[f][a].curves.push(STATS.curveAtBudget(opt.getHistory(), grid).map(v => Math.log10(Math.max(1e-12, v))));
        }
        const el = (performance.now() - t0) / 1000;
        const eta = q ? (el / q) * (jobs.length - q) : 0;
        $("hdBar").style.width = `${(q / jobs.length) * 100}%`;
        $("hdProgress").querySelector("span").textContent = `${q} / ${jobs.length} runs · ${el.toFixed(0)} s elapsed · ~${eta.toFixed(0)} s left`;
        if (q < jobs.length) setTimeout(tick, 0); else finish(false);
      };
      const finish = (aborted) => {
        running = false;
        $("hdRunBtn").classList.remove("is-running");
        $("hdRunBtn").textContent = "⚡ Run high-dimensional benchmark";
        $("hdProgress").classList.remove("is-active");
        const doneFns = fns.filter(f => algos.every(a => acc[f][a].errs.length));
        if (!doneFns.length) { $("hdLiveBody").innerHTML = `<p class="hd-note">Stopped before any function finished.</p>`; return; }
        const stats = {};
        doneFns.forEach(f => {
          stats[f] = {};
          algos.forEach(a => {
            const s = STATS.summarize(acc[f][a].errs);
            const curve = grid.map((_, g) => STATS.quantile(acc[f][a].curves.map(c => c[g]).sort((x, y) => x - y), 0.5));
            stats[f][a] = { mean: s.mean, std: s.std, median: s.median, best: s.best, worst: s.worst, errs: acc[f][a].errs, curve };
          });
        });
        livePayload = { D, fns: doneFns, algos, stats, maxFE, factor, runs, grid: GRID };
        const lf = $("hdLiveFn");
        [...lf.options].forEach(o => { o.hidden = !doneFns.includes(o.value); });
        if (!doneFns.includes(lf.value)) lf.value = doneFns[0];
        $("hdLiveFnWrap").hidden = false;
        $("hdLiveCsv").disabled = false;
        renderResults($("hdLiveBody"), livePayload, lf);
        if (aborted) $("hdLiveBody").insertAdjacentHTML("afterbegin", `<p class="hd-note">Stopped early — showing the ${doneFns.length} completed function(s).</p>`);
      };
      setTimeout(tick, 20);
    });
    $("hdLiveCsv").addEventListener("click", () => livePayload && download(`bioopt_hd_live_D${livePayload.D}.csv`, toCSV(livePayload)));

    renderRef();
    let rz;
    global.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (!$("hdRefPanel").hidden) renderRef(); }, 120); });
  }

  global.BioOptHD = { init, renderResults };
  document.addEventListener("DOMContentLoaded", init);
})(window);
