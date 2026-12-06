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
