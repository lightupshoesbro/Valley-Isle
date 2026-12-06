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
/* Native Isle art, part 2: grasshoppers, katydids, crickets and beetles. */
(function () {
"use strict";
const A = window.NIA3, { tone, lt, dk, mix, rgba } = A; const PL = A.PL = A.PL || {};
const GY = A.GY;
/* ================= Orthoptera ================= */
PL.orth = function (g, s) {
  const x = g.B, k = s.kind || "grass";
  const T = c => tone(c, { l: .3, d: .26 });
  const body = s.c, leg = T(s.leg || s.c), tib = T(s.tibia || s.leg || s.c), fem = T(s.femur || s.c), pro = T(s.pro || s.c), head = T(s.head || s.c), abdT = T(s.abd || s.c), wing = T(s.wing || s.c);
  const farC = dk(s.leg || s.c, .32), farT = { c: farC, hi: null, sh: dk(farC, .2), dp: dk(farC, .5) };
  const camel = k === "camel", kat = k === "katydid", tree = k === "tree";
  const sl = tree ? .82 : 1; // slender factor for tree crickets
  g.shadow = 210;
  const legJ = (t, f, ti, ta, sp) => {
    A.shade(x, A.slimb(f, 4), t, { light: [1, 3], shadow: [-1, -3] });
    A.shade(x, A.slimb(ti, 4), t, { light: [1.5, 1], shadow: [-1.5, -1] });
    if (sp) { x.fillStyle = t.sh; const a = ti[0], b = ti[ti.length - 1]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d; const ox = uy, oy = -ux; for (let i = 1; i < sp; i++) { const q = i / sp; const sx = a[0] + (b[0] - a[0]) * q, sy = a[1] + (b[1] - a[1]) * q; const r = (a[2] + (b[2] - a[2]) * q) * .45; x.beginPath(); x.moveTo(sx - ox * r, sy - oy * r); x.lineTo(sx - ox * (r + 5) + ux * 4, sy - oy * (r + 5) + uy * 4); x.lineTo(sx - ox * r + ux * 4, sy - oy * r + uy * 4); x.fill() } }
    for (let i = 0; i < 3; i++) { const k0 = i / 3, k1 = (i + .9) / 3; const p = kk => [ta[0][0] + (ta[1][0] - ta[0][0]) * kk, ta[0][1] + (ta[1][1] - ta[0][1]) * kk]; const a = p(k0), b = p(k1); A.fill(x, A.limb([[a[0], a[1], 4.2 - i * .5], [b[0], b[1], 3.6 - i * .5]]), i % 2 ? t.c : t.sh) }
    const e = ta[1]; const dx = Math.sign(ta[1][0] - ta[0][0]) || -1; A.stroke(x, `M ${e[0]} ${e[1]} q ${dx * 4} 0 ${dx * 5} 4`, t.dp, 1.4);
  };
  const antLen = kat || tree || camel ? 1 : 0;
  // far antenna
  if (antLen) A.antenna(x, [[198, 154, 3], [168, 110, 2.2], [150, 70, 1.6], [200, 40, 1.2], [330, 30, 1], [430, 50, .8]], farC);
  else A.antenna(x, [[200, 156, 3.4], [186, 130, 3], [170, 110, 2.6], [154, 96, 2]], farC, { beads: 8 });
  // far legs
  legJ(farT, [[238, 224, 10 * sl], [234, 240, 8.5 * sl], [230, 256, 7 * sl]], [[230, 254, 5 * sl], [228, 272, 4.5 * sl], [226, 288, 4 * sl]], [[226, 288], [208, 292]]);
  legJ(farT, [[280, 228, 10 * sl], [284, 244, 8.5 * sl], [286, 258, 7 * sl]], [[286, 256, 5 * sl], [296, 274, 4.5 * sl], [304, 288, 4 * sl]], [[304, 288], [322, 292]]);
  legJ(farT, [[440, 146, 7], [446, 150, 7]], [[452, 146, 7 * sl], [428, 196, 6 * sl], [402, 246, 5 * sl], [386, 288, 4.4 * sl]], [[386, 288], [412, 292]], 7);
  // ovipositor (katydids)
  if (kat && s.ovi !== false) A.shade(x, "M 466 226 C 500 222, 526 200, 540 172 C 544 168, 548 172, 546 178 C 534 208, 506 232, 470 238 Z", T(dk(s.abd || s.c, .1)), { light: [0, 3], shadow: [0, -3] });
  if (camel) { A.fill(x, A.limb([[468, 236, 4], [500, 246, 2.5], [520, 250, 1.4]]), dk(body, .2)); A.fill(x, A.limb([[466, 228, 4], [498, 230, 2.4], [520, 228, 1.2]]), dk(body, .25)) }
  else A.fill(x, A.limb([[474, 220, 4], [490, 214, 2.4]]), abdT.sh);
  // abdomen
  const abd = camel ? "M 284 186 C 330 160, 420 168, 470 204 C 484 214, 484 232, 468 240 C 420 254, 340 254, 296 244 C 278 236, 274 200, 284 186 Z" : "M 284 196 C 340 186, 420 192, 472 208 C 486 214, 486 228, 472 236 C 424 250, 344 252, 298 244 C 280 238, 276 204, 284 196 Z";
  A.shade(x, abd, abdT, { light: [0, 6], shadow: [0, -9], inside: c => {
    c.fillStyle = s.belly || lt(s.abd || s.c, .2); c.beginPath(); c.moveTo(286, 236); c.bezierCurveTo(350, 228, 420, 226, 486, 220); c.lineTo(486, 262); c.lineTo(286, 262); c.fill();
    if (camel) { for (let i = 0; i < 8; i++) { const sx = 300 + i * 22; c.fillStyle = s.band || dk(body, .2); c.beginPath(); c.moveTo(sx, 160); c.lineTo(sx + 9, 160); c.lineTo(sx + 6, 252); c.lineTo(sx - 3, 252); c.fill() } }
    c.strokeStyle = dk(s.abd || s.c, .22); c.lineWidth = 2; for (let i = 0; i < 7; i++) { const sx = 312 + i * 23; c.beginPath(); c.moveTo(sx, camel ? 180 : 212); c.quadraticCurveTo(sx - 5, 232, sx - 2, 252); c.stroke() }
    if (s.stripe) { c.fillStyle = s.stripe; c.beginPath(); c.moveTo(286, 214); c.bezierCurveTo(350, 206, 420, 208, 480, 216); c.lineTo(480, 222); c.bezierCurveTo(420, 216, 350, 214, 286, 222); c.fill() } } });
  // forewing
  if (!camel) {
    if (kat) {
      const wg = "M 262 190 C 320 160, 440 150, 540 168 C 556 172, 556 188, 542 194 C 460 214, 340 220, 276 214 C 260 208, 254 198, 262 190 Z";
      A.shade(x, wg, wing, { light: [0, 5], shadow: [0, -7], inside: c => { c.strokeStyle = wing.hi; c.lineWidth = 2; c.beginPath(); c.moveTo(272, 202); c.bezierCurveTo(360, 186, 460, 176, 546, 180); c.stroke(); c.strokeStyle = rgba(dk(s.wing || s.c, .3), .55); c.lineWidth = 1.2; for (let i = 0; i < 12; i++) { const sx = 300 + i * 20; c.beginPath(); c.moveTo(sx, 196 - i * 1.5); c.lineTo(sx + 16, 178 - i * 1.2); c.stroke(); c.beginPath(); c.moveTo(sx, 198 - i * 1.5); c.lineTo(sx + 14, 212 - i * 1.6); c.stroke() } if (s.wingSpots) { c.fillStyle = s.wingSpots; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(330 + i * 44, 196 - i * 3, 4, 3, 0, 0, 7); c.fill() } } } });
    } else if (tree) {
      const wg = "M 268 188 C 330 172, 430 176, 486 196 C 496 202, 494 212, 482 214 C 420 216, 340 216, 282 214 C 266 208, 260 196, 268 188 Z";
      A.membrane(x, wg, { fill: rgba(s.wing || "#d8ecc0", .78), vein: rgba(dk(s.wing || "#c8e0a8", .35), .55), edge: rgba(dk(s.wing || "#c8e0a8", .35), .6), veins: [[280, 196, 380, 186, 484, 200], [280, 204, 380, 198, 484, 208], [300, 192, 340, 206], [340, 190, 380, 206], [380, 190, 420, 206], [420, 192, 460, 208]], sy0: 170, sy1: 216 });
    } else {
      const wg = "M 276 186 C 326 166, 410 170, 466 194 C 478 200, 476 211, 464 213 C 404 212, 334 212, 284 214 C 270 208, 266 194, 276 186 Z";
      A.shade(x, wg, wing, { light: [0, 4], shadow: [0, -6], inside: c => {
        if (s.mottle !== false) { c.fillStyle = s.mottleC || dk(s.wing || s.c, .12); for (const [a, b, rx, ry] of [[320, 194, 12, 4], [356, 190, 10, 3.5], [392, 196, 12, 4], [428, 199, 10, 3.5]]) { c.beginPath(); c.ellipse(a, b, rx, ry, -.08, 0, 7); c.fill() } }
        if (s.wingBand) { c.fillStyle = s.wingBand; for (const bx of [330, 400]) { c.beginPath(); c.ellipse(bx, 200, 12, 18, .2, 0, 7); c.fill() } }
        c.strokeStyle = lt(s.wing || s.c, .22); c.lineWidth = 1.4; for (const o of [0, 9, 17]) { c.beginPath(); c.moveTo(284, 190 + o); c.bezierCurveTo(340, 176 + o * .8, 410, 180 + o * .6, 466, 198 + o * .3); c.stroke() } } });
    }
  }
  // pronotum
  const pr = camel ? "M 218 170 C 240 150, 282 148, 300 170 C 306 194, 304 214, 296 230 C 272 238, 240 238, 222 230 C 212 206, 210 186, 218 170 Z" : "M 220 160 C 244 150, 282 152, 300 166 C 306 190, 304 214, 296 230 C 272 238, 240 238, 222 230 C 214 206, 212 180, 220 160 Z";
  A.shade(x, pr, pro, { light: [0, 6], shadow: [3, -9], inside: c => {
    if (s.proStripe) { c.fillStyle = s.proStripe; c.beginPath(); c.moveTo(218, 176); c.bezierCurveTo(250, 170, 280, 172, 304, 180); c.lineTo(304, 192); c.bezierCurveTo(280, 184, 250, 182, 218, 188); c.fill() }
    if (!camel && !tree) { c.strokeStyle = pro.hi; c.lineWidth = 2.6; c.beginPath(); c.moveTo(222, 184); c.bezierCurveTo(248, 178, 276, 180, 302, 190); c.stroke() }
    c.strokeStyle = pro.sh; c.lineWidth = 1.8; for (const gx of [248, 270]) { c.beginPath(); c.moveTo(gx, 160); c.bezierCurveTo(gx - 3, 180, gx - 2, 205, gx + 2, 232); c.stroke() } } });
  // head, mouthparts, palps
  A.fill(x, A.limb([[180, 232, 4], [176, 242, 3.4], [174, 250, 2.6]]), head.sh);
  A.fill(x, "M 182 226 C 174 230, 174 240, 182 242 C 190 242, 194 236, 192 228 Z", dk(s.head || s.c, .38));
  const hd = kat || tree ? "M 200 152 C 218 150, 230 164, 228 186 C 226 206, 220 222, 208 230 C 196 236, 182 234, 178 222 C 172 206, 176 176, 184 162 C 189 155, 194 152, 200 152 Z" : "M 198 150 C 216 148, 228 162, 228 184 C 228 204, 222 222, 210 230 C 198 238, 182 236, 176 224 C 168 208, 170 176, 178 162 C 183 154, 190 150, 198 150 Z";
  A.shade(x, hd, head, { light: [2, 5], shadow: [4, -6], inside: c => { c.strokeStyle = head.sh; c.lineWidth = 1.6; c.beginPath(); c.moveTo(186, 198); c.bezierCurveTo(184, 210, 186, 220, 192, 228); c.stroke(); if (s.faceStripe) { c.fillStyle = s.faceStripe; c.beginPath(); c.moveTo(212, 150); c.bezierCurveTo(206, 180, 214, 210, 226, 226); c.lineTo(232, 226); c.lineTo(232, 150); c.fill() } } });
  A.eye(x, 202, 178, tree ? 6.5 : 7.5, tree ? 11 : 14, -.18, s.eye || "#5a4228");
  // near antenna
  if (antLen) A.antenna(x, [[194, 158, 3.4], [160, 116, 2.4], [140, 74, 1.8], [180, 34, 1.3], [300, 20, 1], [420, 36, .8]], head.sh);
  else A.antenna(x, [[194, 158, 3.8], [180, 132, 3.2], [164, 112, 2.6], [146, 96, 2]], head.sh, { beads: 9 });
  // near fore and middle legs
  legJ(leg, [[228, 226, 11 * sl], [222, 244, 9.5 * sl], [216, 260, 8 * sl]], [[216, 258, 5.4 * sl], [212, 276, 5 * sl], [208, 292, 4.4 * sl]], [[208, 292], [188, 296]]);
  legJ(leg, [[268, 232, 11 * sl], [270, 248, 9.5 * sl], [272, 262, 8 * sl]], [[272, 260, 5.4 * sl], [282, 278, 5 * sl], [290, 292, 4.4 * sl]], [[290, 292], [310, 296]]);
  // near hind leg: tibia folded under the femur, then the femur with herringbone ridges, then the knee cap
  const ti = camel ? [[470, 120, 7], [440, 176, 6], [406, 236, 5], [380, 292, 4.4]] : [[446, 140, 8 * sl], [422, 190, 6.6 * sl], [396, 242, 5.6 * sl], [374, 292, 4.6 * sl]];
  legJ(tib, [[ti[0][0], ti[0][1], 9], [ti[0][0], ti[0][1] + 1, 9]], ti, [[ti[3][0], ti[3][1]], [ti[3][0] + 26, 296]], camel ? 10 : 8);
  const fm = camel ? "M 290 224 C 330 180, 410 120, 460 108 C 478 104, 486 122, 476 134 C 446 162, 382 214, 336 240 C 314 252, 284 240, 290 224 Z" : tree ? "M 296 224 C 324 198, 390 160, 436 132 C 450 126, 458 138, 450 148 C 426 170, 376 206, 334 232 C 316 242, 292 236, 296 224 Z" : "M 294 224 C 318 196, 380 156, 432 128 C 448 120, 460 132, 454 146 C 434 170, 382 210, 338 238 C 318 250, 288 244, 294 224 Z";
  A.shade(x, fm, fem, { light: [0, 7], shadow: [0, -8], inside: c => {
    c.fillStyle = lt(s.femur || s.c, .14); c.beginPath(); c.moveTo(300, 240); c.bezierCurveTo(350, 222, 410, 180, 470, 136); c.lineTo(484, 150); c.lineTo(320, 262); c.fill();
    if (!tree) { c.strokeStyle = dk(s.femur || s.c, .18); c.lineWidth = 2; for (let i = 0; i < 10; i++) { const q = i / 10; const bx = 314 + q * (camel ? 150 : 122), by = 222 - q * (camel ? 104 : 82); c.beginPath(); c.moveTo(bx - 5, by - 9); c.lineTo(bx + 5, by + 1); c.lineTo(bx - 3, by + 11); c.stroke() } }
    if (s.femBands) { c.fillStyle = s.femBands; for (const q of [.45, .7]) { const bx = 300 + q * 150, by = 230 - q * 106; c.beginPath(); c.ellipse(bx, by, 7, 30, .75, 0, 7); c.fill() } } } });
  const kx = camel ? 466 : tree ? 444 : 436, ky = camel ? 106 : tree ? 130 : 124;
  A.fill(x, `M ${kx} ${ky} C ${kx + 12} ${ky - 6}, ${kx + 26} ${ky + 4}, ${kx + 22} ${ky + 18} C ${kx + 19} ${ky + 26}, ${kx + 12} ${ky + 30}, ${kx + 6} ${ky + 26} C ${kx + 12} ${ky + 20}, ${kx + 12} ${ky + 8}, ${kx} ${ky} Z`, s.knee || dk(s.femur || s.c, .4));
};
/* ================= Beetles ================= */
/* shape presets: elytra (x0,x1,yc,ht,hb), pronotum, head, legs */
const BSH = {
  std: { el: [252, 470, 222, 60, 26], pr: [204, 270, 224, 42, 24], hd: [166, 214, 230, 25, 20], lg: 1 },
  dome: { el: [236, 426, 232, 76, 18], pr: [204, 252, 238, 36, 18], hd: [176, 212, 244, 20, 16], lg: .8 },
  stout: { el: [250, 464, 224, 64, 26], pr: [198, 272, 226, 50, 26], hd: [160, 206, 236, 26, 20], lg: .95 },
  long: { el: [250, 500, 228, 38, 22], pr: [206, 262, 230, 32, 20], hd: [168, 214, 232, 24, 18], lg: 1.15 },
  ground: { el: [262, 484, 226, 44, 24], pr: [206, 268, 228, 36, 22], hd: [160, 212, 230, 24, 18], lg: 1.2 },
  weevil: { el: [262, 460, 220, 66, 26], pr: [214, 276, 226, 40, 24], hd: [196, 230, 226, 20, 16], lg: 1 },
  flat: { el: [244, 486, 234, 30, 20], pr: [200, 260, 236, 26, 18], hd: [174, 214, 240, 18, 16], lg: 1 },
  bullet: { el: [250, 490, 226, 46, 30], pr: [200, 262, 226, 44, 28], hd: [168, 208, 230, 30, 24], lg: .85 },
  rove: { el: [258, 330, 232, 34, 22], pr: [210, 266, 234, 30, 20], hd: [164, 214, 234, 24, 18], lg: 1 },
  soft: { el: [246, 486, 232, 34, 22], pr: [202, 254, 236, 26, 18], hd: [162, 208, 240, 24, 18], lg: 1.15 },
};
PL.beetle = function (g, s) {
  const x = g.B, sh = Object.assign({}, BSH[s.shape || "std"]);
  const el = s.el ? Object.assign([], sh.el, s.el) : sh.el;
  const DY = s.dy == null ? 8 : s.dy; let [ex0, ex1, eyc, eht, ehb] = el, [px0, px1, pyc, pht, phb] = sh.pr, [hx0, hx1, hyc, hht, hhb] = sh.hd; eyc += DY; pyc += DY; hyc += DY;
  const c = s.c, cEl = s.el2 || c, cPr = s.pro || c, cHd = s.head || cPr, cLg = s.leg || dk(c, .15);
  const gloss = s.gloss == null ? .5 : s.gloss;
  const T = (col, o) => tone(col, Object.assign({ l: .22 + gloss * .2, d: .3 }, o || {}));
  const leg = T(cLg), far = { c: dk(cLg, .35), hi: null, sh: dk(cLg, .55), dp: dk(cLg, .7) };
  const lgk = (s.legK || sh.lg);
  g.shadow = (ex1 - hx0) * .95;
  // legs: hips under the thorax; knees out; feet on the ground line
  const hipY = Math.min(GY - 40, Math.max(eyc + ehb * .6, pyc + phb * .6));
  const L = [
    { hip: [px0 + 26, hipY], knee: [px0 + 4 - 6 * lgk, hipY + 16 * lgk], foot: [px0 - 8 - 12 * lgk, GY - 2], toe: [px0 - 24 - 14 * lgk, GY] },
    { hip: [px1 + 6, hipY + 2], knee: [px1 + 16 * lgk, hipY + 20 * lgk], foot: [px1 + 4 + 10 * lgk, GY - 2], toe: [px1 + 20 + 12 * lgk, GY] },
    { hip: [px1 + 40, hipY + 2], knee: [px1 + 62 + 22 * lgk, hipY + 14 * lgk], foot: [px1 + 76 + 34 * lgk, GY - 2], toe: [px1 + 92 + 40 * lgk, GY] },
  ];
  const lw = (s.legW || 11.5) * (s.shape === "dome" ? .9 : 1);
  const head = 0; // rotating the whole body pushed the front feet below the ground line, so the pose stays level
  if (head) { x.save(); x.translate(px0, GY - 10); x.rotate(-.22); x.translate(-px0, -(GY - 10)) }
  for (const l of L) A.leg(x, far, [l.hip[0] + 10, l.hip[1] - 4], [l.knee[0] + 12, l.knee[1] - 6], [l.foot[0] + 14, l.foot[1] - (head ? 0 : 0)], [l.toe[0] + 14, l.toe[1]], [lw * .9, lw * .62, lw * .44], { spines: s.spiny ? 3 : 0 });
  // antennae (far, then near later)
  const antBase = [hx0 + 14, hyc - hht * .55];
  const antPts = s.ant === "long" ? [[antBase[0], antBase[1], 3.6], [antBase[0] - 10, antBase[1] - 40, 3], [antBase[0] + 20, antBase[1] - 86, 2.4], [antBase[0] + 120, antBase[1] - 110, 1.8], [antBase[0] + 260, antBase[1] - 80, 1.3], [antBase[0] + 360, antBase[1] - 40, 1]]
    : s.ant === "elbow" ? [[hx0 + 2, hyc + 8, 2.6], [hx0 - 18, hyc - 2, 2.4], [hx0 - 24, hyc - 30, 2], [hx0 - 34, hyc - 46, 1.8]]
    : s.ant === "short" ? [[antBase[0], antBase[1], 3], [antBase[0] - 14, antBase[1] - 10, 2.6], [antBase[0] - 26, antBase[1] - 14, 2.2]]
    : [[antBase[0], antBase[1], 3.2], [antBase[0] - 16, antBase[1] - 26, 2.6], [antBase[0] - 28, antBase[1] - 52, 2.2], [antBase[0] - 34, antBase[1] - 78, 1.8]];
  const antO = { beads: s.ant === "long" ? 11 : s.ant === "short" ? 0 : 9, club: s.ant === "club" || s.ant === "elbow" ? 4.5 : 0, lamella: s.ant === "lamellate" ? 7 : 0, clubC: s.antC };
  if (s.ant === "lamellate") { antPts.length = 3 }
  A.antenna(x, antPts.map(p => [p[0] + 8, p[1] - 4, p[2] * .9]), dk(s.antC || cLg, .3), antO);
  // exposed abdomen under the elytra
  A.shade(x, A.pod({ x0: ex0 + 10, x1: ex1 - 16, yc: eyc + ehb * .55, ht: ehb * .6, hb: ehb * .55, nb: 1.8 }), T(s.under || dk(c, .25)), { light: null, shadow: [0, -3], inside: k => { k.strokeStyle = dk(s.under || dk(c, .25), .3); k.lineWidth = 1.6; for (let i = 1; i < 6; i++) { const sx = ex0 + 20 + i * (ex1 - ex0 - 40) / 6; k.beginPath(); k.moveTo(sx, eyc); k.lineTo(sx - 4, eyc + ehb + 4); k.stroke() } } });
  if (s.shape === "rove") { // long exposed abdomen, slightly raised
    A.shade(x, "M 320 214 C 370 206, 430 206, 470 196 C 490 190, 504 184, 512 176 C 518 174, 520 182, 516 188 C 500 210, 470 228, 430 236 C 390 244, 350 246, 322 248 Z", T(s.abdC || c), { light: [0, 4], shadow: [0, -6], inside: k => { k.strokeStyle = dk(s.abdC || c, .35); k.lineWidth = 2; for (let i = 0; i < 6; i++) { const sx = 340 + i * 28; k.beginPath(); k.moveTo(sx, 196); k.lineTo(sx - 4, 250); k.stroke() } if (s.abdBand) { k.fillStyle = s.abdBand; k.fillRect(440, 170, 80, 80) } } });
  }
  if (s.glow) A.shade(x, A.pod({ x0: ex1 - 60, x1: ex1 - 6, yc: eyc + ehb * .75, ht: 8, hb: 9 }), tone(s.glow, { l: .4 }), { light: [0, 2], shadow: null });
  // elytra
  const elP = A.pod({ x0: ex0, x1: ex1, yc: eyc, ht: eht, hb: ehb, nf: s.elNf || 2.3, nb: s.elNb || 2, bulge: s.bulge || 0, tilt: s.tilt || 0 });
  A.shade(x, elP, T(cEl), { light: [0, 6 + gloss * 3], shadow: [0, -8], inside: k => {
    const pat = s.pat || "";
    if (pat.includes("metal")) { const gr = k.createLinearGradient(ex0, eyc - eht, ex1, eyc + ehb); gr.addColorStop(0, rgba(s.metal || lt(cEl, .4), .65)); gr.addColorStop(.5, rgba(cEl, 0)); gr.addColorStop(1, rgba(s.metal2 || dk(cEl, .2), .6)); k.fillStyle = gr; k.fillRect(ex0 - 10, eyc - eht - 10, ex1 - ex0 + 20, eht + ehb + 20) }
    if (pat.includes("stripes")) { k.strokeStyle = s.pc; k.lineWidth = s.pw || 7; for (const f of s.stripes || [.35, .7]) { k.beginPath(); k.moveTo(ex0 + 8, eyc - eht * f + 2); k.bezierCurveTo(ex0 + (ex1 - ex0) * .3, eyc - eht * (f + .05) * 1.02, ex0 + (ex1 - ex0) * .7, eyc - eht * f, ex1 - 6, eyc - eht * f * .3 + 4); k.stroke() } }
    if (pat.includes("bands")) { k.fillStyle = s.pc; for (const f of s.bands || [.3, .62]) { const bx = ex0 + (ex1 - ex0) * f; k.beginPath(); k.moveTo(bx - 10, eyc - eht - 10); k.bezierCurveTo(bx + 6, eyc - eht * .5, bx - 6, eyc, bx + 4, eyc + ehb + 10); k.lineTo(bx + 4 + (s.bw || 20), eyc + ehb + 10); k.bezierCurveTo(bx + (s.bw || 20) - 6, eyc, bx + (s.bw || 20) + 6, eyc - eht * .5, bx - 10 + (s.bw || 20), eyc - eht - 10); k.fill() } }
    if (pat.includes("spots")) { k.fillStyle = s.pc; A.seed(s.seed || 7); const n = s.ns || 5; const pts = s.spots || Array.from({ length: n }, (_, i) => [.18 + (i / Math.max(1, n - 1)) * .66 + (A.rnd() - .5) * .06, .25 + ((i * 37) % 10) / 10 * .5]); for (const [u, v] of pts) { const sx = ex0 + (ex1 - ex0) * u, sy = eyc - eht + (eht + ehb * .5) * v; k.beginPath(); k.ellipse(sx, sy, (s.sr || 9) * 1.1, s.sr || 9, 0, 0, 7); k.fill() } }
    if (pat.includes("ribs")) { k.strokeStyle = rgba(dk(cEl, .45), .6); k.lineWidth = 1.6; for (let i = 1; i < 6; i++) { const f = i / 6; k.beginPath(); k.moveTo(ex0 + 10, eyc - eht * f + 4); k.bezierCurveTo(ex0 + (ex1 - ex0) * .35, eyc - eht * f * 1.05, ex0 + (ex1 - ex0) * .7, eyc - eht * f * .95, ex1 - 8, eyc - eht * f * .35 + 6); k.stroke() } }
    if (pat.includes("bumps")) { A.seed(s.seed || 3); for (let i = 0; i < 26; i++) { const sx = ex0 + 14 + A.rnd() * (ex1 - ex0 - 28), sy = eyc - eht * .9 + A.rnd() * (eht + ehb * .6); k.fillStyle = rgba(lt(cEl, .25), .7); k.beginPath(); k.ellipse(sx, sy - 1, 4, 3, 0, 0, 7); k.fill(); k.fillStyle = rgba(dk(cEl, .4), .5); k.beginPath(); k.ellipse(sx + 1, sy + 2, 4, 2, 0, 0, 7); k.fill() } }
    if (pat.includes("hair")) { k.strokeStyle = rgba(s.hairC || lt(cEl, .5), .55); k.lineWidth = 1; A.seed(5); for (let i = 0; i < 90; i++) { const sx = ex0 + A.rnd() * (ex1 - ex0), sy = eyc - eht + A.rnd() * (eht + ehb); k.beginPath(); k.moveTo(sx, sy); k.lineTo(sx + 4, sy - 2); k.stroke() } }
    if (pat.includes("speck")) { A.seed(9); k.fillStyle = s.pc || rgba(dk(cEl, .4), .6); for (let i = 0; i < 40; i++) { k.beginPath(); k.arc(ex0 + A.rnd() * (ex1 - ex0), eyc - eht + A.rnd() * (eht + ehb), 1.5 + A.rnd() * 2.5, 0, 7); k.fill() } }
    if (s.edge) { k.strokeStyle = s.edge; k.lineWidth = 6; k.beginPath(); k.moveTo(ex0 + 4, eyc + ehb * .6); k.bezierCurveTo(ex0 + (ex1 - ex0) * .4, eyc + ehb * .9, ex0 + (ex1 - ex0) * .8, eyc + ehb * .7, ex1, eyc - 4); k.stroke() }
    // the elytral edge line, slightly lighter, and the shine
    k.strokeStyle = rgba(lt(cEl, .3), .5); k.lineWidth = 2; k.beginPath(); k.moveTo(ex0 + 6, eyc + ehb * .35); k.bezierCurveTo(ex0 + (ex1 - ex0) * .4, eyc + ehb * .6, ex0 + (ex1 - ex0) * .8, eyc + ehb * .45, ex1 - 4, eyc - 2); k.stroke();
    if (gloss > .3) { k.fillStyle = `rgba(255,255,255,${.12 + gloss * .2})`; k.beginPath(); k.ellipse(ex0 + (ex1 - ex0) * .36, eyc - eht * .66, (ex1 - ex0) * .2, eht * .1, -.08, 0, 7); k.fill() } } });
  // pronotum
  const prP = A.pod({ x0: px0, x1: px1 + 8, yc: pyc, ht: pht, hb: phb, nf: 2.2, nb: 2.6, bulge: -.1 });
  A.shade(x, prP, T(cPr), { light: [0, 5], shadow: [2, -6], inside: k => {
    if (s.proPat === "shield") { k.fillStyle = s.proC2; k.beginPath(); k.ellipse(px0 + (px1 - px0) * .45, pyc - pht * .4, (px1 - px0) * .3, pht * .5, 0, 0, 7); k.fill() }
    if (s.proPat === "spots") { k.fillStyle = s.pc; k.beginPath(); k.ellipse(px0 + (px1 - px0) * .55, pyc - pht * .5, 7, 6, 0, 0, 7); k.fill() }
    if (s.proPat === "stripe") { k.fillStyle = s.pc; k.fillRect(px0 - 10, pyc - pht * .55, px1 - px0 + 30, 8) }
    if (s.proPat === "rim") { k.strokeStyle = s.proC2; k.lineWidth = 7; k.stroke(prP) }
    if (gloss > .3) { k.fillStyle = `rgba(255,255,255,${.1 + gloss * .2})`; k.beginPath(); k.ellipse(px0 + (px1 - px0) * .45, pyc - pht * .62, (px1 - px0) * .22, pht * .1, -.1, 0, 7); k.fill() } } });
  // head with mouthparts or snout
  if (s.snout) { const sl = s.snout; A.shade(x, A.slimb([[hx0 + 18, hyc + 2, 14], [hx0 - 4, hyc + 10, 11], [hx0 - sl * .6, hyc + 24, 9], [hx0 - sl, hyc + 40, 8]], 4), T(cHd), { light: [1, 3], shadow: [-1, -3] }) }
  else { A.fill(x, A.slimb([[hx0 + 6, hyc + hhb * .5, 4], [hx0 - 4, hyc + hhb * .9, 3], [hx0 - 6, hyc + hhb * 1.2, 2]], 3), dk(cHd, .4)); if (s.jaws) A.shade(x, `M ${hx0 + 6} ${hyc + 4} C ${hx0 - 10} ${hyc + 2}, ${hx0 - 22} ${hyc + 10}, ${hx0 - 26} ${hyc + 20} C ${hx0 - 18} ${hyc + 16}, ${hx0 - 6} ${hyc + 16}, ${hx0 + 6} ${hyc + 14} Z`, T(dk(cHd, .2))) }
  if (s.horn) A.shade(x, `M ${hx0 + 10} ${hyc - hht * .6} C ${hx0 - 4} ${hyc - hht - 10}, ${hx0 - 10} ${hyc - hht - 24}, ${hx0 - 4} ${hyc - hht - 30} C ${hx0 + 4} ${hyc - hht - 22}, ${hx0 + 14} ${hyc - hht - 8}, ${hx0 + 24} ${hyc - hht * .5} Z`, T(cHd));
  const hdP = A.pod({ x0: hx0, x1: hx1 + 6, yc: hyc, ht: hht, hb: hhb, nf: 2.1, nb: 2.4 });
  A.shade(x, hdP, T(cHd), { light: [1, 4], shadow: [2, -5], inside: k => { if (s.headPat) { k.fillStyle = s.headPat; k.beginPath(); k.ellipse(hx1, hyc, (hx1 - hx0) * .35, hht, 0, 0, 7); k.fill() } } });
  A.eye(x, hx0 + (hx1 - hx0) * .52, hyc - hht * .1, (s.eyeR || 7) * .7, s.eyeR || 8, -.1, s.eye || dk(cHd, .5));
  // near antenna and legs
  A.antenna(x, antPts, dk(s.antC || cLg, .1), antO);
  const front = s.digger ? 1 : 0;
  L.forEach((l, i) => A.leg(x, leg, l.hip, l.knee, l.foot, l.toe, [lw, lw * .66, lw * .46], { spines: (s.spiny || (front && i === 0)) ? 3 : 0, spineSide: i > 0, hair: s.legHair }));
  if (head) x.restore();
};
})();
/* Native Isle art, part 3: a general insect builder (bees, wasps, ants, flies, true bugs, hoppers, cicadas,
   termites, lacewings) plus mantises, dragonflies, damselflies, isopods, centipedes, springtails, mites and scale insects. */
