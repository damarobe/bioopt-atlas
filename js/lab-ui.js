/**
 * BioOpt Atlas — Optimization Simulation Lab (UI layer)
 *
 * Renders the seeded optimizers from sim-engine.js (unchanged numerics) as a
 * professional diagnostic instrument:
 *   • HiDPI 2D fitness maps — perceptual colormaps, analytic hill-shading,
 *     vector iso-contours (marching squares), axes, colour bar, optimum markers
 *   • Interactive 3D surface view (drag to orbit, wheel to zoom)
 *   • Phase-coloured agents, fading trails, best-so-far trajectory, centroid,
 *     leader vectors and a cumulative search-footprint density overlay
 *   • Full iteration replay (scrubber) with synchronized telemetry cursors
 *   • Convergence, exploration/exploitation and diversity charts
 *   • Asynchronous Monte-Carlo benchmark with median/IQR convergence bands,
 *     box-and-strip plots of final error and a Wilcoxon signed-rank test
 *   • CSV / JSON telemetry and PNG figure export, keyboard shortcuts
 */
(function (global) {
  "use strict";

  const SIM = global.BioOptSim;
  const DATA = global.BIOOPT_DATA || { algorithms: [] };

  const COL_A = "#2dd4bf";
  const COL_B = "#fb923c";
  const PHASE = { explore: "#34d399", exploit: "#fbbf24", escape: "#fb7185" };
  const PHASE_IDX = { explore: 0, exploit: 1, escape: 2 };
  const PHASE_COLS = [PHASE.explore, PHASE.exploit, PHASE.escape];

  // ------------------------------------------------------------------ colormaps
  const COLORMAPS = {
    viridis: [[68, 1, 84], [72, 40, 120], [62, 74, 137], [49, 104, 142], [38, 130, 142], [31, 158, 137], [53, 183, 121], [109, 205, 89], [180, 222, 44], [253, 231, 37]],
    magma: [[0, 0, 4], [28, 16, 68], [79, 18, 123], [129, 37, 129], [181, 54, 122], [229, 80, 100], [251, 135, 97], [254, 194, 135], [252, 253, 191]],
    oceanic: [[6, 20, 34], [11, 42, 66], [17, 70, 98], [24, 104, 126], [38, 140, 146], [76, 176, 160], [134, 207, 178], [198, 234, 204], [244, 250, 232]],
    terrain: [[24, 56, 84], [34, 96, 112], [52, 134, 112], [104, 164, 106], [168, 188, 112], [214, 198, 132], [206, 156, 108], [168, 112, 92], [236, 232, 226]],
    cividis: [[0, 34, 78], [18, 54, 110], [58, 76, 108], [87, 96, 108], [112, 116, 114], [140, 137, 117], [170, 159, 112], [203, 183, 99], [237, 210, 80], [254, 232, 56]]
  };
  const lutCache = {};
  function getLUT(name) {
    if (lutCache[name]) return lutCache[name];
    const stops = COLORMAPS[name] || COLORMAPS.viridis;
    const lut = new Uint8ClampedArray(256 * 3);
    for (let i = 0; i < 256; i++) {
      const s = (i / 255) * (stops.length - 1);
      const k = Math.min(stops.length - 2, Math.floor(s));
      const f = s - k;
      for (let c = 0; c < 3; c++) lut[i * 3 + c] = stops[k][c] + (stops[k + 1][c] - stops[k][c]) * f;
    }
    lutCache[name] = lut;
    return lut;
  }
  function cssGradient(name) {
    const stops = COLORMAPS[name] || COLORMAPS.viridis;
    return `linear-gradient(90deg, ${stops.map((c, i) => `rgb(${c.join(",")}) ${(i / (stops.length - 1) * 100).toFixed(1)}%`).join(", ")})`;
  }

  // ------------------------------------------------------------------ fitness field
  function computeField(land, res) {
    const vals = new Float32Array(res * res);
    let vmin = Infinity, vmax = -Infinity;
    for (let j = 0; j < res; j++) {
      const y = land.ub - (j / (res - 1)) * land.span;
      for (let i = 0; i < res; i++) {
        const x = land.lb + (i / (res - 1)) * land.span;
        const v = Math.log1p(Math.max(0, land.evaluate(x, y) - land.fOpt));
        vals[j * res + i] = v;
        if (v < vmin) vmin = v;
        if (v > vmax) vmax = v;
      }
    }
    // display normalisation: blend of linear (log-space) and histogram-equalised ranks,
    // so multimodal landscapes use the full colour range without hiding basin structure
    const sorted = Float32Array.from(vals).sort();
    const den = Math.max(1e-9, vmax - vmin);
    const disp = new Float32Array(res * res);
    const n = sorted.length;
    for (let q = 0; q < vals.length; q++) {
      let lo = 0, hi = n - 1;
      const v = vals[q];
      while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] < v) lo = m + 1; else hi = m; }
      disp[q] = 0.45 * ((v - vmin) / den) + 0.55 * (lo / (n - 1));
    }
    return { vals, disp, sorted, vmin, vmax, res, land };
  }
  function normVal(field, f) {
    const v = Math.log1p(Math.max(0, f - field.land.fOpt));
    const lin = Math.max(0, Math.min(1, (v - field.vmin) / Math.max(1e-9, field.vmax - field.vmin)));
    const s = field.sorted;
    let lo = 0, hi = s.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (s[m] < v) lo = m + 1; else hi = m; }
    return 0.55 * lin + 0.45 * (lo / (s.length - 1));
  }

  function renderMapImage(field, lutName, hillshade) {
    const { res, vals, vmin, vmax } = field;
    const lut = getLUT(lutName);
    const c = document.createElement("canvas");
    c.width = res; c.height = res;
    const ctx = c.getContext("2d");
    const img = ctx.createImageData(res, res);
    const den = Math.max(1e-9, vmax - vmin);
    // light from the north-west, elevated 45°
    const lx = -0.55, ly = -0.55, lz = 0.63;
    const zScale = res * 0.9;
    for (let j = 0; j < res; j++) {
      for (let i = 0; i < res; i++) {
        const k = j * res + i;
        const n = field.disp[k];
        const li = Math.max(0, Math.min(255, Math.round(n * 255))) * 3;
        let r = lut[li], g = lut[li + 1], b = lut[li + 2];
        if (hillshade) {
          const i0 = Math.max(0, i - 1), i1 = Math.min(res - 1, i + 1);
          const j0 = Math.max(0, j - 1), j1 = Math.min(res - 1, j + 1);
          const dx = ((vals[j * res + i1] - vals[j * res + i0]) / den) * zScale / (i1 - i0);
          const dy = ((vals[j1 * res + i] - vals[j0 * res + i]) / den) * zScale / (j1 - j0);
          const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1);
          const lam = Math.max(0, (-dx * lx - dy * ly + lz) * inv);
          const s = 0.58 + 0.55 * lam;
          r = Math.min(255, r * s); g = Math.min(255, g * s); b = Math.min(255, b * s);
        }
        const o = k * 4;
        img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  // marching squares iso-lines on a coarser grid -> normalised segment list
  function contourSegments(field, nLevels) {
    const src = field.res;
    const R = Math.min(src, 160);
    const step = (src - 1) / (R - 1);
    const g = new Float32Array(R * R);
    const den = Math.max(1e-9, field.vmax - field.vmin);
    for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
      const si = Math.round(i * step), sj = Math.round(j * step);
      g[j * R + i] = field.disp[sj * src + si];
    }
    const levels = [];
    for (let l = 1; l <= nLevels; l++) levels.push(l / (nLevels + 1));
    const out = levels.map(() => []);
    const inv = 1 / (R - 1);
    for (let li = 0; li < levels.length; li++) {
      const L = levels[li];
      const seg = out[li];
      for (let j = 0; j < R - 1; j++) {
        for (let i = 0; i < R - 1; i++) {
          const a = g[j * R + i], b = g[j * R + i + 1], c = g[(j + 1) * R + i + 1], d = g[(j + 1) * R + i];
          let idx = 0;
          if (a > L) idx |= 8; if (b > L) idx |= 4; if (c > L) idx |= 2; if (d > L) idx |= 1;
          if (idx === 0 || idx === 15) continue;
          const t = (p, q) => (L - p) / ((q - p) || 1e-9);
          const top = [(i + t(a, b)) * inv, j * inv];
          const right = [(i + 1) * inv, (j + t(b, c)) * inv];
          const bottom = [(i + t(d, c)) * inv, (j + 1) * inv];
          const left = [i * inv, (j + t(a, d)) * inv];
          const push = (p, q) => { seg.push(p[0], p[1], q[0], q[1]); };
          switch (idx) {
            case 1: case 14: push(left, bottom); break;
            case 2: case 13: push(bottom, right); break;
            case 3: case 12: push(left, right); break;
            case 4: case 11: push(top, right); break;
            case 5: push(left, top); push(bottom, right); break;
            case 6: case 9: push(top, bottom); break;
            case 7: case 8: push(left, top); break;
            case 10: push(top, right); push(left, bottom); break;
          }
        }
      }
    }
    return { levels, segs: out };
  }

  // ------------------------------------------------------------------ canvas helper
  function fitCanvas(canvas, aspect) {
    const dpr = Math.min(2.5, global.devicePixelRatio || 1);
    const w = Math.max(200, Math.round(canvas.clientWidth || canvas.parentElement.clientWidth || 400));
    const h = Math.round(aspect ? w * aspect : (canvas.clientHeight || w));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, dpr };
  }

  function fmtNum(v) {
    if (!isFinite(v)) return "—";
    if (Math.abs(v) < 1e-12) return "0";
    if (Math.abs(v) < 1e-3 || Math.abs(v) >= 1e4) return v.toExponential(2);
    return v.toFixed(4);
  }
  function fmtTick(v) {
    const a = Math.abs(v);
    if (a >= 100) return v.toFixed(0);
    if (a >= 10) return v.toFixed(1).replace(/\.0$/, "");
    return v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  }

  // ------------------------------------------------------------------ run container
  function makeRun(cfg) {
    const opt = SIM.createOptimizer(cfg);
    const run = { opt, cfg, snaps: [] };
    snapshot(run);
    return run;
  }
  function snapshot(run) {
    const a = run.opt.agents;
    const n = a.length;
    const xs = new Float32Array(n), ys = new Float32Array(n), ph = new Uint8Array(n);
    for (let i = 0; i < n; i++) { xs[i] = a[i].x; ys[i] = a[i].y; ph[i] = PHASE_IDX[a[i].phase] || 0; }
    const h = run.opt.getHistory();
    const s = h[h.length - 1];
    run.snaps.push({ xs, ys, ph, bx: s.bestX, by: s.bestY, cx: s.centroidX, cy: s.centroidY });
  }

  // ------------------------------------------------------------------ 2D map view
  const MARGIN = { l: 40, r: 10, t: 10, b: 28 };

  function drawMap(canvas, view, run, k, color, ov, probe) {
    const { ctx, w, h } = fitCanvas(canvas, 1);
    const land = view.field.land;
    const pw = w - MARGIN.l - MARGIN.r, ph = h - MARGIN.t - MARGIN.b;
    const X = (x) => MARGIN.l + ((x - land.lb) / land.span) * pw;
    const Y = (y) => MARGIN.t + ((land.ub - y) / land.span) * ph;

    ctx.fillStyle = "#0a1116";
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(MARGIN.l, MARGIN.t, pw, ph);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(view.map, MARGIN.l, MARGIN.t, pw, ph);

    if (ov.contours && view.contours) {
      const { segs } = view.contours;
      for (let li = 0; li < segs.length; li++) {
        const s = segs[li];
        ctx.beginPath();
        for (let q = 0; q < s.length; q += 4) {
          ctx.moveTo(MARGIN.l + s[q] * pw, MARGIN.t + s[q + 1] * ph);
          ctx.lineTo(MARGIN.l + s[q + 2] * pw, MARGIN.t + s[q + 3] * ph);
        }
        ctx.strokeStyle = li % 4 === 3 ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.17)";
        ctx.lineWidth = li % 4 === 3 ? 1.1 : 0.7;
        ctx.stroke();
      }
    }

    // footprint density (cumulative visits up to k)
    if (ov.footprint && run) {
      const G = 72;
      const grid = new Float32Array(G * G);
      let mx = 0;
      for (let t = 0; t <= k; t++) {
        const s = run.snaps[t];
        for (let i = 0; i < s.xs.length; i++) {
          const gx = Math.min(G - 1, Math.max(0, Math.floor(((s.xs[i] - land.lb) / land.span) * G)));
          const gy = Math.min(G - 1, Math.max(0, Math.floor(((land.ub - s.ys[i]) / land.span) * G)));
          const v = ++grid[gy * G + gx];
          if (v > mx) mx = v;
        }
      }
      const fc = view.fpCanvas || (view.fpCanvas = document.createElement("canvas"));
      fc.width = G; fc.height = G;
      const fx = fc.getContext("2d");
      const img = fx.createImageData(G, G);
      const lm = Math.log1p(mx);
      for (let q = 0; q < G * G; q++) {
        const a = grid[q] ? Math.log1p(grid[q]) / lm : 0;
        img.data[q * 4] = 255; img.data[q * 4 + 1] = 255; img.data[q * 4 + 2] = 255;
        img.data[q * 4 + 3] = Math.round(a * 175);
      }
      fx.putImageData(img, 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(fc, MARGIN.l, MARGIN.t, pw, ph);
      ctx.restore();
    }

    // origin cross (for centre-bias reading)
    if (land.lb < 0 && land.ub > 0) {
      ctx.save();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(X(0), MARGIN.t); ctx.lineTo(X(0), MARGIN.t + ph); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(MARGIN.l, Y(0)); ctx.lineTo(MARGIN.l + pw, Y(0)); ctx.stroke();
      ctx.restore();
    }

    // true optima
    for (const [ox, oy] of land.optima) {
      const px = X(ox), py = Y(oy);
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px - 15, py); ctx.lineTo(px - 5, py); ctx.moveTo(px + 5, py); ctx.lineTo(px + 15, py);
      ctx.moveTo(px, py - 15); ctx.lineTo(px, py - 5); ctx.moveTo(px, py + 5); ctx.lineTo(px, py + 15);
      ctx.stroke();
      ctx.restore();
    }

    if (run) {
      const s = run.snaps[k];
      const n = s.xs.length;
      // trails
      if (ov.trails) {
        const L = 14;
        const t0 = Math.max(0, k - L);
        ctx.lineCap = "round";
        for (let i = 0; i < n; i++) {
          for (let t = t0 + 1; t <= k; t++) {
            const a = run.snaps[t - 1], b = run.snaps[t];
            if (i >= a.xs.length) continue;
            const alpha = ((t - t0) / (k - t0 + 1)) * 0.6;
            ctx.strokeStyle = ov.phaseColors ? hexA(PHASE_COLS[b.ph[i]], alpha) : `rgba(255,255,255,${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(X(a.xs[i]), Y(a.ys[i]));
            ctx.lineTo(X(b.xs[i]), Y(b.ys[i]));
            ctx.stroke();
          }
        }
      }
      // best-so-far trajectory
      if (ov.bestPath) {
        ctx.save();
        ctx.strokeStyle = "rgba(250,204,21,0.85)";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        for (let t = 0; t <= k; t++) {
          const q = run.snaps[t];
          if (t === 0) ctx.moveTo(X(q.bx), Y(q.by)); else ctx.lineTo(X(q.bx), Y(q.by));
        }
        ctx.stroke();
        ctx.restore();
      }
      // leader vectors
      if (ov.vectors) {
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        for (let i = 0; i < n; i++) { ctx.moveTo(X(s.xs[i]), Y(s.ys[i])); ctx.lineTo(X(s.bx), Y(s.by)); }
        ctx.stroke();
        ctx.restore();
      }
      // agents
      for (let i = 0; i < n; i++) {
        const px = X(s.xs[i]), py = Y(s.ys[i]);
        const c = ov.phaseColors ? PHASE_COLS[s.ph[i]] : "#e6f6f3";
        ctx.beginPath();
        ctx.arc(px, py, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = hexA(c, 0.16);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px, py, 3.9, 0, Math.PI * 2);
        ctx.fillStyle = c;
        ctx.fill();
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = "rgba(6,12,16,0.9)";
        ctx.stroke();
      }
      // centroid
      if (ov.centroid) {
        const cx = X(s.cx), cy = Y(s.cy);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = "#60a5fa";
        ctx.strokeStyle = "#06121a";
        ctx.lineWidth = 1.5;
        ctx.fillRect(-5, -5, 10, 10);
        ctx.strokeRect(-5, -5, 10, 10);
        ctx.restore();
      }
      // best
      const bx = X(s.bx), by = Y(s.by);
      ctx.save();
      ctx.shadowColor = "rgba(250,204,21,0.9)";
      ctx.shadowBlur = 14;
      star(ctx, bx, by, 9, 4, "#facc15", "#1a1400");
      ctx.restore();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.stroke();
    }

    if (probe && probe.active) {
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(probe.px, probe.py, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(probe.px, MARGIN.t); ctx.lineTo(probe.px, MARGIN.t + ph); ctx.moveTo(MARGIN.l, probe.py); ctx.lineTo(MARGIN.l + pw, probe.py); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // frame + axes
    ctx.strokeStyle = "rgba(160,190,200,0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(MARGIN.l + 0.5, MARGIN.t + 0.5, pw - 1, ph - 1);
    ctx.fillStyle = "#8fa7af";
    ctx.font = "10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    for (let q = 0; q <= 4; q++) {
      const v = land.lb + (land.span * q) / 4;
      const px = X(v), py = Y(v);
      ctx.textAlign = q === 0 ? "left" : q === 4 ? "right" : "center";
      ctx.fillText(fmtTick(v), px, h - 10);
      ctx.beginPath(); ctx.moveTo(px, MARGIN.t + ph); ctx.lineTo(px, MARGIN.t + ph + 4); ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(fmtTick(v), MARGIN.l - 6, py + (q === 0 ? -2 : q === 4 ? 9 : 3.5));
      ctx.beginPath(); ctx.moveTo(MARGIN.l - 4, py); ctx.lineTo(MARGIN.l, py); ctx.stroke();
    }

    if (probe && probe.active) {
      const label = `x₁ ${probe.x.toFixed(3)}   x₂ ${probe.y.toFixed(3)}   f ${probe.f < 0.01 ? probe.f.toExponential(2) : probe.f.toFixed(3)}`;
      ctx.font = "11px ui-monospace, SFMono-Regular, Menlo, monospace";
      const tw = ctx.measureText(label).width + 16;
      const tx = Math.min(w - tw - 8, Math.max(MARGIN.l + 4, probe.px + 12));
      const ty = probe.py > 44 ? probe.py - 32 : probe.py + 14;
      ctx.fillStyle = "rgba(8,14,18,0.9)";
      roundRect(ctx, tx, ty, tw, 22, 6); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.stroke();
      ctx.fillStyle = "#eef7f6";
      ctx.textAlign = "left";
      ctx.fillText(label, tx + 8, ty + 15);
    }
    return { X, Y, pw, ph };
  }

  function star(ctx, x, y, R, r, fill, stroke) {
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const rr = k % 2 === 0 ? R : r;
      if (k === 0) ctx.moveTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
      else ctx.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
    }
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = 1.4; ctx.strokeStyle = stroke; ctx.stroke();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
  }

  // ------------------------------------------------------------------ 3D surface view
  const GRID3 = 58;
  function buildSurface(field, lutName) {
    const G = GRID3, src = field.res;
    const hgt = new Float32Array(G * G);
    const den = Math.max(1e-9, field.vmax - field.vmin);
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const si = Math.round((i / (G - 1)) * (src - 1)), sj = Math.round((j / (G - 1)) * (src - 1));
      const q = sj * src + si;
      hgt[j * G + i] = 0.55 * ((field.vals[q] - field.vmin) / den) + 0.45 * field.disp[q];
    }
    return { G, hgt, lut: getLUT(lutName) };
  }

  function project(cam, x, y, z) {
    // yaw around vertical axis, then pitch
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    const y2 = y * cp + z1 * sp, z2 = -y * sp + z1 * cp;
    const d = cam.dist + z2;
    const f = cam.scale / d;
    return [cam.cx + x1 * f, cam.cy - y2 * f, z2];
  }

  function drawSurface(canvas, view, run, k, color, cam) {
    const { ctx, w, h } = fitCanvas(canvas, 1);
    cam.cx = w / 2; cam.cy = h * 0.5; cam.scale = w * 1.02 * cam.zoom;
    const surf = view.surf;
    const G = surf.G, hgt = surf.hgt, lut = surf.lut;
    const HS = 0.62; // vertical exaggeration
    const key = `${cam.yaw.toFixed(3)}|${cam.pitch.toFixed(3)}|${cam.zoom.toFixed(3)}|${w}|${view.version}`;
    if (!view.surfCache || view.surfKey !== key || view.surfCache.width !== canvas.width) {
      const off = document.createElement("canvas");
      off.width = canvas.width; off.height = canvas.height;
      const o = off.getContext("2d");
      o.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      const bg = o.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#0d1a21"); bg.addColorStop(1, "#060b0e");
      o.fillStyle = bg; o.fillRect(0, 0, w, h);
      // project vertices
      const P = new Float32Array(G * G * 3);
      for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
        const x = (i / (G - 1)) * 2 - 1, z = (j / (G - 1)) * 2 - 1;
        const p = project(cam, x, hgt[j * G + i] * HS - 0.3, z);
        const q = (j * G + i) * 3;
        P[q] = p[0]; P[q + 1] = p[1]; P[q + 2] = p[2];
      }
      // ground plane with soft shadow and corner posts
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => project(cam, x, -0.3, z));
      o.beginPath();
      corners.forEach((c, i) => { if (i === 0) o.moveTo(c[0], c[1]); else o.lineTo(c[0], c[1]); });
      o.closePath();
      o.fillStyle = "rgba(45,212,191,0.05)"; o.fill();
      o.strokeStyle = "rgba(150,190,200,0.22)"; o.lineWidth = 1; o.stroke();
      for (const [cxn, czn] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const i0 = cxn < 0 ? 0 : G - 1, j0 = czn < 0 ? 0 : G - 1;
        const top = project(cam, cxn, hgt[j0 * G + i0] * HS - 0.3, czn), bot = project(cam, cxn, -0.3, czn);
        o.beginPath(); o.moveTo(top[0], top[1]); o.lineTo(bot[0], bot[1]); o.stroke();
      }
      // quads sorted far -> near
      const nQ = (G - 1) * (G - 1);
      const order = new Uint32Array(nQ);
      const depth = new Float32Array(nQ);
      for (let j = 0; j < G - 1; j++) for (let i = 0; i < G - 1; i++) {
        const q = j * (G - 1) + i;
        order[q] = q;
        const a = (j * G + i) * 3, b = (j * G + i + 1) * 3, c = ((j + 1) * G + i + 1) * 3, d = ((j + 1) * G + i) * 3;
        depth[q] = P[a + 2] + P[b + 2] + P[c + 2] + P[d + 2];
      }
      order.sort((p, q) => depth[q] - depth[p]);
      const lx = -0.45, ly = 0.8, lz = -0.4;
      for (let n = 0; n < nQ; n++) {
        const q = order[n];
        const j = Math.floor(q / (G - 1)), i = q % (G - 1);
        const ia = j * G + i, ib = j * G + i + 1, ic = (j + 1) * G + i + 1, id = (j + 1) * G + i;
        const hv = (hgt[ia] + hgt[ib] + hgt[ic] + hgt[id]) / 4;
        const dx = ((hgt[ib] + hgt[ic]) - (hgt[ia] + hgt[id])) * 0.5 * HS * (G - 1) / 2;
        const dz = ((hgt[id] + hgt[ic]) - (hgt[ia] + hgt[ib])) * 0.5 * HS * (G - 1) / 2;
        const inv = 1 / Math.sqrt(dx * dx + dz * dz + 1);
        const lam = Math.max(0, (-dx * lx + ly - dz * lz) * inv);
        const s = 0.42 + 0.7 * lam;
        const li = Math.max(0, Math.min(255, Math.round(hv * 255))) * 3;
        o.fillStyle = `rgb(${Math.min(255, lut[li] * s) | 0},${Math.min(255, lut[li + 1] * s) | 0},${Math.min(255, lut[li + 2] * s) | 0})`;
        o.beginPath();
        o.moveTo(P[ia * 3], P[ia * 3 + 1]); o.lineTo(P[ib * 3], P[ib * 3 + 1]);
        o.lineTo(P[ic * 3], P[ic * 3 + 1]); o.lineTo(P[id * 3], P[id * 3 + 1]);
        o.closePath();
        o.fill();
        o.strokeStyle = o.fillStyle;
        o.lineWidth = 0.6;
        o.stroke();
      }
      // wire grid accents
      o.strokeStyle = "rgba(255,255,255,0.07)";
      o.lineWidth = 0.6;
      for (let j = 0; j < G; j += 6) {
        o.beginPath();
        for (let i = 0; i < G; i++) { const q = (j * G + i) * 3; if (i === 0) o.moveTo(P[q], P[q + 1]); else o.lineTo(P[q], P[q + 1]); }
        o.stroke();
      }
      for (let i = 0; i < G; i += 6) {
        o.beginPath();
        for (let j = 0; j < G; j++) { const q = (j * G + i) * 3; if (j === 0) o.moveTo(P[q], P[q + 1]); else o.lineTo(P[q], P[q + 1]); }
        o.stroke();
      }
      view.surfCache = off; view.surfKey = key;
    }
    ctx.drawImage(view.surfCache, 0, 0, w, h);
    const land = view.field.land;
    const toW = (x, y) => {
      const nx = ((x - land.lb) / land.span) * 2 - 1;
      const nz = ((land.ub - y) / land.span) * 2 - 1;
      return [nx, nz];
    };
    // optima pins
    for (const [ox, oy] of land.optima) {
      const [nx, nz] = toW(ox, oy);
      const f = land.evaluate(ox, oy);
      const p0 = project(cam, nx, normVal(view.field, f) * HS - 0.3, nz);
      const p1 = project(cam, nx, normVal(view.field, f) * HS - 0.3 + 0.28, nz);
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      ctx.beginPath(); ctx.arc(p1[0], p1[1], 4, 0, Math.PI * 2); ctx.stroke();
    }
    if (!run) return;
    const s = run.snaps[k];
    const pts = [];
    for (let i = 0; i < s.xs.length; i++) {
      const [nx, nz] = toW(s.xs[i], s.ys[i]);
      const hv = normVal(view.field, land.evaluate(s.xs[i], s.ys[i]));
      const p = project(cam, nx, hv * HS - 0.3 + 0.025, nz);
      const g = project(cam, nx, -0.3, nz);
      pts.push([p, g, s.ph[i]]);
    }
    pts.sort((a, b) => b[0][2] - a[0][2]);
    for (const [p, g, phx] of pts) {
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(g[0], g[1]); ctx.stroke();
      ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, Math.PI * 2); ctx.fillStyle = hexA(PHASE_COLS[phx], 0.2); ctx.fill();
      ctx.beginPath(); ctx.arc(p[0], p[1], 3.6, 0, Math.PI * 2); ctx.fillStyle = PHASE_COLS[phx]; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = "#050a0d"; ctx.stroke();
    }
    const [bxn, bzn] = toW(s.bx, s.by);
    const bp = project(cam, bxn, normVal(view.field, land.evaluate(s.bx, s.by)) * HS - 0.3 + 0.05, bzn);
    ctx.save();
    ctx.shadowColor = "rgba(250,204,21,0.9)"; ctx.shadowBlur = 14;
    star(ctx, bp[0], bp[1], 9, 4, "#facc15", "#1a1400");
    ctx.restore();
    ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bp[0], bp[1], 13, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(200,220,225,0.55)";
    ctx.font = "11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "left";
    ctx.fillText("drag to orbit · wheel to zoom", 12, h - 12);
  }

  // ------------------------------------------------------------------ charts
  function drawChart(canvas, series, opts) {
    const { ctx, w, h } = fitCanvas(canvas, opts.aspect || 0.5);
    const pad = { l: 46, r: 14, t: 34, b: 28 };
    ctx.fillStyle = "#0c151b";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#d4e2e6";
    ctx.font = "600 11.5px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(opts.title, pad.l, 16);
    if (opts.subtitle) {
      ctx.fillStyle = "#7f979e";
      ctx.font = "10.5px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(opts.subtitle, pad.l, 29);
    }
    const pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
    let minY = opts.minY, maxY = opts.maxY, maxX = 1;
    let autoMin = minY === undefined, autoMax = maxY === undefined;
    if (autoMin) minY = Infinity;
    if (autoMax) maxY = -Infinity;
    for (const s of series) {
      const vals = s.values;
      const xm = s.xs ? s.xs[s.xs.length - 1] : vals.length - 1;
      if (xm > maxX) maxX = xm;
      for (const v of vals) {
        if (!isFinite(v)) continue;
        if (autoMin && v < minY) minY = v;
        if (autoMax && v > maxY) maxY = v;
      }
      if (s.lo) for (const v of s.lo) if (autoMin && isFinite(v) && v < minY) minY = v;
      if (s.hi) for (const v of s.hi) if (autoMax && isFinite(v) && v > maxY) maxY = v;
    }
    if (opts.maxX) maxX = opts.maxX;
    if (!isFinite(minY) || !isFinite(maxY)) { minY = 0; maxY = 1; }
    if (maxY - minY < 1e-6) { maxY += 0.5; minY -= 0.5; }
    if (autoMin || autoMax) {
      const span = maxY - minY;
      if (autoMin) minY -= span * 0.04;
      if (autoMax) maxY += span * 0.06;
    }
    const Xv = (v) => pad.l + (v / Math.max(1e-9, maxX)) * pw;
    let curS = null;
    const X = (i) => Xv(curS && curS.xs ? curS.xs[i] : i);
    const Y = (v) => pad.t + ph * (1 - (v - minY) / (maxY - minY));
    ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "right";
    for (let g = 0; g <= 4; g++) {
      const v = minY + ((maxY - minY) * g) / 4;
      const y = Y(v);
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
      ctx.fillStyle = "#7f979e";
      ctx.fillText(opts.yFmt ? opts.yFmt(v) : v.toFixed(1), pad.l - 6, y + 3.5);
    }
    ctx.textAlign = "center";
    const xFmt = opts.xFmt || ((v) => String(Math.round(v)));
    for (let g = 0; g <= 4; g++) {
      const v = (maxX * g) / 4;
      ctx.fillStyle = "#7f979e";
      ctx.textAlign = g === 0 ? "left" : g === 4 ? "right" : "center";
      ctx.fillText(xFmt(v), Xv(v), h - 10);
    }
    ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.beginPath(); ctx.moveTo(pad.l, pad.t + ph); ctx.lineTo(w - pad.r, pad.t + ph); ctx.stroke();
    // bands
    for (const s of series) {
      if (!s.lo || !s.hi) continue;
      curS = s;
      ctx.beginPath();
      for (let i = 0; i < s.hi.length; i++) { const x = X(i), y = Y(s.hi[i]); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      for (let i = s.lo.length - 1; i >= 0; i--) ctx.lineTo(X(i), Y(s.lo[i]));
      ctx.closePath();
      ctx.fillStyle = hexA(s.color, 0.16);
      ctx.fill();
    }
    for (const s of series) {
      if (s.values.length < 2) continue;
      curS = s;
      ctx.save();
      if (s.fill) {
        ctx.beginPath();
        ctx.moveTo(X(0), Y(minY));
        for (let i = 0; i < s.values.length; i++) ctx.lineTo(X(i), Y(s.values[i]));
        ctx.lineTo(X(s.values.length - 1), Y(minY));
        ctx.closePath();
        const gr = ctx.createLinearGradient(0, pad.t, 0, pad.t + ph);
        gr.addColorStop(0, hexA(s.color, 0.22)); gr.addColorStop(1, hexA(s.color, 0));
        ctx.fillStyle = gr; ctx.fill();
      }
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width || 2;
      ctx.lineJoin = "round";
      if (s.dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let i = 0; i < s.values.length; i++) {
        const x = X(i), y = Y(s.values[i]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    // cursor
    curS = null;
    if (opts.cursor !== undefined && opts.cursor !== null) {
      const x = Xv(opts.cursor);
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + ph); ctx.stroke();
      ctx.setLineDash([]);
      for (const s of series) {
        let ci = Math.min(s.values.length - 1, Math.round(opts.cursor));
        if (s.xs) { ci = 0; while (ci + 1 < s.xs.length && s.xs[ci + 1] <= opts.cursor) ci++; }
        const v = s.values[ci];
        if (v === undefined || !isFinite(v)) continue;
        ctx.beginPath(); ctx.arc(x, Y(v), 3.2, 0, Math.PI * 2);
        ctx.fillStyle = s.color; ctx.fill();
      }
    }
    // legend (inside plot, top-right, on a backdrop)
    const items = opts.noLegend ? [] : series.filter(s => s.label);
    if (items.length) {
      ctx.font = "10.5px system-ui, -apple-system, Segoe UI, sans-serif";
      const lw = Math.max(...items.map(s => ctx.measureText(s.label).width)) + 32;
      const lh = items.length * 15 + 8;
      const bx = w - pad.r - lw - 4, by = pad.t + 4;
      ctx.fillStyle = "rgba(9,16,21,0.82)";
      roundRect(ctx, bx, by, lw, lh, 6); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.stroke();
      items.forEach((s, q) => {
        const y = by + 12 + q * 15;
        ctx.strokeStyle = s.color; ctx.lineWidth = 2.2;
        ctx.setLineDash(s.dashed ? [4, 3] : []);
        ctx.beginPath(); ctx.moveTo(bx + 8, y - 3.5); ctx.lineTo(bx + 22, y - 3.5); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#cfdde1"; ctx.textAlign = "left";
        ctx.fillText(s.label, bx + 27, y);
      });
    }
  }

  function drawBoxPlot(canvas, groups) {
    const { ctx, w, h } = fitCanvas(canvas, 0.5);
    const pad = { l: 56, r: 16, t: 34, b: 30 };
    ctx.fillStyle = "#0c151b"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#d4e2e6";
    ctx.font = "600 11.5px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("FINAL ERROR DISTRIBUTION", pad.l, 16);
    ctx.fillStyle = "#7f979e";
    ctx.font = "10.5px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText("log₁₀ |f(X*) − f*| per seeded trial · box = IQR, whiskers = 1.5 IQR", pad.l, 29);
    const all = groups.flatMap(g => g.values.map(v => Math.log10(Math.max(1e-12, v))));
    let lo = Math.min(...all), hi = Math.max(...all);
    if (hi - lo < 0.5) { hi += 0.5; lo -= 0.5; }
    lo = Math.floor(lo); hi = Math.ceil(hi);
    const pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
    const Y = (v) => pad.t + ph * (1 - (v - lo) / (hi - lo));
    ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "right";
    const step = Math.max(1, Math.ceil((hi - lo) / 6));
    for (let v = lo; v <= hi; v += step) {
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.beginPath(); ctx.moveTo(pad.l, Y(v)); ctx.lineTo(w - pad.r, Y(v)); ctx.stroke();
      ctx.fillStyle = "#7f979e";
      ctx.fillText(`1e${v}`, pad.l - 6, Y(v) + 3.5);
    }
    const n = groups.length;
    groups.forEach((g, gi) => {
      const cx = pad.l + pw * ((gi + 0.5) / n);
      const bw = Math.min(90, pw / n * 0.36);
      const vals = g.values.map(v => Math.log10(Math.max(1e-12, v))).sort((a, b) => a - b);
      const q = (p) => { const idx = (vals.length - 1) * p; const a = Math.floor(idx), b = Math.ceil(idx); return vals[a] + (vals[b] - vals[a]) * (idx - a); };
      const q1 = q(0.25), q2 = q(0.5), q3 = q(0.75), iqr = q3 - q1;
      const wlo = vals.find(v => v >= q1 - 1.5 * iqr), whi = [...vals].reverse().find(v => v <= q3 + 1.5 * iqr);
      ctx.strokeStyle = hexA(g.color, 0.9); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx, Y(wlo)); ctx.lineTo(cx, Y(q1)); ctx.moveTo(cx, Y(q3)); ctx.lineTo(cx, Y(whi)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - bw * 0.25, Y(wlo)); ctx.lineTo(cx + bw * 0.25, Y(wlo)); ctx.moveTo(cx - bw * 0.25, Y(whi)); ctx.lineTo(cx + bw * 0.25, Y(whi)); ctx.stroke();
      ctx.fillStyle = hexA(g.color, 0.18);
      ctx.fillRect(cx - bw / 2, Y(q3), bw, Y(q1) - Y(q3));
      ctx.strokeRect(cx - bw / 2, Y(q3), bw, Y(q1) - Y(q3));
      ctx.strokeStyle = g.color; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(cx - bw / 2, Y(q2)); ctx.lineTo(cx + bw / 2, Y(q2)); ctx.stroke();
      // jittered strip
      let seed = 7 + gi * 13;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (const v of vals) {
        const jx = cx + bw * 0.62 + rnd() * bw * 0.4;
        ctx.beginPath(); ctx.arc(jx, Y(v), 2.6, 0, Math.PI * 2);
        ctx.fillStyle = hexA(g.color, 0.85); ctx.fill();
      }
      ctx.fillStyle = "#e3eef1";
      ctx.font = "600 11.5px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(g.label, cx, h - 10);
    });
  }

  // ------------------------------------------------------------------ statistics
  const STATS = global.BioOptStats;
  const fmtFE = (v) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(v >= 1e4 ? 0 : 1)}k` : String(Math.round(v)));

  // ------------------------------------------------------------------ controller
  function initLab() {
    const $ = (id) => document.getElementById(id);
    const els = {
      modeSeg: $("labModeSeg"), viewSeg: $("labViewSeg"),
      algoA: $("labAlgoA"), algoB: $("labAlgoB"), algoBWrap: $("labAlgoBWrap"), info: $("labAlgoInfo"),
      bench: $("labBench"), benchDesc: $("labBenchDesc"), cmap: $("labCmap"), shift: $("labShiftOpt"),
      budgetSeg: $("labBudgetSeg"), budgetNote: $("labBudgetNote"),
      pop: $("labPop"), popVal: $("labPopVal"), maxIter: $("labMaxIter"), maxIterVal: $("labMaxIterVal"),
      speed: $("labSpeed"), speedVal: $("labSpeedVal"), seed: $("labSeed"), randSeed: $("labRandSeed"),
      stepScale: $("labStepScale"), stepScaleVal: $("labStepScaleVal"), escapeRate: $("labEscapeRate"), escapeRateVal: $("labEscapeRateVal"),
      ov: {
        trails: $("ovTrails"), bestPath: $("ovBestPath"), vectors: $("ovVectors"), contours: $("ovContours"),
        hillshade: $("ovHillshade"), centroid: $("ovCentroid"), phaseColors: $("ovPhase"), footprint: $("ovFootprint")
      },
      play: $("labPlayBtn"), step: $("labStepBtn"), step10: $("labStep10Btn"), reset: $("labResetBtn"),
      scrub: $("labScrub"), iterLabel: $("labIterLabel"), live: $("labLiveBtn"), progress: $("labProgressFill"),
      snap: $("labSnapBtn"), exportCsv: $("labExportCsv"), exportJson: $("labExportJson"),
      stage: $("labStageGrid"), panelB: $("labPanelB"),
      canvasA: $("labCanvasA"), canvasB: $("labCanvasB"), titleA: $("labTitleA"), titleB: $("labTitleB"),
      statsA: $("labStatsA"), statsB: $("labStatsB"), badgeA: $("labBadgeA"), badgeB: $("labBadgeB"),
      cbar: $("labColorbar"), cbarMin: $("labCbarMin"), cbarMax: $("labCbarMax"),
      chartConv: $("chartConvergence"), chartXpl: $("chartXplXpt"), chartDiv: $("chartDiversity"),
      batchBtn: $("labBatchBtn"), batchTrials: $("labBatchTrials"), batchProg: $("labBatchProgress"), batchBar: $("labBatchBar"),
      batchOut: $("labBatchOutput"), batchConv: $("batchConv"), batchBox: $("batchBox"), batchTable: $("labBatchTable"), batchVerdict: $("labBatchVerdict")
    };
    if (!els.algoA) return null;

    const KIND_LABEL = { Recent: "Recent (2024–2026)", Variant: "Enhanced variants", Classic: "Classic insect-inspired", Baseline: "Baselines" };
    for (const sel of [els.algoA, els.algoB]) {
      for (const kind of ["Recent", "Variant", "Classic", "Baseline"]) {
        const list = SIM.ALGO_LIST.filter(a => a.kind === kind);
        if (!list.length) continue;
        const og = document.createElement("optgroup");
        og.label = KIND_LABEL[kind];
        for (const a of list) og.appendChild(new Option(a.name, a.id));
        sel.appendChild(og);
      }
    }
    els.algoA.value = "sboa";
    els.algoB.value = "mesboa";
    for (const key of Object.keys(SIM.BENCHMARKS)) {
      const b = SIM.BENCHMARKS[key];
      els.bench.add(new Option(`${b.name} — ${b.category}`, b.id));
    }
    els.bench.value = "rastrigin";

    const st = {
      budget: "fe",
      compare: true, view: "2d", playing: false, raf: null, last: 0,
      runA: null, runB: null, viewIter: null,
      mapView: { field: null, map: null, contours: null, surf: null, version: 0 },
      cam: { yaw: -0.72, pitch: 0.62, zoom: 1.0, dist: 3.2 },
      probeA: { active: false }, probeB: { active: false },
      batch: null, batchRunning: false
    };

    const ov = () => {
      const o = {};
      for (const k in els.ov) o[k] = !!(els.ov[k] && els.ov[k].checked);
      return o;
    };
    const shift = () => (els.shift.checked ? [0.78, -0.62] : [0, 0]);
    const cfg = (algoId, seedOverride) => {
      const [sx, sy] = shift();
      return {
        algoId, benchId: els.bench.value,
        popSize: parseInt(els.pop.value, 10), maxIter: parseInt(els.maxIter.value, 10),
        budget: st.budget, maxFE: parseInt(els.pop.value, 10) * parseInt(els.maxIter.value, 10),
        seed: seedOverride !== undefined ? seedOverride : (parseInt(els.seed.value, 10) || 42),
        shiftX: sx, shiftY: sy,
        stepScale: parseFloat(els.stepScale.value), escapeRate: parseFloat(els.escapeRate.value)
      };
    };
    const shortName = (id) => ({ de: "DE", pso: "PSO", po_puma: "PO", choa: "ChOA", coyote: "COA", beluga: "Beluga", aoa_arch: "AOA" }[id] || id.toUpperCase());

    function renderInfo() {
      const id = els.algoA.value;
      const a = DATA.algorithms.find(x => x.id === id);
      if (!a) {
        const base = SIM.ALGO_LIST.find(x => x.id === id);
        els.info.innerHTML = `<div class="ai-kicker">Classical baseline</div><div class="ai-title">${base ? base.name : id}</div><p>Reference optimizer for head-to-head comparison against recent bio-inspired methods.</p>`;
        return;
      }
      els.info.innerHTML = `
        <div class="ai-kicker">${a.year} · ${a.family}</div>
        <div class="ai-title">${a.name}</div>
        <p>${a.tagline}</p>
        <div class="ai-ops">${a.operators.slice(0, 4).map(o => `<span>${o}</span>`).join("")}</div>
        <button type="button" class="ai-link" data-article="${a.id}">Open mechanism article →</button>`;
      const btn = els.info.querySelector("[data-article]");
      btn && btn.addEventListener("click", () => document.dispatchEvent(new CustomEvent("bioopt:open-article", { detail: { id: a.id } })));
    }

    function rebuildField() {
      const [sx, sy] = shift();
      const land = SIM.makeLandscape(els.bench.value, sx, sy);
      const field = computeField(land, 360);
      st.mapView.field = field;
      st.mapView.contours = contourSegments(field, 15);
      rebuildColors();
      const meta = SIM.BENCHMARKS[els.bench.value];
      els.benchDesc.innerHTML = `${meta.desc}${els.shift.checked ? ' <span class="warn-pill">optimum shifted off-origin</span>' : ""}`;
    }
    function rebuildColors() {
      const v = st.mapView;
      v.map = renderMapImage(v.field, els.cmap.value, els.ov.hillshade.checked);
      v.surf = buildSurface(v.field, els.cmap.value);
      v.version++;
      els.cbar.style.background = cssGradient(els.cmap.value);
      els.cbarMin.textContent = "0";
      els.cbarMax.textContent = Math.expm1(v.field.vmax).toPrecision(3);
    }

    function lastIndex() {
      if (!st.runA) return 0;
      return Math.max(st.runA.snaps.length, st.compare && st.runB ? st.runB.snaps.length : 0) - 1;
    }
    function curIter() {
      const max = lastIndex();
      return st.viewIter === null ? max : Math.min(st.viewIter, max);
    }
    const kOf = (run, k) => Math.min(k, run.snaps.length - 1);
    const allDone = () => st.runA.opt.isDone() && (!st.compare || !st.runB || st.runB.opt.isDone());
    function updateBudgetNote() {
      const n = parseInt(els.pop.value, 10), T = parseInt(els.maxIter.value, 10);
      els.budgetNote.innerHTML = st.budget === "fe"
        ? `Each optimizer stops after exactly <b>${(n * T).toLocaleString()}</b> evaluations (N × T); iteration counts differ by algorithm.`
        : `Each optimizer runs <b>${T}</b> iterations; evaluations spent per iteration differ by algorithm, so results are not budget-fair.`;
    }

    function statsHTML(run, k) {
      const h = run.opt.getHistory();
      const fin = run.opt.isDone() && k >= h.length - 1;
      const s = h[Math.min(k, h.length - 1)];
      return `
        <div class="tele-cell"><span>Iteration</span><strong>${s.iter}<small>${fin ? " · done" : st.budget === "iter" ? " / " + run.opt.getMaxIter() : ""}</small></strong></div>
        <div class="tele-cell"><span>Best f(X*)</span><strong>${fmtNum(s.bestFit)}</strong></div>
        <div class="tele-cell"><span>Error |Δf|</span><strong>${fmtNum(s.bestErr)}</strong></div>
        <div class="tele-cell"><span>XPL / XPT</span><strong>${s.xpl.toFixed(0)}<small>%</small> / ${s.xpt.toFixed(0)}<small>%</small></strong></div>
        <div class="tele-cell"><span>Diversity</span><strong>${(s.normDiversity * 100).toFixed(1)}<small>%</small></strong></div>
        <div class="tele-cell"><span>Evaluations</span><strong>${s.feCount.toLocaleString()}${st.budget === "fe" ? `<small> / ${run.opt.getMaxFE().toLocaleString()}</small>` : ""}</strong></div>`;
    }
    function phaseMix(run, k) {
      const s = run.snaps[k];
      const c = [0, 0, 0];
      for (let i = 0; i < s.ph.length; i++) c[s.ph[i]]++;
      const n = s.ph.length;
      return `<span class="mix"><i style="width:${(c[0] / n * 100).toFixed(1)}%;background:${PHASE.explore}"></i><i style="width:${(c[1] / n * 100).toFixed(1)}%;background:${PHASE.exploit}"></i><i style="width:${(c[2] / n * 100).toFixed(1)}%;background:${PHASE.escape}"></i></span>`;
    }

    function renderAll() {
      if (!st.runA) return;
      const k = curIter();
      const o = ov();
      if (st.view === "2d") {
        drawMap(els.canvasA, st.mapView, st.runA, kOf(st.runA, k), COL_A, o, st.probeA);
        if (st.compare && st.runB) drawMap(els.canvasB, st.mapView, st.runB, kOf(st.runB, k), COL_B, o, st.probeB);
      } else {
        drawSurface(els.canvasA, st.mapView, st.runA, kOf(st.runA, k), COL_A, st.cam);
        if (st.compare && st.runB) drawSurface(els.canvasB, st.mapView, st.runB, kOf(st.runB, k), COL_B, st.cam);
      }
      els.statsA.innerHTML = statsHTML(st.runA, kOf(st.runA, k));
      els.badgeA.innerHTML = phaseMix(st.runA, kOf(st.runA, k));
      if (st.compare && st.runB) {
        els.statsB.innerHTML = statsHTML(st.runB, kOf(st.runB, k));
        els.badgeB.innerHTML = phaseMix(st.runB, kOf(st.runB, k));
      }
      const max = lastIndex();
      const feMode = st.budget === "fe";
      const fA = st.runA.opt.getHistory()[kOf(st.runA, k)].feCount;
      const progress = feMode
        ? Math.max(st.runA.opt.getFE(), st.compare && st.runB ? st.runB.opt.getFE() : 0) / st.runA.opt.getMaxFE()
        : max / st.runA.opt.getMaxIter();
      els.scrub.max = String(Math.max(1, allDone() ? max : feMode ? Math.ceil(max / Math.max(0.02, progress)) : st.runA.opt.getMaxIter()));
      els.scrub.value = String(k);
      els.progress.style.width = `${Math.min(100, progress * 100)}%`;
      els.iterLabel.textContent = (st.viewIter === null ? "" : "replay ") + `t = ${k}` + (feMode ? ` · ${fA.toLocaleString()} / ${st.runA.opt.getMaxFE().toLocaleString()} evals` : ` / ${st.runA.opt.getMaxIter()}`);
      els.live.classList.toggle("is-hidden", st.viewIter === null);

      const hA = st.runA.opt.getHistory();
      const hB = st.compare && st.runB ? st.runB.opt.getHistory() : null;
      const nA = shortName(els.algoA.value), nB = shortName(els.algoB.value);
      const xsA = feMode ? hA.map(d => d.feCount) : null, xsB = hB && feMode ? hB.map(d => d.feCount) : null;
      const maxX = feMode ? st.runA.opt.getMaxFE() : st.runA.opt.getMaxIter();
      const cursor = feMode ? fA : k;
      const xl = feMode ? "objective evaluations" : "iteration";
      const xFmt = feMode ? fmtFE : undefined;
      const conv = [{ label: nA, color: COL_A, values: hA.map(d => d.logErr), xs: xsA, fill: !hB }];
      if (hB) conv.push({ label: nB, color: COL_B, values: hB.map(d => d.logErr), xs: xsB });
      drawChart(els.chartConv, conv, { title: "CONVERGENCE", subtitle: `log₁₀ |f(X*) − f*| vs ${xl}`, yFmt: v => v.toFixed(1), cursor, maxX, xFmt });
      const xp = [{ label: `${nA} XPL`, color: COL_A, values: hA.map(d => d.xpl), xs: xsA }, { label: `${nA} XPT`, color: "#fde047", dashed: true, values: hA.map(d => d.xpt), xs: xsA }];
      if (hB) xp.push({ label: `${nB} XPL`, color: COL_B, values: hB.map(d => d.xpl), xs: xsB });
      drawChart(els.chartXpl, xp, { title: "EXPLORATION / EXPLOITATION", subtitle: `Hussain et al. diversity ratio (%) vs ${xl}`, minY: 0, maxY: 100, yFmt: v => `${Math.round(v)}%`, cursor, maxX, xFmt });
      const dv = [{ label: nA, color: "#38bdf8", values: hA.map(d => d.normDiversity * 100), xs: xsA, fill: !hB }];
      if (hB) dv.push({ label: nB, color: "#f472b6", values: hB.map(d => d.normDiversity * 100), xs: xsB });
      drawChart(els.chartDiv, dv, { title: "SWARM DIVERSITY", subtitle: `distance to centroid (% of span) vs ${xl}`, minY: 0, yFmt: v => `${v.toFixed(0)}%`, cursor, maxX, xFmt });
    }

    function resetSim() {
      stopPlay();
      st.viewIter = null;
      st.runA = makeRun(cfg(els.algoA.value));
      st.runB = st.compare ? makeRun(cfg(els.algoB.value)) : null;
      els.titleA.textContent = els.algoA.options[els.algoA.selectedIndex].text;
      if (st.compare) els.titleB.textContent = els.algoB.options[els.algoB.selectedIndex].text;
      renderInfo();
      updateBudgetNote();
      renderAll();
    }
    function fullReset() { rebuildField(); resetSim(); }

    function stepOnce() {
      if (!st.runA || allDone()) return false;
      if (!st.runA.opt.isDone()) { st.runA.opt.step(); snapshot(st.runA); }
      if (st.compare && st.runB && !st.runB.opt.isDone()) { st.runB.opt.step(); snapshot(st.runB); }
      return true;
    }
    function stopPlay() {
      st.playing = false;
      if (st.raf) cancelAnimationFrame(st.raf);
      st.raf = null;
      els.play.innerHTML = '<span class="ico">▶</span> Run';
      els.play.classList.remove("is-running");
    }
    function startPlay() {
      if (allDone()) resetSim();
      st.viewIter = null;
      st.playing = true;
      els.play.innerHTML = '<span class="ico">❚❚</span> Pause';
      els.play.classList.add("is-running");
      st.last = performance.now();
      let acc = 0;
      const loop = (now) => {
        if (!st.playing) return;
        const ips = parseInt(els.speed.value, 10) || 20;
        acc += (now - st.last) * ips / 1000;
        st.last = now;
        let n = Math.min(8, Math.floor(acc));
        if (n > 0) {
          acc -= n;
          let moved = false;
          while (n-- > 0) moved = stepOnce() || moved;
          renderAll();
          if (!moved || allDone()) { stopPlay(); renderAll(); return; }
        }
        st.raf = requestAnimationFrame(loop);
      };
      st.raf = requestAnimationFrame(loop);
    }

    function setMode(compare) {
      st.compare = compare;
      els.modeSeg.querySelectorAll("button").forEach(b => b.classList.toggle("active", (b.dataset.mode === "compare") === compare));
      els.algoBWrap.style.display = compare ? "" : "none";
      els.panelB.style.display = compare ? "" : "none";
      els.stage.classList.toggle("single-mode", !compare);
      resetSim();
    }
    function setView(v) {
      st.view = v;
      els.viewSeg.querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.view === v));
      els.stage.classList.toggle("is-3d", v === "3d");
      renderAll();
    }

    // probes & 3D orbit
    function bindCanvas(canvas, getRun, probe) {
      let drag = null;
      canvas.addEventListener("pointerdown", (e) => {
        if (st.view !== "3d") return;
        drag = { x: e.clientX, y: e.clientY, yaw: st.cam.yaw, pitch: st.cam.pitch };
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener("pointerup", () => { drag = null; });
      canvas.addEventListener("pointermove", (e) => {
        if (st.view === "3d") {
          if (drag) {
            st.cam.yaw = drag.yaw + (e.clientX - drag.x) * 0.008;
            st.cam.pitch = Math.max(0.12, Math.min(1.35, drag.pitch + (e.clientY - drag.y) * 0.006));
            renderAll();
          }
          return;
        }
        const run = getRun();
        if (!run) return;
        const rect = canvas.getBoundingClientRect();
        const px = e.clientX - rect.left, py = e.clientY - rect.top;
        const land = st.mapView.field.land;
        const pw = rect.width - MARGIN.l - MARGIN.r, ph = rect.height - MARGIN.t - MARGIN.b;
        const x = land.lb + ((px - MARGIN.l) / pw) * land.span;
        const y = land.ub - ((py - MARGIN.t) / ph) * land.span;
        if (x < land.lb || x > land.ub || y < land.lb || y > land.ub) { probe.active = false; renderAll(); return; }
        Object.assign(probe, { active: true, px, py, x, y, f: land.evaluate(x, y) });
        renderAll();
      });
      canvas.addEventListener("pointerleave", () => { probe.active = false; renderAll(); });
      canvas.addEventListener("wheel", (e) => {
        if (st.view !== "3d") return;
        e.preventDefault();
        st.cam.zoom = Math.max(0.6, Math.min(1.8, st.cam.zoom * (e.deltaY > 0 ? 0.94 : 1.06)));
        renderAll();
      }, { passive: false });
    }
    bindCanvas(els.canvasA, () => st.runA, st.probeA);
    bindCanvas(els.canvasB, () => st.runB, st.probeB);

    // controls
    els.modeSeg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setMode(b.dataset.mode === "compare"); });
    els.budgetSeg.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      st.budget = b.dataset.budget;
      els.budgetSeg.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b));
      resetSim();
    });
    els.pop.addEventListener("input", () => updateBudgetNote());
    els.maxIter.addEventListener("input", () => updateBudgetNote());
    els.viewSeg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setView(b.dataset.view); });
    [els.algoA, els.algoB].forEach(el => el.addEventListener("change", resetSim));
    [els.bench, els.shift].forEach(el => el.addEventListener("change", fullReset));
    els.cmap.addEventListener("change", () => { rebuildColors(); renderAll(); });
    els.ov.hillshade.addEventListener("change", () => { rebuildColors(); renderAll(); });
    ["trails", "bestPath", "vectors", "contours", "centroid", "phaseColors", "footprint"].forEach(k => els.ov[k] && els.ov[k].addEventListener("change", renderAll));
    const bindRange = (el, out, fmt, onChange) => {
      const upd = () => { out.textContent = fmt(el.value); el.style.setProperty("--pct", `${((el.value - el.min) / (el.max - el.min)) * 100}%`); };
      el.addEventListener("input", upd); upd();
      if (onChange) el.addEventListener("change", onChange);
    };
    bindRange(els.pop, els.popVal, v => v, resetSim);
    bindRange(els.maxIter, els.maxIterVal, v => v, resetSim);
    bindRange(els.speed, els.speedVal, v => `${v} it/s`);
    bindRange(els.stepScale, els.stepScaleVal, v => `${parseFloat(v).toFixed(2)}×`, resetSim);
    bindRange(els.escapeRate, els.escapeRateVal, v => `${Math.round(parseFloat(v) * 100)}%`, resetSim);
    els.seed.addEventListener("change", resetSim);
    els.randSeed.addEventListener("click", () => { els.seed.value = Math.floor(Math.random() * 99999) + 1; resetSim(); });
    els.play.addEventListener("click", () => (st.playing ? stopPlay() : startPlay()));
    els.step.addEventListener("click", () => { stopPlay(); st.viewIter = null; stepOnce(); renderAll(); });
    els.step10.addEventListener("click", () => { stopPlay(); st.viewIter = null; for (let q = 0; q < 10; q++) if (!stepOnce()) break; renderAll(); });
    els.reset.addEventListener("click", resetSim);
    els.scrub.addEventListener("input", () => {
      stopPlay();
      const max = lastIndex();
      const v = Math.min(max, parseInt(els.scrub.value, 10));
      st.viewIter = v >= max ? null : v;
      renderAll();
    });
    els.live.addEventListener("click", () => { st.viewIter = null; renderAll(); });

    // keyboard shortcuts (only when the lab is on screen and focus is not in a field)
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (/INPUT|SELECT|TEXTAREA/.test(tag) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.getElementById("articleModal")?.classList.contains("is-open")) return;
      const r = document.getElementById("simulation-lab").getBoundingClientRect();
      if (r.bottom < 80 || r.top > global.innerHeight - 80) return;
      if (e.code === "Space") { e.preventDefault(); st.playing ? stopPlay() : startPlay(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); stopPlay(); st.viewIter = null; stepOnce(); renderAll(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); stopPlay(); const k = curIter(); st.viewIter = Math.max(0, k - 1); renderAll(); }
      else if (e.key === "r" || e.key === "R") resetSim();
      else if (e.key === "v" || e.key === "V") setView(st.view === "2d" ? "3d" : "2d");
    });

    // exports
    function download(name, content, mime) {
      const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }
    els.exportJson.addEventListener("click", () => {
      const payload = {
        benchmark: els.bench.value, shifted: els.shift.checked, seed: parseInt(els.seed.value, 10),
        popSize: parseInt(els.pop.value, 10), maxIter: parseInt(els.maxIter.value, 10),
        budget: st.budget, maxFE: st.budget === "fe" ? parseInt(els.pop.value, 10) * parseInt(els.maxIter.value, 10) : null,
        stepScale: parseFloat(els.stepScale.value), escapeRate: parseFloat(els.escapeRate.value),
        algorithmA: { id: els.algoA.value, history: st.runA.opt.getHistory() },
        algorithmB: st.compare && st.runB ? { id: els.algoB.value, history: st.runB.opt.getHistory() } : null
      };
      download(`bioopt_run_${els.algoA.value}_${els.bench.value}.json`, JSON.stringify(payload, null, 2), "application/json");
    });
    els.exportCsv.addEventListener("click", () => {
      const hA = st.runA.opt.getHistory();
      const hB = st.compare && st.runB ? st.runB.opt.getHistory() : null;
      const rows = [["iter", "A_bestFit", "A_err", "A_xpl", "A_xpt", "A_div", "A_fe"].concat(hB ? ["B_bestFit", "B_err", "B_xpl", "B_xpt", "B_div", "B_fe"] : []).join(",")];
      for (let i = 0; i < hA.length; i++) {
        const a = hA[i];
        const r = [a.iter, a.bestFit, a.bestErr, a.xpl.toFixed(2), a.xpt.toFixed(2), a.normDiversity.toFixed(5), a.feCount];
        if (hB && hB[i]) { const b = hB[i]; r.push(b.bestFit, b.bestErr, b.xpl.toFixed(2), b.xpt.toFixed(2), b.normDiversity.toFixed(5), b.feCount); }
        rows.push(r.join(","));
      }
      download(`bioopt_telemetry_${els.algoA.value}_${els.bench.value}.csv`, rows.join("\n"), "text/csv");
    });
    els.snap.addEventListener("click", () => {
      const cvs = [els.canvasA].concat(st.compare ? [els.canvasB] : []);
      const gap = 24, head = 70;
      const w = cvs.reduce((s, c) => s + c.width, 0) + gap * (cvs.length + 1);
      const h = cvs[0].height + head + gap;
      const out = document.createElement("canvas");
      out.width = w; out.height = h;
      const o = out.getContext("2d");
      o.fillStyle = "#081015"; o.fillRect(0, 0, w, h);
      const dpr = cvs[0].width / cvs[0].clientWidth;
      o.fillStyle = "#e8f1f2";
      o.font = `600 ${Math.round(17 * dpr)}px system-ui, sans-serif`;
      const k = curIter();
      o.fillText(`BioOpt Atlas · ${SIM.BENCHMARKS[els.bench.value].name}${els.shift.checked ? " (shifted)" : ""} · t = ${k}`, gap, head * 0.45);
      o.font = `${Math.round(13 * dpr)}px system-ui, sans-serif`;
      o.fillStyle = "#93aab2";
      o.fillText(`seed ${els.seed.value} · N = ${els.pop.value} · T = ${els.maxIter.value}`, gap, head * 0.8);
      let x = gap;
      cvs.forEach((c, i) => {
        o.drawImage(c, x, head);
        o.fillStyle = i === 0 ? COL_A : COL_B;
        o.fillRect(x, head - 6, c.width, 4);
        x += c.width + gap;
      });
      out.toBlob(b => download(`bioopt_${els.algoA.value}${st.compare ? "_vs_" + els.algoB.value : ""}_${els.bench.value}_t${k}.png`, b), "image/png");
    });

    // asynchronous Monte-Carlo benchmark
    els.batchBtn.addEventListener("click", () => {
      if (st.batchRunning) { st.batchRunning = false; return; }
      const trials = parseInt(els.batchTrials.value, 10) || 20;
      const base = parseInt(els.seed.value, 10) || 42;
      const ids = [els.algoA.value].concat(st.compare ? [els.algoB.value] : []);
      const res = ids.map(() => ({ errs: [], hist: [], fe: 0, iters: 0 }));
      const budgetMode = st.budget;
      let t = 0;
      st.batchRunning = true;
      els.batchBtn.classList.add("is-running");
      els.batchBtn.innerHTML = "■ Stop benchmark";
      els.batchProg.classList.add("is-active");
      const work = () => {
        if (!st.batchRunning) return finish(true);
        const t0 = performance.now();
        while (t < trials && performance.now() - t0 < 30) {
          const seed = base + t * 7919;
          ids.forEach((id, gi) => {
            const opt = SIM.createOptimizer(Object.assign(cfg(id, seed), { record: "light" }));
            const s = opt.runToEnd();
            res[gi].errs.push(s.bestErr);
            res[gi].fe += s.feCount;
            res[gi].iters += opt.getIter();
            res[gi].hist.push(opt.getHistory());
          });
          t++;
        }
        els.batchBar.style.width = `${(t / trials) * 100}%`;
        els.batchProg.querySelector("span").textContent = `${t} / ${trials} matched-seed trials`;
        if (t < trials) setTimeout(work, 0); else finish(false);
      };
      const finish = (aborted) => {
        st.batchRunning = false;
        els.batchBtn.classList.remove("is-running");
        els.batchBtn.innerHTML = "⚡ Run Monte-Carlo benchmark";
        els.batchProg.classList.remove("is-active");
        if (!res[0].errs.length) return;
        renderBatch(ids, res, aborted, budgetMode);
      };
      setTimeout(work, 10);
    });

    function renderBatch(ids, res, aborted, budgetMode) {
      els.batchOut.hidden = false;
      const n = res[0].errs.length;
      const cols = [COL_A, COL_B];
      const feMode = budgetMode === "fe";
      const pop = parseInt(els.pop.value, 10), T = parseInt(els.maxIter.value, 10);
      const G = 160;
      const maxX = feMode ? pop * T : T;
      const grid = Array.from({ length: G + 1 }, (_, g) => (maxX * g) / G);
      const series = res.map((r, gi) => {
        const curves = r.hist.map(h => feMode
          ? STATS.curveAtBudget(h, grid).map(v => Math.log10(Math.max(1e-12, v)))
          : grid.map(x => h[Math.min(h.length - 1, Math.round(x))].logErr));
        const med = [], lo = [], hi = [];
        for (let g = 0; g <= G; g++) {
          const v = curves.map(c => c[g]).sort((a, b) => a - b);
          med.push(STATS.quantile(v, 0.5)); lo.push(STATS.quantile(v, 0.25)); hi.push(STATS.quantile(v, 0.75));
        }
        return { label: `${shortName(ids[gi])} median`, color: cols[gi], values: med, lo, hi, xs: grid };
      });
      drawChart(els.batchConv, series, {
        title: "MONTE-CARLO CONVERGENCE",
        subtitle: `median log₁₀ error, IQR band, vs ${feMode ? "evaluations (equal budget)" : "iteration (equal iterations)"} · ${n} seeds`,
        yFmt: v => v.toFixed(1), maxX, xFmt: feMode ? fmtFE : undefined
      });
      drawBoxPlot(els.batchBox, res.map((r, gi) => ({ label: shortName(ids[gi]), color: cols[gi], values: r.errs })));
      const rows = res.map((r, gi) => {
        const s = STATS.summarize(r.errs);
        return `<tr><td><i class="sw" style="background:${cols[gi]}"></i><strong>${shortName(ids[gi])}</strong></td>
          <td>${fmtNum(s.best)}</td><td>${fmtNum(s.median)}</td><td>${fmtNum(s.mean)} <small>± ${fmtNum(s.std)}</small></td>
          <td>${fmtNum(s.worst)}</td><td>${s.success.toFixed(0)}%</td><td>${Math.round(r.fe / n).toLocaleString()}</td><td>${Math.round(r.iters / n).toLocaleString()}</td></tr>`;
      }).join("");
      els.batchTable.innerHTML = `<thead><tr><th>Optimizer</th><th>Best</th><th>Median</th><th>Mean ± SD</th><th>Worst</th><th>Success &lt; 1e-2</th><th>Mean FEs</th><th>Mean iterations</th></tr></thead><tbody>${rows}</tbody>`;
      const bName = SIM.BENCHMARKS[els.bench.value].name + (els.shift.checked ? " (shifted)" : "");
      const budgetTxt = feMode ? `equal budget of ${(pop * T).toLocaleString()} evaluations per run` : `equal ${T} iterations per run (evaluation counts differ, so this comparison is not budget-fair)`;
      let verdict = `<strong>${n}</strong> matched-seed trials on <strong>${bName}</strong> · N = ${pop}, ${budgetTxt}, base seed ${els.seed.value}${aborted ? " · stopped early" : ""}.`;
      if (res.length === 2) {
        let wa = 0, wb = 0, ties = 0;
        for (let i = 0; i < n; i++) {
          const a = res[0].errs[i], b = res[1].errs[i];
          if (Math.abs(a - b) <= 1e-12 * Math.max(1, a, b)) ties++; else if (a < b) wa++; else wb++;
        }
        const wx = STATS.wilcoxonSignedRank(res[0].errs, res[1].errs, { zeroTol: 1e-12 });
        const sig = wx.n < 6 ? "too few non-tied pairs for a test" : (wx.p < 0.05 ? `significant (p = ${wx.p.toPrecision(2)}, ${wx.method})` : `not significant (p = ${wx.p.toPrecision(2)}, ${wx.method})`);
        verdict += ` Head-to-head: <strong style="color:${COL_A}">${shortName(ids[0])}</strong> ${wa} wins, <strong style="color:${COL_B}">${shortName(ids[1])}</strong> ${wb} wins, ${ties} ties. Wilcoxon signed-rank on final errors: ${sig}${wx.n >= 6 && wx.p < 0.05 ? ` in favour of <strong>${wx.favours === "a" ? shortName(ids[0]) : shortName(ids[1])}</strong>` : ""}.`;
      }
      els.batchVerdict.innerHTML = verdict;
      els.batchOut.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    // responsive redraw
    let rz = null;
    global.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(renderAll, 80); });

    rebuildField();
    setMode(true);

    return {
      loadAlgorithm(algoId) {
        if (SIM.ALGO_LIST.some(x => x.id === algoId)) { els.algoA.value = algoId; resetSim(); }
        document.getElementById("simulation-lab").scrollIntoView({ behavior: "smooth" });
      }
    };
  }

  global.BioOptLabUI = { initLab, drawChart };
})(window);
