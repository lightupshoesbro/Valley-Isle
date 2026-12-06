/* Native Isle: species-tinted bug models, plant models, eggs, and cached icon renders from one shared renderer. */
(function () {
"use strict";
const T = window.THREE, N3 = window.NC3D, K = N3 && N3.kit;
const NI = window.NI, C = window.NIC;
const SP = { ok: !!(N3 && N3.ok) };
window.NIS = SP;
if (!SP.ok) return;
const h32 = NI.h32;
/* species tint: the best-recorded species of each group keeps the base look, the others get a small, natural color shift */
const firstOf = {}; for (const g of NI.D.groups) firstOf[g.k] = g.ids[0];
const SHEEN = { frost: { c: "#cdeeff", mix: .38, em: "#1d5a7a", ek: .35 }, gold: { c: "#ffe08a", mix: .3, em: "#7a4a00", ek: .4 }, uv: { c: "#7fffd9", mix: .3, em: "#00a88a", ek: .55 }, prism: { c: "#ffffff", mix: .1, em: "#6a3aa0", ek: .25 } };
function tint(root, s) {
  const base = s.base || s.id;
  const shift = firstOf[s.gk] !== base;
  const sheen = s.sheen && SHEEN[s.sheen];
  if (!shift && !sheen) return;
  const dh = shift ? (h32(base + "h") - .5) * .1 : 0, ds = shift ? (h32(base + "s") - .5) * .22 : 0, dl = shift ? (h32(base + "l") - .5) * .1 : 0;
  const done = new Map();
  root.traverse(o => {
    if (!o.isMesh || !o.material) return;
    const tr = m => {
      if (m === K.OL || m === K.OLT || !m.color) return m;
      if (done.has(m)) return done.get(m);
      const c = m.clone(); c.userData = { own: 1 };
      c.color.offsetHSL(dh, ds, dl);
      if (sheen) { c.color.lerp(new T.Color(sheen.c), sheen.mix); if (c.emissive) c.emissive = new T.Color(sheen.em).multiplyScalar(sheen.ek) }
      done.set(m, c); return c;
    };
    o.material = Array.isArray(o.material) ? o.material.map(tr) : tr(o.material);
  });
}
function makeBug(key, opt) { const s = C.sp(key); const M = N3.make(s.ty, s.gk, opt); tint(M.root, s); M.sp = s; return M }
function makePlant(id) { const p = C.plantSpec(id); const M = window.NCHost.make(p.id, { size: 2 }); if (p.holiday) addBerries(M.root); return M }
function addBerries(root) {
  const g = new T.SphereGeometry(.06, 8, 6), m = new T.MeshToonMaterial({ color: "#e0262e", gradientMap: K.grad, emissive: new T.Color("#5a0000") });
  const box = new T.Box3().setFromObject(root), sz = box.getSize(new T.Vector3());
  const r = C.rng(53405);
  for (let i = 0; i < 26; i++) { const b = new T.Mesh(g, m); b.position.set((r() - .5) * sz.x * .8, box.min.y + sz.y * (.45 + r() * .5), (r() - .5) * sz.z * .8); root.add(b) }
  const sg = new T.SphereGeometry(.12, 8, 6), sm = new T.MeshToonMaterial({ color: "#ffffff", gradientMap: K.grad });
  for (let i = 0; i < 10; i++) { const b = new T.Mesh(sg, sm); b.scale.set(1.4, .45, 1.4); b.position.set((r() - .5) * sz.x * .7, box.max.y - .05 - r() * .3, (r() - .5) * sz.z * .7); root.add(b) }
}
/* eggs: lathe shape painted in the bug's type colors */
function eggTex(key) {
  const s = C.sp(key), els = s.types.map(t => NI.EL[t]);
  return K.cTex(256, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, shade(els[0].c, .25)); g.addColorStop(1, els[0].c); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const r = C.rng(String(key).split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
    els.forEach((e, i) => { x.fillStyle = i === 0 ? els[0].d : e.c; const n = i === 0 ? 18 : 12; for (let k = 0; k < n; k++) { x.beginPath(); x.ellipse(r() * w, r() * h, 6 + r() * 14, 5 + r() * 10, r() * 3, 0, 7); x.fill() } });
    if (els[1]) { x.fillStyle = els[1].c; x.globalAlpha = .9; x.fillRect(0, h * .46, w, h * .06); x.globalAlpha = 1 }
    if (s.r >= 3) { x.strokeStyle = s.r === 4 ? "#ffe27a" : "#ffffff"; x.lineWidth = 4; x.globalAlpha = .8; for (let k = 0; k < 7; k++) { x.beginPath(); const y = h * (.15 + k * .12); x.moveTo(0, y); for (let xx = 0; xx <= w; xx += 16) x.lineTo(xx, y + Math.sin(xx / 20 + k) * 5); x.stroke() } x.globalAlpha = 1 }
  });
}
function shade(hex, k) { const c = new T.Color(hex); c.lerp(new T.Color("#ffffff"), k); return "#" + c.getHexString() }
const EGG_PROF = (() => { const p = []; for (let i = 0; i <= 24; i++) { const t = i / 24, a = t * Math.PI; const r = Math.sin(a) * (.62 + .1 * Math.cos(a)) * (1 - .08 * t); p.push(new T.Vector2(Math.max(.001, r * .9), -Math.cos(a) * .85 + .85)) } return p })();
const EGG_GEO = new T.LatheGeometry(EGG_PROF, 32); EGG_GEO.userData.shared = 1;
function makeEgg(key) {
  const s = C.sp(key);
  const m = new T.MeshToonMaterial({ gradientMap: K.grad, map: eggTex(key) }); m.userData.own = 1;
  if (s.r === 4) m.emissive = new T.Color("#4a3500");
  const g = new T.Group(); const me = new T.Mesh(EGG_GEO, m); g.add(me);
  const ol = new T.Mesh(EGG_GEO, K.OL); g.add(ol);
  return g;
}
/* ---------- one shared snapshot renderer ---------- */
let R = null, S, CAM;
function init() {
  R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.outputColorSpace = T.SRGBColorSpace;
  S = new T.Scene(); K.lights(S); CAM = new T.PerspectiveCamera(30, 1, .1, 50);
}
const CACHE = new Map();
function snap(kind, key, size) {
  if (!R) init();
  const px = Math.min(256, Math.round(size * 2)); R.setSize(px, px, false); R.setClearColor(0, 0); R.clear();
  let obj, sh = K.shadow();
  if (kind === "bug") { const M = makeBug(key, { props: false }); M.anim(0, { display: true }); M.root.rotation.y = -.5; obj = M.root; CAM.position.set(2.9, 2.5, 3.9); CAM.lookAt(0, .35, 0) }
  else if (kind === "side") { const M = makeBug(key, { props: false }); M.anim(0, { display: true }); M.root.rotation.y = Math.PI / 2 - .35; obj = M.root; CAM.position.set(0, 2.2, 4.4); CAM.lookAt(0, .45, 0) }
  else if (kind === "plant") { const M = makePlant(key); M.root.rotation.y = -.4; obj = M.root; sh.scale.setScalar(1.1); CAM.position.set(3.2, 3.1, 4.2); CAM.lookAt(0, .85, 0) }
  else if (kind === "bld") { const [k, a] = String(key).split(":"); const M = window.NIIsland.model(k, a); obj = M.root; const d = Math.max(2, M.fp) * 1.25; sh = new T.Group(); CAM.position.set(d * 1.3, d * 1.25, d * 1.6); CAM.lookAt(0, d * .2, 0) }
  else { obj = makeEgg(key); obj.rotation.z = .1; sh.scale.setScalar(.6); CAM.position.set(0, 2.1, 4.4); CAM.lookAt(0, .8, 0) }
  CAM.updateProjectionMatrix(); S.add(obj); S.add(sh); R.render(S, CAM);
  const url = R.domElement.toDataURL("image/png"); S.remove(obj); S.remove(sh); if (kind !== "bld") K.dispose(obj); return url;
}
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const Q = []; let qT = 0;
function flush() {
  qT = 0; const t0 = performance.now();
  while (Q.length && performance.now() - t0 < 28) {
    const j = Q.shift(); const k = j.kind + "|" + j.key + "|" + j.size; if (CACHE.has(k)) { apply(k); continue }
    try { CACHE.set(k, snap(j.kind, j.key, j.size)) } catch (e) { console.warn("icon", j, e); CACHE.set(k, BLANK) }
    apply(k);
  }
  if (Q.length) qT = setTimeout(flush, 12);
}
function apply(k) { document.querySelectorAll('img[data-ik="' + CSS.escape(k) + '"]').forEach(im => { im.src = CACHE.get(k); im.classList.add("ready") }) }
function url(kind, key, size) {
  const k = kind + "|" + key + "|" + (size || 64); if (CACHE.has(k)) return CACHE.get(k);
  if (!Q.some(j => j.kind === kind && j.key === key && j.size === (size || 64))) Q.push({ kind, key, size: size || 64 });
  if (!qT) qT = setTimeout(flush, 0); return null;
}
function img(kind, key, size, cls) {
  const k = kind + "|" + key + "|" + (size || 64); const u = url(kind, key, size);
  return `<img class="ic3 ${cls || ""}${u ? " ready" : ""}" data-ik="${k}" src="${u || BLANK}" width="${size || 64}" height="${size || 64}" alt="" draggable="false">`;
}
function now(kind, key, size) { const k = kind + "|" + key + "|" + (size || 64); if (!CACHE.has(k)) { try { CACHE.set(k, snap(kind, key, size || 64)) } catch (e) { CACHE.set(k, BLANK) } } return CACHE.get(k) }
Object.assign(SP, { makeBug, makePlant, makeEgg, tint, url, img, now, BLANK });
})();