(function () {
"use strict";
const A = window.NIA3, { tone, lt, dk, mix, rgba } = A; const PL = A.PL;
const GY = A.GY;
/* presets: hd/th/ab = [x0, x1, yc, ht, hb] */
const IP = {
  bee: { hd: [166, 210, 212, 26, 24], th: [202, 270, 208, 36, 30], ab: [262, 396, 224, 34, 32], wing: "fold", ant: "elbow", L: 66, fuzz: 1, eyeR: 17, eyeRx: 9.5, bands: 1, hindW: 1.35 },
  bumble: { hd: [162, 206, 214, 28, 26], th: [196, 280, 206, 44, 36], ab: [266, 410, 226, 44, 40], wing: "fold", ant: "elbow", L: 64, fuzz: 2, eyeR: 17, eyeRx: 9, bands: 1, hindW: 1.4 },
  wasp: { hd: [168, 206, 212, 22, 22], th: [200, 262, 208, 30, 26], ab: [276, 414, 222, 30, 30], waist: 16, wing: "fold", ant: "elbow", L: 82, eyeR: 17, eyeRx: 8, bands: 1, abNf: 1.6 },
  thread: { hd: [168, 204, 204, 20, 20], th: [198, 254, 202, 26, 24], ab: [320, 420, 210, 24, 24], waist: 64, wing: "fold", ant: "elbow", L: 96, eyeR: 13, eyeRx: 6.5, abNf: 1.6 },
  gall: { hd: [180, 210, 226, 18, 16], th: [204, 262, 214, 36, 26], ab: [252, 332, 234, 34, 28], wing: "fold", wingLen: 1.35, ant: "fil", L: 52, eyeR: 9, eyeRx: 6, abNf: 2.4, gloss: .7 },
  sawfly: { hd: [168, 210, 214, 24, 22], th: [204, 268, 210, 32, 28], ab: [262, 400, 222, 30, 28], wing: "fold", ant: "fil", L: 66, eyeR: 12, eyeRx: 7 },
  ant: { hd: [150, 210, 230, 28, 24], th: [206, 286, 228, 20, 16], pet: 1, ab: [302, 392, 232, 30, 28], wing: "none", ant: "elbow", L: 82, eyeR: 7, eyeRx: 5, jaws: 1, gloss: .5 },
  velvet: { hd: [158, 206, 230, 24, 22], th: [202, 270, 228, 24, 20], ab: [272, 392, 230, 40, 34], wing: "none", ant: "fil", L: 74, eyeR: 6, eyeRx: 5, fuzz: 2 },
  termite: { hd: [164, 214, 238, 22, 20], th: [210, 262, 240, 16, 14], ab: [254, 392, 238, 28, 24], wing: "none", ant: "bead", L: 44, eyeR: 4, eyeRx: 3, soft: 1 },
  fly: { hd: [178, 218, 210, 26, 24], th: [210, 282, 206, 38, 30], ab: [272, 382, 222, 28, 26], wing: "fly", ant: "stub", L: 66, eyeR: 22, eyeRx: 15, bristle: 1 },
  hover: { hd: [176, 216, 212, 26, 24], th: [208, 276, 208, 34, 28], ab: [268, 400, 222, 26, 24], wing: "fly", ant: "stub", L: 60, eyeR: 22, eyeRx: 15, bands: 1 },
  beefly: { hd: [182, 216, 216, 22, 22], th: [208, 284, 210, 40, 36], ab: [272, 390, 222, 40, 38], wing: "spread", ant: "stub", L: 58, eyeR: 18, eyeRx: 12, fuzz: 3, proboscis: 56 },
  robber: { hd: [170, 210, 206, 26, 24], th: [204, 272, 204, 36, 28], ab: [268, 452, 222, 22, 20], wing: "fly", ant: "stub", L: 78, eyeR: 18, eyeRx: 11, beard: 1, abNb: 1.5 },
  crane: { hd: [190, 214, 170, 14, 14], th: [208, 254, 168, 22, 18], ab: [250, 392, 176, 14, 12], wing: "fly", wingLen: 1.1, ant: "fil", L: 160, eyeR: 8, eyeRx: 7, slim: 1 },
  longleg: { hd: [182, 210, 208, 18, 18], th: [204, 254, 206, 26, 22], ab: [252, 362, 214, 18, 16], wing: "fly", ant: "stub", L: 92, eyeR: 13, eyeRx: 10, gloss: .7 },
  truebug: { hd: [172, 206, 224, 16, 14], pro: [198, 266, 220, 30, 26], ab: [258, 446, 226, 26, 24], wing: "hem", ant: "seg", L: 76, eyeR: 7, eyeRx: 6, beak: 1 },
  shield: { hd: [176, 206, 250, 14, 12], pro: [198, 276, 242, 34, 20], ab: [262, 392, 246, 28, 18], wing: "hem", scut: 1, ant: "seg", L: 46, eyeR: 6, eyeRx: 5, beak: 1 },
  assassin: { hd: [150, 206, 222, 13, 12], neck: 1, pro: [204, 268, 218, 30, 24], ab: [262, 452, 226, 22, 22], wing: "hem", ant: "seg", L: 98, eyeR: 7, eyeRx: 6, beak: 2, raptor: 1, spiny: 1 },
  hopper: { hd: [172, 208, 232, 20, 18], pro: [200, 254, 226, 28, 22], ab: [246, 412, 228, 24, 18], wing: "roof", ant: "stub", L: 50, eyeR: 9, eyeRx: 7, hopLeg: 1 },
  cicada: { hd: [150, 196, 210, 28, 26], pro: [188, 262, 206, 36, 30], ab: [256, 376, 222, 32, 30], wing: "cicada", ant: "stub", L: 54, eyeR: 13, eyeRx: 11, beak: 1, wide: 1 },
  lace: { hd: [184, 212, 230, 16, 16], pro: [206, 240, 230, 16, 14], ab: [236, 370, 234, 16, 14], wing: "lace", ant: "long", L: 64, eyeR: 9, eyeRx: 8 },
  antlion: { hd: [176, 206, 226, 16, 16], pro: [200, 236, 226, 16, 14], ab: [232, 452, 232, 12, 11], wing: "lace", wingLen: 1.25, ant: "club", L: 60, eyeR: 9, eyeRx: 8 },
  snakefly: { hd: [140, 184, 172, 16, 14], neck: 2, pro: [178, 246, 200, 14, 12], ab: [250, 390, 226, 22, 18], wing: "lace", ant: "fil", L: 62, eyeR: 8, eyeRx: 7 },
  waterbug: { hd: [170, 204, 246, 15, 12], pro: [196, 264, 240, 22, 18], ab: [256, 440, 242, 24, 18], wing: "hem", ant: "none", L: 62, eyeR: 9, eyeRx: 7, beak: 1, raptor: 1, swim: 1 },
  toad: { hd: [174, 214, 238, 22, 18], pro: [204, 276, 232, 34, 22], ab: [266, 380, 238, 30, 22], wing: "hem", ant: "none", L: 46, eyeR: 13, eyeRx: 11, warts: 1, raptor: 1 },
  strider: { hd: [176, 206, 228, 11, 10], pro: [200, 262, 226, 13, 12], ab: [258, 372, 228, 12, 10], wing: "none", ant: "seg", L: 160, eyeR: 6, eyeRx: 5, strider: 1 },
};
PL.insect = function (g, s) {
  const p = Object.assign({}, IP[s.kind || "bee"], s.over || {});
  const x = g.B, c = s.c, gloss = s.gloss != null ? s.gloss : p.gloss || .25;
  const T = (col, o) => tone(col, Object.assign({ l: .24 + gloss * .14, d: .3 }, o || {}));
  const cHd = s.head || c, cTh = (p.fuzz && s.fuzzTh) || s.th || c, cAb = s.ab || c, cLg = s.leg || dk(c, .1);
  const leg = T(cLg), farC = dk(cLg, .32), far = { c: farC, hi: null, sh: dk(farC, .3), dp: dk(farC, .6) };
  const hd = p.hd, th = p.th || p.pro, ab = p.ab, L = p.L * (s.legK || 1);
  g.shadow = (ab[1] - hd[0]) * .95;
  const thBot = th[2] + th[4] * .72;
  const hips = [th[0] + (th[1] - th[0]) * .28, th[0] + (th[1] - th[0]) * .56, th[0] + (th[1] - th[0]) * .86];
  // leg geometry: fore forward, mid down, hind back; feet always on the ground line
  const legs = hips.map((hx, i) => {
    const hip = [hx, thBot];
    const kx = [-.42, .02, .46][i], fx = [-.74, .16, .92][i];
    let knee = [hx + kx * L, hip[1] + (GY - hip[1]) * .34 - (p.strider ? L * .3 : 0) - (p.slim ? L * .35 : 0)];
    let foot = [hx + fx * L, GY - 2];
    if (p.strider && i > 0) { knee = [hx + (i === 1 ? -.1 : .5) * L, hip[1] - 26]; foot = [hx + (i === 1 ? -.9 : 1.15) * L, GY - 2] }
    if (p.raptor && i === 0) { knee = [hx - 26, hip[1] - 4]; foot = [hx - 44, hip[1] + 14] }
    const toe = [foot[0] + (i === 0 ? -1 : 1) * Math.max(10, L * .2), GY];
    return { hip, knee, foot, toe, i };
  });
  const lw = (s.legW || 9.5) * (p.slim ? .55 : 1) * (p.strider ? .6 : 1);
  const drawLeg = (t, l, farSide) => {
    const o = farSide ? 1 : 0; const sh = (q, dx, dy) => [q[0] + dx * o, q[1] + dy * o];
    const hip = sh(l.hip, 10, -5), knee = sh(l.knee, 12, -7), foot = sh(l.foot, 14, 0), toe = l.raptor && l.i === 0 ? null : sh(l.toe, 14, 0);
    const opt = { spines: (p.spiny || (p.hopLeg && l.i === 2)) ? (p.hopLeg ? 5 : 3) : 0, spineSide: true, hair: p.fuzz && !farSide ? rgba(lt(cLg, .35), .7) : null };
    if (p.raptor && l.i === 0) { A.shade(x, A.slimb([[hip[0], hip[1], lw * 1.5], [knee[0], knee[1], lw * 1.6]], 3), t); A.shade(x, A.slimb([[knee[0], knee[1], lw * .9], [(knee[0] + foot[0]) / 2 + 2, (knee[1] + foot[1]) / 2 + 4, lw * .8], [foot[0], foot[1], lw * .5]], 4), t); return }
    A.leg(x, t, hip, knee, foot, toe, [lw * (l.i === 2 && p.hopLeg ? 1.2 : 1), lw * (l.i === 2 && p.hindW ? .64 * p.hindW : .64), lw * .44], opt);
    if (s.leaf && l.i === 2) A.shade(x, A.smooth([[knee[0] + (foot[0] - knee[0]) * .2, knee[1] + (foot[1] - knee[1]) * .2], [knee[0] + (foot[0] - knee[0]) * .45 - 10, knee[1] + (foot[1] - knee[1]) * .45 - 4], [knee[0] + (foot[0] - knee[0]) * .55 + 10, knee[1] + (foot[1] - knee[1]) * .55 + 6], [knee[0] + (foot[0] - knee[0]) * .3, knee[1] + (foot[1] - knee[1]) * .3]]), farSide ? far : T(s.leafC || cLg));
    if (s.pollen && l.i === 2 && !farSide) A.shade(x, A.ell((knee[0] + foot[0]) / 2, (knee[1] + foot[1]) / 2, 7, 11, .4), T(s.pollen));
  };
  // far antenna
  const antBase = [hd[0] + (hd[1] - hd[0]) * .3, hd[2] - hd[3] * .55];
  const antennaPts = () => {
    const [ax, ay] = antBase;
    switch (p.ant) {
      case "elbow": return { pts: [[ax, ay, 3.2], [ax - 6, ay - 30, 2.8], [ax - 34, ay - 40, 2.6], [ax - 54, ay - 30, 2.2]], o: { beads: 8 } };
      case "stub": return { pts: [[ax, ay + 2, 3.4], [ax - 8, ay - 6, 3.6], [ax - 14, ay - 10, 2.6]], o: {} };
      case "seg": return { pts: [[ax, ay, 2.6], [ax - 20, ay - 30, 2.2], [ax - 36, ay - 44, 2.6], [ax - 50, ay - 56, 2.2], [ax - 64, ay - 62, 3]], o: { beads: 4 } };
      case "bead": return { pts: [[ax, ay, 3], [ax - 22, ay - 10, 2.6], [ax - 44, ay - 14, 2.4]], o: { beads: 12 } };
      case "long": return { pts: [[ax, ay, 2], [ax - 30, ay - 40, 1.6], [ax - 50, ay - 90, 1.2], [ax - 40, ay - 130, .9]], o: {} };
      case "club": return { pts: [[ax, ay, 2.2], [ax - 20, ay - 30, 1.8], [ax - 36, ay - 54, 1.6]], o: { club: 4 } };
      case "fil": return { pts: [[ax, ay, 2.6], [ax - 16, ay - 30, 2.2], [ax - 30, ay - 56, 1.8], [ax - 36, ay - 80, 1.4]], o: { beads: 10 } };
      case "none": return null;
      default: return { pts: [[ax, ay, 2.6], [ax - 20, ay - 30, 2], [ax - 30, ay - 56, 1.6]], o: {} };
    }
  };
  const an = antennaPts();
  if (an) A.antenna(x, an.pts.map(q => [q[0] + 8, q[1] - 4, q[2] * .9]), dk(s.antC || cHd, .35), an.o);
  for (const l of legs) drawLeg(far, l, true);
  // far wing (behind the body)
  const wing = (ctx, farSide) => {
    const dx = farSide ? 8 : 0, dy = farSide ? -8 : 0;
    const wx0 = th[0] + (th[1] - th[0]) * .55 + dx, wy0 = th[2] - th[3] * .55 + dy;
    const len = (ab[1] - wx0) * (p.wingLen || 1.02);
    const wf = farSide ? .85 : 1;
    if (p.wing === "fold" || p.wing === "fly" || p.wing === "spread") {
      const up = p.wing === "fold" ? 6 : 18; const spread = p.wing === "spread";
      if (spread) { ctx.save(); ctx.translate(wx0, wy0); ctx.rotate(farSide ? -.42 : -.3); ctx.translate(-wx0, -wy0) }
      const P = `M ${wx0} ${wy0} C ${wx0 + len * .3} ${wy0 - up - 16}, ${wx0 + len * .8} ${wy0 - up - 10}, ${wx0 + len} ${wy0 - up + 6} C ${wx0 + len * 1.02} ${wy0 - up + 16}, ${wx0 + len * .8} ${wy0 + 10}, ${wx0 + len * .4} ${wy0 + 12} C ${wx0 + len * .2} ${wy0 + 12}, ${wx0 + 4} ${wy0 + 8}, ${wx0} ${wy0} Z`;
      A.membrane(ctx, P, { fill: s.wingC ? rgba(s.wingC, .55 * wf) : `rgba(226,234,240,${.4 * wf})`, tint: s.wingTint, vein: rgba(s.veinC || "#5a4a3a", .55), edge: rgba(s.veinC || "#5a4a3a", .5), veins: [[wx0, wy0, wx0 + len * .5, wy0 - up - 12, wx0 + len * .98, wy0 - up + 2], [wx0 + 4, wy0 + 2, wx0 + len * .5, wy0 - up * .3, wx0 + len * .9, wy0 - up + 12], [wx0 + len * .35, wy0 - up * .6 - 10, wx0 + len * .45, wy0 + 8], [wx0 + len * .6, wy0 - up - 8, wx0 + len * .62, wy0 + 4]], sy0: wy0 - 40, sy1: wy0 + 20, patch: s.wingDark ? [[wx0 + len * .32, wy0 - up * .7 - 4, len * .3, 11, rgba(s.wingDark, .8), -.08]] : null });
      if (spread) ctx.restore();
      if (p.wing === "fly" && !farSide) { A.fill(ctx, A.ell(th[1] - 4, th[2] - th[3] * .2, 4, 5), lt(cTh, .3)) }
    } else if (p.wing === "spread-old") {
      const P = `M ${wx0} ${wy0} C ${wx0 + 20} ${wy0 - 70}, ${wx0 + 90} ${wy0 - 120}, ${wx0 + 140} ${wy0 - 116} C ${wx0 + 152} ${wy0 - 108}, ${wx0 + 120} ${wy0 - 60}, ${wx0 + 40} ${wy0 + 4} Z`;
      A.membrane(ctx, P, { fill: `rgba(226,234,240,${.4 * wf})`, patch: s.wingDark ? [[wx0 + 60, wy0 - 70, 46, 30, rgba(s.wingDark, .75), -.7]] : null, vein: "rgba(70,60,50,.45)", veins: [[wx0, wy0, wx0 + 80, wy0 - 100, wx0 + 140, wy0 - 112], [wx0 + 10, wy0 - 4, wx0 + 70, wy0 - 60, wx0 + 120, wy0 - 80]], sy0: wy0 - 120, sy1: wy0 });
    } else if (p.wing === "hem") {
      // true bug forewing: leathery base (corium) and clear tip (membrane)
      const x0 = (p.pro || th)[1] - 16 + dx, x1 = ab[1] + 6 + dx, y0 = ab[2] - ab[3] - 2 + dy;
      const P = p.scut ? A.pod({ x0, x1, yc: y0 + 10, ht: 9, hb: 8, nf: 2.4, nb: 1.8 }) : A.pod({ x0, x1, yc: y0 + 14, ht: 14, hb: 10, nf: 2.4, nb: 1.8 });
      if (!farSide) {
        A.shade(ctx, P, T(s.wingC || cTh), { light: [0, 3], shadow: [0, -3], inside: k => {
          k.fillStyle = rgba(s.memC || "#3a3028", .82); k.beginPath(); k.ellipse(x1 - 10, y0 + 14, (x1 - x0) * .26, 26, 0, 0, 7); k.fill();
          k.strokeStyle = rgba(lt(s.memC || "#3a3028", .3), .6); k.lineWidth = 1; for (let i = 0; i < 4; i++) { k.beginPath(); k.moveTo(x1 - (x1 - x0) * .25, y0 + 6 + i * 6); k.lineTo(x1, y0 + 4 + i * 8); k.stroke() }
          if (s.wingMark) { k.fillStyle = s.wingMark; k.beginPath(); k.ellipse(x0 + (x1 - x0) * .45, y0 + 12, (x1 - x0) * .14, 10, 0, 0, 7); k.fill() }
          if (s.wingStripe) { k.fillStyle = s.wingStripe; k.fillRect(x0, y0 + 16, (x1 - x0) * .72, 6) } } });
      }
    } else if (p.wing === "roof" || p.wing === "lace" || p.wing === "cicada") {
      const x0 = (p.pro || th)[0] + (p.wing === "lace" ? 30 : 34) + dx, x1 = ab[1] + (p.wing === "roof" ? 8 : p.wing === "cicada" ? 70 : 40) * (p.wingLen || 1) + dx, y0 = ab[2] - ab[3] + dy;
      const h = p.wing === "roof" ? 28 : p.wing === "cicada" ? 44 : 40;
      const P = `M ${x0} ${y0 + 6} C ${x0 + (x1 - x0) * .3} ${y0 - h * .9}, ${x0 + (x1 - x0) * .8} ${y0 - h * .7}, ${x1} ${y0 + h * .2} C ${x1 - 4} ${y0 + h * .55}, ${x0 + (x1 - x0) * .6} ${y0 + h * .75}, ${x0 + 10} ${y0 + h * .55} C ${x0} ${y0 + h * .4}, ${x0 - 2} ${y0 + 14}, ${x0} ${y0 + 6} Z`;
      if (p.wing === "roof") A.shade(ctx, P, T(farSide ? dk(s.wingC || c, .3) : (s.wingC || c)), { light: [0, 4], shadow: [0, -5], inside: k => { if (s.wingStripe) { k.fillStyle = s.wingStripe; k.fillRect(x0, y0 + h * .05, x1 - x0, 6) } if (s.wingSpots) { k.fillStyle = s.wingSpots; for (let i = 0; i < 4; i++) { k.beginPath(); k.ellipse(x0 + 30 + i * (x1 - x0 - 50) / 3, y0 + 4, 5, 4, 0, 0, 7); k.fill() } } k.strokeStyle = rgba(dk(s.wingC || c, .3), .45); k.lineWidth = 1.2; for (let i = 0; i < 3; i++) { k.beginPath(); k.moveTo(x0 + 10, y0 + 8 + i * 8); k.bezierCurveTo(x0 + (x1 - x0) * .4, y0 - 6 + i * 10, x0 + (x1 - x0) * .8, y0 - 2 + i * 10, x1 - 4, y0 + h * .2); k.stroke() } } });
      else { const cross = []; for (let i = 1; i < 16; i++) { const u = x0 + (x1 - x0) * i / 16; cross.push([u, y0 - h * .5 + 6, u + 4, y0 + h * .5]) } A.membrane(ctx, P, { fill: s.wingC ? rgba(s.wingC, .35 * wf) : `rgba(220,236,226,${.35 * wf})`, vein: rgba(s.veinC || "#3a7a3a", .6), edge: rgba(s.veinC || "#3a7a3a", .7), veins: [[x0, y0 + 6, x0 + (x1 - x0) * .5, y0 - h * .7, x1, y0], [x0, y0 + 12, x0 + (x1 - x0) * .5, y0 - h * .2, x1 - 4, y0 + h * .3]], cross: p.wing === "lace" ? cross : cross.filter((_, i) => i % 3 === 0), sy0: y0 - h, sy1: y0 + h * .5, patch: s.wingDots ? Array.from({ length: 6 }, (_, i) => [x0 + 30 + i * (x1 - x0 - 40) / 6, y0 + (i % 2 ? 4 : -10), 4, 3, s.wingDots]) : null }) }
    }
  };
  wing(g.WF, true);
  // waist / petiole
  if (p.waist) A.shade(x, A.slimb([[th[1] - 6, th[2] + 4, 9], [th[1] + p.waist * .5, th[2] + 8 + (p.waist > 30 ? 6 : 2), p.waist > 30 ? 4 : 7], [ab[0] + 6, ab[2] - 2, p.waist > 30 ? 6 : 10]], 5), T(s.waistC || cTh), { light: [0, 2], shadow: [0, -2] });
  if (p.pet) { A.shade(x, A.slimb([[th[1] - 6, th[2] + 2, 10], [th[1] + 4, th[2] + 4, 7]], 3), T(cTh)); A.shade(x, A.pod({ x0: th[1] - 2, x1: ab[0] + 6, yc: th[2] - 2, ht: 14, hb: 8, nf: 2, nb: 2 }), T(s.petC || cTh)) }
  // abdomen
  const abP = p.fuzz ? A.fringe((ab[0] + ab[1]) / 2, ab[2] + (ab[4] - ab[3]) / 2, (ab[1] - ab[0]) / 2 - 2, (ab[3] + ab[4]) / 2 - 2, 2 + p.fuzz * 1.3, 64) : A.pod({ x0: ab[0], x1: ab[1], yc: ab[2], ht: ab[3], hb: ab[4], nf: p.abNf || 2.2, nb: p.abNb || 1.8, bulge: s.abBulge || 0 });
  A.shade(x, abP, T(cAb), { light: [0, 6], shadow: [0, -8], inside: k => {
    const n = s.nbands || 5; const w = (ab[1] - ab[0]);
    if (p.bands && s.band) { for (let i = 0; i < n; i++) { const bx = ab[0] + w * (.14 + i * .8 / n); k.fillStyle = s.band; k.beginPath(); k.moveTo(bx, ab[2] - ab[3] - 4); k.bezierCurveTo(bx - 4, ab[2], bx + 2, ab[2] + ab[4] * .5, bx + 2, ab[2] + ab[4] + 4); k.lineTo(bx + w * (s.bandW || .07) + 2, ab[2] + ab[4] + 4); k.bezierCurveTo(bx + w * (s.bandW || .07) + 2, ab[2], bx + w * (s.bandW || .07) - 4, ab[2] - ab[3] * .6, bx + w * (s.bandW || .07), ab[2] - ab[3] - 4); k.fill() } }
    else { k.strokeStyle = rgba(dk(cAb, .4), .5); k.lineWidth = 1.6; for (let i = 1; i < n + 1; i++) { const bx = ab[0] + w * i / (n + 1); k.beginPath(); k.moveTo(bx, ab[2] - ab[3]); k.quadraticCurveTo(bx - 5, ab[2], bx - 1, ab[2] + ab[4]); k.stroke() } }
    if (s.tip) { k.fillStyle = s.tip; k.beginPath(); k.ellipse(ab[1], ab[2], w * (s.tipW || .28), ab[3] + 10, 0, 0, 7); k.fill() }
    if (s.abSpots) { k.fillStyle = s.abSpots; for (let i = 0; i < 4; i++) { k.beginPath(); k.ellipse(ab[0] + w * (.2 + i * .18), ab[2] - ab[3] * .2, 5, 6, 0, 0, 7); k.fill() } }
    if (s.abStripe) { k.fillStyle = s.abStripe; k.beginPath(); k.ellipse(ab[0] + w * .5, ab[2] - ab[3] * .55, w * .45, 6, -.04, 0, 7); k.fill() }
    if (p.soft) { k.fillStyle = "rgba(255,255,255,.12)"; k.beginPath(); k.ellipse(ab[0] + w * .5, ab[2] - ab[3] * .5, w * .4, 6, 0, 0, 7); k.fill() }
    if (gloss > .5) { k.fillStyle = `rgba(255,255,255,${gloss * .3})`; k.beginPath(); k.ellipse(ab[0] + w * .4, ab[2] - ab[3] * .62, w * .18, ab[3] * .12, -.1, 0, 7); k.fill() }
    if (p.warts) { A.seed(4); for (let i = 0; i < 18; i++) { k.fillStyle = rgba(lt(cAb, .3), .6); k.beginPath(); k.arc(ab[0] + A.rnd() * w, ab[2] - ab[3] + A.rnd() * ab[3] * 1.5, 2 + A.rnd() * 3, 0, 7); k.fill() } } } });
  if (s.sting) A.fill(x, A.slimb([[ab[1] - 4, ab[2] + 2, 3], [ab[1] + 10, ab[2] + 6, 1]], 3), dk(cAb, .5));
  if (s.ovipositor) A.fill(x, A.slimb([[ab[1] - 4, ab[2] + 2, 3], [ab[1] + s.ovipositor * .5, ab[2] - 6, 2], [ab[1] + s.ovipositor, ab[2] - 4, 1]], 4), dk(cAb, .4));
  // thorax and pronotum
  if (p.neck === 2) A.shade(x, A.slimb([[th[0] + 10, th[2], 18], [hd[1] - 4, hd[2] + 6, 12]], 4), T(cTh));
  const thP = p.fuzz ? A.fringe((th[0] + th[1]) / 2, th[2] + (th[4] - th[3]) / 2, (th[1] - th[0]) / 2 - 2, (th[3] + th[4]) / 2 - 2, 2.5 + p.fuzz * 1.4, 50) : p.pro ? A.pod({ x0: th[0], x1: th[1], yc: th[2], ht: th[3], hb: th[4], nf: 2.4, nb: p.scut ? 1.6 : 2.2, bulge: -.2, tilt: -.05 }) : A.pod({ x0: th[0], x1: th[1], yc: th[2], ht: th[3], hb: th[4], nf: 2.1, nb: 2.1, bulge: -.1 });
  A.shade(x, thP, T(cTh), { light: [0, 6], shadow: [2, -8], inside: k => {
    if (s.thStripe) { k.fillStyle = s.thStripe; k.beginPath(); k.ellipse(th[0] + (th[1] - th[0]) * .5, th[2] - th[3] * .55, (th[1] - th[0]) * .45, 7, 0, 0, 7); k.fill() }
    if (s.thMark) { k.fillStyle = s.thMark; k.beginPath(); k.ellipse(th[0] + (th[1] - th[0]) * .55, th[2], (th[1] - th[0]) * .28, th[3] * .55, 0, 0, 7); k.fill() }
    if (s.collar) { k.fillStyle = s.collar; k.fillRect(th[0] - 10, th[2] - th[3] - 10, (th[1] - th[0]) * .22, th[3] + th[4] + 20) }
    if (s.thRim) { k.fillStyle = s.thRim; k.fillRect(th[1] - (th[1] - th[0]) * .18, th[2] - th[3] - 10, 40, th[3] + th[4] + 20) }
    if (gloss > .4) { k.fillStyle = `rgba(255,255,255,${gloss * .25})`; k.beginPath(); k.ellipse(th[0] + (th[1] - th[0]) * .45, th[2] - th[3] * .65, (th[1] - th[0]) * .2, th[3] * .12, -.1, 0, 7); k.fill() } } });

  if (p.bristle) { x.strokeStyle = dk(cTh, .5); x.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const bx = th[0] + 14 + i * (th[1] - th[0] - 20) / 6; x.beginPath(); x.moveTo(bx, th[2] - th[3] + 3); x.lineTo(bx + 6, th[2] - th[3] - 6); x.stroke() } }
  // near wing goes on its own layer; set the flap pivot at the wing base
  wing(g.WN, false);
  if (p.scut) A.shade(g.WN, `M ${th[1] - 30} ${th[2] - th[3] + 4} C ${th[1] + 10} ${th[2] - th[3] + 2}, ${th[1] + 50} ${th[2] - th[3] + 12}, ${th[1] + 70} ${th[2] - 4} C ${th[1] + 40} ${th[2] + 2}, ${th[1]} ${th[2]}, ${th[1] - 30} ${th[2] - th[3] + 4} Z`, T(s.scutC || cTh), { light: [0, 3], shadow: [0, -3], inside: k => { if (s.scutTip) { k.fillStyle = s.scutTip; k.beginPath(); k.ellipse(th[1] + 62, th[2] - 8, 10, 6, 0, 0, 7); k.fill() } } });
  if (p.wing === "fold" || p.wing === "fly" || p.wing === "spread") { g.pivot = [th[0] + (th[1] - th[0]) * .55, th[2] - th[3] * .55]; g.flap = "buzz" }
  // head
  if (p.neck === 1) A.shade(x, A.slimb([[th[0] + 6, th[2] - 4, 14], [hd[1] - 6, hd[2] + 2, 10]], 4), T(cHd));
  if (p.proboscis) A.fill(x, A.slimb([[hd[0] + 6, hd[2] + 6, 4], [hd[0] - p.proboscis, hd[2] + 14, 2]], 4), dk(cHd, .5));
  if (p.beak) A.fill(x, A.slimb(p.beak === 2 ? [[hd[0] + 4, hd[2] + 4, 4], [hd[0] - 8, hd[2] + 14, 3.4], [hd[0] - 6, hd[2] + 26, 2.6]] : [[hd[0] + 6, hd[2] + hd[4] * .6, 4], [hd[0] + 26, hd[2] + hd[4] + 12, 3.4], [hd[0] + 56, hd[2] + hd[4] + 18, 2.4]], 4), dk(cHd, .45));
  if (p.jaws || s.jaws) A.shade(x, `M ${hd[0] + 8} ${hd[2] + 6} C ${hd[0] - 8} ${hd[2] + 4}, ${hd[0] - 18} ${hd[2] + 12}, ${hd[0] - 20} ${hd[2] + 22} C ${hd[0] - 12} ${hd[2] + 18}, ${hd[0]} ${hd[2] + 18}, ${hd[0] + 10} ${hd[2] + 16} Z`, T(dk(cHd, .25)));
  const hdP = A.pod({ x0: hd[0], x1: hd[1], yc: hd[2], ht: hd[3], hb: hd[4], nf: p.hdNf || 2.1, nb: 2.3, bulge: p.ant === "elbow" && p.jaws ? .2 : 0 });
  A.shade(x, hdP, T(cHd), { light: [1, 4], shadow: [2, -5], inside: k => { if (s.face) { k.fillStyle = s.face; k.beginPath(); k.ellipse(hd[0] + 4, hd[2] + 4, (hd[1] - hd[0]) * .32, hd[3] * .9, 0, 0, 7); k.fill() } } });
  if (p.beard) { x.strokeStyle = s.beardC || "#e8d8a0"; x.lineWidth = 1.4; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(hd[0] + 4, hd[2] + 2 + i * 2); x.lineTo(hd[0] - 10, hd[2] + 6 + i * 2.6); x.stroke() } }
  A.eye(x, hd[0] + (hd[1] - hd[0]) * (p.eyeR > 14 ? .5 : .56), hd[2] - hd[3] * (p.eyeR > 14 ? .1 : .18), p.eyeRx, p.eyeR, -.08, s.eye || (p.eyeR > 14 ? "#7a2a1e" : dk(cHd, .55)), { pupil: p.eyeR < 16 });
  if (an) A.antenna(x, an.pts, dk(s.antC || cHd, .1), an.o);
  for (const l of legs) drawLeg(leg, l, false);
};
/* ---------------- mantis ---------------- */
PL.mantis = function (g, s) {
  const x = g.B, c = s.c, T = col => tone(col, { l: .28, d: .28 }), far = { c: dk(c, .32), hi: null, sh: dk(c, .5), dp: dk(c, .6) }, leg = T(s.leg || c);
  g.shadow = 330;
  const ground = s.ground;
  // far legs: middle and hind
  A.leg(x, far, [312, 222], [282, 196], [268, 290], [252, 294], [7, 5, 3.5]);
  A.leg(x, far, [332, 224], [380, 196], [412, 290], [428, 294], [7, 5, 3.5]);
  A.leg(x, far, [210, 156], [196, 200], [176, 176], null, [10, 7, 5]);
  // abdomen + wings over it
  const abd = ground ? "M 316 210 C 360 196, 420 200, 460 214 C 474 220, 472 236, 456 240 C 410 248, 350 244, 318 236 Z" : "M 316 214 C 380 204, 450 206, 500 220 C 512 226, 508 238, 494 240 C 440 246, 370 244, 318 238 Z";
  A.shade(x, abd, T(s.ab || c), { light: [0, 5], shadow: [0, -6], inside: k => { k.strokeStyle = dk(s.ab || c, .3); k.lineWidth = 1.6; for (let i = 0; i < 7; i++) { const sx = 340 + i * 22; k.beginPath(); k.moveTo(sx, 200); k.lineTo(sx - 3, 246); k.stroke() } } });
  if (!ground) A.shade(x, "M 300 206 C 360 192, 450 196, 504 214 C 512 220, 506 228, 494 228 C 440 230, 360 226, 304 222 Z", T(s.wing || lt(c, .1)), { light: [0, 3], shadow: [0, -4], inside: k => { k.strokeStyle = rgba(dk(s.wing || c, .3), .5); k.lineWidth = 1.2; for (const o of [0, 8]) { k.beginPath(); k.moveTo(306, 212 + o); k.bezierCurveTo(380, 200 + o, 450, 204 + o, 500, 218); k.stroke() } } });
  else A.shade(x, "M 300 208 C 320 200, 350 200, 366 208 C 360 218, 330 222, 304 220 Z", T(s.wing || c));
  // thorax and long prothorax (neck), raised toward the head
  A.shade(x, A.slimb([[330, 222, 26], [300, 214, 24], [250, 186, 15], [214, 156, 14], [204, 148, 16]], 5), T(c), { light: [0, 4], shadow: [0, -5] });
  // near middle and hind legs
  A.leg(x, leg, [306, 226], [276, 200], [260, 292], [244, 296], [7.5, 5, 3.6]);
  A.leg(x, leg, [326, 228], [376, 200], [408, 292], [426, 296], [7.5, 5, 3.6]);
  // head: triangular, big eyes, short antennae
  A.antenna(x, [[186, 126, 2], [170, 96, 1.6], [160, 60, 1.2], [176, 30, .9]], dk(c, .3));
  A.shade(x, "M 196 120 C 212 116, 226 126, 222 142 C 218 156, 200 166, 184 160 C 174 156, 172 136, 180 126 C 184 122, 190 120, 196 120 Z", T(s.head || c), { light: [1, 3], shadow: [2, -4] });
  A.eye(x, 202, 132, 8, 11, .2, s.eye || dk(c, .25), { pupil: true });
  // raptorial foreleg: coxa down from the neck, thick spiny femur folded up, tibia folded back
  const fx = [[214, 160, 12], [208, 196, 11]];
  A.shade(x, A.slimb(fx, 3), leg);
  A.shade(x, A.slimb([[208, 198, 12], [192, 176, 13], [178, 150, 10]], 4), leg, { inside: k => { k.fillStyle = leg.sh; for (let i = 0; i < 5; i++) { const t = i / 5; const px = 206 - t * 26, py = 196 - t * 42; k.beginPath(); k.moveTo(px - 4, py); k.lineTo(px - 10, py + 4); k.lineTo(px - 4, py + 4); k.fill() } } });
  A.shade(x, A.slimb([[178, 150, 7], [186, 176, 6], [196, 196, 4]], 3), leg);
};
/* ---------------- dragonflies and damselflies ---------------- */
PL.odonata = function (g, s) {
  const x = g.B, c = s.c, dam = s.dam, T = col => tone(col, { l: .28, d: .3 }), far = { c: dk(s.leg || "#2a2420", .2), hi: null, sh: "#141010", dp: "#0a0808" }, leg = T(s.leg || "#2a2420");
  g.shadow = 420;
  const by = dam ? 220 : 210;
  // legs cling forward, short
  A.leg(x, far, [252, by + 18], [238, by + 50], [222, GY - 2], [206, GY], [5, 3.6, 2.6], { spines: 2 });
  A.leg(x, far, [272, by + 20], [292, by + 52], [300, GY - 2], [316, GY], [5, 3.6, 2.6], { spines: 2 });
  // far wings
  const wingD = (ctx, f) => {
    const dy = f ? -8 : 0, dx = f ? 6 : 0;
    if (dam) { // folded together over the abdomen
      const P = `M ${266 + dx} ${by - 12 + dy} C ${320} ${by - 30 + dy}, ${400} ${by - 30 + dy}, ${452} ${by - 18 + dy} C ${462} ${by - 12 + dy}, ${458} ${by - 4 + dy}, ${446} ${by - 4 + dy} C ${400} ${by - 6 + dy}, ${320} ${by - 4 + dy}, ${266 + dx} ${by - 12 + dy} Z`;
      A.membrane(ctx, P, { fill: s.wingC || "rgba(226,236,240,.4)", vein: "rgba(60,60,60,.45)", veins: [[270, by - 12, 360, by - 22, 450, by - 14]], cross: Array.from({ length: 10 }, (_, i) => [290 + i * 16, by - 24, 290 + i * 16, by - 6]), patch: [[440, by - 13, 6, 4, "rgba(40,30,30,.8)"]], sy0: by - 40, sy1: by });
    } else { // held out and slightly raised
      for (const [ang, len, w] of [[-.34, 190, 26], [-.08, 176, 32]]) {
        ctx.save(); ctx.translate(276 + dx, by - 18 + dy); ctx.rotate(ang);
        const P = `M 0 0 C ${len * .2} ${-w}, ${len * .8} ${-w * .9}, ${len} ${-w * .3} C ${len * 1.02} ${w * .1}, ${len * .8} ${w * .4}, ${len * .4} ${w * .5} C ${len * .2} ${w * .5}, 6 ${w * .3}, 0 0 Z`;
        A.membrane(ctx, P, { fill: s.wingC || `rgba(226,236,240,${f ? .3 : .4})`, patch: (s.wingBase ? [[len * .08, 0, len * .14, w * .7, s.wingBase]] : []).concat(s.wingSpot ? [[len * .5, -2, len * .14, w * .6, s.wingSpot]] : []).concat([[len * .86, -w * .45, 8, 4, "rgba(40,30,30,.85)"]]), vein: "rgba(60,60,60,.4)", veins: [[0, 0, len * .5, -w * .9, len, -w * .35], [0, 2, len * .5, -w * .3, len * .98, -w * .1]], cross: Array.from({ length: 14 }, (_, i) => [len * (.08 + i * .065), -w * .85, len * (.08 + i * .065) + 4, w * .4]), sy0: -w, sy1: w });
        ctx.restore();
      }
    }
  };
  wingD(g.WF, true);
  // abdomen: long and segmented
  const ab = dam ? [[300, by - 6, 10], [360, by - 6, 8], [440, by - 4, 7.5], [500, by - 2, 8], [518, by, 6]] : [[300, by - 4, 18], [340, by - 2, 14], [420, by + 2, 12], [480, by + 4, 12], [516, by + 6, 8]];
  A.shade(x, A.slimb(ab, 6), T(s.ab || c), { light: [0, 3], shadow: [0, -4], inside: k => { k.strokeStyle = s.ring || dk(s.ab || c, .5); k.lineWidth = dam ? 3 : 2; for (let i = 0; i < 9; i++) { const sx = 314 + i * 22; k.beginPath(); k.moveTo(sx, by - 30); k.lineTo(sx, by + 30); k.stroke() } if (s.abTip) { k.fillStyle = s.abTip; k.fillRect(478, by - 30, 50, 60) } if (s.abStripe) { k.fillStyle = s.abStripe; k.fillRect(300, by - (dam ? 16 : 22), 220, dam ? 4 : 6) } } });
  // thorax: chunky, sloped
  A.shade(x, A.pod({ x0: 236, x1: 306, yc: by - 2, ht: dam ? 20 : 30, hb: dam ? 18 : 26, nf: 2.2, nb: 2, tilt: -.08 }), T(s.th || c), { light: [0, 5], shadow: [0, -6], inside: k => { if (s.thStripe) { k.strokeStyle = s.thStripe; k.lineWidth = 5; for (const o of [0, 18]) { k.beginPath(); k.moveTo(250 + o, by - 26); k.lineTo(266 + o, by + 20); k.stroke() } } } });
  // head: big eyes
  A.shade(x, A.pod({ x0: 208, x1: 244, yc: by - 6, ht: dam ? 14 : 22, hb: dam ? 12 : 18 }), T(s.head || c));
  A.eye(x, dam ? 222 : 226, by - (dam ? 10 : 12), dam ? 8 : 15, dam ? 9 : 18, 0, s.eye || "#3a6a8a", { pupil: false });
  A.leg(x, leg, [256, by + 20], [240, by + 54], [226, GY - 2], [210, GY], [5.5, 4, 2.8], { spines: 2 });
  A.leg(x, leg, [276, by + 22], [296, by + 54], [304, GY - 2], [320, GY], [5.5, 4, 2.8], { spines: 2 });
  wingD(g.WN, false);
  g.pivot = [276, by - 18]; g.flap = "dfly";
};
/* ---------------- isopod (pill bug) ---------------- */
PL.isopod = function (g, s) {
  const x = g.B, c = s.c, T = col => tone(col, { l: .26, d: .3 }); g.shadow = 260;
  for (let i = 0; i < 7; i++) A.leg(x, { c: dk(c, .3), hi: null, sh: dk(c, .5), dp: dk(c, .6) }, [220 + i * 30 + 8, 260], [214 + i * 30 + 8, 276], [210 + i * 30 + 8, GY - 2], null, [5, 4, 3]);
  const sh = A.pod({ x0: 190, x1: 440, yc: 262, ht: 64, hb: 12, nf: 2.2, nb: 2.2 });
  A.shade(x, sh, T(c), { light: [0, 6], shadow: [0, -6], inside: k => { for (let i = 0; i < 9; i++) { const sx = 212 + i * 26; k.fillStyle = rgba(dk(c, .35), .7); k.beginPath(); k.moveTo(sx, 190); k.bezierCurveTo(sx - 6, 230, sx - 4, 260, sx, 278); k.lineTo(sx + 3, 278); k.bezierCurveTo(sx - 1, 260, sx - 3, 230, sx + 3, 190); k.fill(); k.fillStyle = rgba(lt(c, .2), .5); k.beginPath(); k.ellipse(sx + 12, 214, 8, 3, 0, 0, 7); k.fill() } if (s.speck) { A.seed(2); k.fillStyle = s.speck; for (let i = 0; i < 30; i++) { k.beginPath(); k.arc(200 + A.rnd() * 230, 206 + A.rnd() * 56, 2, 0, 7); k.fill() } } } });
  A.antenna(x, [[198, 258, 3], [176, 244, 2.6], [158, 250, 2.2], [146, 266, 1.6]], dk(c, .2), { beads: 5 });
  for (let i = 0; i < 7; i++) A.leg(x, T(lt(c, .1)), [220 + i * 30, 268], [214 + i * 30, 282], [210 + i * 30, GY - 2], null, [5.5, 4.5, 3.2]);
};
/* ---------------- centipede ---------------- */
PL.centipede = function (g, s) {
  const x = g.B, c = s.c, T = col => tone(col, { l: .26, d: .3 }); g.shadow = 460; const n = 21, x0 = 140, x1 = 540;
  const far = s.leg ? dk(s.leg, .3) : dk(c, .3);
  for (let i = 0; i < n; i++) { const sx = x0 + 24 + i * (x1 - x0 - 24) / n; A.leg(x, { c: far, hi: null, sh: dk(far, .3), dp: dk(far, .5) }, [sx + 8, 262], [sx + 2 + 8, 280], [sx - 6 + 8, GY - 2], null, [4.5, 3.4, 2.4]) }
  const body = []; for (let i = 0; i <= 12; i++) { const t = i / 12; body.push([x0 + 20 + t * (x1 - x0 - 30), 262 + Math.sin(t * 6) * 3, 26 - Math.abs(t - .4) * 8]) }
  A.shade(x, A.slimb(body, 4), T(c), { light: [0, 4], shadow: [0, -5], inside: k => { for (let i = 0; i < n; i++) { const sx = x0 + 30 + i * (x1 - x0 - 30) / n; k.fillStyle = s.band || rgba(dk(c, .4), .8); k.fillRect(sx, 230, 4, 60); if (s.dorsal) { k.fillStyle = s.dorsal; k.fillRect(sx + 4, 248, (x1 - x0) / n - 4, 4) } } } });
  A.shade(x, A.pod({ x0: x0, x1: x0 + 40, yc: 262, ht: 15, hb: 12 }), T(s.head || c));
  A.antenna(x, [[x0 + 8, 256, 3.4], [x0 - 20, 236, 2.6], [x0 - 40, 230, 2], [x0 - 56, 240, 1.4]], s.head || c, { beads: 14 });
  A.fill(x, A.slimb([[x0 + 10, 270, 5], [x0 - 6, 276, 4], [x0 - 10, 268, 2]], 3), dk(s.head || c, .3));
  for (let i = 0; i < n; i++) { const sx = x0 + 24 + i * (x1 - x0 - 24) / n; A.leg(x, T(s.leg || lt(c, .1)), [sx, 268], [sx + 2, 282], [sx - 6, GY - 2], null, [5, 3.8, 2.6]) }
  A.fill(x, A.slimb([[x1 - 8, 262, 6], [x1 + 16, 250, 4], [x1 + 30, 244, 2]], 3), T(s.leg || c).c);
};
/* ---------------- springtail (globular) ---------------- */
PL.springtail = function (g, s) {
  const x = g.B, c = s.c, T = col => tone(col, { l: .28, d: .3 }); g.shadow = 240; const far = { c: dk(s.leg || c, .3), hi: null, sh: dk(c, .5), dp: dk(c, .6) };
  for (const [hx, kx, fx] of [[262, 246, 236], [292, 290, 288], [322, 340, 352]]) A.leg(x, far, [hx + 10, 250], [kx + 10, 270], [fx + 10, GY - 1], null, [7, 5.5, 4.5]);
  A.fill(x, A.slimb([[350, 262, 6], [330, 284, 5], [300, 290, 4]], 4), dk(c, .2)); // furcula tucked under
  A.shade(x, A.pod({ x0: 256, x1: 410, yc: 214, ht: 66, hb: 50, nf: 2, nb: 2 }), T(c), { light: [0, 7], shadow: [0, -9], inside: k => { if (s.spots) { A.seed(6); k.fillStyle = s.spots; for (let i = 0; i < 12; i++) { k.beginPath(); k.ellipse(270 + A.rnd() * 130, 170 + A.rnd() * 80, 6 + A.rnd() * 6, 5 + A.rnd() * 4, 0, 0, 7); k.fill() } } if (s.band) { k.fillStyle = s.band; k.fillRect(330, 140, 22, 140) } } });
  A.shade(x, A.pod({ x0: 196, x1: 270, yc: 238, ht: 34, hb: 30 }), T(s.head || c));
  A.eye(x, 236, 226, 5, 7, 0, "#141014");
  A.antenna(x, [[214, 214, 5], [190, 176, 4], [196, 136, 3.4], [176, 110, 2.6]], dk(s.head || c, .1), { beads: 6 });
  for (const [hx, kx, fx] of [[256, 240, 230], [286, 284, 282], [316, 334, 346]]) A.leg(x, T(s.leg || lt(c, .1)), [hx, 258], [kx, 276], [fx, GY - 1], null, [8.5, 6.5, 5]);
};
/* ---------------- gall / blister mites (worm-like, two pairs of legs at the front) ---------------- */
PL.mite = function (g, s) {
  const x = g.B, c = s.c, T = col => tone(col, { l: .3, d: .25 }); g.shadow = 300;
  A.leg(x, { c: dk(c, .3), hi: null, sh: dk(c, .45), dp: dk(c, .55) }, [222, 262], [212, 278], [206, GY - 2], null, [6, 5, 4]);
  A.leg(x, { c: dk(c, .3), hi: null, sh: dk(c, .45), dp: dk(c, .55) }, [246, 264], [242, 280], [240, GY - 2], null, [6, 5, 4]);
  const body = []; for (let i = 0; i <= 10; i++) { const t = i / 10; body.push([200 + t * 250, 256 - Math.sin(t * Math.PI) * 10 + t * 18, 46 * (1 - t * .7) + 6]) }
  A.shade(x, A.slimb(body, 4), T(c), { light: [0, 5], shadow: [0, -6], inside: k => { k.strokeStyle = rgba(dk(c, .25), .55); k.lineWidth = 1.6; for (let i = 0; i < 26; i++) { const sx = 236 + i * 8; k.beginPath(); k.moveTo(sx, 200); k.lineTo(sx - 2, 300); k.stroke() } } });
  A.fill(x, A.slimb([[450, 274, 3], [470, 272, 1.4]], 2), dk(c, .2)); A.fill(x, A.slimb([[200, 252, 2], [186, 244, 1.2]], 2), dk(c, .2));
  A.leg(x, T(lt(c, .05)), [214, 268], [204, 282], [196, GY - 2], null, [6.5, 5, 4]);
  A.leg(x, T(lt(c, .05)), [238, 270], [234, 284], [230, GY - 2], null, [6.5, 5, 4]);
};
/* ---------------- cochineal (waxy scale insect) ---------------- */
PL.scale = function (g, s) {
  const x = g.B, T = col => tone(col, { l: .2, d: .18 }); g.shadow = 260;
  A.shade(x, A.pod({ x0: 210, x1: 420, yc: 262, ht: 70, hb: 32, nf: 2, nb: 2 }), T("#f2efe8"), { light: [0, 6], shadow: [0, -8], inside: k => { A.seed(2); for (let i = 0; i < 60; i++) { k.fillStyle = A.rnd() < .5 ? "rgba(255,255,255,.8)" : "rgba(210,205,196,.6)"; k.beginPath(); k.ellipse(212 + A.rnd() * 206, 196 + A.rnd() * 94, 6 + A.rnd() * 10, 4 + A.rnd() * 6, A.rnd() * 3, 0, 7); k.fill() } k.fillStyle = "rgba(160,30,60,.55)"; k.beginPath(); k.ellipse(300, 280, 50, 10, 0, 0, 7); k.fill() } });
  x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 2; A.seed(5); for (let i = 0; i < 28; i++) { const a = Math.PI + A.rnd() * Math.PI; const r = 60 + A.rnd() * 30; x.beginPath(); x.moveTo(315 + Math.cos(a) * 90, 262 + Math.sin(a) * 60); x.quadraticCurveTo(315 + Math.cos(a) * (100 + r * .3), 262 + Math.sin(a) * (70 + r * .2) - 6, 315 + Math.cos(a) * (110 + r * .4), 262 + Math.sin(a) * (80 + r * .4)); x.stroke() }
  A.fill(x, A.ell(212, 276, 10, 8), "#8a1e3a");
};
})();
/* Native Isle art, part 4: spiders, harvestmen and scorpions, all in strict side profile facing left.
   Four near legs are drawn over the body, four far legs behind it in a darker tone. Every foot ends on the ground line. */
