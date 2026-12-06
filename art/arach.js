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
