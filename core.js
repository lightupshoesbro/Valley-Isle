/* Native Isle: game state and systems (economy, habitats, farms, eggs, breeding, plants, training, weather, events, challenges). */
(function () {
"use strict";
const N = window.NI;
const { EL, RAR, PRAR, BI, PI, BLD, HAB, WX, FORMS, EVENTS } = N;
const KEY = "nativeIsle.save.v2";
const now = () => Date.now();
const DAY = 86400000;
const BUS = {};
const on = (e, f) => (BUS[e] || (BUS[e] = [])).push(f);
const emit = (e, a, b) => (BUS[e] || []).forEach(f => { try { f(a, b) } catch (err) { console.error(err) } });
let uidN = 1;
const uid = p => (p || "u") + (now().toString(36)) + (uidN++).toString(36);
function rng(seed) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const pick = (arr, r) => arr[Math.floor((r || Math.random)() * arr.length)];
function wpick(items, wf, r) { let tot = 0; const ws = items.map(x => { const w = Math.max(0, wf(x)); tot += w; return w }); if (tot <= 0) return null; let v = (r || Math.random)() * tot; for (let i = 0; i < items.length; i++) { v -= ws[i]; if (v <= 0) return items[i] } return items[items.length - 1] }
const fmt = n => { n = Math.floor(n); if (n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + "B"; if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + "M"; if (n >= 1e4) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + "K"; return n.toLocaleString("en-US") };
const fmtT = s => { s = Math.max(0, Math.ceil(s)); if (s < 60) return s + "s"; const m = Math.floor(s / 60); if (m < 60) return m + "m " + (s % 60 ? (s % 60) + "s" : "").trim(); const h = Math.floor(m / 60); if (h < 24) return h + "h " + (m % 60 ? (m % 60) + "m" : ""); const d = Math.floor(h / 24); return d + "d " + (h % 24 ? (h % 24) + "h" : "") };
const fmtTime = s => fmtT(s).trim();
const dayKey = t => { const d = new Date(t || now()); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate() };
const weekKey = t => { const d = new Date(t || now()); const j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + "w" + Math.floor(((d - j) / DAY + j.getDay() + 6) / 7) };
const dayNum = t => Math.floor(((t || now()) - new Date().getTimezoneOffset() * 60000) / DAY);

/* ---------------- species (including limited event forms) ---------------- */
const SPC = {};
function sp(key) {
  if (SPC[key]) return SPC[key];
  const f = FORMS[key];
  if (f) { const b = BI[f.base]; return SPC[key] = Object.assign({}, b, { id: key, base: f.base, n: f.n, types: f.types, r: f.r, sheen: f.sheen, ev: f.ev, form: 1, d: f.d + " " + (b.d || "") }) }
  return SPC[key] = BI[key];
}
const spName = key => { const s = sp(key); return s ? N.displayName(s) : "Unknown bug" };
const modelKey = key => { const s = sp(key); return { ty: s.ty, gk: s.gk } };

/* ---------------- state ---------------- */
let ST = null;
function fresh() {
  return {
    v: 1, created: now(), name: "Ranger", lv: 1, xp: 0, coins: 1200, amber: 25, water: 40, shells: 0,
    food: { nectar: 120, greens: 120, prey: 0, compost: 0 }, tokens: {},
    bugs: [], plants: [], seeds: {}, eggs: [], builds: [], deco: {}, land: 0,
    team: [], teamPlant: null, owned: {}, seen: {}, sets: {},
    trophies: 0, bestLeague: 0, arena: { wins: 0, losses: 0, streak: 0, chest: 0, opp: null, oppAt: 0 },
    trail: {}, titans: { day: 0, tries: 3, beat: {} }, ev: {}, isle: { week: "", pts: 0, plays: 3, playAt: now(), claimed: 0, best: 0 },
    ch: { day: "", daily: [], week: "", weekly: [] }, ach: {}, stats: {}, tut: 0, login: { last: "", streak: 0, claimedDay: "" },
    sightNext: now() + 60000, sightings: [], settings: { sound: 1, music: 1, quality: 1 }, wxSeen: {}, lastSave: now(), news: [],
  };
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1) { ST = Object.assign(fresh(), s); return true } } catch (e) { console.warn("load", e) }
  ST = fresh(); return false;
}
function save() { try { ST.lastSave = now(); localStorage.setItem(KEY, JSON.stringify(ST)) } catch (e) { console.warn("save", e) } }
function reset() { localStorage.removeItem(KEY); ST = fresh(); }

/* ---------------- resources ---------------- */
function can(cost) { for (const [k, v] of Object.entries(cost)) { if (!v) continue; if (k in ST.food) { if (ST.food[k] < v) return false } else if ((ST[k] || 0) < v) return false } return true }
function spend(cost) { if (!can(cost)) return false; for (const [k, v] of Object.entries(cost)) { if (!v) continue; if (k in ST.food) ST.food[k] -= v; else ST[k] -= v } emit("res"); return true }
function add(k, v) { if (!v) return; if (k in ST.food) ST.food[k] = Math.max(0, ST.food[k] + v); else ST[k] = Math.max(0, (ST[k] || 0) + v); if (k === "coins" && v > 0) inc("coinsTotal", v); emit("res") }
const xpNeed = lv => Math.round(45 * Math.pow(lv, 2.05));
function addXP(v) {
  v = Math.round(v * (1 + wxFx("xp") / 100)); ST.xp += v; let up = false;
  while (ST.lv < 70 && ST.xp >= xpNeed(ST.lv)) { ST.xp -= xpNeed(ST.lv); ST.lv++; up = true; add("amber", 2); add("coins", 200 * ST.lv); emit("levelup", ST.lv) }
  emit("res"); return up;
}

/* ---------------- stats and challenges hooks ---------------- */
function inc(stat, n) {
  n = n || 1; ST.stats[stat] = (ST.stats[stat] || 0) + n;
  rollCh();
  for (const c of ST.ch.daily.concat(ST.ch.weekly)) if (c.stat === stat && !c.done) { c.p = Math.min(c.target, c.p + n); if (c.p >= c.target) { c.done = 1; emit("toast", "Challenge complete: " + c.text, "✅") } }
  const ev = activeEvent(); if (ev && ev.tasks) { const es = evState(ev); ev.tasks.forEach((t, i) => { if (t[1] === stat) { const st = es.tasks[i] || (es.tasks[i] = { p: 0, done: 0 }); if (!st.done) { st.p = Math.min(t[2], st.p + n); if (st.p >= t[2]) { st.done = 1; emit("toast", ev.n + ": " + t[0], ev.ic) } } } }) }
  emit("stat", stat);
}
function rollCh() {
  const dk = dayKey(), wk = weekKey();
  if (ST.ch.day !== dk) {
    const r = rng(dayNum() * 7919 + 13); const pool = N.DAILY.map((d, i) => i).filter(i => !(N.DAILY[i][1] === "titan" && ST.lv < 7) && !(N.DAILY[i][1] === "breed" && ST.lv < 4) && !(N.DAILY[i][1] === "train" && ST.lv < 6));
    const pickN = []; while (pickN.length < 4 && pool.length) pickN.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    ST.ch.day = dk; ST.ch.daily = pickN.map(i => { const d = N.DAILY[i]; const sc = 1 + Math.floor(ST.lv / 12) * .5; return { text: d[0], stat: d[1], target: d[2], p: 0, done: 0, claimed: 0, rew: scaleRew(d[3], sc) } });
    ST.ch.daily.push({ text: "Finish all daily challenges", stat: "_dailyAll", target: 4, p: 0, done: 0, claimed: 0, rew: { amber: 5, egg: "r1" } });
  }
  if (ST.ch.week !== wk) {
    const r = rng(dayNum() * 31 + 77); const pool = N.WEEKLY.map((d, i) => i); const pickN = []; while (pickN.length < 4) pickN.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    ST.ch.week = wk; ST.ch.weekly = pickN.map(i => { const d = N.WEEKLY[i]; return { text: d[0], stat: d[1], target: d[2], p: 0, done: 0, claimed: 0, rew: d[3] } });
  }
}
function scaleRew(r, k) { const o = {}; for (const [a, b] of Object.entries(r)) o[a] = typeof b === "number" && a !== "seedR" ? Math.round(b * k) : b; return o }
function claimCh(c) {
  if (!c.done || c.claimed) return null; c.claimed = 1; grant(c.rew);
  if (ST.ch.daily.includes(c) && c.stat !== "_dailyAll") { const all = ST.ch.daily.find(x => x.stat === "_dailyAll"); if (all && !all.done) { all.p++; if (all.p >= all.target) all.done = 1 } }
  save(); return c.rew;
}

/* ---------------- rewards ---------------- */
function grant(r, src) {
  const got = [];
  for (const [k, v] of Object.entries(r || {})) {
    if (["coins", "amber", "water", "shells"].includes(k)) { add(k, v); got.push([k, v]) }
    else if (k === "food") { for (const f of Object.keys(ST.food)) if (f !== "compost" || ST.lv >= 5) add(f, Math.round(v / (ST.lv >= 5 ? 4 : ST.lv >= 3 ? 3 : 2))); got.push(["food", v]) }
    else if (k in ST.food) { add(k, v); got.push([k, v]) }
    else if (k === "egg") { const key = typeof v === "string" && v[0] === "r" ? randomEggKey(+v.slice(1)) : v; giveEgg(key, src || "reward"); got.push(["egg", key]) }
    else if (k === "seed") { ST.seeds[v] = (ST.seeds[v] || 0) + 1; if (r.holiday) ST.seeds["h" + v] = (ST.seeds["h" + v] || 0) + 1, ST.seeds[v]--; got.push(["seed", r.holiday ? "h" + v : v]) }
    else if (k === "seedR") { for (let i = 0; i < v; i++) { const p = randomSeed(Math.min(3, 1 + Math.floor(Math.random() * 3))); ST.seeds[p.id] = (ST.seeds[p.id] || 0) + 1; got.push(["seed", p.id]) } }
    else if (k === "deco") { ST.deco[v] = (ST.deco[v] || 0) + 1; got.push(["deco", v]) }
    else if (k === "tokens") { const ev = activeEvent(); if (ev) { evState(ev).pts += v; got.push(["tokens", v]) } }
  }
  emit("res"); return got;
}
function randomEggKey(maxR, els) {
  const pool = N.BUGS.filter(b => b.r <= maxR && N.bugLevelReq(b) <= Math.max(ST.lv, 3) && (!els || b.types.some(t => els.includes(t))));
  const b = wpick(pool, x => [100, 40, 14, 4, 1][x.r] * (x.r === maxR ? 1.6 : 1)) || N.BUGS[0];
  return b.id;
}
function randomSeed(maxR, habCat) {
  const pool = N.PLANTS.filter(p => p.r <= maxR && (!habCat || p.hab === habCat));
  return wpick(pool, p => [100, 35, 10, 3][p.r]) || N.PLANTS[0];
}
function giveEgg(key, src) { const e = { uid: uid("e"), sp: key, src: src || "" }; ST.eggs.push(e); ST.seen[key] = 1; emit("egg", e); return e }

/* ---------------- bugs ---------------- */
function bugBy(u) { return ST.bugs.find(b => b.uid === u) }
function newBug(key) {
  const b = { uid: uid("b"), sp: key, lv: 1, fp: 0, molt: 0, hab: null, born: now() };
  ST.bugs.push(b); const first = !ST.owned[key]; ST.owned[key] = (ST.owned[key] || 0) + 1; ST.seen[key] = 1;
  if (first) checkSet(sp(key).gk);
  inc("species", 0); emit("bugs"); return b;
}
function checkSet(gk) {
  const g = N.D.groups.find(x => x.k === gk); if (!g || ST.sets[gk]) return;
  if (g.ids.every(id => ST.owned[id])) { ST.sets[gk] = now(); inc("sets"); emit("toast", "Set complete: " + g.n + "! Their bugs now earn +10% coins and hit 5% harder.", "🏅") }
}
const speciesOwned = () => Object.keys(ST.owned).filter(k => !FORMS[k]).length;
const maxLevel = b => [10, 20, 30, 40][Math.min(3, b.molt)] + (b.molt >= 3 && sp(b.sp).r === 4 ? 10 : 0);
function bugStats(b, opts) {
  const s = sp(b.sp), base = N.baseStats(s);
  const lv = b.lv || 1, mo = b.molt || 0; const lm = 1 + .085 * (lv - 1), mm = 1 + .12 * mo;
  const setB = ST && ST.sets[s.gk] ? 1.05 : 1;
  const leg = s.r === 4 ? 1.1 : 1;
  return { hp: Math.round(base.hp * lm * mm * leg * setB), atk: Math.round(base.atk * lm * mm * leg * setB), spd: Math.round(base.spd * (1 + .012 * (lv - 1)) * (1 + .04 * mo)) };
}
function power(b) { const s = bugStats(b); return Math.round(s.hp / 4 + s.atk * 1.6 + s.spd) }
const FEED_R = [1, 1.2, 1.45, 1.75, 2.1];
function feedCost(b) { const s = sp(b.sp); return Math.ceil(5 * Math.pow(b.lv, 1.5) * FEED_R[s.r]) }
function feedFood(b) { return N.DIET_FOOD[sp(b.sp).diet] }
function canFeed(b) { return b.lv < maxLevel(b) && !training(b.uid) }
function feed(b) {
  if (!canFeed(b)) return "max";
  const f = feedFood(b), c = feedCost(b);
  if (ST.food[f] < c) return "food";
  settleHab(b.hab); ST.food[f] -= c; b.fp++;
  addXP(Math.ceil(c / 3)); inc("feed");
  if (b.fp >= 4) { b.fp = 0; b.lv++; emit("bugLevel", b); if (b.lv === 4) emit("toast", spName(b.sp) + " can now breed!", "💞"); if (b.lv === 7) emit("toast", spName(b.sp) + " learned " + N.moveSet(sp(b.sp))[2].n + "!", "⚡") }
  emit("res"); emit("bugs"); return "ok";
}
function sellPrice(b) { const s = sp(b.sp); return Math.round(RAR[s.r].sell * (1 + b.lv * .2)) }
function sellBug(b) {
  if (ST.bugs.length <= 1) return false;
  settleHab(b.hab); ST.bugs = ST.bugs.filter(x => x !== b); ST.team = ST.team.filter(u => u !== b.uid);
  for (const bd of ST.builds) if (bd.jobs) bd.jobs = bd.jobs.filter(j => j.bug !== b.uid && j.a !== b.uid && j.b !== b.uid);
  add("coins", sellPrice(b)); emit("bugs"); return true;
}

/* ---------------- buildings and habitats ---------------- */
const bld = u => ST.builds.find(b => b.uid === u);
const habsOf = () => ST.builds.filter(b => b.k === "habitat");
function habBugs(h) { return ST.bugs.filter(b => b.hab === h.uid) }
function habCap(h) { return HAB.cap[h.lv - 1] }
function stationLv() { const s = ST.builds.find(b => b.k === "station"); return s ? s.lv : 1 }
function habStore(h) { return Math.round(HAB.store[h.lv - 1] * (1 + .1 * (stationLv() - 1))) }
const CPM = [3, 5.5, 10, 18, 34];
function bugRate(b, h) {
  const s = sp(b.sp); let r = CPM[s.r] * (1 + .14 * (b.lv - 1)) * (1 + .1 * b.molt) * N.TYPE_MULT[s.types.length];
  if (ST.sets[s.gk]) r *= 1.1;
  return r;
}
function habRate(h) {
  const bugs = habBugs(h); if (!bugs.length) return 0;
  let tot = 0; for (const b of bugs) tot += bugRate(b, h);
  const cb = colonyBonus(bugs); tot *= 1 + cb.pct / 100;
  tot *= 1 + (wxCoin(h.el) + decoBonus(h.el)) / 100;
  return tot; // coins per minute
}
function colonyBonus(bugs) {
  const fam = {}, ord = {}; for (const b of bugs) { const s = sp(b.sp); fam[s.f] = (fam[s.f] || 0) + 1; ord[s.o] = (ord[s.o] || 0) + 1 }
  let pct = 0; const why = [];
  for (const [f, n] of Object.entries(fam)) if (n >= 2) { pct += 10 * (n - 1); why.push(n + " from the same family (" + f + ")") }
  for (const [o, n] of Object.entries(ord)) if (n >= 2 && !Object.entries(fam).some(([f, m]) => m === n && sp(bugs.find(b => sp(b.sp).f === f).sp).o === o)) { pct += 5 * (n - 1); why.push(n + " from the same order (" + o + ")") }
  return { pct, why };
}
function decoBonus(el) { let p = 0; for (const b of ST.builds) if (b.k === "deco") { const d = N.DECO[b.d]; if (d && d.bonus && (d.bonus.el === el || d.bonus.el === "all")) p += d.bonus.pct } return Math.min(p, 40) }
function habAmount(h) { const t = now(); return Math.min(habStore(h), (h.store || 0) + habRate(h) * (t - (h.t || t)) / 60000) }
function settleHab(u) { const h = typeof u === "string" ? bld(u) : u; if (!h || h.k !== "habitat") return; h.store = habAmount(h); h.t = now() }
function settleAll() { for (const h of habsOf()) settleHab(h) }
function collectHab(h) {
  const v = Math.floor(habAmount(h)); if (v < 1) return 0;
  h.store = habAmount(h) - v; h.t = now(); add("coins", v); inc("collect"); inc("coins", v); addXP(Math.max(1, Math.round(v / 40)));
  // a seedling can sprout in the habitat
  const seedCh = .05 * (1 + wxFx("seed") / 100) * Math.min(1, habBugs(h).length / 2);
  const extra = {};
  if (Math.random() < seedCh) { const cats = Object.entries(N.PLANT_HAB_EL).filter(([c, els]) => els.includes(h.el)).map(([c]) => c); const p = randomSeed(Math.min(3, Math.floor(ST.lv / 8)), pick(cats.length ? cats : ["O"])); ST.seeds[p.id] = (ST.seeds[p.id] || 0) + 1; extra.seed = p.id; emit("toast", "A " + p.n + " seedling sprouted in your " + EL[h.el].hab + "! Seed added.", "🌱") }
  if (wxFx("amber") && Math.random() < .12) { add("amber", 1); extra.amber = 1 }
  const ev = activeEvent(); if (ev && ev.k === "frost" && curWx().k === "snow" && Math.random() < .5) { evState(ev).pts += 2; extra.tokens = 2 }
  emit("collect", h, v, extra); return v;
}
function canPlaceBug(b, h) { return sp(b.sp).types.includes(h.el) && habBugs(h).filter(x => x !== b).length < habCap(h) }
function placeBug(b, h) {
  if (!canPlaceBug(b, h)) return false; settleHab(b.hab); settleHab(h); b.hab = h.uid; emit("bugs"); return true;
}
function unplaceBug(b) { settleHab(b.hab); b.hab = null; emit("bugs") }
function homeless() { return ST.bugs.filter(b => !b.hab) }
function habUpCost(h) { return Math.round(N.HAB_COST[h.el] * HAB.upMul[h.lv]) }

/* land grid: square of side 14 + 4 per expansion, centered at 0 */
const LAND = [0, 4000, 15000, 50000, 150000, 400000, 1000000, 2500000];
const LAND_LV = [1, 5, 9, 14, 19, 25, 32, 40];
const landSize = () => 16 + ST.land * 4;
function landCost() { return ST.land + 1 < LAND.length ? { coins: LAND[ST.land + 1], lv: LAND_LV[ST.land + 1] } : null }
function buyLand() { const c = landCost(); if (!c || ST.lv < c.lv || !spend({ coins: c.coins })) return false; ST.land++; emit("land"); save(); return true }
function fpOf(b) { return b.k === "habitat" ? 3 : b.k === "deco" ? (N.DECO[b.d] || {}).fp || 1 : BLD[b.k].fp }
function occupied(x, z, fp, ignore) {
  const half = landSize() / 2;
  if (x < -half || z < -half || x + fp > half || z + fp > half) return true;
  for (const b of ST.builds) { if (b === ignore) continue; const f = fpOf(b); if (x < b.x + f && x + fp > b.x && z < b.z + f && z + fp > b.z) return true }
  return false;
}
function findSpot(fp) {
  const half = landSize() / 2;
  for (let r = 0; r < half; r++) for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { if (Math.max(Math.abs(x), Math.abs(z)) !== r) continue; const X = x - Math.floor(fp / 2), Z = z - Math.floor(fp / 2); if (!occupied(X, Z, fp)) return [X, Z] }
  return null;
}
function countB(k, el) { return ST.builds.filter(b => b.k === k && (!el || b.el === el)).length }
function buildCost(k, el, d) {
  if (k === "habitat") { const n = countB("habitat", el); return { coins: Math.round(N.HAB_COST[el] * (1 + n * .6)) } }
  if (k === "deco") return { coins: N.DECO[d].cost };
  const B = BLD[k]; if (B.farm) return { coins: Math.round(B.cost * Math.pow(2.2, countB(k))) };
  if (k === "barrel") return { coins: Math.round(B.cost * Math.pow(3, countB(k))) };
  return { coins: B.cost };
}
function buildLimit(k, el) {
  if (k === "habitat") return N.HAB_MAX(ST.lv);
  const B = BLD[k]; if (B.unique) return 1; if (B.farm) return N.FARM_MAX(ST.lv); if (B.max) return B.max[Math.min(B.max.length - 1, Math.floor(ST.lv / 5))]; return 99;
}
function buildLock(k, el, d) {
  if (k === "habitat") { if (ST.lv < EL[el].lv) return "Reach level " + EL[el].lv; if (countB("habitat") >= buildLimit(k)) return "Habitat limit reached (more at higher levels)"; return null }
  if (k === "deco") { const D = N.DECO[d]; if (D.ev) return (ST.deco[d] || 0) > 0 ? null : "Event reward"; if (ST.lv < D.lv) return "Reach level " + D.lv; return null }
  const B = BLD[k]; if (B.lv && ST.lv < B.lv) return "Reach level " + B.lv; if (countB(k) >= buildLimit(k)) return B.unique ? "Already built" : "Limit reached (more at higher levels)"; return null;
}
function build(k, x, z, opt) {
  opt = opt || {};
  const b = { uid: uid("d"), k, x, z, lv: 1, rot: 0, t: now() };
  if (k === "habitat") { b.el = opt.el; b.store = 0 }
  if (k === "deco") { b.d = opt.d; if (N.DECO[opt.d].ev) ST.deco[opt.d]--; }
  if (BLD[k] && BLD[k].farm) { b.food = BLD[k].food; b.job = null }
  if (["hatchery", "nursery", "breeding", "training"].includes(k)) b.jobs = [];
  ST.builds.push(b); emit("build", b); return b;
}
function buy(k, x, z, opt) {
  opt = opt || {};
  if (buildLock(k, opt.el, opt.d)) return null;
  const cost = buildCost(k, opt.el, opt.d); if (!spend(cost)) return null;
  const b = build(k, x, z, opt); addXP(Math.max(5, Math.round((cost.coins || 0) / 60))); if (k === "habitat") inc("habitats"); save(); return b;
}
function moveBuild(b, x, z) { if (occupied(x, z, fpOf(b), b)) return false; b.x = x; b.z = z; emit("move", b); save(); return true }
function upCost(b) {
  if (b.k === "habitat") return b.lv < HAB.cap.length ? { coins: habUpCost(b) } : null;
  const B = BLD[b.k]; if (!B) return null;
  if (B.farm) return b.lv < 5 ? { coins: N.FARM_UP[b.lv] * (B.food === "prey" || B.food === "compost" ? 2 : 1) } : null;
  if (B.up && b.lv < B.up.length) return { coins: B.up[b.lv] };
  return null;
}
function upLock(b) { const lvReq = b.k === "station" ? [0, 4, 10, 18, 26][b.lv] : b.lv * 4; return ST.lv < lvReq ? "Reach level " + lvReq : null }
function upgrade(b) {
  const c = upCost(b); if (!c || upLock(b)) return false; if (b.k === "habitat") settleHab(b); if (!spend(c)) return false;
  b.lv++; addXP(Math.round((c.coins || 0) / 80)); emit("upgrade", b); save(); return true;
}
function sellBuild(b) {
  if (BLD[b.k] && BLD[b.k].unique && ["station", "hatchery", "arena"].includes(b.k)) return false;
  if (b.k === "habitat" && habBugs(b).length) return false;
  if (b.jobs && b.jobs.length) return false;
  if (b.k === "deco" && N.DECO[b.d].ev) ST.deco[b.d] = (ST.deco[b.d] || 0) + 1; else add("coins", Math.round((buildCost(b.k, b.el, b.d).coins || 0) * .3));
  ST.builds = ST.builds.filter(x => x !== b); emit("remove", b); save(); return true;
}

/* ---------------- farms ---------------- */
function cropList(b) { return N.CROPS[b.food].map((c, i) => ({ i, n: c[0], t: Math.round(c[1] * (1 - wxFx("food") / 100 * .5)), y: Math.round(c[2] * (1 + .25 * (b.lv - 1))), cost: c[3], lock: i > 0 && ST.lv < [1, 1, 3, 6, 10][i] ? [1, 1, 3, 6, 10][i] : 0 })) }
function startCrop(b, i) {
  if (b.job) return false; const c = cropList(b)[i]; if (c.lock || !spend({ coins: c.cost })) return false;
  const speed = 1 - Math.min(.5, wxFx("food") / 100); b.job = { i, start: now(), end: now() + c.t * 1000 * speed, y: c.y }; emit("job", b); save(); return true;
}
function cropReady(b) { return b.job && now() >= b.job.end }
function harvest(b) { if (!cropReady(b)) return 0; const y = b.job.y; add(b.food, y); b.job = null; inc("harvest"); addXP(Math.max(1, Math.round(y / 20))); emit("job", b); save(); return y }

/* ---------------- barrel ---------------- */
function barrelAmt(b) { const B = BLD.barrel; return Math.min(B.cap[b.lv - 1], (b.store || 0) + B.prod[b.lv - 1] * (now() - b.t) / 3600000 * (curWx().rain ? 2 : 1)) }
function collectBarrel(b) { const v = Math.floor(barrelAmt(b)); if (v < 1) return 0; b.store = barrelAmt(b) - v; b.t = now(); add("water", v); save(); return v }

/* ---------------- eggs and hatchery ---------------- */
const hatchery = () => ST.builds.find(b => b.k === "hatchery");
function nestSlots() { const h = hatchery(); return h ? BLD.hatchery.slots[h.lv - 1] : 0 }
function hatchSecs(key) { const s = sp(key); return Math.max(5, Math.round(RAR[s.r].egg * (1 - Math.min(.6, wxFx("hatch") / 100)) * (ST.tut >= 0 && ST.tut < 12 && s.r === 0 ? .15 : 1))) }
function incubate(e) {
  const h = hatchery(); if (!h || h.jobs.length >= nestSlots()) return false;
  ST.eggs = ST.eggs.filter(x => x !== e); h.jobs.push({ sp: e.sp, start: now(), end: now() + hatchSecs(e.sp) * 1000, src: e.src }); emit("job", h); save(); return true;
}
function hatchJob(j) {
  const h = hatchery(); if (!h || now() < j.end) return null;
  h.jobs = h.jobs.filter(x => x !== j); const b = newBug(j.sp); inc("hatch"); addXP([15, 45, 150, 500, 1600][sp(j.sp).r]);
  if (!ST.owned[j.sp] || ST.owned[j.sp] === 1) emit("newSpecies", b); emit("job", h); save(); return b;
}
function speedCost(secLeft) { return Math.max(1, Math.ceil(secLeft / 900)) }
function speedUp(b, j) { const left = (j.end - now()) / 1000; if (left <= 0) return true; if (!spend({ amber: speedCost(left) })) return false; j.end = now(); emit("job", b); save(); return true }

/* ---------------- breeding ---------------- */
const BREED_LV = 4;
const breeder = () => ST.builds.find(b => b.k === "breeding");
function breedPool(a, b) {
  const sa = sp(a.sp), sb = sp(b.sp), ta = sa.types, tb = sb.types, U = [...new Set(ta.concat(tb))];
  const adv = sa.r >= 2 && sb.r >= 2, mid = sa.r >= 1 || sb.r >= 1;
  const out = [];
  for (const s of N.BUGS) {
    if (!s.types.every(t => U.includes(t))) continue;
    if (N.bugLevelReq(s) > ST.lv + 1) continue;
    const avgR = (sa.r + sb.r) / 2;
    let w = [100, 36, 12, 3.5, 1.1][s.r] * Math.pow(1 + .38 * avgR, s.r) / (s.r === 0 ? 1 + avgR * .6 : 1);
    if (s.types.length > 1 && s.types.some(t => !ta.includes(t)) && s.types.some(t => !tb.includes(t))) w *= 1.3;
    if (s.r === 4 && !adv) continue; if (s.r === 3 && !mid) w *= .25;
    if (s.types.length >= 3 && !adv) w *= .3;
    if (s.r >= 2) w *= 1 + wxFx("breedRare") / 100 + (activeEvent() && activeEvent().k === "love" ? .5 : 0);
    if (s.r === 4) w *= 1 + wxFx("breedLegend") / 100;
    if (s.id === sa.id || s.id === sb.id) w *= 2.5;
    out.push([s, w]);
  }
  return out;
}
function breedOdds(a, b) {
  const pool = breedPool(a, b); const tot = pool.reduce((x, y) => x + y[1], 0); const byR = [0, 0, 0, 0, 0];
  for (const [s, w] of pool) byR[s.r] += w / tot;
  return { pool: pool.sort((x, y) => y[1] - x[1]).map(([s, w]) => ({ s, p: w / tot })), byR };
}
function canBreed(a, b) {
  if (!a || !b || a === b) return "Pick two different bugs.";
  if (a.lv < BREED_LV || b.lv < BREED_LV) return "Both bugs must be level " + BREED_LV + " or higher.";
  const br = breeder(); if (!br) return "Build a Breeding Grove first.";
  if (br.jobs.length >= BLD.breeding.slots[br.lv - 1]) return "The Breeding Grove is busy.";
  if (br.jobs.some(j => j.a === a.uid || j.b === a.uid || j.a === b.uid || j.b === b.uid)) return "One of these bugs is already breeding.";
  if (!breedPool(a, b).length) return "These two can't produce an egg together.";
  return null;
}
function startBreed(a, b) {
  if (canBreed(a, b)) return false; const br = breeder();
  const s = wpick(breedPool(a, b), x => x[1])[0];
  const t = Math.round(hatchSecs(s.id) * .6 * (activeEvent() && activeEvent().k === "love" ? .5 : 1));
  br.jobs.push({ a: a.uid, b: b.uid, sp: s.id, start: now(), end: now() + t * 1000 }); inc("breed"); addXP(20); emit("job", br); save(); return true;
}
function collectBreed(j) {
  const br = breeder(); if (now() < j.end) return null; br.jobs = br.jobs.filter(x => x !== j);
  const e = giveEgg(j.sp, "breed"); emit("job", br); save(); return e;
}

/* ---------------- plants ---------------- */
const nursery = () => ST.builds.find(b => b.k === "nursery");
const plantSpec = id => { const holiday = String(id)[0] === "h"; const p = PI[holiday ? +String(id).slice(1) : id]; return holiday ? Object.assign({}, p, { holiday: 1, n: "Holiday " + p.n }) : p };
function plotSlots() { const n = nursery(); return n ? BLD.nursery.slots[n.lv - 1] : 0 }
function plantSeed(id) {
  const n = nursery(); if (!n || n.jobs.length >= plotSlots() || !(ST.seeds[id] > 0)) return false;
  ST.seeds[id]--; if (!ST.seeds[id]) delete ST.seeds[id];
  const p = plantSpec(id); const t = PRAR[p.r].grow * (1 - Math.min(.5, wxFx("food") / 100)) * (curWx().rain ? .75 : 1);
  n.jobs.push({ id, start: now(), end: now() + t * 1000 }); emit("job", n); save(); return true;
}
function harvestPlant(j) {
  const n = nursery(); if (now() < j.end) return null; n.jobs = n.jobs.filter(x => x !== j);
  const dupe = ST.plants.find(p => String(p.id) === String(j.id)); inc("grow"); addXP([10, 30, 90, 250][plantSpec(j.id).r]);
  if (dupe) { if (dupe.lv < plantMax(dupe)) dupe.lv++; else add("water", 50); emit("job", n); emit("plants"); save(); return { dupe } }
  const p = { uid: uid("p"), id: j.id, lv: 1 }; ST.plants.push(p); if (!ST.teamPlant) ST.teamPlant = p.uid; inc("plants"); emit("job", n); emit("plants"); save(); return { p };
}
const plantMax = p => [10, 12, 15, 20][plantSpec(p.id).r];
function plantUpCost(p) { const r = plantSpec(p.id).r; return { water: Math.round(15 * Math.pow(p.lv, 1.35) * (1 + r * .5)), coins: Math.round(150 * Math.pow(p.lv, 1.6) * (1 + r)) } }
function upgradePlant(p) { if (p.lv >= plantMax(p)) return false; if (!spend(plantUpCost(p))) return false; p.lv++; inc("plantUp"); addXP(10 * p.lv); emit("plants"); save(); return true }

/* ---------------- training and molting ---------------- */
const trainer = () => ST.builds.find(b => b.k === "training");
function training(u) { const t = trainer(); return t && t.jobs.find(j => j.bug === u) }
const MOLT_SHELLS = [3, 10, 30, 80];
function trainCost(b) { return { coins: Math.round(120 * Math.pow(b.lv, 1.7) * FEED_R[sp(b.sp).r]) } }
function trainSecs(b) { return Math.round(90 * Math.pow(b.lv, 1.35)) }
function moltCost(b) { return { shells: MOLT_SHELLS[b.molt], coins: Math.round(5000 * Math.pow(3, b.molt) * FEED_R[sp(b.sp).r]) } }
function canMolt(b) { return b.molt < 3 + (sp(b.sp).r === 4 ? 1 : 0) && b.lv >= maxLevel(b) && b.molt < 4 }
function startTrain(b, kind) {
  const t = trainer(); if (!t || t.jobs.length >= BLD.training.slots[t.lv - 1] || training(b.uid)) return false;
  if (kind === "level") { if (b.lv >= maxLevel(b) || !spend(trainCost(b))) return false; t.jobs.push({ bug: b.uid, kind, start: now(), end: now() + trainSecs(b) * 1000 }) }
  else { if (!canMolt(b) || !spend(moltCost(b))) return false; t.jobs.push({ bug: b.uid, kind: "molt", start: now(), end: now() + (1 + b.molt) * 3600 * 1000 }) }
  inc("train"); emit("job", t); save(); return true;
}
function finishTrain(j) {
  const t = trainer(); if (now() < j.end) return null; t.jobs = t.jobs.filter(x => x !== j); const b = bugBy(j.bug); if (!b) return null;
  if (j.kind === "level") { b.lv++; b.fp = 0 } else { b.molt++; inc("molt"); addXP(300 * b.molt) }
  emit("bugLevel", b); emit("job", t); emit("bugs"); save(); return b;
}

/* ---------------- weather ---------------- */
function wxAt(ts) {
  const slot = Math.floor(ts / N.WX_PERIOD); const r = rng(slot * 2654435761 % 4294967295 + 17);
  const ev = activeEvent(ts);
  const list = Object.entries(WX).map(([k, w]) => Object.assign({ k }, w));
  const w = wpick(list, x => x.season ? (ev && ev.k === x.season ? 9 : 0) : x.k === "superbloom" && ev && ev.k === "bloom" ? 8 : x.k === "storm" && ev && ev.k === "monsoon" ? 12 : x.w, r);
  return Object.assign({ start: slot * N.WX_PERIOD, end: (slot + 1) * N.WX_PERIOD }, w);
}
let _wx = null;
function curWx() { const t = now(); const F = window.NIC && window.NIC._wxForce; if (F && WX[F]) return Object.assign({ start: t - 1000, end: t + 60000, k: F }, WX[F]); if (!_wx || t >= _wx.end) { const prev = _wx; _wx = wxAt(t); if (prev && prev.k !== _wx.k) emit("weather", _wx); if (_wx.rare && ST && !ST.wxSeen[_wx.start]) { ST.wxSeen = { [_wx.start]: 1 }; inc("rareWx") } } return _wx }
function nextWx() { return wxAt(curWx().end + 1) }
function wsBoost() { const w = ST.builds.find(b => b.k === "weather"); return w && w.lv >= 3 ? 1.25 : 1 }
function wxFx(kind) { const f = curWx().fx || {}; const v = f[kind]; return typeof v === "number" ? v * wsBoost() : 0 }
function wxCoin(el) { const f = curWx().fx || {}; return ((f.coin && f.coin[el]) || 0) * wsBoost() + (f.all || 0) * wsBoost() }
function wxBattle(el) { const f = curWx().fx || {}; return (((f.battle && f.battle[el]) || 0) + ((f.battle && f.battle.all) || 0)) * wsBoost() }

/* ---------------- events ---------------- */
function evRange(ev, ts) {
  const d = new Date(ts || now()); let y = d.getFullYear();
  const mk = (yy, md, end) => new Date(yy, md[0] - 1, md[1], end ? 23 : 0, end ? 59 : 0, end ? 59 : 0).getTime();
  let s = mk(y, ev.start), e = mk(ev.end[0] < ev.start[0] ? y + 1 : y, ev.end, 1);
  if (ev.end[0] < ev.start[0] && d.getMonth() + 1 <= ev.end[0]) { s = mk(y - 1, ev.start); e = mk(y, ev.end, 1) }
  if (e < d.getTime()) { s = mk(y + 1, ev.start); e = mk(ev.end[0] < ev.start[0] ? y + 2 : y + 1, ev.end, 1) }
  return { s, e };
}
function activeEvent(ts) { const t = ts || now(); return EVENTS.find(ev => { const r = evRange(ev, t); return t >= r.s && t <= r.e && ev.track }) || null }
function upcomingEvents() { const t = now(); return EVENTS.map(ev => Object.assign({ ev }, evRange(ev, t))).sort((a, b) => a.s - b.s) }
function evState(ev) { const k = ev.k + new Date(evRange(ev).s).getFullYear(); return ST.ev[k] || (ST.ev[k] = { pts: 0, claimed: 0, tasks: [], taskClaim: [], bossBeat: 0, bossDay: "" }) }
function evTokens(n) { const ev = activeEvent(); if (!ev) return 0; const m = 1 + wxFx("token") / 100; const v = Math.round(n * m); evState(ev).pts += v; emit("res"); return v }
function claimEvTask(ev, i) { const es = evState(ev); const st = es.tasks[i]; if (!st || !st.done || es.taskClaim[i]) return 0; es.taskClaim[i] = 1; const v = evTokens(ev.tasks[i][3]); save(); return v }
function claimEvTrack(ev) {
  const es = evState(ev); const out = [];
  while (es.claimed < ev.track.length && es.pts >= ev.track[es.claimed][0]) { const r = ev.track[es.claimed][1]; out.push(grant(r, "event")); es.claimed++ }
  save(); return out;
}
/* daily event task reset: event tasks repeat every day */
function rollEvTasks() { const ev = activeEvent(); if (!ev) return; const es = evState(ev); const dk = dayKey(); if (es.taskDay !== dk) { es.taskDay = dk; es.tasks = []; es.taskClaim = [] } }

/* ---------------- island event (weekly mini-game) ---------------- */
function isleEvent() { const w = Math.floor(dayNum() / 7); return Object.assign({ idx: w % N.ISLAND_EV.length, week: w }, N.ISLAND_EV[w % N.ISLAND_EV.length]) }
function isleRewards() {
  const ie = isleEvent(); const r = rng(ie.week * 977 + 3);
  const rareBugs = N.BUGS.filter(b => b.r === 3 && b.types.length >= 2); const legend = N.BUGS.filter(b => b.r === 4);
  const plantsR = N.PLANTS.filter(p => p.r >= 2);
  return [[100, { coins: 3000 }], [250, { egg: pick(rareBugs, r).id }], [450, { amber: 15 }], [700, { seed: pick(plantsR, r).id }], [1000, { shells: 6 }], [1400, { egg: pick(legend, r).id }]];
}
function islePlays() { const s = ST.isle; const ie = isleEvent(); if (s.week !== String(ie.week)) { s.week = String(ie.week); s.pts = 0; s.claimed = 0; s.plays = 3; s.playAt = now() } const regen = 2 * 3600000; while (s.plays < 3 && now() - s.playAt >= regen) { s.plays++; s.playAt += regen } if (s.plays >= 3) s.playAt = now(); return s.plays }
function isleScore(pts) { const s = ST.isle; s.pts += pts; s.best = Math.max(s.best || 0, pts); inc("mini"); const ev = activeEvent(); if (ev) evTokens(Math.round(pts / 25)); const out = []; const R = isleRewards(); while (s.claimed < R.length && s.pts >= R[s.claimed][0]) { out.push(grant(R[s.claimed][1], "island")); s.claimed++ } save(); return out }

/* ---------------- titans ---------------- */
function titanToday() { const d = dayNum(); if (ST.titans.day !== d) { ST.titans.day = d; ST.titans.tries = 3 } return Object.assign({ idx: d % N.TITANS.length, endsIn: (Math.floor(now() / DAY) + 1) * DAY - now() }, N.TITANS[d % N.TITANS.length]) }

/* ---------------- login calendar ---------------- */
const LOGIN = [{ coins: 500 }, { food: 300 }, { amber: 3 }, { water: 60 }, { egg: "r1" }, { amber: 6 }, { egg: "r2", shells: 2 }];
function loginState() { const dk = dayKey(); const L = ST.login; if (L.last !== dk) { const y = dayKey(now() - DAY); L.streak = L.last === y ? (L.streak % 7) + 1 : 1; L.last = dk } return { day: L.streak, claimed: L.claimedDay === dk } }
function claimLogin() { const s = loginState(); if (s.claimed) return null; ST.login.claimedDay = dayKey(); const r = LOGIN[s.day - 1]; grant(r, "gift"); save(); return r }

/* ---------------- wild sightings ---------------- */
function tickSightings() {
  const t = now(); if (t < ST.sightNext || ST.sightings.length >= 3 || ST.tut >= 0) return null;
  const mult = 1 + wxFx("sightings") / 100; ST.sightNext = t + (90 + Math.random() * 150) * 1000 / mult;
  const half = landSize() / 2 - 1; const pool = N.BUGS.filter(b => b.r <= 1);
  const s = { id: uid("s"), sp: pick(pool).id, x: (Math.random() * 2 - 1) * half, z: (Math.random() * 2 - 1) * half, t };
  ST.sightings.push(s); emit("sighting", s); return s;
}
function tapSighting(id) {
  const s = ST.sightings.find(x => x.id === id); if (!s) return null; ST.sightings = ST.sightings.filter(x => x !== s); inc("sighting"); ST.seen[s.sp] = 1;
  const r = Math.random(); let rew;
  if (r < .45) rew = { coins: 80 + ST.lv * 25 }; else if (r < .7) rew = { food: 60 + ST.lv * 15 }; else if (r < .82) rew = { seedR: 1 }; else if (r < .9) rew = { water: 20 }; else if (r < .96) rew = { amber: 1 }; else rew = { egg: s.sp };
  const got = grant(rew, "sighting"); addXP(5); const ev = activeEvent(); if (ev) evTokens(2); save(); return { s, rew, got };
}

/* ---------------- team ---------------- */
function teamBugs() { return ST.team.map(bugBy).filter(Boolean) }
function teamPlant() { return ST.plants.find(p => p.uid === ST.teamPlant) || null }
function teamSynergy(bugs) {
  const fam = {}, ord = {}; for (const b of bugs) { const s = sp(b.sp); fam[s.f] = (fam[s.f] || 0) + 1; ord[s.o] = (ord[s.o] || 0) + 1 }
  const out = []; let hp = 0, atk = 0;
  if (Object.values(fam).some(n => n >= 3)) { atk += 10; out.push("Family pack: +10% attack") } else if (Object.values(fam).some(n => n >= 2)) { atk += 5; out.push("Family pair: +5% attack") }
  if (Object.values(ord).some(n => n >= 3)) { hp += 8; out.push("Order trio: +8% HP") } else if (Object.values(ord).some(n => n >= 2)) { hp += 4; out.push("Order pair: +4% HP") }
  const els = new Set(); for (const b of bugs) for (const t of sp(b.sp).types) els.add(t); if (els.size >= 6) { out.push("Wide range: +5% speed"); }
  return { hp, atk, spd: els.size >= 6 ? 5 : 0, out };
}
function autoTeam() { const sorted = ST.bugs.slice().sort((a, b) => power(b) - power(a)); ST.team = sorted.slice(0, 3).map(b => b.uid); if (!ST.teamPlant && ST.plants[0]) ST.teamPlant = ST.plants[0].uid; save() }
function teamPower() { const t = teamBugs(); return t.reduce((a, b) => a + power(b), 0) }
function leagueOf(tr) { let i = 0; N.LEAGUES.forEach((l, j) => { if (tr >= l.t) i = j }); return i }

/* ---------------- tick (offline and live progress) ---------------- */
function tick() {
  curWx(); rollCh(); rollEvTasks(); tickSightings();
  for (const s of ST.sightings.slice()) if (now() - s.t > 10 * 60000) { ST.sightings = ST.sightings.filter(x => x !== s); emit("sightGone", s) }
}

window.NIC = {
  on, emit, uid, rng, pick, wpick, fmt, fmtT: fmtTime, dayKey, weekKey, dayNum, now, DAY,
  get ST() { return ST }, load, save, reset, fresh,
  sp, spName, modelKey, can, spend, add, addXP, xpNeed, inc, rollCh, claimCh, grant, randomEggKey, randomSeed, giveEgg,
  bugBy, newBug, speciesOwned, maxLevel, bugStats, power, feedCost, feedFood, canFeed, feed, sellPrice, sellBug, checkSet,
  bld, habsOf, habBugs, habCap, habStore, habRate, bugRate, colonyBonus, decoBonus, habAmount, settleHab, settleAll, collectHab, canPlaceBug, placeBug, unplaceBug, homeless, habUpCost,
  LAND, LAND_LV, landSize, landCost, buyLand, fpOf, occupied, findSpot, countB, buildCost, buildLimit, buildLock, build, buy, moveBuild, upCost, upLock, upgrade, sellBuild,
  cropList, startCrop, cropReady, harvest, barrelAmt, collectBarrel,
  hatchery, nestSlots, hatchSecs, incubate, hatchJob, speedCost, speedUp,
  BREED_LV, breeder, breedPool, breedOdds, canBreed, startBreed, collectBreed,
  nursery, plantSpec, plotSlots, plantSeed, harvestPlant, plantMax, plantUpCost, upgradePlant,
  trainer, training, trainCost, trainSecs, moltCost, canMolt, startTrain, finishTrain, MOLT_SHELLS,
  wxAt, curWx, nextWx, wxFx, wxCoin, wxBattle, wsBoost,
  evRange, activeEvent, upcomingEvents, evState, evTokens, claimEvTask, claimEvTrack, rollEvTasks,
  isleEvent, isleRewards, islePlays, isleScore, titanToday, LOGIN, loginState, claimLogin, tickSightings, tapSighting,
  teamBugs, teamPlant, teamSynergy, autoTeam, teamPower, leagueOf, tick, stationLv,
};
})();