(function () {
"use strict";
const A = window.NIA3, { tone, lt, dk, mix, rgba } = A; const PL = A.PL;
const GY = A.GY;
/* spider leg: femur up to a high knee, tibia down to the ankle, metatarsus and tarsus out to the ground */
function sLeg(x, t, hip, knee, ankle, toe, w, o) {
  o = o || {};
  const seg = (a, b, w0, w1) => A.slimb([[a[0], a[1], w0], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (w0 + w1) / 2 * 1.04], [b[0], b[1], w1]], 4);
  const mid = [(knee[0] * .55 + ankle[0] * .45), (knee[1] * .55 + ankle[1] * .45)];
  const parts = [[hip, knee, w, w * .82], [knee, ankle, w * .8, w * .62], [ankle, toe, w * .6, w * .42]];
  for (const [a, b, w0, w1] of parts) A.shade(x, seg(a, b, w0, w1), t, { light: [1, 2.5], shadow: [-1, -2.5], inside: k => {
    if (o.band) { k.fillStyle = o.band; const dx = b[0] - a[0], dy = b[1] - a[1]; k.save(); k.translate(b[0] - dx * .12, b[1] - dy * .12); k.rotate(Math.atan2(dy, dx)); k.fillRect(-Math.hypot(dx, dy) * (o.bandW || .2), -20, Math.hypot(dx, dy) * (o.bandW || .2) + 2, 40); k.restore() }
  } });
  A.fill(x, A.ell(knee[0], knee[1], w * .48, w * .48), t.c); // patella knob keeps the joint round
  if (o.hair) { x.strokeStyle = o.hair; x.lineWidth = 1; for (const [a, b, w0] of parts) { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; for (let i = 1; i < 7; i++) { const k = i / 7, sx = a[0] + dx * k, sy = a[1] + dy * k; for (const sgn of [-1, 1]) { const nx = -dy / d * sgn, ny = dx / d * sgn; x.beginPath(); x.moveTo(sx + nx * w0 * .4, sy + ny * w0 * .4); x.lineTo(sx + nx * (w0 * .5 + o.hairL) + dx / d * 2.5, sy + ny * (w0 * .5 + o.hairL) + dy / d * 2.5); x.stroke() } } } }
  if (o.spines) { x.fillStyle = o.spineC || t.dp; for (const [a, b, w0] of parts.slice(0, 2)) { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const nx = dy / d, ny = -dx / d; const sg = ny > 0 ? -1 : 1; for (let i = 1; i <= o.spines; i++) { const k = i / (o.spines + 1), sx = a[0] + dx * k, sy = a[1] + dy * k; x.beginPath(); x.moveTo(sx + nx * sg * w0 * .4 - dx / d * 2, sy + ny * sg * w0 * .4 - dy / d * 2); x.lineTo(sx + nx * sg * (w0 * .45 + 6) + dx / d * 5, sy + ny * sg * (w0 * .45 + 6) + dy / d * 5); x.lineTo(sx + nx * sg * w0 * .4 + dx / d * 2, sy + ny * sg * w0 * .4 + dy / d * 2); x.fill() } } }
  // claw tuft
  const dir = Math.sign(toe[0] - ankle[0]) || 1; A.stroke(x, `M ${toe[0]} ${toe[1]} q ${dir * 3} 0 ${dir * 4} 3`, t.dp, 1.4);
}
/* body plans for each spider family; ct = carapace [x0, x1, yc, ht, hb], ab = abdomen [cx, cy, rx, ry, rot] */
const SP = {
  orb: { ct: [214, 280, 252, 20, 16], ab: [340, 222, 70, 58, -.25], S: 118, w: 7, reach: [-1.3, -.75, .45, 1.1], kneeH: [.5, .36, .24, .42], eyes: "top" },
  argiope: { ct: [210, 278, 254, 18, 15], ab: [350, 236, 84, 40, -.12], S: 128, w: 6.5, reach: [-1.4, -.85, .42, 1.15], kneeH: [.48, .34, .22, .4], eyes: "top", lobed: 1 },
  wolf: { ct: [194, 296, 248, 30, 18], ab: [358, 252, 66, 40, .05], S: 102, w: 9, reach: [-1.15, -.65, .5, 1.1], kneeH: [.38, .26, .2, .34], eyes: "wolf" },
  lynx: { ct: [204, 284, 244, 28, 16], ab: [344, 246, 66, 30, -.06], S: 108, w: 7, reach: [-1.25, -.7, .48, 1.12], kneeH: [.46, .32, .24, .4], eyes: "top", spines: 2, pointy: 1 },
  jumper: { ct: [190, 292, 246, 34, 18], ab: [350, 254, 62, 38, 0], S: 82, w: 11, reach: [-1.0, -.55, .55, 1.05], kneeH: [.3, .2, .16, .28], eyes: "jump" },
  widow: { ct: [214, 280, 260, 18, 14], ab: [342, 214, 66, 64, -.1], S: 128, w: 6, reach: [-1.3, -.72, .45, 1.15], kneeH: [.5, .34, .24, .44], eyes: "top", gloss: .9 },
  crab: { ct: [214, 290, 254, 26, 18], ab: [346, 252, 62, 44, .05], S: 92, w: 9, reach: [-1.4, -1.05, .4, .8], kneeH: [.44, .38, .16, .2], eyes: "top", crab: 1 },
  tarantula: { ct: [180, 296, 240, 34, 22], ab: [368, 244, 76, 54, 0], S: 112, w: 17, reach: [-1.1, -.6, .5, 1.05], kneeH: [.32, .24, .18, .28], eyes: "tub", fur: 1 },
  trapdoor: { ct: [184, 296, 250, 34, 20], ab: [364, 252, 66, 46, 0], S: 86, w: 15, reach: [-1.0, -.55, .48, .95], kneeH: [.24, .18, .14, .22], eyes: "tub", gloss: .7, digger: 1 },
};
PL.spider = function (g, s) {
  const p = Object.assign({}, SP[s.kind || "wolf"], s.over || {});
  const x = g.B, c = s.c, gloss = s.gloss != null ? s.gloss : p.gloss || .3;
  const T = (col, o) => tone(col, Object.assign({ l: .2 + gloss * .14, d: .3 }, o || {}));
  const cLeg = s.leg || c, cCt = s.ct || c, cAb = s.ab || c;
  const leg = T(cLeg), farC = dk(cLeg, .34), far = { c: farC, hi: null, sh: dk(farC, .3), dp: dk(farC, .55) };
  const [c0, c1, cy, cht, chb] = p.ct, [ax, ay, arx, ary, arot] = p.ab, S = p.S * .84 * (s.legK || 1);
  g.shadow = (ax + arx - c0 + S * .6);
  const hipY = cy + chb * .55;
  const mkLeg = (i, farSide) => {
    const hx = c0 + (c1 - c0) * (.4 + .15 * i) + (farSide ? 10 : 0), hip = [hx, hipY - (farSide ? 6 : 0)];
    const r = p.reach[i] * S * (farSide ? (i < 2 ? .8 : 1.12) : 1) + (farSide ? 10 : 0);
    const kh = p.kneeH[i] * (farSide ? .85 : 1);
    const front = p.crab && i < 2;
    const knee = [hx + r * (front ? .48 : .42), cy - cht - S * kh];
    const ankle = [hx + r * (front ? .86 : .8), GY - S * (p.digger ? .2 : front ? .34 : .3)];
    const toe = [hx + r, GY];
    return { hip, knee, ankle, toe };
  };
  const legOpt = farSide => ({ band: s.legBand && !farSide ? s.legBand : (s.legBand ? rgba(dk(s.legBand, .5), .6) : null), bandW: s.legBandW, hair: p.fur ? rgba(farSide ? dk(cLeg, .35) : lt(cLeg, .1), .7) : null, hairL: p.fur ? 3 : 0, spines: p.spines || (s.spiny ? 2 : 0), spineC: s.spineC });
  // far legs (order: back to front so the front legs read on top)
  for (const i of [3, 2, 1, 0]) { const l = mkLeg(i, true); sLeg(x, far, l.hip, l.knee, l.ankle, l.toe, p.w * 1.0, legOpt(true)) }
  // spinnerets and abdomen
  const tipX = ax + Math.cos(arot) * arx, tipY = ay + Math.sin(arot) * arx;
  A.fill(x, A.slimb([[tipX - 6, tipY + 4, 6], [tipX + 6, tipY + 8, 3.5]], 3), dk(cAb, .3));
  const abP = p.fur ? A.fringe(ax, ay, arx, ary, 5, 70, arot) : p.pointy ? A.pod({ x0: ax - arx, x1: ax + arx * 1.08, yc: ay, ht: ary, hb: ary * .9, nf: 2, nb: 1.35, tilt: arot * 2 }) : A.ell(ax, ay, arx, ary, arot);
  A.shade(x, abP, T(cAb), { light: [0, 6], shadow: [0, -8], inside: k => {
    const pat = s.pat || "";
    if (pat.includes("argiope")) { // bold yellow and black bands, white front
      k.fillStyle = s.pc2 || "#f2ead0"; k.fillRect(ax - arx - 10, ay - ary - 10, arx * .5, ary * 3);
      for (let i = 0; i < 5; i++) { const bx = ax - arx * .5 + i * arx * .34; k.fillStyle = s.pc || "#e8c030"; k.beginPath(); k.moveTo(bx, ay - ary - 10); k.lineTo(bx + 16, ay - ary * .1); k.lineTo(bx + 6, ay + ary + 10); k.lineTo(bx + 20, ay + ary + 10); k.lineTo(bx + 30, ay - ary * .1); k.lineTo(bx + 16, ay - ary - 10); k.fill() }
    }
    if (pat.includes("bands")) { for (let i = 0; i < (s.nb || 6); i++) { const bx = ax - arx * .7 + i * arx * 1.4 / (s.nb || 6); k.fillStyle = i % 2 ? (s.pc || "#f0e8d8") : (s.pc2 || dk(cAb, .5)); k.beginPath(); k.ellipse(bx, ay, 5, ary * 1.2, -.15, 0, 7); k.fill() } }
    if (pat.includes("folium")) { k.fillStyle = s.pc || rgba(dk(cAb, .45), .85); k.beginPath(); k.moveTo(ax - arx * .9, ay - ary * .55); for (let i = 0; i <= 5; i++) { const fx = ax - arx * .9 + i * arx * .36; k.lineTo(fx + 10, ay - ary * .55 + (i % 2 ? 10 : -4) + i * 4) } k.lineTo(ax + arx, ay - ary * .1); k.lineTo(ax + arx, ay - ary - 20); k.lineTo(ax - arx, ay - ary - 20); k.closePath(); k.fill();
      if (s.pc3) { k.fillStyle = s.pc3; for (let i = 0; i < 4; i++) { k.beginPath(); k.ellipse(ax - arx * .5 + i * arx * .36, ay - ary * .5 + i * 3, 6, 4, -.3, 0, 7); k.fill() } } }
    if (pat.includes("stripe")) { k.fillStyle = s.pc || rgba(lt(cAb, .35), .8); k.beginPath(); k.ellipse(ax, ay - ary * .6, arx * 1.05, ary * .18, arot, 0, 7); k.fill(); if (s.pc2) { k.fillStyle = s.pc2; k.beginPath(); k.ellipse(ax, ay + ary * .15, arx * 1.05, ary * .14, arot, 0, 7); k.fill() } }
    if (pat.includes("chevron")) { k.strokeStyle = s.pc || rgba(lt(cAb, .3), .8); k.lineWidth = 4; for (let i = 0; i < 4; i++) { const bx = ax - arx * .4 + i * arx * .34; k.beginPath(); k.moveTo(bx - 8, ay - ary); k.lineTo(bx + 6, ay - ary * .55); k.lineTo(bx - 4, ay - ary * .1); k.stroke() } }
    if (pat.includes("spots")) { k.fillStyle = s.pc || "#f2ece0"; const sp = s.spots || [[-.2, -.55, 9], [.25, -.5, 7], [.55, -.25, 6], [-.5, -.1, 6]]; for (const [u, v, r] of sp) { k.beginPath(); k.ellipse(ax + u * arx, ay + v * ary, r, r * .8, 0, 0, 7); k.fill() } }
    if (pat.includes("hourglass")) { k.fillStyle = s.pc || "#d8201a"; k.beginPath(); k.moveTo(ax - 20, ay + ary + 4); k.lineTo(ax - 8, ay + ary * .78); k.lineTo(ax - 2, ay + ary * .86); k.lineTo(ax + 6, ay + ary * .78); k.lineTo(ax + 18, ay + ary + 4); k.fill() }
    if (pat.includes("band1")) { k.fillStyle = s.pc || "#f2ece0"; k.beginPath(); k.ellipse(ax - arx * .25, ay, 10, ary * 1.2, -.2, 0, 7); k.fill() }
    if (pat.includes("mottle")) { A.seed(11); for (let i = 0; i < 16; i++) { k.fillStyle = rgba(A.rnd() < .5 ? dk(cAb, .3) : lt(cAb, .25), .55); k.beginPath(); k.ellipse(ax - arx + A.rnd() * arx * 2, ay - ary + A.rnd() * ary * 2, 4 + A.rnd() * 7, 3 + A.rnd() * 5, A.rnd() * 3, 0, 7); k.fill() } }
    if (s.belly) { k.fillStyle = s.belly; k.beginPath(); k.ellipse(ax, ay + ary * .95, arx * .85, ary * .3, arot, 0, 7); k.fill() }
    if (gloss > .5) { k.fillStyle = `rgba(255,255,255,${gloss * .38})`; k.beginPath(); k.ellipse(ax - arx * .2, ay - ary * .6, arx * .32, ary * .14, arot - .15, 0, 7); k.fill() }
  } });
  if (p.lobed) A.shade(x, A.ell(ax - arx * .82, ay - ary * .55, 14, 12), T(s.pc2 || cAb)); // argiope shoulder humps
  // pedicel
  A.fill(x, A.slimb([[c1 - 10, cy + 2, 8], [ax - arx + 6, ay + 4, 7]], 3), dk(cCt, .3));
  // far pedipalp
  const palp = (farSide, t) => { const o = farSide ? 6 : 0; const b = [c0 + 10 + o, cy + chb * .4 - o]; const k1 = [c0 - 14 + o, cy - cht * .2 - o]; const e = [c0 - 30 + o, cy + chb + 6 - o * .5]; A.shade(x, A.slimb([[b[0], b[1], p.w * .7], [k1[0], k1[1], p.w * .62], [e[0], e[1], p.w * (s.male ? .9 : .5)]], 4), t, { light: [1, 2], shadow: [-1, -2] }); if (s.palpC && !farSide) A.fill(x, A.ell(e[0], e[1] - 2, p.w * .6, p.w * .5), s.palpC); if (p.fur) { x.strokeStyle = rgba(lt(cLeg, .15), .8); x.lineWidth = 1; for (let i = 0; i < 6; i++) { const u = i / 6; x.beginPath(); x.moveTo(k1[0] + (e[0] - k1[0]) * u, k1[1] + (e[1] - k1[1]) * u); x.lineTo(k1[0] + (e[0] - k1[0]) * u - 5, k1[1] + (e[1] - k1[1]) * u - 3); x.stroke() } } };
  palp(true, far);
  // carapace
  const ctP = p.fur ? A.fringe((c0 + c1) / 2, cy + (chb - cht) / 2, (c1 - c0) / 2, (cht + chb) / 2, 4, 54) : A.pod({ x0: c0, x1: c1, yc: cy, ht: cht, hb: chb, nf: p.eyes === "jump" ? 3.2 : 2.2, nb: 2.2, bulge: p.eyes === "jump" ? .15 : .35 });
  A.shade(x, ctP, T(cCt), { light: [1, 5], shadow: [2, -6], inside: k => {
    if (s.ctStripe) { k.fillStyle = s.ctStripe; k.beginPath(); k.ellipse((c0 + c1) / 2 + 6, cy - cht * .78, (c1 - c0) * .52, cht * .2, .06, 0, 7); k.fill() }
    if (s.ctRim) { k.fillStyle = s.ctRim; k.beginPath(); k.ellipse((c0 + c1) / 2, cy + chb * .55, (c1 - c0) * .5, chb * .32, 0, 0, 7); k.fill() }
    if (s.ctBand) { k.fillStyle = s.ctBand; k.beginPath(); k.ellipse((c0 + c1) / 2 + 6, cy - cht * .12, (c1 - c0) * .5, cht * .2, 0, 0, 7); k.fill() }
    if (gloss > .45) { k.fillStyle = `rgba(255,255,255,${gloss * .32})`; k.beginPath(); k.ellipse((c0 + c1) / 2, cy - cht * .62, (c1 - c0) * .26, cht * .12, -.1, 0, 7); k.fill() }
  } });
  // chelicera hangs down at the front
  const chC = s.chel || dk(cCt, .12);
  A.shade(x, A.slimb([[c0 + 14, cy + chb * .2, 11], [c0 + 6, cy + chb * .7, 10], [c0 + 4, cy + chb + 8, 7]], 4), T(chC, { l: s.chelGloss ? .45 : .2 }));
  A.fill(x, A.slimb([[c0 + 2, cy + chb + 12, 2.8], [c0 + 10, cy + chb + 16, 1.2]], 3), dk(chC, .5));
  // eyes in profile
  const eye = (ex, ey, r) => A.dot(x, ex, ey, r, s.eyeC || "#141014");
  if (p.eyes === "jump") { A.dot(x, c0 + 6, cy - cht * .25, 11, s.eyeC || "#141014"); eye(c0 + 26, cy - cht * .86, 4.2); eye(c0 + 50, cy - cht * .92, 5.6) }
  else if (p.eyes === "wolf") { eye(c0 + 8, cy - cht * .45, 4); eye(c0 + 18, cy - cht * .86, 7); eye(c0 + 34, cy - cht * .98, 6) }
  else if (p.eyes === "tub") { A.shade(x, A.ell(c0 + 30, cy - cht * .98, 12, 6), T(cCt)); eye(c0 + 24, cy - cht - 3, 3); eye(c0 + 34, cy - cht - 3, 3) }
  else { eye(c0 + 8, cy - cht * .5, 3.6); eye(c0 + 18, cy - cht * .82, 3.6); eye(c0 + 30, cy - cht * .9, 3.2) }
  // near palp and legs (back to front)
  palp(false, leg);
  for (const i of [3, 2, 1, 0]) { const l = mkLeg(i, false); sLeg(x, leg, l.hip, l.knee, l.ankle, l.toe, p.w * 1.12, legOpt(false)) }
};
/* ---------------- harvestman: small round body held high on very long legs ---------------- */
PL.harvestman = function (g, s) {
  const x = g.B, c = s.c, T = col => tone(col, { l: .26, d: .3 }); const leg = T(s.leg || dk(c, .2)), farC = dk(s.leg || c, .38), far = { c: farC, hi: null, sh: dk(farC, .3), dp: dk(farC, .5) };
  const bx = 300, by = 196; g.shadow = 380;
  const L = (i, f) => { const r = [-1.25, -1.6, .9, 1.3][i] * 120 * (f ? .82 : 1) + (f ? 10 : 0); const hx = bx - 16 + i * 10 + (f ? 6 : 0); return { hip: [hx, by + 12], knee: [hx + r * .28, by - 74 - (i === 1 ? 26 : 0) * (f ? .8 : 1)], ankle: [hx + r * .94, GY - 34], toe: [hx + r + Math.sign(r) * 12, GY] } };
  for (const i of [3, 2, 1, 0]) { const l = L(i, true); sLeg(x, far, l.hip, l.knee, l.ankle, l.toe, 4, {}) }
  A.shade(x, A.pod({ x0: bx - 46, x1: bx + 50, yc: by, ht: 30, hb: 22, nf: 2.1, nb: 2.1 }), T(c), { light: [0, 5], shadow: [0, -6], inside: k => { k.fillStyle = s.saddle || rgba(dk(c, .35), .8); k.beginPath(); k.ellipse(bx + 6, by - 20, 36, 12, 0, 0, 7); k.fill(); k.strokeStyle = rgba(dk(c, .35), .5); k.lineWidth = 1.4; for (let i = 0; i < 4; i++) { k.beginPath(); k.moveTo(bx + 6 + i * 10, by - 30); k.lineTo(bx + 2 + i * 10, by + 22); k.stroke() } } });
  A.shade(x, A.ell(bx - 22, by - 30, 8, 7), T(c)); A.dot(x, bx - 25, by - 31, 3); // eye turret
  A.fill(x, A.slimb([[bx - 44, by + 6, 5], [bx - 60, by + 2, 4], [bx - 64, by + 18, 3]], 4), dk(c, .2)); // palp
  for (const i of [3, 2, 1, 0]) { const l = L(i, false); sLeg(x, leg, l.hip, l.knee, l.ankle, l.toe, 4.6, {}) }
};
/* ---------------- scorpion: low body, pincers forward, tail arched over the back ---------------- */
PL.scorpion = function (g, s) {
  const x = g.B, c = s.c, T = col => tone(col, { l: .28, d: .3 }); const leg = T(s.leg || lt(c, .08)), farC = dk(s.leg || c, .34), far = { c: farC, hi: null, sh: dk(farC, .3), dp: dk(farC, .5) };
  const by = 262; g.shadow = 400;
  const L = (i, f) => { const hx = 230 + i * 22 + (f ? 8 : 0); const r = [-.55, -.2, .35, .7][i] * 92 * (f ? .9 : 1) + (f ? 10 : 0); return { hip: [hx, by + 12 - (f ? 4 : 0)], knee: [hx + r * .4, by - 22], ankle: [hx + r * .9, GY - 16], toe: [hx + r + Math.sign(r || 1) * 12, GY] } };
  for (const i of [3, 2, 1, 0]) { const l = L(i, true); sLeg(x, far, l.hip, l.knee, l.ankle, l.toe, 7, {}) }
  // far pincer
  const claw = (t, o) => { A.shade(x, A.slimb([[210 + o, by + 2 - o, 8], [176 + o, by - 22 - o, 7], [150 + o, by - 6 - o, 7]], 4), t); A.shade(x, A.pod({ x0: 96 + o, x1: 160 + o, yc: by - 6 - o, ht: 16, hb: 14, nf: 1.6, nb: 2.2, tilt: .1 }), t, { light: [0, 3], shadow: [0, -4] }); A.shade(x, A.slimb([[110 + o, by - 12 - o, 5], [82 + o, by - 8 - o, 3.5], [70 + o, by - 2 - o, 1.5]], 4), t); A.shade(x, A.slimb([[110 + o, by - o, 4.5], [86 + o, by + 2 - o, 3], [74 + o, by - 2 - o, 1.4]], 4), t) };
  claw(far, 8);
  // tail: five segments arching up and forward, then the bulb and sting
  const tail = [[392, by - 4, 15], [426, by - 30, 13], [438, by - 74, 12], [424, by - 112, 11], [392, by - 134, 11], [356, by - 132, 10]];
  A.shade(x, A.slimb(tail, 6), T(s.tail || c), { light: [0, 4], shadow: [0, -5], inside: k => { k.strokeStyle = rgba(dk(s.tail || c, .4), .8); k.lineWidth = 2; for (let i = 1; i < tail.length - 1; i++) { const q = tail[i]; k.beginPath(); k.arc(q[0], q[1], q[2] + 4, 0, 7); k.stroke() } } });
  A.shade(x, A.ell(338, by - 126, 18, 12, .3), T(s.bulb || lt(c, .1)));
  A.fill(x, A.slimb([[324, by - 120, 5], [314, by - 108, 3], [318, by - 98, 1]], 4), dk(c, .5));
  // body: prosoma then segmented mesosoma
  A.shade(x, A.pod({ x0: 250, x1: 404, yc: by, ht: 22, hb: 14, nf: 2, nb: 2 }), T(s.ab || c), { light: [0, 4], shadow: [0, -5], inside: k => { k.strokeStyle = rgba(dk(s.ab || c, .4), .7); k.lineWidth = 2; for (let i = 0; i < 7; i++) { const sx = 268 + i * 20; k.beginPath(); k.moveTo(sx, by - 26); k.lineTo(sx - 3, by + 16); k.stroke() } if (s.stripes) { k.fillStyle = s.stripes; k.fillRect(250, by - 20, 160, 5) } } });
  A.shade(x, A.pod({ x0: 196, x1: 266, yc: by - 2, ht: 22, hb: 14, nf: 2.2, nb: 2 }), T(s.ct || c), { light: [0, 4], shadow: [0, -5] });
  A.dot(x, 226, by - 22, 3.6);
  claw(leg, 0);
  for (const i of [3, 2, 1, 0]) { const l = L(i, false); sLeg(x, leg, l.hip, l.knee, l.ankle, l.toe, 7.6, {}) }
};
})();
/* Native Isle art, part 5: butterflies (perched, wings closed upright so the underside pattern shows),
   moths (wings folded like a roof over the body) and sphinx moths (narrow swept-back wings, thick body).
   Patterns are a short list of paint steps per wing, so each species gets its real markings. */
