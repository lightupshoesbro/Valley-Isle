/* Native Isle: turn-based 3v3 battles with a support plant on each side. Engine, AI, 3D stage and battle HUD. */
(function () {
"use strict";
const T = window.THREE, NI = window.NI, C = window.NIC, S = window.NIS, K = window.NC3D && NC3D.kit;
const B = {}; window.NIBattle = B;
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms / (B.fast ? 2 : 1)));
const FX_IC = { stun: "💫", poison: "🧪", shield: "🛡️", dodge: "💨", distract: "😵", spdUp: "⏩", spdDown: "🐌", atkUp: "💪", vuln: "🎯", regen: "💚", counter: "🦔", snare: "🕸️", critNext: "✴️" };
const FX_N = { stun: "Stunned", poison: "Poisoned", shield: "Shielded", dodge: "Evasive", distract: "Distracted", spdUp: "Faster", spdDown: "Slowed", atkUp: "Empowered", vuln: "Vulnerable", regen: "Regenerating", counter: "Counter", snare: "Snared", critNext: "Focused" };
const FLY = new Set(["butterfly", "moth", "sphinx", "bee", "bumble", "wasp", "fly", "hoverfly", "beefly", "dragonfly", "damselfly", "cranefly", "midge", "lacewing", "mayfly", "sawfly", "gallwasp"]);

