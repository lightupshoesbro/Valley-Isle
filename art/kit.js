/* Native Isle art, part 1: drawing kit.
   Style: flat organic vector shapes, no outlines, three tones per part (a light crescent on top, the base
   color, a shadow crescent underneath), far-side legs and wings drawn darker behind the body.
   Every creature is drawn in strict side profile facing left, standing on one ground line.
   Design space: ground at y = 296, creatures span roughly x 90..570; it is mapped onto 512 px canvases. */
(function () {
"use strict";
const A = window.NIA3 = {};
const TAU = Math.PI * 2;
/* ---------- color ---------- */
const hx = c => { c = String(c).replace("#", ""); if (c.length === 3) c = c.split("").map(x => x + x).join(""); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)) };
const toHex = a => "#" + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => { const A1 = hx(a), B1 = hx(b); return toHex(A1.map((v, i) => v + (B1[i] - v) * t)) };
const lt = (c, t) => mix(c, "#ffffff", t), dk = (c, t) => mix(c, "#140f0a", t);
const rgba = (c, a) => { const p = hx(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})` };
const tone = (c, o) => { o = o || {}; return { c, hi: o.hi === undefined ? lt(c, o.l == null ? .3 : o.l) : o.hi, sh: o.sh === undefined ? dk(c, o.d == null ? .28 : o.d) : o.sh, dp: dk(c, .5) } };
Object.assign(A, { hx, mix, lt, dk, rgba, tone, TAU });
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
A.seed = s => { seed = (Math.abs(s | 0) % 2147483646) + 1 }; A.rnd = rnd;
A.hash = s => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 };
/* ---------- paths ---------- */
const P2 = p => typeof p === "string" ? new Path2D(p) : p;
/* smooth closed path through points (quadratic midpoints) */
A.smooth = function (pts) {
  const P = new Path2D(); const n = pts.length; const m = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
  P.moveTo(...m(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) { const c = pts[i], nx = pts[(i + 1) % n]; P.quadraticCurveTo(c[0], c[1], ...m(c, nx)) } P.closePath(); return P;
};
/* tapered limb through [[x,y,w], ...] */
A.limbPts = function (pts) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const w = p[2] / 2;
    L.push([p[0] - dy * w, p[1] + dx * w]); R.push([p[0] + dy * w, p[1] - dx * w]);
  }
  // round the end caps a little
  const e = pts[n - 1], s = pts[0];
  return L.concat([[e[0] + (e[0] - pts[n - 2][0]) * .08, e[1] + (e[1] - pts[n - 2][1]) * .08]], R.reverse(), [[s[0] - (pts[1][0] - s[0]) * .06, s[1] - (pts[1][1] - s[1]) * .06]]);
};
A.limb = pts => A.smooth(A.limbPts(pts));
/* smooth a polyline into a denser one (Catmull-Rom), keeping widths */
A.spline = function (pts, per) {
  per = per || 6; const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; const f = (a, b, c, d) => .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1]), (p1[2] || 0) + ((p2[2] || 0) - (p1[2] || 0)) * t]) }
  }
  out.push(pts[pts.length - 1].slice()); return out;
};
A.slimb = (pts, per) => A.limb(A.spline(pts, per));
/* a body segment ("pod"): from front x0 to back x1 around center line yc.
   ht/hb: height above/below; nf/nb: end roundness (2 = ellipse, >2 blunter, <2 more pointed);
   tilt: rise of the back end; bulge: where the deepest point sits (-1 front .. 1 back); flat: flattens the belly */
A.pod = function (o) {
  const x0 = o.x0, x1 = o.x1, yc = o.yc, a = (x1 - x0) / 2, cx = x0 + a, pts = [], N = 48;
  const nf = o.nf || 2, nb = o.nb || 2, bulge = o.bulge || 0, tilt = o.tilt || 0, flat = o.flat || 0, sag = o.sag || 0;
  for (let i = 0; i < N; i++) {
    const th = i / N * TAU, c = Math.cos(th), s = Math.sin(th);
    const n = c < 0 ? nf : nb; const ex = 2 / n;
    let x = cx + a * Math.sign(c) * Math.pow(Math.abs(c), ex);
    const u = (x - cx) / a; // -1 front .. 1 back
    const shape = 1 - .5 * bulge * u - .0 * u * u;
    const top = s < 0; let h = (top ? o.ht : o.hb) * Math.max(.05, shape);
    let y = yc + Math.sign(s) * Math.pow(Math.abs(s), ex) * h + tilt * u * a * .5 + sag * (1 - u * u) * a * .1;
    if (!top && flat) y = Math.min(y, yc + h * (1 - flat) + 2);
    pts.push([x, y]);
  }
  return A.smooth(pts);
};
const big = () => { const p = new Path2D(); p.rect(-4000, -4000, 8000, 8000); return p };
/* cel-shaded fill */
A.shade = function (x, path, t, o) {
  o = o || {}; path = P2(path);
  x.fillStyle = t.c; x.fill(path);
  const l = o.light === undefined ? [0, 5] : o.light, s = o.shadow === undefined ? [0, -7] : o.shadow;
  if (t.hi && l) { x.save(); x.clip(path); const p = big(); p.addPath(path, new DOMMatrix([1, 0, 0, 1, l[0], l[1]])); x.clip(p, "evenodd"); x.fillStyle = t.hi; x.fillRect(-4000, -4000, 8000, 8000); x.restore() }
  if (t.sh && s) { x.save(); x.clip(path); const p = big(); p.addPath(path, new DOMMatrix([1, 0, 0, 1, s[0], s[1]])); x.clip(p, "evenodd"); x.fillStyle = t.sh; x.fillRect(-4000, -4000, 8000, 8000); x.restore() }
  if (o.inside) { x.save(); x.clip(path); o.inside(x); x.restore() }
  return path;
};
A.fill = (x, path, c) => { path = P2(path); x.fillStyle = c; x.fill(path); return path };
A.ell = (cx, cy, rx, ry, rot) => { const p = new Path2D(); p.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), rot || 0, 0, TAU); return p };
A.stroke = (x, d, c, w, cap) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = cap || "round"; x.lineJoin = "round"; x.stroke(P2(d)) };
A.clipIn = (x, path, f) => { x.save(); x.clip(P2(path)); f(x); x.restore() };
/* compound eye in profile: tall oval, darker lower half, glint */
A.eye = function (x, cx, cy, rx, ry, rot, c, o) {
  o = o || {};
  A.shade(x, A.ell(cx, cy, rx, ry, rot), { c, hi: lt(c, .25), sh: dk(c, .35) }, { light: [0, Math.max(1.5, ry * .2)], shadow: [-1, -Math.max(2, ry * .25)] });
  if (o.pupil !== false) A.fill(x, A.ell(cx - rx * .12, cy + ry * .1, rx * .34, ry * .4, rot), dk(c, .6));
  A.fill(x, A.ell(cx + rx * .22, cy - ry * .38, Math.max(1, rx * .22), Math.max(.8, ry * .14), rot), "rgba(255,255,255,.8)");
};
/* simple eye (ocellus / spider eye): glossy dome */
A.dot = function (x, cx, cy, r, c) { A.fill(x, A.ell(cx, cy, r, r), c || "#141114"); A.fill(x, A.ell(cx + r * .3, cy - r * .35, r * .35, r * .3), "rgba(255,255,255,.85)") };
/* jointed insect leg: femur, tibia, tarsus pads with a claw; widths taper smoothly through the joints */
A.leg = function (x, t, hip, knee, foot, toe, w, o) {
  o = o || {}; const wf = w[0], wt = w[1] || wf * .62, wa = w[2] || wt * .75;
  const fem = [[hip[0], hip[1], wf], [(hip[0] * 2 + knee[0]) / 3, (hip[1] * 2 + knee[1]) / 3, wf * (o.femBulge || 1.05)], [(hip[0] + knee[0] * 2) / 3, (hip[1] + knee[1] * 2) / 3, wf * .9], [knee[0], knee[1], wf * .7]];
  const tib = [[knee[0], knee[1], wt * 1.05], [(knee[0] + foot[0]) / 2, (knee[1] + foot[1]) / 2, wt * .95], [foot[0], foot[1], wt * .8]];
  if (o.behind) { A.shade(x, A.limb(tib), t, { light: [1, 2], shadow: [-1, -2] }); A.shade(x, A.limb(fem), t, { light: [1, 3], shadow: [-1, -3] }) }
  else { A.shade(x, A.limb(fem), t, { light: [1, 3], shadow: [-1, -3] }); A.shade(x, A.limb(tib), t, { light: [1, 2], shadow: [-1, -2] }) }
  if (o.knee) A.fill(x, A.ell(knee[0], knee[1], wf * .42, wf * .42), o.knee);
  if (o.spines) { x.fillStyle = o.spineC || t.sh; const dx = foot[0] - knee[0], dy = foot[1] - knee[1], d = Math.hypot(dx, dy); const ux = dx / d, uy = dy / d; let nx = -uy, ny = ux; if (o.spineSide) { nx = -nx; ny = -ny } for (let i = 1; i <= o.spines; i++) { const k = i / (o.spines + 1); const sx = knee[0] + dx * k, sy = knee[1] + dy * k, r = wt * .45; x.beginPath(); x.moveTo(sx + nx * r - ux * 2, sy + ny * r - uy * 2); x.lineTo(sx + nx * (r + 5) + ux * 3, sy + ny * (r + 5) + uy * 3); x.lineTo(sx + nx * r + ux * 3, sy + ny * r + uy * 3); x.fill() } }
  if (o.hair) { x.strokeStyle = o.hair; x.lineWidth = .9; for (const [a, b, ww] of [[hip, knee, wf], [knee, foot, wt]]) { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; let nx = -dy / d, ny = dx / d; if (ny < 0) { nx = -nx; ny = -ny } for (let i = 1; i < 8; i++) { const k = i / 8, sx = a[0] + dx * k, sy = a[1] + dy * k; x.beginPath(); x.moveTo(sx + nx * ww * .4, sy + ny * ww * .4); x.lineTo(sx + nx * (ww * .5 + 4) - dx / d * 2, sy + ny * (ww * .5 + 4) - dy / d * 2); x.stroke() } } }
  // tarsus: pads along the ground, then a tiny hooked claw
  if (toe) {
    const n = o.pads || 3; for (let i = 0; i < n; i++) { const k0 = i / n, k1 = (i + .88) / n; const p = k => [foot[0] + (toe[0] - foot[0]) * k, foot[1] + (toe[1] - foot[1]) * k]; const a = p(k0), b = p(k1); A.fill(x, A.limb([[a[0], a[1], wa * (1 - i * .1)], [b[0], b[1], wa * (.9 - i * .1)]]), i % 2 ? t.c : t.sh) }
    const dx = Math.sign(toe[0] - foot[0]) || -1; A.stroke(x, `M ${toe[0]} ${toe[1]} q ${dx * 3} 0 ${dx * 4} 3.5`, t.dp, Math.max(.9, wa * .35));
  }
};
/* antenna: tapered, optionally beaded, clubbed, elbowed, feathery, or lamellate */
A.antenna = function (x, pts, c, o) {
  o = o || {}; const sp = A.spline(pts, 5);
  A.fill(x, A.limb(sp), c);
  if (o.beads) { x.fillStyle = dk(c, .35); const n = o.beads; for (let i = 1; i < n; i++) { const p = sp[Math.floor(i / n * (sp.length - 1))]; x.beginPath(); x.arc(p[0], p[1], Math.max(.7, p[2] * .28), 0, TAU); x.fill() } }
  const e = sp[sp.length - 1], q = sp[sp.length - 3] || sp[0]; const ang = Math.atan2(e[1] - q[1], e[0] - q[0]);
  if (o.club) { x.save(); x.translate(e[0], e[1]); x.rotate(ang); A.shade(x, A.ell(-o.club * .6, 0, o.club * 1.15, o.club * .62), tone(o.clubC || c), { light: [0, 1.2], shadow: [0, -1.2] }); x.restore() }
  if (o.lamella) { x.save(); x.translate(e[0], e[1]); x.rotate(ang); for (let i = 0; i < 3; i++) A.shade(x, A.ell(i * 2.2 - 2, (i - 1) * 4.5, o.lamella, o.lamella * .38, .3), tone(o.lamC || c), { light: [0, 1], shadow: [0, -1] }); x.restore() }
  if (o.feather) { x.strokeStyle = rgba(c, .9); x.lineWidth = .9; for (let i = 2; i < sp.length - 1; i++) { const p = sp[i], pp = sp[i - 1]; const a = Math.atan2(p[1] - pp[1], p[0] - pp[0]); const L = o.feather * Math.sin(Math.PI * i / sp.length); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0] + Math.cos(a + s * 1.1) * L, p[1] + Math.sin(a + s * 1.1) * L); x.stroke() } } }
};
/* membranous wing: translucent fill, a few veins, soft edge, optional cells and tint */
A.membrane = function (x, path, o) {
  o = o || {}; path = P2(path);
  x.fillStyle = o.fill || "rgba(232,240,246,.42)"; x.fill(path);
  A.clipIn(x, path, k => {
    if (o.tint) { k.fillStyle = o.tint; k.fill(path) }
    if (o.patch) for (const p of o.patch) { k.fillStyle = p[4]; k.beginPath(); k.ellipse(p[0], p[1], p[2], p[3], p[5] || 0, 0, TAU); k.fill() }
    k.strokeStyle = o.vein || "rgba(70,60,50,.45)"; k.lineWidth = o.vw || 1.1;
    if (o.veins) for (const v of o.veins) { k.beginPath(); k.moveTo(v[0], v[1]); if (v.length === 6) k.quadraticCurveTo(v[2], v[3], v[4], v[5]); else k.lineTo(v[2], v[3]); k.stroke() }
    if (o.cross) { k.lineWidth = (o.vw || 1.1) * .6; for (const v of o.cross) { k.beginPath(); k.moveTo(v[0], v[1]); k.lineTo(v[2], v[3]); k.stroke() } }
    if (o.shine !== false) { const g = k.createLinearGradient(0, o.sy0 || 120, 0, o.sy1 || 260); g.addColorStop(0, "rgba(255,255,255,.28)"); g.addColorStop(1, "rgba(255,255,255,0)"); k.fillStyle = g; k.fill(path) }
  });
  x.strokeStyle = o.edge || "rgba(60,50,40,.55)"; x.lineWidth = o.ew || 1.4; x.stroke(path);
};
/* fuzz: short hair strokes along the top edge of a path region (for bees, flies, tarantulas) */
A.fuzz = function (x, cx, cy, rx, ry, c, n, len) {
  x.strokeStyle = c; x.lineWidth = 1.2; x.lineCap = "round";
  for (let i = 0; i < n; i++) { const a = Math.PI + i / (n - 1) * Math.PI; const px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry; const nx = Math.cos(a), ny = Math.sin(a); const L = len * (.6 + rnd() * .6); x.beginPath(); x.moveTo(px - nx * 2, py - ny * 2); x.lineTo(px + nx * L + (rnd() - .5) * 2, py + ny * L); x.stroke() }
};
/* furry outline: an ellipse whose edge is made of soft tufts (for bees, bee flies, velvet ants) */
A.fringe = function (cx, cy, rx, ry, len, n, rot) {
  rot = rot || 0; const P = []; const cr = Math.cos(rot), sr = Math.sin(rot);
  const at = (a, r) => { const ex = Math.cos(a) * (rx + r), ey = Math.sin(a) * (ry + r); return [cx + ex * cr - ey * sr, cy + ex * sr + ey * cr] };
  let d = ""; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + .5) / n * TAU, c = (i + 1) / n * TAU; const L = len * (.55 + rnd() * .55);
    const p0 = at(a, 0), p1 = at(c, 0), q0 = at(a - (c - a) * .1, L * 1.25), q1 = at(c + (c - a) * .1, L * 1.25);
    if (!i) d += `M ${p0[0]} ${p0[1]} `; d += `C ${q0[0]} ${q0[1]} ${q1[0]} ${q1[1]} ${p1[0]} ${p1[1]} ` }
  return d + "Z";
};
/* soft ground shadow */
A.ground = function (x, cx, cy, rx, ry, a) { const g = x.createRadialGradient(cx, cy, 1, cx, cy, rx); g.addColorStop(0, `rgba(30,36,22,${a || .3})`); g.addColorStop(1, "rgba(30,36,22,0)"); x.save(); x.translate(cx, cy); x.scale(1, ry / rx); x.translate(-cx, -cy); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, rx, 0, TAU); x.fill(); x.restore() };
A.GY = 296; // ground line in design space
})();
