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
