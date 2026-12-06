/* Native Isle: painted 2D creature art. Every bug is drawn on canvas in a soft "animated" illustration style:
   shaded, outlined body parts with rim light and gloss, jointed legs, glossy cartoon eyes and patterned wings.
   Drawings face right on a 512 x 512 canvas with the ground line at y = 410. Wings that flap go on their own layers. */
(function () {
"use strict";
const A = {}; window.NIA = A;
const TAU = Math.PI * 2, OUT = "#2b1d14", GROUND = 410;
/* ---------- colour helpers ---------- */
function rgb(c) { c = c.replace("#", ""); if (c.length === 3) c = c.split("").map(q => q + q).join(""); const n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] }
const hex = a => "#" + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * t)) };
const lt = (c, t) => mix(c, "#ffffff", t), dk = (c, t) => mix(c, "#000000", t);
const rgba = (c, a) => { const p = rgb(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})` };
function hsl(c) { let [r, g, b] = rgb(c).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6 } return [h, s, l] }
function fromHsl(h, s, l) { h = ((h % 1) + 1) % 1; const f = n => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)) }; return hex([f(0) * 255, f(8) * 255, f(4) * 255]) }
const shiftC = (c, dh, ds, dl) => { const [h, s, l] = hsl(c); return fromHsl(h + dh, Math.max(0, Math.min(1, s + ds)), Math.max(.03, Math.min(.97, l + dl))) };
function hash(s) { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
const rng = seed => { let a = seed >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
A.mix = mix; A.lt = lt; A.dk = dk; A.hash = hash;
/* ---------- shapes ---------- */
function E(cx, cy, rx, ry, rot) { return { p(x) { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot || 0, 0, TAU) }, bb: [cx, cy, Math.max(rx, ry)], pts: Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU, c = Math.cos(rot || 0), s = Math.sin(rot || 0), px = Math.cos(a) * rx, py = Math.sin(a) * ry; return [cx + px * c - py * s, cy + px * s + py * c] }) } }
function P(pts) { let mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9; for (const [a, b] of pts) { mnx = Math.min(mnx, a); mxx = Math.max(mxx, a); mny = Math.min(mny, b); mxy = Math.max(mxy, b) } return { p(x) { smooth(x, pts) }, bb: [(mnx + mxx) / 2, (mny + mxy) / 2, Math.max(mxx - mnx, mxy - mny) / 2], pts } }
function smooth(x, pts) { const n = pts.length; x.beginPath(); const m = (i) => { const a = pts[i % n], b = pts[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; let s = m(n - 1); x.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(i); x.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]) } x.closePath() }
/* fill a shape with shading, an optional pattern, gloss, rim light and a soft dark outline */
function paint(x, sh, col, o) {
  o = o || {}; const [cx, cy, r] = sh.bb;
  x.save(); sh.p(x); x.fillStyle = col; x.fill(); x.clip();
  if (o.pat) o.pat(x, cx, cy, r);
  const lx = cx - r * .42, ly = cy - r * .55;
  let g = x.createRadialGradient(lx, ly, r * .04, cx, cy, r * 1.18);
  g.addColorStop(0, `rgba(255,255,255,${o.flat ? .25 : .45})`); g.addColorStop(.38, "rgba(255,255,255,0)"); g.addColorStop(.75, "rgba(40,20,40,.08)"); g.addColorStop(1, `rgba(40,20,40,${o.flat ? .25 : .36})`);
  x.fillStyle = g; x.fillRect(cx - r * 2.2, cy - r * 2.2, r * 4.4, r * 4.4);
  // cool bounce light along the lower edge
  g = x.createLinearGradient(0, cy + r * .35, 0, cy + r); g.addColorStop(0, "rgba(150,200,255,0)"); g.addColorStop(1, "rgba(150,200,255,.18)"); x.fillStyle = g; x.fillRect(cx - r * 2.2, cy, r * 4.4, r * 2.2);
  // edge darkening for volume, then a soft rim light on the shadow side
  sh.p(x); x.lineWidth = Math.max(6, r * .22); x.strokeStyle = rgba(dk(col, .55), .22); x.stroke();
  if (!o.flat) { x.save(); x.translate(-r * .09, -r * .11); sh.p(x); x.lineWidth = Math.max(3, r * .07); x.strokeStyle = rgba(lt(col, .75), .3); x.stroke(); x.restore() }
  if (o.fur) furInside(x, sh, col, o.fur);
  if (o.gloss) { x.fillStyle = `rgba(255,255,255,${o.gloss})`; x.beginPath(); x.ellipse(cx - r * .35, cy - r * .5, r * .32, r * .13, -.45, 0, TAU); x.fill(); x.fillStyle = `rgba(255,255,255,${o.gloss * .8})`; x.beginPath(); x.arc(cx + r * .02, cy - r * .62, r * .06, 0, TAU); x.fill() }
  x.restore();
  if (o.furEdge) furEdge(x, sh, o.furEdge[0], o.furEdge[1], o.furEdge[2]);
  if (o.noOutline) return;
  sh.p(x); x.lineJoin = "round"; x.lineWidth = o.lw || 5; x.strokeStyle = o.oc || OUT; x.stroke();
}
function furInside(x, sh, col, n) { const R = rng(hash(sh.bb.join())); const [cx, cy, r] = sh.bb; x.lineCap = "round"; for (let i = 0; i < n; i++) { const a = R() * TAU, d = R() * r, px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d * .8; x.strokeStyle = R() < .5 ? rgba(lt(col, .35), .5) : rgba(dk(col, .3), .45); x.lineWidth = 1.6 + R() * 1.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - .5) * 8, py + 4 + R() * 8); x.stroke() } }
function furEdge(x, sh, col, len, n) { const R = rng(hash(sh.bb.join() + "e")); const pts = sh.pts; const [cx, cy] = sh.bb; x.lineCap = "round"; for (let i = 0; i < (n || 90); i++) { const t = R() * pts.length, i0 = Math.floor(t) % pts.length, i1 = (i0 + 1) % pts.length, f = t - Math.floor(t); const px = pts[i0][0] + (pts[i1][0] - pts[i0][0]) * f, py = pts[i0][1] + (pts[i1][1] - pts[i0][1]) * f; const dx = px - cx, dy = py - cy, dl = Math.hypot(dx, dy) || 1; const L = len * (.5 + R() * .7); x.strokeStyle = R() < .3 ? rgba(lt(col, .4), .9) : col; x.lineWidth = 2 + R() * 2; x.beginPath(); x.moveTo(px - dx / dl * 4, py - dy / dl * 4); x.quadraticCurveTo(px + dx / dl * L * .6 + (R() - .5) * 6, py + dy / dl * L * .6, px + dx / dl * L, py + dy / dl * L + 2); x.stroke() } }
/* jointed leg through points, tapering */
function leg(x, pts, w, col, o) {
  o = o || {}; x.lineCap = "round"; x.lineJoin = "round";
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < pts.length - 1; i++) {
      const ww = w * (1 - i / (pts.length) * .55); const [a, b] = [pts[i], pts[i + 1]];
      x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]);
      if (pass === 0) { x.strokeStyle = OUT; x.lineWidth = ww + 5 } else if (pass === 1) { x.strokeStyle = col; x.lineWidth = ww } else { x.strokeStyle = rgba(lt(col, .45), .7); x.lineWidth = Math.max(1, ww * .28); x.beginPath(); x.moveTo(a[0] - 1, a[1] - 1.5); x.lineTo(a[0] + (b[0] - a[0]) * .7 - 1, a[1] + (b[1] - a[1]) * .7 - 1.5) }
      x.stroke();
    }
  }
  if (o.hair) { const R = rng(hash(pts.join())); x.strokeStyle = rgba(o.hair, .85); x.lineWidth = 1.4; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; for (let k = 0; k < 7; k++) { const f = R(); const px = a[0] + (b[0] - a[0]) * f, py = a[1] + (b[1] - a[1]) * f; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - .3) * 9, py - 4 - R() * 6); x.stroke() } } }
  if (o.spines) { x.strokeStyle = OUT; x.lineWidth = 2; const [a, b] = [pts[pts.length - 3] || pts[0], pts[pts.length - 2]]; for (let k = 1; k < 5; k++) { const f = k / 5, px = a[0] + (b[0] - a[0]) * f, py = a[1] + (b[1] - a[1]) * f; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 6, py - 4); x.stroke() } }
}
/* glossy cartoon eye */
function eye(x, cx, cy, r, col, o) {
  o = o || {}; const g = x.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r);
  g.addColorStop(0, lt(col, .35)); g.addColorStop(.6, col); g.addColorStop(1, dk(col, .55));
  x.beginPath(); x.ellipse(cx, cy, r * (o.sx || 1), r * (o.sy || 1), o.rot || 0, 0, TAU); x.fillStyle = g; x.fill(); x.lineWidth = 3; x.strokeStyle = OUT; x.stroke();
  if (o.facet) { x.save(); x.clip(); x.strokeStyle = "rgba(255,255,255,.08)"; x.lineWidth = 1; for (let i = -r; i < r; i += 5) { x.beginPath(); x.moveTo(cx + i, cy - r); x.lineTo(cx + i + r * .4, cy + r); x.stroke() } x.restore() }
  x.fillStyle = "rgba(255,255,255,.95)"; x.beginPath(); x.ellipse(cx - r * .3, cy - r * .35, r * .32, r * .26, -.5, 0, TAU); x.fill();
  x.fillStyle = "rgba(255,255,255,.75)"; x.beginPath(); x.arc(cx + r * .32, cy + r * .3, r * .12, 0, TAU); x.fill();
}
function antenna(x, pts, w, col, o) {
  o = o || {}; x.lineCap = "round";
  const draw = () => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) x.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else for (const p of pts.slice(1)) x.lineTo(p[0], p[1]); };
  draw(); x.strokeStyle = OUT; x.lineWidth = w + 3.5; x.stroke(); draw(); x.strokeStyle = col; x.lineWidth = w; x.stroke();
  const t = pts[pts.length - 1];
  if (o.club) { paint(x, E(t[0], t[1], o.club, o.club * .75, .4), o.clubC || col, { lw: 3 }) }
  if (o.feather) { const b = pts[0]; x.strokeStyle = rgba(col, .9); x.lineWidth = 1.6; const n = 16; for (let i = 2; i < n; i++) { const f = i / n; const px = b[0] + (t[0] - b[0]) * f, py = b[1] + (t[1] - b[1]) * f - Math.sin(f * Math.PI) * 6; const L = o.feather * Math.sin(f * Math.PI); x.beginPath(); x.moveTo(px, py); x.lineTo(px - L * .5, py - L); x.moveTo(px, py); x.lineTo(px + L * .7, py - L * .5); x.stroke() } }
  if (o.lamella) { for (let i = 0; i < 3; i++) paint(x, E(t[0] + i * 3, t[1] - 4 + i * 5, 7, 3.5, -.6), o.lamella, { lw: 2.5 }) }
}
let SHW = 150;
function ground(x, w, alpha) { if (x && x.canvas && x.canvas.__noShadow) { SHW = w; return }  const g = x.createRadialGradient(256, GROUND, 4, 256, GROUND, w); g.addColorStop(0, `rgba(30,25,15,${alpha || .3})`); g.addColorStop(1, "rgba(30,25,15,0)"); x.fillStyle = g; x.beginPath(); x.ellipse(256, GROUND + 2, w, w * .16, 0, 0, TAU); x.fill() }
/* translucent wing */
function wing(x, sh, tint, o) {
  o = o || {}; const [cx, cy, r] = sh.bb;
  x.save(); sh.p(x);
  const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, rgba(lt(tint, .55), o.a || .42)); g.addColorStop(.5, rgba(tint, (o.a || .42) * .75)); g.addColorStop(1, rgba(lt(tint, .3), o.a || .42));
  x.fillStyle = g; x.fill(); x.clip();
  if (o.iris) { const h = x.createLinearGradient(cx - r, cy, cx + r, cy - r * .6); h.addColorStop(0, "rgba(120,255,220,0)"); h.addColorStop(.45, "rgba(150,200,255,.22)"); h.addColorStop(.6, "rgba(255,160,230,.2)"); h.addColorStop(1, "rgba(255,240,160,0)"); x.fillStyle = h; x.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4) }
  if (o.pat) o.pat(x, cx, cy, r);
  if (o.veins) { x.strokeStyle = rgba(o.vc || "#3a2a1a", .55); x.lineWidth = 1.4; for (const v of o.veins) { x.beginPath(); x.moveTo(v[0], v[1]); x.quadraticCurveTo(v[2], v[3], v[4], v[5]); x.stroke() } }
  x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.ellipse(cx - r * .25, cy - r * .3, r * .5, r * .1, (o.gr || -.4), 0, TAU); x.fill();
  x.restore(); sh.p(x); x.lineWidth = o.lw || 2.5; x.strokeStyle = rgba(o.oc || "#2b1d14", .75); x.stroke();
}
/* ---------- patterns ---------- */
const PAT = {
  bands(c, n, x0, x1, w) { return (x, cx, cy, r) => { x.fillStyle = c; const a = x0 == null ? cx - r : x0, b = x1 == null ? cx + r : x1; for (let i = 0; i < n; i++) { const px = a + (b - a) * (i + .5) / n; x.fillRect(px - (w || (b - a) / n * .45) / 2, cy - r * 1.5, w || (b - a) / n * .45, r * 3) } } },
  stripesH(c, n, w) { return (x, cx, cy, r) => { x.fillStyle = c; for (let i = 0; i < n; i++) { const py = cy - r + (2 * r) * (i + .5) / n; x.fillRect(cx - r * 1.5, py - (w || 4) / 2, r * 3, w || 4) } } },
  spots(c, L) { return (x) => { x.fillStyle = c; for (const s of L) { x.beginPath(); x.ellipse(s[0], s[1], s[2], s[3] || s[2], 0, 0, TAU); x.fill() } } },
  dots(c, n, rr, seed) { return (x, cx, cy, r) => { const R = rng(seed || 7); x.fillStyle = c; for (let i = 0; i < n; i++) { x.beginPath(); x.arc(cx + (R() - .5) * r * 1.9, cy + (R() - .5) * r * 1.6, rr * (.6 + R() * .7), 0, TAU); x.fill() } } },
  metal(c1, c2) { return (x, cx, cy, r) => { const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, c1); g.addColorStop(.5, c2); g.addColorStop(1, c1); x.fillStyle = g; x.globalAlpha = .65; x.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4); x.globalAlpha = 1 } },
  ridges(c, n) { return (x, cx, cy, r) => { x.strokeStyle = c; x.lineWidth = 2.2; for (let i = 1; i < n; i++) { const py = cy - r + 2 * r * i / n; x.beginPath(); x.moveTo(cx - r * 1.2, py); x.quadraticCurveTo(cx, py - r * .25, cx + r * 1.2, py + r * .1); x.stroke() } } },
  chevron(c, n) { return (x, cx, cy, r) => { x.strokeStyle = c; x.lineWidth = 4; for (let i = 0; i < n; i++) { const px = cx - r * .8 + i * r * 1.6 / n; x.beginPath(); x.moveTo(px, cy - r * .5); x.lineTo(px + r * .18, cy); x.lineTo(px, cy + r * .5); x.stroke() } } },
  multi(...a) { return (x, cx, cy, r) => a.forEach(f => f && f(x, cx, cy, r)) },
};
A.PAT = PAT;
/* ======================================================================
   BODY PLANS. g = { B, WF, WN } contexts; s = resolved palette. Each plan sets g.pivot (wing base) and g.flap.
   ====================================================================== */
const PL = {};
/* ----- beetles and their kin ----- */
function beetleLegs(x, s, near, o) {
  o = o || {}; const lc = near ? s.leg : dk(s.leg, .3); const w = o.w || 9; const dx = near ? 0 : 16, dy = near ? 0 : -8;
  const L = o.legs || [[[215, 318], [188, 352], [160, 402]], [[262, 328], [272, 366], [252, 404]], [[318, 326], [362, 360], [388, 404]]];
  for (const p of L) leg(x, p.map(([a, b]) => [a + dx, b + dy]).concat([[p[2][0] + dx + (near ? 10 : 8), p[2][1] + dy + 2]]), w, lc, { spines: o.spines });
}
PL.beetle = (g, s) => {
  const x = g.B; const k = s.plan; ground(x, 170);
  const el = { beetle: E(318, 288, 100, 62, -.04), ladybug: E(305, 282, 95, 84, 0), scarab: E(318, 280, 108, 78, -.05), weevil: E(318, 285, 88, 68, -.08), longhorn: E(338, 290, 124, 44, -.03), firefly: E(330, 292, 118, 40, -.02), darkling: E(320, 285, 104, 66, -.08), rove: E(345, 300, 110, 32, -.03), blister: E(335, 295, 115, 42, -.03) }[s.shape || "beetle"];
  beetleLegs(x, s, false, { spines: s.spines, w: s.legW });
  if (s.shape === "rove") paint(x, E(300, 302, 60, 30, 0), s.c, { lw: 4 }); // abdomen under short elytra
  // head
  const hx = s.shape === "ladybug" ? 196 : s.shape === "longhorn" || s.shape === "firefly" ? 196 : 178, hy = s.shape === "ladybug" ? 300 : 292;
  if (s.shape === "weevil") { paint(x, P([[175, 280], [120, 310], [96, 330], [92, 322], [118, 298], [160, 268]]), s.c2 || s.c, { lw: 4.5 }); antenna(x, [[132, 300], [118, 270], [134, 256]], 3.5, s.leg, { club: 7 }) }
  paint(x, E(hx, hy, 34, 31), s.head || dk(s.c, .25), { gloss: .35 });
  eye(x, hx - 6, hy - 8, 10, s.eye || "#1a1a22");
  if (s.mandibles) { leg(x, [[hx - 28, hy + 10], [hx - 46, hy + 16], [hx - 40, hy + 28]], 6, dk(s.leg, .2)) }
  // antennae
  if (s.shape !== "weevil") { const ac = s.ant || s.leg; if (s.shape === "longhorn") { antenna(x, [[hx - 10, hy - 22], [300, 120], [470, 150]], 4, ac); const R = rng(3); x.fillStyle = rgba(lt(ac, .4), .6); for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(240 + i * 25, 135 + Math.sin(i) * 4, 2.5, 0, TAU); x.fill() } } else if (s.shape === "scarab") antenna(x, [[hx - 18, hy - 6], [hx - 40, hy - 20], [hx - 46, hy - 36]], 3.5, ac, { lamella: s.c2 || ac }); else if (s.shape === "ladybug") antenna(x, [[hx - 18, hy - 12], [hx - 34, hy - 24], [hx - 38, hy - 38]], 3, ac, { club: 4.5 }); else antenna(x, [[hx - 14, hy - 20], [hx - 45, hy - 75], [hx - 82, hy - 88]], 3.5, ac, { club: s.club }) }
  // pronotum
  const pr = s.shape === "ladybug" ? E(228, 274, 38, 40) : s.shape === "longhorn" || s.shape === "firefly" ? E(228, 286, 40, 30) : E(226, 278, 46, 46, -.1);
  paint(x, pr, s.pro || s.c, { gloss: s.gloss || .5, pat: s.proPat });
  // elytra
  paint(x, el, s.c, { gloss: s.gloss || .55, pat: s.pat, fur: s.fur });
  // suture line
  const [ex, ey, er] = el.bb; x.strokeStyle = rgba(dk(s.c, .6), .55); x.lineWidth = 2.5; x.beginPath(); x.moveTo(ex - er * .92, ey - er * .3); x.quadraticCurveTo(ex, ey - er * .58, ex + er * .95, ey + er * .05); x.stroke();
  if (s.glow) { const gg = x.createRadialGradient(440, 300, 4, 440, 300, 60); gg.addColorStop(0, "rgba(255,250,150,.95)"); gg.addColorStop(1, "rgba(255,240,120,0)"); x.fillStyle = gg; x.beginPath(); x.arc(440, 300, 60, 0, TAU); x.fill() }
  beetleLegs(x, s, true, { spines: s.spines, w: s.legW });
};
PL.shield = (g, s) => {
  const x = g.B; ground(x, 160); beetleLegs(x, s, false, { w: 8 });
  paint(x, E(178, 300, 28, 24), dk(s.c, .2), { gloss: .3 }); eye(x, 170, 292, 8, s.eye || "#5a2a1a");
  antenna(x, [[160, 288], [130, 240], [110, 228]], 3.5, s.leg);
  const body = P([[200, 262], [250, 236], [330, 240], [420, 276], [440, 300], [400, 330], [300, 340], [210, 330]]);
  paint(x, body, s.c, { gloss: .45, pat: s.pat });
  paint(x, P([[250, 262], [330, 258], [300, 320]]), s.c2 || lt(s.c, .2), { lw: 3.5, flat: 1 });
  x.fillStyle = rgba(dk(s.c, .5), .4); for (let i = 0; i < 40; i++) { const R = rng(i + 3); x.beginPath(); x.arc(220 + R() * 200, 250 + R() * 80, 1.5, 0, TAU); x.fill() }
  beetleLegs(x, s, true, { w: 8 });
};
PL.truebug = (g, s) => {
  const x = g.B; ground(x, 170); const long = s.shape === "assassin";
  beetleLegs(x, s, false, { w: long ? 6 : 8, legs: long ? [[[205, 318], [170, 330], [140, 402]], [[262, 326], [282, 300], [300, 404]], [[318, 322], [380, 290], [420, 404]]] : null });
  paint(x, E(long ? 155 : 175, 296, long ? 34 : 26, 18, -.1), s.head || dk(s.c, .2), { gloss: .3 }); eye(x, long ? 150 : 168, 290, 8, s.eye || "#3a1a1a");
  leg(x, [[150, 306], [128, 330]], 4, dk(s.c, .3));
  antenna(x, [[160, 284], [140, 220], [96, 196]], 3.5, s.leg, { club: s.club || 0 });
  paint(x, P([[195, 290], [240, 262], [285, 270], [300, 300], [250, 320], [200, 318]]), s.pro || s.c, { gloss: .45, pat: s.proPat });
  const wingP = P([[270, 270], [360, 262], [440, 282], [450, 306], [380, 322], [280, 318]]);
  paint(x, wingP, s.c, { gloss: .45, pat: s.pat });
  paint(x, P([[400, 282], [452, 290], [456, 312], [410, 316]]), rgba(dk(s.c, .5), .9), { lw: 3, flat: 1 });
  if (s.leafLeg) paint(x, P([[350, 330], [395, 336], [410, 360], [372, 352]]), s.c2 || s.c, { lw: 3.5 });
  beetleLegs(x, s, true, { w: long ? 6 : 8, legs: long ? [[[200, 322], [160, 345], [126, 404]], [[258, 328], [270, 330], [282, 404]], [[312, 326], [360, 300], [400, 404]]] : null });
};
PL.waterbug = (g, s) => {
  const x = g.B; ground(x, 180); const toad = s.shape === "toad";
  beetleLegs(x, s, false, { w: 10 });
  paint(x, E(toad ? 190 : 170, 296, toad ? 40 : 30, toad ? 30 : 22), dk(s.c, .15), { gloss: .3 });
  eye(x, toad ? 176 : 160, toad ? 280 : 288, toad ? 16 : 8, s.eye || "#3a2a1a");
  if (toad) eye(x, 210, 276, 13, s.eye || "#3a2a1a");
  paint(x, E(300, 292, 120, 52, -.03), s.c, { gloss: .4, pat: s.pat || (toad ? PAT.dots(dk(s.c, .25), 30, 6, 4) : PAT.ridges(rgba(dk(s.c, .4), .5), 6)) });
  if (!toad) leg(x, [[190, 312], [150, 300], [122, 330], [140, 338]], 12, s.leg);
  beetleLegs(x, s, true, { w: 11, legs: [[[215, 318], [190, 350], [170, 402]], [[268, 330], [282, 366], [266, 404]], [[330, 330], [400, 350], [450, 380]]] });
};
PL.cicada = (g, s) => {
  const x = g.B; ground(x, 170); beetleLegs(x, s, false, { w: 8 });
  wing(g.B, P([[220, 240], [330, 200], [450, 230], [470, 270], [420, 300], [240, 290]]), "#d8f0f0", { a: .45, iris: 1, veins: [[230, 260, 330, 230, 460, 252], [240, 280, 340, 270, 430, 292]] });
  paint(x, E(250, 290, 90, 42), s.c, { gloss: .4, pat: PAT.ridges(rgba(dk(s.c, .5), .5), 6) });
  paint(x, E(185, 286, 40, 40), s.c2 || s.c, { gloss: .45 });
  eye(x, 160, 268, 16, s.eye || "#6a3a2a"); eye(x, 200, 262, 7, "#d84a3a");
  wing(g.B, P([[225, 250], [340, 222], [470, 248], [480, 282], [420, 302], [240, 296]]), "#e0f6f2", { a: .38, iris: 1, veins: [[240, 270, 340, 246, 470, 268], [250, 290, 340, 286, 440, 296]] });
  beetleLegs(x, s, true, { w: 8 });
};
PL.hopper = (g, s) => {
  const x = g.B; ground(x, 150); const tree = s.shape === "tree";
  beetleLegs(x, s, false, { w: 7, legs: [[[215, 318], [196, 352], [176, 402]], [[262, 326], [272, 364], [256, 404]], [[300, 324], [350, 346], [380, 404]]] });
  const body = tree ? P([[175, 300], [210, 250], [260, 200], [300, 230], [420, 290], [430, 312], [300, 330], [190, 328]]) : P([[160, 300], [200, 268], [300, 264], [450, 290], [460, 306], [320, 322], [190, 324]]);
  paint(x, body, s.c, { gloss: .45, pat: s.pat });
  paint(x, E(172, 302, 28, 24), s.head || lt(s.c, .1), { gloss: .4 });
  eye(x, 166, 292, 9, s.eye || "#2a2a2a");
  if (tree) leg(x, [[262, 210], [280, 170], [300, 162]], 6, s.c2 || dk(s.c, .2));
  beetleLegs(x, s, true, { w: 7, legs: [[[215, 318], [196, 352], [176, 402]], [[262, 326], [272, 364], [256, 404]], [[300, 324], [350, 346], [380, 404]]] });
};
PL.aphid = (g, s) => {
  const x = g.B; ground(x, 150);
  for (let i = 0; i < 4; i++) paint(x, E(220 + i * 60, 300 - (i % 2) * 18, 60, 52), "#f6f2ea", { flat: 1, furEdge: ["#ffffff", 14, 60], lw: 3.5, oc: "#9a8a8a" });
  paint(x, E(300, 312, 70, 44), s.c, { gloss: .4, lw: 4 });
  eye(x, 248, 300, 9, "#1a1a1a");
  x.fillStyle = "#fffaf0"; for (let i = 0; i < 30; i++) { const R = rng(i); x.beginPath(); x.arc(180 + R() * 240, 250 + R() * 80, 3 + R() * 6, 0, TAU); x.fill() }
};
/* ----- butterflies and moths ----- */
const FW = { std: [[0, 0], [18, -66], [50, -126], [96, -166], [138, -174], [160, -146], [162, -100], [144, -60], [96, -24], [34, -2]], hook: [[0, 0], [24, -62], [62, -120], [110, -150], [134, -140], [134, -96], [110, -50], [60, -14]], round: [[0, 0], [16, -60], [48, -116], [92, -148], [132, -150], [150, -120], [146, -80], [120, -42], [70, -12], [24, 2]], moth: [[0, 0], [40, -40], [100, -90], [168, -120], [190, -96], [170, -50], [110, -12], [40, 4]], sphinx: [[0, 0], [50, -36], [120, -80], [200, -110], [214, -92], [170, -50], [100, -14], [40, 2]], clear: [[0, 0], [50, -30], [120, -66], [170, -80], [176, -62], [120, -30], [60, -4]] };
const HW = { std: [[0, 6], [46, -18], [102, -30], [144, -4], [140, 44], [100, 76], [46, 62], [12, 32]], tail: [[0, 6], [46, -18], [102, -30], [144, -4], [138, 40], [146, 96], [128, 100], [114, 66], [80, 74], [36, 56], [10, 30]], round: [[0, 6], [44, -14], [92, -22], [126, 4], [118, 44], [80, 64], [34, 50], [8, 26]], moth: [[2, 4], [60, -2], [112, 6], [118, 34], [82, 54], [30, 36]], small: [[2, 4], [40, -2], [74, 8], [80, 30], [50, 44], [16, 30]] };
function wingPath(x, pts, ox, oy, rot, sc, sy) { const c = Math.cos(rot), s = Math.sin(rot); const T = pts.map(([a, b]) => { a *= sc; b *= sc * (sy || 1); return [ox + a * c - b * s, oy + a * s + b * c] }); return P(T) }
function bfWing(x, sh, s, fore, far) {
  const base = far ? dk(fore ? s.c : (s.hw || s.c), .22) : (fore ? s.c : (s.hw || s.c));
  if (s.clear && fore) { wing(x, sh, "#f0ece0", { a: .4, iris: 1 }); return }
  paint(x, sh, base, {
    flat: 1, lw: 4, pat: (xx, cx, cy, r) => {
      const pts = sh.pts; const p0 = pts[0];
      // base hairs / darker base
      let g = xx.createRadialGradient(p0[0], p0[1], 2, p0[0], p0[1], r * .9); g.addColorStop(0, rgba(s.base || dk(base, .35), .9)); g.addColorStop(1, rgba(base, 0)); xx.fillStyle = g; xx.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4);
      { const R = rng(hash(s.k) + (fore ? 7 : 9)); for (let i = 0; i < 70; i++) { xx.fillStyle = R() < .5 ? "rgba(0,0,0,.07)" : "rgba(255,255,255,.08)"; xx.beginPath(); xx.ellipse(cx + (R() - .5) * r * 2, cy + (R() - .5) * r * 2, 2 + R() * 4, 1 + R() * 2, R() * 3, 0, TAU); xx.fill() } }
      if (!s.veins && !s.clear) { xx.strokeStyle = rgba(dk(base, .45), .32); xx.lineWidth = 1.6; for (let i = 2; i < pts.length - 1; i++) { xx.beginPath(); xx.moveTo(p0[0], p0[1]); xx.quadraticCurveTo((p0[0] + pts[i][0]) / 2 + 5, (p0[1] + pts[i][1]) / 2 - 5, pts[i][0], pts[i][1]); xx.stroke() } }
      if (!s.border) { sh.p(xx); xx.lineWidth = 10; xx.strokeStyle = rgba(dk(base, .4), .35); xx.stroke() }
      if (s.veins) { xx.strokeStyle = s.veins; xx.lineWidth = 3; for (let i = 2; i < pts.length - 1; i++) { xx.beginPath(); xx.moveTo(p0[0], p0[1]); xx.quadraticCurveTo((p0[0] + pts[i][0]) / 2 + 6, (p0[1] + pts[i][1]) / 2 - 6, pts[i][0], pts[i][1]); xx.stroke() } }
      if (s.band && (fore ? s.band[0] : s.band[1])) { xx.fillStyle = s.bandC || "#ffffff"; xx.globalAlpha = .95; const a = pts[Math.floor(pts.length * .3)], b = pts[Math.floor(pts.length * .75)]; xx.beginPath(); xx.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1]) * .5, r * .12, Math.atan2(b[1] - a[1], b[0] - a[0]), 0, TAU); xx.fill(); xx.globalAlpha = 1 }
      if (s.stripes && fore) { xx.fillStyle = s.stripes; for (let i = 0; i < 4; i++) { const t = .15 + i * .22; const q = pts[Math.min(pts.length - 1, Math.floor(1 + t * 5))]; xx.beginPath(); xx.moveTo(p0[0] + (q[0] - p0[0]) * .1, p0[1] + (q[1] - p0[1]) * .1); xx.lineTo(q[0] + 8, q[1]); xx.lineTo(q[0] - 10, q[1] + 6); xx.closePath(); xx.lineWidth = 12; xx.strokeStyle = s.stripes; xx.stroke() } }
      if (s.tip && fore) { const q = pts[Math.floor(pts.length * .45)]; xx.fillStyle = s.tip; xx.beginPath(); xx.ellipse(q[0], q[1], r * .55, r * .4, 0, 0, TAU); xx.fill(); if (s.tipSpots) { xx.fillStyle = s.tipSpots; for (let i = 0; i < 4; i++) { xx.beginPath(); xx.arc(q[0] - 26 + i * 10, q[1] + 14 - i * 9, 5, 0, TAU); xx.fill() } } }
      if (s.border) { sh.p(xx); xx.lineWidth = s.borderW || 18; xx.strokeStyle = s.border; xx.stroke(); if (s.borderDots) { xx.fillStyle = s.borderDots; for (let i = 2; i < pts.length - 1; i++) { xx.beginPath(); xx.arc(pts[i][0] + (cx - pts[i][0]) * .08, pts[i][1] + (cy - pts[i][1]) * .08, 3.2, 0, TAU); xx.fill() } } }
      if (s.spots && (fore || s.hwSpots)) { xx.fillStyle = s.spots; const R = rng(hash(s.k) + (fore ? 1 : 2)); for (let i = 0; i < (s.nSpots || 5); i++) { const q = pts[1 + Math.floor(R() * (pts.length - 2))]; xx.beginPath(); xx.arc(cx + (q[0] - cx) * .55, cy + (q[1] - cy) * .55, 5 + R() * 6, 0, TAU); xx.fill() } }
      if (s.eyes && (!fore || s.eyes === "both")) { const q = pts[Math.floor(pts.length * .5)]; const ex = cx + (q[0] - cx) * .45, ey = cy + (q[1] - cy) * .45; xx.fillStyle = "#f2e6c8"; xx.beginPath(); xx.arc(ex, ey, 15, 0, TAU); xx.fill(); xx.fillStyle = s.eyeC || "#2a3a6a"; xx.beginPath(); xx.arc(ex, ey, 11, 0, TAU); xx.fill(); xx.fillStyle = "#1a1a1a"; xx.beginPath(); xx.arc(ex, ey, 6, 0, TAU); xx.fill(); xx.fillStyle = "#fff"; xx.beginPath(); xx.arc(ex - 3, ey - 3, 2.4, 0, TAU); xx.fill() }
      if (s.zig) { xx.strokeStyle = s.zig; xx.lineWidth = 2.5; for (let k = 0; k < 3; k++) { xx.beginPath(); for (let i = 0; i <= 8; i++) { const px = cx - r * .9 + i * r * .22, py = cy - r * .5 + k * r * .4 + (i % 2 ? 8 : -6); i ? xx.lineTo(px, py) : xx.moveTo(px, py) } xx.stroke() } }
      if (s.orangeSpot && !fore) { xx.fillStyle = "#f08a2a"; const q = pts[Math.floor(pts.length * .55)]; xx.beginPath(); xx.arc(q[0] - 10, q[1] - 6, 9, 0, TAU); xx.fill() }
    }
  });
}
PL.butterfly = (g, s) => {
  const x = g.B; ground(x, 120, .25); const k = s.shape || "std";
  const moth = k === "moth" || k === "sphinx" || k === "clear";
  const fwp = FW[k] || FW.std, hwp = HW[s.hwShape || (moth ? "moth" : k === "round" ? "round" : "std")];
  const sc = (s.size || 1) * (moth ? 1.05 : 1.12); const pv = [206, 268];
  g.pivot = pv; g.flap = "bf";
  // far wings (on the far layer, darker)
  const far = g.WF; const ar = moth ? -.1 : -.5;
  bfWing(far, wingPath(far, hwp, pv[0] - 4, pv[1] + 6, ar - .05, sc * .92, 1), s, false, true);
  bfWing(far, wingPath(far, fwp, pv[0] - 6, pv[1] - 2, ar - .12, sc * .92, 1), s, true, true);
  // legs
  for (const [a, b] of [[[196, 300], [182, 340], [168, 400]], [[214, 304], [214, 350], [208, 402]], [[230, 306], [250, 350], [262, 402]]]) leg(x, [a, b[0] ? b : b, [b[0] - 4, b[1] + 30 > 402 ? 402 : b[1] + 30]], 4.5, dk(s.body || "#2a2420", .1));
  // body
  const bc = s.body || "#2a2420";
  paint(x, E(k === "sphinx" ? 268 : 252, k === "sphinx" ? 304 : 300, k === "sphinx" ? 72 : 58, k === "sphinx" ? 22 : 15, .16), bc, { pat: s.bodyPat || (k === "sphinx" ? PAT.bands(s.bodyBand || "#e88aa0", 5, 230, 330, 7) : null), fur: moth ? 40 : 18, lw: 4 });
  paint(x, E(196, 290, 24, 21), bc, { furEdge: [lt(bc, .25), moth ? 9 : 6, 50], lw: 4 });
  paint(x, E(166, 284, 18, 17), bc, { lw: 4 });
  eye(x, 160, 280, 10, s.eye || "#3a3020");
  if (!moth) { leg(x, [[158, 296], [150, 312], [156, 320]], 3, "#3a3020") }
  const ac = s.ant || dk(bc, .1);
  if (moth) { antenna(x, [[164, 268], [140, 230], [118, 214]], 2.5, ac, { feather: s.feather || 10 }); antenna(x, [[172, 266], [160, 224], [150, 206]], 2.5, dk(ac, .2), { feather: (s.feather || 10) * .8 }) }
  else { antenna(x, [[164, 268], [138, 218], [120, 192]], 2.5, ac, { club: k === "hook" ? 0 : 5.5, clubC: s.club || ac }); antenna(x, [[172, 266], [158, 214], [152, 190]], 2.5, dk(ac, .2), { club: k === "hook" ? 0 : 5 }); if (k === "hook") { leg(x, [[120, 192], [126, 184], [134, 186]], 2.5, ac) } }
  // near wings on their own layer
  const nr = g.WN; const an = moth ? .22 : .12;
  bfWing(nr, wingPath(nr, hwp, pv[0] + 4, pv[1] + 10, an + .1, sc * 1.05, 1), s, false, false);
  bfWing(nr, wingPath(nr, fwp, pv[0] + 2, pv[1], an, sc * 1.08, 1), s, true, false);
};
/* ----- bees, wasps, ants ----- */
function hymLegs(x, s, near, o) {
  o = o || {}; const lc = near ? s.leg : dk(s.leg, .3); const dx = near ? 0 : 14, dy = near ? 0 : -8;
  const L = [[[208, 306], [184, 344], [170, 402]], [[238, 310], [252, 356], [240, 403]], [[262, 310], [312, 342], [330, 404]]];
  L.forEach((p, i) => { leg(x, p.map(([a, b]) => [a + dx, b + dy]).concat([[p[2][0] + dx + 8, p[2][1] + dy + 1]]), o.w || 7, lc, { hair: o.hair }); if (near && i === 2 && o.pollen) paint(x, E(292 + dx, 338, 14, 10, .5), o.pollen, { lw: 3 }) });
}
PL.bee = (g, s) => {
  const x = g.B; const k = s.shape || "bee"; ground(x, 150);
  const fuzzy = k === "bumble" || k === "bee" || k === "velvet" || k === "beefly"; const waisted = k === "wasp" || k === "ant" || k === "velvet" || k === "gall";
  const wingless = k === "ant" || k === "velvet" || k === "termite";
  if (!wingless) { g.pivot = [236, 262]; g.flap = "buzz"; wing(g.WF, P([[236, 262], [300, 200], [380, 176], [430, 188], [400, 226], [300, 262]]), s.wt || "#cfe6ff", { a: s.wa || .4, iris: 1, veins: [[240, 258, 320, 210, 410, 196], [250, 262, 320, 240, 390, 228]], vc: s.wv }) }
  hymLegs(x, s, false, { w: k === "ant" ? 6 : 7, hair: fuzzy ? lt(s.c, .2) : null });
  // abdomen
  const ab = { bee: E(318, 300, 66, 46, .22), bumble: E(312, 298, 74, 58, .18), wasp: E(332, 306, 70, 34, .3), ant: E(318, 304, 54, 42, .15), velvet: E(316, 300, 64, 50, .1), gall: E(300, 300, 54, 50, .1), sawfly: E(320, 302, 78, 34, .12), termite: E(318, 306, 78, 34, .06) }[k] || E(318, 300, 66, 46, .22);
  if (waisted) paint(x, E(272, 296, 14, 8), s.c2 || s.c, { lw: 3.5 });
  paint(x, ab, s.ab || s.c, { gloss: fuzzy ? .2 : .5, pat: s.abPat, fur: fuzzy ? 70 : 0, furEdge: fuzzy ? [s.ab || s.c, 8, 120] : null });
  if (k === "wasp" || k === "velvet") { leg(x, [[396, 330], [410, 340]], 3, "#2a2a2a") }
  // thorax
  paint(x, E(232, 288, k === "ant" ? 34 : 40, k === "ant" ? 26 : 36, -.1), s.th || s.c2 || s.c, { gloss: fuzzy ? .15 : .45, fur: fuzzy ? 60 : 0, furEdge: fuzzy ? [s.th || s.c2 || s.c, 9, 110] : null, pat: s.thPat });
  // head
  const hr = k === "ant" ? 34 : k === "termite" ? 30 : 28;
  paint(x, E(178, 290, hr, hr * 1.05), s.head || dk(s.c, .25), { gloss: .4, furEdge: k === "bumble" ? [s.head || "#2a2a2a", 6, 40] : null });
  if (k !== "termite") eye(x, 182, 278, k === "ant" ? 9 : 14, s.eye || "#2a2226", { sy: k === "ant" ? 1 : 1.45, facet: k !== "ant" });
  if (k === "ant" || k === "termite") leg(x, [[156, 304], [134, 314], [140, 322]], 5, dk(s.head || s.c, .2));
  antenna(x, k === "ant" ? [[170, 266], [146, 222], [112, 220]] : [[168, 268], [150, 222], [120, 206]], 3.2, s.antC || dk(s.leg, .3));
  if (!wingless) wing(g.WN, P([[236, 262], [310, 214], [400, 196], [452, 210], [420, 246], [310, 272]]), s.wt || "#cfe6ff", { a: s.wa || .45, iris: 1, veins: [[240, 262, 330, 226, 430, 214], [250, 266, 330, 252, 410, 244]], vc: s.wv });
  hymLegs(x, s, true, { w: k === "ant" ? 6 : 7, hair: fuzzy ? lt(s.c, .2) : null, pollen: k === "bee" || k === "bumble" ? (s.pollen || "#f2b630") : null });
};
/* ----- flies ----- */
PL.fly = (g, s) => {
  const x = g.B; const k = s.shape || "fly"; ground(x, 150);
  g.pivot = [236, 262]; g.flap = "buzz";
  const crane = k === "crane", robber = k === "robber", beefly = k === "beefly";
  const wpts = crane ? [[236, 262], [320, 236], [440, 236], [450, 252], [330, 268]] : beefly ? [[236, 262], [300, 220], [400, 200], [430, 220], [330, 262]] : [[236, 262], [310, 230], [410, 224], [440, 240], [400, 262], [300, 272]];
  wing(g.WF, P(wpts.map(([a, b]) => [a, b - 14])), s.wt || "#d6ecff", { a: s.wa || .38, iris: 1, pat: s.wingPat, veins: [[240, 254, 330, 236, 420, 236]] });
  const legW = crane ? 3 : robber ? 6.5 : 5.5;
  const legs = crane ? [[[220, 300], [150, 250], [90, 404]], [[240, 304], [260, 220], [290, 404]], [[256, 304], [380, 230], [450, 404]]] : [[[214, 304], [188, 344], [176, 402]], [[238, 308], [250, 354], [240, 403]], [[258, 306], [304, 340], [320, 404]]];
  for (const p of legs) leg(x, p.map(([a, b]) => [a + 12, b - 8]), legW, dk(s.leg, .3), { hair: robber ? "#d8c8a0" : null });
  const ab = crane ? E(330, 300, 92, 16, .1) : robber ? E(338, 300, 92, 24, .12) : beefly ? E(296, 294, 58, 50, .1) : k === "hover" ? E(318, 298, 72, 32, .1) : E(306, 298, 56, 34, .12);
  paint(x, ab, s.ab || s.c, { gloss: beefly ? .1 : .45, pat: s.abPat, fur: beefly ? 80 : 0, furEdge: beefly ? [s.ab || s.c, 12, 160] : null });
  paint(x, E(230, 286, beefly ? 44 : 36, beefly ? 40 : 32), s.th || s.c2 || s.c, { gloss: .35, pat: s.thPat, furEdge: beefly ? [s.th || s.c, 12, 120] : robber ? ["#d8c8a0", 5, 40] : null });
  paint(x, E(184, 290, 32, 32), s.head || dk(s.c, .2), { gloss: .3 });
  eye(x, 178, 284, 22, s.eye || "#a8321e", { sx: .95, sy: 1.1, facet: 1 });
  if (robber) furEdge(x, E(166, 304, 14, 10), "#e8d8b0", 9, 30);
  if (beefly) leg(x, [[160, 300], [120, 312], [92, 318]], 3, "#2a2420");
  else leg(x, [[166, 306], [160, 322], [152, 330]], 5, dk(s.c, .3));
  antenna(x, [[170, 270], [160, 256], [150, 248]], 3, "#2a2420", { club: 3 });
  for (const p of legs) leg(x, p, legW, s.leg, { hair: robber ? "#d8c8a0" : null });
  wing(g.WN, P(wpts), s.wt || "#d6ecff", { a: s.wa || .42, iris: 1, pat: s.wingPat, veins: [[240, 262, 330, 244, 430, 244], [250, 266, 320, 262, 400, 260]] });
};
/* ----- dragonflies ----- */
PL.dragonfly = (g, s) => {
  const x = g.B; const damsel = s.shape === "damsel"; ground(x, 170, .2);
  g.pivot = [226, 268]; g.flap = "dfly";
  const wl = damsel ? 150 : 175, ww = damsel ? 17 : 26;
  const wingSh = (cx, cy, rot, len) => E(cx + Math.cos(rot) * len / 2, cy + Math.sin(rot) * len / 2, len / 2, ww, rot);
  const wpat = s.wingPat || null;
  wing(g.WF, wingSh(222, 264, -2.2, wl * .95), s.wt || "#e8f4ff", { a: .35, iris: 1, pat: wpat, veins: [[200, 250, 170, 200, 130, 140]] });
  wing(g.WF, wingSh(234, 266, -1.15, wl * .95), s.wt || "#e8f4ff", { a: .35, iris: 1, pat: wpat });
  for (const p of [[[214, 300], [196, 340], [186, 380]], [[230, 302], [236, 346], [232, 384]], [[244, 300], [270, 340], [280, 380]]]) leg(x, p, 4, dk(s.leg || "#2a2a2a", .2));
  // abdomen segments
  const n = 9, x0 = 252, x1 = 488; for (let i = n - 1; i >= 0; i--) { const t = i / n, px = x0 + (x1 - x0) * t, py = 292 + t * 22 + Math.sin(t * 3) * 4; const r = (damsel ? 9 : 14) * (1 - t * .35); paint(x, E(px + (x1 - x0) / n / 2, py, (x1 - x0) / n * .62, r, .1), i % 2 ? (s.ab || s.c) : dk(s.ab || s.c, .12), { gloss: .5, lw: 3.5, pat: s.abPat && i % 3 === 0 ? s.abPat : null }) }
  paint(x, E(228, 288, damsel ? 28 : 38, damsel ? 24 : 32, -.2), s.th || s.c, { gloss: .5, pat: s.thPat || PAT.stripesH(rgba(dk(s.th || s.c, .45), .5), 3, 4) });
  paint(x, E(182, 280, damsel ? 22 : 28, damsel ? 20 : 26), s.head || s.c, { gloss: .4 });
  eye(x, damsel ? 172 : 176, damsel ? 272 : 270, damsel ? 13 : 24, s.eye || dk(s.c, .2), { facet: 1 });
  if (damsel) eye(x, 192, 268, 11, s.eye || dk(s.c, .2), { facet: 1 });
  wing(g.WN, wingSh(226, 270, -2.55, wl), s.wt || "#e8f4ff", { a: .38, iris: 1, pat: wpat, veins: [[210, 260, 160, 230, 90, 200]] });
  wing(g.WN, wingSh(240, 272, -.75, wl), s.wt || "#e8f4ff", { a: .38, iris: 1, pat: wpat, veins: [[250, 262, 300, 210, 340, 160]] });
};
PL.lacewing = (g, s) => {
  const x = g.B; const k = s.shape; ground(x, 150, .22);
  g.pivot = [236, 266]; g.flap = "buzz";
  const W = P([[236, 266], [300, 196], [400, 170], [470, 190], [470, 236], [330, 286]]);
  wing(g.WF, P([[236, 266], [290, 210], [380, 186], [440, 200], [440, 240], [320, 280]]), s.wt || "#d8ffe0", { a: .35, iris: 1, veins: Array.from({ length: 6 }, (_, i) => [240, 262, 330, 210 + i * 8, 430, 194 + i * 10]) });
  for (const p of [[[214, 304], [196, 344], [186, 400]], [[236, 306], [246, 352], [240, 401]], [[254, 306], [290, 344], [304, 402]]]) leg(x, p, 4, dk(s.leg || s.c, .2));
  paint(x, E(k === "antlion" ? 340 : 310, 300, k === "antlion" ? 110 : 70, 15, .06), s.ab || s.c, { gloss: .4, lw: 4 });
  if (k === "snake") paint(x, P([[160, 262], [230, 270], [250, 296], [170, 296]]), s.c2 || s.c, { gloss: .4 });
  paint(x, E(232, 290, 30, 22), s.th || s.c, { gloss: .4 });
  const hx = k === "snake" ? 140 : 192; paint(x, E(hx, 280, 22, 19), s.head || s.c, { gloss: .4 });
  eye(x, hx - 4, 276, 10, s.eye || "#d8a02a");
  antenna(x, [[hx - 10, 268], [hx - 30, 200], [hx - 60, 150]], 2.2, s.antC || dk(s.c, .3), { club: k === "antlion" ? 5 : 0 });
  for (const p of [[[214, 304], [196, 344], [186, 400]], [[236, 306], [246, 352], [240, 401]], [[254, 306], [290, 344], [304, 402]]]) leg(x, p.map(([a, b]) => [a - 8, b + 2]), 4, s.leg || lt(s.c, .2));
  wing(g.WN, W, s.wt || "#d8ffe0", { a: .4, iris: 1, pat: s.wingPat, veins: Array.from({ length: 7 }, (_, i) => [240, 266, 330, 214 + i * 8, 460, 196 + i * 8]) });
};
/* ----- grasshoppers, crickets, katydids, mantises ----- */
PL.hopperLeg = null;
PL.grasshopper = (g, s) => {
  const x = g.B; const k = s.shape || "grass"; ground(x, 190);
  const camel = k === "camel", katy = k === "katydid", tree = k === "tree", cricket = k === "cricket";
  // far legs
  leg(x, [[206, 306], [190, 346], [176, 402], [186, 404]], 6, dk(s.leg, .3)); leg(x, [[246, 310], [256, 354], [246, 402], [256, 404]], 6, dk(s.leg, .3));
  leg(x, [[292, 300], [370, 238], [394, 238], [420, 400], [434, 402]], camel ? 9 : 11, dk(s.leg, .3));
  // body
  if (katy) paint(x, P([[230, 270], [300, 230], [420, 236], [480, 266], [440, 302], [300, 318], [230, 312]]), s.c2 || s.c, { gloss: .35, pat: PAT.ridges(rgba(dk(s.c, .3), .4), 8) });
  paint(x, E(camel ? 300 : 316, camel ? 286 : 300, camel ? 92 : 104, camel ? 52 : 30, camel ? -.1 : .04), s.c, { gloss: .45, pat: s.pat || (camel ? PAT.bands(rgba(dk(s.c, .35), .6), 7, 230, 380, 6) : null) });
  if (!camel && !katy) paint(x, P([[230, 280], [330, 266], [430, 278], [446, 298], [330, 304], [234, 302]]), s.wc || mix(s.c, "#8a7a5a", .3), { gloss: .25, pat: s.wingPat || PAT.dots(rgba(dk(s.c, .4), .5), 14, 5, 9), lw: 4 });
  // pronotum + head
  paint(x, E(228, 292, 36, 30, -.15), s.pro || s.c, { gloss: .45, pat: s.proPat });
  paint(x, E(184, camel ? 300 : 290, 30, camel ? 28 : 34, .2), s.head || lt(s.c, .05), { gloss: .4 });
  eye(x, 178, camel ? 290 : 274, camel ? 7 : 11, s.eye || "#3a2a1a", { sy: 1.3 });
  const al = camel || katy || cricket || tree;
  antenna(x, al ? [[170, 270], [250, 120], [420, 80]] : [[172, 262], [140, 210], [104, 196]], al ? 2.2 : 3.2, s.antC || dk(s.c, .3));
  // big hind leg
  const hl = [[292, 304], [372, 236], [394, 238], [426, 402], [442, 404]];
  paint(x, P([[284, 304], [320, 266], [372, 230], [396, 238], [362, 272], [300, 312]]), s.leg, { gloss: .4, pat: s.legPat || PAT.chevron(rgba(dk(s.leg, .35), .5), 5) });
  leg(x, hl.slice(2), camel ? 6 : 6, s.leg, { spines: 1 });
  leg(x, [[210, 310], [192, 350], [180, 402], [192, 404]], 6, s.leg); leg(x, [[250, 314], [262, 356], [254, 403], [266, 404]], 6, s.leg);
  if (s.ovi) paint(x, P([[420, 300], [470, 270], [480, 276], [430, 312]]), dk(s.c, .2), { lw: 3 });
};
PL.mantis = (g, s) => {
  const x = g.B; ground(x, 190); const ground_ = s.shape === "ground";
  leg(x, [[260, 312], [274, 356], [262, 404], [272, 405]], 5, dk(s.leg, .3)); leg(x, [[300, 310], [350, 350], [370, 404], [380, 405]], 5, dk(s.leg, .3));
  if (!ground_) wing(x, P([[262, 288], [360, 272], [460, 290], [380, 312]]), mix(s.c, "#fff", .3), { a: .6 });
  paint(x, E(360, 304, 92, 26, .05), s.ab || s.c, { gloss: .4, pat: PAT.ridges(rgba(dk(s.c, .3), .4), 7) });
  paint(x, P([[200, 262], [230, 258], [280, 296], [270, 306], [210, 286]]), s.c, { gloss: .45 });
  // head triangle
  paint(x, P([[170, 232], [210, 236], [196, 268], [176, 266]]), s.head || s.c, { gloss: .45 });
  eye(x, 176, 238, 11, s.eye || dk(s.c, .2)); eye(x, 204, 240, 9, s.eye || dk(s.c, .2));
  antenna(x, [[186, 230], [170, 170], [150, 130]], 2, dk(s.c, .2));
  // raptorial forelegs
  paint(x, P([[212, 276], [176, 300], [168, 320], [186, 316], [222, 290]]), s.leg, { gloss: .4, lw: 4 });
  leg(x, [[172, 316], [156, 290], [150, 270]], 6, s.leg, { spines: 1 });
  leg(x, [[264, 310], [280, 356], [270, 404], [282, 405]], 5, s.leg); leg(x, [[304, 312], [356, 352], [380, 404], [392, 405]], 5, s.leg);
};
/* ----- spiders and other arachnids ----- */
function spiderLegs(x, s, near, o) {
  o = o || {}; const lc = near ? s.leg : dk(s.leg, .35); const w = o.w || 8; const dx = near ? 0 : 18, dy = near ? 0 : -10;
  const H = o.high || 0, sp = o.spread || 1;
  const base = [[205, 300], [215, 306], [228, 310], [240, 308]];
  const knees = [[150 - 20 * sp, 230 - H], [190, 220 - H], [272, 220 - H], [330 + 20 * sp, 226 - H]];
  const feet = [[90 - 30 * sp, 402], [168, 404], [300, 404], [400 + 30 * sp, 402]];
  base.forEach((b, i) => { const kn = knees[i], ft = feet[i]; const mid = [(kn[0] + ft[0]) / 2 + (i < 2 ? -10 : 10), (kn[1] + ft[1]) / 2 - 20]; leg(x, [[b[0] + dx, b[1] + dy], [kn[0] + dx, kn[1] + dy], [mid[0] + dx, mid[1] + dy], [ft[0] + dx, ft[1] + dy - (near ? 0 : 6)]], w * (o.thin ? .55 : 1), lc, { hair: o.hair, }); if (o.bands) { x.strokeStyle = o.bands; x.lineWidth = w * .9; x.beginPath(); x.moveTo(kn[0] + dx - 3, kn[1] + dy + 6); x.lineTo(kn[0] + dx + 3, kn[1] + dy + 14); x.stroke() } });
}
PL.spider = (g, s) => {
  const x = g.B; const k = s.shape || "wolf"; ground(x, 200);
  const jumper = k === "jumper", orb = k === "orb", widow = k === "widow", crab = k === "crab", tar = k === "tarantula", harv = k === "harvest", lynx = k === "lynx";
  const lo = { w: tar ? 14 : harv ? 3 : jumper ? 11 : 8, hair: tar || jumper || k === "wolf" ? lt(s.leg, .3) : lynx ? "#2a2a2a" : null, thin: harv, high: harv ? 80 : orb ? 20 : jumper || tar ? -60 : k === "wolf" ? -30 : 0, spread: crab ? 1.3 : harv ? 1.4 : 1, bands: s.legBands };
  spiderLegs(x, s, false, lo);
  // abdomen
  const ab = harv ? E(250, 270, 42, 30) : orb ? E(320, 270, 86, 74, -.3) : widow ? E(318, 280, 74, 66, -.2) : crab ? E(300, 290, 66, 60) : tar ? E(320, 290, 76, 62) : jumper ? E(310, 296, 66, 52) : E(318, 296, 72, 50, -.05);
  paint(x, ab, s.ab || s.c, { gloss: widow ? .75 : tar ? .1 : .45, pat: s.abPat, fur: tar || jumper || k === "wolf" ? 80 : 0, furEdge: tar ? [s.ab || s.c, 10, 160] : jumper ? [lt(s.ab || s.c, .2), 6, 90] : null });
  if (widow) paint(x, P([[330, 336], [346, 320], [340, 344], [356, 352], [336, 350]]), "#e0262e", { lw: 2.5 });
  spiderLegs(x, s, true, lo);
  // cephalothorax
  if (!harv) paint(x, E(220, 300, tar ? 58 : jumper ? 52 : 50, tar ? 44 : jumper ? 46 : 38, -.05), s.ce || s.c2 || s.c, { gloss: .4, pat: s.cePat, fur: tar || jumper ? 50 : 0, furEdge: tar ? [s.ce || s.c, 8, 90] : null });
  // face + eyes
  if (jumper) { eye(x, 182, 292, 17, "#1a1a20"); eye(x, 206, 290, 15, "#1a1a20"); eye(x, 196, 264, 7, "#1a1a20"); leg(x, [[170, 316], [156, 334], [166, 342]], 9, s.palp || s.c2 || "#e8e0d0", { hair: lt(s.leg, .3) }) }
  else if (harv) { paint(x, E(222, 262, 12, 10), dk(s.c, .2), { lw: 3 }); eye(x, 222, 258, 5, "#1a1a1a") }
  else { eye(x, 176, 290, tar ? 7 : 8, "#1a1a1a"); eye(x, 186, 276, tar ? 6 : 7, "#1a1a1a"); eye(x, 198, 280, 5, "#1a1a1a"); leg(x, [[172, 312], [160, 332], [168, 340]], tar ? 10 : 7, s.leg, { hair: lo.hair }) }
  if (tar) { leg(x, [[176, 320], [168, 336]], 9, "#1a1214"); leg(x, [[188, 322], [182, 338]], 9, "#1a1214") }
};
PL.scorpion = (g, s) => {
  const x = g.B; ground(x, 210);
  spiderLegs(x, s, false, { w: 7 });
  // tail
  const seg = [[330, 300], [372, 272], [400, 230], [406, 190], [392, 160], [366, 150]];
  for (let i = seg.length - 1; i >= 1; i--) { const [a, b] = [seg[i - 1], seg[i]]; paint(x, E((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 22 - i * 1.2, 15 - i, Math.atan2(b[1] - a[1], b[0] - a[0])), s.c2 || s.c, { gloss: .45, lw: 4 }) }
  paint(x, P([[366, 150], [340, 142], [328, 158], [342, 168], [360, 166]]), s.sting || "#c87a2a", { gloss: .4, lw: 3.5 });
  paint(x, E(280, 302, 80, 30), s.c, { gloss: .45, pat: PAT.bands(rgba(dk(s.c, .35), .5), 6, 210, 350, 3) });
  paint(x, E(200, 302, 40, 28), s.c, { gloss: .45 });
  eye(x, 190, 286, 5, "#1a1a1a"); eye(x, 200, 284, 5, "#1a1a1a");
  // pincers
  for (const near of [false, true]) { const dx = near ? 0 : 14, dy = near ? 0 : -10, c = near ? s.c2 || s.c : dk(s.c2 || s.c, .3); leg(x, [[180 + dx, 310 + dy], [150 + dx, 320 + dy], [126 + dx, 300 + dy]], 12, c); paint(x, E(104 + dx, 292 + dy, 30, 18, -.3), c, { gloss: .4, lw: 4 }); paint(x, P([[80 + dx, 280 + dy], [60 + dx, 266 + dy], [72 + dx, 290 + dy]]), c, { lw: 3 }) }
  spiderLegs(x, s, true, { w: 7 });
};
PL.centipede = (g, s) => {
  const x = g.B; ground(x, 230);
  const n = 16; const pts = Array.from({ length: n }, (_, i) => [130 + i * 22, 310 + Math.sin(i * .6) * 14]);
  pts.forEach(([a, b], i) => { leg(x, [[a + 6, b], [a + 18, b + 40], [a + 26, b + 92 - Math.sin(i * .6) * 14]], 4, dk(s.leg, .3)) });
  for (let i = n - 1; i >= 0; i--) paint(x, E(pts[i][0], pts[i][1], 16, 20), i % 2 ? s.c : (s.c2 || dk(s.c, .1)), { gloss: .5, lw: 3.5 });
  paint(x, E(112, 304, 24, 20), s.head || "#c8462a", { gloss: .5 }); eye(x, 104, 298, 5, "#1a1a1a");
  antenna(x, [[96, 296], [70, 250], [50, 236]], 3, s.head || "#c8462a");
  pts.forEach(([a, b], i) => { leg(x, [[a, b + 6], [a - 6, b + 44], [a - 2, b + 92 - Math.sin(i * .6) * 14]], 4, s.leg) });
};
PL.isopod = (g, s) => {
  const x = g.B; ground(x, 150);
  for (let i = 0; i < 7; i++) leg(x, [[200 + i * 22, 320], [196 + i * 22, 350], [206 + i * 22, 400]], 4, s.leg);
  paint(x, E(270, 306, 110, 56), s.c, { gloss: .4, pat: PAT.bands(rgba(dk(s.c, .4), .7), 8, 180, 370, 3) });
  eye(x, 176, 300, 6, "#1a1a1a"); antenna(x, [[166, 300], [130, 270], [110, 280]], 3, s.c);
};
PL.mite = (g, s) => {
  const x = g.B; ground(x, 150); const gall = s.shape === "gall";
  if (gall) { for (let i = 0; i < 2; i++) leg(x, [[190 + i * 18, 320], [176 + i * 18, 356], [180 + i * 18, 400]], 5, s.leg); paint(x, P([[170, 300], [220, 270], [360, 276], [460, 300], [360, 322], [220, 330]]), s.c, { gloss: .45, pat: PAT.bands(rgba(dk(s.c, .25), .5), 14, 210, 450, 2) }); eye(x, 186, 292, 8, "#3a1a1a"); for (let i = 0; i < 2; i++) leg(x, [[196 + i * 18, 324], [184 + i * 18, 360], [190 + i * 18, 402]], 5, s.leg); return }
  spiderLegs(x, s, false, { w: 7 });
  paint(x, E(270, 300, 90, 74), s.c, { flat: 1, fur: 160, furEdge: [s.c, 6, 140] });
  eye(x, 200, 286, 8, "#1a1a1a");
  spiderLegs(x, s, true, { w: 7 });
};
PL.springtail = (g, s) => {
  const x = g.B; ground(x, 150); const globe = s.shape === "globe";
  for (const p of [[[214, 320], [200, 360], [196, 402]], [[240, 324], [246, 364], [240, 403]], [[268, 322], [292, 362], [300, 404]]]) leg(x, p, 5, dk(s.leg, .2));
  paint(x, globe ? E(296, 290, 82, 74) : E(300, 300, 100, 38), s.c, { gloss: .5, pat: s.pat });
  paint(x, E(196, 300, 36, 32), s.head || lt(s.c, .1), { gloss: .4 }); eye(x, 186, 292, 10, "#1a1a1a");
  antenna(x, [[178, 282], [150, 230], [130, 214]], 4, s.antC || dk(s.c, .2));
  leg(x, [[360, 340], [330, 380], [300, 396]], 4, lt(s.c, .2));
};
PL.strider = (g, s) => {
  const x = g.B; x.strokeStyle = "rgba(90,160,220,.35)"; x.lineWidth = 3; for (const fx of [70, 470, 260]) { x.beginPath(); x.ellipse(fx, 404, 26, 6, 0, 0, TAU); x.stroke() }
  leg(x, [[250, 320], [300, 300], [470, 402]], 4, dk(s.leg, .3)); leg(x, [[240, 320], [190, 290], [60, 402]], 4, dk(s.leg, .3));
  paint(x, E(280, 316, 110, 16, .02), s.c, { gloss: .4 });
  paint(x, E(170, 310, 24, 15), s.c, { gloss: .4 }); eye(x, 162, 304, 8, "#2a2a2a");
  antenna(x, [[152, 300], [120, 280], [100, 286]], 3, s.c);
  leg(x, [[200, 322], [170, 350], [150, 360]], 4, s.leg); leg(x, [[256, 324], [320, 300], [480, 404]], 4, s.leg); leg(x, [[246, 324], [200, 296], [70, 404]], 4, s.leg);
};
/* ======================================================================
   PALETTES by group, with species overrides
   ====================================================================== */
const Y = "#f2c12e", BK = "#1e1c1e", BR = "#6b4a32";
const GROUPS = {
  Argiope: { plan: "spider", shape: "orb", c: "#f2c62e", ce: "#e8e2d0", leg: "#3a2e24", legBands: "#e8d070", abPat: PAT.multi(PAT.bands("#1e1c1e", 5, 250, 400, 14), PAT.stripesH("rgba(255,255,255,.6)", 2, 6)) },
  Neoscona: { plan: "spider", shape: "orb", c: "#a8784a", ce: "#8a6a4a", leg: "#7a5a3a", legBands: "#3a2a1a", abPat: PAT.multi(PAT.chevron("rgba(60,30,20,.55)", 4), PAT.dots("rgba(255,240,220,.6)", 10, 4, 3)) },
  Halonoproctidae: { plan: "spider", shape: "tarantula", c: "#5a3a2a", ce: "#3a241a", leg: "#4a3020" },
  Lycosidae: { plan: "spider", shape: "wolf", c: "#7a6248", ce: "#5a4632", leg: "#6a5440", cePat: PAT.stripesH("rgba(230,210,170,.6)", 3, 6), abPat: PAT.chevron("rgba(50,30,20,.45)", 4) },
  Oxyopidae: { plan: "spider", shape: "lynx", c: "#d8c070", ce: "#c8a050", leg: "#d8c890", abPat: PAT.stripesH("rgba(120,70,40,.55)", 4, 5) },
  Habronattus: { plan: "spider", shape: "jumper", c: "#6a5a4a", ce: "#3a3030", leg: "#8a7660", palp: "#e8e0c8", abPat: PAT.stripesH("rgba(240,230,210,.6)", 3, 5) },
  Phidippus: { plan: "spider", shape: "jumper", c: "#1e1c22", ce: "#1e1c22", leg: "#2a2626", palp: "#2a2a2a", abPat: PAT.spots("#f2f2f2", [[296, 290, 14, 9], [330, 300, 7, 5], [290, 318, 8, 5]]) },
  Salticidae: { plan: "spider", shape: "jumper", c: "#8a6a4a", ce: "#5a4434", leg: "#9a8264", palp: "#e0d6c0", abPat: PAT.chevron("rgba(255,240,220,.5)", 3) },
  Theraphosidae: { plan: "spider", shape: "tarantula", c: "#2a2224", ce: "#3a2e2a", leg: "#2e2428" },
  Theridiidae: { plan: "spider", shape: "widow", c: "#141216", ce: "#1e1a1e", leg: "#1a1618" },
  Thomisidae: { plan: "spider", shape: "crab", c: "#f2f0e4", ce: "#e8e0c0", leg: "#e8e2c8", abPat: PAT.stripesH("rgba(230,120,120,.5)", 2, 6) },
  Sclerosomatidae: { plan: "spider", shape: "harvest", c: "#8a6a4a", leg: "#4a3828" },
  Aceria: { plan: "mite", shape: "gall", c: "#f0c8a0", leg: "#d8a07a" },
  Vaejovidae: { plan: "scorpion", c: "#c8a062", c2: "#b08a50", leg: "#c8a870", sting: "#a0602a" },
  Scolopendridae: { plan: "centipede", c: "#c8822a", c2: "#3a2a1e", leg: "#f2c84a", head: "#b83a22" },
  Collembola: { plan: "springtail", shape: "globe", c: "#c8a04a", leg: "#a88a4a", pat: PAT.dots("rgba(80,50,30,.5)", 14, 6, 5) },
  Isoptera: { plan: "bee", shape: "termite", c: "#ecdcb8", head: "#c88a3a", leg: "#e8d2a8" },
  Buprestidae: { plan: "beetle", shape: "longhorn", c: "#2a6a5a", leg: "#2a3a3a", pat: PAT.multi(PAT.metal("#3ab08a", "#e8c03a"), PAT.spots("#f2d24a", [[300, 280, 10], [360, 292, 9], [410, 296, 8]])), gloss: .8, ant: "#2a3a3a" },
  Cantharidae: { plan: "beetle", shape: "firefly", c: "#7a5a3a", pro: "#e88a3a", leg: "#2a2420", head: "#2a2420" },
  Carabidae: { plan: "beetle", shape: "beetle", c: "#1e1c24", leg: "#1e1c24", pat: PAT.multi(PAT.metal("#2a2a4a", "#6a4a9a"), PAT.ridges("rgba(255,255,255,.12)", 7)), gloss: .75, mandibles: 1 },
  Cerambycidae: { plan: "beetle", shape: "longhorn", c: "#3a2a1e", leg: "#3a2a1e", pat: PAT.bands("#e8c050", 3, 260, 420, 10), ant: "#3a2a1e" },
  Chrysomelidae: { plan: "beetle", shape: "ladybug", c: "#e8d040", pro: "#2a2a2a", leg: "#2a2a2a", pat: PAT.stripesH("#1e1c1e", 3, 9), head: "#2a2a2a" },
  Coccinellidae: { plan: "beetle", shape: "ladybug", c: "#d8281e", pro: "#1e1c1e", proPat: PAT.spots("#f6f2ea", [[214, 268, 10, 7], [240, 262, 8, 6]]), leg: "#1e1c1e", head: "#1e1c1e", pat: PAT.spots("#141214", [[270, 262, 13], [320, 250, 12], [300, 300, 14], [356, 286, 12], [250, 312, 10]]), gloss: .7 },
  Curculionidae: { plan: "beetle", shape: "weevil", c: "#6a5a4a", c2: "#5a4a3a", leg: "#4a3a2e", pat: PAT.dots("rgba(220,200,170,.5)", 26, 4, 8) },
  Elateridae: { plan: "beetle", shape: "longhorn", c: "#4a3a30", leg: "#3a2e26", pat: PAT.ridges("rgba(0,0,0,.3)", 8) },
  Lampyridae: { plan: "beetle", shape: "firefly", c: "#24222a", pro: "#e8822a", proPat: PAT.spots("#d8281e", [[226, 286, 9]]), leg: "#24222a", head: "#24222a" },
  Meloidae: { plan: "beetle", shape: "blister", c: "#1e1c24", pro: "#d83a22", head: "#d83a22", leg: "#1e1c24", pat: PAT.metal("#2a2a3a", "#4a3a6a") },
  Pleocomidae: { plan: "scarab", c: "#2a1e18" },
  Scarabaeidae: { plan: "beetle", shape: "scarab", c: "#4a8a3a", leg: "#4a3a1e", pat: PAT.metal("#3a9a5a", "#c8a03a"), gloss: .8, c2: "#c8a03a" },
  Staphylinidae: { plan: "beetle", shape: "rove", c: "#1e1c1e", leg: "#2a2626", pat: PAT.spots("#e8822a", [[330, 290, 22, 14]]), mandibles: 1 },
  Tenebrionidae: { plan: "beetle", shape: "darkling", c: "#1e1c1e", leg: "#1e1c1e", gloss: .45, pat: PAT.ridges("rgba(255,255,255,.1)", 6) },
  Zopheridae: { plan: "beetle", shape: "darkling", c: "#3a3a36", leg: "#2a2a26", pat: PAT.dots("rgba(220,210,180,.55)", 40, 4, 12), gloss: .2 },
  Asilidae: { plan: "fly", shape: "robber", c: "#6a5a40", ab: "#3a3026", th: "#7a6a4a", abPat: PAT.bands("#e8c050", 5, 260, 420, 6), leg: "#3a2a1e", eye: "#7a6a3a", wt: "#e0d8c0" },
  Bombyliidae: { plan: "fly", shape: "beefly", c: "#d8b070", ab: "#c89a5a", th: "#d8b070", leg: "#2a2420", eye: "#3a2a22", wt: "#3a2a1e", wa: .55, wingPat: PAT.spots("rgba(30,20,10,.55)", [[260, 236, 30, 16]]) },
  Dolichopodidae: { plan: "fly", c: "#3ab06a", ab: "#2a9a7a", th: "#4ac07a", abPat: PAT.metal("#2ac0a0", "#f2d24a"), leg: "#c8b080", eye: "#3a6a3a" },
  Copestylum: { plan: "fly", shape: "hover", c: "#4a3a5a", ab: "#3a2a4a", th: "#3a3a4a", abPat: PAT.metal("#4a3aa0", "#2a8aa0"), leg: "#3a2a1e", eye: "#8a3a1e" },
  Eupeodes: { plan: "fly", shape: "hover", c: "#2a2420", ab: "#1e1c1e", abPat: PAT.bands("#f2d02e", 4, 270, 380, 12), th: "#3a4a2a", leg: "#d8a03a", eye: "#9a3a1e" },
  Syrphidae: { plan: "fly", shape: "hover", c: "#2a2420", ab: "#1e1c1e", abPat: PAT.bands("#f2c02e", 3, 270, 380, 14), th: "#5a4a2a", leg: "#c8902a", eye: "#8a3a1e" },
  Tipuloidea: { plan: "fly", shape: "crane", c: "#9a8a6a", ab: "#8a7a5a", leg: "#6a5a4a", eye: "#2a2a2a", wt: "#e8e0d0" },
  Belostomatidae: { plan: "waterbug", c: "#6a5a3a", leg: "#5a4a2e" },
  Cicadellidae: { plan: "hopper", c: "#7ac84a", head: "#d8e86a", leg: "#9ac86a", pat: PAT.stripesH("rgba(30,90,40,.35)", 3, 4) },
  Cicadidae: { plan: "cicada", c: "#3a3a2a", c2: "#5a5a3a", leg: "#4a4a2a", eye: "#3a5a3a" },
  Coreidae: { plan: "truebug", c: "#7a5a3a", leg: "#5a4a32", leafLeg: 1, pat: PAT.stripesH("rgba(240,230,210,.45)", 1, 5) },
  Dactylopiidae: { plan: "aphid", c: "#a8122e" },
  Gelastocoridae: { plan: "waterbug", shape: "toad", c: "#8a7a5a", leg: "#7a6a4a", eye: "#4a3a2a" },
  Gerridae: { plan: "strider", c: "#2a2620", leg: "#3a3428" },
  Lygaeidae: { plan: "truebug", c: "#e8622a", pro: "#e8622a", leg: "#1e1c1e", head: "#1e1c1e", pat: PAT.bands("#1e1c1e", 2, 300, 420, 30), proPat: PAT.spots("#1e1c1e", [[230, 282, 14, 9]]) },
  Membracidae: { plan: "hopper", shape: "tree", c: "#7a6a4a", c2: "#5a4a32", leg: "#6a5a3a", pat: PAT.dots("rgba(250,240,210,.45)", 20, 4, 6) },
  Chlorochroa: { plan: "shield", c: "#4a7a3a", c2: "#e8d870", leg: "#4a6a3a" },
  Pentatomidae: { plan: "shield", c: "#8a6a3a", c2: "#c8a060", leg: "#5a4a2a" },
  Reduviidae: { plan: "truebug", shape: "assassin", c: "#6a4a2e", leg: "#5a3a26", pat: PAT.bands("rgba(240,200,120,.5)", 3, 300, 420, 6) },
  Rhopalidae: { plan: "truebug", c: "#2a2626", pro: "#2a2626", leg: "#1e1c1e", proPat: PAT.spots("#e8402a", [[222, 280, 22, 6]]), pat: PAT.spots("#e8402a", [[330, 276, 40, 5]]) },
  Anthophora: { plan: "bee", shape: "bee", c: "#c8b48a", ab: "#4a3a2a", abPat: PAT.bands("#e8dcc0", 4, 270, 380, 6), th: "#c8b48a", leg: "#3a2a1e", eye: "#3a3a2a" },
  Apidae: { plan: "bee", shape: "bee", c: "#2a2a3a", ab: "#2a2630", th: "#d8c070", abPat: PAT.bands("#e8d8a0", 4, 270, 380, 5), leg: "#2a2420", eye: "#3a4a3a" },
  Bombus: { plan: "bee", shape: "bumble", c: "#1e1c1e", th: "#f2c42e", ab: "#1e1c1e", abPat: PAT.bands("#f2c42e", 1, 300, 340, 40), leg: "#1e1c1e", head: "#1e1c1e" },
  Diadasia: { plan: "bee", shape: "bee", c: "#d8b878", ab: "#a88a5a", th: "#e8c888", abPat: PAT.bands("#f0e0b8", 4, 270, 380, 6), leg: "#4a3a2a" },
  Xylocopa: { plan: "bee", shape: "bumble", c: "#141214", th: "#1e1c22", ab: "#141214", leg: "#1a1618", wt: "#4a3a6a", wa: .55, wv: "#6a4aa0", head: "#141214" },
  Crabronidae: { plan: "bee", shape: "wasp", c: "#1e1c1e", ab: "#1e1c1e", abPat: PAT.bands("#f2d02e", 4, 280, 400, 10), th: "#2a2626", leg: "#e0b030", thPat: PAT.spots("#f2d02e", [[230, 262, 10, 4]]) },
  Andricus: { plan: "bee", shape: "gall", c: "#7a4a2a", ab: "#8a5a32", leg: "#9a6a3a" },
  Cynipidae: { plan: "bee", shape: "gall", c: "#6a3a22", ab: "#7a4a2a", leg: "#9a6a3a" },
  Formicidae: { plan: "bee", shape: "ant", c: "#3a2420", ab: "#2a1a18", head: "#4a2a20", leg: "#4a2a22" },
  Halictidae: { plan: "bee", shape: "bee", c: "#3a6a4a", ab: "#2a4a3a", abPat: PAT.multi(PAT.metal("#3a9a6a", "#2a5a8a"), PAT.bands("rgba(240,230,200,.7)", 3, 280, 370, 4)), th: "#3a8a5a", leg: "#2a2420", head: "#3a7a5a" },
  Megachilidae: { plan: "bee", shape: "bee", c: "#3a3a3a", ab: "#2a2a2e", abPat: PAT.bands("#e8e0d0", 4, 270, 380, 5), th: "#6a6a5a", leg: "#2a2420", pollen: "#f6e6a0" },
  Mutillidae: { plan: "bee", shape: "velvet", c: "#e8562a", th: "#e8562a", ab: "#e8562a", head: "#1e1c1e", leg: "#1e1c1e", abPat: PAT.bands("#1e1c1e", 1, 330, 380, 22) },
  Pompilidae: { plan: "bee", shape: "wasp", c: "#1e2030", ab: "#1e2030", th: "#1e2030", head: "#1e2030", leg: "#1e2030", wt: "#e86a2a", wa: .75, wv: "#8a3a1a", abPat: PAT.metal("#1e2030", "#3a4a8a") },
  Scoliidae: { plan: "bee", shape: "wasp", c: "#1e1c1e", ab: "#1e1c1e", abPat: PAT.bands("#f2d02e", 2, 290, 380, 16), th: "#1e1c1e", head: "#e8622a", leg: "#1e1c1e", wt: "#5a4a7a", wa: .55 },
  Sphecidae: { plan: "bee", shape: "wasp", c: "#1e1c1e", ab: "#e86a2a", th: "#1e1c1e", leg: "#e88a2a", head: "#1e1c1e", wt: "#e8c87a", wa: .5 },
  Tenthredinidae: { plan: "bee", shape: "sawfly", c: "#e8c060", ab: "#d8a03a", th: "#2a2420", head: "#2a2420", leg: "#e8c060" },
  Vespidae: { plan: "bee", shape: "wasp", c: "#1e1c1e", ab: "#f2c42e", abPat: PAT.bands("#1e1c1e", 4, 280, 400, 9), th: "#1e1c1e", thPat: PAT.spots("#f2c42e", [[226, 266, 12, 4], [244, 306, 8, 6]]), head: "#f2c42e", leg: "#f2c42e" },
  Crambidae: { plan: "butterfly", shape: "moth", c: "#c8b080", hw: "#e8dcc0", body: "#a8906a", zig: "rgba(110,80,50,.45)", feather: 4 },
  Erebidae: { plan: "butterfly", shape: "moth", c: "#8a6a4a", hw: "#a8865a", body: "#7a5a3e", zig: "rgba(50,30,20,.45)" },
  Hesperiidae: { plan: "butterfly", shape: "hook", c: "#e8902a", hw: "#e8902a", border: "#5a3a1e", borderW: 12, body: "#a8783a", size: .82 },
  Lycaenidae: { plan: "butterfly", shape: "round", c: "#7aa8e8", hw: "#7aa8e8", border: "#3a4a7a", borderW: 8, borderDots: "#f2f2f2", body: "#3a3a4a", size: .78 },
  Noctuidae: { plan: "butterfly", shape: "moth", c: "#8a7a62", hw: "#c8b898", body: "#7a6a52", zig: "rgba(40,30,20,.4)", spots: "rgba(40,30,20,.5)", nSpots: 2 },
  Danaus: { plan: "butterfly", shape: "std", c: "#f08a1c", veins: "#1e1c1e", border: "#1e1c1e", borderW: 16, borderDots: "#f6f2ea", tip: "#1e1c1e", tipSpots: "#f6f2ea", body: "#1e1c1e" },
  Nymphalidae: { plan: "butterfly", shape: "std", c: "#a8682a", border: "#2a1e1a", borderW: 14, eyes: 1, body: "#3a2a22" },
  Vanessa: { plan: "butterfly", shape: "std", c: "#f0882a", tip: "#1e1c1e", tipSpots: "#f6f2ea", border: "#2a1e1a", borderW: 10, spots: "#2a1e1a", nSpots: 4, body: "#4a3a2e", base: "#8a5a3a" },
  Papilionidae: { plan: "butterfly", shape: "std", hwShape: "tail", c: "#f6d84a", stripes: "#1e1c1e", border: "#1e1c1e", borderW: 16, borderDots: "#f6d84a", body: "#1e1c1e", size: 1.1, orangeSpot: 1 },
  Pieridae: { plan: "butterfly", shape: "round", c: "#f6f2ea", tip: "#3a3a3a", spots: "#3a3a3a", nSpots: 2, body: "#3a3a3a", base: "#c8c8b8" },
  Riodinidae: { plan: "butterfly", shape: "round", c: "#8a6a52", border: "#4a3a2a", borderW: 8, borderDots: "#f2f2f2", spots: "#f2f2f2", nSpots: 8, hwSpots: 1, body: "#4a3a2e", size: .8 },
  Saturniidae: { plan: "butterfly", shape: "moth", hwShape: "tail", c: "#b8e8a0", hw: "#b8e8a0", body: "#f6f2ea", eyes: "both", eyeC: "#e8a03a", feather: 14, size: 1.15 },
  Sesiidae: { plan: "butterfly", shape: "clear", c: "#1e1c1e", hw: "#e8e8e0", clear: 1, body: "#1e1c1e", bodyPat: PAT.bands("#f2c42e", 4, 220, 300, 6), feather: 3 },
  Sphingidae: { plan: "butterfly", shape: "sphinx", c: "#7a6a52", hw: "#e88aa0", body: "#6a5a42", bodyPat: PAT.bands("#f2f2f2", 5, 230, 330, 4), zig: "rgba(240,230,210,.5)", feather: 6 },
  Amelidae: { plan: "mantis", shape: "ground", c: "#a8906a", leg: "#a8906a" },
  Mantidae: { plan: "mantis", c: "#7ac84a", leg: "#8ad05a" },
  Chrysopidae: { plan: "lacewing", c: "#7ad86a", leg: "#a8e88a", eye: "#e8b42a" },
  Myrmeleontidae: { plan: "lacewing", shape: "antlion", c: "#4a3a2e", leg: "#6a5a42", wt: "#e8e0d0", eye: "#3a3a3a", wingPat: PAT.dots("rgba(60,40,30,.4)", 12, 4, 5) },
  Raphidiidae: { plan: "lacewing", shape: "snake", c: "#2a2420", c2: "#2a2420", leg: "#c8a060", eye: "#3a3a3a" },
  Aeshnidae: { plan: "dragonfly", c: "#4ab83a", th: "#4ab83a", ab: "#3a8ad8", head: "#4ab83a", eye: "#2a6a3a", abPat: PAT.stripesH("rgba(20,30,60,.5)", 2, 5) },
  Coenagrionidae: { plan: "dragonfly", shape: "damsel", c: "#3aa8e8", th: "#3aa8e8", ab: "#3aa8e8", abPat: PAT.bands("#1e1c1e", 1, 0, 600, 600), head: "#2a6a9a", eye: "#2a4a6a" },
  Libellulidae: { plan: "dragonfly", c: "#5a9ad8", th: "#3a4a5a", ab: "#7ab0e8", head: "#3a6a5a", eye: "#2a4a6a" },
  Acrididae: { plan: "grasshopper", c: "#a8946a", leg: "#b8a274", wc: "#9a8a62" },
  Melanoplus: { plan: "grasshopper", c: "#8a8a4a", leg: "#9a9a5a", legPat: PAT.chevron("rgba(40,40,20,.5)", 5) },
  Trimerotropis: { plan: "grasshopper", c: "#b8aa8a", leg: "#c8b898", wc: "#a89a7a", wingPat: PAT.dots("rgba(70,60,40,.55)", 18, 5, 4) },
  Oecanthidae: { plan: "grasshopper", shape: "tree", c: "#c8e8a0", leg: "#d8f0b0", wc: "#e0f2c8" },
  Rhaphidophoridae: { plan: "grasshopper", shape: "camel", c: "#c8a070", leg: "#c8a070" },
  Tettigoniidae: { plan: "grasshopper", shape: "katydid", c: "#6ab84a", c2: "#8ad06a", leg: "#7ac85a", ovi: 1 },
  Trichoniscidae: { plan: "isopod", c: "#e8c8b0", leg: "#d8b8a0" },
};
/* species overrides: name match → palette changes */
const SPEC = [
  [/^painted lady$/i, { c: "#ea7a2c", hw: "#ec8434", base: "#7a3a1a", tip: "#1e1a18", tipSpots: "#f6f2ea", spots: "#231a16", nSpots: 6, eyes: 1, eyeC: "#3a5a9a", border: "#2a201a", borderW: 9, borderDots: "#f2e6c8" }],
  [/monarch/i, {}], [/queen/i, { c: "#b8601a", veins: "#2a1e1a", spots: "#f6f2ea", nSpots: 6 }],
  [/west coast lady|american lady/i, { c: "#e88a32" }], [/red admiral/i, { c: "#1e1c1e", band: [1, 1], bandC: "#e8462a", tip: null, spots: "#f6f2ea", nSpots: 3, border: null }],
  [/buckeye/i, { c: "#8a6a4a", eyes: "both", eyeC: "#3a4aa0", band: [1, 0], bandC: "#f2e6c8" }], [/mourning cloak/i, { c: "#4a2a2a", border: "#f2e0a0", borderW: 12, borderDots: "#3a6ad8", eyes: null }],
  [/lorquin/i, { c: "#1e1c1e", band: [1, 1], bandC: "#f6f2ea", tip: "#e8862a", eyes: null }], [/california sister/i, { c: "#2a2a3a", band: [1, 1], bandC: "#f6f2ea", tip: "#e8862a", eyes: null }],
  [/giant swallowtail/i, { c: "#1e1c1e", stripes: "#f2d24a", borderDots: "#f2d24a" }], [/pale swallowtail/i, { c: "#f6f0d8" }], [/anise/i, { c: "#f2d23a", stripes: null, border: "#1e1c1e", borderW: 26 }],
  [/checkered white/i, { c: "#f6f2ea", spots: "#3a3a3a", nSpots: 6 }], [/orange sulphur/i, { c: "#f6a82a", border: "#4a3a1e", borderW: 10, tip: null }], [/cloudless sulphur/i, { c: "#f6e64a", tip: null, spots: null }], [/orangetip/i, { tip: "#f08a2a", tipSpots: null }],
  [/hairstreak/i, { c: "#9a9aa0", hwShape: "tail", border: null, orangeSpot: 1, borderDots: null }], [/acmon|marine|pygmy/i, {}],
  [/fiery/i, { c: "#f0902a" }], [/umber|eufala/i, { c: "#8a6a3a" }], [/checkered-skipper/i, { c: "#3a3a3a", spots: "#f2f2f2", nSpots: 10, hwSpots: 1, border: null }],
  [/luna moth/i, {}], [/tiger moth/i, { c: "#2a2a2a", spots: "#f2f2f2", nSpots: 8, hw: "#f2862a", zig: null }], [/salt marsh/i, { c: "#f2ece0", hw: "#f2b42e", body: "#f2ece0", bodyPat: PAT.bands("#e8862a", 4, 210, 300, 6), spots: "#1e1c1e", nSpots: 8, zig: null }],
  [/white-lined sphinx/i, { stripes: "#f2ece0", hw: "#e88aa0" }], [/carolina sphinx/i, { bodyPat: PAT.spots("#f2c02e", [[230, 316, 8], [256, 320, 8], [282, 322, 8]]), hw: "#9a8a72" }],
  [/blue dasher/i, { ab: "#8ab8e8", th: "#5a6a4a" }], [/flame skimmer/i, { ab: "#e8482a", th: "#c8482a", head: "#c8482a", wt: "#f2a060", eye: "#8a2a1a" }], [/amberwing/i, { ab: "#e8a03a", th: "#c8882a", head: "#c8882a", wt: "#f2b84a", eye: "#7a4a1a" }], [/meadowhawk/i, { ab: "#d83a2a", th: "#8a5a3a", wt: "#f6e0c0" }],
  [/vivid dancer/i, { c: "#8a6ad8", th: "#8a6ad8", ab: "#8a6ad8" }], [/black-fronted forktail/i, { c: "#3ab0e8" }], [/pacific forktail/i, { c: "#6ac85a", th: "#2a2a2a", ab: "#2a2a2a", abPat: PAT.bands("#4ab8e8", 1, 440, 500, 40) }],
  [/blue-eyed darner/i, { eye: "#3a8ae8", th: "#3a5aa8", ab: "#3a7ae8" }],
  [/black widow/i, {}], [/white-banded crab/i, {}],
  [/convergent|nine-spotted|twenty-spotted/i, {}], [/spotless/i, { pat: null }], [/ashy gray/i, { c: "#c8c0b0", pat: PAT.dots("#1e1c1e", 20, 5, 11) }],
  [/cucumber|potato/i, {}], [/bronze leaf/i, { c: "#8a6a3a", pat: PAT.metal("#8a6a3a", "#d8a85a"), pro: "#7a5a32" }],
  [/figeater/i, { c: "#4ab83a", pat: PAT.metal("#2a8a4a", "#f2d24a") }], [/june|chafer/i, { c: "#c8a062", pat: PAT.ridges("rgba(80,50,20,.25)", 6), gloss: .4 }],
  [/milkweed bug|blood-colored/i, {}], [/boxelder|red-shouldered/i, {}],
  [/conchuela/i, { c: "#3a2a22", c2: "#e8682a" }], [/green burgundy|uhler|say/i, { c: "#5a9a3a" }],
  [/yellowjacket/i, {}], [/paper wasp/i, { ab: "#d8a83a", abPat: PAT.bands("#8a4a1e", 4, 280, 400, 7), th: "#a8602a", head: "#d8a83a" }], [/mason wasp|euodynerus/i, { ab: "#1e1c1e", abPat: PAT.bands("#f2f2e0", 3, 280, 400, 5), head: "#1e1c1e", leg: "#2a2a2a" }],
  [/tarantula-hawk/i, {}], [/red-tailed spider wasp/i, { ab: "#e8462a", wt: "#2a2a3a", wa: .6 }],
  [/golden digger/i, { ab: "#e88a2a", th: "#d8a83a", wt: "#f2c84a" }], [/mud-dauber/i, { ab: "#1e1c1e", leg: "#f2c42e" }], [/steel-blue/i, { ab: "#2a3a8a", th: "#2a3a8a", head: "#2a3a8a", leg: "#1e1c1e", wt: "#3a4a8a" }],
  [/crotch/i, { abPat: PAT.bands("#e8862a", 1, 330, 380, 40) }], [/yellow-faced bumble/i, { head: "#f2c42e" }], [/black-tailed/i, { abPat: PAT.bands("#f2c42e", 1, 270, 320, 30) }],
  [/valley carpenter/i, {}], [/horse-fly carpenter/i, { c: "#c8a83a", th: "#c8a83a", ab: "#c8a83a" }],
  [/fire ant/i, { c: "#c85a2a", ab: "#7a2a1a", head: "#c85a2a", leg: "#b84a22" }], [/velvety tree ant/i, { c: "#c85a2a", ab: "#1e1c1e", head: "#1e1c1e" }], [/pyramid/i, { c: "#c85a2a", ab: "#1e1c1e", head: "#c85a2a" }],
  [/sycamore leafhopper|sharpshooter/i, { c: "#7a6a4a", head: "#c8a84a", pat: PAT.dots("rgba(250,240,200,.6)", 16, 4, 3) }],
  [/greater anglewing/i, { c: "#5aa83a" }], [/painted meadow/i, { c: "#6a9a3a", leg: "#e8622a", pro: "#e8c03a" }], [/blue-winged/i, { wc: "#5a8ad8" }], [/gray bird/i, { c: "#9a8a7a" }],
  [/arizona mantis/i, {}], [/common green darner/i, {}],
];
function resolve(sp) {
  const base = GROUPS[sp.gk] || GROUPS[Object.keys(GROUPS).find(k => GROUPS[k].plan && sp.ty && k.toLowerCase().includes(sp.ty))] || { plan: "beetle", c: "#6a5a4a", leg: "#4a3a2a" };
  const s = Object.assign({ k: sp.gk + sp.id, leg: "#3a2e24" }, base);
  let hit = false; for (const [re, o] of SPEC) if (re.test(sp.n || "")) { Object.assign(s, o); hit = true; break }
  if (!hit) { // gentle variation between species of the same group
    const R = rng(hash(sp.base || sp.id)); const dh = (R() - .5) * .08, dl = (R() - .5) * .1, ds = (R() - .5) * .1;
    for (const key of ["c", "ab", "th", "hw", "c2", "pro"]) if (s[key] && typeof s[key] === "string" && s[key][0] === "#") { const [, sat] = hsl(s[key]); if (sat > .12) s[key] = shiftC(s[key], dh, ds, dl * .6) }
  }
  return s;
}
A.resolve = resolve;
/* ---------- render ---------- */
const CACHE = new Map();
function mk(w, h) { const c = document.createElement("canvas"); c.width = w || 512; c.height = h || 512; return c }
function drawBug(sp) {
  const key = "b" + sp.id + (sp.form ? "f" : ""); if (CACHE.has(key)) return CACHE.get(key);
  const s = resolve(sp);
  const L = { WF: mk(), B: mk(), WN: mk() }; L.B.__noShadow = 1; SHW = 150; const g = { WF: L.WF.getContext("2d"), B: L.B.getContext("2d"), WN: L.WN.getContext("2d"), pivot: null, flap: null };
  let plan = s.plan; const fn = PL[plan] || (plan === "scarab" ? (gg, ss) => PL.beetle(gg, Object.assign(ss, { shape: "scarab", c: "#2a1e18", leg: "#2a1e18", gloss: .7 })) : PL.beetle);
  try { fn(g, s) } catch (e) { console.warn("art", sp.id, e) }
  const SH = { frost: ["rgba(215,245,255,.42)", "rgba(150,200,255,.3)"], gold: ["rgba(255,230,140,.4)", "rgba(255,190,60,.25)"], uv: ["rgba(120,255,220,.4)", "rgba(60,200,255,.3)"], prism: ["rgba(255,180,230,.3)", "rgba(160,220,255,.3)"] }[sp.sheen];
  if (SH) { const R = rng(hash(sp.id)); for (const c of [g.B, g.WN, g.WF]) { c.globalCompositeOperation = "source-atop"; const gr = c.createLinearGradient(0, 100, 512, 420); gr.addColorStop(0, SH[0]); gr.addColorStop(1, SH[1]); c.fillStyle = gr; c.fillRect(0, 0, 512, 512); c.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 26; i++) { const px = 100 + R() * 340, py = 90 + R() * 300, r = 1.5 + R() * 3; c.beginPath(); c.moveTo(px, py - r * 3); c.lineTo(px + r, py); c.lineTo(px, py + r * 3); c.lineTo(px - r, py); c.closePath(); c.fill() } c.globalCompositeOperation = "source-over" } }
  const out = { layers: L, pivot: g.pivot, flap: g.flap, shadow: SHW };
  const comp = mk(); const cx = comp.getContext("2d"); ground(cx, SHW * .9, .28); cx.drawImage(L.WF, 0, 0); cx.drawImage(L.B, 0, 0); cx.drawImage(L.WN, 0, 0); out.full = comp;
  const bare = mk(); const bx = bare.getContext("2d"); bx.drawImage(L.WF, 0, 0); bx.drawImage(L.B, 0, 0); bx.drawImage(L.WN, 0, 0); out.bare = bare;
  CACHE.set(key, out); return out;
}
A.drawBug = drawBug;
/* ---------- eggs ---------- */
A.drawEgg = function (sp, els) {
  const key = "e" + sp.id; if (CACHE.has(key)) return CACHE.get(key);
  const c = mk(); const x = c.getContext("2d"); ground(x, 120, .3);
  const sh = P([[256, 100], [330, 150], [360, 260], [340, 360], [256, 410], [172, 360], [152, 260], [182, 150]]);
  const R = rng(hash(sp.id));
  paint(x, sh, els[0].c, {
    gloss: .7, lw: 6, pat: (xx, cx, cy, r) => {
      let gg = xx.createLinearGradient(0, 100, 0, 410); gg.addColorStop(0, rgba(lt(els[0].c, .35), .9)); gg.addColorStop(1, rgba(els[0].c, 0)); xx.fillStyle = gg; xx.fillRect(0, 0, 512, 512);
      els.forEach((e, i) => { xx.fillStyle = i === 0 ? rgba(els[0].d || dk(e.c, .3), .8) : e.c; for (let k = 0; k < (i ? 8 : 14); k++) { xx.beginPath(); xx.ellipse(170 + R() * 180, 120 + R() * 280, 8 + R() * 18, 6 + R() * 12, R() * 3, 0, TAU); xx.fill() } });
      if (els[1]) { xx.fillStyle = els[1].c; xx.fillRect(140, 250, 240, 22) }
      if (sp.r >= 3) { xx.strokeStyle = sp.r === 4 ? "#ffe27a" : "rgba(255,255,255,.85)"; xx.lineWidth = 6; for (let k = 0; k < 4; k++) { xx.beginPath(); const y = 160 + k * 60; xx.moveTo(140, y); for (let q = 140; q <= 380; q += 16) xx.lineTo(q, y + Math.sin(q / 18 + k) * 8); xx.stroke() } }
    }
  });
  if (sp.r === 4) { const gg = x.createRadialGradient(256, 260, 60, 256, 260, 220); gg.addColorStop(0, "rgba(255,230,120,0)"); gg.addColorStop(1, "rgba(255,220,90,.0)"); x.fillStyle = gg; }
  CACHE.set(key, c); return c;
};
/* ---------- plants (painted) ---------- */
A.drawPlant = function (p, rec) {
  const key = "p" + p.id + (p.holiday ? "h" : ""); if (CACHE.has(key)) return CACHE.get(key);
  const c = mk(); const x = c.getContext("2d"); const R = rng(hash(p.id)); rec = rec || { form: "herb" };
  const lc = rec.lc || "#6f9a46", fc = (rec.flowers && rec.flowers.c) || null, fr = rec.fruit && (rec.fruit.c || (rec.fruit.k === "acorn" ? "#8a6a32" : null));
  ground(x, 150, .3);
  // soil mound
  paint(x, E(256, 404, 110, 22), "#7a5a3a", { flat: 1, lw: 4 });
  const blob = (cx, cy, r, col) => paint(x, E(cx, cy, r, r * .82), col, { flat: 1, lw: 4, pat: (xx, a, b, rr) => { for (let i = 0; i < 26; i++) { xx.fillStyle = R() < .5 ? rgba(lt(col, .22), .55) : rgba(dk(col, .2), .45); xx.beginPath(); xx.ellipse(a + (R() - .5) * rr * 1.7, b + (R() - .5) * rr * 1.4, 6 + R() * 10, 4 + R() * 7, R() * 3, 0, TAU); xx.fill() } } });
  const trunk = (x0, y0, x1, y1, w, col) => leg(x, [[x0, y0], [(x0 + x1) / 2 + 8, (y0 + y1) / 2], [x1, y1]], w, col || rec.bark || "#6a5240");
  const flowers = (cx, cy, rr, n, col, size) => { for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * rr; const fx = cx + Math.cos(a) * d, fy = cy + Math.sin(a) * d * .8; const sz = (size || 7) * (.7 + R() * .6); x.fillStyle = col; for (let k = 0; k < 5; k++) { const aa = k / 5 * TAU; x.beginPath(); x.ellipse(fx + Math.cos(aa) * sz * .7, fy + Math.sin(aa) * sz * .7, sz * .6, sz * .4, aa, 0, TAU); x.fill() } x.fillStyle = "#f2d24a"; x.beginPath(); x.arc(fx, fy, sz * .32, 0, TAU); x.fill(); x.strokeStyle = rgba(OUT, .35); x.lineWidth = 1; x.beginPath(); x.arc(fx, fy, sz, 0, TAU); x.stroke() } };
  const berries = (cx, cy, rr, n, col) => { for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * rr; paint(x, E(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8, 7, 7), col, { gloss: .7, lw: 2.5 }) } };
  const f = rec.form;
  if (f === "tree" || f === "palm") {
    trunk(256, 404, 250, 220, 26); trunk(250, 270, 190, 210, 12); trunk(252, 260, 320, 196, 12);
    if (f === "palm") { for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI; leg(x, [[250, 210], [250 + Math.cos(a) * 90, 210 + Math.sin(a) * 50 - 20], [250 + Math.cos(a) * 150, 230 + Math.sin(a) * 40]], 10, lc) } }
    else { for (const [cx, cy, r] of [[190, 200, 70], [320, 190, 74], [250, 140, 84], [200, 140, 56], [306, 130, 60], [256, 210, 70]]) blob(cx, cy, r, shiftC(lc, (R() - .5) * .03, 0, (R() - .5) * .08)) }
    if (fc) flowers(256, 170, 120, 18, fc, 9); if (fr) berries(256, 180, 110, rec.fruit.k === "acorn" ? 8 : 14, fr);
  } else if (f === "conifer") {
    trunk(256, 404, 256, 300, 20);
    for (let i = 0; i < 6; i++) { const y = 340 - i * 46, w = 140 - i * 20; paint(x, P([[256 - w, y], [256, y - 80], [256 + w, y], [256, y + 16]]), shiftC(lc, 0, 0, (i % 2 ? .04 : -.02)), { flat: 1, lw: 4 }) }
  } else if (f === "cactus") {
    const pad = (cx, cy, rx, ry, rot) => paint(x, E(cx, cy, rx, ry, rot), lc, { gloss: .25, lw: 4, pat: PAT.dots("rgba(250,240,200,.8)", 18, 2.5, hash(cx)) });
    pad(256, 330, 60, 76, 0); pad(196, 230, 44, 56, -.4); pad(310, 220, 46, 58, .35); pad(256, 170, 40, 50, .1);
    if (fc) flowers(256, 150, 80, 5, fc, 12); if (fr) berries(300, 180, 40, 5, fr);
  } else if (f === "grass" || f === "rush") {
    for (let i = 0; i < 26; i++) { const bx = 200 + R() * 112, tx = bx + (R() - .5) * 180, ty = 120 + R() * 140; x.strokeStyle = OUT; x.lineWidth = 7; x.lineCap = "round"; x.beginPath(); x.moveTo(bx, 400); x.quadraticCurveTo(bx, (400 + ty) / 2, tx, ty); x.stroke(); x.strokeStyle = shiftC(f === "rush" ? lc : lc, 0, 0, (R() - .5) * .12); x.lineWidth = 4; x.stroke() }
    if (f === "rush") for (let i = 0; i < 4; i++) paint(x, E(220 + i * 24, 170 + R() * 40, 8, 24), "#6a4a2a", { lw: 3 }); else for (let i = 0; i < 6; i++) paint(x, E(190 + R() * 130, 130 + R() * 60, 5, 18, R() - .5), "#d8c88a", { lw: 2.5 });
  } else if (f === "vine") {
    for (let i = 0; i < 5; i++) { x.strokeStyle = OUT; x.lineWidth = 6; x.beginPath(); x.moveTo(256, 400); x.bezierCurveTo(150 + i * 50, 300, 360 - i * 40, 200, 200 + i * 30, 120 + R() * 40); x.stroke(); x.strokeStyle = dk(lc, .2); x.lineWidth = 3.5; x.stroke() }
    for (let i = 0; i < 26; i++) paint(x, E(170 + R() * 180, 130 + R() * 250, 18, 12, R() * 3), shiftC(lc, 0, 0, (R() - .5) * .1), { flat: 1, lw: 3 });
    if (fc) flowers(256, 220, 110, 12, fc, 10); if (fr) berries(256, 240, 100, 12, fr);
  } else if (f === "water") {
    paint(x, E(256, 380, 150, 30), "#4aa8d8", { gloss: .5, lw: 4 });
    for (let i = 0; i < 4; i++) paint(x, E(170 + i * 56, 372 + (i % 2) * 8, 34, 14, 0), lc, { lw: 3 });
    if (fc) flowers(256, 350, 60, 3, fc, 16);
  } else if (f === "shrub" || f === "broom") {
    for (let i = 0; i < 4; i++) trunk(256, 404, 190 + i * 40, 290, 9);
    for (const [cx, cy, r] of [[180, 300, 62], [330, 296, 64], [256, 240, 82], [206, 230, 56], [300, 226, 58], [256, 310, 70]]) blob(cx, cy, r, shiftC(lc, (R() - .5) * .03, 0, (R() - .5) * .08));
    if (fc) flowers(256, 250, 120, 22, fc, 8); if (fr) berries(256, 260, 110, 16, fr);
  } else { // herb / wildflower
    const n = 7; for (let i = 0; i < n; i++) { const tx = 180 + i * 26 + (R() - .5) * 20, ty = 160 + R() * 90; x.strokeStyle = OUT; x.lineWidth = 6; x.beginPath(); x.moveTo(256, 400); x.quadraticCurveTo((256 + tx) / 2, 300, tx, ty); x.stroke(); x.strokeStyle = dk(lc, .1); x.lineWidth = 3.5; x.stroke(); for (let k = 0; k < 3; k++) { const t = .3 + k * .22; const lx = 256 + (tx - 256) * t, ly = 400 + (ty - 400) * t; paint(x, E(lx + (k % 2 ? 16 : -16), ly, 18, 8, k % 2 ? -.5 : .5), shiftC(lc, 0, 0, (R() - .5) * .1), { flat: 1, lw: 2.5 }) } if (fc) flowers(tx, ty, 14, 3, fc, 9); else paint(x, E(tx, ty, 10, 14), lt(lc, .2), { lw: 2.5 }) }
    for (let i = 0; i < 8; i++) paint(x, E(200 + i * 16, 390 - (i % 3) * 6, 24, 9, (i - 4) * .3), lc, { flat: 1, lw: 2.5 });
    if (fr) berries(256, 220, 60, 6, fr);
  }
  if (p.holiday) { berries(256, 220, 120, 22, "#e0262e"); for (let i = 0; i < 6; i++) paint(x, E(170 + R() * 170, 130 + R() * 60, 18, 7), "#ffffff", { lw: 2, flat: 1 }) }
  CACHE.set(key, c); return c;
};
})();
