/* Native Isle: sprites. Bugs, plants and eggs are painted 2D art (art3.js) shown as flat, animated cut-outs in the
   3D scenes and as cropped icons in menus. Buildings still get icons from one shared WebGL snapshot renderer. */
(function () {
"use strict";
const T = window.THREE, N3 = window.NC3D, K = N3 && N3.kit, A = window.NIA;
const NI = window.NI, C = window.NIC;
const SP = { ok: !!(N3 && N3.ok && A) };
window.NIS = SP;
if (!SP.ok) return;
const ELC = t => NI.EL[t];
/* ---------- painted canvases ---------- */
function bugArt(key) { return A.drawBug(C.sp(key)) }
function plantArt(id) { const p = C.plantSpec(id); const rec = window.NCHost && window.NCHost.recipe ? window.NCHost.recipe(+String(p.id).replace(/\D/g, "")) : null; return A.drawPlant(p, rec) }
function eggArt(key) { const s = C.sp(key); return A.drawEgg(s, s.types.map(ELC)) }
/* crop a 512 canvas to its painted area and fit it in a square */
const BOX = new WeakMap();
function bbox(cv) {
  if (BOX.has(cv)) return BOX.get(cv);
  const x = cv.getContext("2d"); const d = x.getImageData(0, 0, cv.width, cv.height).data; let a = cv.width, b = cv.height, c = 0, e = 0;
  for (let y = 0; y < cv.height; y += 2) for (let i = 0; i < cv.width; i += 2) if (d[(y * cv.width + i) * 4 + 3] > 12) { if (i < a) a = i; if (i > c) c = i; if (y < b) b = y; if (y > e) e = y }
  const r = c > a ? [a, b, c - a + 2, e - b + 2] : [0, 0, cv.width, cv.height]; BOX.set(cv, r); return r;
}
function fit(cv, size, pad) {
  const [bx, by, bw, bh] = bbox(cv); const px = Math.round(size * 2); const o = document.createElement("canvas"); o.width = o.height = px; const x = o.getContext("2d");
  const s = Math.min(px * (1 - (pad || .08) * 2) / bw, px * (1 - (pad || .08) * 2) / bh); const w = bw * s, h = bh * s;
  x.imageSmoothingQuality = "high"; x.drawImage(cv, bx, by, bw, bh, (px - w) / 2, px - h - px * (pad || .08) * .8, w, h); return o;
}
/* ---------- flat animated models for the 3D scenes ---------- */
const TEXC = new Map();
function tex(cv) { let t = TEXC.get(cv); if (!t) { t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; TEXC.set(cv, t) } return t }
const PLANE = new T.PlaneGeometry(1, 1); PLANE.userData.shared = 1;
function card(cv, size, ox, oy) { const m = new T.MeshBasicMaterial({ map: tex(cv), transparent: true, alphaTest: .04, depthWrite: true, side: T.DoubleSide }); const me = new T.Mesh(PLANE, m); me.scale.set(size, size, 1); me.position.set(ox || 0, oy || 0, 0); return me }
const GROUND = 410;
const px2 = (px, py, S) => [(px - 256) / 512 * S, (GROUND - py) / 512 * S];
const SHADOW = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(20,16,10,.42)"); g.addColorStop(1, "rgba(20,16,10,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); return t })();
function shadowMesh(w) { const m = new T.Mesh(new T.PlaneGeometry(w, w * .32), new T.MeshBasicMaterial({ map: SHADOW, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .01; m.userData.shadow = 1; return m }
function makeBug(key) {
  const s = C.sp(key); const art = bugArt(key); const S = 2.7; const root = new T.Group(); const inner = new T.Group(); root.add(inner);
  const yOff = (GROUND - 256) / 512 * S; // lifts the canvas so its ground line sits at y = 0
  const body = new T.Group(); inner.add(body);
  body.add(card(art.layers.B, S, 0, yOff));
  const wings = [];
  for (const [k, z, near] of [["WF", -.012, 0], ["WN", .012, 1]]) {
    const cv = art.layers[k]; if (!art.pivot) { body.add(card(cv, S, 0, yOff)); continue }
    const [pxx, pyy] = px2(art.pivot[0], art.pivot[1], S); const g = new T.Group(); g.position.set(pxx, pyy, z); const c = card(cv, S, -pxx, yOff - pyy); g.add(c); body.add(g); wings.push({ g, near });
  }
  const sh = shadowMesh(S * (art.shadow || 150) / 512 * 1.9); root.add(sh);
  const flap = art.flap; let dir = 1;
  const M = { root, inner, sp: s, is2D: true, shadow: sh,
    face(d) { dir = d; inner.scale.x = d },
    anim(t, o) {
      o = o || {}; const br = Math.sin(t * 2.4 + (s.id ? 0 : 1)) * .028;
      body.scale.set(1 - br * .4, 1 + br, 1); body.position.y = 0;
      if (o.moving) { body.rotation.z = Math.sin(t * 18) * .05 } else body.rotation.z = 0;
      for (const w of wings) {
        if (flap === "bf") { const sp = o.flying ? 7 : 1.6; const k = (Math.sin(t * sp) * .5 + .5); w.g.scale.x = 1 - k * (w.near ? .55 : .35); w.g.rotation.z = (w.near ? -1 : 1) * k * .12 }
        else if (flap === "bfs") { const sp = o.flying ? 9 : 1.3; const k = o.flying ? Math.sin(t * sp) * .5 + .5 : Math.max(0, Math.sin(t * sp)) ** 3; w.g.scale.y = 1 - k * (w.near ? .78 : .6) }
        else if (flap === "buzz") { const k = o.flying ? Math.sin(t * 46) : Math.sin(t * 3) > .85 ? Math.sin(t * 46) : 0; w.g.rotation.z = k * (w.near ? .22 : .16); w.g.scale.y = 1 - Math.abs(k) * .15 }
        else if (flap === "dfly") { const k = o.flying ? Math.sin(t * 30) : Math.sin(t * 1.5) * .3; w.g.rotation.z = k * .14 * (w.near ? 1 : -1) }
      }
    } };
  M.anim(0, {});
  return M;
}
function makePlant(id) {
  const cv = plantArt(id); const S = 3; const root = new T.Group(); const inner = new T.Group(); root.add(inner);
  const yOff = (GROUND - 256) / 512 * S + .02; const c = card(cv, S, 0, yOff); inner.add(c);
  return { root, inner, is2D: true, face(d) { inner.scale.x = d }, anim(t) { inner.rotation.z = Math.sin(t * 1.3 + id % 7) * .02; inner.scale.y = 1 + Math.sin(t * 1.9) * .01 } };
}
function makeEgg(key) {
  const cv = eggArt(key); const S = 2; const g = new T.Group(); const c = card(cv, S, 0, (GROUND - 256) / 512 * S); g.add(c); g.userData.egg = c;
  g.onBeforeRender = () => { }; return g;
}
/* ---------- icon urls ---------- */
const CACHE = new Map();
let R = null, SC, CAM;
function initGL() { R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.outputColorSpace = T.SRGBColorSpace; SC = new T.Scene(); K.lights(SC); CAM = new T.PerspectiveCamera(30, 1, .1, 80) }
function snapBld(key, size) {
  if (!R) initGL(); const px = Math.min(256, Math.round(size * 2)); R.setSize(px, px, false); R.setClearColor(0, 0); R.clear();
  const [k, a] = String(key).split(":"); const M = window.NIIsland.model(k, a); const obj = M.root; const d = Math.max(2, M.fp) * 1.25;
  CAM.position.set(d * 1.3, d * 1.25, d * 1.6); CAM.lookAt(0, d * .2, 0); CAM.updateProjectionMatrix();
  SC.add(obj); R.render(SC, CAM); const u = R.domElement.toDataURL("image/png"); SC.remove(obj); return u;
}
function snap(kind, key, size) {
  if (kind === "bld") return snapBld(key, size);
  let cv;
  if (kind === "bug") cv = fit(bugArt(key).full, size, .06);
  else if (kind === "side") cv = fit(bugArt(key).bare, size, .04);
  else if (kind === "plant") cv = fit(plantArt(key), size, .05);
  else cv = fit(eggArt(key), size, .08);
  return cv.toDataURL("image/png");
}
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const Q = []; let qT = 0;
function flush() {
  qT = 0; const t0 = performance.now();
  while (Q.length && performance.now() - t0 < 24) {
    const j = Q.shift(); const k = j.kind + "|" + j.key + "|" + j.size; if (CACHE.has(k)) { apply(k); continue }
    try { CACHE.set(k, snap(j.kind, j.key, j.size)) } catch (e) { console.warn("icon", j, e); CACHE.set(k, BLANK) }
    apply(k);
  }
  if (Q.length) qT = setTimeout(flush, 10);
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
Object.assign(SP, { makeBug, makePlant, makeEgg, url, img, now, BLANK, bugArt, plantArt, eggArt });
})();