(function () {
"use strict";
const A = window.NIA3, { tone, lt, dk, mix, rgba } = A; const PL = A.PL;
const GY = A.GY, TAU = Math.PI * 2;
const bz = (s, t) => { const u = 1 - t; return [u * u * u * s[0][0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t * t * t * s[3][0], u * u * u * s[0][1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t * t * t * s[3][1]] };
/* wing outlines relative to the wing base; each is [costa, outer margin, inner margin] cubic segments */
const W = {
  nymph: { F: [[[0, 0], [-8, -52], [-28, -126], [-50, -168]], [[-50, -168], [-8, -156], [56, -98], [78, -58]], [[78, -58], [60, -32], [24, -8], [0, 0]]],
    H: [[[6, 2], [10, -58], [34, -110], [64, -120]], [[64, -120], [112, -128], [158, -68], [132, -20]], [[132, -20], [96, 6], [42, 14], [6, 2]]] },
  pierid: { F: [[[0, 0], [-6, -56], [-24, -128], [-40, -164]], [[-40, -164], [0, -172], [60, -100], [74, -56]], [[74, -56], [58, -30], [24, -8], [0, 0]]],
    H: [[[6, 2], [10, -58], [34, -110], [64, -120]], [[64, -120], [118, -126], [150, -50], [122, -16]], [[122, -16], [90, 6], [42, 14], [6, 2]]] },
  swallow: { F: [[[0, 0], [-10, -56], [-40, -140], [-66, -176]], [[-66, -176], [-16, -160], [60, -96], [80, -52]], [[80, -52], [60, -28], [24, -8], [0, 0]]],
    H: [[[6, 2], [10, -58], [30, -106], [60, -118]], [[60, -118], [110, -128], [150, -60], [138, -18]], [[138, -18], [100, 6], [42, 14], [6, 2]]], tail: [[124, -14], [140, 8], [146, 30]] },
  lyc: { F: [[[0, 0], [-4, -46], [-16, -104], [-32, -136]], [[-32, -136], [4, -130], [52, -84], [66, -48]], [[66, -48], [50, -26], [20, -6], [0, 0]]],
    H: [[[6, 2], [10, -46], [28, -90], [54, -98]], [[54, -98], [98, -100], [126, -50], [110, -14]], [[110, -14], [80, 6], [40, 12], [6, 2]]] },
  skipper: { F: [[[0, 0], [-6, -40], [-20, -90], [-36, -118]], [[-36, -118], [-4, -110], [44, -66], [60, -38]], [[60, -38], [44, -20], [18, -6], [0, 0]]],
    H: [[[6, 2], [10, -36], [26, -70], [48, -76]], [[48, -76], [86, -78], [108, -36], [94, -10]], [[94, -10], [70, 6], [36, 10], [6, 2]]] },
  luna: { F: [[[0, 0], [-6, -60], [-30, -140], [-56, -170]], [[-56, -170], [-30, -150], [50, -110], [70, -60]], [[70, -60], [56, -32], [24, -8], [0, 0]]],
    H: [[[6, 2], [10, -60], [36, -108], [66, -116]], [[66, -116], [110, -118], [130, -60], [118, -24]], [[118, -24], [90, 6], [42, 14], [6, 2]]], tail: [[106, -16], [150, 20], [176, 52]] },
  /* moths: one forewing folded over the body like a roof (base at the front of the thorax) */
  tent: { F: [[[0, 0], [40, -14], [110, -22], [160, -14]], [[160, -14], [172, 6], [166, 30], [150, 48]], [[150, 48], [100, 52], [40, 44], [0, 0]]] },
  snout: { F: [[[0, 0], [50, -10], [130, -14], [188, -6]], [[188, -6], [196, 8], [188, 24], [176, 34]], [[176, 34], [120, 36], [50, 32], [0, 0]]] },
  tiger: { F: [[[0, 0], [40, -18], [110, -26], [158, -18]], [[158, -18], [172, 4], [168, 30], [150, 50]], [[150, 50], [100, 54], [40, 46], [0, 0]]] },
  sphinx: { F: [[[0, 0], [60, -24], [140, -30], [196, -18]], [[196, -18], [194, -6], [182, 0], [164, 4]], [[164, 4], [110, 8], [50, 12], [0, 0]]] },
};
function wingShape(shape, which, scallop) {
  const segs = W[shape][which]; const outer = []; const N = 28;
  for (let i = 0; i <= N; i++) outer.push(bz(segs[1], i / N));
  if (scallop) for (let i = 1; i < N; i++) { const a = outer[i - 1], b = outer[i + 1]; const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const amp = Math.sin(i / N * Math.PI * scallop) > 0 ? 0 : 5; outer[i] = [outer[i][0] + dy / d * amp, outer[i][1] - dx / d * amp] }
  const [c, , n] = segs; let d = `M ${c[0][0]} ${c[0][1]} C ${c[1][0]} ${c[1][1]} ${c[2][0]} ${c[2][1]} ${c[3][0]} ${c[3][1]} `;
  if (scallop) for (const p of outer) d += `L ${p[0]} ${p[1]} `; else { const o = segs[1]; d += `C ${o[1][0]} ${o[1][1]} ${o[2][0]} ${o[2][1]} ${o[3][0]} ${o[3][1]} ` }
  d += `C ${n[1][0]} ${n[1][1]} ${n[2][0]} ${n[2][1]} ${n[3][0]} ${n[3][1]} Z`;
  return { d, outer, segs };
}
/* paint steps; coordinates are wing-local */
function paintWing(k, w, ops, base) {
  const O = w.outer, n = O.length, cst = w.segs[0], inn = w.segs[2];
  const inset = (p, f) => [p[0] * (1 - f), p[1] * (1 - f)]; // toward the wing base
  A.seed(31);
  for (const op of ops || []) {
    const [t] = op;
    if (t === "wash") { const g = k.createRadialGradient(0, 0, 4, 0, 0, op[2] || 120); g.addColorStop(0, op[1]); g.addColorStop(1, op[1].startsWith("rgba") ? op[1].replace(/,[^,]*\)$/, ",0)") : rgba(op[1], 0)); k.fillStyle = g; k.fillRect(-300, -300, 600, 600) }
    else if (t === "base") { k.fillStyle = op[1]; k.beginPath(); k.ellipse(op[3] || 0, op[4] || 0, op[2], op[2] * .8, 0, 0, TAU); k.fill() }
    else if (t === "veins") { k.strokeStyle = op[1]; k.lineWidth = op[2]; k.lineCap = "round"; const m = op[3] || 7; const st = []; for (let i = 0; i <= m; i++) { const p = O[Math.round(i / m * (n - 1))]; const f = .3 + .08 * Math.sin(i / m * Math.PI); st.push([p[0] * f, p[1] * f]); k.beginPath(); k.moveTo(p[0] * f, p[1] * f); k.quadraticCurveTo(p[0] * .62 + 3, p[1] * .66, p[0], p[1]); k.stroke() } k.beginPath(); k.moveTo(0, 0); for (const q of st) k.lineTo(q[0], q[1]); k.closePath(); k.stroke(); for (const q of [st[0], st[st.length - 1]]) { k.beginPath(); k.moveTo(0, 0); k.lineTo(q[0], q[1]); k.stroke() } }
    else if (t === "border") { k.strokeStyle = op[1]; k.lineWidth = op[2] * 2; k.lineJoin = "round"; k.beginPath(); O.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.stroke(); if (op[3]) { k.lineWidth = op[3] * 2; k.beginPath(); for (let i = 0; i <= 12; i++) { const p = bz(cst, .6 + i / 30); i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1]) } k.stroke() } }
    else if (t === "dots") { k.fillStyle = op[1]; const m = op[4] || 8; for (let i = 0; i < m; i++) { const p = inset(O[Math.round((i + .5) / m * (n - 1))], op[3] || .05); k.beginPath(); k.ellipse(p[0], p[1], op[2], op[2] * .85, 0, 0, TAU); k.fill() } }
    else if (t === "eyes") { const [, ring, core, r, f, m, pup] = op; for (let i = 0; i < m; i++) { const p = inset(O[Math.round((i + .5) / m * (n - 1) * (op[7] || 1) + (n - 1) * (op[8] || 0))], f); k.fillStyle = ring; k.beginPath(); k.arc(p[0], p[1], r, 0, TAU); k.fill(); k.fillStyle = core; k.beginPath(); k.arc(p[0], p[1], r * .62, 0, TAU); k.fill(); if (pup) { k.fillStyle = pup; k.beginPath(); k.arc(p[0] - r * .15, p[1] - r * .15, r * .25, 0, TAU); k.fill() } } }
    else if (t === "band") { k.strokeStyle = op[1]; k.lineWidth = op[2]; k.lineCap = "round"; const q = op[3]; k.beginPath(); k.moveTo(q[0], q[1]); if (q.length === 6) k.quadraticCurveTo(q[2], q[3], q[4], q[5]); else k.bezierCurveTo(q[2], q[3], q[4], q[5], q[6], q[7]); k.stroke() }
    else if (t === "spot") { k.fillStyle = op[1]; k.beginPath(); k.ellipse(op[2], op[3], op[4], op[5] || op[4], op[6] || 0, 0, TAU); k.fill() }
    else if (t === "tip") { const p = O[0]; k.fillStyle = op[1]; k.beginPath(); k.ellipse(p[0] + (op[3] || 0), p[1] + (op[4] || 0), op[2], op[2] * .9, .5, 0, TAU); k.fill() }
    else if (t === "mottle") { for (let i = 0; i < (op[3] || 30); i++) { const tt = A.rnd(), ss = .15 + A.rnd() * .85; const p = O[Math.floor(tt * (n - 1))]; k.fillStyle = A.rnd() < .5 ? op[1] : op[2]; k.beginPath(); k.ellipse(p[0] * ss, p[1] * ss, (op[4] || 6) * (.6 + A.rnd()), (op[4] || 6) * .5 * (.6 + A.rnd()), A.rnd() * 3, 0, TAU); k.fill() } }
    else if (t === "lines") { k.strokeStyle = op[1]; k.lineWidth = op[3] || 1; for (let i = 0; i < (op[2] || 40); i++) { const tt = A.rnd(), ss = .15 + A.rnd() * .8; const p = O[Math.floor(tt * (n - 1))]; const x0 = p[0] * ss, y0 = p[1] * ss; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x0 + 6 + A.rnd() * 5, y0 + 2 + A.rnd() * 2); k.stroke() } }
    else if (t === "stripes") { k.strokeStyle = op[1]; k.lineWidth = op[2]; for (const f of op[3]) { const a = bz(cst, f), b = bz(inn, 1 - f); k.beginPath(); k.moveTo(a[0], a[1] - 4); k.lineTo(b[0] + (op[4] || 0), b[1] + 4); k.stroke() } }
    else if (t === "check") { k.fillStyle = op[1]; for (let i = 0; i < (op[3] || 18); i++) { const tt = (i % 6 + .5) / 6, ss = .3 + Math.floor(i / 6) * .24; const p = O[Math.floor(tt * (n - 1))]; k.beginPath(); k.rect(p[0] * ss - op[2] / 2, p[1] * ss - op[2] / 2, op[2], op[2] * .8); k.fill() } }
    else if (t === "fringe") { k.strokeStyle = op[1]; k.lineWidth = op[2] || 3; k.setLineDash([3, 3]); k.beginPath(); O.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.stroke(); k.setLineDash([]) }
    else if (t === "line") { k.strokeStyle = op[1]; k.lineWidth = op[2]; k.lineCap = "round"; k.beginPath(); const q = op[3]; k.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) k.lineTo(q[i], q[i + 1]); k.stroke() }
  }
}
function drawWing(ctx, at, shape, which, col, ops, o) {
  o = o || {}; const w = wingShape(shape, which, o.scallop);
  ctx.save(); ctx.translate(at[0], at[1]);
  const t = tone(col, { l: .14, d: .16 });
  if (o.dark) { A.fill(ctx, w.d, o.dark); ctx.restore(); return w }
  A.shade(ctx, w.d, t, { light: [3, 3], shadow: [-4, -3], inside: k => paintWing(k, w, ops, col) });
  ctx.strokeStyle = rgba(dk(col, .45), .55); ctx.lineWidth = 1.4; ctx.stroke(new Path2D(w.d));
  ctx.restore(); return w;
}
/* ---------------- butterflies ---------------- */
PL.butterfly = function (g, s) {
  const x = g.B, shape = s.shape || "nymph", skip = shape === "skipper";
  const c = s.body || "#3a3028", T = col => tone(col, { l: .22, d: .3 });
  const by = 246, WB = [240, 232];
  const leg = T(s.leg || lt(c, .15)), farL = { c: dk(s.leg || c, .2), hi: null, sh: dk(c, .4), dp: dk(c, .6) };
  g.shadow = 230;
  // far wings peek out behind the near ones, darker
  const farAt = [WB[0] + 6, WB[1] - 4];
  drawWing(g.WF, farAt, shape, "F", s.fC, null, { scallop: s.scallop, dark: dk(s.fU || s.fC, .45) });
  drawWing(g.WF, farAt, shape, "H", s.hC, null, { scallop: s.scallop, dark: dk(s.hU || s.hC, .45) });
  // legs (nymphalids stand on four legs; the front pair is tucked)
  const L = s.legs4 ? [1, 2] : [0, 1, 2];
  const geo = i => [[[218, by + 12], [198, by + 20], [188, GY - 2], [180, GY]], [[230, by + 14], [214, by + 28], [208, GY - 2], [198, GY]], [[248, by + 14], [272, by + 26], [282, GY - 2], [292, GY]]][i];
  for (const i of L) { const [h, kn, f, tt] = geo(i); A.leg(x, farL, [h[0] + 6, h[1] - 3], [kn[0] + 8, kn[1] - 3], [f[0] + 10, f[1]], [tt[0] + 10, tt[1]], [3.6, 2.8, 2], { pads: 2 }) }
  // body
  A.antenna(x, [[212, by - 12, 1.8], [196, by - 50, 1.5], [180, by - 96, 1.3], [170, by - 128, 1.1]].map(q => [q[0] + 6, q[1] - 2, q[2]]), dk(s.antC || c, .3), s.feather ? {} : { club: skip ? 0 : 3.6, clubC: dk(s.antC || c, .2) });
  const abP = A.pod({ x0: 252, x1: skip ? 336 : 352, yc: by + 8, ht: skip ? 15 : 12, hb: skip ? 14 : 11, nf: 2, nb: 1.7, tilt: .14 });
  A.shade(x, abP, T(s.abd || c), { light: [0, 3], shadow: [0, -4], inside: k => { k.strokeStyle = rgba(dk(s.abd || c, .4), .6); k.lineWidth = 1.2; for (let i = 0; i < 7; i++) { const sx = 266 + i * 12; k.beginPath(); k.moveTo(sx, by - 6); k.lineTo(sx - 2, by + 24); k.stroke() } if (s.abdStripe) { k.fillStyle = s.abdStripe; k.fillRect(250, by + 12, 110, 4) } } });
  const thP = A.fringe(236, by, skip ? 30 : 27, skip ? 19 : 16, 2.4, 40);
  A.shade(x, thP, T(s.thx || c), { light: [0, 4], shadow: [0, -5] });
  const hd = A.pod({ x0: 194, x1: 222, yc: by - 2, ht: skip ? 15 : 13, hb: skip ? 14 : 12 });
  A.shade(x, hd, T(s.head || c));
  A.fill(x, A.slimb([[198, by + 4, 5], [184, by + 8, 4], [178, by + 4, 2]], 3), lt(s.palp || s.head || c, .15)); // palps
  A.stroke(x, `M 198 ${by + 12} c -6 4 -6 12 0 12 c 5 0 5 -6 1 -6`, dk(c, .3), 1.8); // coiled proboscis
  A.eye(x, 206, by - 4, skip ? 9 : 8, skip ? 10 : 9.5, 0, s.eye || "#2a2620", { pupil: false });
  if (skip) A.antenna(x, [[212, by - 12, 2], [194, by - 40, 1.7], [180, by - 74, 1.5], [168, by - 92, 2.4], [174, by - 100, 1.2]], dk(s.antC || c, .2), {});
  else if (s.feather) A.antenna(x, [[212, by - 12, 2.4], [200, by - 40, 2], [186, by - 66, 1.4]], s.antC, { feather: 9 });
  else A.antenna(x, [[212, by - 12, 1.8], [196, by - 50, 1.5], [180, by - 96, 1.3], [170, by - 128, 1.1]], dk(s.antC || c, .2), { club: 4, clubC: s.clubC || dk(s.antC || c, .1), beads: 10 });
  for (const i of L) { const [h, kn, f, tt] = geo(i); A.leg(x, leg, h, kn, f, tt, [4, 3, 2.2], { pads: 2 }) }
  // near wings: forewing, then hindwing over its lower part; tails belong to the hindwing
  drawWing(g.WN, WB, shape, "F", s.fC, s.F, { scallop: s.scallop });
  const sh = W[shape];
  if (sh.tail && !s.noTail) { const tl = sh.tail.map(p => [WB[0] + p[0], WB[1] + p[1]]); const tw = s.tailW || 6; A.shade(g.WN, A.slimb([[tl[0][0], tl[0][1], tw + 2], [tl[1][0], tl[1][1], tw], [tl[2][0], tl[2][1], tw * .8]], 4), tone(s.tailC || s.hC, { l: .14, d: .16 })); }
  if (s.hairTail) A.fill(g.WN, A.slimb([[WB[0] + 104, WB[1] - 12, 2], [WB[0] + 118, WB[1] + 6, 1.4], [WB[0] + 122, WB[1] + 16, .8]], 3), s.hairTail);
  drawWing(g.WN, WB, shape, "H", s.hC, s.H, { scallop: s.scallop });
  g.pivot = [WB[0], WB[1] + 2]; g.flap = "bfs";
};
/* ---------------- moths ---------------- */
PL.moth = function (g, s) {
  const x = g.B, shape = s.shape || "tent", sph = shape === "sphinx", snout = shape === "snout";
  const c = s.body || "#6a5a48", T = col => tone(col, { l: .22, d: .3 });
  const by = sph ? 244 : 252, MB = [sph ? 226 : 222, by - (sph ? 18 : 18)];
  const leg = T(s.leg || lt(c, .1)), farL = { c: dk(s.leg || c, .3), hi: null, sh: dk(c, .45), dp: dk(c, .6) };
  const LL = snout ? 1.35 : 1;
  const geo = i => [[[218, by + 12], [196, by + 16 - 8 * LL], [184 - 14 * (LL - 1), GY - 2], [176 - 14 * (LL - 1), GY]], [[234, by + 14], [224, by + 30 - 10 * (LL - 1)], [214, GY - 2], [204, GY]], [[250, by + 14], [276 + 10 * (LL - 1), by + 24 - 10 * (LL - 1)], [292 + 20 * (LL - 1), GY - 2], [302 + 20 * (LL - 1), GY]]][i];
  g.shadow = sph ? 300 : 240;
  for (const i of [0, 1, 2]) { const [h, kn, f, tt] = geo(i); A.leg(x, farL, [h[0] + 6, h[1] - 3], [kn[0] + 8, kn[1] - 3], [f[0] + 10, f[1]], [tt[0] + 10, tt[1]], [4.2, 3.2, 2.3], { pads: 2 }) }
  // far antenna swept back
  const ant = [[208, by - 16, 2], [222, by - 40, 1.7], [256, by - 56, 1.4], [300, by - 60, 1.1]];
  A.antenna(x, ant.map(q => [q[0] + 6, q[1] - 4, q[2]]), dk(s.antC || c, .35), { feather: s.feather ? 5 : 0, beads: 12 });
  // abdomen (sphinx: long and visible under the wing, with side bars)
  const abP = A.pod({ x0: 246, x1: sph ? 420 : 368, yc: by + 6, ht: sph ? 22 : 14, hb: sph ? 20 : 13, nf: 2, nb: sph ? 1.4 : 1.8, tilt: sph ? .02 : .08 });
  A.shade(x, abP, T(s.abd || c), { light: [0, 4], shadow: [0, -5], inside: k => { for (let i = 0; i < 8; i++) { const sx = 262 + i * (sph ? 20 : 14); if (s.abdBars) { k.fillStyle = i % 2 ? s.abdBars : rgba(dk(s.abd || c, .5), .9); k.fillRect(sx, by - 18, sph ? 9 : 6, 22) } k.strokeStyle = rgba(dk(s.abd || c, .4), .6); k.lineWidth = 1.2; k.beginPath(); k.moveTo(sx, by - 16); k.lineTo(sx - 2, by + 26); k.stroke() } if (s.abdSpots) { k.fillStyle = s.abdSpots; for (let i = 0; i < 6; i++) { k.beginPath(); k.ellipse(270 + i * (sph ? 22 : 15), by - 2, 4.5, 4, 0, 0, TAU); k.fill() } } } });
  // thorax and head (furry)
  A.shade(x, A.fringe(236, by, sph ? 30 : 24, sph ? 22 : 17, 3, 44), T(s.thx || c), { light: [0, 4], shadow: [0, -5], inside: k => { if (s.thxMark) { k.fillStyle = s.thxMark; k.fillRect(206, by - 20, 64, 6) } } });
  if (s.hC) drawWing(x, [MB[0] + 8, MB[1] + (sph ? 5 : 10)], shape, "F", s.hC, null, {}); // hindwing colour peeking below the forewing
  const hdC = s.head || s.thx || c;
  A.shade(x, A.fringe(204, by - 2, sph ? 18 : 15, sph ? 16 : 13, 2.2, 30), T(hdC));
  if (snout) A.shade(x, A.slimb([[196, by + 2, 7], [178, by + 2, 5.5], [160, by - 2, 3]], 4), T(lt(hdC, .08))); // long labial palps
  else A.fill(x, A.slimb([[194, by + 4, 5], [184, by + 6, 3.6]], 3), lt(hdC, .1));
  A.eye(x, 200, by - 2, sph ? 10 : 8.5, sph ? 11 : 9.5, 0, s.eye || "#2a2420", { pupil: false });
  // near legs
  for (const i of [0, 1, 2]) { const [h, kn, f, tt] = geo(i); A.leg(x, leg, h, kn, f, tt, [4.6, 3.4, 2.4], { pads: 2, hair: rgba(lt(s.leg || c, .2), .6) }) }
  // forewing over everything, then the near antenna lying over it
  drawWing(g.WN, MB, shape, "F", s.fC, s.F, {});
  A.antenna(g.WN, ant, dk(s.antC || c, .15), { feather: s.feather ? 6 : 0, beads: 12 });
  g.pivot = [MB[0] + 10, MB[1] + 4]; g.flap = "buzz";
};
})();
/* Native Isle art, part 6: plants and eggs, in the style of the approved brome and pricklypear.
   Every plant is built from connected parts (trunk, limbs, stems, leaves, flowers, fruit) with three-tone shading.
   Design space: ground line at y 392, centred on x 300. */
