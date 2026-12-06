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
