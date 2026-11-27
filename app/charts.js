/* NusaStat charts — hand-rolled SVG, no libraries, no network.
 * Every chart is a pure function of (data, options) returning an SVG string. */
"use strict";

const CHART = (() => {
  const TEAL = "#17706c", TEAL_D = "#0f4c4a", AMBER = "#e8a33d", GREY = "#c8d6d4";
  const fmt = (n, d = 1) => n.toLocaleString("id-ID", { maximumFractionDigits: d, minimumFractionDigits: d });

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* Vertical bar chart. points: [{label, value}]. */
  function barChart(points, opts = {}) {
    const W = opts.width || 640, H = opts.height || 260;
    const padL = 46, padB = 30, padT = 14, padR = 10;
    const max = Math.max(...points.map((p) => p.value), 1) * 1.08;
    const min = Math.min(0, ...points.map((p) => p.value)) * 1.15;
    const iw = W - padL - padR, ih = H - padT - padB;
    const bw = iw / points.length;
    const y = (v) => padT + ih - ((v - min) / (max - min)) * ih;
    const zeroY = y(0);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.title || "Grafik batang")}">`;
    for (let g = 0; g <= 4; g++) {
      const v = min + ((max - min) * g) / 4, gy = y(v);
      s += `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="#e3ebe9" stroke-width="1"/>`;
      s += `<text x="${padL - 6}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#5b6a68">${fmt(v, opts.decimals ?? 1)}</text>`;
    }
    s += `<line x1="${padL}" y1="${zeroY}" x2="${W - padR}" y2="${zeroY}" stroke="#9db8b5" stroke-width="1"/>`;
    points.forEach((p, i) => {
      const x = padL + i * bw + bw * 0.18;
      const w = bw * 0.64;
      const top = Math.min(y(p.value), zeroY), h = Math.abs(zeroY - y(p.value));
      const fill = p.value < 0 ? "#b3372f" : (opts.highlight === i ? AMBER : TEAL);
      s += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(h, 1.5).toFixed(1)}" rx="3" fill="${fill}"><title>${esc(p.label)}: ${fmt(p.value, opts.decimals ?? 1)}${opts.unit || ""}</title></rect>`;
      s += `<text x="${(x + w / 2).toFixed(1)}" y="${(top - 5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#17201f">${fmt(p.value, opts.decimals ?? 1)}</text>`;
      s += `<text x="${(x + w / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#5b6a68">${esc(p.label)}</text>`;
    });
    return s + "</svg>";
  }

  /* Line chart with dots. points: [{label, value}]. */
  function lineChart(points, opts = {}) {
    const W = opts.width || 640, H = opts.height || 260;
    const padL = 46, padB = 30, padT = 16, padR = 14;
    const vals = points.map((p) => p.value);
    let max = Math.max(...vals), min = Math.min(...vals);
    const span = (max - min) || 1;
    max += span * 0.15; min -= span * 0.15;
    const iw = W - padL - padR, ih = H - padT - padB;
    const x = (i) => padL + (iw * i) / (points.length - 1);
    const y = (v) => padT + ih - ((v - min) / (max - min)) * ih;
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.title || "Grafik garis")}">`;
    for (let g = 0; g <= 4; g++) {
      const v = min + ((max - min) * g) / 4, gy = y(v);
      s += `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="#e3ebe9" stroke-width="1"/>`;
      s += `<text x="${padL - 6}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#5b6a68">${fmt(v, opts.decimals ?? 1)}</text>`;
    }
    const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
    s += `<path d="${path}" fill="none" stroke="${TEAL}" stroke-width="2.5" stroke-linejoin="round"/>`;
    points.forEach((p, i) => {
      s += `<circle cx="${x(i).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="4" fill="#fff" stroke="${TEAL_D}" stroke-width="2"><title>${esc(p.label)}: ${fmt(p.value, opts.decimals ?? 1)}${opts.unit || ""}</title></circle>`;
      s += `<text x="${x(i).toFixed(1)}" y="${(y(p.value) - 10).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#17201f">${fmt(p.value, opts.decimals ?? 1)}</text>`;
      s += `<text x="${x(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#5b6a68">${esc(p.label)}</text>`;
    });
    return s + "</svg>";
  }

  /* Horizontal bar list — best for ranked categories (provinces, sectors). */
  function hbarList(rows, opts = {}) {
    const max = Math.max(...rows.map((r) => r.value), 1);
    const unit = opts.unit || "";
    return rows.map((r) => {
      const pct = ((r.value / max) * 100).toFixed(1);
      return `<div style="display:grid;grid-template-columns:minmax(140px,1.1fr) 3fr 74px;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #eef3f2">
        <span>${esc(r.label)}</span>
        <span style="background:#eef3f2;border-radius:6px;height:14px;display:block"><span style="display:block;height:14px;border-radius:6px;width:${pct}%;background:${r.color || TEAL}"></span></span>
        <b style="text-align:right;font-variant-numeric:tabular-nums">${fmt(r.value, opts.decimals ?? 1)}${unit}</b>
      </div>`;
    }).join("");
  }

  /* Donut chart with a centre label. slices: [{label, value}]. */
  function donut(slices, opts = {}) {
    const size = opts.size || 240, cx = size / 2, cy = size / 2, r = size / 2 - 14, hole = r * 0.62;
    const total = slices.reduce((a, s) => a + s.value, 0) || 1;
    const palette = ["#17706c", "#e8a33d", "#0f4c4a", "#7fb3b0", "#c96f2e", "#5b8a86", "#d9c27a", "#3d7a6e"];
    let a0 = -Math.PI / 2, paths = "";
    slices.forEach((s, i) => {
      const a1 = a0 + (s.value / total) * Math.PI * 2;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      paths += `<path d="M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} L${cx},${cy} Z" fill="${palette[i % palette.length]}"><title>${esc(s.label)}: ${fmt(s.value, 1)}%</title></path>`;
      a0 = a1;
    });
    const top = slices[0];
    return `<svg class="chart" viewBox="0 0 ${size} ${size}" style="max-width:${size}px" role="img" aria-label="${esc(opts.title || "Diagram donat")}">
      ${paths}<circle cx="${cx}" cy="${cy}" r="${hole.toFixed(1)}" fill="#fff"/>
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="15" font-weight="800" fill="#0a2e2d">${esc(top.label)}</text>
      <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="13" fill="#5b6a68">${fmt(top.value, 1)}% dari PDB</text>
    </svg>`;
  }

  return { barChart, lineChart, hbarList, donut, fmt, esc };
})();
