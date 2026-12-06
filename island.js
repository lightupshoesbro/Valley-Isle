/* Native Isle: the 3D island. Terrain, buildings, habitats with their bugs, weather effects, camera, picking and placement. */
(function () {
"use strict";
const T = window.THREE, NI = window.NI, C = window.NIC, S = window.NIS;
const K = window.NC3D && NC3D.kit;
const I = {}; window.NIIsland = I;
let R, scene, cam, hemi, sun, fill, root, landG, wildG, bldG, fxG, ghost = null, waterM, foam;
let W = 1, H = 1, target = new T.Vector3(0, 0, 2), dist = 34, yaw = .62, pitch = .92;
const objs = new Map(); // building uid -> {g, hit, bugs:[sprites], bubble}
const sightObjs = new Map();
const PI = Math.PI;
const rng = C.rng;
/* ---------- materials ---------- */
const grad = K ? K.grad : null;
const MC = {};
function tm(c, o) { const k = c + JSON.stringify(o || {}); return MC[k] || (MC[k] = new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad }, o || {}))) }
function em(c, e) { return tm(c, { emissive: new T.Color(e || c), emissiveIntensity: .9 }) }
const GEO = {};
const geo = (k, f) => GEO[k] || (GEO[k] = f());
function mesh(g, m, x, y, z, p) { const me = new T.Mesh(g, m); me.position.set(x || 0, y || 0, z || 0); me.castShadow = true; me.receiveShadow = true; if (p) p.add(me); return me }
const box = (p, w, h, d, c, x, y, z) => mesh(new T.BoxGeometry(w, h, d), tm(c), x, y + h / 2, z, p);
const cyl = (p, rt, rb, h, c, x, y, z, s) => mesh(new T.CylinderGeometry(rt, rb, h, s || 10), tm(c), x, y + h / 2, z, p);
const ball = (p, r, c, x, y, z, sx, sy, sz) => { const m = mesh(geo("ball", () => new T.IcosahedronGeometry(1, 1)), typeof c === "string" ? tm(c) : c, x, y, z, p); m.scale.set(r * (sx || 1), r * (sy || 1), r * (sz || 1)); return m };
const rock = (p, r, c, x, y, z) => { const m = mesh(geo("rock", () => new T.DodecahedronGeometry(1, 0)), tm(c || "#9a948a", { flatShading: true }), x, y, z, p); m.scale.set(r, r * .7, r * .9); m.rotation.set(x * 3, z * 2, 0); return m };
const cone = (p, r, h, c, x, y, z, s) => mesh(new T.ConeGeometry(r, h, s || 8), tm(c), x, y + h / 2, z, p);
/* ---------- props ---------- */
function oak(p, x, z, s, c) { s = s || 1; const g = new T.Group(); g.position.set(x, 0, z); p.add(g); cyl(g, .12 * s, .18 * s, 1.1 * s, "#6b4a32", 0, 0, 0, 7); const cc = c || "#3f7d3a"; ball(g, .62 * s, cc, 0, 1.4 * s, 0, 1.2, .8, 1.1); ball(g, .48 * s, cc, .45 * s, 1.2 * s, .2 * s, 1, .8, 1); ball(g, .45 * s, shadeC(cc, .08), -.4 * s, 1.25 * s, -.15 * s, 1, .8, 1); return g }
function pine(p, x, z, s, snow) { s = s || 1; const g = new T.Group(); g.position.set(x, 0, z); p.add(g); cyl(g, .08 * s, .12 * s, .5 * s, "#6b4a32", 0, 0, 0, 6); for (let i = 0; i < 3; i++) { cone(g, (.6 - i * .15) * s, .75 * s, "#2f6b45", 0, (.35 + i * .4) * s, 0, 8); if (snow) cone(g, (.42 - i * .11) * s, .3 * s, "#f4f9ff", 0, (.78 + i * .4) * s, 0, 8) } return g }
function shrub(p, x, z, s, c, fl) { s = s || 1; const g = new T.Group(); g.position.set(x, 0, z); p.add(g); const cc = c || "#6f8f4e"; ball(g, .35 * s, cc, 0, .25 * s, 0, 1.2, .8, 1.1); ball(g, .28 * s, shadeC(cc, .06), .25 * s, .2 * s, .12 * s); if (fl) for (let i = 0; i < 5; i++) ball(g, .07 * s, fl, Math.cos(i * 1.3) * .3 * s, (.38 + (i % 2) * .08) * s, Math.sin(i * 1.3) * .25 * s); return g }
function tuft(p, x, z, s, c) { s = s || 1; const g = new T.Group(); g.position.set(x, 0, z); p.add(g); for (let i = 0; i < 4; i++) { const m = cone(g, .05 * s, .45 * s, c || "#a8b54a", Math.cos(i * 1.6) * .06, 0, Math.sin(i * 1.6) * .06, 4); m.rotation.z = (i - 1.5) * .18; m.castShadow = false } return g }
function flower(p, x, z, c, h) { const g = new T.Group(); g.position.set(x, 0, z); p.add(g); const st = cyl(g, .012, .012, h || .3, "#4f7a33", 0, 0, 0, 4); st.castShadow = false; ball(g, .06, c, 0, (h || .3), 0, 1, .6, 1); return g }
function sycamore(p, x, z, s) { s = s || 1; const g = new T.Group(); g.position.set(x, 0, z); p.add(g); const t = cyl(g, .1 * s, .16 * s, 1.5 * s, "#d8d2c2", 0, 0, 0, 7); t.rotation.z = .12; ball(g, .58 * s, "#7f8f4c", .18 * s, 1.75 * s, 0, 1.3, .75, 1.1); ball(g, .45 * s, "#8a9a55", -.3 * s, 1.5 * s, .2 * s, 1.2, .8, 1); ball(g, .4 * s, "#728246", .35 * s, 1.45 * s, -.25 * s); return g }
function pear(p, x, z, s) { s = s || 1; const g = new T.Group(); g.position.set(x, 0, z); p.add(g); const pads = [[0, .25, 0, 0], [.18, .55, .02, .5], [-.16, .52, -.02, -.45], [.05, .82, 0, .15]]; for (const [px, py, pz, rz] of pads) { const m = ball(g, .2 * s, "#7c9156", px * s, py * s, pz * s, 1, 1.25, .35); m.rotation.z = rz } for (let i = 0; i < 4; i++) ball(g, .045 * s, "#b8325a", (i - 1.5) * .12 * s, (.95 + (i % 2) * .05) * s, 0); return g }
function cactus(p, x, z, s) { s = s || 1; const g = new T.Group(); g.position.set(x, 0, z); p.add(g); cyl(g, .13 * s, .15 * s, .9 * s, "#5d8a4a", 0, 0, 0, 8); ball(g, .13 * s, "#5d8a4a", 0, .9 * s, 0); const a = cyl(g, .08 * s, .08 * s, .35 * s, "#5d8a4a", .2 * s, .4 * s, 0, 7); ball(g, .08 * s, "#5d8a4a", .2 * s, .75 * s, 0); box(g, .2 * s, .07 * s, .07 * s, "#5d8a4a", .1 * s, .4 * s, 0); return g }
function log(p, x, z, l, rot) { const m = mesh(new T.CylinderGeometry(.16, .18, l || 1.2, 9), tm("#7a5236"), x, .16, z, p); m.rotation.z = PI / 2; m.rotation.y = rot || 0; return m }
function shadeC(hex, k) { const c = new T.Color(hex); c.offsetHSL(0, 0, k); return "#" + c.getHexString() }
function web(p, x, y, z, r, rot) { const g = new T.Group(); const pts = []; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; pts.push(new T.Vector3(0, 0, 0), new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)) } for (let k = 1; k <= 3; k++) for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, b = (i + 1) / 8 * PI * 2, rr = r * k / 3.2; pts.push(new T.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0), new T.Vector3(Math.cos(b) * rr, Math.sin(b) * rr, 0)) } const l = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 })); g.add(l); g.position.set(x, y, z); g.rotation.y = rot || 0; p.add(g); return g }
/* ---------- habitat themes ---------- */
const HABT = {
  grass: { g: "#bfae6c", rim: "#8a6a3a", f(p, r) { for (let i = 0; i < 14; i++) tuft(p, (r() - .5) * 2.4, (r() - .5) * 2.4, .8 + r() * .6, r() < .5 ? "#cdb872" : "#a3a45a"); for (let i = 0; i < 9; i++) flower(p, (r() - .5) * 2.3, (r() - .5) * 2.3, "#f39a1c", .2 + r() * .15); rock(p, .25, "#a49a88", .9, .1, -.9) } },
  bloom: { g: "#93a05e", rim: "#a8336f", f(p, r) { const cs = ["#9a6ad6", "#f5f0f0", "#f3c623", "#e86aa6", "#7c8fe8"]; for (let i = 0; i < 26; i++) flower(p, (r() - .5) * 2.4, (r() - .5) * 2.4, cs[i % 5], .18 + r() * .25); shrub(p, -.8, -.8, .9, "#7f9a6a", "#9a6ad6"); shrub(p, .9, .7, .8, "#8a9a5a", "#f6efe6") } },
  leaf: { g: "#66763f", rim: "#4a3220", f(p, r) { oak(p, .2, -.3, 1.25); for (let i = 0; i < 10; i++) ball(p, .07, ["#b5782e", "#8a5a2a", "#c79a3a"][i % 3], (r() - .5) * 2.4, .03, (r() - .5) * 2.4, 1, .3, 1); shrub(p, -.95, .9, .7, "#4f7a3a"); log(p, .8, .9, .9, .5) } },
  stream: { g: "#7f915a", rim: "#1b6aa0", f(p, r) { const bank = mesh(new T.CylinderGeometry(1.18, 1.25, .06, 28), tm("#9a8a5a"), .1, .0, .1, p); bank.receiveShadow = true; const w = mesh(new T.CylinderGeometry(1.02, 1.02, .07, 28), tm("#4cb3e8", { transparent: true, opacity: .92 }), .1, .02, .1, p); w.receiveShadow = true; w.userData.water = 1; const sh = mesh(new T.RingGeometry(.55, .62, 24), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35 }), .1, .065, .1, p); sh.rotation.x = -Math.PI / 2; sh.castShadow = false;
    for (let i = 0; i < 4; i++) { const a = r() * 6.28, d = .3 + r() * .5; const lp = mesh(new T.CircleGeometry(.13 + r() * .06, 12, .4, 5.6), tm("#5aa83a", { side: T.DoubleSide }), .1 + Math.cos(a) * d, .07, .1 + Math.sin(a) * d, p); lp.rotation.x = -Math.PI / 2; lp.rotation.z = r() * 6; if (i === 0) ball(p, .05, "#f6f0ff", lp.position.x, .1, lp.position.z, 1, .6, 1) }
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28 + r() * .15; if (Math.cos(a - 2.4) > .82) continue; const d = 1.12 + r() * .18, x = .1 + Math.cos(a) * d, z = .1 + Math.sin(a) * d, h = .45 + r() * .45; const c = cyl(p, .018, .026, h, r() < .5 ? "#5a8a3a" : "#7aa84a", x, 0, z, 4); c.rotation.z = (r() - .5) * .25; c.rotation.x = (r() - .5) * .25; if (i % 3 === 0) { const t = cyl(p, .045, .045, .16, "#6b4a2a", x, h - .02, z, 6); t.rotation.copy(c.rotation) } }
    oak(p, -1.15, 1.1, .75, "#8fb35a"); rock(p, .18, "#8a8a8a", 1.15, .05, -1.05); rock(p, .12, "#7a7a7a", -1.2, .04, -1.1) } },
  earth: { g: "#a07a52", rim: "#6e4826", f(p, r) { rock(p, .55, "#a89a88", -.6, .25, -.5); rock(p, .4, "#958a7a", .7, .2, -.7); log(p, .2, .8, 1.5, .2); for (let i = 0; i < 5; i++) { cyl(p, .03, .04, .12, "#efe6d2", .5 + i * .1, 0, .3 - i * .1, 6); ball(p, .08, "#c2612f", .5 + i * .1, .14, .3 - i * .1, 1, .5, 1) } for (let i = 0; i < 6; i++) ball(p, .06, "#8a5a2a", (r() - .5) * 2.4, .03, (r() - .5) * 2.4, 1, .3, 1) } },
  silk: { g: "#a59c6a", rim: "#6d6394", f(p, r) { shrub(p, -.8, -.7, 1.1, "#5f7247", "#f2f2ee"); shrub(p, .85, -.5, 1, "#566a42"); shrub(p, .2, .9, .9, "#647a4a"); web(p, 0, .55, -.6, .45, .2); web(p, -.5, .45, .5, .35, -.8) } },
  night: { g: "#66687c", rim: "#34368f", f(p, r) { for (let i = 0; i < 7; i++) { flower(p, (r() - .5) * 2.2, (r() - .5) * 2.2, "#f7f7ff", .3) } const l = cyl(p, .04, .05, .9, "#3a2a1a", .9, 0, -.9, 6); ball(p, .14, em("#ffe08a"), .9, .98, -.9); shrub(p, -.8, .7, .9, "#3f5a48", "#f0f0ff"); rock(p, .3, "#6a6a8a", -.5, .12, -.6) } },
  venom: { g: "#e3c58f", rim: "#5a2484", f(p, r) { cactus(p, -.7, -.6, 1); cactus(p, .8, .5, .75); rock(p, .35, "#c49a6a", .6, .15, -.8); shrub(p, -.6, .85, .7, "#7a8a4a", "#f3d13a"); for (let i = 0; i < 6; i++) rock(p, .08, "#b88a5a", (r() - .5) * 2.4, .03, (r() - .5) * 2.4) } },
  ember: { g: "#3a302a", rim: "#a33508", f(p, r) { for (let i = 0; i < 3; i++) { const t = cyl(p, .07, .1, .9 + r() * .5, "#1d1612", (r() - .5) * 2, 0, (r() - .5) * 2, 6); t.rotation.z = (r() - .5) * .3 } for (let i = 0; i < 12; i++) ball(p, .05, em("#ff6a1f", "#ff3a00"), (r() - .5) * 2.4, .03, (r() - .5) * 2.4); for (let i = 0; i < 8; i++) tuft(p, (r() - .5) * 2.3, (r() - .5) * 2.3, .6, "#8acb4a"); for (let i = 0; i < 5; i++) flower(p, (r() - .5) * 2.3, (r() - .5) * 2.3, "#e64a8a", .3) } },
  frost: { g: "#eef6fb", rim: "#2f8eb0", f(p, r) { pine(p, -.75, -.6, 1.2, 1); pine(p, .85, -.3, .9, 1); pine(p, .1, .9, .8, 1); for (let i = 0; i < 4; i++) { const c = mesh(geo("cry", () => new T.OctahedronGeometry(.18, 0)), tm("#bfeaff", { transparent: true, opacity: .85, emissive: new T.Color("#4aa8d8"), emissiveIntensity: .4 }), (r() - .5) * 2, .2, (r() - .5) * 2, p); c.scale.y = 1.8 } } },
  prism: { g: "#d8f3ff", rim: "#c0841a", f(p, r) { const pool = mesh(new T.CylinderGeometry(.8, .8, .06, 24), tm("#8fe6ff", { transparent: true, opacity: .85, emissive: new T.Color("#5ad0ff"), emissiveIntensity: .3 }), 0, .02, 0, p); const cs = ["#ff5a5a", "#ffb14a", "#ffe94a", "#5aff8a", "#5ac8ff", "#9a6aff"]; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const c = mesh(geo("cry", () => new T.OctahedronGeometry(.18, 0)), em(cs[i]), Math.cos(a) * 1.1, .3, Math.sin(a) * 1.1, p); c.scale.y = 2 } } },
};
/* ---------- building models ---------- */
function platform(p, fp, ground, rimC, lv) {
  const s = fp - .12;
  const base = mesh(new T.BoxGeometry(s, .26, s), tm(rimC || "#8a6a46"), 0, .13, 0, p);
  const top = mesh(new T.BoxGeometry(s - .18, .06, s - .18), tm(ground), 0, .29, 0, p);
  if (lv >= 5) { for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ball(p, .1, em("#ffd23f", "#b08000"), x * s / 2, .32, z * s / 2) }
  return .32;
}
function station(p, lv) {
  const g = new T.Group(); g.position.y = .02; p.add(g);
  platform(g, 4, "#8f9c5e", "#7a5a3a", 1);
  const y = .32; box(g, 2.6, 1.3, 1.9, "#a8743f", 0, y, -.2); box(g, 2.7, .12, 2, "#6b4a2a", 0, y, -.2);
  const roof = mesh(new T.ConeGeometry(2.1, 1.0, 4), tm("#3e6b3a"), 0, y + 1.8, -.2, g); roof.rotation.y = PI / 4; roof.scale.set(1, 1, .75);
  box(g, .5, .8, .06, "#5a3a22", 0, y, .77); box(g, .45, .35, .06, "#bfe4ff", -.8, y + .55, .77); box(g, .45, .35, .06, "#bfe4ff", .8, y + .55, .77);
  box(g, 2.8, .1, .9, "#8a6036", 0, y, 1.15); cyl(g, .05, .05, .9, "#6b4a2a", -1.25, y, 1.5, 6); cyl(g, .05, .05, .9, "#6b4a2a", 1.25, y, 1.5, 6);
  const pole = cyl(g, .04, .04, 2.4, "#ddd", 1.6, y, 1.4, 6); const flag = mesh(new T.PlaneGeometry(.6, .38), tm("#e8a33a", { side: T.DoubleSide }), 1.9, y + 2.2, 1.4, g); flag.userData.flag = 1;
  if (lv >= 2) box(g, .6, 1.6, .6, "#9a9a9a", -1.5, y, -1.2);
  if (lv >= 3) oak(g, -1.6, 1.4, .8);
  return g;
}
function hatcheryM(p, lv, jobs) { const g = new T.Group(); p.add(g); platform(g, 3, "#a2a46c", "#8a6a46"); const y = .32; cyl(g, 1.1, 1.25, .3, "#9a7a4a", 0, y, 0, 14); cyl(g, .95, 1.05, .1, "#d8c27a", 0, y + .3, 0, 14); const dome = mesh(new T.SphereGeometry(1.0, 18, 10, 0, PI * 2, 0, PI / 2), tm("#d8f3ff", { transparent: true, opacity: .35 }), 0, y + .35, 0, g); dome.castShadow = false; g.userData.eggSlots = []; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; g.userData.eggSlots.push(new T.Vector3(Math.cos(a) * .55, y + .4, Math.sin(a) * .55)) } return g }
function breedM(p) { const g = new T.Group(); p.add(g); platform(g, 3, "#98a468", "#a8336f"); const y = .32; const l1 = log(g, -.5, 0, 1.6, PI / 2); l1.position.y = y + .5; l1.rotation.set(0, 0, PI / 2 - .5); const l2 = log(g, .5, 0, 1.6, PI / 2); l2.position.y = y + .5; l2.rotation.set(0, 0, -PI / 2 + .5); for (let i = 0; i < 10; i++) flower(g, Math.cos(i) * 1.1, Math.sin(i * 1.7) * 1.1, ["#ef74b5", "#f5f0f0", "#f3c623"][i % 3], .25); const h = new T.Shape(); h.moveTo(0, -.25); h.bezierCurveTo(-.5, .05, -.25, .45, 0, .2); h.bezierCurveTo(.25, .45, .5, .05, 0, -.25); const hm = mesh(new T.ExtrudeGeometry(h, { depth: .08, bevelEnabled: false }), em("#ff5a8a", "#a8003a"), 0, y + 1.25, 0, g); hm.userData.spin = 1; return g }
function nurseryM(p, lv) { const g = new T.Group(); p.add(g); platform(g, 3, "#7a5a3a", "#5a7a3a"); const y = .32; for (let r = 0; r < 3; r++) box(g, 2.2, .12, .5, "#5a3a22", 0, y, -.8 + r * .8); const gh = mesh(new T.BoxGeometry(2.4, 1.1, 2.4), tm("#cfefff", { transparent: true, opacity: .28 }), 0, y + .55, 0, g); gh.castShadow = false; const fr = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2.4, 1.1, 2.4)), new T.LineBasicMaterial({ color: 0xffffff })); fr.position.set(0, y + .55, 0); g.add(fr); const rf = mesh(new T.ConeGeometry(1.75, .5, 4), tm("#cfefff", { transparent: true, opacity: .35 }), 0, y + 1.35, 0, g); rf.rotation.y = PI / 4; rf.castShadow = false; g.userData.plots = []; for (let i = 0; i < 6; i++) g.userData.plots.push(new T.Vector3(-.75 + (i % 3) * .75, y + .14, -.8 + Math.floor(i / 3) * 1.6)); return g }
function trainingM(p) { const g = new T.Group(); p.add(g); platform(g, 3, "#c2b07a", "#6b4a2a"); const y = .32; for (let i = 0; i < 3; i++) { const t = mesh(new T.CylinderGeometry(.32, .32, .08, 18), tm(i % 2 ? "#f2f2f2" : "#d23a2a"), -.8 + i * .8, y + .7, -.8, g); t.rotation.x = PI / 2; cyl(g, .04, .04, .7, "#6b4a2a", -.8 + i * .8, y, -.82, 5) } log(g, 0, .5, 1.8, 0); const l2 = log(g, -.2, .9, 1.2, .4); l2.position.y = .48; box(g, .1, .9, .1, "#6b4a2a", .9, y, .9); box(g, .1, .9, .1, "#6b4a2a", -.9, y, .9); box(g, 1.9, .08, .08, "#6b4a2a", 0, y + .85, .9); return g }
function arenaM(p) { const g = new T.Group(); p.add(g); const y = .02; cyl(g, 1.95, 2.05, .3, "#b9a888", 0, y, 0, 24); cyl(g, 1.45, 1.45, .32, "#d9c79a", 0, y, 0, 24); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; box(g, .35, .55 + (i % 2) * .2, .35, "#a89878", Math.cos(a) * 1.75, y + .3, Math.sin(a) * 1.75) } for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + PI / 4; cyl(g, .04, .04, 1.6, "#5a3a22", Math.cos(a) * 1.9, y, Math.sin(a) * 1.9, 5); const f = mesh(new T.PlaneGeometry(.45, .6), tm(["#d23a2a", "#3a7ad2", "#3aa84a", "#e8a33a"][i], { side: T.DoubleSide }), Math.cos(a) * 1.9 + .22, y + 1.35, Math.sin(a) * 1.9, g); f.userData.flag = 1 } const em1 = mesh(new T.CylinderGeometry(.35, .35, .04, 6), em("#ffd23f", "#a07000"), 0, y + .34, 0, g); return g }
function weatherM(p) { const g = new T.Group(); p.add(g); platform(g, 2, "#959e66", "#6a7a8a"); const y = .32; cyl(g, .05, .07, 1.8, "#cfd6dc", 0, y, 0, 6); const top = new T.Group(); top.position.set(0, y + 1.85, 0); g.add(top); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; const arm = box(top, .5, .03, .03, "#cfd6dc", Math.cos(a) * .25, 0, Math.sin(a) * .25); arm.rotation.y = -a; const cup = mesh(new T.SphereGeometry(.09, 8, 6, 0, PI * 2, 0, PI / 2), tm("#d84a3a", { side: T.DoubleSide }), Math.cos(a) * .5, 0, Math.sin(a) * .5, top); cup.rotation.z = PI / 2 } top.userData.spin = 2; box(g, .7, .5, .5, "#f2f2f2", 0, y, .5); const dish = mesh(new T.SphereGeometry(.3, 12, 6, 0, PI * 2, 0, PI / 2.5), tm("#ffffff", { side: T.DoubleSide }), .4, y + 1.1, 0, g); dish.rotation.z = -.9; return g }
function barrelM(p) { const g = new T.Group(); p.add(g); platform(g, 2, "#8f9c5e", "#7a5a3a"); const y = .32; cyl(g, .45, .4, .9, "#8a5a32", 0, y, 0, 14); for (const k of [.15, .75]) cyl(g, .47, .47, .06, "#4a4a4a", 0, y + k, 0, 14); cyl(g, .4, .4, .02, "#4cb3e8", 0, y + .9, 0, 14); box(g, .5, .05, .1, "#7a7a7a", .55, y + 1.2, 0); return g }
function vaultM(p) { const g = new T.Group(); p.add(g); platform(g, 2, "#a8b88a", "#8a8a8a"); const y = .32; box(g, 1.4, .9, 1.2, "#c9c2b0", 0, y, 0); box(g, 1.5, .12, 1.3, "#8a8070", 0, y + .9, 0); for (const x of [-.5, 0, .5]) cyl(g, .07, .07, .9, "#e8e2d0", x, y, .62, 8); const c = mesh(new T.CylinderGeometry(.22, .22, .06, 18), em("#ffd23f", "#a07000"), 0, y + 1.3, 0, g); c.rotation.x = PI / 2; c.userData.spin = 3; return g }
function farmM(p, food, lv) { const g = new T.Group(); p.add(g); platform(g, 2, "#6b4a2a", { nectar: "#e8a33a", greens: "#62b043", prey: "#d0643a", compost: "#8e6a44" }[food]); const y = .32; for (let r = 0; r < 3; r++) box(g, 1.6, .08, .32, "#4a3220", 0, y, -.55 + r * .55); box(g, .08, .4, .08, "#6b4a2a", -.85, y, .85); box(g, .35, .25, .05, "#f2e2c2", -.85, y + .4, .87); g.userData.crop = new T.Group(); g.userData.crop.position.y = y + .08; g.add(g.userData.crop); if (food === "prey") { for (const [x, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) cyl(g, .03, .03, .45, "#8a6a46", x, y, z, 5); } return g }
function cropFill(grp, food, frac) {
  while (grp.children.length) grp.remove(grp.children[0]);
  if (frac == null) return;
  const s = .3 + frac * .7; const r = rng(7);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) {
    const x = -.6 + i * .4, z = -.55 + row * .55;
    if (food === "nectar") { const f = flower(grp, x, z, ["#9a6ad6", "#f5f0f0", "#f39a1c", "#e86aa6"][(i + row) % 4], .3 * s); }
    else if (food === "greens") ball(grp, .14 * s, "#5aa83a", x, .08 * s, z, 1, .7, 1);
    else if (food === "prey") ball(grp, .06 * s + .02, "#9ad04a", x + (r() - .5) * .2, .05, z, 1.3, .8, 1);
    else ball(grp, .16 * s, "#7a5a3a", x, .06, z, 1, .6, 1);
  }
}
const DECOM = {
  bench(g) { box(g, .8, .06, .3, "#8a5a32", 0, .32, 0); box(g, .06, .3, .3, "#5a3a22", -.35, 0, 0); box(g, .06, .3, .3, "#5a3a22", .35, 0, 0); box(g, .8, .25, .05, "#8a5a32", 0, .38, -.14) },
  boulder(g) { rock(g, .4, "#b0a898", 0, .2, 0); rock(g, .22, "#a09888", .3, .1, .2) },
  signpost(g) { cyl(g, .04, .04, .9, "#6b4a2a", 0, 0, 0, 5); box(g, .55, .16, .04, "#a8743f", .15, .7, 0); box(g, .5, .14, .04, "#a8743f", -.12, .5, 0) },
  lantern(g) { cyl(g, .04, .05, 1, "#3a3a3a", 0, 0, 0, 6); box(g, .2, .25, .2, "#3a3a3a", 0, 1, 0); ball(g, .1, em("#ffd27a"), 0, 1.12, 0) },
  birdbath(g) { cyl(g, .08, .14, .5, "#c9c2b0", 0, 0, 0, 8); cyl(g, .35, .25, .1, "#c9c2b0", 0, .5, 0, 14); cyl(g, .3, .3, .02, "#6cc3ef", 0, .58, 0, 14) },
  beehotel(g) { cyl(g, .05, .05, .6, "#6b4a2a", 0, 0, 0, 5); box(g, .5, .5, .25, "#a8743f", 0, .6, 0); for (let i = 0; i < 9; i++) { const t = mesh(new T.CylinderGeometry(.04, .04, .05, 6), tm("#3a2a1a"), -.15 + (i % 3) * .15, .7 + Math.floor(i / 3) * .13, .13, g); t.rotation.x = PI / 2 } },
  logpile(g) { for (let i = 0; i < 3; i++) { const l = log(g, 0, -.2 + i * .2, .8, 0); l.position.y = .16 } const l = log(g, 0, 0, .8, 0); l.position.y = .44 },
  pond(g) { cyl(g, .85, .9, .06, "#5ab8e8", 0, 0, 0, 20); for (let i = 0; i < 4; i++) { const a = i * 1.7; cyl(g, .14, .14, .02, "#3f8a3a", Math.cos(a) * .5, .07, Math.sin(a) * .5, 10); ball(g, .06, "#f2a8c8", Math.cos(a) * .5, .1, Math.sin(a) * .5) } for (let i = 0; i < 9; i++) rock(g, .12, "#9a9488", Math.cos(i * .7) * .95, .05, Math.sin(i * .7) * .95) },
  totem(g) { ball(g, .32, "#c9a46a", 0, .55, 0); ball(g, .22, "#b88a4a", 0, .95, 0); cyl(g, .05, .06, .3, "#6b4a2a", 0, 0, 0, 6) },
  mothsheet(g) { cyl(g, .03, .03, 1.1, "#6b4a2a", -.35, 0, 0, 5); cyl(g, .03, .03, 1.1, "#6b4a2a", .35, 0, 0, 5); mesh(new T.PlaneGeometry(.7, .8), tm("#ffffff", { side: T.DoubleSide, emissive: new T.Color("#fff6d0"), emissiveIntensity: .5 }), 0, .65, 0, g); ball(g, .08, em("#ffe9a0"), 0, 1.15, .1) },
  yucca(g) { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const l = cone(g, .04, .6, "#7a9a6a", Math.cos(a) * .1, .05, Math.sin(a) * .1, 4); l.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7) } cyl(g, .02, .02, 1.3, "#7a8a5a", 0, 0, 0, 4); for (let i = 0; i < 6; i++) ball(g, .06, "#f6f2e6", 0, .9 + i * .08, 0, 1.5, 1, 1.5) },
  fountain(g) { cyl(g, .9, 1, .25, "#c9c2b0", 0, 0, 0, 18); cyl(g, .8, .8, .03, "#6cc3ef", 0, .25, 0, 18); cyl(g, .12, .16, .8, "#c9c2b0", 0, .25, 0, 10); cyl(g, .35, .2, .12, "#c9c2b0", 0, 1.0, 0, 12); ball(g, .1, tm("#9ad8ff", { transparent: true, opacity: .8 }), 0, 1.2, 0) },
  wreath(g) { const t = mesh(new T.TorusGeometry(.75, .16, 8, 24, PI), tm("#2f6b3a"), 0, 0, 0, g); for (let i = 0; i < 14; i++) { const a = i / 13 * PI; ball(g, .06, em("#e0262e", "#700"), Math.cos(a) * .75, Math.sin(a) * .75 + .05, .12) } ball(g, .14, em("#ffd23f", "#a07000"), 0, .9, .12) },
  frostpine(g) { pine(g, 0, 0, 1.1, 1); for (let i = 0; i < 8; i++) ball(g, .05, em(["#ff4a4a", "#ffd23f", "#4ad0ff"][i % 3]), Math.cos(i) * .35, .5 + (i % 4) * .25, Math.sin(i) * .35) },
  snowlantern(g) { for (let i = 0; i < 3; i++) { cyl(g, .12, .14, .25, "#f4f9ff", -.25 + i * .25, 0, 0, 8); ball(g, .07, em("#ffd27a"), -.25 + i * .25, .3, 0) } },
  snowglobe(g) { cyl(g, .55, .6, .25, "#8a5a32", 0, 0, 0, 16); const s = mesh(new T.SphereGeometry(.7, 20, 14), tm("#e8f8ff", { transparent: true, opacity: .3 }), 0, .9, 0, g); s.castShadow = false; pine(g, 0, 0, .55, 1).position.y = .3; ball(g, .5, "#ffffff", 0, .3, 0, 1, .2, 1) },
  icerink(g) { cyl(g, .9, .95, .06, "#cdeeff", 0, 0, 0, 20); for (let i = 0; i < 10; i++) cone(g, .1, .25, "#ffffff", Math.cos(i * .63) * .95, .05, Math.sin(i * .63) * .95, 6) },
  bloomarch(g) { const t = mesh(new T.TorusGeometry(.75, .12, 8, 24, PI), tm("#5a8a3a"), 0, 0, 0, g); for (let i = 0; i < 16; i++) { const a = i / 15 * PI; ball(g, .08, ["#f39a1c", "#f3d13a", "#e86aa6"][i % 3], Math.cos(a) * .75, Math.sin(a) * .75, .1) } },
  pumpkin(g) { ball(g, .32, "#e8791f", 0, .25, 0, 1.2, .85, 1.2); cyl(g, .04, .05, .15, "#4a6a2a", 0, .48, 0, 6); ball(g, .08, em("#ffd27a"), 0, .28, .3, 1, 1, .3) },
};
function decoM(p, d) { const g = new T.Group(); p.add(g); (DECOM[d] || DECOM.boulder)(g); return g }
/* ---------- habitat bug sprites ---------- */
const TEXC = new Map(); const loader = new T.TextureLoader();
function bugTex(key, cb) {
  if (TEXC.has(key)) return cb(TEXC.get(key));
  const go = () => { const u = S.url("side", key, 96); if (!u) return setTimeout(go, 120); const t = loader.load(u, () => { t.colorSpace = T.SRGBColorSpace; TEXC.set(key, t); cb(t) }) };
  go();
}
function habBugs(o, h) {
  for (const s of o.bugs) o.g.remove(s); o.bugs = [];
  const bugs = C.habBugs(h); const r = rng(h.uid.length * 13);
  bugs.forEach((b, i) => {
    const sm = new T.SpriteMaterial({ map: null, transparent: true, depthWrite: false }); const spr = new T.Sprite(sm); spr.scale.set(1.15, 1.15, 1); spr.visible = false;
    const sp = C.sp(b.sp); const flier = ["butterfly", "moth", "sphinx", "bee", "bumble", "wasp", "fly", "hoverfly", "beefly", "dragonfly", "damselfly", "cranefly", "lacewing", "sawfly", "gallwasp"].includes(sp.ty);
    spr.userData = { flier, ph: r() * 10, home: new T.Vector3((r() - .5) * 1.6, flier ? 1.0 : .62, (r() - .5) * 1.6), tgt: new T.Vector3(), t0: 0, uid: b.uid };
    spr.userData.tgt.copy(spr.userData.home); spr.position.copy(spr.userData.home);
    o.g.add(spr); o.bugs.push(spr);
    bugTex(b.sp, t => { sm.map = t; sm.needsUpdate = true; spr.visible = true });
  });
}
/* ---------- build / refresh objects ---------- */
function makeObj(b) {
  const g = new T.Group(); const fp = C.fpOf(b);
  g.position.set(b.x + fp / 2, 0, b.z + fp / 2); g.userData.uid = b.uid;
  const inner = new T.Group(); g.add(inner);
  const m = fillObj(inner, b);
  const hit = new T.Mesh(new T.BoxGeometry(fp, 1.6, fp), new T.MeshBasicMaterial({ visible: false })); hit.position.y = .8; hit.userData.uid = b.uid; g.add(hit);
  bldG.add(g);
  const o = { g, inner, hit, bugs: [], b, m, eggs: [], plots: [], lights: null };
  objs.set(b.uid, o);
  if (b.k === "habitat") habBugs(o, b);
  refreshJobs(o);
  return o;
}
function fillObj(inner, b) {
  let m;
  if (b.k === "habitat") { const th = HABT[b.el]; platform(inner, 3, th.g, th.rim, b.lv); const p = new T.Group(); p.position.y = .32; inner.add(p); th.f(p, rng(b.el.length * 101 + 5)); if (b.lv >= 3) { const fl = cyl(inner, .03, .03, .8, "#6b4a2a", 1.3, .3, 1.3, 5); const f = mesh(new T.PlaneGeometry(.35, .22), tm(NI.EL[b.el].c, { side: T.DoubleSide }), 1.48, 1.0, 1.3, inner); f.userData.flag = 1 } }
  else if (b.k === "station") m = station(inner, b.lv);
  else if (b.k === "hatchery") m = hatcheryM(inner, b.lv);
  else if (b.k === "breeding") m = breedM(inner);
  else if (b.k === "nursery") m = nurseryM(inner, b.lv);
  else if (b.k === "training") m = trainingM(inner);
  else if (b.k === "arena") m = arenaM(inner);
  else if (b.k === "weather") m = weatherM(inner);
  else if (b.k === "barrel") m = barrelM(inner);
  else if (b.k === "vault") m = vaultM(inner);
  else if (b.k === "deco") m = decoM(inner, b.d);
  else if (NI.BLD[b.k] && NI.BLD[b.k].farm) m = farmM(inner, NI.BLD[b.k].food, b.lv);
  return m;
}
I.model = function (k, a) { const inner = new T.Group(); const b = { k, el: a, d: a, lv: k === "habitat" ? 2 : 1, x: 0, z: 0, uid: "_m", jobs: [] }; const m = fillObj(inner, b); if (m && m.userData && m.userData.crop) cropFill(m.userData.crop, NI.BLD[k].food, 1); return { root: inner, fp: C.fpOf(b) } };
function refreshJobs(o) {
  const b = o.b;
  if (b.k === "hatchery" && o.m) { for (const e of o.eggs) o.m.remove(e); o.eggs = []; b.jobs.forEach((j, i) => { const e = new T.Sprite(new T.SpriteMaterial({ transparent: true, alphaTest: .05 })); e.center.set(.5, .06); e.scale.set(.85, .85, 1); const go = () => { const u = S.url("egg", j.sp, 96); if (!u) return setTimeout(go, 150); loader.load(u, t => { t.colorSpace = T.SRGBColorSpace; e.material.map = t; e.material.needsUpdate = true }) }; go(); e.position.copy(o.m.userData.eggSlots[i % 6]); o.m.add(e); o.eggs.push(e) }) }
  if (b.k === "nursery" && o.m) { for (const e of o.plots) o.m.remove(e); o.plots = []; b.jobs.forEach((j, i) => { const g = new T.Group(); const fr = Math.min(1, (C.now() - j.start) / (j.end - j.start)); const s = .15 + .35 * fr; ball(g, .18 * s * 2, "#5aa83a", 0, .1 * s, 0, 1, .7, 1); if (fr >= 1) ball(g, .07, "#f3c623", 0, .25, 0); g.position.copy(o.m.userData.plots[i % 6]); o.m.add(g); o.plots.push(g) }) }
  if (o.m && o.m.userData.crop) { const fr = b.job ? Math.min(1, (C.now() - b.job.start) / (b.job.end - b.job.start)) : null; cropFill(o.m.userData.crop, NI.BLD[b.k].food, fr); o.cropFr = fr }
}
function rebuild(b) { const o = objs.get(b.uid); if (o) { bldG.remove(o.g); disposeG(o.g); objs.delete(b.uid) } if (C.ST.builds.includes(b)) makeObj(b) }
function disposeG(g) { g.traverse(x => { if (x.geometry && !Object.values(GEO).includes(x.geometry) && x.geometry !== (S && null)) { if (!x.geometry.userData || !x.geometry.userData.shared) x.geometry.dispose() } }) }
function syncAll() { for (const [u, o] of objs) { bldG.remove(o.g); objs.delete(u) } for (const b of C.ST.builds) makeObj(b); festive() }
/* ---------- terrain ---------- */
function terrain() {
  if (landG) { root.remove(landG); }
  landG = new T.Group(); root.add(landG);
  const half = C.landSize() / 2, maxHalf = (16 + 7 * 4) / 2;
  // island body
  const isl = new T.Group(); landG.add(isl);
  const shape = new T.Shape(); const RAD = maxHalf * 1.42 + 4; const r = rng(11);
  const pts = []; for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2; const rr = RAD * (1 + Math.sin(a * 3) * .05 + Math.sin(a * 7 + 1) * .03); pts.push(new T.Vector2(Math.cos(a) * rr, Math.sin(a) * rr)) }
  shape.setFromPoints(pts);
  const top = new T.Mesh(new T.ShapeGeometry(shape), tm("#86985a")); top.rotation.x = -PI / 2; top.receiveShadow = true; isl.add(top);
  const cliff = new T.Mesh(new T.ExtrudeGeometry(shape, { depth: 3, bevelEnabled: true, bevelSize: 1.2, bevelThickness: .8, bevelSegments: 2 }), tm("#b39572")); cliff.rotation.x = PI / 2; cliff.position.y = -.84; isl.add(cliff);
  const beach = new T.Mesh(new T.ShapeGeometry(new T.Shape(pts.map(p => p.clone().multiplyScalar(1.06)))), tm("#e2d2a8")); beach.rotation.x = -PI / 2; beach.position.y = -1.1; isl.add(beach);
  // land square (usable) with soft tiles
  const tex = K.cTex(256, 256, (x, w, h) => { x.fillStyle = "#86a65a"; x.fillRect(0, 0, w, h); const rr = rng(3); const pc = ["rgba(200,180,100,.24)", "rgba(62,100,48,.24)", "rgba(140,165,105,.26)", "rgba(105,140,62,.22)"]; for (let i = 0; i < 90; i++) { x.fillStyle = pc[i % 4]; x.beginPath(); x.ellipse(rr() * w, rr() * h, 4 + rr() * 14, 3 + rr() * 8, rr() * 3, 0, 7); x.fill() } x.strokeStyle = "rgba(70,60,30,.10)"; x.lineWidth = 2; x.strokeRect(1, 1, w - 2, h - 2); for (let i = 0; i < 160; i++) { x.strokeStyle = rr() < .5 ? "rgba(214,196,128,.35)" : "rgba(80,100,50,.3)"; const px = rr() * w, py = rr() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rr() - .5) * 4, py - 4 - rr() * 5); x.stroke() } });
  tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(C.landSize(), C.landSize()); tex.anisotropy = 4;
  const land = new T.Mesh(new T.PlaneGeometry(C.landSize(), C.landSize()), new T.MeshToonMaterial({ map: tex, gradientMap: grad })); land.rotation.x = -PI / 2; land.position.y = .01; land.receiveShadow = true; landG.add(land);
  // border fence posts
  for (let i = -half; i <= half; i += 2) for (const [x, z] of [[i, -half], [i, half], [-half, i], [half, i]]) { const p = cyl(landG, .06, .07, .45, "#8a6a46", x, 0, z, 5); p.castShadow = false }
  const rope = new T.LineBasicMaterial({ color: 0x8a6a46 }); const sq = [[-half, -half], [half, -half], [half, half], [-half, half], [-half, -half]].map(([x, z]) => new T.Vector3(x, .38, z)); landG.add(new T.Line(new T.BufferGeometry().setFromPoints(sq), rope));
  // locked land tint ring
  const nh = (C.landSize() + 4) / 2;
  if (C.landCost()) { const ring = new T.Mesh(new T.RingGeometry(half * 1.414, nh * 1.414, 4, 1), new T.MeshBasicMaterial({ color: 0x2a4a1a, transparent: true, opacity: .16, depthWrite: false })); ring.rotation.set(-PI / 2, 0, PI / 4); ring.position.y = .02; landG.add(ring) }
  wild(half, RAD);
  // water
  if (!waterM) { waterM = new T.Mesh(new T.CircleGeometry(400, 48), tm("#3d93be", { transparent: true, opacity: .96 })); waterM.rotation.x = -PI / 2; waterM.position.y = -1.3; root.add(waterM); foam = new T.Mesh(new T.RingGeometry(RAD * 1.06, RAD * 1.11, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 })); foam.rotation.x = -PI / 2; foam.position.y = -1.25; root.add(foam);
    // far islands
    const far = new T.Group(); root.add(far); for (const [x, z, s] of [[-95, -60, 14], [90, -80, 10], [-70, 95, 9], [110, 40, 12]]) { const hil = mesh(new T.SphereGeometry(1, 16, 10, 0, PI * 2, 0, PI / 2), tm("#8a9068"), x, -1.3, z, far); hil.scale.set(s, s * .45, s * .8); hil.castShadow = false } }
}
function wild(half, RAD) {
  if (wildG) root.remove(wildG); wildG = new T.Group(); root.add(wildG);
  const r = rng(99); const tgt = 210;
  const snow = C.curWx().snow;
  for (let i = 0; i < tgt; i++) {
    const a = r() * PI * 2, d = Math.sqrt(r()) * (RAD - 1.5); const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (Math.abs(x) < half + 1.2 && Math.abs(z) < half + 1.2) continue;
    const k = r();
    if (k < .2) oak(wildG, x, z, .9 + r() * .7, ["#4f6437", "#5a6c3c", "#46592f"][i % 3]);
    else if (k < .27) sycamore(wildG, x, z, 1 + r() * .5);
    else if (k < .31) pine(wildG, x, z, 1 + r() * .8, snow);
    else if (k < .5) shrub(wildG, x, z, .9 + r() * .8, ["#8b9a78", "#7d8a66", "#97a283"][i % 3], r() < .25 ? ["#e9e2d0", "#c98a72", "#9a7ad0"][i % 3] : null);
    else if (k < .62) shrub(wildG, x, z, 1 + r() * .9, ["#5c6a43", "#66704a", "#535f3c"][i % 3], r() < .3 ? "#f2efe6" : null);
    else if (k < .78) tuft(wildG, x, z, 1.1 + r() * .5, ["#c9b46e", "#b9a560", "#a9a868"][i % 3]);
    else if (k < .83) { const y = new T.Group(); y.position.set(x, 0, z); y.scale.setScalar(.9 + r() * .5); wildG.add(y); DECOM.yucca(y) }
    else if (k < .89) pear(wildG, x, z, .8 + r() * .5);
    else rock(wildG, .3 + r() * .5, ["#b3ab9b", "#a49a88", "#c2b8a6"][i % 3], x, .15, z);
  }
  // patches of dry golden grass and darker green on the wild ground
  for (let i = 0; i < 34; i++) { const a = r() * PI * 2, d = Math.sqrt(r()) * (RAD - 3); const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < half + 2.5 && Math.abs(z) < half + 2.5) continue; const m = mesh(geo("patch", () => new T.CircleGeometry(1, 18)), tm(["#a89f62", "#76894b", "#979a5e", "#b0a268"][i % 4]), x, .015 + i * .0004, z, wildG); m.rotation.x = -PI / 2; m.scale.set(2 + r() * 4, 1.5 + r() * 3, 1); m.rotation.z = r() * 3; m.castShadow = false; m.receiveShadow = true }
  // hills at the back
  for (const [x, z, s] of [[-RAD * .65, -RAD * .6, 9], [RAD * .2, -RAD * .82, 7], [RAD * .7, -RAD * .45, 6]]) { const h = mesh(new T.SphereGeometry(1, 18, 10, 0, PI * 2, 0, PI / 2), tm("#8f9257"), x, 0, z, wildG); h.scale.set(s, s * .55, s * .8); if (snow) { const c = mesh(new T.SphereGeometry(1, 18, 8, 0, PI * 2, 0, PI / 5), tm("#f4f9ff"), x, s * .2, z, wildG); c.scale.set(s * .62, s * .37, s * .5) } }
}
/* ---------- festive lights during the winter event ---------- */
let festG = null;
function festive() {
  if (festG) { bldG.remove(festG); festG = null }
  const ev = C.activeEvent(); if (!ev || ev.k !== "frost") return;
  const st = C.ST.builds.find(b => b.k === "station"); if (!st) return;
  festG = new T.Group(); festG.position.set(st.x + 2, 0, st.z + 2); bldG.add(festG);
  const cs = ["#ff4a4a", "#ffd23f", "#4ad06a", "#4ab8ff"];
  for (let i = 0; i < 18; i++) { const a = i / 17; const x = -1.3 + a * 2.6; const b = ball(festG, .06, em(cs[i % 4]), x, 1.68 - Math.sin(a * PI) * .12, .78); b.userData.blink = i }
  pine(festG, -2.2, 1.6, .9, 1); for (let i = 0; i < 8; i++) { const b = ball(festG, .05, em(cs[i % 4]), -2.2 + Math.cos(i) * .3, .5 + (i % 4) * .22, 1.6 + Math.sin(i) * .3); b.userData.blink = i }
  const star = mesh(new T.OctahedronGeometry(.12, 0), em("#ffd23f"), -2.2, 1.9, 1.6, festG); star.userData.spin = 1;
}
/* ---------- weather effects ---------- */
let curK = null; const FX = {};
function clearFx() { for (const k of Object.keys(FX)) { fxG.remove(FX[k]); delete FX[k] } }
function particles(n, size, color, spread, h, additive) {
  const g = new T.BufferGeometry(); const p = new Float32Array(n * 3); const r = rng(n);
  for (let i = 0; i < n; i++) { p[i * 3] = (r() - .5) * spread; p[i * 3 + 1] = r() * h; p[i * 3 + 2] = (r() - .5) * spread }
  g.setAttribute("position", new T.BufferAttribute(p, 3));
  const m = new T.PointsMaterial({ color, size, transparent: true, opacity: .9, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending, map: dotTex(), sizeAttenuation: true });
  return new T.Points(g, m);
}
let DOT = null; function dotTex() { return DOT || (DOT = K.cTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.4, "rgba(255,255,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64) })) }
function setWeather(w) {
  if (curK === w.k) return; curK = w.k; clearFx();
  const sky = document.getElementById("sky"); if (sky) { sky.style.background = `linear-gradient(180deg, ${w.sky[0]} 0%, ${w.sky[1]} 70%)`; sky.className = (w.night ? "night " : "") + "wx-" + w.k } const wf = document.getElementById("wxfx"); if (wf) { wf.className = (w.night ? "night " : "") + "wx-" + w.k; if (!wf.children.length) wf.innerHTML = "<i></i><i></i><i></i><i></i><i></i><b></b>" }
  const L = w.light; hemi.intensity = 1.55 * L; sun.intensity = 2.1 * L; fill.intensity = .6 * L;
  sun.color.set(w.k === "golden" ? "#ffc37a" : w.k === "bloodmoon" ? "#ff6a5a" : w.night ? "#9ab0ff" : "#ffffff");
  hemi.color.set(w.k === "golden" ? "#ffe0b0" : w.night ? "#7a8ad0" : w.k === "bloodmoon" ? "#d07070" : "#fffbe8");
  scene.fog = w.fog ? new T.Fog(new T.Color(w.sky[1]), 22, 70) : new T.Fog(new T.Color(w.sky[1]), 90, 260);
  waterM.material.color.set(w.night ? "#1d4a72" : w.k === "storm" ? "#3a6a8a" : w.k === "bloodmoon" ? "#5a2a3a" : "#3fa6d8");
  if (w.rain) { const n = w.rain === 2 ? 2600 : 1400; const g = new T.BufferGeometry(); const p = new Float32Array(n * 6); const r = rng(5); for (let i = 0; i < n; i++) { const x = (r() - .5) * 90, y = r() * 40, z = (r() - .5) * 90; p.set([x, y, z, x + .15, y - .9, z], i * 6) } g.setAttribute("position", new T.BufferAttribute(p, 3)); FX.rain = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: .55 })); fxG.add(FX.rain) }
  if (w.snow) { FX.snow = particles(2200, .32, 0xffffff, 90, 40); fxG.add(FX.snow) }
  if (w.petals) { FX.petals = particles(900, .3, 0xffb84a, 80, 18); FX.petals2 = particles(700, .26, 0xff7ab8, 80, 18); fxG.add(FX.petals); fxG.add(FX.petals2) }
  if (w.fireflies) { FX.ff = particles(500, .38, 0xd8ff7a, 70, 6, 1); fxG.add(FX.ff) }
  if (w.wind) { FX.leaves = particles(500, .22, 0xc8a050, 90, 12); fxG.add(FX.leaves) }
  if (w.night || w.aurora || w.meteors) { FX.stars = particles(900, .9, 0xffffff, 600, 1, 1); FX.stars.position.y = 140; FX.stars.scale.y = 1; FX.stars.material.sizeAttenuation = false; FX.stars.material.size = 2; fxG.add(FX.stars) }
  if (w.aurora) { const grp = new T.Group(); const cols = ["#3aff9a", "#4ad8ff", "#b06aff"]; for (let i = 0; i < 3; i++) { const g = new T.PlaneGeometry(220, 34, 60, 1); const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: { value: 0 }, c: { value: new T.Color(cols[i]) } }, vertexShader: "varying vec2 vu;uniform float t;void main(){vu=uv;vec3 p=position;p.z+=sin(p.x*.04+t*.6)*10.0+sin(p.x*.11+t)*3.0;p.y+=sin(p.x*.05+t*.4)*4.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}", fragmentShader: "varying vec2 vu;uniform vec3 c;uniform float t;void main(){float a=smoothstep(0.,.5,vu.y)*(1.-vu.y)*.9;a*=.6+.4*sin(vu.x*40.+t*2.);gl_FragColor=vec4(c,a);}" }); const pl = new T.Mesh(g, m); pl.position.set(0, 55 + i * 6, -120 - i * 10); pl.rotation.x = -.25; grp.add(pl) } FX.aurora = grp; fxG.add(grp) }
  if (w.rainbow) { const g = new T.TorusGeometry(70, 3.2, 8, 60, PI); const cols = []; const pos = g.attributes.position; const RB = ["#ff3b3b", "#ff9a2e", "#ffe93b", "#4ad35a", "#3ab0ff", "#7a5aff"]; for (let i = 0; i < pos.count; i++) { const v = new T.Vector3().fromBufferAttribute(pos, i); const d = Math.sqrt(v.x * v.x + v.y * v.y) - 70; const k = Math.max(0, Math.min(5, Math.floor((d + 3.2) / 6.4 * 6))); const c = new T.Color(RB[5 - k]); cols.push(c.r, c.g, c.b) } g.setAttribute("color", new T.Float32BufferAttribute(cols, 3)); FX.rainbow = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .45, depthWrite: false })); FX.rainbow.position.set(0, -2, -110); fxG.add(FX.rainbow) }
  if (w.meteors) { const g = new T.Group(); for (let i = 0; i < 6; i++) { const l = new T.Mesh(new T.PlaneGeometry(14, .35), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); l.userData.ph = i * 1.7; g.add(l) } FX.meteors = g; fxG.add(g) }
  if (w.redmoon || w.night) { const moon = new T.Sprite(new T.SpriteMaterial({ map: dotTex(), color: w.redmoon ? 0xff4a3a : 0xf6f2dc, transparent: true, depthWrite: false })); moon.scale.set(w.redmoon ? 34 : 18, w.redmoon ? 34 : 18, 1); moon.position.set(60, 70, -150); FX.moon = moon; fxG.add(moon); const core = new T.Sprite(new T.SpriteMaterial({ color: w.redmoon ? 0xc8322a : 0xfffbe8, transparent: true })); core.scale.set(w.redmoon ? 14 : 8, w.redmoon ? 14 : 8, 1); core.position.copy(moon.position); FX.moonc = core; fxG.add(core) }
  // clouds
  const nc = { cloudy: 14, rain: 16, storm: 20, marine: 10, snow: 12 }[w.k] || 6; const cg = new T.Group(); const r = rng(nc * 7); const cc = w.k === "storm" ? "#7a8090" : w.night ? "#3a4060" : w.k === "golden" ? "#ffd8b0" : "#ffffff";
  for (let i = 0; i < nc; i++) { const c = new T.Group(); for (let j = 0; j < 4; j++) ball(c, 2 + r() * 2, tm(cc, { transparent: true, opacity: w.night ? .5 : .92 }), j * 2.6 - 4, r() * 1.2, r() * 1.5, 1.2, .7, 1); c.position.set((r() - .5) * 160, 22 + r() * 14, -40 - r() * 90); c.userData.v = .6 + r() * .8; c.traverse(x => { x.castShadow = false }); cg.add(c) }
  FX.clouds = cg; fxG.add(cg);
  // snow coverage on trees
  if (!!w.snow !== !!(wildG && wildG.userData.snow)) { wild(C.landSize() / 2, (16 + 7 * 4) / 2 * 1.42 + 4); wildG.userData.snow = !!w.snow }
  flashEl = document.getElementById("flash");
}
let flashEl = null, nextBolt = 0;
function animFx(t, dt) {
  const w = C.curWx();
  if (FX.rain) { const p = FX.rain.geometry.attributes.position; const a = p.array; const sp = (w.rain === 2 ? 46 : 34) * dt; for (let i = 0; i < a.length; i += 6) { a[i + 1] -= sp; a[i + 4] -= sp; if (a[i + 4] < -1) { a[i + 1] += 40; a[i + 4] += 40 } } p.needsUpdate = true; FX.rain.position.set(target.x, 0, target.z) }
  for (const k of ["snow", "petals", "petals2", "leaves"]) if (FX[k]) { const p = FX[k].geometry.attributes.position; const a = p.array; const fall = k === "snow" ? 2.2 : k === "leaves" ? 1.2 : 1.6; for (let i = 0; i < a.length; i += 3) { a[i + 1] -= fall * dt; a[i] += Math.sin(t * .8 + i) * dt * (k === "leaves" ? 6 : .8) + (k === "leaves" ? 5 * dt : 0); if (a[i + 1] < 0) a[i + 1] += k === "snow" ? 40 : 18; if (a[i] > 45) a[i] -= 90 } p.needsUpdate = true; FX[k].position.set(target.x, 0, target.z) }
  if (FX.ff) { FX.ff.material.opacity = .55 + Math.sin(t * 3) * .35; const p = FX.ff.geometry.attributes.position; const a = p.array; for (let i = 0; i < a.length; i += 3) { a[i] += Math.sin(t + i) * dt * .6; a[i + 1] = .4 + (Math.sin(t * .7 + i * 1.3) * .5 + .5) * 5; a[i + 2] += Math.cos(t * .9 + i) * dt * .6 } p.needsUpdate = true }
  if (FX.aurora) FX.aurora.children.forEach((c, i) => c.material.uniforms.t.value = t + i * 2);
  if (FX.meteors) FX.meteors.children.forEach(l => { const ph = ((t * .35 + l.userData.ph) % 4) / 4; l.material.opacity = ph < .25 ? Math.sin(ph / .25 * PI) : 0; l.position.set(-80 + ph * 4 * 80 + l.userData.ph * 20, 90 - ph * 4 * 30, -150); l.rotation.z = -.35 });
  if (FX.clouds) FX.clouds.children.forEach(c => { c.position.x += c.userData.v * dt; if (c.position.x > 90) c.position.x = -90 });
  if (w.lightning && t > nextBolt) { nextBolt = t + 4 + Math.random() * 7; if (flashEl) { flashEl.classList.remove("on"); void flashEl.offsetWidth; flashEl.classList.add("on") } const s0 = sun.intensity; sun.intensity = 6; setTimeout(() => { sun.intensity = s0 }, 120) }
  if (wildG && w.wind) wildG.children.forEach((c, i) => { c.rotation.z = Math.sin(t * 2.2 + i) * .04 });
}
/* ---------- sightings ---------- */
function addSighting(s) {
  if (sightObjs.has(s.id)) return; const sm = new T.SpriteMaterial({ transparent: true, depthWrite: false }); const spr = new T.Sprite(sm); spr.scale.set(1.3, 1.3, 1); spr.position.set(s.x, .9, s.z); spr.visible = false; spr.userData = { sid: s.id }; root.add(spr);
  const ring = new T.Mesh(new T.RingGeometry(.5, .66, 24), new T.MeshBasicMaterial({ color: 0xffe36a, transparent: true, opacity: .85, depthWrite: false })); ring.rotation.x = -PI / 2; ring.position.set(s.x, .05, s.z); root.add(ring);
  bugTex(s.sp, t => { sm.map = t; sm.needsUpdate = true; spr.visible = true }); sightObjs.set(s.id, { spr, ring });
}
function removeSighting(id) { const o = sightObjs.get(id); if (!o) return; root.remove(o.spr); root.remove(o.ring); sightObjs.delete(id) }
/* ---------- camera ---------- */
function camUpdate() {
  const half = C.landSize() / 2 + 6; target.x = Math.max(-half, Math.min(half, target.x)); target.z = Math.max(-half, Math.min(half + 6, target.z));
  dist = Math.max(11, Math.min(70, dist));
  cam.position.set(target.x + Math.sin(yaw) * Math.cos(pitch) * dist, target.y + Math.sin(pitch) * dist, target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
  cam.lookAt(target);
}
const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
function ground(cx, cy) { const rect = R.domElement.getBoundingClientRect(); ray.setFromCamera({ x: (cx - rect.left) / rect.width * 2 - 1, y: -((cy - rect.top) / rect.height) * 2 + 1 }, cam); const p = new T.Vector3(); return ray.ray.intersectPlane(plane, p) ? p : null }
function pickAt(cx, cy) {
  const rect = R.domElement.getBoundingClientRect(); ray.setFromCamera({ x: (cx - rect.left) / rect.width * 2 - 1, y: -((cy - rect.top) / rect.height) * 2 + 1 }, cam);
  const sp = [...sightObjs.values()].map(o => o.spr).filter(s => s.visible); const hs = ray.intersectObjects(sp, false); if (hs.length) return { sight: hs[0].object.userData.sid };
  const hits = ray.intersectObjects([...objs.values()].map(o => o.hit), false); if (hits.length) return { uid: hits[0].object.userData.uid };
  return null;
}
/* ---------- input ---------- */
const ptrs = new Map(); let drag = null, pinch = null, moved = false;
function onDown(e) {
  R.domElement.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist }; drag = null; return }
  moved = false; const g = ground(e.clientX, e.clientY);
  let onGhost = false; if (ghost && g) { const fp = ghost.fp; onGhost = g.x >= ghost.x - .5 && g.x <= ghost.x + fp + .5 && g.z >= ghost.z - .5 && g.z <= ghost.z + fp + .5 }
  drag = { sx: e.clientX, sy: e.clientY, g, t0: target.clone(), ghost: onGhost, off: onGhost && g ? { x: g.x - ghost.x, z: g.z - ghost.z } : null };
}
function onMove(e) {
  if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); dist = pinch.dist * pinch.d / Math.max(10, d); camUpdate(); return }
  if (!drag) return; if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 7) moved = true; if (!moved) return;
  if (drag.ghost && ghost) { const g = ground(e.clientX, e.clientY); if (g) { ghost.x = Math.round(g.x - drag.off.x); ghost.z = Math.round(g.z - drag.off.z); ghostUpdate() } return }
  // pan: keep the grabbed ground point under the finger
  const g = ground(e.clientX, e.clientY); if (!g || !drag.g) return;
  target.x -= g.x - drag.g.x; target.z -= g.z - drag.g.z; camUpdate();
}
function onUp(e) {
  ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null;
  if (drag && !moved && ptrs.size === 0) { const p = pickAt(e.clientX, e.clientY); if (ghost) { const g = ground(e.clientX, e.clientY); if (g && !p) { ghost.x = Math.round(g.x - ghost.fp / 2); ghost.z = Math.round(g.z - ghost.fp / 2); ghostUpdate() } } else if (p && p.sight) I.onSight && I.onSight(p.sight); else if (p && p.uid) { bounce(p.uid); I.onPick && I.onPick(p.uid) } else I.onPick && I.onPick(null) }
  if (ptrs.size === 0) drag = null;
}
function onWheel(e) { e.preventDefault(); dist *= e.deltaY > 0 ? 1.1 : .9; camUpdate() }
const bounces = new Map(); function bounce(u) { bounces.set(u, performance.now()) }
/* ---------- placement ghost ---------- */
function ghostUpdate() {
  if (!ghost) return; const fp = ghost.fp; const ok = !C.occupied(ghost.x, ghost.z, fp, ghost.ignore);
  ghost.g.position.set(ghost.x + fp / 2, .05, ghost.z + fp / 2); ghost.pad.material.color.set(ok ? "#4ad06a" : "#e04a4a"); ghost.ok = ok; I.onGhost && I.onGhost(ok);
}
function startPlace(opt) {
  cancelPlace(); const fp = opt.fp; const g = new T.Group(); root.add(g);
  const pad = new T.Mesh(new T.PlaneGeometry(fp, fp), new T.MeshBasicMaterial({ color: 0x4ad06a, transparent: true, opacity: .45, depthWrite: false })); pad.rotation.x = -PI / 2; pad.position.y = .03; g.add(pad);
  const fake = Object.assign({ uid: "ghost", x: 0, z: 0, lv: 1, jobs: [] }, opt.proto); const tmpG = new T.Group();
  // build a preview model
  const save = bldG; bldG = tmpG; const o = makeObj(fake); bldG = save; objs.delete("ghost"); o.g.position.set(0, 0, 0); o.g.traverse(x => { if (x.material && x.isMesh && x.material.visible !== false) { x.material = x.material.clone(); x.material.transparent = true; x.material.opacity = .75 } }); g.add(o.g);
  let x = opt.x, z = opt.z; if (x == null) { const sp = C.findSpot(fp); if (sp) [x, z] = sp; else { x = 0; z = 0 } }
  ghost = { g, pad, fp, x, z, ignore: opt.ignore || null, ok: true };
  if (opt.ignore) { const ob = objs.get(opt.ignore.uid); if (ob) ob.g.visible = false }
  target.set(x + fp / 2, 0, z + fp / 2); camUpdate(); ghostUpdate(); return ghost;
}
function cancelPlace() { if (!ghost) return; root.remove(ghost.g); if (ghost.ignore) { const ob = objs.get(ghost.ignore.uid); if (ob) ob.g.visible = true } ghost = null }
function ghostPos() { return ghost ? { x: ghost.x, z: ghost.z, ok: ghost.ok } : null }
/* ---------- bubbles (DOM over the 3D scene) ---------- */
const bubEl = () => document.getElementById("bubbles");
const BUB = new Map();
function bubbleFor(b) {
  const t = C.now();
  if (b.k === "habitat") { const a = C.habAmount(b); if (C.habBugs(b).length === 0) return { ic: "🐞", cls: "warn", tip: "Empty" }; if (a >= Math.max(10, C.habStore(b) * .08)) return { ic: "🪙", cls: a >= C.habStore(b) ? "full" : "", tip: C.fmt(a) }; return null }
  if (NI.BLD[b.k] && NI.BLD[b.k].farm) { if (!b.job) return { ic: "🌱", cls: "idle", tip: "Plant" }; if (t >= b.job.end) return { ic: NI.FOOD[b.food].ic, cls: "ready", tip: "+" + C.fmt(b.job.y) }; return { prog: (t - b.job.start) / (b.job.end - b.job.start), tip: C.fmtT((b.job.end - t) / 1000) } }
  if (b.k === "hatchery") { const r = b.jobs.find(j => t >= j.end); if (r) return { ic: "🐣", cls: "ready", tip: "Hatch!" }; if (C.ST.eggs.length && b.jobs.length < C.nestSlots()) return { ic: "🥚", cls: "idle", tip: "Nest free" }; if (b.jobs.length) { const j = b.jobs.reduce((a, c) => c.end < a.end ? c : a); return { prog: (t - j.start) / (j.end - j.start), tip: C.fmtT((j.end - t) / 1000) } } return null }
  if (b.k === "breeding") { const r = b.jobs.find(j => t >= j.end); if (r) return { ic: "🥚", cls: "ready", tip: "Egg ready" }; if (b.jobs.length) { const j = b.jobs[0]; return { prog: (t - j.start) / (j.end - j.start), tip: C.fmtT((j.end - t) / 1000) } } return { ic: "💞", cls: "idle", tip: "Breed" } }
  if (b.k === "nursery") { const r = b.jobs.find(j => t >= j.end); if (r) return { ic: "🌿", cls: "ready", tip: "Grown!" }; const seeds = Object.values(C.ST.seeds).reduce((a, c) => a + c, 0); if (seeds && b.jobs.length < C.plotSlots()) return { ic: "🌰", cls: "idle", tip: "Plant seeds" }; if (b.jobs.length) { const j = b.jobs.reduce((a, c) => c.end < a.end ? c : a); return { prog: (t - j.start) / (j.end - j.start), tip: C.fmtT((j.end - t) / 1000) } } return null }
  if (b.k === "training") { const r = b.jobs.find(j => t >= j.end); if (r) return { ic: "⭐", cls: "ready", tip: "Done!" }; if (b.jobs.length) { const j = b.jobs[0]; return { prog: (t - j.start) / (j.end - j.start), tip: C.fmtT((j.end - t) / 1000) } } return null }
  if (b.k === "barrel") { const a = C.barrelAmt(b); if (a >= 10) return { ic: "💧", cls: a >= NI.BLD.barrel.cap[b.lv - 1] ? "full" : "", tip: Math.floor(a) + "" }; return null }
  if (b.k === "arena") return { ic: "⚔️", cls: "arena", tip: "Battle" };
  return null;
}
function updateBubbles() {
  const el = bubEl(); if (!el) return; const seen = new Set(); const v = new T.Vector3(); const rect = R.domElement.getBoundingClientRect();
  for (const b of C.ST.builds) {
    const info = bubbleFor(b); const o = objs.get(b.uid); if (!info || !o || !o.g.visible) continue; seen.add(b.uid);
    let d = BUB.get(b.uid); if (!d) { d = document.createElement("button"); d.className = "bub"; d.dataset.uid = b.uid; d.onclick = ev => { ev.stopPropagation(); I.onBubble && I.onBubble(b.uid) }; el.appendChild(d); BUB.set(b.uid, d) }
    const key = (info.ic || "") + "|" + (info.cls || "") + "|" + (info.prog != null ? "p" : "") + "|" + info.tip;
    if (d.dataset.key !== key) { d.dataset.key = key; d.className = "bub " + (info.cls || "") + (info.prog != null ? " prog" : ""); d.innerHTML = info.prog != null ? `<i class="pb"><i style="width:${Math.round(Math.min(1, info.prog) * 100)}%"></i></i><small>${info.tip}</small>` : `<span>${info.ic}</span>${info.tip ? `<small>${info.tip}</small>` : ""}` }
    else if (info.prog != null) { const bar = d.querySelector(".pb i"); if (bar) bar.style.width = Math.round(Math.min(1, info.prog) * 100) + "%" }
    const fp = C.fpOf(b); v.set(b.x + fp / 2, b.k === "station" ? 3.4 : b.k === "arena" ? 2.2 : 2.1, b.z + fp / 2).project(cam);
    const x = (v.x * .5 + .5) * rect.width, y = (-v.y * .5 + .5) * rect.height; d.style.transform = `translate(${x}px,${y}px)`; d.style.display = v.z < 1 ? "" : "none";
  }
  for (const [u, d] of BUB) if (!seen.has(u)) { d.remove(); BUB.delete(u) }
}
/* ---------- main loop ---------- */
let last = performance.now(), running = true, tAcc = 0;
function loop(ts) {
  requestAnimationFrame(loop); if (!running) return;
  const dt = Math.min(.05, (ts - last) / 1000); last = ts; const t = ts / 1000; tAcc += dt;
  setWeather(C.curWx()); animFx(t, dt);
  for (const o of objs.values()) {
    const bt = bounces.get(o.b.uid); if (bt) { const k = (ts - bt) / 350; if (k > 1) { bounces.delete(o.b.uid); o.inner.scale.set(1, 1, 1) } else { const s = 1 + Math.sin(k * PI) * .08; o.inner.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)) } }
    for (const s of o.bugs) { const u = s.userData; if (t - u.t0 > 2.5 + (u.ph % 2)) { u.t0 = t; u.tgt.set((Math.random() - .5) * 1.8, u.flier ? .9 + Math.random() * .5 : .62, (Math.random() - .5) * 1.8) } s.position.lerp(u.tgt, dt * (u.flier ? 1.4 : .9)); s.position.y = u.flier ? u.tgt.y + Math.sin(t * 3 + u.ph) * .12 : .62 + Math.abs(Math.sin(t * 5 + u.ph)) * .04 }
    o.inner.traverse(x => { if (x.userData.flag) x.rotation.y = Math.sin(t * 2 + x.position.x) * .3; if (x.userData.spin) x.rotation.y += dt * x.userData.spin });
    if (o.m && o.m.userData.crop && o.b.job) { const fr = Math.min(1, (C.now() - o.b.job.start) / (o.b.job.end - o.b.job.start)); if (Math.abs(fr - (o.cropFr || 0)) > .12 || (fr >= 1 && o.cropFr < 1)) refreshJobs(o) }
    if (o.b.k === "hatchery") o.eggs.forEach((e, i) => { const j = o.b.jobs[i]; if (j && C.now() >= j.end) e.rotation.z = Math.sin(t * 14 + i) * .15; else e.rotation.z = Math.sin(t * 1.5 + i) * .04 });
  }
  if (festG) festG.traverse(x => { if (x.userData.blink != null) x.visible = Math.sin(t * 3 + x.userData.blink) > -.3; if (x.userData.spin) x.rotation.y += dt });
  for (const o of sightObjs.values()) { o.spr.position.y = .9 + Math.sin(t * 3) * .15; o.ring.material.opacity = .5 + Math.sin(t * 4) * .35; o.ring.scale.setScalar(1 + Math.sin(t * 4) * .08) }
  if (waterM) { foam.material.opacity = .4 + Math.sin(t * 1.3) * .15; foam.scale.setScalar(1 + Math.sin(t * .9) * .008) }
  updateBubbles();
  R.render(scene, cam);
}
function resize() { W = innerWidth; H = innerHeight; R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix() }
function init(canvas) {
  R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); R.setPixelRatio(Math.min(C.ST.settings.quality ? 2 : 1, devicePixelRatio || 1)); R.outputColorSpace = T.SRGBColorSpace;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(34, 1, .5, 900);
  hemi = new T.HemisphereLight(0xfffbe8, 0x4a5a3a, 1.55); scene.add(hemi);
  sun = new T.DirectionalLight(0xffffff, 2.1); sun.position.set(18, 30, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -36; sc.right = 36; sc.top = 36; sc.bottom = -36; sc.near = 1; sc.far = 90; sun.shadow.bias = -.0008; scene.add(sun); scene.add(sun.target);
  fill = new T.DirectionalLight(0xbfe0ff, .6); fill.position.set(-20, 12, -10); scene.add(fill);
  root = new T.Group(); scene.add(root); bldG = new T.Group(); root.add(bldG); fxG = new T.Group(); scene.add(fxG);
  terrain(); syncAll(); for (const s of C.ST.sightings) addSighting(s);
  canvas.addEventListener("pointerdown", onDown); canvas.addEventListener("pointermove", onMove); canvas.addEventListener("pointerup", onUp); canvas.addEventListener("pointercancel", onUp); canvas.addEventListener("wheel", onWheel, { passive: false });
  addEventListener("resize", resize); resize(); camUpdate(); requestAnimationFrame(loop);
  C.on("build", b => makeObj(b)); C.on("remove", b => { const o = objs.get(b.uid); if (o) { bldG.remove(o.g); objs.delete(b.uid) } });
  C.on("move", b => rebuild(b)); C.on("upgrade", b => rebuild(b)); C.on("job", b => { const o = objs.get(b.uid); if (o) refreshJobs(o) });
  C.on("bugs", () => { for (const o of objs.values()) if (o.b.k === "habitat") { const sig = C.habBugs(o.b).map(x => x.uid + x.sp).join(); if (o.sig !== sig) { o.sig = sig; habBugs(o, o.b) } } });
  C.on("land", () => { terrain(); camUpdate() }); C.on("sighting", addSighting); C.on("sightGone", s => removeSighting(s.id));
  for (const o of objs.values()) if (o.b.k === "habitat") o.sig = C.habBugs(o.b).map(x => x.uid + x.sp).join();
}
function focus(uid, d) { const b = C.bld(uid); if (!b) return; const fp = C.fpOf(b); target.set(b.x + fp / 2, 0, b.z + fp / 2); if (d) dist = d; camUpdate() }
function screenOf(uid) { const b = C.bld(uid); if (!b) return null; const fp = C.fpOf(b); const v = new T.Vector3(b.x + fp / 2, 1, b.z + fp / 2).project(cam); const rect = R.domElement.getBoundingClientRect(); return { x: (v.x * .5 + .5) * rect.width, y: (-v.y * .5 + .5) * rect.height } }
Object.assign(I, { init, startPlace, cancelPlace, ghostPos, focus, screenOf, removeSighting, festive, pause(v) { running = !v; if (!v) last = performance.now() }, syncAll, zoom(k) { dist *= k; camUpdate() } });
})();
