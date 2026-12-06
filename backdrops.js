/* Native Isle: painted battle backdrops of Southern California habitats (drawn procedurally on a canvas). */
(function () {
"use strict";
const rng = s => { let a = s >>> 0 || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 } };
function lg(x, y0, y1, stops) { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g }
function ridge(x, W, base, amp, col, r, rough, step) {
  step = step || W / 60; x.fillStyle = col; x.beginPath(); x.moveTo(0, base + 400);
  let y = base - amp * r(); const pts = [];
  for (let i = 0; i <= W + step; i += step) { y += (r() - .5) * amp * rough; y = Math.max(base - amp, Math.min(base + amp * .15, y)); pts.push([i, y]) }
  x.lineTo(0, pts[0][1]); for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i]; x.quadraticCurveTo(a, b, (a + c) / 2, (b + d) / 2) }
  x.lineTo(W, base + 400); x.closePath(); x.fill(); return pts;
}
function cloud(x, cx, cy, s, c) { x.fillStyle = c; for (const [dx, dy, r] of [[0, 0, 1], [.9, .15, .75], [-.9, .2, .7], [.4, -.4, .7], [-.35, -.3, .6]]) { x.beginPath(); x.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); x.fill() } }
function oakT(x, cx, cy, s, c1, c2, trunk) {
  x.fillStyle = trunk || "#4a3424"; x.beginPath(); x.moveTo(cx - s * .08, cy); x.quadraticCurveTo(cx - s * .05, cy - s * .5, cx - s * .25, cy - s * .8); x.lineTo(cx - s * .15, cy - s * .82); x.quadraticCurveTo(cx, cy - s * .55, cx + s * .05, cy - s * .7); x.quadraticCurveTo(cx + s * .2, cy - s * .8, cx + s * .3, cy - s * .78); x.lineTo(cx + s * .32, cy - s * .74); x.quadraticCurveTo(cx + s * .1, cy - s * .5, cx + s * .1, cy); x.fill();
  const r = rng(Math.round(cx * 7 + cy)); for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, d = r() * s * .55; x.fillStyle = i % 3 ? c1 : c2; x.beginPath(); x.ellipse(cx + Math.cos(a) * d, cy - s * .95 + Math.sin(a) * d * .45, s * (.22 + r() * .16), s * (.15 + r() * .1), 0, 0, 7); x.fill() }
  x.fillStyle = "rgba(255,255,220,.12)"; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(cx - s * .2 + r() * s * .4, cy - s * 1.15 + r() * s * .2, s * .12, s * .07, 0, 0, 7); x.fill() }
}
function pineT(x, cx, cy, s, c, snow) { x.fillStyle = "#3a2a1e"; x.fillRect(cx - s * .04, cy - s * .3, s * .08, s * .3); for (let i = 0; i < 5; i++) { const w = s * (.42 - i * .07), y = cy - s * .2 - i * s * .22; x.fillStyle = c; x.beginPath(); x.moveTo(cx - w, y); x.lineTo(cx, y - s * .38); x.lineTo(cx + w, y); x.closePath(); x.fill(); if (snow) { x.fillStyle = "rgba(255,255,255,.92)"; x.beginPath(); x.moveTo(cx - w * .7, y - s * .08); x.lineTo(cx, y - s * .38); x.lineTo(cx + w * .55, y - s * .1); x.quadraticCurveTo(cx, y - s * .18, cx - w * .7, y - s * .08); x.fill() } } }
function shrubT(x, cx, cy, s, c1, c2, fl) { const r = rng(Math.round(cx * 3 + cy * 5)); for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? c1 : c2; x.beginPath(); x.ellipse(cx + (r() - .5) * s * 1.2, cy - s * .3 - r() * s * .35, s * (.3 + r() * .2), s * (.22 + r() * .12), 0, 0, 7); x.fill() } if (fl) for (let i = 0; i < 14; i++) { x.fillStyle = fl[i % fl.length]; x.beginPath(); x.arc(cx + (r() - .5) * s * 1.2, cy - s * .35 - r() * s * .45, s * .045, 0, 7); x.fill() } }
function grass(x, W, y0, y1, n, cols, r, h) { x.lineWidth = 1.6; for (let i = 0; i < n; i++) { const px = r() * W, py = y0 + Math.pow(r(), .7) * (y1 - y0); const hh = (h || 14) * (.5 + (py - y0) / (y1 - y0)) * (.6 + r() * .6); x.strokeStyle = cols[i % cols.length]; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + (r() - .5) * 8, py - hh * .6, px + (r() - .5) * 10, py - hh); x.stroke() } }
function dots(x, W, y0, y1, n, cols, r, s) { for (let i = 0; i < n; i++) { const py = y0 + Math.pow(r(), .8) * (y1 - y0); const k = .5 + (py - y0) / (y1 - y0); x.fillStyle = cols[i % cols.length]; x.beginPath(); x.ellipse(r() * W, py, s * k, s * k * .75, 0, 0, 7); x.fill() } }
function rockT(x, cx, cy, s, c) { x.fillStyle = c; x.beginPath(); x.moveTo(cx - s, cy); x.quadraticCurveTo(cx - s * .9, cy - s * .7, cx - s * .2, cy - s * .8); x.quadraticCurveTo(cx + s * .7, cy - s * .75, cx + s, cy); x.closePath(); x.fill(); x.fillStyle = "rgba(255,255,255,.18)"; x.beginPath(); x.ellipse(cx - s * .3, cy - s * .55, s * .35, s * .12, -.2, 0, 7); x.fill() }
function sunT(x, cx, cy, r, c) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 4); g.addColorStop(0, c); g.addColorStop(.25, c.replace(/[\d.]+\)$/, ".35)")); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(cx - r * 4, cy - r * 4, r * 8, r * 8) }
function vignette(x, W, H) { const g = x.createRadialGradient(W / 2, H * .55, H * .3, W / 2, H * .55, Math.max(W, H) * .8); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.35)"); x.fillStyle = g; x.fillRect(0, 0, W, H) }
const PAINT = {
  sage(x, W, H, r) {
    const hz = H * .56; x.fillStyle = lg(x, 0, hz, [[0, "#5fb3ec"], [.7, "#bfe3f6"], [1, "#f3eedb"]]); x.fillRect(0, 0, W, hz);
    sunT(x, W * .82, H * .12, H * .035, "rgba(255,250,220,1)"); for (let i = 0; i < 5; i++) cloud(x, r() * W, H * (.08 + r() * .15), H * (.03 + r() * .03), "rgba(255,255,255,.85)");
    x.fillStyle = "#8fc6dc"; x.fillRect(0, hz - H * .1, W, H * .03);
    ridge(x, W, hz - H * .08, H * .1, "#9bb0a8", r, .5); ridge(x, W, hz - H * .03, H * .09, "#7f9a72", r, .6); ridge(x, W, hz + H * .02, H * .07, "#6b8a52", r, .55);
    x.fillStyle = lg(x, hz, H, [[0, "#8a9a52"], [.4, "#a89a5a"], [1, "#7a6a3a"]]); x.fillRect(0, hz + H * .02, W, H);
    for (let i = 0; i < 18; i++) shrubT(x, r() * W, hz + H * .06 + r() * H * .1, H * (.04 + r() * .03), "#7f9478", "#9aa88a", r() < .5 ? ["#f4efe6", "#e8c8d8"] : null);
    for (let i = 0; i < 6; i++) shrubT(x, r() * W, H * .9 + r() * H * .1, H * (.1 + r() * .06), "#6f8a5e", "#8a9e74", ["#f6f0e8", "#f0c84a", "#b07ad8"]);
    grass(x, W, hz + H * .1, H, 900, ["#b8a85a", "#9a8a42", "#c8b86a"], r);
  },
  oak(x, W, H, r) {
    const hz = H * .55; x.fillStyle = lg(x, 0, hz, [[0, "#6ab8e8"], [1, "#d8eef4"]]); x.fillRect(0, 0, W, hz);
    for (let i = 0; i < 4; i++) cloud(x, r() * W, H * (.08 + r() * .12), H * .04, "rgba(255,255,255,.9)");
    ridge(x, W, hz - H * .05, H * .12, "#7fa07a", r, .45); ridge(x, W, hz + H * .01, H * .08, "#5f8a4a", r, .5);
    for (let i = 0; i < 7; i++) oakT(x, r() * W, hz + H * .02, H * (.12 + r() * .06), "#4a7a3a", "#3a6a30");
    x.fillStyle = lg(x, hz, H, [[0, "#6a8a3a"], [.5, "#7a7a3a"], [1, "#5a4a2a"]]); x.fillRect(0, hz + H * .02, W, H);
    oakT(x, W * .08, H * .78, H * .5, "#3f7334", "#2f6028"); oakT(x, W * .95, H * .74, H * .42, "#457a38", "#356a2c");
    dots(x, W, hz + H * .05, H, 500, ["#b5782e", "#8a5a2a", "#c79a3a", "#6a4a22"], r, H * .006);
    x.fillStyle = "rgba(255,250,200,.10)"; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse(r() * W, hz + H * .1 + r() * H * .35, H * .06, H * .015, 0, 0, 7); x.fill() }
    grass(x, W, hz + H * .1, H, 500, ["#7a9a3a", "#5a7a2a"], r, 10);
  },
  creek(x, W, H, r) {
    const hz = H * .5; x.fillStyle = lg(x, 0, hz, [[0, "#7cc4ee"], [1, "#e4f4f8"]]); x.fillRect(0, 0, W, hz);
    for (let i = 0; i < 5; i++) cloud(x, r() * W, H * (.06 + r() * .12), H * .035, "rgba(255,255,255,.9)");
    ridge(x, W, hz - H * .02, H * .14, "#8aa8a0", r, .5); ridge(x, W, hz + H * .03, H * .08, "#5f8f5a", r, .5);
    for (let i = 0; i < 6; i++) oakT(x, r() * W, hz + H * .05, H * (.13 + r() * .05), "#8ab35a", "#6f9a48", "#d8d0c0");
    x.fillStyle = "#6f9a4a"; x.fillRect(0, hz + H * .04, W, H);
    x.fillStyle = lg(x, hz + H * .14, hz + H * .3, [[0, "#5ab8e0"], [1, "#2f86b8"]]); x.beginPath(); x.moveTo(0, hz + H * .16); x.bezierCurveTo(W * .3, hz + H * .12, W * .6, hz + H * .22, W, hz + H * .15); x.lineTo(W, hz + H * .27); x.bezierCurveTo(W * .6, hz + H * .32, W * .3, hz + H * .24, 0, hz + H * .29); x.fill();
    x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2; for (let i = 0; i < 40; i++) { const px = r() * W, py = hz + H * (.17 + r() * .1); x.beginPath(); x.moveTo(px, py); x.lineTo(px + 14 + r() * 20, py); x.stroke() }
    for (let i = 0; i < 12; i++) rockT(x, r() * W, hz + H * (.2 + r() * .1), H * (.015 + r() * .02), "#8a8a82");
    x.fillStyle = lg(x, hz + H * .28, H, [[0, "#7aa04a"], [1, "#4a6a2a"]]); x.fillRect(0, hz + H * .3, W, H);
    for (let i = 0; i < 40; i++) { const px = r() * W, py = H * (.78 + r() * .22); x.strokeStyle = "#5a7a32"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - .5) * 6, py - H * .12); x.stroke(); x.fillStyle = "#6a4a2a"; x.beginPath(); x.ellipse(px + (r() - .5) * 4, py - H * .12, 3, 9, 0, 0, 7); x.fill() }
    grass(x, W, hz + H * .3, H, 600, ["#7a9a3a", "#5a8a2a", "#8aa84a"], r);
  },
  desert(x, W, H, r) {
    const hz = H * .55; x.fillStyle = lg(x, 0, hz, [[0, "#f6a95a"], [.6, "#fcd9a0"], [1, "#fff0d4"]]); x.fillRect(0, 0, W, hz);
    sunT(x, W * .25, H * .2, H * .05, "rgba(255,240,200,1)");
    ridge(x, W, hz - H * .06, H * .16, "#a87aa0", r, .7); ridge(x, W, hz - H * .01, H * .1, "#c48a7a", r, .6);
    x.fillStyle = lg(x, hz, H, [[0, "#e8c28a"], [1, "#c49a62"]]); x.fillRect(0, hz, W, H);
    for (let i = 0; i < 20; i++) shrubT(x, r() * W, hz + H * .03 + r() * H * .12, H * (.025 + r() * .02), "#7a8a4a", "#8a9a5a", r() < .3 ? ["#f3d13a"] : null);
    for (let i = 0; i < 5; i++) { const cx = r() * W, cy = hz + H * (.12 + r() * .25), s = H * (.06 + r() * .05); x.fillStyle = "#6a8a4a"; x.fillRect(cx - s * .12, cy - s * 1.1, s * .24, s * 1.1); x.fillRect(cx - s * .5, cy - s * .7, s * .4, s * .14); x.fillRect(cx - s * .5, cy - s * 1.0, s * .14, s * .4); x.fillRect(cx + s * .12, cy - s * .55, s * .35, s * .14); x.fillRect(cx + s * .35, cy - s * .85, s * .14, s * .4) }
    for (let i = 0; i < 14; i++) rockT(x, r() * W, hz + H * (.1 + r() * .4), H * (.015 + r() * .04), ["#b88a5a", "#a87a4a", "#c89a6a"][i % 3]);
    dots(x, W, hz, H, 700, ["#d8b27a", "#b8925a", "#f0d0a0"], r, H * .004);
  },
  grass(x, W, H, r) {
    const hz = H * .5; x.fillStyle = lg(x, 0, hz, [[0, "#4fa8ec"], [1, "#d4eefa"]]); x.fillRect(0, 0, W, hz);
    for (let i = 0; i < 6; i++) cloud(x, r() * W, H * (.06 + r() * .14), H * (.03 + r() * .03), "rgba(255,255,255,.92)");
    ridge(x, W, hz - H * .02, H * .12, "#8ab08a", r, .4); ridge(x, W, hz + H * .03, H * .09, "#7ab05a", r, .45);
    x.fillStyle = "#f3a32a"; for (let i = 0; i < 260; i++) { x.globalAlpha = .7; x.beginPath(); x.arc(r() * W, hz + H * .04 + r() * H * .04, 1.5, 0, 7); x.fill() } x.globalAlpha = 1;
    x.fillStyle = lg(x, hz + H * .06, H, [[0, "#8ab84a"], [1, "#5a8a2a"]]); x.fillRect(0, hz + H * .07, W, H);
    dots(x, W, hz + H * .07, H, 900, ["#f6921c", "#f7a628", "#f8b83a", "#9a6ad6", "#7c8fe8"], r, H * .009);
    grass(x, W, hz + H * .08, H, 1100, ["#a8b84a", "#7a9a3a", "#c8c86a"], r, 18);
  },
  night(x, W, H, r) {
    const hz = H * .55; x.fillStyle = lg(x, 0, hz, [[0, "#070b22"], [.6, "#1b2650"], [1, "#3a3a6a"]]); x.fillRect(0, 0, W, hz);
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${.3 + r() * .7})`; x.fillRect(r() * W, r() * hz * .9, r() < .1 ? 2 : 1, r() < .1 ? 2 : 1) }
    sunT(x, W * .78, H * .16, H * .04, "rgba(250,246,220,1)"); x.fillStyle = "#f6f2dc"; x.beginPath(); x.arc(W * .78, H * .16, H * .045, 0, 7); x.fill();
    ridge(x, W, hz - H * .08, H * .16, "#232a4a", r, .7); ridge(x, W, hz, H * .1, "#1a2038", r, .6);
    x.fillStyle = lg(x, hz, H, [[0, "#2a2a48"], [1, "#14142a"]]); x.fillRect(0, hz, W, H);
    for (let i = 0; i < 9; i++) shrubT(x, r() * W, hz + H * (.06 + r() * .3), H * (.04 + r() * .04), "#26363a", "#2f4040", ["#f7f7ff", "#ffffff"]);
    for (let i = 0; i < 40; i++) { const px = r() * W, py = hz + r() * H * .45; const g = x.createRadialGradient(px, py, 0, px, py, 8); g.addColorStop(0, "rgba(220,255,140,.9)"); g.addColorStop(1, "rgba(220,255,140,0)"); x.fillStyle = g; x.fillRect(px - 8, py - 8, 16, 16) }
    grass(x, W, hz + H * .1, H, 500, ["#2a3a3a", "#34444a"], r);
  },
  alpine(x, W, H, r) {
    const hz = H * .55; x.fillStyle = lg(x, 0, hz, [[0, "#8fb8dc"], [1, "#eaf2f8"]]); x.fillRect(0, 0, W, hz);
    const pts = ridge(x, W, hz - H * .1, H * .2, "#8a9ab0", r, .9, W / 30);
    x.fillStyle = "rgba(255,255,255,.9)"; for (const [px, py] of pts) if (py < hz - H * .2) { x.beginPath(); x.moveTo(px - 20, py + 18); x.lineTo(px, py); x.lineTo(px + 20, py + 18); x.fill() }
    ridge(x, W, hz - H * .01, H * .1, "#5a7a7a", r, .5);
    for (let i = 0; i < 14; i++) pineT(x, r() * W, hz + H * .03, H * (.1 + r() * .06), "#2f5a45", 1);
    x.fillStyle = lg(x, hz, H, [[0, "#f2f7fb"], [1, "#d6e4ee"]]); x.fillRect(0, hz + H * .02, W, H);
    pineT(x, W * .06, H * .95, H * .42, "#2a5240", 1); pineT(x, W * .96, H * .92, H * .36, "#2f5a45", 1);
    for (let i = 0; i < 160; i++) { x.fillStyle = "rgba(255,255,255,.85)"; x.beginPath(); x.arc(r() * W, r() * H, 1 + r() * 2.2, 0, 7); x.fill() }
    dots(x, W, hz + H * .05, H, 200, ["#c8d8e4", "#e4eef6"], r, H * .012);
  },
};
function paint(canvas, key) {
  const W = canvas.width, H = canvas.height, x = canvas.getContext("2d"); const r = rng((key || "sage").length * 977 + 31);
  (PAINT[key] || PAINT.sage)(x, W, H, r); vignette(x, W, H);
}
window.NIBack = { paint, keys: Object.keys(PAINT) };
})();