/* ================= engine ================= */
function mkUnit(src, side, synergy, plant, boss) {
  const s = C.sp(src.sp); const st = C.bugStats(src); const moves = NI.moveSet(s).filter(m => m.unlock <= src.lv);
  const pf = plant ? NI.plantFx(C.plantSpec(plant.id)) : null; const pp = plant ? NI.plantPower(C.plantSpec(plant.id), plant.lv) : 0;
  let hp = st.hp * (1 + (synergy ? synergy.hp : 0) / 100) * (pf && pf.k === "hp" ? 1 + pp / 100 : 1);
  if (boss) hp *= boss.hp;
  const u = {
    side, src, sp: s, key: src.sp, name: boss ? boss.n : C.spName(src.sp), types: boss ? boss.types : s.types, lv: src.lv, molt: src.molt || 0,
    maxhp: Math.round(hp), hp: Math.round(hp), atk: st.atk * (1 + (synergy ? synergy.atk : 0) / 100) * (boss ? boss.atk || 1 : 1), spd: st.spd * (1 + (synergy ? synergy.spd : 0) / 100) * (pf && pf.k === "spd" ? 1 + pp / 100 : 1),
    moves: moves.map(m => Object.assign({}, m, { p: (m.p || 1) * (m.tag === "ult" ? 1 + .2 * (src.molt || 0) : 1) })), cd: moves.map(() => 0), fx: {}, pas: NI.passives(s), first: true, crit1: true, alive: true, boss: !!boss, phase: 0,
  };
  if (boss) { u.pas = ["thickHide"]; u.moves.forEach(m => { if (m.tag === "ult") m.n = boss.skill || m.n }) }
  return u;
}
function teamOf(bt, side) { return side === 0 ? bt.A : bt.B }
function active(bt, side) { return teamOf(bt, side)[bt.act[side]] }
function setFx(u, k, v, t) { if (k === "stun" && u.fx.stunImm) return; const cur = u.fx[k]; if (!cur || v >= cur.v || t > cur.t) u.fx[k] = { v: Math.max(v, cur ? cur.v : 0), t: Math.max(t, cur ? cur.t : 0) } }
function hasFx(u, k) { return u.fx[k] && u.fx[k].t > 0 }
function fxv(u, k) { return hasFx(u, k) ? u.fx[k].v : 0 }
function plantOf(bt, side) { return side === 0 ? bt.pA : bt.pB }
function pfx(bt, side) { const p = plantOf(bt, side); if (!p) return null; const spec = C.plantSpec(p.id); const f = NI.plantFx(spec); return { f, v: NI.plantPower(spec, p.lv) * (spec.holiday ? 1.25 : 1), spec } }
function wxNames() { return C.curWx().k }
function speedOf(bt, u) { let s = u.spd * (1 + fxv(u, "spdUp") / 100 - fxv(u, "spdDown") / 100) * (1 + (C.wxFx("spd") || 0) / 100); const op = pfx(bt, 1 - u.side); if (op && op.f.k === "slowFoe") s *= 1 - op.v / 100; return s }
function bestEl(u, def) { let best = u.types[0], bv = -1; for (const t of u.types) { const v = NI.eff(t, def.types); if (v > bv) { bv = v; best = t } } return best }
function atkMods(bt, u, el) {
  let m = 1 + fxv(u, "atkUp") / 100 - fxv(u, "distract") / 100;
  const w = C.curWx().k;
  if (u.pas.includes("nightOwl") && ["firefly", "aurora", "bloodmoon", "meteor"].includes(w)) m += .2;
  if (u.pas.includes("sunBask") && ["sunny", "heat", "santaana", "golden"].includes(w)) m += .2;
  if (u.pas.includes("lastStand") && u.hp < u.maxhp * .35) m += .35;
  if (u.pas.includes("swarm")) m += .08 * teamOf(bt, u.side).filter(x => x.alive && x !== u).length;
  if (u.pas.includes("ambush") && u.first) m += .3;
  const pf = pfx(bt, u.side); if (pf && pf.f.k === "elAtk" && u.types.some(t => pf.f.els.includes(t))) m += pf.v / 100;
  const op = pfx(bt, 1 - u.side); if (op && (op.f.k === "weaken" || op.f.k === "aroma")) m -= op.v / 100;
  m *= 1 + C.wxBattle(el) / 100;
  if (u.pas.includes("legend")) m *= 1.1;
  return Math.max(.2, m);
}
function rollHit(bt, a, d, mv) {
  if (mv.fx.some(f => f[0] === "precise") || a.pas.includes("webSense")) return true;
  let dodge = fxv(d, "dodge") + (d.pas.includes("quick") ? 12 : 0) + (C.wxFx("dodge") || 0) + (d.pas.includes("mimic") ? 20 : 0) * (Math.random() < 1 ? 1 : 0);
  return Math.random() * 100 >= Math.min(85, dodge);
}
/* resolve one action; returns a list of visual events */
function act(bt, side, choice) {
  const ev = []; const a = active(bt, side), d = active(bt, 1 - side);
  if (!a.alive) return ev;
  if (choice.swap != null) {
    if (hasFx(a, "snare")) { ev.push({ t: "log", s: a.name + " is snared and can't swap out!" }); return ev }
    bt.act[side] = choice.swap; const n = active(bt, side); n.first = true; ev.push({ t: "swap", side, from: a, to: n, s: (side === 0 ? "Go, " : "The foe sends out ") + n.name + "!" }); return ev;
  }
  if (hasFx(a, "stun")) { a.fx.stun.t = 0; delete a.fx.stun; ev.push({ t: "stunned", u: a, s: a.name + " is stunned and can't move!" }); return ev }
  const mv = a.moves[choice.move]; a.cd[choice.move] = mv.cd + 1;
  ev.push({ t: "use", u: a, mv, s: a.name + " used " + mv.n + "!" });
  const selfMove = !!mv.self;
  if (!selfMove && d.alive) {
    const el = (mv.adaptive || a.pas.includes("adaptive")) ? bestEl(a, d) : (mv.el || a.types[0]);
    const hits = (mv.fx.find(f => f[0] === "multi") || [0, 1])[1];
    const e = NI.eff(el, d.types);
    let total = 0, anyHit = false, crit = false;
    for (let h = 0; h < hits && d.alive; h++) {
      if (!rollHit(bt, a, d, mv)) { ev.push({ t: "miss", u: d, s: h === 0 ? d.name + " dodged!" : null }); continue }
      if (d.pas.includes("mimic") && Math.random() < .2 && !mv.fx.some(f => f[0] === "precise")) { ev.push({ t: "miss", u: d, s: d.name + "'s mimicry fooled the attack!" }); continue }
      anyHit = true;
      let critCh = 5 + (mv.fx.find(f => f[0] === "crit") || [0, 0])[1] + (a.pas.includes("keenEyes") ? 15 : 0); const pf = pfx(bt, side); if (pf && pf.f.k === "crit") critCh += pf.v;
      let c = Math.random() * 100 < critCh || hasFx(a, "critNext") || (a.crit1 && a.pas.includes("glowUV")); if (c) { crit = true; a.crit1 = false; delete a.fx.critNext }
      let dmg = a.atk * (mv.p || 1) * e * atkMods(bt, a, el) * (c ? 1.5 : 1) * (.93 + Math.random() * .14);
      if (!mv.fx.some(f => f[0] === "pierce")) dmg *= 1 - fxv(d, "shield") / 100;
      dmg *= 1 + fxv(d, "vuln") / 100; if (d.pas.includes("thickHide")) dmg *= .88;
      if (hasFx(d, "snare") && a.pas.includes("webSense")) dmg *= 1.15;
      const dp = pfx(bt, d.side); if (dp && dp.f.k === "dr") dmg *= 1 - dp.v / 100;
      if (d.boss && d.fx.rage) dmg *= .9;
      dmg = Math.max(1, Math.round(dmg)); d.hp = Math.max(0, d.hp - dmg); total += dmg;
      ev.push({ t: "hit", a, u: d, dmg, crit: c, eff: e, el, s: null });
      if (d.hp <= 0) break;
    }
    if (anyHit) {
      if (e > 1.01) { ev.push({ t: "log", s: "It's super effective!" }); if (side === 0) bt.stats.superEff++ } else if (e < .99) ev.push({ t: "log", s: "It's not very effective..." });
      if (crit) ev.push({ t: "log", s: "A critical hit!" });
      a.first = false;
      // on-hit effects
      for (const f of mv.fx) applyFx(bt, a, d, f, ev, true, total);
      const rend = mv.fx.find(f => f[0] === "rend"); if (rend && d.alive && d.hp > 0) { const x = Math.round(d.maxhp * rend[1] / 100 * (d.boss ? .35 : 1)); d.hp = Math.max(0, d.hp - x); total += x; ev.push({ t: "hit", a, u: d, dmg: x, rend: 1, s: "It tore into " + d.name + " for " + x + "!" }) }
      if (a.pas.includes("venomGland") && Math.random() < .25) setFx(d, "poison", 7, 2);
      const pf = pfx(bt, side); if (pf && pf.f.k === "poisonOnHit" && Math.random() * 100 < pf.v) { setFx(d, "poison", 6, 2); ev.push({ t: "fx", u: d, k: "poison", s: d.name + " was poisoned by " + pf.spec.n + "!" }) }
      if (a.pas.includes("pollinator")) heal(a, Math.round(total * .15), ev);
      // retaliation
      let back = 0; if (hasFx(d, "counter")) back += total * fxv(d, "counter") / 100; if (d.pas.includes("toxicWings")) back += total * .15; const dp = pfx(bt, d.side); if (dp && dp.f.k === "thorns") back += total * dp.v / 100;
      if (back > 0 && a.alive) { back = Math.round(back); a.hp = Math.max(0, a.hp - back); ev.push({ t: "hit", a: d, u: a, dmg: back, recoil: 1, s: a.name + " took " + back + " recoil damage!" }) }
      if (d.pas.includes("warning") && Math.random() < .2) { setFx(a, "distract", 40, 1); ev.push({ t: "fx", u: a, k: "distract", s: d.name + "'s warning colors put " + a.name + " off!" }) }
    }
  } else {
    for (const f of mv.fx) applyFx(bt, a, d, f, ev, false, 0);
  }
  for (const u of [a, d]) if (u.hp <= 0 && u.alive) { u.alive = false; ev.push({ t: "faint", u, s: u.name + " fainted!" }) }
  return ev;
}
function heal(u, v, ev) { if (!u.alive || v <= 0) return; const h = Math.min(u.maxhp - u.hp, Math.round(v)); if (h <= 0) return; u.hp += h; ev.push({ t: "heal", u, v: h }) }
function applyFx(bt, a, d, f, ev, attack, dealt) {
  let [k, v, t] = f; let tgt = attack ? d : a;
  if (k === "foe") { [, k, v, t] = f; tgt = d }
  if (k.endsWith("Self")) { k = k.slice(0, -4); tgt = a }
  if (["multi", "precise", "pierce", "crit", "rend"].includes(k)) return;
  if (k === "lifesteal") { heal(a, dealt * v / 100, ev); return }
  if (k === "heal") { heal(tgt, tgt.maxhp * v / 100 * (tgt.boss ? .3 : 1), ev); return }
  if (k === "teamHeal") { for (const u of teamOf(bt, a.side)) if (u.alive) heal(u, u.maxhp * v / 100, ev); return }
  if (k === "cleanse") { for (const x of ["stun", "poison", "distract", "spdDown", "vuln", "snare"]) delete tgt.fx[x]; ev.push({ t: "fx", u: tgt, k: "cleanse", s: tgt.name + " shook off harmful effects!" }); return }
  if (k === "nullify") { for (const x of ["shield", "dodge", "atkUp", "spdUp", "regen", "counter"]) delete tgt.fx[x]; ev.push({ t: "fx", u: tgt, k: "nullify", s: tgt.name + "'s boosts were wiped away!" }); return }
  if (!tgt.alive || (tgt === d && d.hp <= 0)) return;
  if (k === "stun") { let ch = v + (C.wxFx("stun") || 0); if (tgt.boss) ch *= .4; if (Math.random() * 100 < ch) { setFx(tgt, "stun", 1, 1); ev.push({ t: "fx", u: tgt, k, s: tgt.name + " is stunned!" }); if (tgt.side === 1) bt.stats.stun++ } return }
  setFx(tgt, k, v || 1, (t || 1) + (tgt === a ? 1 : 0));
  ev.push({ t: "fx", u: tgt, k, s: tgt.name + (tgt === a ? " is " : " is now ") + FX_N[k].toLowerCase() + "!" });
}
function endTurn(bt) {
  const ev = [];
  for (const side of [0, 1]) {
    const u = active(bt, side); const pf = pfx(bt, side);
    if (u.alive) {
      if (hasFx(u, "poison")) { const x = Math.max(1, Math.round(u.maxhp * fxv(u, "poison") / 100 * (u.boss ? .4 : 1))); u.hp = Math.max(0, u.hp - x); ev.push({ t: "hit", u, dmg: x, poison: 1, s: u.name + " is hurt by poison!" }) }
      if (hasFx(u, "regen")) heal(u, u.maxhp * fxv(u, "regen") / 100, ev);
      if (u.pas.includes("regrow")) heal(u, u.maxhp * .06, ev);
      if (u.pas.includes("colony") && teamOf(bt, side).some(x => x !== u && x.alive)) heal(u, u.maxhp * .05, ev);
      if (pf && pf.f.k === "regen") heal(u, u.maxhp * pf.v / 100, ev);
      if (pf && pf.f.k === "aroma") { for (const x of ["poison", "distract", "spdDown", "vuln", "snare"]) if (u.fx[x]) { delete u.fx[x]; break } }
      if (u.hp <= 0 && u.alive) { u.alive = false; ev.push({ t: "faint", u, s: u.name + " fainted!" }) }
    }
    if (pf && pf.f.k === "teamRegen") for (const x of teamOf(bt, side)) if (x.alive) heal(x, x.maxhp * pf.v / 100, ev);
    for (const x of teamOf(bt, side)) { for (const k of Object.keys(x.fx)) { x.fx[k].t--; if (x.fx[k].t <= 0) delete x.fx[k] } x.cd = x.cd.map(c => Math.max(0, c - 1)) }
    bt.charge[side] = Math.min(4, bt.charge[side] + 1);
    // titan rage phases
    if (u.boss && u.alive) { const ph = u.hp < u.maxhp * .33 ? 2 : u.hp < u.maxhp * .66 ? 1 : 0; if (ph > u.phase) { u.phase = ph; setFx(u, "atkUp", 20 * ph, 99); u.fx.rage = { v: 1, t: 99 }; for (const x of ["stun", "poison", "distract", "spdDown", "vuln", "snare"]) delete u.fx[x]; ev.push({ t: "rage", u, s: u.name + " flies into a rage! Its attack rises!" }) } }
  }
  bt.turn++; return ev;
}
function plantSkill(bt, side) {
  const p = pfx(bt, side); if (!p || bt.charge[side] < 4) return [];
  bt.charge[side] = 0; const u = active(bt, side), foe = active(bt, 1 - side); const ev = [{ t: "plant", side, s: p.spec.n + " used " + p.f.sk.n + "!" }];
  const mult = p.spec.holiday ? 1.5 : 1;
  for (const f of p.f.sk.fx) { const ff = f.slice(); if (typeof ff[ff[0] === "foe" ? 2 : 1] === "number" && ff[0] !== "stun") { const i = ff[0] === "foe" ? 2 : 1; ff[i] = Math.round(ff[i] * mult) } if (ff[0] === "critNext") { setFx(u, "critNext", 1, 2); ev.push({ t: "fx", u, k: "critNext", s: u.name + " is focused!" }); continue } applyFx(bt, u, foe, ff, ev, false, 0) }
  if (side === 0) bt.stats.plantSkill++;
  return ev;
}
/* ----- AI ----- */
function aiChoose(bt, side, skill) {
  const u = active(bt, side), d = active(bt, 1 - side); let best = 0, bv = -1e9;
  u.moves.forEach((m, i) => {
    if (u.cd[i] > 0) return; let v;
    if (m.self) { v = 30; if (m.fx.some(f => f[0] === "heal")) v += (1 - u.hp / u.maxhp) * 160 - 30; if (m.fx.some(f => f[0] === "shield") && !hasFx(u, "shield")) v += 40; if (m.fx.some(f => f[0] === "cleanse") && (hasFx(u, "poison") || hasFx(u, "distract"))) v += 60; if (m.fx.some(f => f[0] === "atkUp") && !hasFx(u, "atkUp")) v += 45 }
    else { const el = (m.adaptive || u.pas.includes("adaptive")) ? bestEl(u, d) : (m.el || u.types[0]); const hits = (m.fx.find(f => f[0] === "multi") || [0, 1])[1]; v = (m.p || 1) * hits * NI.eff(el, d.types) * 100; if (m.fx.some(f => f[0] === "stun") && !d.boss) v += 35; if (m.fx.some(f => f[0] === "poison") && !hasFx(d, "poison")) v += 25; if ((m.p || 1) * hits * u.atk * NI.eff(el, d.types) >= d.hp) v += 200 }
    v += (Math.random() - .5) * (skill ? 40 / skill : 60);
    if (v > bv) { bv = v; best = i }
  });
  return { move: best };
}
function aiSwapIn(bt, side) { const tm = teamOf(bt, side); const foe = active(bt, 1 - side); let best = -1, bv = -1; tm.forEach((u, i) => { if (!u.alive) return; const v = Math.max(...u.types.map(t => NI.eff(t, foe.types))) * 100 + u.hp / u.maxhp * 50; if (v > bv) { bv = v; best = i } }); return best }

