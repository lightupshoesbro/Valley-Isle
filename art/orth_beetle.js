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
