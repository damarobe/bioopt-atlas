/**
 * BioOpt Atlas — multi-objective evaluation panel (separate from the single-objective analytics).
 * Reads js/mo-results.js (tools/mo-benchmark.mjs) and draws an indicator table, Pareto fronts, hypervolume over the
 * budget, 10/50/90 % attainment surfaces, indicator distributions and a rank summary across problems.
 */
(function (global) {
  "use strict";
  const MO = global.BIOOPT_MO_RESULTS, S = global.BioOptStats;
  const $ = (id) => document.getElementById(id);
  let U = null;
  const st = { prob: "zdt1", algo: "nsga2", ind: "hv" };
  const COL = { nsga2: "#5eead4", moead: "#fbbf24", mopso: "#f472b6" };
  const IND = [
    { k: "hv", h: "HV", dir: -1, d: "↑", fmt: (v) => v.toFixed(4) },
    { k: "hvRel", h: "HV / HV*", dir: -1, d: "↑", fmt: (v) => v.toFixed(3) },
    { k: "igdp", h: "IGD+", dir: 1, d: "↓", fmt: (v) => v.toExponential(2) },
    { k: "eps", h: "ε₊", dir: 1, d: "↓", fmt: (v) => v.toExponential(2) },
    { k: "r2", h: "R2", dir: 1, d: "↓", fmt: (v) => v.toExponential(2) },
    { k: "sp", h: "Spacing", dir: 0, d: "ctx", fmt: (v) => v.toExponential(2) },
    { k: "gs", h: "Δ*", dir: 1, d: "↓", fmt: (v) => v.toFixed(3) },
    { k: "auc", h: "HV-AUC", dir: -1, d: "↑", fmt: (v) => v.toFixed(3) },
    { k: "unc", h: "Attain. unc.", dir: 1, d: "↓", fmt: (v) => v.toFixed(3) }
  ];
  const med = (arr) => { const v = arr.slice().sort((a, b) => a - b); return S.quantile(v, 0.5); };
  const iqr = (arr) => { const v = arr.slice().sort((a, b) => a - b); return [S.quantile(v, 0.25), S.quantile(v, 0.75)]; };
  const val = (rec, k) => (k === "unc" ? rec.unc : med(rec[k]));

  function drawTable() {
    const P = MO.problems[st.prob], R = MO.results[st.prob], A = Object.keys(R);
    const best = {};
    IND.forEach(c => { if (!c.dir) return; const v = A.map(a => val(R[a], c.k)); best[c.k] = c.dir > 0 ? Math.min(...v) : Math.max(...v); });
    const head = `<tr><th>Algorithm</th>${IND.map(c => `<th>${c.h} <span>${c.d}</span></th>`).join("")}<th>|front|</th></tr>`;
    const rows = A.map(a => `<tr><td><i class="sw" style="background:${COL[a]}"></i>${U.esc(MO.algorithms[a].name)}</td>${IND.map(c => {
      const v = val(R[a], c.k), q = c.k === "unc" ? null : iqr(R[a][c.k]);
      return `<td class="${c.dir && v === best[c.k] ? "is-best" : ""}" title="${q ? `IQR ${c.fmt(q[0])} – ${c.fmt(q[1])}` : "one value per algorithm"}">${c.fmt(v)}</td>`;
    }).join("")}<td>${Math.round(med(R[a].size))}</td></tr>`).join("");
    $("moTable").innerHTML = `<table class="pm-table"><thead>${head}</thead><tbody>${rows}</tbody></table>`;
    const hvB = A.slice().sort((x, y) => val(R[y], "hv") - val(R[x], "hv"))[0], igB = A.slice().sort((x, y) => val(R[x], "igdp") - val(R[y], "igdp"))[0];
    $("moTableRead").innerHTML = `${P.name} (${P.M} objectives, ${P.n} variables, ${P.shape}; ${P.maxFE.toLocaleString("en")} evaluations, ${MO.protocol.runs} runs; medians shown, hover for the IQR). Largest hypervolume: <b>${MO.algorithms[hvB].name}</b> (${(100 * val(R[hvB], "hvRel")).toFixed(1)} % of the reference front's HV*). Lowest IGD+: <b>${MO.algorithms[igB].name}</b>.${A.some(a => val(R[a], "hv") === 0) ? " An HV of 0 means no solution of the median run dominates the reference point: the algorithm is stuck on a local front." : ""}`;
  }

  // isometric projection for 3-objective fronts: f1 to the lower left, f2 to the lower right, f3 up
  const C30 = Math.cos(Math.PI / 6), S30 = 0.5;
  const proj3 = (f) => [(f[1] - f[0]) * C30, f[2] - (f[0] + f[1]) * S30];
  function drawFront() {
    const P = MO.problems[st.prob], R = MO.results[st.prob];
    const { ctx, W, H } = U.setup($("moFront"), (w) => Math.max(300, Math.min(520, w * 0.62)));
    const box = { x0: 56, y0: 14, w: W - 70, h: H - 56 };
    const pts = (P.M === 2 ? P.front : P.front.map(proj3)).concat(...Object.values(R).map(r => (P.M === 2 ? r.front : r.front.map(proj3))));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let xl, yl;
    if (P.M === 2) { xl = [Math.min(0, ...xs), Math.min(P.ref[0], Math.max(...xs)) * 1.03]; yl = [Math.min(0, ...ys), Math.min(Math.max(P.ref[1], 1.2), Math.max(...ys)) * 1.05]; }
    else { const e = P.ref[0] * 1.05; xl = [-e * C30 * 1.1, e * C30 * 1.1]; yl = [-e * S30 * 1.15, e * 1.05]; const sc = Math.max((xl[1] - xl[0]) / box.w, (yl[1] - yl[0]) / box.h); const cx = 0, cy = (yl[0] + yl[1]) / 2; xl = [cx - sc * box.w / 2, cx + sc * box.w / 2]; yl = [cy - sc * box.h / 2, cy + sc * box.h / 2]; }
    const sx = (v) => box.x0 + (v - xl[0]) / (xl[1] - xl[0]) * box.w, sy = (v) => box.y0 + box.h - (v - yl[0]) / (yl[1] - yl[0]) * box.h;
    if (P.M === 2) {
      U.niceTicks(yl[0], yl[1], 5).forEach(v => { U.line(ctx, box.x0, sy(v), box.x0 + box.w, sy(v), U.GRIDC); U.text(ctx, String(v), box.x0 - 6, sy(v), { size: 10, color: U.MUTED, align: "right", font: U.MONO }); });
      U.niceTicks(xl[0], xl[1], 6).forEach(v => { U.line(ctx, sx(v), box.y0, sx(v), box.y0 + box.h, U.GRIDC); U.text(ctx, String(v), sx(v), box.y0 + box.h + 12, { size: 10, color: U.MUTED, align: "center", font: U.MONO }); });
      U.text(ctx, "f₁", box.x0 + box.w / 2, box.y0 + box.h + 30, { size: 11, color: U.MUTED, align: "center" });
      U.text(ctx, "f₂", 14, box.y0 + box.h / 2, { size: 11, color: U.MUTED, align: "center", rot: -Math.PI / 2 });
    } else {
      const L = P.ref[0], o = proj3([0, 0, 0]);
      [[[L, 0, 0], "f₁"], [[0, L, 0], "f₂"], [[0, 0, L], "f₃"]].forEach(([e, lab]) => { const q = proj3(e); U.line(ctx, sx(o[0]), sy(o[1]), sx(q[0]), sy(q[1]), U.AXIS, 1.2); U.text(ctx, `${lab} = ${L}`, sx(q[0]) + (q[0] < 0 ? -6 : 6), sy(q[1]) + (q[1] > 0 ? -8 : 10), { size: 10.5, color: U.MUTED, align: q[0] < -1e-9 ? "right" : q[0] > 1e-9 ? "left" : "center" }); });
      U.text(ctx, "isometric view of the objective space", box.x0 + box.w / 2, box.y0 + box.h + 30, { size: 11, color: U.MUTED, align: "center" });
    }
    ctx.fillStyle = "rgba(220,230,235,0.35)";
    (P.M === 2 ? P.front : P.front.map(proj3)).forEach(p => { ctx.beginPath(); ctx.arc(sx(p[0]), sy(p[1]), 1.6, 0, 7); ctx.fill(); });
    Object.entries(R).forEach(([a, r]) => { ctx.fillStyle = COL[a]; (P.M === 2 ? r.front : r.front.map(proj3)).forEach(p => { if (p[0] > xl[1] || p[1] > yl[1]) return; ctx.beginPath(); ctx.arc(sx(p[0]), sy(p[1]), 2.8, 0, 7); ctx.fill(); }); });
    if (P.M === 2) { ctx.strokeStyle = "#fff"; ctx.setLineDash([3, 3]); ctx.strokeRect(sx(P.ref[0]) - 4, sy(P.ref[1]) - 4, 8, 8); ctx.setLineDash([]); }
    let lx = box.x0 + box.w - 160;
    [["reference front", "rgba(220,230,235,0.6)"]].concat(Object.keys(R).map(a => [MO.algorithms[a].name, COL[a]])).forEach(([lab, c], k) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(lx, box.y0 + 10 + k * 15, 4, 0, 7); ctx.fill(); U.text(ctx, lab, lx + 9, box.y0 + 10 + k * 15, { size: 10.5, color: U.INK }); });
    const off = Object.entries(R).filter(([, r]) => r.front.every(f => f.some((v, m) => v > P.ref[m])));
    $("moFrontRead").innerHTML = `Final non-dominated set of each algorithm's median-HV run against the analytic Pareto front.${off.length ? ` ${off.map(([a]) => MO.algorithms[a].name).join(" and ")} stay${off.length > 1 ? "" : "s"} beyond the reference point (${P.ref.join(", ")}), off the plotted range.` : ""}`;
  }

  function drawHV() {
    const P = MO.problems[st.prob], R = MO.results[st.prob];
    const { ctx, W, H } = U.setup($("moHV"), (w) => Math.max(260, w * 0.42));
    const box = { x0: 56, y0: 14, w: W - 70, h: H - 56 };
    const sx = (v) => box.x0 + v / P.maxFE * box.w, sy = (v) => box.y0 + box.h - v * box.h;
    [0, 0.25, 0.5, 0.75, 1].forEach(v => { U.line(ctx, box.x0, sy(v), box.x0 + box.w, sy(v), U.GRIDC); U.text(ctx, v.toFixed(2), box.x0 - 6, sy(v), { size: 10, color: U.MUTED, align: "right", font: U.MONO }); });
    [0, 0.25, 0.5, 0.75, 1].forEach(v => U.text(ctx, `${Math.round(v * P.maxFE / 1000)}k`, sx(v * P.maxFE), box.y0 + box.h + 12, { size: 10, color: U.MUTED, align: "center", font: U.MONO }));
    U.text(ctx, "evaluations", box.x0 + box.w / 2, box.y0 + box.h + 30, { size: 11, color: U.MUTED, align: "center" });
    U.text(ctx, "HV / HV*", 14, box.y0 + box.h / 2, { size: 11, color: U.MUTED, align: "center", rot: -Math.PI / 2 });
    Object.entries(R).forEach(([a, r]) => {
      const fe = r.traceFE, q = fe.map((_, g) => { const v = r.traces.map(t => t[g] ?? t[t.length - 1]).sort((x, y) => x - y); return [S.quantile(v, 0.25), S.quantile(v, 0.5), S.quantile(v, 0.75)]; });
      ctx.fillStyle = U.alpha(COL[a], 0.15); ctx.beginPath(); fe.forEach((x, g) => (g ? ctx.lineTo(sx(x), sy(q[g][0])) : ctx.moveTo(sx(x), sy(q[g][0])))); fe.slice().reverse().forEach((x, g) => ctx.lineTo(sx(x), sy(q[fe.length - 1 - g][2]))); ctx.fill();
      ctx.strokeStyle = COL[a]; ctx.lineWidth = 2; ctx.beginPath(); fe.forEach((x, g) => (g ? ctx.lineTo(sx(x), sy(q[g][1])) : ctx.moveTo(sx(x), sy(q[g][1])))); ctx.stroke();
    });
    const auc = Object.entries(R).map(([a, r]) => [a, med(r.auc)]).sort((x, y) => y[1] - x[1]);
    $("moHVRead").innerHTML = `Median HV relative to the reference front's HV*, with the interquartile band. HV-AUC is the area under this curve divided by the budget: <b>${MO.algorithms[auc[0][0]].name}</b> accumulates the most (${auc[0][1].toFixed(3)}), so it is ahead over the whole run, not only at the end.`;
  }

  function drawEAF() {
    const P = MO.problems[st.prob], r = MO.results[st.prob][st.algo];
    const { ctx, W, H } = U.setup($("moEAF"), (w) => Math.max(260, w * 0.42));
    if (P.M !== 2 || !r.eaf) { U.text(ctx, "Attainment surfaces are drawn for the two-objective problems.", W / 2, H / 2 - 8, { size: 12, color: U.MUTED, align: "center" }); U.text(ctx, `The uncertainty value for ${P.name} (${r.unc.toFixed(3)}) is computed on a 3-D grid.`, W / 2, H / 2 + 10, { size: 12, color: U.MUTED, align: "center" }); $("moEAFRead").innerHTML = ""; return; }
    const box = { x0: 56, y0: 14, w: W - 70, h: H - 56 }, xl = [0, P.ref[0]], yl = [0, P.ref[1]];
    const sx = (v) => box.x0 + v / xl[1] * box.w, sy = (v) => box.y0 + box.h - Math.min(v, yl[1]) / yl[1] * box.h;
    [0, 0.5, 1].forEach(v => { U.line(ctx, box.x0, sy(v), box.x0 + box.w, sy(v), U.GRIDC); U.text(ctx, String(v), box.x0 - 6, sy(v), { size: 10, color: U.MUTED, align: "right", font: U.MONO }); U.text(ctx, String(v), sx(v), box.y0 + box.h + 12, { size: 10, color: U.MUTED, align: "center", font: U.MONO }); });
    U.text(ctx, "f₁", box.x0 + box.w / 2, box.y0 + box.h + 30, { size: 11, color: U.MUTED, align: "center" });
    U.text(ctx, "f₂", 14, box.y0 + box.h / 2, { size: 11, color: U.MUTED, align: "center", rot: -Math.PI / 2 });
    const xs = r.eaf.xs, [s10, s50, s90] = r.eaf.surfaces;
    const step = (s) => { const out = []; xs.forEach((x, k) => { const y = s[k] == null ? yl[1] : s[k]; if (k) out.push([sx(x), sy(s[k - 1] == null ? yl[1] : s[k - 1])]); out.push([sx(x), sy(y)]); }); return out; };
    const p10 = step(s10), p90 = step(s90);
    ctx.fillStyle = U.alpha(COL[st.algo], 0.25); ctx.beginPath(); p10.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); p90.slice().reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.fill();
    ctx.fillStyle = "rgba(220,230,235,0.35)"; P.front.forEach(p => { ctx.beginPath(); ctx.arc(sx(p[0]), sy(p[1]), 1.4, 0, 7); ctx.fill(); });
    [[p10, "#fff", [4, 3], "10 %"], [step(s50), COL[st.algo], null, "50 %"], [p90, "#fff", [1, 3], "90 %"]].forEach(([pts, c, dash, lab], k) => { ctx.strokeStyle = c; ctx.lineWidth = k === 1 ? 2.2 : 1.4; ctx.setLineDash(dash || []); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]); U.text(ctx, lab, box.x0 + box.w - 30, box.y0 + 12 + k * 14, { size: 10.5, color: c }); });
    $("moEAFRead").innerHTML = `${MO.algorithms[st.algo].name} on ${P.name}: the 10 % surface is what the luckiest run in ten attains, the 90 % surface what nine runs in ten attain. The shaded band between them covers ${(100 * r.unc).toFixed(1)} % of the box from the ideal point to the reference point; that share is the attainment-surface uncertainty in the table.`;
  }

  function drawBox() {
    const R = MO.results[st.prob], c = IND.find(x => x.k === st.ind), A = Object.keys(R);
    const { ctx, W, H } = U.setup($("moBox"), (w) => Math.max(240, w * 0.3));
    const box = { x0: 70, y0: 14, w: W - 84, h: H - 50 };
    const V = A.map(a => R[a][c.k]), all = V.flat(), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo || Math.abs(hi) || 1) * 0.08;
    const yl = [lo - pad, hi + pad], sy = (v) => box.y0 + box.h - (v - yl[0]) / (yl[1] - yl[0]) * box.h;
    U.niceTicks(yl[0], yl[1], 5).forEach(v => { U.line(ctx, box.x0, sy(v), box.x0 + box.w, sy(v), U.GRIDC); U.text(ctx, c.fmt(v), box.x0 - 6, sy(v), { size: 9.5, color: U.MUTED, align: "right", font: U.MONO }); });
    const cw = box.w / A.length;
    A.forEach((a, i) => {
      const v = V[i].slice().sort((x, y) => x - y), cx = box.x0 + (i + 0.5) * cw, q1 = S.quantile(v, 0.25), q2 = S.quantile(v, 0.5), q3 = S.quantile(v, 0.75);
      U.line(ctx, cx, sy(v[0]), cx, sy(v[v.length - 1]), COL[a], 1.2);
      ctx.fillStyle = U.alpha(COL[a], 0.3); ctx.strokeStyle = COL[a]; ctx.fillRect(cx - cw * 0.22, sy(q3), cw * 0.44, sy(q1) - sy(q3)); ctx.strokeRect(cx - cw * 0.22, sy(q3), cw * 0.44, sy(q1) - sy(q3));
      U.line(ctx, cx - cw * 0.22, sy(q2), cx + cw * 0.22, sy(q2), "#fff", 2);
      U.text(ctx, MO.algorithms[a].name.split(" ")[0], cx, box.y0 + box.h + 14, { size: 10.5, color: U.INK, align: "center" });
    });
    $("moBoxRead").innerHTML = `${c.h} (${c.d === "ctx" ? "no fixed direction: small spacing means even gaps, but a collapsed front also has small spacing" : c.d === "↑" ? "higher is better" : "lower is better"}) over the ${MO.protocol.runs} runs on ${MO.problems[st.prob].name}.`;
  }

  function drawRanks() {
    const probs = Object.keys(MO.results), A = Object.keys(MO.results[probs[0]]), inds = IND.filter(c => c.dir);
    const { ctx, W, H } = U.setup($("moRanks"), () => 60 + A.length * 30);
    const box = { x0: 170, y0: 30, w: W - 190, h: H - 40 }, cw = box.w / inds.length, ch = box.h / A.length;
    const rk = inds.map(c => { const s = A.map(() => 0); probs.forEach(p => { const v = A.map(a => c.dir * val(MO.results[p][a], c.k)); S.rank(v).ranks.forEach((r, i) => (s[i] += r / probs.length)); }); return s; });
    A.forEach((a, i) => { U.text(ctx, MO.algorithms[a].name, box.x0 - 8, box.y0 + (i + 0.5) * ch, { size: 11, color: U.INK, align: "right" }); inds.forEach((c, j) => { const r = rk[j][i], t = (r - 1) / Math.max(1, A.length - 1); ctx.fillStyle = U.cmap(t); ctx.fillRect(box.x0 + j * cw + 1, box.y0 + i * ch + 1, cw - 2, ch - 2); U.text(ctx, r.toFixed(2), box.x0 + (j + 0.5) * cw, box.y0 + (i + 0.5) * ch, { size: 10.5, color: t > 0.5 ? "#fff" : "#041014", align: "center", font: U.MONO, weight: 700 }); }); });
    inds.forEach((c, j) => U.text(ctx, `${c.h} ${c.d}`, box.x0 + (j + 0.5) * cw, box.y0 - 12, { size: 10.5, color: U.MUTED, align: "center" }));
    const overall = A.map((a, i) => [a, inds.reduce((s, _, j) => s + rk[j][i], 0) / inds.length]).sort((x, y) => x[1] - y[1]);
    $("moRanksRead").innerHTML = `Mean rank of each baseline per indicator over the ${probs.length} problems (1 = best; spacing is left out because it has no fixed direction). Overall: <b>${MO.algorithms[overall[0][0]].name}</b> (${overall[0][1].toFixed(2)}). Indicators disagree where an algorithm converges well but spreads poorly, or the reverse.`;
  }

  function drawAll() { for (const f of [drawTable, drawFront, drawHV, drawEAF, drawBox, drawRanks]) { try { f(); } catch (e) { console.error(f.name, e); } } }
  function init() {
    if (!$("multiobjective")) return;
    if (!MO) { $("moBody").innerHTML = `<p class="hd-note">No multi-objective results bundled — run <code>node tools/mo-benchmark.mjs</code>.</p>`; return; }
    U = global.BioOptAnalytics.util;
    const ps = $("moProb"), as = $("moAlgo"), is = $("moInd");
    Object.entries(MO.problems).forEach(([k, p]) => ps.add(new Option(`${p.name} · ${p.M} obj.`, k)));
    Object.entries(MO.algorithms).forEach(([k, a]) => as.add(new Option(a.name, k)));
    IND.forEach(c => c.k !== "unc" && is.add(new Option(`${c.h} ${c.d === "ctx" ? "" : c.d}`, c.k)));
    ps.value = st.prob; as.value = st.algo; is.value = st.ind;
    ps.onchange = () => { st.prob = ps.value; drawAll(); };
    as.onchange = () => { st.algo = as.value; drawEAF(); };
    is.onchange = () => { st.ind = is.value; drawBox(); };
    $("moMeta").textContent = `${Object.keys(MO.problems).length} problems · ${Object.keys(MO.algorithms).length} standard baselines · ${MO.protocol.runs} runs · population ${MO.protocol.popSize} · generated ${MO.generated}`;
    let t = null;
    global.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(drawAll, 200); });
    drawAll();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(init, 0));
  else setTimeout(init, 0);
})(typeof window !== "undefined" ? window : globalThis);