/* ================= stage (3D) ================= */
let R, scene, cam, ground, units3 = [null, null], plants3 = [null, null], raf = 0, clock0 = 0, layout = null;
function stageInit(canvas) {
  if (R) return;
  R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.outputColorSpace = T.SRGBColorSpace; R.shadowMap.enabled = true;
  scene = new T.Scene(); K.lights(scene); const sh = scene.children.find(c => c.isDirectionalLight); if (sh) { sh.castShadow = true; sh.shadow.mapSize.set(1024, 1024); sh.position.set(2, 8, 5); const sc = sh.shadow.camera; sc.left = -8; sc.right = 8; sc.top = 8; sc.bottom = -8 }
  cam = new T.PerspectiveCamera(32, 1, .1, 100);
  ground = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .28 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
}
function computeLayout(w, h) {
  const asp = w / h; const port = asp < .95;
  const L = port ? { a: [-1.0, 0, 1.6], b: [1.05, 0, -1.4], pa: [-2.0, 0, -.2], pb: [2.15, 0, -3.1], camY: 3.0, look: [0, 1.55, -.4], s: 1.3 } : { a: [-2.5, 0, .4], b: [2.5, 0, .2], pa: [-4.6, 0, -1.2], pb: [4.6, 0, -1.4], camY: 2.4, look: [0, .8, 0], s: 1.15 };
  // fit camera distance so all four spots are visible
  cam.aspect = asp; const vf = Math.tan(cam.fov * Math.PI / 360); const needX = port ? 2.75 : 5.9; const d = Math.max(7.5, needX / (vf * asp), 3.6 / vf);
  cam.position.set(0, L.camY + d * .18, d); cam.lookAt(L.look[0], L.look[1], L.look[2]); cam.updateProjectionMatrix();
  return L;
}
function placeUnit(side, u, enter) {
  if (units3[side]) { scene.remove(units3[side].M.root); K.dispose(units3[side].M.root) }
  const M = S.makeBug(u.key); const sc = layout.s * (u.boss ? 1.75 : 1); M.root.scale.setScalar(sc);
  const pos = new T.Vector3(...(side === 0 ? layout.a : layout.b)); M.root.position.copy(pos);
  const face = side === 0 ? Math.PI / 2 - .55 : -Math.PI / 2 + .55; M.root.rotation.y = face;
  M.root.traverse(x => { if (x.isMesh) x.castShadow = true });
  scene.add(M.root); units3[side] = { M, u, home: pos.clone(), face, lunge: 0, hitT: -9, faint: 0, enterT: enter ? performance.now() : 0, fly: FLY.has(u.sp.ty) };
}
function placePlant(side, p) {
  if (plants3[side]) { scene.remove(plants3[side].root); plants3[side] = null }
  if (!p) return; const M = S.makePlant(p.id); M.root.scale.setScalar(layout.s * .95); M.root.position.set(...(side === 0 ? layout.pa : layout.pb)); M.root.rotation.y = side === 0 ? .5 : -.5; M.root.traverse(x => { if (x.isMesh) x.castShadow = true }); scene.add(M.root); plants3[side] = M;
}
function stageLoop(ts) {
  raf = requestAnimationFrame(stageLoop); const t = ts / 1000;
  for (const side of [0, 1]) {
    const o = units3[side]; if (!o) continue; const M = o.M; const dir = side === 0 ? 1 : -1;
    let x = o.home.x, y = o.home.y + (o.fly ? .55 + Math.sin(t * 2.4 + side) * .12 : 0), z = o.home.z;
    if (o.enterT) { const k = Math.min(1, (ts - o.enterT) / 450); x -= dir * (1 - k) * 4; if (k >= 1) o.enterT = 0 }
    if (o.lunge > 0) { const k = o.lunge; x += dir * Math.sin(k * Math.PI) * 1.6; z += (side === 0 ? -1 : 1) * Math.sin(k * Math.PI) * .2 }
    const hk = (ts - o.hitT) / 260; if (hk >= 0 && hk < 1) { x -= dir * Math.sin(hk * Math.PI) * .35; M.root.rotation.z = -dir * Math.sin(hk * Math.PI) * .25 } else M.root.rotation.z = 0;
    if (o.faint > 0) { const k = Math.min(1, o.faint); M.root.rotation.x = k * 1.3; y -= k * .3; M.root.scale.setScalar(layout.s * (o.u.boss ? 1.75 : 1) * (1 - k * .9)) }
    M.root.position.set(x, y, z);
    M.anim(t, { display: !o.lunge, flying: o.fly, moving: o.lunge > 0 && !o.fly });
  }
  for (const side of [0, 1]) if (plants3[side] && plants3[side].anim) plants3[side].anim(t);
  R.render(scene, cam);
}
function resizeStage() {
  const c = $("#b3d"); const w = c.clientWidth, h = c.clientHeight; if (!w) return; R.setSize(w, h, false); layout = computeLayout(w, h);
  for (const side of [0, 1]) { const o = units3[side]; if (o) { o.home.set(...(side === 0 ? layout.a : layout.b)); o.M.root.scale.setScalar(layout.s * (o.u.boss ? 1.75 : 1)) } if (plants3[side]) plants3[side].root.position.set(...(side === 0 ? layout.pa : layout.pb)) }
  const bg = $("#bbg"); bg.width = Math.round(w * Math.min(2, devicePixelRatio || 1)); bg.height = Math.round(h * Math.min(2, devicePixelRatio || 1)); window.NIBack.paint(bg, bt0 ? bt0.bd : "sage");
  const fx = $("#bfx"); fx.width = w; fx.height = h;
}
function screenPos(side, yOff) { const o = units3[side]; if (!o) return { x: 0, y: 0 }; const v = o.M.root.position.clone(); v.y += (yOff == null ? 1 : yOff) * (o.u.boss ? 1.6 : 1); v.project(cam); const c = $("#b3d"); return { x: (v.x * .5 + .5) * c.clientWidth, y: (-v.y * .5 + .5) * c.clientHeight } }
function plantScreen(side) { const p = plants3[side]; if (!p) return null; const v = p.root.position.clone(); v.y += 1.6; v.project(cam); const c = $("#b3d"); return { x: (v.x * .5 + .5) * c.clientWidth, y: (-v.y * .5 + .5) * c.clientHeight } }
/* ---- 2D particle overlay ---- */
let parts = [], fxRaf = 0;
function burst(x, y, col, n, spd, size, life) { for (let i = 0; i < (n || 18); i++) { const a = Math.random() * Math.PI * 2, s = (spd || 4) * (.4 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, c: col, s: (size || 4) * (.6 + Math.random() * .8), l: life || 40, m: life || 40 }) } }
function rise(x, y, col, n) { for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - .5) * 70, y: y + Math.random() * 40, vx: 0, vy: -1 - Math.random() * 1.5, c: col, s: 3 + Math.random() * 3, l: 50, m: 50 }) }
function proj(x0, y0, x1, y1, col, cb) { parts.push({ proj: 1, x0, y0, x1, y1, k: 0, c: col, cb }) }
function fxLoop() {
  fxRaf = requestAnimationFrame(fxLoop); const c = $("#bfx"); if (!c) return; const x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height);
  parts = parts.filter(p => {
    if (p.proj) { p.k += .07 * (B.fast ? 2 : 1); const k = Math.min(1, p.k); const px = p.x0 + (p.x1 - p.x0) * k, py = p.y0 + (p.y1 - p.y0) * k - Math.sin(k * Math.PI) * 40; x.fillStyle = p.c; x.shadowColor = p.c; x.shadowBlur = 16; x.beginPath(); x.arc(px, py, 9, 0, 7); x.fill(); x.shadowBlur = 0; for (let i = 1; i < 5; i++) { const kk = Math.max(0, k - i * .04); x.globalAlpha = .5 - i * .1; x.beginPath(); x.arc(p.x0 + (p.x1 - p.x0) * kk, p.y0 + (p.y1 - p.y0) * kk - Math.sin(kk * Math.PI) * 40, 7 - i, 0, 7); x.fill() } x.globalAlpha = 1; if (k >= 1) { p.cb && p.cb(); return false } return true }
    p.x += p.vx; p.y += p.vy; p.vy += .12; p.l--; x.globalAlpha = Math.max(0, p.l / p.m); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.s, 0, 7); x.fill(); x.globalAlpha = 1; return p.l > 0;
  });
}
function floatText(x, y, txt, cls) { const d = document.createElement("div"); d.className = "bfloat " + (cls || ""); d.textContent = txt; d.style.left = x + "px"; d.style.top = y + "px"; $("#bfloats").appendChild(d); setTimeout(() => d.remove(), 1300) }
function shake(k) { const el = $("#battle .bstage"); el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake" + (k ? "2" : "")); setTimeout(() => el.classList.remove("shake", "shake2"), 400) }

/* ================= HUD ================= */
let bt0 = null, busy = false;
function elChip(t) { const e = NI.EL[t]; return `<i class="elc" style="--c:${e.c}" title="${e.n}">${e.ic}</i>` }
function hudSide(side) {
  const u = active(bt0, side); const tm = teamOf(bt0, side); const pf = pfx(bt0, side);
  const fx = Object.entries(u.fx).filter(([k, v]) => FX_IC[k] && v.t > 0).map(([k, v]) => `<i class="fxi" title="${FX_N[k]}">${FX_IC[k]}<b>${v.t >= 99 ? "" : v.t}</b></i>`).join("");
  return `<div class="bname"><b>${u.name}</b><span class="blv">Lv ${u.lv}${u.molt ? ` <em class="molt">${"✦".repeat(u.molt)}</em>` : ""}</span></div>
    <div class="btypes">${u.types.map(elChip).join("")}<span class="rar" style="color:${NI.RAR[u.sp.r].c}">${u.boss ? "Titan" : NI.RAR[u.sp.r].n}</span></div>
    <div class="hpbar ${u.hp / u.maxhp < .25 ? "low" : ""}"><i style="width:${u.hp / u.maxhp * 100}%"></i><span>${Math.ceil(u.hp)} / ${u.maxhp}</span></div>
    <div class="bfx">${fx}</div>
    ${tm.length > 1 ? `<div class="bench">${tm.map((x, i) => `<span class="pip ${x.alive ? "" : "dead"} ${i === bt0.act[side] ? "on" : ""}">${S.img("bug", x.key, 40)}</span>`).join("")}</div>` : ""}
    ${pf ? `<button class="bplant ${bt0.charge[side] >= 4 ? "ready" : ""}" data-side="${side}" ${side === 1 ? "disabled" : ""}>${S.img("plant", plantOf(bt0, side).id, 40)}<span><b>${pf.spec.n}</b><small>${side === 0 ? (bt0.charge[side] >= 4 ? "Tap to use " + pf.f.sk.n : pf.f.n + " · " + "Charging") : pf.f.n}</small><i class="chg"><i style="width:${bt0.charge[side] / 4 * 100}%"></i></i></span></button>` : ""}`;
}
function moveBtn(u, m, i) {
  const cd = u.cd[i]; const el = m.self ? null : (m.adaptive || u.pas.includes("adaptive")) ? bestEl(u, active(bt0, 1)) : (m.el || u.types[0]);
  const e = el ? NI.eff(el, active(bt0, 1).types) : 1; const col = el ? NI.EL[el].c : "#7a8a9a";
  const tags = m.fx.filter(f => FX_IC[f[0].replace("Self", "")] || f[0] === "heal" || f[0] === "multi" || f[0] === "priority").map(f => f[0] === "multi" ? "×" + f[1] : f[0] === "heal" ? "💚" : FX_IC[f[0].replace("Self", "")]).join("");
  return `<button class="mv ${cd ? "cd" : ""}" data-mv="${i}" style="--c:${col}" ${cd || busy ? "disabled" : ""}>
    <span class="mvn">${m.pr ? "⚡" : ""}${m.n}</span>
    <span class="mvi">${el ? NI.EL[el].ic : "✨"} ${m.self ? "Support" : "Power " + Math.round((m.p || 1) * 100 * ((m.fx.find(f => f[0] === "multi") || [0, 1])[1]))} ${tags}</span>
    ${!m.self && e > 1.01 ? `<em class="sup">Strong</em>` : !m.self && e < .99 ? `<em class="weak">Weak</em>` : ""}
    ${cd ? `<b class="cdn">${cd}</b>` : ""}</button>`;
}
function renderHud() {
  if (!bt0) return; $("#bhudA").innerHTML = hudSide(0); $("#bhudB").innerHTML = hudSide(1);
  const u = active(bt0, 0);
  $("#bmoves").innerHTML = u.alive ? u.moves.map((m, i) => moveBtn(u, m, i)).join("") + `<div class="mvlock">${NI.moveSet(u.sp).filter(m => m.unlock > u.lv).map(m => `<span>🔒 ${m.n} at level ${m.unlock}</span>`).join("")}</div>` : "";
  $("#bswap").disabled = busy || bt0.A.filter(x => x.alive).length < 2 || bt0.mode === "tutorial";
  $("#bmoves").querySelectorAll("[data-mv]").forEach(b => b.onclick = () => { if (b.disabled) return; B.sfx && B.sfx("tap"); turn({ move: +b.dataset.mv }) });
  const pb = $("#bhudA .bplant.ready"); if (pb) pb.onclick = () => { if (busy) return; useSkill() };
}
function log(s) { if (!s) return; const l = $("#blog"); l.textContent = s; l.classList.remove("pop"); void l.offsetWidth; l.classList.add("pop") }
/* ----- animate events ----- */
async function play(evs) {
  for (const e of evs) {
    if (e.t === "log") { log(e.s); await sleep(450); continue }
    if (e.t === "use") { log(e.s); const side = e.u.side; const o = units3[side]; const sp0 = screenPos(side), sp1 = screenPos(1 - side); const col = e.mv.el ? NI.EL[e.mv.el].c : "#ffffff"; B.sfx && B.sfx(e.mv.self ? "buff" : "atk");
      if (e.mv.self) { rise(sp0.x, sp0.y + 30, col, 26); await sleep(500) }
      else { const ranged = /Spray|Hairs|Flash|Song|Dust|Splash|Puff|Ray|Toss|Seed|Pollen|Scorch|Frost|Signal|Lure|Mimicry|Burst|Flare|Hail|Wildfire|Surge|Flood/.test(e.mv.n);
        if (ranged) { await new Promise(r => proj(sp0.x, sp0.y, sp1.x, sp1.y, col, r)) } else { const t0 = performance.now(); await new Promise(r => { const step = () => { const k = (performance.now() - t0) / (B.fast ? 200 : 380); o.lunge = Math.min(1, k); if (k < 1) requestAnimationFrame(step); else { o.lunge = 0; r() } }; step() }) } }
      continue }
    if (e.t === "hit") { const side = e.u.side; const o = units3[side]; if (o) o.hitT = performance.now(); const sp = screenPos(side); const col = e.poison ? "#9a52cc" : e.el ? NI.EL[e.el].c : "#ffffff";
      burst(sp.x, sp.y, col, e.crit ? 34 : 18, e.crit ? 6 : 4); floatText(sp.x + (Math.random() - .5) * 30, sp.y - 30, "-" + e.dmg, e.crit ? "crit" : e.poison ? "poi" : e.eff > 1.01 ? "sup" : e.recoil ? "rec" : ""); if (e.crit || e.dmg > e.u.maxhp * .3) shake(e.crit); B.sfx && B.sfx(e.crit ? "crit" : "hit"); if (e.s) log(e.s); renderHud(); await sleep(e.poison ? 420 : 300); continue }
    if (e.t === "miss") { const sp = screenPos(e.u.side); floatText(sp.x, sp.y - 30, "Miss", "miss"); if (e.s) log(e.s); B.sfx && B.sfx("miss"); await sleep(350); continue }
    if (e.t === "heal") { const sp = screenPos(e.u.side); floatText(sp.x, sp.y - 40, "+" + e.v, "heal"); rise(sp.x, sp.y + 20, "#6aee8a", 14); renderHud(); await sleep(260); continue }
    if (e.t === "fx") { const sp = screenPos(e.u.side, 1.5); floatText(sp.x, sp.y - 10, (FX_IC[e.k] || "✨") + " " + (FX_N[e.k] || (e.k === "cleanse" ? "Cleansed" : "Boosts removed")), "fxt"); log(e.s); renderHud(); await sleep(420); continue }
    if (e.t === "stunned") { const sp = screenPos(e.u.side, 1.5); floatText(sp.x, sp.y, "💫", "fxt"); log(e.s); await sleep(600); continue }
    if (e.t === "faint") { const o = units3[e.u.side]; log(e.s); B.sfx && B.sfx("faint"); const t0 = performance.now(); await new Promise(r => { const st = () => { const k = (performance.now() - t0) / 600; if (o) o.faint = Math.min(1, k); if (k < 1) requestAnimationFrame(st); else r() }; st() }); renderHud(); await sleep(250); continue }
    if (e.t === "swap") { log(e.s); placeUnit(e.side, e.to, true); renderHud(); await sleep(520); continue }
    if (e.t === "plant") { const ps = plantScreen(e.side); if (ps) { rise(ps.x, ps.y + 40, "#9ef07a", 30); burst(ps.x, ps.y, "#d8ff9a", 20, 3) } log(e.s); B.sfx && B.sfx("buff"); await sleep(600); continue }
    if (e.t === "rage") { const sp = screenPos(e.u.side); burst(sp.x, sp.y, "#ff3a2a", 40, 7, 5); shake(1); log(e.s); renderHud(); await sleep(800); continue }
  }
}
async function turn(choice) {
  if (busy || !bt0 || bt0.over) return; busy = true; renderHud();
  const ai = aiChoose(bt0, 1, bt0.skill);
  // AI plant skill
  let pre = [];
  if (bt0.charge[1] >= 4 && Math.random() < .7) pre = plantSkill(bt0, 1);
  await play(pre);
  const order = [];
  const pa = choice.swap != null ? 1e6 : (active(bt0, 0).moves[choice.move].pr ? 1e5 : 0) + speedOf(bt0, active(bt0, 0)) + Math.random();
  const pb = (active(bt0, 1).moves[ai.move].pr ? 1e5 : 0) + speedOf(bt0, active(bt0, 1)) + Math.random();
  if (pa >= pb) order.push([0, choice], [1, ai]); else order.push([1, ai], [0, choice]);
  for (const [side, ch] of order) {
    if (!active(bt0, side).alive || !active(bt0, 1 - side).alive) { if (!active(bt0, side).alive) continue; if (ch.swap == null) continue }
    const ev = act(bt0, side, ch); await play(ev); if (checkEnd()) return;
  }
  const end = endTurn(bt0); await play(end); renderHud(); if (checkEnd()) return;
  await afterFaints(); busy = false; renderHud();
}
async function afterFaints() {
  // enemy replacement
  if (!active(bt0, 1).alive) { const i = aiSwapIn(bt0, 1); if (i >= 0) { bt0.act[1] = i; active(bt0, 1).first = true; await play([{ t: "swap", side: 1, to: active(bt0, 1), s: "The foe sends out " + active(bt0, 1).name + "!" }]) } }
  if (!active(bt0, 0).alive) { const left = bt0.A.map((u, i) => [u, i]).filter(([u]) => u.alive); if (left.length === 1) { bt0.act[0] = left[0][1]; await play([{ t: "swap", side: 0, to: left[0][0], s: "Go, " + left[0][0].name + "!" }]) } else if (left.length > 1) { const i = await pickSwap(true); bt0.act[0] = i; await play([{ t: "swap", side: 0, to: active(bt0, 0), s: "Go, " + active(bt0, 0).name + "!" }]) } }
}
function pickSwap(forced) {
  return new Promise(res => {
    const box = $("#bpick"); box.classList.remove("hidden");
    box.innerHTML = `<div class="bpk"><h3>${forced ? "Choose your next bug" : "Swap bug"}</h3><div class="bpkl">${bt0.A.map((u, i) => `<button data-i="${i}" ${!u.alive || i === bt0.act[0] ? "disabled" : ""}>${S.img("bug", u.key, 64)}<b>${u.name}</b><span>${u.types.map(elChip).join("")}</span><i class="hpbar sm"><i style="width:${u.hp / u.maxhp * 100}%"></i></i></button>`).join("")}</div>${forced ? "" : `<button class="ghost" data-x="1">Cancel</button>`}</div>`;
    box.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { box.classList.add("hidden"); res(+b.dataset.i) });
    const x = box.querySelector("[data-x]"); if (x) x.onclick = () => { box.classList.add("hidden"); res(-1) };
  });
}
async function useSkill() { busy = true; const ev = plantSkill(bt0, 0); await play(ev); busy = false; renderHud(); if (checkEnd()) return }
function checkEnd() {
  const aAlive = bt0.A.some(u => u.alive), bAlive = bt0.B.some(u => u.alive);
  if (aAlive && bAlive) return false;
  bt0.over = true; busy = true; finish(aAlive && !bAlive); return true;
}
async function finish(win) {
  B.sfx && B.sfx(win ? "win" : "lose");
  if (win && plants3[1]) { log("Capturing " + C.plantSpec(bt0.pB.id).n + "..."); const p = plants3[1]; const t0 = performance.now(); await new Promise(r => { const st = () => { const k = (performance.now() - t0) / 900; p.root.rotation.y += .2; p.root.position.y = k * 1.2; p.root.scale.setScalar(layout.s * 1.15 * Math.max(.01, 1 - k)); if (k < 1) requestAnimationFrame(st); else r() }; st() }); const ps = plantScreen(1) || { x: 0, y: 0 }; burst(ps.x, ps.y, "#ffe36a", 40, 5) }
  await sleep(500);
  const res = { win, turns: bt0.turn, stats: bt0.stats, capturedPlant: win && bt0.pB ? bt0.pB.id : null, hpLeft: bt0.A.reduce((a, u) => a + u.hp, 0) / bt0.A.reduce((a, u) => a + u.maxhp, 0) };
  const cb = bt0.onEnd; bt0.res = res; if (cb) cb(res, showResult);
}
function showResult(html, onClose) {
  const box = $("#bresult"); box.innerHTML = `<div class="bres">${html}</div>`; box.classList.remove("hidden");
  box.querySelectorAll("[data-close]").forEach(b => b.onclick = () => { close(); onClose && onClose(b.dataset.close) });
}
function close() { cancelAnimationFrame(raf); cancelAnimationFrame(fxRaf); $("#battle").classList.add("hidden"); $("#bresult").classList.add("hidden"); for (const s of [0, 1]) { if (units3[s]) { scene.remove(units3[s].M.root); K.dispose(units3[s].M.root); units3[s] = null } if (plants3[s]) { scene.remove(plants3[s].root); plants3[s] = null } } bt0 = null; busy = false; parts = []; B.onClose && B.onClose() }
/* ================= start ================= */
function start(cfg) {
  const synA = C.teamSynergy(cfg.teamA), synB = cfg.foeSyn || null;
  const bt = { mode: cfg.mode, A: cfg.teamA.map(b => mkUnit(b, 0, synA, cfg.plantA)), B: cfg.foes.map(f => mkUnit(f, 1, synB, cfg.foePlant, cfg.boss)), pA: cfg.plantA, pB: cfg.foePlant, act: [0, 0], charge: [2, 2], turn: 1, bd: cfg.bd || "sage", skill: cfg.skill || 1, onEnd: cfg.onEnd, stats: { superEff: 0, stun: 0, plantSkill: 0 }, over: false };
  if (cfg.boss) bt.B.forEach(u => u.fx.stunImm = { v: 1, t: 1 });
  for (const u of bt.A.concat(bt.B)) if (u.pas.includes("legend")) u.fx.stunImm = { v: 1, t: 1 };
  bt0 = bt; busy = false;
  const el = $("#battle"); el.classList.remove("hidden"); $("#bresult").classList.add("hidden"); $("#bpick").classList.add("hidden");
  $("#btitle").innerHTML = `<b>${cfg.title || "Battle"}</b><small>${NI.BD_N[bt.bd] || ""} · ${C.curWx().ic} ${C.curWx().n}</small>`;
  stageInit($("#b3d")); resizeStage();
  placeUnit(0, bt.A[0], true); placeUnit(1, bt.B[0], true); placePlant(0, cfg.plantA); placePlant(1, cfg.foePlant);
  cancelAnimationFrame(raf); raf = requestAnimationFrame(stageLoop); cancelAnimationFrame(fxRaf); fxRaf = requestAnimationFrame(fxLoop);
  renderHud(); log(cfg.intro || (bt.B[0].boss ? bt.B[0].name + " appears!" : "Battle start! Defeat all three bugs and capture their plant."));
  $("#bswap").onclick = async () => { if (busy) return; const i = await pickSwap(false); if (i >= 0) turn({ swap: i }) };
  $("#bflee").onclick = () => { if (busy || !bt0) return; if (bt0.mode === "tutorial") return; bt0.over = true; finish(false) };
  $("#bspeed").onclick = () => { B.fast = !B.fast; $("#bspeed").classList.toggle("on", B.fast) };
}
addEventListener("resize", () => { if (bt0) resizeStage() });
/* opponent generation */
function genTeam(seed, opts) {
  const r = C.rng(seed); const pool = NI.BUGS.filter(b => b.r <= opts.maxR && (!opts.els || b.types.some(t => opts.els.includes(t))) && (opts.minR == null || b.r >= opts.minR));
  const team = []; const used = new Set();
  for (let i = 0; i < 3; i++) { let b; for (let k = 0; k < 12; k++) { b = C.wpick(pool, x => [10, 8, 6, 4, 2][x.r] * (x.r >= opts.maxR - 1 ? 1.5 : 1), r); if (!used.has(b.id)) break } used.add(b.id); const lv = Math.max(1, Math.round(opts.lv + (r() - .5) * 2)); team.push({ sp: b.id, lv, molt: lv >= 40 ? 3 : lv >= 30 ? 2 : lv >= 20 ? 1 : 0 }) }
  const pp = NI.PLANTS.filter(p => p.r <= Math.min(3, opts.maxR)); const pl = C.wpick(pp, p => [8, 6, 4, 2][p.r], r);
  return { team, plant: { id: pl.id, lv: Math.max(1, Math.round(opts.lv / 2.5)) } };
}
Object.assign(B, { start, close, genTeam, FX_IC, FX_N, mkUnit, elChip });
})();