(function () {
"use strict";
const A = window.NIA3, { tone, lt, dk, mix, rgba } = A; const PL = A.PL;
const TAU = Math.PI * 2, GYP = 392, CX = 300;
const R = () => A.rnd();
const T = (c, o) => tone(c, Object.assign({ l: .2, d: .22 }, o || {}));
const jit = (c, a) => mix(c, R() < .5 ? "#ffffff" : "#1a140c", R() * (a || .08));
const at = (x, px, py, ang, f) => { x.save(); x.translate(px, py); x.rotate(ang); f(); x.restore() };
/* ---------------- leaves (drawn along +x from the base) ---------------- */
function leafPath(type, L, W) {
  const p = new Path2D();
  const outline = pts => { const P = A.smooth(pts); return P };
  switch (type) {
    case "linear": return A.limb([[0, 0, W * .9], [L * .5, -W * .1, W], [L, 0, .6]]);
    case "lance": p.moveTo(0, 0); p.bezierCurveTo(L * .25, -W, L * .7, -W * .7, L, 0); p.bezierCurveTo(L * .7, W * .7, L * .25, W, 0, 0); return p;
    case "oval": p.moveTo(0, 0); p.bezierCurveTo(L * .1, -W * 1.2, L * .85, -W * 1.1, L, 0); p.bezierCurveTo(L * .85, W * 1.1, L * .1, W * 1.2, 0, 0); return p;
    case "round": p.moveTo(0, 0); p.bezierCurveTo(-L * .1, -W * 1.5, L * 1.05, -W * 1.5, L, 0); p.bezierCurveTo(L * 1.05, W * 1.5, -L * .1, W * 1.5, 0, 0); return p;
    case "heart": p.moveTo(0, 0); p.bezierCurveTo(-L * .2, -W * 1.4, L * .55, -W * 1.3, L, 0); p.bezierCurveTo(L * .55, W * 1.3, -L * .2, W * 1.4, 0, 0); return p;
    case "arrow": p.moveTo(0, 0); p.lineTo(-L * .25, -W * 1.1); p.bezierCurveTo(L * .2, -W * .8, L * .6, -W * .6, L, 0); p.bezierCurveTo(L * .6, W * .6, L * .2, W * .8, -L * .25, W * 1.1); p.closePath(); return p;
    case "holly": case "lobed": case "toothed": {
      const pts = [], n = type === "lobed" ? 9 : type === "holly" ? 7 : 12, amp = type === "lobed" ? .38 : type === "holly" ? .3 : .1;
      for (const side of [-1, 1]) { const row = []; for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2); const base = Math.sin(Math.PI * Math.pow(t, .8)) * W * 1.05; const w = base * (1 - amp + (i % 2 ? amp : -amp * (type === "lobed" ? .3 : 0))) + (type === "holly" && i % 2 ? W * .12 : 0); row.push([t * L, side * w]) } if (side > 0) row.reverse(); pts.push(...row) }
      return outline(pts);
    }
    case "palmate": {
      const pts = []; const n = 90; for (let i = 0; i < n; i++) { const a = -Math.PI + i / n * TAU; const lob = Math.pow(Math.abs(Math.cos(a * 2.5)), .7); let r = W * (.55 + .7 * lob); if (Math.abs(a) > 2.6) r *= .4; pts.push([L * .5 + Math.cos(a) * r, Math.sin(a) * r]) } return outline(pts);
    }
    default: return leafPath("lance", L, W);
  }
}
/* a leaf with a short petiole and a pale midrib */
function leaf(x, px, py, ang, L, W, type, col, o) {
  o = o || {};
  at(x, px, py, ang, () => {
    if (type === "thread") { // finely divided (sagebrush): a fan of thread segments
      x.strokeStyle = col; x.lineCap = "round"; for (let i = 0; i < 5; i++) { const a = (i - 2) * .32; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * .5 * Math.cos(a * .5), L * .5 * Math.sin(a * .5), L * Math.cos(a), L * Math.sin(a)); x.stroke() }
      return;
    }
    if (type === "needle") { x.strokeStyle = col; x.lineCap = "round"; x.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = (i - 4) * .16; x.beginPath(); x.moveTo(0, 0); x.lineTo(L * Math.cos(a), L * Math.sin(a)); x.stroke() } x.strokeStyle = lt(col, .25); x.lineWidth = 1; for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .2; x.beginPath(); x.moveTo(2, 0); x.lineTo(L * .9 * Math.cos(a), L * .9 * Math.sin(a) - 1); x.stroke() } return }
    if (type === "fern") { // pinnately divided: a rib with paired lobes
      x.fillStyle = col; A.fill(x, A.limb([[0, 0, 2.4], [L, 0, 1]]), dk(col, .1));
      for (let i = 1; i < 7; i++) { const t = i / 7, s = (1 - t * .6) * W; for (const sd of [-1, 1]) A.shade(x, A.limb([[t * L, 0, s * .45], [t * L + s * .5, sd * s * .9, s * .55], [t * L + s * .9, sd * s * 1.3, 1]]), T(col), { light: [0, 1.5], shadow: [0, -1.5] }) }
      return;
    }
    if (type === "palmlet" || type === "trifol" || type === "pinnate") { // compound: leaflets on a rachis or from one point
      const pet = type === "pinnate" ? L * .1 : L * .38; A.fill(x, A.limb([[0, 0, 2.6], [pet, 0, 2]]), dk(col, .12));
      if (type === "pinnate") { const n = o.n || 7; A.fill(x, A.limb([[pet, 0, 2.2], [L, 0, 1.2]]), dk(col, .12)); for (let i = 0; i < n; i++) { const t = (i + 1) / (n + 1), sd = i % 2 ? 1 : -1; at(x, pet + t * (L - pet) * .92, 0, sd * .9 - .15 * sd, () => A.shade(x, leafPath("lance", W * 1.6, W * .45), T(jit(col, .05)), { light: [0, 1.5], shadow: [0, -1.5] })) } at(x, L, 0, 0, () => A.shade(x, leafPath("lance", W * 1.6, W * .45), T(col), { light: [0, 1.5], shadow: [0, -1.5] })); return }
      const n = type === "trifol" ? 3 : (o.n || 7), spread = type === "trifol" ? 1.2 : 2.6;
      for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * spread; at(x, pet, 0, a, () => A.shade(x, leafPath(type === "trifol" ? "oval" : "lance", L - pet, W * (type === "trifol" ? .55 : .28)), T(jit(col, .05)), { light: [0, 1.5], shadow: [0, -1.5], inside: k => { k.strokeStyle = rgba(lt(col, .35), .5); k.lineWidth = .9; k.beginPath(); k.moveTo(2, 0); k.lineTo(L - pet - 3, 0); k.stroke() } })) }
      return;
    }
    if (type === "scale") { for (let i = 0; i < 7; i++) { const t = i / 7; A.shade(x, A.ell(t * L, (i % 2 ? -1 : 1) * W * .3, W * .5, W * .4), T(jit(col, .06)), { light: [0, 1], shadow: [0, -1] }) } return }
    const pet = o.petiole != null ? o.petiole : L * .12;
    if (pet > 0) A.fill(x, A.limb([[-pet, 0, Math.max(1.6, W * .16)], [2, 0, Math.max(1.4, W * .14)]]), o.petC || dk(col, .15));
    A.shade(x, leafPath(type, L, W), T(col, o.tone), { light: [0, o.flip ? -2 : 2], shadow: [0, o.flip ? 2.4 : -2.4], inside: k => {
      if (type !== "linear") { k.strokeStyle = o.rib || rgba(lt(col, .4), .55); k.lineWidth = Math.max(1, W * .09); k.beginPath(); k.moveTo(0, 0); k.quadraticCurveTo(L * .5, -W * .08, L * .92, 0); k.stroke(); if (W > 8 && type !== "palmate") { k.lineWidth = .8; for (let i = 1; i < 5; i++) { const t = i / 5.5; k.beginPath(); k.moveTo(t * L, 0); k.lineTo(t * L + W * .6, -W * .55); k.moveTo(t * L, 0); k.lineTo(t * L + W * .6, W * .55); k.stroke() } } }
      if (type === "palmate") { k.strokeStyle = rgba(lt(col, .4), .55); k.lineWidth = 1.2; for (let i = 0; i < 5; i++) { const a = (i - 2) * .62; k.beginPath(); k.moveTo(L * .1, 0); k.lineTo(L * .5 + Math.cos(a) * W, Math.sin(a) * W); k.stroke() } }
      if (o.under) { k.fillStyle = o.under; k.beginPath(); k.ellipse(L * .5, W * .6, L * .5, W * .45, 0, 0, TAU); k.fill() }
    } });
  });
}
/* ---------------- flowers and fruit ---------------- */
function flower(x, px, py, ang, kind, c, s, o) {
  o = o || {}; s = s || 10; const c2 = o.c2 || "#f2d24a";
  at(x, px, py, ang, () => {
    if (kind === "daisy") { // seen at an angle: an ellipse of rays around a domed disc
      const n = o.n || 13; for (let i = 0; i < n; i++) { const a = i / n * TAU; const rx = Math.cos(a), ry = Math.sin(a) * .45; at(x, rx * s * .2, ry * s * .2 - s * .1, Math.atan2(ry, rx), () => A.shade(x, A.limb([[0, 0, s * .32], [s * .55, 0, s * .4], [s, 0, s * .18]]), T(o.tip && i % 1 === 0 ? c : c), { light: [0, 1], shadow: [0, -1], inside: k => { if (o.tip) { k.fillStyle = o.tip; k.fillRect(s * .62, -s, s, s * 2) } } })) }
      A.shade(x, A.ell(0, -s * .12, s * .42, s * .26), T(o.disc || "#e0a02a"), { light: [0, 1.5], shadow: [0, -1.5] }); return;
    }
    if (kind === "cup" || kind === "star") { // a 4–5 petal flower opening upward, seen from the side
      const n = o.n || 5; const order = []; for (let i = 0; i < n; i++) order.push(i);
      for (const i of order) { const a = -Math.PI / 2 + (i / (n - 1) - .5) * (kind === "star" ? 2.6 : 1.9); at(x, 0, 0, a + Math.PI / 2, () => A.shade(x, kind === "star" ? A.limb([[0, 0, s * .2], [0, -s * .5, s * .55], [0, -s * 1.05, 1]]) : new Path2D(`M 0 0 C ${-s * .7} ${-s * .2}, ${-s * .8} ${-s * 1.1}, 0 ${-s * 1.15} C ${s * .8} ${-s * 1.1}, ${s * .7} ${-s * .2}, 0 0 Z`), T(jit(c, .04)), { light: [0, 1.5], shadow: [0, -1.5], inside: k => { if (o.eye) { k.fillStyle = o.eye; k.beginPath(); k.ellipse(0, -s * .2, s * .3, s * .3, 0, 0, TAU); k.fill() } } })) }
      A.fill(x, A.ell(0, -s * .2, s * .2, s * .15), c2); return;
    }
    if (kind === "trumpet") { // a flaring tube
      const L = s * 2.2; A.shade(x, new Path2D(`M 0 ${-s * .16} C ${L * .4} ${-s * .2}, ${L * .7} ${-s * .3}, ${L} ${-s * .8} L ${L} ${s * .8} C ${L * .7} ${s * .3}, ${L * .4} ${s * .2}, 0 ${s * .16} Z`), T(c), { light: [0, 2], shadow: [0, -2] });
      A.shade(x, A.ell(L, 0, s * .28, s * .85), T(o.throat || lt(c, .1)), { light: [1, 0], shadow: [-1, 0] });
      if (o.c2) A.fill(x, A.ell(L + 1, 0, s * .12, s * .4), o.c2);
      A.fill(x, A.limb([[-s * .3, 0, s * .45], [s * .3, 0, s * .3]]), o.calyx || "#6f9a46"); return;
    }
    if (kind === "bell") { A.shade(x, new Path2D(`M ${-s * .3} 0 C ${-s * .5} ${s * .5}, ${-s * .6} ${s * 1.1}, ${-s * .6} ${s * 1.3} L ${s * .6} ${s * 1.3} C ${s * .6} ${s * 1.1}, ${s * .5} ${s * .5}, ${s * .3} 0 Z`), T(c), { light: [1, 0], shadow: [-1, 0] }); A.fill(x, A.ell(0, s * 1.3, s * .62, s * .2), dk(c, .2)); return }
    if (kind === "urn") { A.shade(x, A.ell(0, s * .6, s * .45, s * .6), T(c), { light: [1, 1], shadow: [-1, -1] }); A.fill(x, A.ell(0, s * 1.15, s * .18, s * .1), dk(c, .3)); return }
    if (kind === "pea") { A.shade(x, new Path2D(`M 0 0 C ${-s * .8} ${-s * .2}, ${-s * .9} ${-s * 1.1}, ${-s * .1} ${-s * 1.1} C ${s * .3} ${-s * .9}, ${s * .2} ${-s * .3}, 0 0 Z`), T(c), { light: [0, 1], shadow: [0, -1] }); A.shade(x, A.ell(s * .3, -s * .2, s * .5, s * .32, -.3), T(o.c2 || lt(c, .15)), { light: [0, 1], shadow: [0, -1] }); return }
    if (kind === "tube") { A.shade(x, A.limb([[0, 0, s * .32], [s * .9, 0, s * .4], [s * 1.5, 0, s * .52]]), T(c), { light: [0, 1.5], shadow: [0, -1.5] }); A.shade(x, A.ell(s * 1.5, 0, s * .18, s * .36), T(lt(c, .12))); return }
    if (kind === "lip") { A.shade(x, A.limb([[0, 0, s * .3], [s * .8, 0, s * .45]]), T(c)); A.shade(x, new Path2D(`M ${s * .7} 0 C ${s * 1.2} ${-s * .9}, ${s * 1.6} ${-s * .4}, ${s * 1.3} 0 C ${s * 1.6} ${s * .5}, ${s * 1.2} ${s * .9}, ${s * .7} 0 Z`), T(lt(c, .05))); return }
  });
}
function berry(x, px, py, r, c, o) { o = o || {}; A.shade(x, A.ell(px, py, r, r * (o.ry || 1)), T(c, { l: .35, d: .25 }), { light: [r * .3, r * .3], shadow: [-r * .3, -r * .3] }); A.fill(x, A.ell(px + r * .32, py - r * .35, r * .28, r * .22), "rgba(255,255,255,.55)"); if (o.bloom) A.fill(x, A.ell(px, py, r, r), o.bloom) }
/* ---------------- woody plants: trunk, limbs, foliage masses with real leaves at the edge ---------------- */
function mass(x, cx, cy, rx, ry, s, shade) {
  // scalloped canopy mass: outline bumps sized to the leaf, three-tone shading, leaves around the rim
  const col = shade ? dk(s.lc, shade) : s.lc; const n = Math.max(10, Math.round((rx + ry) / (s.bump || 9)));
  const pts = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU; const r = i % 2 ? 1 : 1.07 + R() * .06; pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]) }
  A.shade(x, A.smooth(pts), T(col, { l: .16, d: .2 }), { light: [0, ry * .14], shadow: [0, -ry * .18], inside: k => {
    // interior leaf texture: soft clusters
    for (let i = 0; i < 14; i++) { const a = R() * TAU, d = Math.sqrt(R()) * .8; k.fillStyle = rgba(R() < .5 ? lt(col, .16) : dk(col, .14), .55); k.beginPath(); k.ellipse(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, s.ll * .7, s.lw * .9, R() * 3, 0, TAU); k.fill() }
  } });
  // rim leaves pointing outward, mostly on the upper half and sides
  const m = Math.round(n * 1.1); for (let i = 0; i < m; i++) { const a = -Math.PI * 1.08 + i / (m - 1) * Math.PI * 1.16 + (R() - .5) * .2; leaf(x, cx + Math.cos(a) * rx * .9, cy + Math.sin(a) * ry * .9, a + (R() - .5) * .5, s.ll * (.8 + R() * .4), s.lw, s.lt, jit(col, .06), { petiole: s.lt === "needle" || s.lt === "scale" || s.lt === "thread" ? 0 : s.ll * .08, under: s.under, tone: { l: .18, d: .2 } }) }
  // a few leaves lying across the front
  if (!shade) for (let i = 0; i < Math.round(n * .45); i++) { const a = R() * TAU, d = .3 + R() * .45; leaf(x, cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, R() * TAU, s.ll * (.8 + R() * .3), s.lw, s.lt, jit(lt(col, .06), .05), { petiole: 0, tone: { l: .18, d: .2 } }) }
}
function bark(x, pts, s, far) { const c = far ? dk(s.bark, .3) : s.bark; A.shade(x, A.slimb(pts, 5), T(c, { l: .18, d: .26 }), { light: [3, 0], shadow: [-4, 0], inside: k => { if (s.barkPat === "plates") { k.strokeStyle = rgba(dk(c, .45), .7); k.lineWidth = 1.4; for (let i = 0; i < 30; i++) { const p = pts[Math.floor(R() * (pts.length - 1))]; k.beginPath(); k.moveTo(p[0] - 6 + R() * 12, p[1] - 8); k.lineTo(p[0] - 6 + R() * 12, p[1] + 10); k.stroke() } } if (s.barkPat === "mottle") { for (let i = 0; i < 26; i++) { const p = pts[Math.floor(R() * (pts.length - 1))]; k.fillStyle = rgba(R() < .5 ? "#f2efe4" : "#a89a7a", .7); k.beginPath(); k.ellipse(p[0] + (R() - .5) * p[2], p[1] + (R() - .5) * 20, 6 + R() * 6, 4 + R() * 5, R() * 3, 0, TAU); k.fill() } } if (s.barkPat === "smooth") { k.fillStyle = rgba(lt(c, .3), .4); k.fillRect(-1000, -1000, 0, 0) } } }) }
const LAYOUT = {
  // [cx offset, cy as fraction of height, rx, ry] relative to canopy size
  round: [[-.5, .62, .42, .3], [.5, .6, .42, .3], [0, .84, .5, .3], [-.25, .45, .4, .26], [.3, .44, .4, .27], [0, .6, .45, .3]],
  spread: [[-.78, .55, .38, .22], [.78, .56, .38, .22], [-.35, .75, .45, .25], [.38, .74, .45, .25], [0, .86, .42, .2], [0, .58, .5, .25]],
  tall: [[-.3, .5, .32, .2], [.32, .55, .32, .2], [0, .9, .3, .16], [-.22, .72, .3, .18], [.24, .76, .3, .18], [0, .38, .36, .2]],
  dome: [[-.55, .42, .4, .34], [.55, .42, .4, .34], [0, .72, .52, .36], [-.25, .58, .45, .34], [.28, .6, .45, .34]],
  pine: [[-.62, .44, .3, .1], [.6, .5, .3, .1], [-.48, .6, .28, .1], [.5, .66, .26, .1], [-.34, .76, .24, .09], [.3, .84, .2, .09], [0, .94, .16, .08]],
  weep: [[-.7, .52, .34, .3], [.7, .5, .34, .3], [0, .84, .44, .24], [-.3, .66, .4, .28], [.32, .68, .4, .28]],
};
function woody(x, s) {
  const H = s.h || 300, Wd = s.w || 300, base = [CX, GYP], shrub = s.form === "shrub";
  const lay = LAYOUT[s.shape || (shrub ? "dome" : "round")];
  const clumps = lay.map(([ox, fy, rx, ry]) => [CX + ox * Wd * .5, GYP - fy * H, rx * Wd * .62, ry * H * .62]);
  clumps.sort((a, b) => a[1] - b[1]);
  // back masses first (darker), then the trunk and limbs, then the front masses
  const back = clumps.filter((c, i) => i % 2 === 0), front = clumps.filter((c, i) => i % 2 === 1);
  for (const c of back) mass(x, c[0] + 8, c[1] - 6, c[2], c[3], s, .16);
  const tw = s.tw || (shrub ? 8 : 24), stems = s.stems || (shrub ? 5 : 1);
  const crown = [CX + (s.lean || 0), GYP - H * (shrub ? .2 : s.bole || .38)];
  if (stems === 1) { bark(x, [[CX, GYP + 4, tw * 1.25], [CX + (s.lean || 0) * .4, GYP - H * .15, tw], [crown[0], crown[1], tw * .8]], s) }
  for (let i = 0; i < clumps.length; i++) {
    const c = clumps[i]; const from = stems === 1 ? crown : [CX + (i - clumps.length / 2) * 6, GYP + 2];
    const mid = [(from[0] + c[0]) / 2 + (c[0] - from[0]) * .1, (from[1] + c[1]) / 2 + 10];
    bark(x, [[from[0], from[1], stems === 1 ? tw * .6 : tw], [mid[0], mid[1], (stems === 1 ? tw * .45 : tw * .8)], [c[0], c[1] + c[3] * .3, Math.max(3, tw * .25)]], s, i % 2 === 0);
  }
  if (s.flowersBack !== false) decorate(x, back, s, true);
  for (const c of front) mass(x, c[0], c[1], c[2], c[3], s, 0);
  decorate(x, front, s, false);
}
function decorate(x, clumps, s, back) {
  for (const c of clumps) {
    const k = back ? .5 : 1;
    if (s.fl) { const n = Math.round((s.fn || 6) * k); for (let i = 0; i < n; i++) { const a = -Math.PI * .95 + R() * Math.PI * .9, d = .55 + R() * .45; const fx = c[0] + Math.cos(a) * c[2] * d, fy = c[1] + Math.sin(a) * c[3] * d; cluster(x, fx, fy, s) } }
    if (s.fr) { const n = Math.round((s.frn || 5) * k); for (let i = 0; i < n; i++) { const a = -Math.PI + R() * TAU * .9, d = .4 + R() * .55; fruit(x, c[0] + Math.cos(a) * c[2] * d, c[1] + Math.sin(a) * c[3] * d, s) } }
  }
}
function cluster(x, px, py, s) {
  const f = s.fl;
  if (f === "puff" || f === "umbel") { // a rounded or flat cluster of small florets on short stalks
    const n = f === "umbel" ? 14 : 10, rw = f === "umbel" ? 18 : 11, rh = f === "umbel" ? 7 : 10;
    x.strokeStyle = dk(s.lc, .15); x.lineWidth = 1.2; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(px, py + 10); x.lineTo(px + (i - 2) * rw * .35, py) ; x.stroke() }
    for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()); berry(x, px + Math.cos(a) * rw * d, py - 2 + Math.sin(a) * rh * d - (f === "umbel" ? Math.cos(a) * 2 : 0), s.fs || 3.2, jit(s.fc, .06)) }
    return;
  }
  if (f === "candle") { for (let i = 0; i < 9; i++) berry(x, px + (R() - .5) * 6, py - i * 4.5, 3.6 - i * .2, jit(s.fc, .05)); return }
  if (f === "catkin") { A.shade(x, A.slimb([[px, py, 4], [px + 3, py + 10, 6], [px + 1, py + 22, 3]], 4), T(s.fc), { light: [1, 0], shadow: [-1, 0], inside: k => { k.fillStyle = rgba(lt(s.fc, .3), .7); for (let i = 0; i < 8; i++) { k.beginPath(); k.arc(px + (R() - .5) * 8, py + R() * 22, 1.4, 0, TAU); k.fill() } } }); return }
  if (f === "urn") { for (let i = 0; i < 5; i++) { x.strokeStyle = "#8a4a3a"; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py - 4); x.lineTo(px - 8 + i * 4, py + 2); x.stroke(); flower(x, px - 8 + i * 4, py + 2, 0, "urn", s.fc, 5) } return }
  if (f === "cup") { flower(x, px, py, (R() - .5) * .5, "cup", s.fc, s.fs || 11, { n: 5, c2: s.fc2 }); return }
  if (f === "tube") { for (let i = 0; i < 3; i++) flower(x, px, py, Math.PI / 2 + (i - 1) * .5, "tube", s.fc, 6); return }
  if (f === "whorl") { for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) berry(x, px + (j - 2) * 3.4, py - i * 12, 3, jit(s.fc, .06)); return }
}
function fruit(x, px, py, s) {
  const f = s.fr;
  if (f === "acorn") { x.save(); x.translate(px, py); x.rotate((R() - .5) * .6); A.shade(x, new Path2D(`M -5 0 C -6 ${s.acL || 10}, 6 ${s.acL || 10}, 5 0 Z`), T("#9a7a3a"), { light: [1, 1], shadow: [-1, -1] }); A.shade(x, A.ell(0, 0, 6.2, 3.6), T("#7a6034")); x.restore(); return }
  if (f === "berries") { const n = s.bn || 7; x.strokeStyle = dk(s.lc, .3); x.lineWidth = 1; for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 9; x.beginPath(); x.moveTo(px, py - 8); x.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d * .7); x.stroke(); berry(x, px + Math.cos(a) * d, py + Math.sin(a) * d * .7, s.br || 4, jit(s.frc, .06), { bloom: s.bloom }) } return }
  if (f === "ball") { x.strokeStyle = dk(s.bark, .2); x.lineWidth = 1.4; x.beginPath(); x.moveTo(px, py - 14); x.lineTo(px + 2, py); x.stroke(); A.shade(x, A.ell(px + 2, py + 6, 8, 8), T(s.frc), { light: [2, 2], shadow: [-2, -2], inside: k => { k.fillStyle = rgba(dk(s.frc, .25), .6); for (let i = 0; i < 10; i++) { k.beginPath(); k.arc(px - 4 + R() * 12, py + R() * 12, 1.2, 0, TAU); k.fill() } } }); return }
  if (f === "nut") { berry(x, px, py, s.br || 9, s.frc); return }
  if (f === "pod") { A.shade(x, A.slimb([[px, py, 4], [px + 8, py + 14, 9], [px + 10, py + 30, 3]], 4), T(s.frc)); return }
  if (f === "samara") { for (const sd of [-1, 1]) at(x, px, py, Math.PI / 2 + sd * .7, () => A.shade(x, new Path2D("M 0 0 C 4 -3, 20 -6, 26 -2 C 24 3, 10 4, 0 2 Z"), T(s.frc), { light: [0, 1], shadow: [0, -1] })); berry(x, px, py, 3, dk(s.frc, .2)); return }
  if (f === "cone") { A.shade(x, A.ell(px, py, s.coneR || 7, (s.coneR || 7) * 1.5, (R() - .5) * .4), T(s.frc), { light: [1, 2], shadow: [-1, -2], inside: k => { k.strokeStyle = rgba(dk(s.frc, .35), .8); k.lineWidth = 1; for (let i = -3; i <= 3; i++) { k.beginPath(); k.moveTo(px - 8, py + i * 4); k.lineTo(px + 8, py + i * 4 - 3); k.stroke() } } }); return }
  if (f === "fluff") { for (let i = 0; i < 4; i++) A.fill(x, A.ell(px + (R() - .5) * 10, py + (R() - .5) * 8, 5, 4), "rgba(250,250,246,.9)"); return }
}
/* ---------------- conifers ---------------- */
function conifer(x, s) {
  const H = s.h || 320;
  if (s.shape === "column") { // incense-cedar, juniper: dense scale-leaf sprays in a narrow cone
    bark(x, [[CX, GYP + 4, s.tw || 18], [CX, GYP - H * .25, (s.tw || 18) * .8]], s);
    const tiers = s.tiers || 7; for (let i = 0; i < tiers; i++) { const t = i / tiers, w = (s.w || 150) * (1 - t * .75) * .5, y = GYP - H * .22 - t * H * .76; mass(x, CX + (i % 2 ? 8 : -8), y, w, H * .09, s, i % 2 ? .12 : 0) }
    decorate(x, [[CX, GYP - H * .6, (s.w || 150) * .3, H * .3]], s, false); return;
  }
  // pine: straight trunk, whorled branches with needle tufts, cones
  bark(x, [[CX, GYP + 4, s.tw || 26], [CX, GYP - H * .5, (s.tw || 26) * .7], [CX, GYP - H, 4]], s);
  const tiers = s.tiers || 5;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers, y = GYP - H * (.38 + t * .55), w = (s.w || 240) * (1 - t * .6) * .5;
    for (const sd of [-1, 1]) {
      const far = (i + (sd > 0 ? 1 : 0)) % 2 === 0;
      bark(x, [[CX, y + 6, 8 - t * 4], [CX + sd * w * .5, y - 6, 6 - t * 3], [CX + sd * w, y + 4, 3]], s, far);
      for (let k = 0; k < 4; k++) { const u = .35 + k * .22; const tx = CX + sd * w * u, ty = y - 6 + (u > .8 ? 8 : 0); for (let j = 0; j < 3; j++) leaf(x, tx, ty, -Math.PI / 2 + sd * (.3 + j * .45) + (R() - .5) * .2, s.ll || 34, 3, "needle", far ? dk(s.lc, .2) : jit(s.lc, .06)) }
      if (s.fr && i < tiers - 1) fruit(x, CX + sd * w * .7, y + 4, s);
    }
  }
  for (let j = 0; j < 5; j++) leaf(x, CX, GYP - H, -Math.PI / 2 + (j - 2) * .4, s.ll || 34, 3, "needle", s.lc);
  if (s.trunkCones) for (let i = 0; i < 4; i++) fruit(x, CX + (i % 2 ? 10 : -10), GYP - H * (.3 + i * .08), s);
}
/* ---------------- herbaceous plants: stems from a basal rosette, leaves up the stems, flowers at the tips ---------------- */
function herb(x, s) {
  const H = s.h || 200, n = s.n || 5, spread = s.sp || 120;
  // basal leaves
  for (let i = 0; i < (s.basal != null ? s.basal : 6); i++) { const sd = i % 2 ? 1 : -1; leaf(x, CX + sd * 4, GYP - 2, sd > 0 ? -.35 - i * .08 : Math.PI + .35 + i * .08, (s.bl || s.ll * 1.3), s.lw * 1.1, s.lt, jit(s.lc, .05), { under: s.under }) }
  const tips = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1) - .5, h = H * (.75 + R() * .25) * (1 - Math.abs(t) * .25);
    const tx = CX + t * spread + (R() - .5) * 14, ty = GYP - h;
    const stem = [[CX + t * 10, GYP, s.sw || 4.5], [CX + t * spread * .3, GYP - h * .45, (s.sw || 4.5) * .85], [tx, ty, (s.sw || 4.5) * .55]];
    const far = i % 2 === 1;
    A.shade(x, A.slimb(stem, 6), T(far ? dk(s.stc || s.lc, .15) : (s.stc || dk(s.lc, .08))), { light: [-1.2, 0], shadow: [1.2, 0] });
    tips.push([tx, ty, stem, far]);
    // stem leaves, alternating
    const m = s.sl != null ? s.sl : 4; const sp = A.spline(stem, 8);
    for (let k = 0; k < m; k++) { const u = .18 + k * (.62 / Math.max(1, m)); const p = sp[Math.floor(u * (sp.length - 1))]; const sd = k % 2 ? 1 : -1; leaf(x, p[0], p[1], -Math.PI / 2 + sd * (s.la || 1.0), s.ll * (1 - u * .4), s.lw * (1 - u * .3), s.lt, jit(far ? dk(s.lc, .12) : s.lc, .05), { under: s.under, petiole: s.lt === "linear" ? 0 : undefined }) }
  }
  for (const [tx, ty, stem, far] of tips) head(x, tx, ty, s, far);
}
function head(x, tx, ty, s, far) {
  const f = s.fl, c = far ? dk(s.fc, .12) : s.fc;
  switch (f) {
    case "daisy": flower(x, tx, ty, (R() - .5) * .3, "daisy", c, s.fs || 14, { disc: s.disc, tip: s.tip, n: s.rays }); break;
    case "umbel": cluster(x, tx, ty, Object.assign({}, s, { fl: "umbel", fc: c, fs: s.fs || 3 })); break;
    case "pom": for (let i = 0; i < 3; i++) cluster(x, tx + (i - 1) * 12, ty + (i === 1 ? -4 : 4), Object.assign({}, s, { fl: "puff", fc: c, fs: s.fs || 2.8 })); break;
    case "spike": case "whorl": { const n = s.fn || 8; for (let i = 0; i < n; i++) { const yy = ty + 4 - i * (s.fgap || 8); const sz = (s.fs || 7) * (1 - i / n * .4); if (f === "whorl") { if (i % 2) continue; A.fill(x, A.ell(tx, yy + 2, sz * .9, sz * .35), dk(s.lc, .1)); for (let j = 0; j < 9; j++) { const a = Math.PI + j / 8 * Math.PI; berry(x, tx + Math.cos(a) * sz * .9, yy + Math.sin(a) * sz * .55, sz * .32, jit(c, .07)) } for (const sd of [-1, 1]) flower(x, tx + sd * sz * .8, yy - 1, sd > 0 ? -.3 : Math.PI + .3, "lip", c, sz * .6) } else { for (const sd of [-1, 1]) flower(x, tx + sd * 2, yy, sd > 0 ? -.4 - (s.fk === "tube" ? .2 : 0) : Math.PI + .4, s.fk || "pea", c, sz, { c2: s.fc2 }) } } A.fill(x, A.ell(tx, ty + 4 - n * (s.fgap || 8), 2.6, 4), s.lc); break }
    case "plume": { for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (R() - .5) * 1.4, d = R() * (s.fs || 26); berry(x, tx + Math.cos(a) * d * .7, ty + Math.sin(a) * d, 2.6, jit(c, .08)) } break }
    case "cup": case "star": flower(x, tx, ty, (R() - .5) * .3, f, c, s.fs || 14, { n: s.petals || (f === "star" ? 5 : 4), c2: s.fc2, eye: s.eye }); if (s.fr2) { berry(x, tx + 14, ty + 18, 5, s.fr2) } break;
    case "trumpet": flower(x, tx, ty, -Math.PI / 2 + (s.tilt != null ? s.tilt : -.6) + (R() - .5) * .3, "trumpet", c, s.fs || 12, { c2: s.fc2, throat: s.throat, calyx: s.lc }); break;
    case "bell": for (let i = 0; i < 3; i++) flower(x, tx - 8 + i * 8, ty + 2 + (i % 2) * 4, 0, "bell", c, s.fs || 7); break;
    case "coil": { // phacelia/fiddleneck: a curled cyme with flowers along its outer edge
      const pts = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI * .2 - i / 12 * Math.PI * 1.25, r = 22 - i * 1.3; pts.push([tx + 10 + Math.cos(a) * r, ty + 6 + Math.sin(a) * r, 4 - i * .2]) }
      A.shade(x, A.limb(pts), T(dk(s.lc, .05)));
      for (let i = 0; i < 9; i++) { const p = pts[i]; flower(x, p[0], p[1] - 3, -Math.PI / 2 - .3 + i * .1, "cup", c, s.fs || 6, { n: 5, c2: s.fc2 || lt(c, .5) }) } break;
    }
    case "button": for (let i = 0; i < 4; i++) berry(x, tx + (i - 1.5) * 8, ty + (i % 2) * 5, s.fs || 4.5, jit(c, .05)); break;
    case "milkweed": { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i / 8 - .5) * 2.2; x.strokeStyle = dk(s.lc, .1); x.lineWidth = 1.2; x.beginPath(); x.moveTo(tx, ty + 10); x.lineTo(tx + Math.cos(a) * 16, ty + 10 + Math.sin(a) * 14); x.stroke(); flower(x, tx + Math.cos(a) * 16, ty + 10 + Math.sin(a) * 14, a + Math.PI / 2, "star", c, 5, { n: 5, c2: s.fc2 || "#f2ece0" }) } if (!far) A.shade(x, A.slimb([[tx + 20, ty + 40, 4], [tx + 30, ty + 26, 9], [tx + 34, ty + 2, 2]], 4), T(s.pod || "#8aa060")); break }
    case "cone": A.shade(x, A.slimb([[tx, ty + 4, 5], [tx, ty - 14, 7], [tx, ty - 30, 2]], 4), T(s.fc2 || "#d8c890"), { inside: k => { k.fillStyle = rgba("#8a7a50", .5); for (let i = 0; i < 12; i++) { k.beginPath(); k.arc(tx + (R() - .5) * 8, ty - R() * 30, 1.2, 0, TAU); k.fill() } } }); for (let i = 0; i < 6; i++) { const a = Math.PI + (i / 5) * Math.PI; flower(x, tx + Math.cos(a) * 2, ty + 6, a + Math.PI / 2 + Math.PI, "star", c, 10, { n: 1 }) } break;
  }
}
/* ---------------- grasses, sedges, rushes, cattails ---------------- */
function blade(x, pts, col, up) { A.shade(x, A.limb(pts), T(col), { light: [0, up ? 2.5 : -2.5], shadow: [0, up ? -2.5 : 2.5], inside: k => { k.strokeStyle = rgba(lt(col, .4), .5); k.lineWidth = 1.1; k.beginPath(); k.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) k.lineTo(pts[i][0], pts[i][1]); k.stroke() } }) }
function tuft(x, s, n, H, Wd) {
  for (let i = 0; i < n; i++) { const t = i / (n - 1) - .5, sd = t < 0 ? -1 : 1; const len = H * (.5 + R() * .5); const tx = CX + t * Wd * 1.6 + (R() - .5) * 20, ty = GYP - len; const arch = s.arch != null ? s.arch : .35;
    blade(x, [[CX + t * 16, GYP, s.bw || 9], [CX + t * Wd * .5, GYP - len * .55, (s.bw || 9) * 1.05], [tx + sd * len * arch * .4, ty + len * arch * .3, (s.bw || 9) * .6], [tx + sd * len * arch * .7, ty + len * arch * .7, 1]], jit(i % 2 ? dk(s.lc, .1) : s.lc, .05), sd < 0) }
}
function grass(x, s) {
  const H = s.h || 230, Wd = s.w || 90;
  tuft(x, s, s.nb || 9, H * .55, Wd);
  const culms = s.nc || 4;
  for (let i = 0; i < culms; i++) {
    const t = culms === 1 ? 0 : i / (culms - 1) - .5, h = H * (.82 + R() * .18), tx = CX + t * Wd * 1.2, ty = GYP - h, nod = s.nod != null ? s.nod : (t < 0 ? -1 : 1) * 30;
    const culm = [[CX + t * 10, GYP, 5], [CX + t * Wd * .5, GYP - h * .5, 4.4], [tx, ty + 20, 3], [tx + nod * .6, ty, 2]];
    A.shade(x, A.slimb(culm, 6), T(s.stc || s.lc), { light: [-1.5, 0], shadow: [1.5, 0] });
    const sp = A.spline(culm, 8); const node = sp[Math.floor(sp.length * .35)]; A.fill(x, A.ell(node[0], node[1], 4.4, 2.6), dk(s.lc, .25));
    blade(x, [[node[0], node[1], 6], [node[0] + (t < 0 ? -20 : 20), node[1] - 26, 7], [node[0] + (t < 0 ? -40 : 40), node[1] - 30, 3], [node[0] + (t < 0 ? -52 : 52), node[1] - 24, 1]], s.lc, t < 0);
    inflo(x, sp, s, i);
  }
}
function spikelet(x, px, py, ang, L, s) { // brome-style spikelet: stacked lemmas on a zigzag axis, glumes at the base, short awns
  at(x, px, py, ang, () => {
    const n = s.flor || 6; for (let i = n - 1; i >= 0; i--) { const side = i % 2 ? -1 : 1, rx = L * .11 * i, spread = L * (.06 + .06 * Math.sin(Math.PI * (i + .5) / n)); const tx = rx + L * .34, ty = side * spread, mx = rx + L * .16, my = side * spread * .55;
      A.shade(x, A.limb([[rx, 0, 2.2], [mx, my, L * .12], [rx + L * .27, ty * .95, L * .08], [tx, ty, 1]]), T(jit(s.spc, .05), { l: .3 }), { light: [0, side * 2], shadow: [0, -side * 2], inside: k => { if (s.tipc) { k.fillStyle = s.tipc; k.beginPath(); k.ellipse(tx - L * .02, ty, L * .08, L * .045, 0, 0, TAU); k.fill() } k.strokeStyle = rgba("#f0f4e4", .6); k.lineWidth = 1; k.beginPath(); k.moveTo(rx + 2, 0); k.quadraticCurveTo(mx, my * 1.2, tx, ty); k.stroke() } });
      if (s.awn) A.stroke(x, `M ${tx} ${ty} q ${L * .05} ${side * L * .01} ${L * s.awn} ${side * L * .03}`, dk(s.spc, .1), 1) }
    A.shade(x, A.limb([[0, 0, 2.6], [L * .1, -L * .03, L * .06], [L * .18, -L * .04, 1]]), T(dk(s.spc, .08)));
  });
}
function inflo(x, sp, s, idx) {
  const tip = sp[sp.length - 1], top = sp.slice(Math.floor(sp.length * .72));
  if (s.inf === "brome" || s.inf === "melic") { // branches each ending in a nodding spikelet
    const nb = s.inf === "melic" ? 4 : 3; for (let i = 0; i < nb; i++) { const p = top[Math.floor(i / nb * (top.length - 1))]; const sd = (i + idx) % 2 ? 1 : -1; const e = [p[0] + sd * 20, p[1] + 4]; A.stroke(x, `M ${p[0]} ${p[1]} Q ${p[0] + sd * 12} ${p[1] - 6} ${e[0]} ${e[1]}`, s.stc || s.lc, 1.6); spikelet(x, e[0], e[1], Math.PI / 2 + sd * .35, s.inf === "melic" ? 30 : 48, s) }
    spikelet(x, tip[0], tip[1], Math.PI / 2 - .2, s.inf === "melic" ? 30 : 48, s); return;
  }
  if (s.inf === "spike") { // wild rye: a dense upright spike of overlapping spikelets
    const a = Math.atan2(tip[1] - top[0][1], tip[0] - top[0][0]); for (let i = 0; i < 10; i++) { const p = [top[0][0] + (tip[0] - top[0][0]) * (i / 10), top[0][1] + (tip[1] - top[0][1]) * (i / 10)]; for (const sd of [-1, 1]) spikelet(x, p[0], p[1], a + sd * .35, 22, Object.assign({}, s, { flor: 3 })) } return;
  }
  if (s.inf === "needle") { // needlegrass: open panicle, each floret with a long twisted, bent awn
    for (let i = 0; i < 6; i++) { const p = top[Math.floor(i / 6 * (top.length - 1))]; const sd = i % 2 ? 1 : -1; const e = [p[0] + sd * 10, p[1] + 10]; A.stroke(x, `M ${p[0]} ${p[1]} L ${e[0]} ${e[1]}`, s.stc || s.lc, 1.2); A.shade(x, A.limb([[e[0], e[1], 2], [e[0] + sd * 2, e[1] + 8, 5], [e[0] + sd * 3, e[1] + 16, 1.5]]), T(s.spc)); A.stroke(x, `M ${e[0] + sd * 3} ${e[1] + 16} q ${sd * 4} 18 ${sd * 2} 30 q ${sd * 10} 20 ${sd * 30} 40`, s.awnc || "#b8a070", 1.2) } return;
  }
  if (s.inf === "panicle" || s.inf === "deer") { // airy or narrow panicle of tiny spikelets
    const w = s.inf === "deer" ? 4 : 22; for (let i = 0; i < 26; i++) { const u = R(); const p = top[Math.floor(u * (top.length - 1))]; const sd = R() < .5 ? -1 : 1; const e = [p[0] + sd * w * (1 - u) * (.4 + R()), p[1] + 2 + R() * 6]; if (s.inf !== "deer") A.stroke(x, `M ${p[0]} ${p[1]} L ${e[0]} ${e[1]}`, s.stc || s.lc, .9); A.shade(x, A.ell(e[0], e[1], 2, 4.2, sd * .4), T(jit(s.spc, .08), { l: .3 })) } return;
  }
}
function sedge(x, s) {
  const H = s.h || 260, k = s.kind;
  if (k === "cattail") {
    for (let i = 0; i < 7; i++) { const t = i / 6 - .5, sd = t < 0 ? -1 : 1; const h = H * (.7 + R() * .3); blade(x, [[CX + t * 20, GYP, 12], [CX + t * 40, GYP - h * .5, 13], [CX + t * 70 + sd * 10, GYP - h * .9, 7], [CX + t * 80 + sd * 26, GYP - h * .92 + 20, 1]], jit(s.lc, .05), sd < 0) }
    for (const [ox, hh] of [[-14, 1], [16, .88]]) { const top = GYP - H * hh; A.shade(x, A.slimb([[CX + ox, GYP, 6], [CX + ox, top, 4]], 4), T(dk(s.lc, .1)), { light: [-1, 0], shadow: [1, 0] }); A.shade(x, A.limb([[CX + ox, top + 10, 13], [CX + ox, top - 30, 16], [CX + ox, top - 60, 13]]), T("#6a4428", { l: .25 }), { light: [-3, 0], shadow: [4, 0] }); if (s.gap) A.fill(x, A.limb([[CX + ox, top - 60, 3], [CX + ox, top - 64 - s.gap, 2.5]]), dk(s.lc, .1)); A.shade(x, A.limb([[CX + ox, top - 62 - (s.gap || 0), 6], [CX + ox, top - 100 - (s.gap || 0), 3]]), T("#b8a070")) }
    return;
  }
  const stems = k === "spikerush" ? 18 : k === "rush" ? 14 : k === "bulrush" ? 9 : 8;
  if (k === "sedge" || k === "flat") for (let i = 0; i < 8; i++) { const t = i / 7 - .5, sd = t < 0 ? -1 : 1; const h = H * (.35 + R() * .25); blade(x, [[CX + t * 14, GYP, 7], [CX + t * 60, GYP - h * .6, 7], [CX + t * 90 + sd * 20, GYP - h * .8, 3], [CX + t * 100 + sd * 34, GYP - h * .7, 1]], jit(s.lc, .05), sd < 0) }
  for (let i = 0; i < stems; i++) {
    const t = i / (stems - 1) - .5, h = H * (.7 + R() * .3) * (k === "sedge" ? .8 : 1); const tx = CX + t * (k === "rush" ? 140 : 90), ty = GYP - h;
    const w = k === "spikerush" ? 2.6 : k === "bulrush" ? 6 : 4.2;
    A.shade(x, A.slimb([[CX + t * 20, GYP, w], [CX + t * 50, GYP - h * .5, w * .9], [tx, ty, w * .6]], 5), T(jit(i % 2 ? dk(s.lc, .1) : s.lc, .04)), { light: [-1, 0], shadow: [1, 0] });
    if (k === "spikerush") A.shade(x, A.ell(tx, ty - 5, 2.8, 6), T(s.spc || "#8a6a3a"));
    else if (k === "bulrush" && i % 2 === 0) { for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * .45; A.stroke(x, `M ${tx} ${ty + 10} l ${Math.cos(a) * 12} ${Math.sin(a) * 12}`, dk(s.lc, .1), 1.2); A.shade(x, A.ell(tx + Math.cos(a) * 14, ty + 10 + Math.sin(a) * 14, 3.5, 6, a + Math.PI / 2), T(s.spc || "#8a5a32")) } if (s.bract) blade(x, [[tx, ty + 12, 3], [tx + 10, ty - 10, 2.6], [tx + 16, ty - 40, 1]], s.lc, true) }
    else if (k === "rush" && i % 3 === 0) { const p = [CX + t * 50 + (tx - CX - t * 50) * .7, GYP - h * .78]; for (let j = 0; j < 5; j++) A.shade(x, A.ell(p[0] + 6 + j * 2.5, p[1] - j * 3, 2.4, 4, .5), T(s.spc || "#8a6a3a")) }
    else if (k === "flat" && i % 2 === 0) { for (let j = 0; j < 4; j++) { const a = -Math.PI / 2 + (j - 1.5) * .7; blade(x, [[tx, ty, 3.6], [tx + Math.cos(a) * 30, ty + Math.sin(a) * 18, 3], [tx + Math.cos(a) * 50, ty + Math.sin(a) * 10 + 10, 1]], s.lc, true) } for (let j = 0; j < 9; j++) { const a = -Math.PI / 2 + (j - 4) * .3; const e = [tx + Math.cos(a) * 22, ty + Math.sin(a) * 26]; A.stroke(x, `M ${tx} ${ty} L ${e[0]} ${e[1]}`, dk(s.lc, .1), 1); for (let q = 0; q < 3; q++) A.shade(x, A.ell(e[0] + (q - 1) * 4, e[1] - 2, 2, 5, (q - 1) * .5), T(s.spc || "#a8823a")) } }
    else if (k === "sedge" && i % 2 === 0) { for (let j = 0; j < 3; j++) A.shade(x, A.ell(tx + (j - 1) * 4, ty + j * 12, 4, 9), T(s.spc || "#7a5a32")) }
  }
}
/* ---------------- pricklypear (approved mock-up) ---------------- */
function cactus(x, s) {
  const P = { pad: "#6f9a62", padHi: "#93b884", padSh: "#527a4a", areole: "#c9b48a", spine: "#ede2b4", trunk: "#8a7a5a", fruit: "#a8324e", petal: "#f2cf3c", petal2: "#e8b42e", center: "#d2643a" };
  const pad = (bx, by, w, h, rot, seed) => { at(x, bx, by, rot, () => {
    const d = `M 0 0 C ${-w * .22} ${-h * .04}, ${-w * .52} ${-h * .3}, ${-w * .5} ${-h * .58} C ${-w * .48} ${-h * .86}, ${-w * .22} ${-h}, 0 ${-h} C ${w * .22} ${-h}, ${w * .48} ${-h * .86}, ${w * .5} ${-h * .58} C ${w * .52} ${-h * .3}, ${w * .22} ${-h * .04}, 0 0 Z`;
    A.shade(x, d, { c: P.pad, hi: P.padHi, sh: P.padSh }, { light: [4, 5], shadow: [-4, -6], inside: c => { c.fillStyle = "rgba(255,255,255,.07)"; c.beginPath(); c.ellipse(-w * .12, -h * .62, w * .22, h * .3, -.2, 0, 7); c.fill(); c.strokeStyle = "rgba(40,70,40,.12)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -h * .05); c.quadraticCurveTo(w * .04, -h * .5, 0, -h * .95); c.stroke() } });
    let r = seed * 9301 + 49297; const RR = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    for (let row = 1; row < 6; row++) { const yy = -h * (row / 6.2); const half = w * .5 * Math.sin(Math.PI * Math.min(.98, row / 6.2 + .12)) * .82; const n = 2 + (row % 2); for (let k = 0; k < n; k++) { const xx = -half + (k + (row % 2 ? .5 : .25)) * (2 * half / n); if (Math.abs(xx) > half) continue; A.fill(x, A.ell(xx, yy, 2.6, 2.2), P.areole); x.strokeStyle = P.spine; x.lineWidth = 1.1; x.lineCap = "round"; const ns = 2 + Math.floor(RR() * 3); for (let q = 0; q < ns; q++) { const a = -Math.PI / 2 + (RR() - .5) * 2.2 + (xx < 0 ? -.5 : .5); const L = 6 + RR() * 8; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + Math.cos(a) * L, yy + Math.sin(a) * L); x.stroke() } } }
  }) };
  const tuna = (bx, by, rot) => at(x, bx, by, rot, () => { A.shade(x, "M 0 0 C -9 -2, -12 -14, -10 -26 C -8 -36, 8 -36, 10 -26 C 12 -14, 9 -2, 0 0 Z", T(P.fruit, { l: .3, d: .3 }), { light: [2, 3], shadow: [-2, -3] }); A.fill(x, A.ell(0, -33, 6, 2.6), dk(P.fruit, .35)); for (const [ax, ay] of [[-4, -10], [4, -16], [-3, -22]]) A.fill(x, A.ell(ax, ay, 1.4, 1.2), P.areole) });
  const bloom = (bx, by, rot) => at(x, bx, by, rot, () => { A.shade(x, "M 0 0 C -8 -2, -10 -12, -8 -20 L 8 -20 C 10 -12, 8 -2, 0 0 Z", { c: P.pad, hi: P.padHi, sh: P.padSh }, { light: [2, 2], shadow: [-2, -2] }); const pet = (a, len, c) => at(x, 0, -20, a, () => A.shade(x, `M 0 0 C -9 -6, -10 ${-len * .8}, 0 ${-len} C 10 ${-len * .8}, 9 -6, 0 0 Z`, T(c, { l: .35 }), { light: [0, 3], shadow: [0, -3] })); for (const a of [-1.1, 1.1, -.6, .6]) pet(a, 22, P.petal2); for (const a of [-.32, .32, 0]) pet(a, 24, P.petal); A.fill(x, A.ell(0, -24, 7, 3.5), P.center); for (let i = 0; i < 9; i++) A.fill(x, A.ell(-6 + i * 1.5, -27 - (i % 2) * 2, 1.4, 1.4), "#f6e7a0") });
  A.fill(x, A.limb([[292, 382, 18], [294, 360, 16]]), P.trunk);
  pad(294, 368, 88, 120, -.35, 1); pad(300, 372, 96, 132, .25, 2); pad(244, 268, 74, 104, -.75, 3); pad(330, 256, 80, 110, .12, 4); pad(348, 160, 64, 88, .5, 5); pad(202, 186, 60, 82, -.3, 6);
  tuna(366, 152, .75); tuna(342, 150, .15); tuna(190, 112, -.45); bloom(216, 108, -.12); bloom(320, 150, -.28); bloom(380, 96, .5);
}
/* ---------------- vines: sprawling stems over a low mound, leaves, flowers, fruit ---------------- */
function vine(x, s) {
  const runs = s.runs || 5; const pts = [];
  for (let i = 0; i < runs; i++) { const sd = i % 2 ? 1 : -1, reach = 110 + R() * 70; const stem = [[CX, GYP, 5], [CX + sd * reach * .3, GYP - 30 - R() * 60, 4], [CX + sd * reach * .7, GYP - 50 - R() * 100, 3.4], [CX + sd * reach, GYP - 20 - R() * 150, 2.4]]; A.shade(x, A.slimb(stem, 6), T(s.stc || dk(s.lc, .2)), { light: [-1, 0], shadow: [1, 0] }); pts.push(A.spline(stem, 8)) }
  for (const sp of pts) for (let k = 2; k < sp.length; k += 3) { const p = sp[k]; const sd = k % 2 ? 1 : -1; leaf(x, p[0], p[1], -Math.PI / 2 + sd * 1.1 + (R() - .5) * .4, s.ll, s.lw, s.lt, jit(s.lc, .06), { under: s.under }); if (s.tendril && k % 4 === 0) A.stroke(x, `M ${p[0]} ${p[1]} c ${sd * 8} -4 ${sd * 12} 6 ${sd * 6} 10 c ${-sd * 4} 2 ${-sd * 6} -4 ${-sd * 2} -6`, dk(s.lc, .1), 1.2) }
  for (const sp of pts) { const p = sp[Math.floor(sp.length * .6)], q = sp[sp.length - 1];
    if (s.fl) head(x, q[0], q[1], Object.assign({}, s, { fl: s.fl }), false);
    if (s.fr === "grapes") { for (let i = 0; i < 12; i++) berry(x, p[0] + ((i % 4) - 1.5) * 7, p[1] + 10 + Math.floor(i / 4) * 7 + (i % 2) * 2, 4.4 - Math.floor(i / 4) * .6, jit(s.frc, .05), { bloom: "rgba(200,200,230,.25)" }) }
    if (s.fr === "gourd") berry(x, p[0], GYP - 14, 14, s.frc, { ry: .9 });
    if (s.fr === "spiny") { A.shade(x, A.ell(p[0], p[1] + 16, 12, 18), T(s.frc), { inside: k => { k.fillStyle = "rgba(240,246,220,.9)"; for (let i = 0; i < 16; i++) { k.beginPath(); k.arc(p[0] - 10 + R() * 20, p[1] + R() * 32, 1.4, 0, TAU); k.fill() } } }); for (let i = 0; i < 12; i++) { const a = R() * TAU; A.stroke(x, `M ${p[0] + Math.cos(a) * 11} ${p[1] + 16 + Math.sin(a) * 17} l ${Math.cos(a) * 6} ${Math.sin(a) * 6}`, "#e8eed8", 1.2) } }
  }
}
/* ---------------- water-margin herbs (arrowhead, yerba mansa) ---------------- */
function aquatic(x, s) {
  if (s.kind === "arrow") { for (let i = 0; i < 7; i++) { const t = i / 6 - .5; const h = 120 + R() * 60; const top = [CX + t * 120, GYP - h]; A.shade(x, A.slimb([[CX + t * 20, GYP, 5], [CX + t * 70, GYP - h * .5, 4], [top[0], top[1], 3]], 5), T(dk(s.lc, .1))); leaf(x, top[0], top[1], -Math.PI / 2 + t * .8, 70, 9, "linear", jit(s.lc, .05)) } for (const ox of [-20, 22]) { const h = 210; A.shade(x, A.slimb([[CX + ox * .3, GYP, 4], [CX + ox, GYP - h, 3]], 5), T(dk(s.lc, .1))); for (let j = 0; j < 3; j++) for (const sd of [-1, 1]) { const fx = CX + ox + sd * 14, fy = GYP - h + 20 + j * 32; A.stroke(x, `M ${CX + ox} ${fy + 8} L ${fx} ${fy}`, dk(s.lc, .1), 1.2); flower(x, fx, fy, 0, "cup", "#f6f4ee", 9, { n: 3, c2: "#e8d050" }) } } return }
  // yerba mansa: broad oval leaves, white cone flowers with petal-like bracts
  for (let i = 0; i < 6; i++) { const sd = i % 2 ? 1 : -1; leaf(x, CX + sd * 6, GYP - 4, sd > 0 ? -.5 - i * .1 : Math.PI + .5 + i * .1, 62, 22, "oval", jit(s.lc, .05)) }
  herb(x, Object.assign({}, s, { basal: 0, n: 4, sl: 1, h: 160, sp: 110, lt: "oval", ll: 36, lw: 13, fl: "cone", fc: "#f6f4ee", fc2: "#d8c890" }));
}
/* ---------------- recipe table: each plant's form, colours, leaves, flowers and fruit ---------------- */
const G = { green: "#6f9a46", dark: "#4a6a34", olive: "#6a7a44", gray: "#8a9a7a", silver: "#a8b4a0", blue: "#6a8a6a", bright: "#7aa84a" };
const RX = [
  // Asteraceae
  [/coyote brush/i, { form: "shrub", lc: "#5e8a3e", lt: "toothed", ll: 16, lw: 6, bark: "#7a6a50", fl: "puff", fc: "#efe8d0", fs: 2.6, fn: 6 }],
  [/mule fat/i, { form: "shrub", lc: "#6a9450", lt: "lance", ll: 28, lw: 5, bark: "#7a6a50", fl: "puff", fc: "#f0e6e0", fs: 2.6, fn: 5, h: 260 }],
  [/^california brittlebush/i, { form: "herb", lc: "#7a9a6a", lt: "oval", ll: 30, lw: 12, fl: "daisy", fc: "#f2c830", disc: "#6a4a2a", fs: 16, n: 6, h: 180 }],
  [/^brittlebush/i, { form: "herb", lc: "#b0b8a8", lt: "oval", ll: 32, lw: 13, fl: "daisy", fc: "#f2c830", disc: "#e0a020", fs: 15, n: 7, h: 200, basal: 10 }],
  [/mugwort/i, { form: "herb", lc: "#8aa078", lt: "lance", ll: 32, lw: 6, under: "rgba(240,240,230,.6)", fl: "plume", fc: "#b8c0a0", n: 5, h: 230 }],
  [/california sagebrush/i, { form: "shrub", lc: "#9aaa88", lt: "thread", ll: 18, lw: 3, bump: 6, bark: "#6a5a48", fl: "puff", fc: "#d8d0a0", fs: 1.8, fn: 4 }],
  [/common sunflower/i, { form: "herb", lc: "#6a9a40", lt: "heart", ll: 40, lw: 18, fl: "daisy", fc: "#f2c020", disc: "#4a2a18", fs: 24, n: 3, h: 270, sw: 7 }],
  [/coastal goldenbush|palmer's goldenbush/i, { form: "shrub", lc: "#6a8a44", lt: "linear", ll: 16, lw: 3, bump: 6, bark: "#6a5a48", fl: "puff", fc: "#f0c030", fs: 3, fn: 7, h: 200 }],
  [/telegraphweed/i, { form: "herb", lc: "#7a9a4a", lt: "oval", ll: 26, lw: 9, fl: "daisy", fc: "#f0c830", disc: "#e0b030", fs: 11, n: 6, h: 260 }],
  [/cliff aster/i, { form: "herb", lc: "#7a9a5a", lt: "linear", ll: 34, lw: 5, fl: "daisy", fc: "#f6f2ea", disc: "#e8d070", fs: 14, rays: 18, n: 5, h: 150 }],
  [/desert broom|desert baccharis/i, { form: "herb", lc: "#6a8a3a", lt: "linear", ll: 12, lw: 3, sl: 8, fl: "puff", fc: "#f2eee4", n: 9, h: 220, sp: 160, basal: 0, stc: "#5a7a34" }],
  [/^common yarrow/i, { form: "herb", lc: "#6a9a4a", lt: "fern", ll: 34, lw: 6, fl: "umbel", fc: "#f4f2ea", n: 4, h: 190 }],
  [/western ragweed|bursage/i, { form: "herb", lc: "#7a9a5a", lt: "fern", ll: 30, lw: 6, fl: "plume", fc: "#9aa86a", n: 5, h: 170 }],
  [/willow baccharis/i, { form: "shrub", lc: "#6a9450", lt: "lance", ll: 24, lw: 5, bark: "#7a6a50", fl: "puff", fc: "#efe8d8", fs: 2.6, fn: 5, h: 220 }],
  [/cudweed/i, { form: "herb", lc: "#a8b098", lt: "lance", ll: 24, lw: 5, fl: "button", fc: "#f2eee0", fs: 4.5, n: 5, h: 150 }],
  [/tarragon/i, { form: "herb", lc: "#6a9a4a", lt: "linear", ll: 28, lw: 4, fl: "plume", fc: "#c8c890", n: 5, h: 200 }],
  [/western goldenrod/i, { form: "herb", lc: "#6a9a4a", lt: "linear", ll: 26, lw: 4, fl: "umbel", fc: "#f0c830", n: 5, h: 190 }],
  [/goldenrod/i, { form: "herb", lc: "#7a9a5a", lt: "lance", ll: 26, lw: 6, fl: "plume", fc: "#f0c830", n: 5, h: 210 }],
  [/horseweed/i, { form: "herb", lc: "#7a9a4a", lt: "linear", ll: 20, lw: 4, sl: 8, fl: "plume", fc: "#f0ece0", n: 2, h: 280, sp: 40 }],
  [/tidy tips/i, { form: "herb", lc: "#7a9a5a", lt: "linear", ll: 26, lw: 4, fl: "daisy", fc: "#f0c830", tip: "#f6f4ee", disc: "#e0b030", fs: 15, n: 6, h: 130 }],
  [/marsh fleabane/i, { form: "herb", lc: "#6a9a4a", lt: "oval", ll: 28, lw: 10, fl: "umbel", fc: "#c878a8", n: 4, h: 180 }],
  [/golden yarrow/i, { form: "herb", lc: "#9aa890", lt: "fern", ll: 26, lw: 5, fl: "umbel", fc: "#f0b820", fs: 4, n: 6, h: 160 }],
  [/clustered tarweed/i, { form: "herb", lc: "#7a9a4a", lt: "linear", ll: 24, lw: 4, fl: "button", fc: "#f0c030", n: 6, h: 140 }],
  [/goldfields/i, { form: "herb", lc: "#7a9a4a", lt: "linear", ll: 18, lw: 3, fl: "daisy", fc: "#f2c020", disc: "#e8a820", fs: 9, n: 9, h: 90, sp: 140 }],
  // oaks
  [/coast live oak/i, { form: "tree", shape: "spread", lc: "#4a6a34", lt: "holly", ll: 16, lw: 8, bark: "#5a4a3a", barkPat: "plates", fr: "acorn", frn: 4, acL: 14, h: 300, w: 360 }],
  [/valley oak/i, { form: "tree", shape: "weep", lc: "#6a8a44", lt: "lobed", ll: 20, lw: 8, bark: "#6a5a4a", barkPat: "plates", fr: "acorn", frn: 4, acL: 18, h: 320, w: 360 }],
  [/scrub oak/i, { form: "shrub", lc: "#6a7a50", lt: "holly", ll: 14, lw: 7, bark: "#6a5a48", fr: "acorn", frn: 3, h: 220 }],
  [/interior live oak/i, { form: "tree", shape: "round", lc: "#4a6a3a", lt: "oval", ll: 15, lw: 6, bark: "#4a4038", barkPat: "plates", fr: "acorn", frn: 3, acL: 16, h: 300, w: 300 }],
  [/toyon/i, { form: "shrub", lc: "#4a6a34", lt: "toothed", ll: 24, lw: 8, bark: "#6a5a48", fr: "berries", frc: "#d0302a", frn: 4, bn: 8, h: 250 }],
  [/hollyleaf cherry/i, { form: "shrub", lc: "#3e6a34", lt: "holly", ll: 20, lw: 9, bark: "#5a4a3a", fr: "berries", frc: "#6a1a2a", bn: 4, br: 5.5, frn: 4, h: 250 }],
  [/california buckwheat/i, { form: "herb", lc: "#6a7a50", lt: "linear", ll: 12, lw: 3, basal: 14, bl: 16, sl: 3, fl: "pom", fc: "#f2e8e4", n: 7, h: 130, sp: 150, stc: "#7a6a54" }],
  [/slender woolly buckwheat/i, { form: "herb", lc: "#a8b098", lt: "oval", ll: 14, lw: 5, sl: 1, fl: "pom", fc: "#f0e0e0", fs: 2.2, n: 5, h: 110 }],
  [/long-stemmed buckwheat/i, { form: "herb", lc: "#a8b098", lt: "oval", ll: 20, lw: 8, sl: 0, fl: "pom", fc: "#f0e0e4", fs: 2.2, n: 5, h: 220, sp: 90, stc: "#a8b098" }],
  [/catherine/i, { form: "shrub", lc: "#8a9a74", lt: "oval", ll: 18, lw: 7, bark: "#7a6a54", fl: "umbel", fc: "#f2e4e4", fs: 3, fn: 4, h: 220 }],
  [/elderberry/i, { form: "tree", shape: "round", stems: 3, tw: 12, lc: "#6a9444", lt: "pinnate", ll: 34, lw: 8, bark: "#7a6a54", fl: "umbel", fc: "#f2ecc8", fn: 3, fr: "berries", frc: "#4a6a9a", bloom: "rgba(220,230,240,.4)", bn: 10, br: 3.2, frn: 3, h: 280, w: 300 }],
  [/sacred datura/i, { form: "herb", lc: "#6a8a5a", lt: "oval", ll: 44, lw: 18, fl: "trumpet", fc: "#f6f4f0", fc2: "#c8b0e0", fs: 18, n: 4, h: 140, sp: 180, sl: 2 }],
  [/greenspot nightshade/i, { form: "herb", lc: "#4a7a3a", lt: "oval", ll: 26, lw: 10, fl: "star", fc: "#f6f4ee", fc2: "#f0c020", eye: "rgba(90,140,70,.6)", fs: 10, n: 6, h: 160, fr2: "#2a2a2a" }],
  [/purple nightshade/i, { form: "herb", lc: "#6a8a5a", lt: "oval", ll: 22, lw: 9, fl: "star", fc: "#8a5ac8", fc2: "#f0c020", fs: 11, n: 6, h: 140 }],
  [/golden currant/i, { form: "shrub", lc: "#6a9a4a", lt: "palmate", ll: 18, lw: 9, bark: "#7a6a54", fl: "tube", fc: "#f0c830", fn: 4, fr: "berries", frc: "#d86a2a", bn: 4, frn: 2, h: 200 }],
  [/arroyo lupine/i, { form: "herb", lc: "#6a8a5a", lt: "palmlet", ll: 30, lw: 18, fl: "spike", fc: "#6a6ad8", fc2: "#f6f4ee", fn: 9, n: 4, h: 180 }],
  [/longleaf bush lupine/i, { form: "shrub", lc: "#7a9a7a", lt: "palmlet", ll: 26, lw: 16, bark: "#7a6a54", fl: "candle", fc: "#7a6ad0", fn: 4, h: 200 }],
  [/miniature lupine/i, { form: "herb", lc: "#6a8a5a", lt: "palmlet", ll: 20, lw: 12, fl: "spike", fc: "#5a6ad8", fc2: "#f6f4ee", fn: 5, fs: 5, n: 5, h: 90 }],
  [/deerweed/i, { form: "herb", lc: "#5a8a3a", lt: "trifol", ll: 14, lw: 8, sl: 6, fl: "spike", fk: "pea", fc: "#f0b020", fc2: "#e8702a", fn: 5, fs: 5, fgap: 14, n: 8, h: 180, sp: 150 }],
  [/spanish clover/i, { form: "herb", lc: "#6a9a4a", lt: "trifol", ll: 14, lw: 8, sl: 4, fl: "cup", fc: "#f2d8d8", fs: 6, n: 7, h: 80, sp: 160 }],
  [/milkvetch/i, { form: "herb", lc: "#7a9a6a", lt: "pinnate", ll: 34, lw: 6, fl: "spike", fc: "#f0ead0", fn: 6, n: 5, h: 150 }],
  [/laurel sumac/i, { form: "shrub", lc: "#5a8a3a", lt: "lance", ll: 34, lw: 9, bark: "#6a5a48", fl: "puff", fc: "#f2eee0", fs: 2.2, fn: 5, h: 260, under: "rgba(200,60,50,.25)" }],
  [/sugar bush/i, { form: "shrub", lc: "#4a6a3a", lt: "oval", ll: 24, lw: 10, bark: "#7a5a48", fl: "puff", fc: "#f0c8d0", fs: 2.8, fn: 5, h: 240 }],
  [/california poppy/i, { form: "herb", lc: "#8aa890", lt: "fern", ll: 30, lw: 5, fl: "cup", fc: "#f08a20", fc2: "#f0b020", fs: 16, n: 5, h: 110 }],
  [/narrowleaf milkweed/i, { form: "herb", lc: "#7a9a5a", lt: "linear", ll: 34, lw: 4, sl: 6, la: 1.2, fl: "milkweed", fc: "#f0e0e8", fc2: "#c89ab0", n: 3, h: 180, pod: "#8aa060" }],
  [/woollypod milkweed/i, { form: "herb", lc: "#a8b4a0", lt: "oval", ll: 34, lw: 14, sl: 3, fl: "milkweed", fc: "#e8c8c8", fc2: "#f2ece0", n: 3, h: 150, pod: "#c8ccc0" }],
  // willows, cottonwoods
  [/arroyo willow/i, { form: "tree", shape: "tall", stems: 3, tw: 12, lc: "#7a9a5a", lt: "lance", ll: 24, lw: 5, under: "rgba(230,236,226,.5)", bark: "#6a5a48", fl: "catkin", fc: "#e8d870", fn: 3, h: 290, w: 260 }],
  [/narrowleaf willow/i, { form: "shrub", lc: "#8aa070", lt: "linear", ll: 26, lw: 3, bump: 7, bark: "#7a6a54", fl: "catkin", fc: "#e0d890", fn: 3, h: 240 }],
  [/goodding's willow|pacific willow|red willow/i, { form: "tree", shape: "weep", lc: "#6a9444", lt: "lance", ll: 28, lw: 5, bark: "#5a4a3a", barkPat: "plates", fl: "catkin", fc: "#e8d870", fn: 2, h: 300, w: 320 }],
  [/fr.mont cottonwood/i, { form: "tree", shape: "spread", lc: "#7aa840", lt: "heart", ll: 20, lw: 12, bark: "#8a7a6a", barkPat: "plates", fr: "fluff", frn: 4, h: 330, w: 360 }],
  [/black cottonwood/i, { form: "tree", shape: "tall", lc: "#4a7a34", lt: "heart", ll: 20, lw: 11, under: "rgba(230,230,210,.5)", bark: "#7a7a72", barkPat: "plates", fr: "fluff", frn: 3, h: 340, w: 240 }],
  [/sycamore/i, { form: "tree", shape: "spread", lc: "#7aa04a", lt: "palmate", ll: 24, lw: 14, bark: "#d8d0bc", barkPat: "mottle", fr: "ball", frc: "#8a7048", frn: 3, h: 320, w: 340 }],
  [/black walnut/i, { form: "tree", shape: "round", stems: 3, tw: 14, lc: "#6a9a44", lt: "pinnate", ll: 34, lw: 8, bark: "#4a3a30", barkPat: "plates", fr: "nut", frc: "#7aa040", br: 8, frn: 3, h: 280, w: 320 }],
  // sages
  [/black sage/i, { form: "herb", lc: "#4a6a3a", lt: "lance", ll: 22, lw: 5, fl: "whorl", fc: "#c8d0f0", fn: 6, fgap: 10, n: 5, h: 170 }],
  [/hummingbird sage/i, { form: "herb", lc: "#6a9a4a", lt: "heart", ll: 40, lw: 16, basal: 8, sl: 1, fl: "whorl", fc: "#c83a7a", fn: 6, fgap: 12, n: 3, h: 150 }],
  [/purple sage/i, { form: "herb", lc: "#9aa890", lt: "oval", ll: 20, lw: 7, fl: "whorl", fc: "#8a5ac8", fn: 6, fgap: 10, n: 6, h: 160 }],
  [/white sage/i, { form: "herb", lc: "#c8d0c0", lt: "lance", ll: 34, lw: 8, basal: 10, sl: 2, fl: "spike", fk: "lip", fc: "#e8e0f0", fn: 9, fs: 6, n: 4, h: 230, stc: "#b8c0b0" }],
  [/chia/i, { form: "herb", lc: "#6a9a4a", lt: "fern", ll: 30, lw: 6, sl: 1, fl: "whorl", fc: "#5a6ad0", fn: 6, fgap: 14, n: 4, h: 150 }],
  // evening primroses
  [/elegant clarkia/i, { form: "herb", lc: "#7a8a5a", lt: "lance", ll: 22, lw: 5, fl: "cup", fc: "#d84a98", petals: 4, fs: 13, n: 5, h: 170, stc: "#8a5a5a" }],
  [/evening primrose/i, { form: "herb", lc: "#6a9a4a", lt: "lance", ll: 28, lw: 7, fl: "cup", fc: "#f2d830", petals: 4, fs: 18, n: 3, h: 230 }],
  [/california fuchsia/i, { form: "herb", lc: "#9aa890", lt: "linear", ll: 18, lw: 4, sl: 6, fl: "trumpet", fc: "#e0302a", tilt: -1.1, fs: 9, n: 7, h: 120, sp: 160 }],
  [/willowherb/i, { form: "herb", lc: "#7a9a5a", lt: "linear", ll: 22, lw: 4, fl: "cup", fc: "#e8a0c0", fs: 6, n: 6, h: 170 }],
  [/buffalo gourd/i, { form: "vine", lc: "#8aa070", lt: "heart", ll: 34, lw: 16, fl: "trumpet", fc: "#f2c020", fs: 12, fr: "gourd", frc: "#8aa048" }],
  [/chilicothe|wild cucumber/i, { form: "vine", lc: "#6a9a44", lt: "palmate", ll: 30, lw: 16, tendril: 1, fl: "star", fc: "#f2f0e4", fs: 6, fr: "spiny", frc: "#7aa848" }],
  [/vervain/i, { form: "herb", lc: "#6a8a4a", lt: "toothed", ll: 26, lw: 7, fl: "spike", fk: "cup", fc: "#8a6ac8", fn: 7, fs: 4, fgap: 7, n: 5, h: 170 }],
  [/bushmallow/i, { form: "shrub", lc: "#9aa890", lt: "round", ll: 16, lw: 9, bark: "#7a6a54", fl: "cup", fc: "#e8a0b8", fs: 8, fn: 5, h: 230 }],
  [/globemallow/i, { form: "herb", lc: "#a8b098", lt: "palmate", ll: 18, lw: 10, fl: "spike", fk: "cup", fc: "#f08a40", fn: 5, fs: 7, fgap: 14, n: 5, h: 170 }],
  [/alkali mallow/i, { form: "herb", lc: "#a8b098", lt: "round", ll: 14, lw: 8, fl: "cup", fc: "#f2e4ec", fs: 8, n: 7, h: 70, sp: 170 }],
  [/flannelbush/i, { form: "shrub", lc: "#6a8a4a", lt: "palmate", ll: 16, lw: 9, bark: "#5a4a3a", fl: "cup", fc: "#f2c020", fs: 13, fn: 6, h: 260 }],
  // borages
  [/lacy phacelia|distant phacelia|branching phacelia/i, { form: "herb", lc: "#6a9a4a", lt: "fern", ll: 28, lw: 6, fl: "coil", fc: "#9a8ae0", n: 5, h: 150 }],
  [/hubby|caterpillar scorpionweed/i, { form: "herb", lc: "#7a9a6a", lt: "fern", ll: 26, lw: 6, fl: "coil", fc: "#f0ecf2", n: 5, h: 130 }],
  [/sticky phacelia/i, { form: "herb", lc: "#6a8a4a", lt: "oval", ll: 24, lw: 9, fl: "coil", fc: "#7a4ac8", n: 5, h: 140 }],
  [/large-flowered phacelia/i, { form: "herb", lc: "#6a9a4a", lt: "oval", ll: 24, lw: 10, fl: "bell", fc: "#8a5ad0", fs: 9, n: 5, h: 130 }],
  [/fiddleneck/i, { form: "herb", lc: "#7a9a4a", lt: "lance", ll: 26, lw: 5, fl: "coil", fc: "#f0a020", fs: 5, n: 5, h: 150 }],
  [/fiesta flower/i, { form: "herb", lc: "#6a9a4a", lt: "lobed", ll: 24, lw: 10, fl: "star", fc: "#9a90e8", fc2: "#f6f4ee", fs: 9, n: 6, h: 100, sp: 170 }],
  [/desert bluebells/i, { form: "herb", lc: "#6a8a4a", lt: "oval", ll: 24, lw: 10, fl: "bell", fc: "#3a4ad0", fs: 8, n: 5, h: 110 }],
  [/yerba santa/i, { form: "shrub", lc: "#6a8a4a", lt: "toothed", ll: 28, lw: 7, bark: "#6a5a48", fl: "puff", fc: "#c8b0e8", fs: 3, fn: 5, h: 210 }],
  // sedges, cattails, rush
  [/flatsedge/i, { form: "sedge", kind: "flat", lc: "#6a9a3a", spc: "#a8823a", h: 220 }],
  [/bulrush/i, { form: "sedge", kind: "bulrush", lc: "#5a8a3a", spc: "#7a5a32", h: 300 }],
  [/sea clubrush/i, { form: "sedge", kind: "bulrush", bract: 1, lc: "#6a9a3a", spc: "#6a4a2a", h: 200 }],
  [/field sedge/i, { form: "sedge", kind: "sedge", lc: "#6a8a3a", spc: "#6a4a2a", h: 160 }],
  [/spikerush/i, { form: "sedge", kind: "spikerush", lc: "#5a9a3a", spc: "#7a5a32", h: 170 }],
  [/southern cattail/i, { form: "sedge", kind: "cattail", lc: "#6a9a44", gap: 14, h: 320 }],
  [/broadleaf cattail/i, { form: "sedge", kind: "cattail", lc: "#5a8a3a", h: 300 }],
  [/spreading rush/i, { form: "sedge", kind: "rush", lc: "#5a8a3a", spc: "#8a6a3a", h: 180 }],
  // grasses
  [/giant wild rye/i, { form: "grass", inf: "spike", lc: "#7a9a8a", spc: "#a8b098", h: 300, w: 110, nc: 5 }],
  [/creeping wild rye/i, { form: "grass", inf: "spike", lc: "#8aa090", spc: "#a8b098", h: 220, nc: 4 }],
  [/blue wild rye/i, { form: "grass", inf: "spike", awn: .5, lc: "#7a9a8a", spc: "#9aa890", h: 240, nc: 4 }],
  [/deergrass/i, { form: "grass", inf: "deer", lc: "#8a9a6a", spc: "#b8a87a", h: 250, w: 110, nb: 18, nc: 9, nod: 0 }],
  [/sprangletop|scratch grass/i, { form: "grass", inf: "panicle", lc: "#7a9a5a", spc: "#a88aa8", h: 220, nc: 4 }],
  [/bluegrass/i, { form: "grass", inf: "panicle", lc: "#7a9a5a", spc: "#a0a878", h: 190, nc: 5 }],
  [/melicgrass/i, { form: "grass", inf: "melic", lc: "#7c9a56", spc: "#c8c8a8", tipc: "rgba(150,110,140,.6)", h: 190, nc: 4 }],
  [/needlegrass|needle grass/i, { form: "grass", inf: "needle", lc: "#7c9a56", spc: "#9a6a8a", awnc: "#b8a070", h: 200, nc: 5 }],
  // others
  [/monkeyflower/i, { form: "herb", lc: "#4a6a34", lt: "linear", ll: 22, lw: 5, sl: 6, fl: "trumpet", fc: "#e8602a", throat: "#f08a40", fs: 12, n: 6, h: 170, stc: "#6a5a40" }],
  [/bluehead gilia/i, { form: "herb", lc: "#6a9a4a", lt: "fern", ll: 24, lw: 5, fl: "pom", fc: "#8a9ae0", fs: 2.6, n: 5, h: 150 }],
  [/bird's-eye gilia/i, { form: "herb", lc: "#6a9a4a", lt: "fern", ll: 20, lw: 4, fl: "cup", fc: "#8a8ae0", eye: "rgba(40,30,60,.7)", fc2: "#f0d040", fs: 9, petals: 5, n: 7, h: 110 }],
  [/box elder/i, { form: "tree", shape: "round", lc: "#6a9a44", lt: "trifol", ll: 34, lw: 16, bark: "#7a7060", fr: "samara", frc: "#c8b070", frn: 3, h: 290, w: 300 }],
  [/california buckeye/i, { form: "tree", shape: "dome", stems: 4, tw: 12, lc: "#5a8a3a", lt: "palmlet", ll: 40, lw: 26, bark: "#b8b0a0", fl: "candle", fc: "#f2eee4", fn: 4, h: 260, w: 340 }],
  [/bigleaf maple/i, { form: "tree", shape: "round", lc: "#6aa040", lt: "palmate", ll: 32, lw: 18, bark: "#6a6050", barkPat: "plates", fr: "samara", frc: "#c8b070", frn: 3, h: 320, w: 320 }],
  [/arrowhead/i, { form: "aquatic", kind: "arrow", lc: "#5a8a3a" }],
  [/yerba mansa/i, { form: "aquatic", kind: "mansa", lc: "#6a9a4a" }],
  [/morning glory/i, { form: "vine", lc: "#6a9a4a", lt: "arrow", ll: 30, lw: 12, fl: "trumpet", fc: "#f6f0f0", fc2: "#e8b8d0", throat: "#f8f2f4", fs: 12 }],
  [/redberry/i, { form: "shrub", lc: "#4a6a34", lt: "holly", ll: 14, lw: 7, bark: "#6a5a48", fr: "berries", frc: "#d0302a", bn: 5, frn: 4, h: 200 }],
  [/bigpod ceanothus|greenbark ceanothus|chaparral whitethorn/i, { form: "shrub", lc: "#5a7a4a", lt: "oval", ll: 14, lw: 6, bark: "#6a7a6a", fl: "puff", fc: "#f2f2f0", fs: 2.6, fn: 7, h: 230 }],
  [/hoaryleaf ceanothus/i, { form: "shrub", lc: "#8a9a8a", lt: "oval", ll: 14, lw: 6, bark: "#6a6a60", fl: "puff", fc: "#b8c8f0", fs: 2.6, fn: 7, h: 220 }],
  [/coffeeberry/i, { form: "shrub", lc: "#4a7a3a", lt: "oval", ll: 22, lw: 8, bark: "#6a5a48", fr: "berries", frc: "#3a1a1a", bn: 5, br: 4.5, frn: 4, h: 230 }],
  [/showy penstemon/i, { form: "herb", lc: "#7a9a8a", lt: "lance", ll: 28, lw: 8, fl: "spike", fk: "tube", fc: "#8a5ad0", fn: 7, fs: 8, fgap: 11, n: 4, h: 200 }],
  [/scarlet bugler/i, { form: "herb", lc: "#7a9a8a", lt: "lance", ll: 26, lw: 7, fl: "spike", fk: "tube", fc: "#d82a2a", fn: 7, fs: 8, fgap: 12, n: 4, h: 210 }],
  [/ponderosa/i, { form: "tree", shape: "pine", bole: .42, lc: "#4a6a34", lt: "needle", ll: 26, lw: 3, bump: 7, bark: "#b8784a", barkPat: "plates", fr: "cone", frc: "#8a6a3a", coneR: 8, frn: 1, h: 340, w: 230, tw: 20 }],
  [/knobcone/i, { form: "tree", shape: "pine", bole: .3, lc: "#5a7a44", lt: "needle", ll: 22, lw: 3, bump: 7, bark: "#7a6a5a", fr: "cone", frc: "#9a7a4a", coneR: 7, frn: 2, h: 300, w: 220, tw: 16 }],
  [/owl's-clover/i, { form: "herb", lc: "#7a8a5a", lt: "linear", ll: 20, lw: 4, fl: "spike", fk: "tube", fc: "#c83a98", fn: 7, fs: 6, fgap: 7, n: 6, h: 110 }],
  [/white alder/i, { form: "tree", shape: "tall", lc: "#4a7a34", lt: "toothed", ll: 20, lw: 9, bark: "#a8a8a0", fl: "catkin", fc: "#a88a5a", fn: 2, fr: "cone", frc: "#6a4a2a", coneR: 4, frn: 3, h: 330, w: 240 }],
  [/incense-cedar/i, { form: "conifer", shape: "column", lc: "#4a7a34", lt: "scale", ll: 16, lw: 8, bump: 7, bark: "#9a5a3a", barkPat: "plates", h: 340, w: 170, tiers: 8 }],
  [/california juniper/i, { form: "conifer", shape: "column", lc: "#7a8a6a", lt: "scale", ll: 12, lw: 7, bump: 6, bark: "#8a7a6a", tw: 14, fr: "berries", frc: "#c8d0e0", bn: 6, br: 3.6, frn: 3, h: 230, w: 190, tiers: 5 }],
  [/wild grape/i, { form: "vine", lc: "#6a9a40", lt: "palmate", ll: 30, lw: 16, tendril: 1, fr: "grapes", frc: "#4a2a5a" }],
  [/pricklypear/i, { form: "cactus" }],
  [/manzanita/i, { form: "shrub", lc: "#8a9a7a", lt: "oval", ll: 16, lw: 8, bark: "#8a3a22", fl: "urn", fc: "#f4e4e4", fn: 4, fr: "berries", frc: "#c8804a", bn: 5, frn: 2, h: 230, stems: 4, tw: 10 }],
];
function recipe(p) { for (const [re, o] of RX) if (re.test(p.n)) return o; return { form: "herb", lc: G.green, lt: "lance", ll: 24, lw: 7, fl: "cup", fc: "#f2d24a", n: 5, h: 150 } }
PL.plantRecipe = recipe;
PL.plant = function (x, p, rec) {
  const s = Object.assign({ lc: G.green, lt: "oval", ll: 18, lw: 7, bark: "#6a5240" }, recipe(p));
  A.ground(x, CX, GYP + 2, 150, 12, .28);
  x.save(); const clip = new Path2D(); clip.rect(-2000, -3000, 5000, 3000 + GYP + 5); x.clip(clip); // nothing grows below the ground line
  switch (s.form) {
    case "tree": case "shrub": woody(x, s); break;
    case "conifer": conifer(x, s); break;
    case "grass": grass(x, s); break;
    case "sedge": sedge(x, s); break;
    case "cactus": cactus(x, s); break;
    case "vine": vine(x, s); break;
    case "aquatic": aquatic(x, s); break;
    default: herb(x, s);
  }
  x.restore();
  if (p.holiday) { for (let i = 0; i < 14; i++) berry(x, CX - 120 + R() * 240, GYP - 60 - R() * 200, 6, "#d8262e") }
};
/* ---------------- eggs: a smooth egg in the species' colours, three-tone shaded, with its own pattern ---------------- */
PL.egg = function (x, sp, els) {
  const c0 = (els[0] && els[0].c) || "#9a8a6a", c1 = (els[1] && els[1].c) || null;
  const egg = new Path2D("M 256 96 C 330 96, 372 220, 366 300 C 360 372, 314 410, 256 410 C 198 410, 152 372, 146 300 C 140 220, 182 96, 256 96 Z");
  A.ground(x, 256, 410, 120, 14, .3);
  A.shade(x, egg, T(lt(c0, .12), { l: .3, d: .26 }), { light: [10, 14], shadow: [-12, -16], inside: k => {
    const r = sp.r || 0; const pc = c1 || dk(c0, .3);
    // speckles and blotches like a real egg
    for (let i = 0; i < 30; i++) { k.fillStyle = rgba(i % 3 ? pc : dk(c0, .4), .5 + R() * .3); k.beginPath(); k.ellipse(170 + R() * 180, 120 + R() * 270, 3 + R() * (i % 5 ? 6 : 14), 2 + R() * (i % 5 ? 4 : 9), R() * 3, 0, TAU); k.fill() }
    if (c1) { k.fillStyle = rgba(c1, .85); k.beginPath(); k.moveTo(140, 262); for (let q = 140; q <= 372; q += 12) k.lineTo(q, 262 + Math.sin(q / 14) * 7); for (let q = 372; q >= 140; q -= 12) k.lineTo(q, 284 + Math.sin(q / 14 + 1) * 7); k.fill() }
    if (r >= 3) { k.strokeStyle = r >= 4 ? "rgba(255,226,122,.9)" : "rgba(255,255,255,.8)"; k.lineWidth = 5; for (let j = 0; j < 3; j++) { k.beginPath(); const y = 170 + j * 70; k.moveTo(140, y); for (let q = 140; q <= 372; q += 12) k.lineTo(q, y + Math.sin(q / 16 + j) * 7); k.stroke() } }
    k.fillStyle = "rgba(255,255,255,.45)"; k.beginPath(); k.ellipse(300, 170, 22, 40, -.4, 0, TAU); k.fill();
  } });
};
})();
/* Native Isle art: recipes. Each group (genus or family) gets a body plan and a palette true to its real
   members; species-level overrides (matched by name) refine colors and markings. */
(function () {
"use strict";
const A = window.NIA3;
A.GROUPS = {
  /* ---- Orthoptera ---- */
  Acrididae: { plan: "orth", c: "#9e8f62", wing: "#988a5e", abd: "#a29466", belly: "#c4b68c", pro: "#978858", head: "#a2936a", femur: "#a6986a", tibia: "#9c8460", leg: "#998b60", eye: "#5a4228", knee: "#5e5038" },
  Melanoplus: { plan: "orth", c: "#8f8a5a", wing: "#8a8052", abd: "#a39a62", belly: "#d2c47c", pro: "#857e50", head: "#958e5e", femur: "#9c9462", tibia: "#b0563a", leg: "#8f875a", eye: "#4a3a28", knee: "#3e3828", femBands: "rgba(50,40,28,.45)", faceStripe: "rgba(40,34,24,.35)" },
  Trimerotropis: { plan: "orth", c: "#a8a08c", wing: "#a69c86", abd: "#aea692", belly: "#cfc8b4", pro: "#9e9682", head: "#aaa28e", femur: "#b2aa96", tibia: "#c4b898", leg: "#a49c88", eye: "#4a4034", knee: "#4e463a", wingBand: "rgba(70,62,50,.45)", femBands: "rgba(60,54,44,.45)" },
  Tettigoniidae: { plan: "orth", kind: "katydid", c: "#7da352", wing: "#86ad5a", abd: "#8fb562", belly: "#c4d898", pro: "#78a04e", head: "#8ab25c", femur: "#86ac58", tibia: "#7a9e50", leg: "#80a654", eye: "#8a6a3a", knee: "#5f7f3a", mottle: false },
  Oecanthidae: { plan: "orth", kind: "tree", c: "#c8dca0", wing: "#e0ecc8", abd: "#c0d696", belly: "#dfeac0", pro: "#bcd292", head: "#c6daa0", femur: "#c6daa0", tibia: "#bcd096", leg: "#bed494", eye: "#7a8a4a", knee: "#9ab070", ovi: false },
  Rhaphidophoridae: { plan: "orth", kind: "camel", c: "#a07a52", abd: "#a88258", belly: "#d4b890", pro: "#9a744c", head: "#a88258", femur: "#b08a5e", tibia: "#9a744c", leg: "#a07a52", eye: "#2a2018", knee: "#6a4a30", band: "rgba(80,52,30,.5)" },
  /* ---- Beetles ---- */
  Buprestidae: { plan: "beetle", shape: "bullet", c: "#2f4a3a", pat: "metal", metal: "#7ad0a0", metal2: "#30204a", gloss: .8, eyeR: 10, eye: "#3a3a2a", ant: "short" },
  Cantharidae: { plan: "beetle", shape: "soft", c: "#6a4a32", pro: "#d8a050", head: "#3a2a20", gloss: .15, leg: "#3a2a20", proPat: "spots", pc: "#3a2a20" },
  Carabidae: { plan: "beetle", shape: "ground", c: "#1c1a1e", gloss: .75, pat: "ribs", jaws: 1, legK: 1.25 },
  Cerambycidae: { plan: "beetle", shape: "long", c: "#2a2420", ant: "long", gloss: .4, pat: "bands", pc: "#e8c84a", bands: [.2, .55], bw: 14 },
  Chrysomelidae: { plan: "beetle", shape: "dome", c: "#d8c048", pro: "#d8c048", head: "#2a2420", leg: "#2a2420", gloss: .55, pat: "stripes", pc: "#1e1c1a", stripes: [.4, .78], el: [232, 410, 232, 62, 18] },
  Coccinellidae: { plan: "beetle", shape: "dome", c: "#d8361e", pro: "#1c1a1c", head: "#1c1a1c", leg: "#1c1a1c", gloss: .8, pat: "spots", pc: "#161416", ns: 5, sr: 10, proPat: "rim", proC2: "#f2ece0" },
  Curculionidae: { plan: "beetle", shape: "weevil", c: "#5a4a3a", gloss: .2, pat: "speck", snout: 46, ant: "elbow", legW: 8 },
  Elateridae: { plan: "beetle", shape: "long", c: "#3a2a20", gloss: .4, pat: "ribs", ant: "std", legK: .8 },
  Lampyridae: { plan: "beetle", shape: "flat", c: "#1e1c20", pro: "#e88a70", proPat: "shield", proC2: "#1e1c20", gloss: .3, glow: "#f6e27a", head: "#1e1c20" },
  Meloidae: { plan: "beetle", shape: "soft", c: "#1c1a20", head: "#c83a2a", pro: "#1c1a20", gloss: .35, legK: 1.2 },
  Pleocomidae: { plan: "beetle", shape: "stout", c: "#3a2416", gloss: .45, ant: "lamellate", pat: "hair", hairC: "#c89a6a", legHair: "rgba(200,160,110,.8)", digger: 1 },
  Scarabaeidae: { plan: "beetle", shape: "stout", c: "#5a8a3a", gloss: .7, ant: "lamellate", digger: 1 },
  Staphylinidae: { plan: "beetle", shape: "rove", c: "#1c1a1c", gloss: .5, jaws: 1 },
  Tenebrionidae: { plan: "beetle", shape: "ground", c: "#1a181a", gloss: .45, legK: 1.3, headstand: 1, el: [262, 470, 222, 56, 26] },
  Zopheridae: { plan: "beetle", shape: "stout", c: "#2a2a2c", gloss: .1, pat: "bumps", legK: .9 },
};
A.SPEC = [
  /* grasshoppers */
  [/painted meadow/i, { c: "#6a9a3a", abd: "#7aa040", belly: "#d8c84a", pro: "#e0a83a", head: "#6a9a3a", femur: "#7aa048", tibia: "#e0682a", leg: "#6a9a3a", wing: "#5e8a38", knee: "#2a2a20", femBands: "rgba(30,30,20,.4)" }],
  [/gray bird/i, { c: "#8c8068", wing: "#8a7c62", femur: "#958a70", tibia: "#b06a4a", pro: "#857a62", head: "#91866c", proStripe: "#d8c8a0" }],
  [/blue-winged/i, { c: "#98907a", wing: "#9a927c", tibia: "#7a8aa8", femBands: "rgba(50,50,50,.4)", wingBand: "rgba(60,56,48,.4)" }],
  [/graceful/i, { c: "#a8a06a", wing: "#b0a46c", pro: "#a09660", stripe: "rgba(255,240,200,.35)" }],
  [/trailside/i, { c: "#7e7a60", wing: "#7a745a", pro: "#76705a", head: "#827c62", femur: "#8a846a", proStripe: "#c8bd94" }],
  [/devastating/i, { c: "#8a7e5a" }], [/migratory/i, { c: "#867e58", tibia: "#a8603a" }], [/sagebrush/i, { gk: "Melanoplus", c: "#8a8a7a", wing: "#8a8a78", femur: "#969686", tibia: "#8a8a7a" }],
  [/pallid-winged/i, { c: "#b0a890" }], [/fontana/i, { c: "#9c9480" }], [/caerulean/i, { c: "#a29a88", tibia: "#a8b0b8" }],
  [/anglewing/i, { c: "#74a048", wing: "#7eac50", el: null }], [/conehead/i, { c: "#8aa85a", head: "#8aa85a" }], [/chaparral katydid/i, { c: "#8a7a5a", wing: "#8e7e5c", abd: "#9a8a66", pro: "#86764e", head: "#92825e", femur: "#958560", tibia: "#86764e", leg: "#8a7a56", belly: "#c4b490", ovi: true }],
  [/camel cricket|gammarotettix|pristoceuthophilus/i, {}],
  /* beetles */
  [/acmaeodera/i, { c: "#2a2a30", pat: "metal spots", pc: "#e8c84a", ns: 6, sr: 6 }], [/agrilus/i, { c: "#2a3a5a", metal: "#5a8ae0", pat: "metal spots", pc: "#f2ece0", ns: 4, sr: 5 }],
  [/dicerca/i, { c: "#3a3a30", metal: "#c0a060", pat: "metal ribs" }], [/polycesta/i, { c: "#2a2a2a", pat: "metal ribs speck", pc: "rgba(220,190,90,.7)" }],
  [/brown leather wing/i, { c: "#7a5232" }], [/chaparral leatherwing/i, { c: "#3a3a3a", pro: "#e0a040" }],
  [/calosoma|caterpillar hunter/i, { c: "#1c2a22", metal: "#4aa070", pat: "metal ribs" }], [/tule beetle/i, { c: "#3a2a1a", pat: "ribs" }], [/notiobia/i, { c: "#2a1e3a", metal: "#8a5ac8", pat: "metal" }], [/bembidion/i, { c: "#3a4a3a", pat: "metal spots", pc: "#d8c890", ns: 3, sr: 5 }],
  [/elderberry borer/i, { c: "#2a3a4a", pat: "bands", pc: "#e8802a", bands: [.0], bw: 60, edge: null }], [/xylotrechus/i, { c: "#3a3030", pat: "bands", pc: "#e8d86a", bands: [.18, .42, .66], bw: 8 }], [/strophiona/i, { c: "#1e1c1a", pat: "bands", pc: "#e8c84a", bands: [.15, .4, .65], bw: 12 }], [/neandra/i, { c: "#6a3a22", pat: "" }], [/paranoplium/i, { c: "#7a5a3a", pat: "hair", hairC: "#d8c0a0" }], [/triodoclytus/i, { c: "#2a2420", pat: "bands", pc: "#f2ead2", bands: [.3, .6], bw: 8 }],
  [/striped cucumber/i, { c: "#e8c83a", pro: "#e8c83a", pat: "stripes", pc: "#1a1818", stripes: [.38, .74] }], [/banded cucumber/i, { c: "#7ab04a", pro: "#e8c83a", head: "#c83a2a", pat: "bands", pc: "#e8d84a", bands: [.0, .45, .85], bw: 18 }], [/spotted cucumber/i, { c: "#c8c040", pro: "#2a2a22", pat: "spots", pc: "#1a1a18", ns: 6, sr: 7 }],
  [/three-lined potato/i, { c: "#d8a040", pro: "#c8603a", pat: "stripes", pc: "#1a1818", stripes: [.3, .7] }], [/bronze leaf/i, { c: "#5a4a2a", pat: "metal", metal: "#c09a50", pro: "#5a4a2a" }], [/cryptocephalus/i, { c: "#8a3a1e", pro: "#8a3a1e", pat: "", gloss: .7 }],
  [/spotless lady/i, { c: "#d0402a", pat: "" }], [/ashy gray lady/i, { c: "#cfc6b6", pat: "spots", pc: "#2a2220", ns: 6, sr: 5, pro: "#cfc6b6", proPat: "spots" }], [/twenty-spotted/i, { c: "#e8e0d0", pat: "spots", pc: "#2a2220", ns: 8, sr: 6, pro: "#e8e0d0" }], [/nine-spotted/i, { c: "#e8a030", ns: 5, sr: 7 }], [/spotted pink/i, { c: "#e88a8a", ns: 6, sr: 7 }], [/painted lady beetle/i, { c: "#d8402a", pat: "stripes", pc: "#2a1a14", stripes: [.5], pw: 10 }],
  [/datura weevil/i, { c: "#3a3a3a", pat: "speck", pc: "rgba(230,220,200,.6)" }], [/acorn weevil/i, { c: "#8a6a4a", snout: 80, pat: "hair speck", hairC: "#d8c09a" }], [/tobacco stalk/i, { c: "#6a6a62", pat: "speck" }], [/lixus/i, { c: "#5a4a3a", el: [258, 486, 226, 44, 24], pat: "hair", hairC: "#e0a060" }], [/sitona/i, { c: "#8a8070", snout: 18, pat: "stripes", pc: "rgba(220,210,190,.6)", stripes: [.5] }],
  [/melanactes/i, { c: "#141214", gloss: .8 }], [/aeolus/i, { c: "#c8742a", pro: "#c8742a", pat: "bands", pc: "#1e1a18", bands: [.5], bw: 40 }], [/pasture wireworm/i, { c: "#5a4a3a" }],
  [/red-eared blister/i, { c: "#1e1e22", head: "#1e1e22", headPat: "#d8402a" }], [/nemognatha/i, { c: "#1c1c1e", pro: "#d86a2a", head: "#d86a2a" }],
  [/figeater/i, { c: "#4a8a3a", metal: "#b8e070", metal2: "#3a5a20", pat: "metal", edge: "#d8a03a", horn: 1 }], [/masked chafer/i, { c: "#c89a4a", head: "#2a1e14", gloss: .5, pat: "hair", hairC: "#f0d8a0" }], [/dusty june/i, { c: "#7a5a3a", pat: "hair", hairC: "#d8c8a8", gloss: .2 }], [/carrot beetle/i, { c: "#2a1e18", gloss: .55, pat: "ribs" }], [/ten-lined june/i, { c: "#6a4a2a", pat: "stripes", pc: "#f2ece0", stripes: [.2, .42, .64, .86], pw: 5 }],
  [/burying beetle/i, { shape: "std", el: [256, 420, 222, 48, 24], c: "#1a1a1a", pat: "", ant: "club", antC: "#e8702a", gloss: .5 }], [/platydracus/i, { c: "#3a2e28", abdBand: "rgba(230,200,120,.6)" }],
  [/woolly darkling/i, { c: "#3a3028", pat: "hair", hairC: "#d0c0a0", headstand: 0, shape: "stout" }], [/eleodes acuticauda/i, { tilt: .3 }], [/dentate stink/i, { pat: "ribs" }], [/coelocnemis/i, { headstand: 0, gloss: .3 }],
  [/diabolical ironclad/i, { c: "#1a1a1c", pat: "bumps", el: [250, 470, 222, 62, 24] }], [/wrinkled ironclad/i, { c: "#3a3030", pat: "bumps ribs" }],
];
})();
/* Native Isle art: recipes for bees, wasps, ants, flies, true bugs, hoppers, mantises, dragonflies and the small odd ones. */
(function () {
"use strict";
const A = window.NIA3;
Object.assign(A.GROUPS, {
  /* ---- bees ---- */
  Anthophora: { plan: "insect", kind: "bee", c: "#5a4a3a", th: "#7a6248", ab: "#3a3028", fuzzC: "#d8c8a8", fuzzTh: "#d8c09a", band: "rgba(230,220,200,.75)", nbands: 4, bandW: .05, eye: "#3a3a2a", face: "#e8d890", legHair: 1 },
  Apidae: { plan: "insect", kind: "bee", c: "#4a3e30", th: "#8a6a40", ab: "#3e3428", fuzzC: "#c8b48a", fuzzTh: "#c8a060", band: "rgba(220,200,150,.7)", nbands: 4, bandW: .05, eye: "#3a3a2a" },
  Diadasia: { plan: "insect", kind: "bee", c: "#6a5a44", th: "#a08860", ab: "#4a3e30", fuzzC: "#d8c8a0", fuzzTh: "#d8c090", band: "rgba(236,222,190,.85)", nbands: 4, bandW: .06, eye: "#3a3a2a", pollen: "#e8c040" },
  Halictidae: { plan: "insect", kind: "bee", over: { fuzz: 0, hd: [172, 210, 214, 22, 20], th: [204, 262, 210, 30, 26], ab: [256, 370, 224, 28, 26] }, c: "#2e2a26", gloss: .5, band: "rgba(220,210,180,.8)", nbands: 4, bandW: .045, eye: "#2a2a22" },
  Megachilidae: { plan: "insect", kind: "bee", over: { hd: [164, 212, 214, 28, 26], ab: [262, 384, 222, 32, 30], abNb: 2.6 }, c: "#2a2624", th: "#3a3430", ab: "#2a2624", fuzzC: "#9a8e80", band: "rgba(220,214,200,.8)", nbands: 4, bandW: .045, eye: "#2a2a22" },
  Bombus: { plan: "insect", kind: "bumble", c: "#1e1c1a", th: "#1e1c1a", ab: "#1e1c1a", fuzzC: "#2a2622", fuzzTh: "#2a2622", band: "#e8c840", nbands: 2, bandW: .16, collar: "#e8c840", eye: "#1a1a1a" },
  Xylocopa: { plan: "insect", kind: "bumble", over: { fuzz: 0, ab: [266, 404, 226, 40, 38] }, c: "#18161c", gloss: .75, wingC: "#3a2a4a", wingTint: "rgba(90,60,140,.35)", eye: "#141414" },
  /* ---- wasps ---- */
  Vespidae: { plan: "insect", kind: "wasp", c: "#2a2220", th: "#2a2220", ab: "#e8c030", head: "#e8c030", band: "#241e1c", nbands: 4, bandW: .08, face: "#f0d040", collar: "#e8c030", wingC: "#b08a50", eye: "#3a2a1a", leg: "#d8a830", sting: 1, gloss: .4 },
  Crabronidae: { plan: "insect", kind: "wasp", c: "#2a2624", th: "#2a2624", ab: "#2a2624", band: "#e8d050", nbands: 4, bandW: .07, face: "#e8d050", eye: "#5a7a4a", leg: "#d8c050", gloss: .35 },
  Pompilidae: { plan: "insect", kind: "wasp", over: { ab: [272, 418, 222, 30, 28], L: 96 }, c: "#1c1e2e", gloss: .7, wingC: "#c86a2a", wingTint: "rgba(220,110,40,.55)", antC: "#e08030", eye: "#141418", legK: 1.05 },
  Scoliidae: { plan: "insect", kind: "wasp", over: { waist: 6, fuzz: 1 }, c: "#1c1a1a", th: "#1c1a1a", ab: "#c03a22", band: "#e8c83a", nbands: 2, bandW: .1, wingC: "#4a3a3a", fuzzC: "#3a2a24", fuzzTh: "#3a2a24", eye: "#141414" },
  Sphecidae: { plan: "insect", kind: "thread", c: "#1e1c1c", ab: "#c86a2a", waistC: "#1e1c1c", wingC: "#b08a50", eye: "#2a2a22", gloss: .5 },
  Mutillidae: { plan: "insect", kind: "velvet", c: "#2a1e18", th: "#c84a28", ab: "#c84a28", head: "#c84a28", fuzzC: "#e8642e", fuzzTh: "#e8642e", leg: "#2a1e18", eye: "#1a1414" },
  Andricus: { plan: "insect", kind: "gall", c: "#6a3a22", th: "#5a321e", ab: "#7a4428", leg: "#a06a3a", wingC: "#e0e0e0", eye: "#2a1a10" },
  Cynipidae: { plan: "insect", kind: "gall", c: "#7a4a28", th: "#6a3e22", ab: "#8a5430", leg: "#b07a40", eye: "#2a1a10" },
  Tenthredinidae: { plan: "insect", kind: "sawfly", c: "#2a2420", ab: "#d8a030", leg: "#e0c070", face: "#e8e0c0", wingC: "#a09070", eye: "#1a1a1a" },
  Formicidae: { plan: "insect", kind: "ant", c: "#3a2418", gloss: .55, eye: "#141010" },
  Isoptera: { plan: "insect", kind: "termite", c: "#d8c0a0", head: "#a8683a", gloss: .2, eye: "#3a2a1a" },
  /* ---- flies ---- */
  Asilidae: { plan: "insect", kind: "robber", c: "#4a4034", th: "#5a4c38", ab: "#5a4a34", tip: "#e8b030", tipW: .3, beardC: "#f0dca0", eye: "#4a3a20", leg: "#3a2a20" },
  Dolichopodidae: { plan: "insect", kind: "longleg", c: "#3a8a5a", th: "#3a8a5a", ab: "#2e7a5a", leg: "#b0a060", eye: "#8a3a22", wingC: "#d0d8d0" },
  Bombyliidae: { plan: "insect", kind: "beefly", c: "#6a5434", fuzzC: "#e0c890", fuzzTh: "#e8d4a0", wingDark: "#3a2a1a", eye: "#3a2a1a", leg: "#4a3a2a" },
  Tipuloidea: { plan: "insect", kind: "crane", c: "#7a6a50", th: "#8a7a5a", ab: "#9a8a60", leg: "#6a5a40", wingC: "#c8c0a8", eye: "#2a2a2a" },
  Syrphidae: { plan: "insect", kind: "hover", c: "#2a2620", th: "#4a4430", ab: "#1e1c1a", band: "#e8c030", nbands: 3, bandW: .1, scutC: "#c0a040", eye: "#8a3a22", leg: "#d8a840", face: "#f0d860" },
  Eupeodes: { plan: "insect", kind: "hover", c: "#2a2620", th: "#5a5030", ab: "#1c1a18", band: "#f0d040", nbands: 3, bandW: .11, eye: "#8a3a22", leg: "#d8b040", face: "#f0d860" },
  Copestylum: { plan: "insect", kind: "hover", over: { ab: [268, 388, 224, 32, 30] }, c: "#3a3a3a", th: "#4a4a44", ab: "#3a3836", band: "rgba(230,230,220,.6)", nbands: 3, bandW: .05, eye: "#7a2a1e", leg: "#2a2622", face: "#e8e0c0" },
  /* ---- true bugs, hoppers ---- */
  Coreidae: { plan: "insect", kind: "truebug", c: "#5a3e28", wingC: "#5a3e28", memC: "#2a1e18", leaf: 1, leafC: "#5a3e28", eye: "#2a1a10", wingStripe: "rgba(236,226,200,.8)" },
  Lygaeidae: { plan: "insect", kind: "truebug", over: { ab: [258, 412, 226, 24, 22] }, c: "#e0582a", th: "#e0582a", head: "#1c1a1a", wingC: "#e0582a", memC: "#1c1a1a", wingMark: "#1c1a1a", leg: "#1c1a1a", eye: "#1c1a1a", antC: "#1c1a1a" },
  Reduviidae: { plan: "insect", kind: "assassin", c: "#6a5034", wingC: "#6a5034", memC: "#3a2a20", eye: "#2a1a14", leg: "#7a5a3a" },
  Rhopalidae: { plan: "insect", kind: "truebug", c: "#2a2420", th: "#2a2420", wingC: "#2a2420", memC: "#1a1614", thRim: "#d8402a", wingStripe: "#d8402a", eye: "#2a1a14" },
  Pentatomidae: { plan: "insect", kind: "shield", c: "#8a7a54", wingC: "#8a7a54", memC: "#4a3e2e", eye: "#2a2018" },
  Chlorochroa: { plan: "insect", kind: "shield", c: "#5a8a3a", wingC: "#5a8a3a", memC: "#3a4a2a", scutTip: "#e8d880", eye: "#2a2018" },
  Cicadellidae: { plan: "insect", kind: "hopper", c: "#8ab04a", wingC: "#8ab04a", eye: "#3a3a2a" },
  Membracidae: { plan: "insect", kind: "hopper", over: { pro: [196, 300, 214, 50, 18] }, c: "#6a8a3a", wingC: "#6a8a3a", eye: "#3a2a1a" },
  Cicadidae: { plan: "insect", kind: "cicada", c: "#3a3428", th: "#4a4030", ab: "#3a3026", wingC: "#e0e4d8", veinC: "#8a6a3a", eye: "#6a4a2a", leg: "#6a5a40" },
  Gerridae: { plan: "insect", kind: "strider", c: "#2a2a26", leg: "#3a3a34", eye: "#1a1a18" },
  Belostomatidae: { plan: "insect", kind: "waterbug", c: "#6a5434", wingC: "#6a5434", memC: "#4a3a28", eye: "#2a1a10" },
  Gelastocoridae: { plan: "insect", kind: "toad", c: "#7a6a52", wingC: "#7a6a52", memC: "#5a4a3a", eye: "#4a3a2a", leg: "#7a6a52" },
  /* ---- lacewings and kin ---- */
  Chrysopidae: { plan: "insect", kind: "lace", c: "#8ac85a", eye: "#c89a2a", veinC: "#5aa04a" },
  Myrmeleontidae: { plan: "insect", kind: "antlion", c: "#4a4034", veinC: "#4a4034", wingSpots: 1, eye: "#2a2a22", wingDots: "rgba(60,50,40,.6)" },
  Raphidiidae: { plan: "insect", kind: "snakefly", c: "#2a2420", ab: "#3a302a", veinC: "#3a3028", eye: "#2a2a22" },
  /* ---- mantises, odonates ---- */
  Mantidae: { plan: "mantis", c: "#8aa05a", wing: "#9ab068", eye: "#7a8a4a" },
  Amelidae: { plan: "mantis", ground: 1, c: "#8a7a5a", eye: "#5a4a3a" },
  Coenagrionidae: { plan: "odonata", dam: 1, c: "#4aa0d8", th: "#4aa0d8", ab: "#4aa0d8", ring: "#1a1a1e", thStripe: "#1a1a1e", eye: "#2a5a8a", head: "#2a4a6a" },
  Aeshnidae: { plan: "odonata", c: "#5aa04a", th: "#5aa04a", ab: "#3a7ab8", ring: "#2a2a30", eye: "#3a6a8a", head: "#5aa04a" },
  Libellulidae: { plan: "odonata", c: "#d84a2a", th: "#a8442a", ab: "#d84a2a", ring: "#8a2a1a", eye: "#8a3a2a", head: "#a8442a" },
  /* ---- other small creatures ---- */
  Trichoniscidae: { plan: "isopod", c: "#e8c8b0" },
  Scolopendridae: { plan: "centipede", c: "#c88a3a", head: "#3a2a1e", band: "rgba(40,30,24,.9)", leg: "#e8c050" },
  Collembola: { plan: "springtail", c: "#c8a050", spots: "rgba(80,50,30,.6)" },
  Aceria: { plan: "mite", c: "#f0e2c8" },
  Dactylopiidae: { plan: "scale" },
});
A.SPEC.push(
  /* bees */
  [/carpenter bee/i, { gk: "Apidae", kind: "bee", c: "#1e1c22", th: "#1e1c22", ab: "#1e1c22", gloss: .7, fuzzC: "#3a3640", fuzzTh: "#3a3640", band: null }],
  [/squash bee/i, { th: "#b08a50", ab: "#3e3026", band: "rgba(240,220,170,.9)" }],
  [/longhorn bee/i, { antLong: 1, th: "#a08a60", band: "rgba(230,220,190,.9)" }],
  [/centris/i, { th: "#8a8a6a", ab: "#c86a2a", band: null, eye: "#4a6a3a" }],
  [/habropoda/i, { th: "#3a3430", ab: "#2a2624", fuzzTh: "#9a8e80", band: null }],
  [/digger-cuckoo/i, { c: "#2a2624", th: "#2a2624", ab: "#2a2624", fuzzC: "#3a3632", fuzzTh: "#3a3632", band: "rgba(240,240,240,.95)", nbands: 3, abSpots: "rgba(240,240,240,.9)" }],
  [/peridot sweat/i, { c: "#3a8a5a", th: "#3a8a5a", head: "#3a8a5a", ab: "#2a5a4a", gloss: .7, band: "rgba(180,230,190,.5)" }],
  [/honey-tailed/i, { ab: "#c88a3a", band: "rgba(250,230,160,.9)" }],
  [/silver-tailed/i, { tip: "rgba(230,230,226,.95)", tipW: .3 }], [/rotund-resin/i, { c: "#1c1c22", gloss: .65, band: null }], [/mason bee/i, { c: "#2a3a5a", th: "#2a3a5a", ab: "#2a3a5a", head: "#2a3a5a", gloss: .7, band: null, fuzzC: "#8a8a8a" }],
  [/yellow-faced bumble/i, { face: "#e8c840", fuzzTh: "#e8c840", collar: null, band: "#e8c840", nbands: 1 }],
  [/crotch/i, { band: "#e8a030", tip: "#c84a22", tipW: .2 }], [/black-tailed/i, { tip: "#1a1818", tipW: .2, band: "#e8a030", nbands: 1, tip2: 1 }], [/sonoran bumble/i, { band: "#e8c840", nbands: 3 }],
  [/valley carpenter/i, { gk: "Xylocopa", c: "#18161c" }], [/horse-fly carpenter/i, { c: "#d8a840", th: "#d8a840", ab: "#c89a3a", gloss: .3, wingC: "#b09a70", wingTint: null, over: { fuzz: 2 }, fuzzC: "#e8c060", fuzzTh: "#e8c060", eye: "#4a6a3a" }],
  /* wasps */
  [/golden paper wasp/i, { c: "#7a4a22", th: "#7a4a22", ab: "#c88a30", band: "#e8c840", nbands: 3, bandW: .05, head: "#9a5a28", thMark: null }],
  [/little paper wasp/i, { c: "#8a5a28", th: "#8a5a28", ab: "#9a6a30", band: "#e8c840", nbands: 3, bandW: .04, thMark: null }],
  [/mason wasp|euodynerus|potter wasp/i, { c: "#1c1a1a", th: "#1c1a1a", ab: "#1c1a1a", head: "#1c1a1a", band: "#f0e070", nbands: 2, bandW: .05, thMark: null, face: "#f0e070", leg: "#1c1a1a", wingC: "#6a5a4a" }],
  [/sand wasp|bicyrtes/i, { band: "#e8e8a0", nbands: 4, bandW: .06, eye: "#7ab0a0" }], [/cicada-killer/i, { over: { ab: [276, 428, 222, 34, 32] }, c: "#3a2a20", th: "#7a4a22", ab: "#2a2220", band: "#e8d050", nbands: 3, wingC: "#c89a50" }],
  [/dryudella/i, { ab: "#1e2a4a", band: "rgba(120,170,220,.6)", nbands: 3, gloss: .7 }], [/tachytes/i, { fuzzC: "#d8c890", band: "rgba(220,210,160,.8)" }], [/cerceris/i, { band: "#f0d850", nbands: 3, bandW: .09 }],
  [/thisbe/i, { wingC: "#2a2a3a", wingTint: "rgba(40,40,60,.6)" }], [/red-tailed spider/i, { ab: "#c83a22", wingC: "#2a2a30", wingTint: "rgba(30,30,40,.5)", antC: "#1c1a1a" }],
  [/golden digger/i, { kind: "wasp", over: { waist: 26 }, c: "#2a2420", ab: "#c86a2a", th: "#2a2420", fuzzTh: "#e8c060", tip: "#1c1a1a", tipW: .25 }], [/mud-dauber/i, { ab: "#1e1c1c", leg: "#e8d050", thMark: "rgba(240,210,60,.95)" }],
  [/steel-blue/i, { kind: "wasp", c: "#1e2a4a", ab: "#1e2a4a", waistC: "#1e2a4a", gloss: .8, wingC: "#3a3a5a" }], [/grass-carrying/i, { c: "#2a2420", ab: "#c84a2a" }], [/prionyx/i, { ab: "#c86a2a", tip: "#1e1c1c", tipW: .3 }],
  [/sphaeropthalma/i, { th: "#d89a50", ab: "#d89a50", head: "#d89a50", fuzzC: "#f0c070", fuzzTh: "#f0c070", leg: "#c08a40", over: { wing: "fold", fuzz: 2 }, eye: "#2a1a10" }], [/pseudomethoca/i, { th: "#c83a22", ab: "#1e1a18", fuzzC: "#2a1e18", band: "#e8e0d0", nbands: 2 }],
  [/red cone gall/i, { c: "#5a2a1a" }], [/yellow wig/i, { c: "#8a5a28" }], [/apple gall/i, { gk: "Cynipidae", c: "#6a3a1e" }], [/jumping gall/i, { c: "#3a2a1e" }],
  [/willow apple gall|redgall/i, { ab: "#2a2420", head: "#2a2420", th: "#2a2420", leg: "#e8d890", face: "#e8e0c0" }], [/fenusella/i, { ab: "#2a2420", leg: "#e8e0c0" }],
  [/velvety tree ant/i, { c: "#1e1a1a", th: "#c84a2a", petC: "#c84a2a" }], [/pyramid ant/i, { c: "#c86a3a", ab: "#2a1e1a" }], [/fire ant/i, { c: "#c8642a", ab: "#2a1a14" }],
  [/big-headed/i, { c: "#a86a3a", over: { hd: [138, 214, 228, 34, 28] } }], [/harvester ant/i, { c: "#8a3a1e", beard: 1, beardC: "#d8b890" }],
  [/drywood termite/i, { c: "#c8a070", head: "#c8743a" }], [/subterranean termite/i, { c: "#efe6d4", head: "#c89a50" }], [/dampwood termite/i, { c: "#c89a60", head: "#8a4a22", over: { hd: [154, 214, 238, 26, 22] } }],
  /* flies */
  [/southern pixie/i, { c: "#2a2a2a", ab: "#2a2a2a", tip: null, over: { ab: [266, 372, 222, 20, 18], L: 60 } }],
  [/tachytrechus/i, { c: "#8a8a70", th: "#8a8a70", ab: "#8a8a70", wingC: "#d8d8d0" }],
  [/greater bee fly|bombylius/i, { wingDark: "#3a2a1a" }], [/poecilanthrax|villa|xenox|nyia/i, { c: "#2a2420", fuzzC: "#e8c890", fuzzTh: "#c89a50", band: "rgba(240,220,170,.85)", over: { bands: 1, proboscis: 8 } }],
  [/tiger crane/i, { th: "#d8b040", ab: "#e8c040", band: "#2a2420", over: { bands: 1 }, nbands: 5, bandW: .05 }],
  [/drone fly/i, { th: "#4a3a2a", ab: "#2a2420", band: "#e88a30", nbands: 2, bandW: .14, fuzzTh: "#e8c060", over: { fuzz: 1 } }], [/plushback/i, { over: { fuzz: 1 }, fuzzC: "#e8c060", band: "#e8c040" }],
  [/streaktail|calligrapher/i, { over: { ab: [268, 420, 222, 18, 16] }, band: "#f0d850", nbands: 4 }], [/grass skimmer/i, { over: { ab: [268, 420, 222, 16, 14] } }], [/globetail/i, { over: { ab: [268, 360, 226, 26, 26] } }],
  [/four-speckled/i, { band: null, abSpots: "#f0d850" }], [/smoothwing/i, { band: "rgba(240,240,230,.9)" }],
  [/mexican cactus fly/i, { c: "#2a2a2a", ab: "#2a2a2a", band: "rgba(230,230,230,.9)", nbands: 3 }], [/purple bromeliad/i, { th: "#3a2a4a", ab: "#4a2a5a", gloss: .7, band: null }],
  /* true bugs */
  [/leptoglossus zonatus/i, { c: "#6a4a30", thStripe: "#e8b040" }], [/leaf-footed cactus/i, { c: "#2a2a2a", wingC: "#2a2a2a", leafC: "#2a2a2a", leg: "#2a2a2a", antC: "#e8702a", ab: "#2a2a2a", wingStripe: "rgba(232,112,42,.9)", collar: "#e8702a" }],
  [/squash bug/i, { c: "#5a4a3a", wingC: "#5a4a3a", leaf: 0 }], [/catorhintha/i, { c: "#7a5a3a", leaf: 0 }],
  [/small milkweed/i, { wingMark: "#1c1a1a", wingStripe: "#e8e0d0", memC: "#2a2222" }], [/sycamore seed/i, { c: "#8a6a4a", th: "#8a6a4a", wingC: "#8a6a4a", head: "#6a4a30", wingMark: null, leg: "#6a4a30" }],
  [/blood-colored/i, { c: "#c82a22", wingC: "#c82a22", th: "#c82a22" }], [/melanopleurus/i, { c: "#2a2222", wingC: "#2a2222", th: "#d8402a", wingMark: null, wingStripe: "#d8402a" }], [/white-crossed/i, { c: "#2a2420", th: "#2a2420", wingC: "#2a2420", wingMark: "#f0e8d8", memC: "#2a2420" }],
  [/leafhopper assassin|zelus/i, { c: "#8ab04a", wingC: "#8ab04a", leg: "#8ab04a", memC: "#5a7a3a" }], [/emesaya|stenolemus/i, { over: { L: 130, ab: [262, 470, 226, 10, 10], pro: [204, 268, 220, 12, 10] }, c: "#8a7a5a", wingC: "#8a7a5a" }],
  [/boxelder/i, { thRim: "#d8402a" }], [/harmostes/i, { c: "#b8a070", th: "#b8a070", wingC: "#c8b080", memC: "#8a7a5a", thRim: null, wingStripe: null }],
  [/pellaea|green stink|uhler|say/i, { c: "#5a8a3a", wingC: "#5a8a3a" }], [/conchuela/i, { c: "#5a4a3a", wingC: "#5a4a3a", scutTip: "#e8702a", thRim: null }], [/four-humped|brochymena/i, { c: "#7a6a52", wingC: "#7a6a52" }],
  [/green burgundy/i, { c: "#4a7a3a", wingC: "#7a2a2a", scutC: "#4a7a3a" }], [/red-shouldered stink/i, { c: "#6a8a3a", wingC: "#6a8a3a", collar: "#c84a2a" }], [/pale-edged/i, { c: "#7a6a52", wingC: "#7a6a52", thStripe: "rgba(240,230,200,.8)" }],
  /* hoppers */
  [/sycamore leafhopper/i, { c: "#e8e0c0", wingC: "#e8e0c0", wingSpots: "rgba(200,140,40,.8)" }], [/smoketree/i, { c: "#6a5a4a", wingC: "#6a5a4a", wingSpots: "rgba(230,220,200,.9)" }], [/colladonus/i, { c: "#5a4a3a", wingC: "#5a4a3a", wingStripe: "rgba(240,200,60,.9)" }],
  [/caladonus/i, { c: "#c8b070", wingC: "#c8b070", wingSpots: "rgba(90,60,30,.6)" }], [/penestragania/i, { c: "#b8c080", wingC: "#b8c080" }], [/solanaceous treehopper/i, { c: "#8a6a4a", wingC: "#8a6a4a" }],
  /* dragonflies */
  [/vivid dancer/i, { c: "#6a5ad8", th: "#6a5ad8", ab: "#6a5ad8" }], [/pacific forktail/i, { c: "#3a6a3a", th: "#2a2a2a", ab: "#2a2a2a", thStripe: "#7ac85a", abTip: "#5aa0d8" }], [/black-fronted/i, { c: "#2a2a2a", ab: "#2a2a2a", thStripe: "#7ac0d8", abTip: "#5aa0d8" }],
  [/blue-eyed darner/i, { th: "#5a6a8a", ab: "#3a7ab8", eye: "#3a8ad8", head: "#5a8ab8" }],
  [/blue dasher/i, { th: "#4a4a3a", ab: "#8ab0d0", thStripe: "#c8b050", eye: "#3a8a6a", wingBase: "rgba(120,80,40,.3)" }], [/flame skimmer/i, { c: "#e8602a", th: "#e8602a", ab: "#e8602a", wingBase: "rgba(232,96,42,.5)", eye: "#c84a2a" }],
  [/amberwing/i, { c: "#d8a040", th: "#d8a040", ab: "#d8a040", wingC: "rgba(232,170,60,.55)", eye: "#a85a2a", over: {} }], [/meadowhawk/i, { th: "#8a5a3a", ab: "#c8442a", abStripe: "rgba(240,230,200,.6)" }],
  [/red-tailed pennant/i, { th: "#4a3a2a", ab: "#c8302a" }], [/red rock/i, { c: "#c86a3a", th: "#a8603a", ab: "#c8642a", wingBase: "rgba(200,100,50,.45)" }], [/neon skimmer/i, { c: "#e8302a", th: "#c8302a", ab: "#e8302a", eye: "#c83a2a" }], [/wandering glider/i, { c: "#d8a840", th: "#c8a040", ab: "#d8a840", eye: "#c86a3a" }],
  /* mantises, lacewings */
  [/vella/i, { wingDots: "rgba(60,50,40,.7)" }], [/agulla/i, { head: "#2a2420", ab: "#c8742a" }],
  [/collembola|garden springtail/i, {}], [/bourletiella/i, { c: "#d8b040", spots: "rgba(120,70,30,.5)" }], [/dimorphic/i, { c: "#5a4a7a", spots: "rgba(230,210,240,.4)" }], [/sminthurinus atrapallidus/i, { c: "#2a2a2a", spots: "rgba(230,230,220,.5)" }], [/cotton springtail/i, { c: "#e8e0d0", spots: "rgba(110,90,70,.5)" }], [/ptenothrix/i, { c: "#3a2a5a", spots: "rgba(240,220,120,.75)" }],
  [/live oak erineum/i, { c: "#e8c890" }], [/pouch gall/i, { c: "#f0d8c0" }]
);
})();
/* Native Isle art: recipes for spiders, harvestmen and scorpions. */
(function () {
"use strict";
const A = window.NIA3;
Object.assign(A.GROUPS, {
  Argiope: { plan: "spider", kind: "argiope", c: "#1c1a1a", ab: "#1c1a1a", ct: "#d8d0b8", leg: "#2a2420", pat: "argiope", pc: "#e8c030", pc2: "#f2ead0", legBand: "#c8642a", legBandW: .45 },
  Neoscona: { plan: "spider", kind: "orb", c: "#8a6a48", ab: "#a88458", ct: "#8a6a48", leg: "#9a7a56", pat: "folium", pc3: "rgba(240,226,190,.8)", legBand: "rgba(60,40,24,.8)", legBandW: .22 },
  Lycosidae: { plan: "spider", kind: "wolf", c: "#6a5238", ct: "#5a4430", ab: "#6a5238", leg: "#7a6046", ctStripe: "rgba(214,190,140,.85)", pat: "chevron stripe", pc: "rgba(210,186,140,.7)", legBand: "rgba(50,36,24,.6)", legBandW: .16 },
  Oxyopidae: { plan: "spider", kind: "lynx", c: "#b8a078", ct: "#b8a078", ab: "#b8a078", leg: "#c8b088", ctStripe: "rgba(90,62,40,.7)", pat: "stripe", pc: "rgba(90,62,40,.7)", pc2: "rgba(240,230,210,.8)", spineC: "#2a2018" },
  Theridiidae: { plan: "spider", kind: "widow", c: "#141214", leg: "#1c1a1c", pat: "hourglass", pc: "#d8201a", gloss: .9 },
  Thomisidae: { plan: "spider", kind: "crab", c: "#e8e0c0", ct: "#e8e0c0", ab: "#f0ead2", leg: "#e8dcb4", ctBand: "rgba(240,240,232,.9)", ctRim: "rgba(170,70,50,.55)", pat: "stripe", pc: "rgba(180,80,60,.45)" },
  Habronattus: { plan: "spider", kind: "jumper", c: "#5a4a3a", ct: "#4a3a2e", ab: "#6a5844", leg: "#7a6650", ctRim: "rgba(230,220,200,.6)", pat: "stripe chevron", pc: "rgba(230,220,200,.7)" },
  Phidippus: { plan: "spider", kind: "jumper", c: "#1c1a1c", ct: "#1c1a1c", ab: "#1c1a1c", leg: "#2a2626", pat: "spots", pc: "#f2ece0", chel: "#2a7a6a", chelGloss: 1, legBand: "rgba(220,220,210,.5)", legBandW: .12, gloss: .5 },
  Salticidae: { plan: "spider", kind: "jumper", c: "#6a5440", ct: "#5a4634", ab: "#7a644c", leg: "#8a7258", pat: "chevron", pc: "rgba(230,214,180,.75)" },
  Theraphosidae: { plan: "spider", kind: "tarantula", c: "#2a2220", ct: "#2e2622", ab: "#2a2220", leg: "#2e2622" },
  Halonoproctidae: { plan: "spider", kind: "trapdoor", c: "#4a2e20", ct: "#4a2a1a", ab: "#6a5a4a", leg: "#4a2e20", gloss: .7 },
  Sclerosomatidae: { plan: "harvestman", c: "#8a6a48", leg: "#5a4430", saddle: "rgba(60,40,26,.7)" },
  Vaejovidae: { plan: "scorpion", c: "#b89a62", ab: "#8a7048", tail: "#c0a46c", ct: "#a08452", bulb: "#d0b47a" },
});
A.SPEC.push(
  [/banded garden/i, { ab: "#e8e2d0", pat: "bands", pc: "#e8c030", pc2: "#1c1a1a", nb: 9, ct: "#e8e2d0", leg: "#c8b890", legBand: "#2a2420", legBandW: .3 }],
  [/silver garden/i, { ab: "#e8e8e4", pat: "bands", pc: "#d89a30", pc2: "#3a3430", nb: 5, ct: "#d8d8d0", leg: "#4a3e34", legBand: "rgba(210,200,180,.7)" }],
  [/western spotted orb/i, { ab: "#9a8a6a", pc3: "rgba(250,240,220,.9)" }], [/arabesque/i, { ab: "#8a6a44", pc: "rgba(60,36,20,.85)" }], [/spotted orbweaver/i, { ab: "#c08a4a", ct: "#9a6a3a", leg: "#c08a50" }],
  [/hogna/i, { c: "#4a3a2a", ct: "#3a2e22", ab: "#4a3a2a", belly: "rgba(20,16,12,.8)" }], [/allocosa/i, { c: "#c8b490", ct: "#b8a480", ab: "#c8b490", leg: "#d0bc98", ctStripe: "rgba(240,230,210,.8)", pat: "mottle" }], [/schizocosa/i, { ct: "#6a5238", ctStripe: "rgba(230,210,170,.85)" }],
  [/green lynx/i, { c: "#5ab04a", ct: "#5ab04a", ab: "#5ab04a", leg: "#c8d090", ctStripe: null, pat: "spots stripe", pc: "#c8302a", pc2: "rgba(240,240,200,.6)", spots: [[-.3, -.6, 4], [0, -.7, 4], [.3, -.6, 4], [-.1, -.1, 3]], spineC: "#1a1a1a", eyeC: "#2a1a10" }],
  [/striped lynx/i, { c: "#d8c8a0", ab: "#e0d0a8", ctStripe: "rgba(70,50,30,.75)", pc: "rgba(70,50,30,.75)" }], [/bark lynx/i, { c: "#8a7a62", ct: "#8a7a62", ab: "#8a7a62", leg: "#9a8a70", pat: "mottle" }],
  [/pyrrithrix/i, { ct: "#2a2420", chel: "#c83a22", ab: "#5a4a3a", palpC: "#e8d8b0" }], [/habronattus elegans/i, { ct: "#3a3430", ab: "#8a7a62", ctRim: "rgba(240,240,230,.8)" }], [/californicus/i, { ab: "#6a5a48", ctRim: "rgba(200,60,40,.5)" }],
  [/johnson/i, { ab: "#c8302a", pat: "stripe", pc: "#1c1a1c", pc2: null }], [/adumbratus/i, { c: "#5a4a3a", ct: "#4a3a2e", ab: "#6a5844", leg: "#6a5844", pat: "spots chevron", pc: "rgba(240,230,210,.8)" }],
  [/buttonhook/i, { c: "#3a3a30", ab: "#6a7a3a", pat: "", gloss: .7 }], [/ribbon/i, { pat: "stripe", pc: "rgba(240,236,224,.9)" }], [/salticus/i, { c: "#2a2420", ct: "#2a2420", ab: "#2a2420", pat: "bands", pc: "#f0ece0", pc2: "#2a2420", nb: 4 }], [/neon avalonus/i, { c: "#3a3028", ab: "#4a3e34" }],
  [/white-banded crab/i, {}], [/puritanus/i, { c: "#5a4430", ab: "#4a3626", tail: "#6a5038", ct: "#4a3626", bulb: "#8a6a44" }]
);
})();
/* Native Isle art: recipes for butterflies and moths, with each species' real underside (butterflies)
   or forewing (moths) markings. Wing-local coordinates: forewing x -66..80, y -176..0; hindwing x 6..150, y -128..14. */
(function () {
"use strict";
const A = window.NIA3;
const K = "#1e1a18", WH = "#f4f0e6";
Object.assign(A.GROUPS, {
  Danaus: { plan: "butterfly", shape: "nymph", legs4: 1, body: "#1e1a18", fC: "#d8782a", hC: "#dca050",
    F: [["veins", K, 3.2], ["border", K, 9, 4], ["dots", WH, 2.4, .03, 9], ["spot", WH, -30, -150, 4], ["spot", WH, -22, -140, 3.5]],
    H: [["veins", K, 3.6, 7], ["border", K, 10], ["dots", WH, 2.6, .035, 10], ["dots", WH, 2, .1, 8]] },
  Hesperiidae: { plan: "butterfly", shape: "skipper", body: "#5a4630", fC: "#8a6a3a", hC: "#9a7a44", F: [["base", "rgba(60,40,20,.4)", 40]], H: [["dots", "rgba(70,50,26,.7)", 3, .35, 5]] },
  Lycaenidae: { plan: "butterfly", shape: "lyc", body: "#4a4a50", fC: "#d8d6d0", hC: "#d8d6d0", F: [["dots", "#2a2a2a", 2.4, .3, 5]], H: [["dots", "#2a2a2a", 2.2, .45, 6], ["dots", "#e8902a", 3, .08, 5]] },
  Nymphalidae: { plan: "butterfly", shape: "nymph", legs4: 1, body: "#3a3028", fC: "#a8784a", hC: "#a08060", F: [], H: [["mottle", "rgba(70,50,30,.45)", "rgba(230,214,180,.4)", 40, 7]] },
  Papilionidae: { plan: "butterfly", shape: "swallow", body: "#2a2420", fC: "#f0d040", hC: "#f0d040", tailC: K },
  Pieridae: { plan: "butterfly", shape: "pierid", body: "#4a4a40", fC: "#f2f0e6", hC: "#f2f0e6" },
  Riodinidae: { plan: "butterfly", shape: "lyc", body: "#4a4038", fC: "#8a7e70", hC: "#8a7e70", F: [["check", "rgba(250,248,240,.85)", 5, 14], ["border", "rgba(200,200,210,.8)", 1.5]], H: [["check", "rgba(250,248,240,.85)", 5, 14], ["border", "rgba(200,200,210,.8)", 1.5]] },
  Vanessa: { plan: "butterfly", shape: "nymph", legs4: 1, body: "#4a3e32", fC: "#d8906a", hC: "#9a8a6e",
    F: [["wash", "rgba(240,120,110,.6)", 110], ["tip", "#4a3a30", 46, 8, 14], ["spot", WH, -36, -150, 5], ["spot", WH, -20, -134, 4], ["spot", WH, -6, -122, 6], ["spot", K, 20, -80, 10, 7, .6]],
    H: [["mottle", "rgba(70,56,40,.6)", "rgba(240,232,214,.6)", 50, 8], ["veins", "rgba(240,234,220,.7)", 1.6, 6], ["eyes", "#3a3a3a", "#5a7ab0", 7, .12, 4, "#e8e8e8"]] },
  Crambidae: { plan: "moth", shape: "snout", body: "#a89070", fC: "#b8a07a", F: [["band", "rgba(90,66,40,.6)", 3, [60, -14, 66, 10, 60, 30]], ["band", "rgba(90,66,40,.6)", 3, [120, -12, 128, 10, 122, 30]], ["spot", "rgba(90,66,40,.7)", 90, 6, 5]] },
  Erebidae: { plan: "moth", shape: "tiger", body: "#8a7a62", fC: "#9a8a70", F: [["lines", "rgba(60,48,36,.5)", 40, 1.2]] },
  Noctuidae: { plan: "moth", shape: "tent", body: "#7a6a54", fC: "#8a7a62", F: [["band", "rgba(50,40,30,.55)", 2.4, [50, -16, 60, 14, 46, 44]], ["band", "rgba(50,40,30,.55)", 2.4, [114, -18, 126, 16, 110, 48]], ["spot", "rgba(50,40,30,.7)", 82, 4, 7, 9], ["spot", "rgba(240,230,210,.5)", 66, 6, 4]] },
  Saturniidae: { plan: "butterfly", shape: "luna", body: "#f0eee4", head: "#e8e4d8", antC: "#c8a050", feather: 1, fC: "#bfe2a0", hC: "#c4e6a6", tailC: "#bfe2a0", tailW: 7, eye: "#5a4a3a",
    F: [["border", "#8a4a5a", 0, 5], ["spot", "#f0e0a0", 18, -82, 9, 11], ["spot", "#7a5a6a", 18, -82, 4, 7], ["border", "rgba(230,210,140,.6)", 2]],
    H: [["spot", "#f0e0a0", 70, -66, 10, 12], ["spot", "#7a5a6a", 70, -66, 4.5, 8], ["border", "rgba(230,210,140,.6)", 2]] },
  Sesiidae: { plan: "insect", kind: "wasp", over: { waist: 4, ant: "fil", abNf: 2 }, c: "#1e1c1a", th: "#1e1c1a", ab: "#1e1c1a", band: "#e8c040", nbands: 3, bandW: .06, wingC: "#cfd4d0", eye: "#2a2a2a", leg: "#3a3028" },
  Sphingidae: { plan: "moth", shape: "sphinx", body: "#7a6a58", fC: "#8a7a66", F: [["lines", "rgba(40,32,26,.45)", 50, 1.2], ["spot", "rgba(30,24,20,.6)", 110, -6, 26, 3, -.05]] },
});
A.SPEC.push(
  /* butterflies */
  [/queen/i, { fC: "#a8541e", hC: "#a8602a", F: [["veins", K, 2.2], ["border", K, 8, 4], ["dots", WH, 2.2, .03, 9], ["spot", WH, 14, -90, 3.5], ["spot", WH, 4, -104, 3], ["spot", WH, 22, -78, 3]], H: [["veins", K, 2.2, 7], ["border", K, 9], ["dots", WH, 2.4, .035, 10], ["spot", WH, 50, -60, 3]] }],
  [/fiery skipper/i, { fC: "#d8a040", hC: "#e0b458", body: "#8a6a3a", H: [["dots", "rgba(110,76,30,.8)", 2.6, .3, 5], ["dots", "rgba(110,76,30,.8)", 2.2, .55, 3]] }],
  [/umber skipper/i, { fC: "#7a5a30", hC: "#7a5c34", H: [["dots", "rgba(230,210,150,.8)", 3, .4, 5]], F: [["dots", "rgba(230,210,150,.8)", 2.6, .45, 3]] }],
  [/white checkered/i, { body: "#5a5a5a", fC: "#e8e8e0", hC: "#e8e6dc", F: [["check", "#4a4a48", 7, 16]], H: [["band", "rgba(150,140,110,.6)", 9, [20, -40, 70, -90, 120, -60]], ["band", "rgba(150,140,110,.6)", 7, [30, -10, 80, -40, 130, -20]], ["fringe", "#4a4a48", 3]] }],
  [/eufala/i, { fC: "#8a7a62", hC: "#9a8a70", F: [["dots", "rgba(240,236,220,.85)", 2.2, .45, 3]], H: [] }],
  [/mournful duskywing/i, { body: "#3a3028", fC: "#3a3028", hC: "#3a3028", F: [["mottle", "rgba(20,16,12,.5)", "rgba(140,120,100,.35)", 30, 6], ["dots", "rgba(220,210,190,.8)", 2, .2, 4]], H: [["dots", "rgba(220,210,190,.8)", 2.6, .15, 6], ["fringe", WH, 3]] }],
  [/funereal duskywing/i, { body: "#2a2420", fC: "#2a2420", hC: "#2a2420", F: [["mottle", "rgba(10,8,6,.5)", "rgba(140,120,100,.3)", 30, 6]], H: [["fringe", WH, 4.5]] }],
  [/northern white-skipper/i, { fC: "#f0eee4", hC: "#f0eee4", body: "#6a6458", F: [["border", "rgba(90,80,60,.55)", 6]], H: [["band", "rgba(150,120,80,.55)", 10, [20, -30, 70, -80, 130, -40]], ["border", "rgba(150,120,80,.45)", 5]] }],
  [/gray hairstreak/i, { fC: "#a8a8a6", hC: "#a8a8a6", hairTail: "#2a2a2a", F: [["band", K, 2, [-10, -110, 20, -80, 50, -40]], ["band", WH, 1.6, [-6, -112, 24, -82, 54, -42]]], H: [["band", K, 2, [30, -90, 64, -60, 100, -26]], ["band", "#e8702a", 2, [34, -92, 68, -62, 104, -28]], ["spot", "#e8702a", 96, -12, 7, 6], ["spot", K, 96, -12, 3.5]] }],
  [/acmon blue/i, { fC: "#e2dfd8", hC: "#e2dfd8", body: "#6a7088", F: [["dots", K, 2.2, .35, 5], ["dots", K, 1.8, .1, 6]], H: [["dots", K, 2.2, .45, 6], ["band", "#e8902a", 9, [50, -88, 100, -70, 108, -16]], ["dots", K, 2, .06, 6]] }],
  [/marine blue/i, { fC: "#b8a890", hC: "#b8a890", body: "#5a5a6a", F: [["band", "rgba(250,248,240,.8)", 2, [-20, -100, 20, -70, 56, -40]], ["band", "rgba(250,248,240,.8)", 2, [-8, -120, 30, -90, 62, -56]], ["band", "rgba(250,248,240,.8)", 2, [-4, -70, 20, -40, 50, -26]]], H: [["band", "rgba(250,248,240,.8)", 2, [20, -80, 60, -70, 100, -40]], ["band", "rgba(250,248,240,.8)", 2, [20, -40, 60, -30, 100, -10]], ["spot", K, 100, -10, 5], ["spot", "#5aa0a0", 100, -10, 2.4]] }],
  [/pygmy-blue/i, { fC: "#a07850", hC: "#a07850", body: "#6a5a4a", F: [["base", "rgba(240,236,226,.6)", 26], ["dots", "rgba(250,248,240,.6)", 2, .3, 5]], H: [["base", "rgba(240,236,226,.7)", 34, 20, -20], ["dots", K, 2.6, .07, 6], ["dots", "rgba(140,200,210,.9)", 1.1, .07, 6]] }],
  [/ceraunus/i, { fC: "#c8c4bc", hC: "#c8c4bc", body: "#5a6080", F: [["dots", K, 2.8, .35, 5], ["dots", "rgba(90,86,80,.6)", 2, .12, 6]], H: [["dots", "rgba(90,86,80,.7)", 2.2, .4, 6], ["eyes", "#e8902a", K, 5, .08, 1, null, .2, .75]] }],
  [/reakirt/i, { fC: "#c8c4bc", hC: "#c8c4bc", body: "#5a6080", F: [["dots", WH, 4.2, .32, 5], ["dots", K, 3, .32, 5]], H: [["dots", "rgba(90,86,80,.7)", 2.2, .4, 6], ["eyes", "#e8902a", K, 5, .08, 1, null, .2, .75]] }],
  [/gray buckeye/i, { fC: "#b8906a", hC: "#b0987a", F: [["spot", "#d8702a", 0, -90, 14, 6, .9], ["eyes", "#e8d8b0", "#1a1a2a", 10, .22, 1, "#6a8ac8", .2, .35]], H: [["mottle", "rgba(90,70,50,.45)", "rgba(230,214,180,.45)", 40, 7], ["band", "rgba(236,222,196,.7)", 6, [24, -60, 70, -90, 130, -40]], ["eyes", "#d8b890", "#3a2a2a", 4.5, .14, 2, null, .5, .3]] }],
  [/mourning cloak/i, { body: "#2a2420", fC: "#3a302a", hC: "#3a302a", scallop: 9, F: [["lines", "rgba(14,10,8,.7)", 90, 1.2], ["border", "#e8dcb0", 7]], H: [["lines", "rgba(14,10,8,.7)", 90, 1.2], ["border", "#e8dcb0", 8]] }],
  [/lorquin/i, { body: "#3a2a20", fC: "#8a3a22", hC: "#a0583a", F: [["tip", "#d87a2a", 30, 10, 18], ["band", "#f0ece0", 12, [-20, -60, 20, -54, 60, -40]]], H: [["band", "#f0ece0", 12, [10, -56, 60, -66, 130, -40]], ["band", "rgba(70,80,110,.6)", 5, [30, -14, 80, -20, 130, -16]]] }],
  [/california sister/i, { body: "#3a2a20", fC: "#7a4a30", hC: "#8a98b0", F: [["tip", "#e8902a", 34, 12, 20], ["band", "#f0ece0", 12, [-18, -64, 20, -56, 62, -40]], ["band", "rgba(90,110,150,.7)", 6, [-6, -26, 30, -30, 70, -50]]], H: [["band", "#f0ece0", 12, [10, -56, 60, -66, 130, -40]], ["band", "rgba(160,90,60,.6)", 5, [20, -90, 60, -100, 110, -80]], ["band", "rgba(160,90,60,.6)", 4, [30, -14, 80, -20, 130, -16]]] }],
  [/variegated fritillary/i, { fC: "#d89a5a", hC: "#c8a070", F: [["dots", "rgba(60,40,24,.8)", 3, .35, 5], ["border", "rgba(60,40,24,.5)", 4]], H: [["mottle", "rgba(150,100,60,.5)", "rgba(240,230,200,.6)", 40, 8], ["band", "rgba(240,232,210,.7)", 8, [24, -50, 70, -84, 130, -34]], ["dots", "rgba(60,40,24,.7)", 2.4, .1, 6]] }],
  [/california tortoiseshell/i, { fC: "#6a5240", hC: "#5a4636", scallop: 8, F: [["lines", "rgba(30,22,16,.6)", 70, 1.2], ["band", "rgba(200,170,130,.5)", 8, [-30, -120, 10, -90, 60, -60]]], H: [["lines", "rgba(30,22,16,.6)", 70, 1.2], ["band", "rgba(200,170,130,.4)", 8, [20, -40, 70, -60, 130, -30]]] }],
  [/satyr comma/i, { fC: "#8a6a44", hC: "#8a6a44", scallop: 7, F: [["mottle", "rgba(60,44,28,.5)", "rgba(200,170,120,.4)", 40, 7], ["lines", "rgba(60,44,28,.5)", 40, 1]], H: [["mottle", "rgba(60,44,28,.5)", "rgba(200,170,120,.4)", 40, 7], ["band", "#e8e4dc", 3, [56, -62, 64, -54, 60, -46]]] }],
  [/western tiger/i, { F: [["stripes", K, 9, [.25, .45, .62]], ["border", K, 10, 5], ["dots", "#f0d040", 2.6, .03, 8]], H: [["stripes", K, 9, [.35, .7]], ["border", K, 14], ["dots", "#5a7ac8", 3, .07, 6], ["spot", "#e8802a", 120, -18, 5]] }],
  [/giant swallowtail/i, { fC: "#f0e0a0", hC: "#f0e0a0", F: [["border", "rgba(40,34,28,.7)", 6], ["veins", "rgba(60,50,30,.35)", 1.6]], H: [["band", "#5a7ac8", 6, [30, -40, 80, -60, 136, -24]], ["band", "#e8902a", 5, [36, -30, 84, -50, 134, -14]], ["border", "rgba(40,34,28,.6)", 6]] }],
  [/anise/i, { fC: "#2a2420", hC: "#2a2420", F: [["band", "#f0d040", 26, [-36, -150, 20, -90, 70, -50]], ["dots", "#f0d040", 2.6, .05, 7]], H: [["band", "#f0d040", 30, [10, -76, 60, -90, 110, -60]], ["dots", "#5a7ac8", 3, .14, 5], ["spot", "#e8802a", 122, -16, 7], ["spot", K, 122, -16, 3.4]] }],
  [/pale swallowtail/i, { fC: "#f2ecd4", hC: "#f2ecd4", F: [["stripes", K, 10, [.22, .42, .6]], ["border", K, 10, 5]], H: [["stripes", K, 10, [.35, .7]], ["border", K, 14], ["dots", "#5a7ac8", 3, .07, 6], ["spot", "#e8802a", 120, -18, 5]] }],
  [/checkered white/i, { F: [["spot", "#3a3a3a", 10, -110, 7, 6], ["spot", "#5a5a5a", -14, -140, 5], ["spot", "#5a5a5a", 30, -90, 4.5]], H: [["veins", "rgba(140,140,90,.75)", 5, 6], ["border", "rgba(140,140,90,.6)", 4]] }],
  [/^orange sulphur/i, { fC: "#e8c040", hC: "#e0c048", body: "#6a6a40", F: [["wash", "rgba(232,140,40,.6)", 90], ["spot", "#3a2a1a", 12, -80, 4], ["fringe", "#d86a8a", 2]], H: [["spot", "#c84a4a", 60, -60, 7], ["spot", "#f0ece0", 60, -60, 4.5], ["dots", "rgba(120,80,40,.6)", 2, .1, 6], ["fringe", "#d86a8a", 2]] }],
  [/cloudless/i, { fC: "#f0e050", hC: "#f0e050", F: [["spot", "rgba(150,100,40,.7)", 12, -86, 4]], H: [["spot", "rgba(150,100,40,.7)", 60, -60, 4], ["dots", "rgba(150,100,40,.4)", 2, .2, 5]] }],
  [/sara orangetip/i, { F: [["tip", "#e8702a", 40, 14, 22], ["tip", K, 18, -2, 4], ["spot", K, 14, -90, 3.5]], H: [["mottle", "rgba(120,140,70,.75)", "rgba(150,160,90,.6)", 60, 9]] }],
  [/dainty sulphur/i, { fC: "#e8d870", hC: "#b8b898", F: [["wash", "rgba(232,150,50,.5)", 70], ["dots", K, 2.6, .25, 2]], H: [["mottle", "rgba(120,120,90,.5)", "rgba(220,220,190,.5)", 40, 7]] }],
  [/large orange sulphur/i, { fC: "#e8a040", hC: "#e8a848", F: [["lines", "rgba(140,80,30,.5)", 30, 1.2]], H: [["lines", "rgba(140,80,30,.5)", 30, 1.2]] }],
  [/west coast lady/i, { fC: "#e0904a", F: [["wash", "rgba(240,140,60,.5)", 110], ["tip", "#4a3a30", 46, 8, 14], ["spot", WH, -36, -150, 5], ["spot", "#e8a060", -6, -122, 6], ["spot", K, 20, -80, 9, 7, .6]] }],
  [/red admiral/i, { fC: "#2a2420", hC: "#4a3a30", F: [["band", "#d8503a", 10, [-30, -60, 10, -90, 50, -60]], ["spot", WH, -36, -150, 5], ["spot", WH, -14, -130, 4], ["spot", "#6a8ac8", -2, -110, 6, 3]], H: [["mottle", "rgba(20,16,12,.6)", "rgba(160,140,110,.45)", 60, 8], ["band", "rgba(160,140,110,.5)", 4, [20, -60, 70, -80, 130, -40]]] }],
  [/american lady/i, { H: [["mottle", "rgba(70,56,40,.6)", "rgba(240,232,214,.6)", 50, 8], ["veins", "rgba(240,234,220,.7)", 1.6, 6], ["eyes", "#e8d8b0", "#2a3a6a", 12, .2, 2, "#6a8ac8", .6, .25]] }],
  /* moths */
  [/petrophila/i, { fC: "#e8e0d0", body: "#c8c0b0", F: [["band", "#d8902a", 4, [40, -12, 46, 10, 40, 30]], ["band", "#d8902a", 4, [100, -12, 108, 10, 102, 30]], ["band", "#d8902a", 3, [150, -8, 156, 10, 150, 28]], ["dots", K, 2, .02, 5]] }],
  [/lucerne/i, { fC: "#7a6a50", body: "#6a5a44", F: [["spot", "rgba(40,30,20,.7)", 70, 4, 5], ["spot", "rgba(40,30,20,.7)", 110, 6, 6], ["lines", "rgba(40,30,20,.4)", 30, 1]] }],
  [/eggplant leafroller/i, { fC: "#c8b89a", body: "#b8a888", F: [["line", "rgba(110,80,50,.7)", 1.6, [20, 0, 80, -4, 140, -2, 180, 4]], ["line", "rgba(110,80,50,.7)", 1.6, [20, 12, 80, 10, 140, 14, 176, 20]]] }],
  [/grass-veneer/i, { fC: "#d8c8a0", body: "#c8b890", F: [["line", "rgba(250,250,245,.95)", 5, [10, 6, 80, 4, 150, 6, 182, 12]], ["line", "rgba(140,110,70,.6)", 1.4, [10, 14, 90, 14, 180, 22]]] }],
  [/garden webworm/i, { fC: "#b8946a" }], [/bluegrass webworm/i, { fC: "#c8b898", F: [["line", "rgba(250,248,240,.9)", 3, [10, 4, 90, 2, 180, 8]], ["dots", "rgba(60,50,40,.8)", 1.6, .02, 6]] }],
  [/fractured western snout/i, { fC: "#4a3a2a", body: "#3a2e22", F: [["spot", "#f0e0a0", 60, 2, 6, 8], ["spot", "#f0e0a0", 110, 6, 5, 7], ["spot", "#f0e0a0", 150, 4, 4, 6], ["band", "rgba(240,224,160,.8)", 2, [30, -8, 40, 10, 34, 30]]] }],
  [/salt marsh/i, { fC: "#f2f0ea", body: "#e8e4d8", abd: "#e8902a", abdSpots: K, F: [["dots", K, 2.4, .35, 6], ["dots", K, 2, .65, 4], ["spot", K, 40, 4, 2]] }],
  [/painted tiger/i, { fC: "#8a8a8a", body: "#5a5a5a", abd: "#d8503a", hC: "#d8403a", F: [["band", WH, 4, [30, -14, 44, 10, 30, 40]], ["band", WH, 4, [70, -16, 86, 12, 70, 44]], ["band", WH, 4, [110, -16, 124, 14, 110, 46]], ["band", WH, 3, [140, -12, 150, 14, 140, 40]]] }],
  [/lunate zale/i, { fC: "#7a6a5a", F: [["lines", "rgba(40,30,24,.55)", 60, 1.2], ["band", "rgba(40,30,24,.55)", 2, [60, -18, 70, 14, 56, 46]], ["band", "rgba(200,180,150,.45)", 3, [130, -14, 140, 16, 126, 46]]] }],
  [/drasteria/i, { fC: "#c8a060", body: "#a8804a", F: [["band", "rgba(90,60,30,.65)", 6, [50, -18, 60, 14, 46, 46]], ["band", "rgba(90,60,30,.65)", 6, [116, -18, 128, 16, 112, 48]], ["spot", "rgba(60,40,20,.7)", 86, 6, 5]] }],
  [/caenurgia/i, { fC: "#a8906a", F: [["band", "rgba(70,50,30,.6)", 3, [40, -16, 90, 14, 140, 44]], ["band", "rgba(70,50,30,.6)", 3, [80, -18, 120, 10, 160, 30]]] }],
  [/virginian tiger/i, { fC: "#f4f2ec", body: "#f0ece0", abd: "#e8c040", abdSpots: K, F: [["spot", K, 90, 10, 2], ["spot", K, 120, 20, 1.8]] }],
  [/penitent underwing/i, { shape: "tent", fC: "#8a847a", body: "#6a645a", hC: "#c83a2a", F: [["lines", "rgba(40,36,30,.6)", 70, 1.2], ["band", "rgba(30,26,20,.7)", 2.2, [50, -16, 62, 12, 46, 46]], ["band", "rgba(30,26,20,.7)", 2.2, [116, -18, 130, 16, 112, 48]], ["spot", "rgba(220,214,200,.5)", 90, 8, 6]] }],
  [/tetanolita/i, { fC: "#7a6450", shape: "tent" }],
  [/subterranean dart/i, { fC: "#8a7a64" }], [/^armyworm/i, { fC: "#b8a07a", F: [["spot", WH, 90, 10, 2.6], ["lines", "rgba(90,70,50,.35)", 30, 1]] }],
  [/yellow-striped armyworm/i, { fC: "#6a5440", F: [["line", "rgba(230,210,170,.75)", 3, [20, 10, 70, 0, 120, 20]], ["line", "rgba(230,210,170,.75)", 2, [80, -10, 110, 10, 150, 36]], ["spot", "rgba(30,24,18,.7)", 140, 30, 8, 6]] }],
  [/fine-lined sallow/i, { fC: "#9a9488", F: [["lines", "rgba(40,36,30,.5)", 80, 1]] }],
  [/darker-spotted straw/i, { fC: "#b8b088", body: "#a8a078", F: [["spot", "rgba(80,74,50,.7)", 82, 4, 6, 8], ["band", "rgba(110,100,60,.55)", 5, [120, -18, 130, 14, 118, 46]]] }],
  [/variegated cutworm/i, { fC: "#7a5a40", F: [["mottle", "rgba(40,30,20,.5)", "rgba(180,150,110,.4)", 30, 7], ["line", "rgba(30,22,16,.7)", 3, [20, -10, 160, -12]]] }],
  [/green cutworm/i, { fC: "#b89a84", F: [["spot", "rgba(80,60,50,.6)", 82, 4, 6, 8], ["line", "rgba(120,96,80,.5)", 2, [20, 4, 150, 8]]] }],
  [/bird-dropping/i, { fC: "#f2eee2", body: "#e8e4d6", F: [["spot", "rgba(130,130,80,.85)", 140, 16, 36, 30], ["spot", "rgba(130,130,80,.6)", 30, 26, 18, 14]] }],
  [/quaker/i, { fC: "#8a6a4a", F: [["spot", "rgba(240,220,180,.6)", 70, 4, 6, 8], ["spot", "rgba(240,220,180,.6)", 100, 10, 6, 8]] }],
  [/army cutworm/i, { fC: "#6a5440", F: [["spot", "rgba(220,200,160,.5)", 70, 4, 6, 8], ["spot", "rgba(30,22,16,.7)", 100, 8, 6, 8], ["line", "rgba(220,200,160,.5)", 2, [10, 22, 150, 30]]] }],
  [/alfalfa looper/i, { fC: "#8a8478", F: [["mottle", "rgba(50,46,40,.45)", "rgba(200,190,170,.4)", 30, 7], ["band", "#e8e4dc", 2.6, [76, 0, 70, 12, 84, 16]], ["spot", "#e8e4dc", 88, 18, 2.6]] }],
  [/strawberry crown/i, { band: "#e8a030", nbands: 3 }], [/poplar clearwing/i, { ab: "#d8b040", th: "#3a2a20", band: "#2a2018", nbands: 3, bandW: .07, wingC: "#c8b890" }], [/sycamore borer/i, { band: "#e8c040", tip: "#e8802a", tipW: .22 }],
  [/white-lined sphinx/i, { fC: "#6a5238", body: "#6a5238", abd: "#7a6450", abdBars: "#e88a9a", hC: "#d86a7a", thxMark: "rgba(240,236,226,.85)", F: [["band", "#e8e0c8", 7, [20, -6, 100, -14, 190, -16]], ["veins", "rgba(240,236,226,.7)", 1.4, 6]] }],
  [/carolina sphinx/i, { fC: "#7a7670", body: "#6a6660", abdSpots: "#e8c040", F: [["mottle", "rgba(30,28,24,.5)", "rgba(220,214,200,.45)", 40, 8], ["lines", "rgba(30,28,24,.5)", 40, 1]] }],
  [/western poplar sphinx/i, { fC: "#a89a82", body: "#9a8c74", hC: "#c8604a", F: [["band", "rgba(90,74,54,.55)", 6, [60, -24, 64, 0, 56, 20]], ["band", "rgba(90,74,54,.55)", 6, [120, -28, 126, 0, 116, 18]]] }],
  [/great ash sphinx/i, { fC: "#8a8a86", body: "#7a7a76", abdBars: "rgba(30,30,30,.6)", F: [["line", K, 2, [60, 0, 110, -4]], ["line", K, 2, [80, 8, 130, 4]], ["lines", "rgba(30,30,30,.35)", 40, 1]] }],
  [/achemon/i, { fC: "#b89a8a", body: "#a88a7a", hC: "#d87a8a", F: [["spot", "rgba(80,50,40,.8)", 170, -8, 16, 10], ["spot", "rgba(80,50,40,.8)", 60, 10, 14, 9], ["spot", "rgba(80,50,40,.8)", 20, -6, 8, 6]] }],
  [/pink-spotted hawkmoth/i, { fC: "#7a726a", body: "#6a625a", abdBars: "#e888a0", F: [["mottle", "rgba(30,28,24,.5)", "rgba(220,214,200,.4)", 40, 8]] }]
);
})();
/* Native Isle art, last part: species → drawing recipe, canvases, caching, and the public API (window.NIA). */
(function () {
"use strict";
const A = window.NIA3, PL = A.PL, { lt, dk, mix, tone } = A;
const API = {}; window.NIA = API;
const CACHE = new Map();
const mk = () => { const c = document.createElement("canvas"); c.width = c.height = 512; return c };
/* design space → canvas: ground y 296 → 410 */
function frame(ctx, cx, k) { ctx.setTransform(k, 0, 0, k, 256 - cx * k, 410 - A.GY * k) }
function bbox(cs, th) {
  th = th || 24;
  let x0 = 512, y0 = 512, x1 = -1, y1 = -1;
  for (const c of cs) { const d = c.getContext("2d").getImageData(0, 0, 512, 512).data;
    for (let y = 0; y < 512; y += 2) for (let x = 0; x < 512; x += 2) if (d[(y * 512 + x) * 4 + 3] > th) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } }
  return x1 < 0 ? null : [x0, y0, x1, y1];
}
const G = A.GROUPS || {}, SPEC = A.SPEC || [];
function resolve(sp) {
  const base = G[sp.gk] || G["ty:" + sp.ty] || { plan: "beetle", c: "#5a4a3a" };
  const s = Object.assign({ id: sp.id, name: sp.n }, base);
  for (const [re, o] of SPEC) if (re.test(sp.n || "") && (!o.gk || o.gk === sp.gk)) { Object.assign(s, o); break }
  return s;
}
API.resolve = resolve;
API.drawBug = function (sp) {
  const key = "b" + sp.id + (sp.sheen || ""); if (CACHE.has(key)) return CACHE.get(key);
  const s = resolve(sp);
  const L = { WF: mk(), B: mk(), WN: mk() };
  const g = { WF: L.WF.getContext("2d"), B: L.B.getContext("2d"), WN: L.WN.getContext("2d"), pivot: null, flap: null, shadow: 200, cx: s.cx || 330, k: s.k || .86 };
  const paint = () => {
    for (const c of [g.WF, g.B, g.WN]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 512, 512); frame(c, g.cx, g.k) }
    A.seed(A.hash(sp.id)); g.pivot = null; g.flap = null;
    try { (PL[s.plan] || PL.beetle)(g, s) } catch (e) { console.warn("art", sp.n, e) }
    for (const c of [g.WF, g.B, g.WN]) c.setTransform(1, 0, 0, 1, 0, 0);
  };
  paint();
  // fit: measure what was drawn, then redraw centred and scaled to fill the card the same way for every species
  if (!s.noFit) {
    const bb = bbox([L.WF, L.B, L.WN]);
    if (bb) {
      const w = bb[2] - bb[0], h = 410 - bb[1];
      const f = Math.min(440 / w, 330 / Math.max(h, 1), 2.2);
      if (Math.abs(f - 1) > .03 || Math.abs((bb[0] + bb[2]) / 2 - 256) > 6) {
        const xc = g.cx + ((bb[0] + bb[2]) / 2 - 256) / g.k;
        g.k *= f; g.cx = xc; paint();
      }
    }
  }
  // event forms get a sheen over the art
  const SH = { frost: ["rgba(215,245,255,.42)", "rgba(150,200,255,.3)"], gold: ["rgba(255,230,140,.4)", "rgba(255,190,60,.25)"], uv: ["rgba(120,255,220,.4)", "rgba(60,200,255,.3)"], prism: ["rgba(255,180,230,.3)", "rgba(160,220,255,.3)"] }[sp.sheen];
  if (SH) for (const c of [g.B, g.WN, g.WF]) { c.globalCompositeOperation = "source-atop"; const gr = c.createLinearGradient(0, 100, 512, 420); gr.addColorStop(0, SH[0]); gr.addColorStop(1, SH[1]); c.fillStyle = gr; c.fillRect(0, 0, 512, 512); c.globalCompositeOperation = "source-over" }
  const piv = g.pivot ? [256 + (g.pivot[0] - g.cx) * g.k, 410 + (g.pivot[1] - A.GY) * g.k] : null;
  const shadowPx = g.shadow * g.k;
  const out = { layers: L, pivot: piv, flap: g.flap, shadow: shadowPx };
  const comp = mk(); const cx = comp.getContext("2d"); A.ground(cx, 256 + (g.shadowX || 0), 412, shadowPx * .55, 14, .3); cx.drawImage(L.WF, 0, 0); cx.drawImage(L.B, 0, 0); cx.drawImage(L.WN, 0, 0); out.full = comp;
  const bare = mk(); const bx = bare.getContext("2d"); bx.drawImage(L.WF, 0, 0); bx.drawImage(L.B, 0, 0); bx.drawImage(L.WN, 0, 0); out.bare = bare;
  CACHE.set(key, out); return out;
};
API.drawEgg = function (sp, els) { const key = "e" + sp.id; if (CACHE.has(key)) return CACHE.get(key); const c = mk(); const x = c.getContext("2d"); A.seed(A.hash(sp.id)); try { PL.egg(x, sp, els) } catch (e) { console.warn("egg", sp.n, e) } x.setTransform(1, 0, 0, 1, 0, 0); CACHE.set(key, c); return c };
/* plants: design ground y 392 sits on canvas y 410; anything too big is scaled down to fit and centred */
API.drawPlant = function (p, rec) {
  const key = "p" + p.id + (p.holiday ? "h" : ""); if (CACHE.has(key)) return CACHE.get(key);
  const c = mk(); const x = c.getContext("2d");
  const paint = (cx, k) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 512, 512); x.setTransform(k, 0, 0, k, 256 - cx * k, 410 - 392 * k); A.seed(A.hash(p.id)); try { PL.plant(x, p, rec) } catch (e) { console.warn("plant", p.n, e) } x.setTransform(1, 0, 0, 1, 0, 0) };
  const k0 = .6; paint(300, k0);
  const bb = bbox([c], 90);
  if (bb) { const w = bb[2] - bb[0], h = 410 - bb[1]; const k = k0 * Math.min(470 / w, 380 / h, 1.8 / k0); const mid = (bb[0] + bb[2]) / 2; paint(300 + (mid - 256) / k0, k) } else paint(300, 1)
  CACHE.set(key, c); return c;
};
})();
