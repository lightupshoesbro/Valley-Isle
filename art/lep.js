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
