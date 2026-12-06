/* Native Isle: interface part 1. HUD, sheets, building menus, habitats, farms, hatchery, breeding, nursery, training, bugs, team, collection book, shop and placement. */
(function () {
"use strict";
const NI = window.NI, C = window.NIC, S = window.NIS, IS = window.NIIsland, T = window.THREE;
const U = {}; window.NIU = U;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmt = C.fmt, fmtT = C.fmtT;
const EL = NI.EL, RAR = NI.RAR;
const ST = () => C.ST;
U.$ = $; U.$$ = $$; U.esc = esc;
/* ---------- small pieces ---------- */
const elChip = (t, big) => { const e = EL[t]; return `<i class="elc${big ? " big" : ""}" style="--c:${e.c}" title="${e.n}">${e.ic}</i>` };
const rarTag = r => `<span class="rtag rar${r}" style="--c:${RAR[r].c}">${RAR[r].n}</span>`;
const prarTag = r => `<span class="rtag" style="--c:${NI.PRAR[r].c}">${NI.PRAR[r].n}</span>`;
const cur = (k, v) => `<span class="cur">${({ coins: "🪙", amber: "🟠", water: "💧", shells: "🐚", nectar: "🍯", greens: "🌿", prey: "🦗", compost: "🍂" })[k] || ""}${fmt(v)}</span>`;
const costHtml = c => Object.entries(c).filter(([k, v]) => v && k !== "lv").map(([k, v]) => cur(k, v)).join(" ");
const typesHtml = s => `<span class="tpills">${s.types.map(t => `<span class="tpill" style="--c:${EL[t].c}"><i>${EL[t].ic}</i>${EL[t].n}</span>`).join("")}</span>`;
U.elChip = elChip; U.rarTag = rarTag; U.prarTag = prarTag; U.cur = cur; U.costHtml = costHtml;
function bugCard(b, extra) { const s = C.sp(b.sp); return `<button class="bcard r${s.r}" data-bug="${b.uid}"><span class="rbadge" style="--c:${RAR[s.r].c}">${RAR[s.r].n}</span>${S.img("bug", b.sp, 80)}<b>${esc(C.spName(b.sp))}</b><span class="bl">Lv ${b.lv}${b.molt ? ` <em class="molt">${"✦".repeat(b.molt)}</em>` : ""}</span><span class="bt">${typesHtml(s)}</span>${extra || ""}</button>` }
U.bugCard = bugCard;
/* ---------- toasts and sound ---------- */
let AC = null;
function sfx(k) {
  if (!ST() || !ST().settings.sound) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)() } catch (e) { return }
  const t = AC.currentTime; const P = { tap: [[660, .05]], coin: [[988, .06], [1319, .09]], hit: [[180, .08, "square"]], crit: [[140, .12, "sawtooth"], [90, .1, "square"]], buff: [[523, .07], [659, .07], [784, .1]], faint: [[300, .12], [200, .18]], win: [[523, .1], [659, .1], [784, .1], [1047, .25]], lose: [[392, .15], [330, .15], [262, .3]], hatch: [[784, .08], [988, .08], [1175, .08], [1568, .2]], level: [[523, .08], [784, .08], [1047, .08], [1568, .25]], atk: [[420, .06, "triangle"]], miss: [[900, .05, "sine"]], build: [[330, .08], [440, .1]] }[k];
  if (!P) return; let o = 0; for (const [f, d, w] of P) { const os = AC.createOscillator(), g = AC.createGain(); os.type = w || "sine"; os.frequency.value = f; g.gain.setValueAtTime(.0001, t + o); g.gain.exponentialRampToValueAtTime(.12, t + o + .01); g.gain.exponentialRampToValueAtTime(.0001, t + o + d); os.connect(g).connect(AC.destination); os.start(t + o); os.stop(t + o + d + .02); o += d * .8 }
}
U.sfx = sfx; window.NIBattle.sfx = sfx;
function toast(msg, ic) { const d = document.createElement("div"); d.className = "toast"; d.innerHTML = `<span>${ic || "🌿"}</span><p>${msg}</p>`; $("#toasts").appendChild(d); setTimeout(() => d.classList.add("out"), 3200); setTimeout(() => d.remove(), 3700) }
U.toast = toast; C.on("toast", (m, ic) => toast(esc(m), ic));
function flyCoin(x, y, ic, n) { const tgt = $("#hCoins").getBoundingClientRect(); for (let i = 0; i < Math.min(8, n || 5); i++) { const d = document.createElement("div"); d.className = "flyc"; d.textContent = ic || "🪙"; d.style.left = x + "px"; d.style.top = y + "px"; document.body.appendChild(d); const dx = tgt.left + 12 - x + (Math.random() - .5) * 30, dy = tgt.top + 12 - y; d.animate([{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${dx * .3}px,${dy * .3 - 60}px) scale(1.2)`, offset: .3 }, { transform: `translate(${dx}px,${dy}px) scale(.6)` }], { duration: 700 + i * 60, easing: "ease-in" }).onfinish = () => d.remove() } }
U.flyCoin = flyCoin;
/* ---------- modal + sheet ---------- */
let sheetStack = [];
function sheet(title, render, opt) {
  opt = opt || {}; const el = $("#sheet"); el.classList.remove("hidden"); el.className = "sheet " + (opt.cls || ""); IS.pause(!!opt.pause);
  const s = { title, render, opt, tab: opt.tab || 0 }; if (opt.push) sheetStack.push(s); else sheetStack = [s]; drawSheet();
}
function drawSheet() {
  const s = sheetStack[sheetStack.length - 1]; if (!s) return closeSheet(); const el = $("#sheet");
  const out = s.render(s) || ""; const body = typeof out === "string" ? out : out.html;
  $("#sheetTitle").innerHTML = typeof s.title === "function" ? s.title() : s.title;
  $("#sheetBack").style.visibility = sheetStack.length > 1 ? "visible" : "hidden";
  const b = $("#sheetBody"); const sc = b.scrollTop; b.innerHTML = body; if (s.keepScroll) b.scrollTop = sc; s.keepScroll = false;
  if (out.wire) out.wire(b, s);
  $$("[data-bug]", b).forEach(x => { if (!x.onclick) x.onclick = () => bugSheet(x.dataset.bug) });
  $$("[data-tab]", b).forEach(x => x.onclick = () => { s.tab = +x.dataset.tab; drawSheet(); b.scrollTop = 0 });
  U.tutTick && U.tutTick();
}
function refreshSheet() { if (!$("#sheet").classList.contains("hidden") && sheetStack.length) { sheetStack[sheetStack.length - 1].keepScroll = true; drawSheet() } }
function closeSheet() { $("#sheet").classList.add("hidden"); sheetStack = []; IS.pause(false); viewerStop(); U.tutTick && U.tutTick() }
function backSheet() { viewerStop(); sheetStack.pop(); if (!sheetStack.length) closeSheet(); else drawSheet() }
U.sheet = sheet; U.refreshSheet = refreshSheet; U.closeSheet = closeSheet; U.drawSheet = drawSheet;
const tabs = (s, names) => `<div class="tabs">${names.map((n, i) => `<button data-tab="${i}" class="${s.tab === i ? "on" : ""}">${n}</button>`).join("")}</div>`;
U.tabs = tabs;
function modal(html, wire, cls) { const m = $("#modal"); m.className = "modal " + (cls || ""); m.innerHTML = `<div class="mbox">${html}</div>`; m.classList.remove("hidden"); $$("[data-mclose]", m).forEach(b => b.onclick = () => closeModal()); if (wire) wire(m); return m }
function closeModal() { $("#modal").classList.add("hidden"); $("#modal").innerHTML = ""; U.tutTick && U.tutTick() }
U.modal = modal; U.closeModal = closeModal;
function rewardsHtml(got) {
  return `<div class="rews">${got.map(([k, v]) => { if (k === "egg") return `<div class="rew">${S.img("egg", v, 64)}<b>${esc(C.spName(v))} egg</b>${rarTag(C.sp(v).r)}</div>`; if (k === "seed") { const p = C.plantSpec(v); return `<div class="rew">${S.img("plant", p.id, 64)}<b>${esc(p.n)} seed</b></div>` } if (k === "deco") { const d = NI.DECO[v]; return `<div class="rew"><span class="bigic">${d.ic}</span><b>${d.n}</b></div>` } if (k === "food") return `<div class="rew"><span class="bigic">🍽️</span><b>${fmt(v)} food</b></div>`; if (k === "tokens") return `<div class="rew"><span class="bigic">❄️</span><b>${fmt(v)}</b></div>`; return `<div class="rew"><span class="bigic">${({ coins: "🪙", amber: "🟠", water: "💧", shells: "🐚", nectar: "🍯", greens: "🌿", prey: "🦗", compost: "🍂" })[k]}</span><b>${fmt(v)}</b></div>` }).join("")}</div>`;
}
U.rewardsHtml = rewardsHtml;
function rewardModal(title, got, sub) { if (!got || !got.length) return; sfx("coin"); modal(`<h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ""}${rewardsHtml(got)}<button class="cta" data-mclose>Collect</button>`, null, "reward") }
U.rewardModal = rewardModal;
/* ---------- live 3D viewer for cards ---------- */
let VW = null;
function viewer(el, kind, key) {
  if (!VW) { const c = document.createElement("canvas"); const r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.outputColorSpace = T.SRGBColorSpace; const sc = new T.Scene(); NC3D.kit.lights(sc); const cam = new T.PerspectiveCamera(30, 1, .1, 50); VW = { c, r, sc, cam, M: null, raf: 0, sh: NC3D.kit.shadow() }; sc.add(VW.sh) }
  viewerStop(); const M = kind === "plant" ? S.makePlant(key) : kind === "egg" ? { root: S.makeEgg(key), anim() { } } : S.makeBug(key, { props: true });
  VW.M = M; VW.sc.add(M.root); el.appendChild(VW.c); VW.c.className = "view3d";
  const bx = new T.Box3().setFromObject(M.root), sz = bx.getSize(new T.Vector3()), ce = bx.getCenter(new T.Vector3()); const dd = Math.max(sz.y, sz.x * .8) * 2.15 + .4; VW.cam.position.set(0, ce.y + sz.y * .12, ce.z + dd); VW.cam.lookAt(ce.x, ce.y, ce.z);
  let rot = -.6, spin = .45, drag = null;
  VW.c.onpointerdown = e => { drag = e.clientX; spin = 0; VW.c.setPointerCapture(e.pointerId) }; VW.c.onpointermove = e => { if (drag != null) { rot += (e.clientX - drag) * .012; drag = e.clientX } }; VW.c.onpointerup = () => { drag = null; spin = .3 };
  const fl = kind === "bug" && ["butterfly", "moth", "sphinx", "bee", "bumble", "wasp", "fly", "hoverfly", "beefly", "dragonfly", "damselfly"].includes(C.sp(key).ty);
  const loop = ts => { if (!VW.c.isConnected) return; const w = el.clientWidth, h = el.clientHeight; if (VW.c.width !== Math.round(w * VW.r.getPixelRatio())) { VW.r.setSize(w, h, false); VW.cam.aspect = w / h; VW.cam.updateProjectionMatrix() } const t = ts / 1000; if (M.is2D) { M.root.rotation.y = Math.sin(t * .7) * .12 } else { rot += spin * .016; M.root.rotation.y = rot } M.anim(t, { display: true, flying: fl && Math.sin(t * .6) > .3 }); VW.r.render(VW.sc, VW.cam); VW.raf = requestAnimationFrame(loop) };
  VW.raf = requestAnimationFrame(loop);
}
function viewerStop() { if (VW && VW.M) { cancelAnimationFrame(VW.raf); VW.sc.remove(VW.M.root); NC3D.kit.dispose(VW.M.root); VW.M = null; VW.c.remove() } }
U.viewer = viewer; U.viewerStop = viewerStop;
/* ---------- HUD ---------- */
function hud() {
  const s = ST(); if (!s) return;
  $("#hLv").textContent = s.lv; $("#hXp").style.setProperty("--p", Math.min(1, s.xp / C.xpNeed(s.lv)));
  $("#hCoins b").textContent = fmt(s.coins); $("#hAmber b").textContent = fmt(s.amber); $("#hWater b").textContent = fmt(s.water);
  $("#hFood").innerHTML = Object.entries(NI.FOOD).filter(([k]) => k !== "compost" || s.lv >= 5).filter(([k]) => k !== "prey" || s.lv >= 3).map(([k, f]) => `<span>${f.ic}<b>${fmt(s.food[k])}</b></span>`).join("");
  const w = C.curWx(); $("#wxBtn").innerHTML = `<span class="wic">${w.ic}</span><span class="wtx"><b>${w.n}</b><small>${fmtT((w.end - C.now()) / 1000)}</small></span>${w.rare ? `<i class="rare">Rare</i>` : ""}`; $("#wxBtn").classList.toggle("rare", !!w.rare);
  const ev = C.activeEvent(); const evb = $("#rEvent"); evb.classList.toggle("hidden", !ev); if (ev) { const r = C.evRange(ev); evb.querySelector("small").textContent = fmtT((r.e - C.now()) / 1000).split(" ")[0]; evb.querySelector("span").textContent = ev.ic; const es = C.evState(ev); const claimable = ev.tasks.some((t, i) => es.tasks[i] && es.tasks[i].done && !es.taskClaim[i]) || (es.claimed < ev.track.length && es.pts >= ev.track[es.claimed][0]); evb.classList.toggle("dot", claimable) }
  const ie = C.isleEvent(); $("#rIsle span").textContent = ie.ic; $("#rIsle").classList.toggle("dot", C.islePlays() > 0);
  const tt = C.titanToday(); $("#rTitan small").textContent = fmtT(tt.endsIn / 1000).split(" ")[0]; $("#rTitan").classList.toggle("dot", s.titans.tries > 0 && s.lv >= 7); $("#rTitan").classList.toggle("locked", s.lv < 7);
  C.rollCh(); $("#rCh").classList.toggle("dot", s.ch.daily.concat(s.ch.weekly).some(c => c.done && !c.claimed));
  $("#rGift").classList.toggle("dot", !C.loginState().claimed);
  $("#rTrail").classList.toggle("locked", s.lv < 2);
  $("#dHatch").classList.toggle("dot", (C.hatchery() && C.hatchery().jobs.some(j => C.now() >= j.end)) || s.eggs.length > 0);
  $("#dBreed").classList.toggle("locked", s.lv < C.BREED_LV); const br = C.breeder(); $("#dBreed").classList.toggle("dot", !!(br && br.jobs.some(j => C.now() >= j.end)));
  $("#dBugs").classList.toggle("dot", C.homeless().length > 0);
}
U.hud = hud;
/* ---------- building tap ---------- */
function onPick(uid) { const b = uid && C.bld(uid); if (!b) { hideCtx(); return } sfx("tap"); openBuilding(b) }
function onBubble(uid) {
  const b = C.bld(uid); if (!b) return; const scr = IS.screenOf(uid) || { x: innerWidth / 2, y: innerHeight / 2 };
  if (b.k === "habitat") { if (!C.habBugs(b).length) return openBuilding(b); const v = C.collectHab(b); if (v) { sfx("coin"); flyCoin(scr.x, scr.y, "🪙", v / 20) } return hud() }
  if (NI.BLD[b.k] && NI.BLD[b.k].farm) { if (C.cropReady(b)) { const y = C.harvest(b); sfx("coin"); flyCoin(scr.x, scr.y, NI.FOOD[b.food].ic, 5); toast("+" + fmt(y) + " " + NI.FOOD[b.food].n, NI.FOOD[b.food].ic); return hud() } return openBuilding(b) }
  if (b.k === "barrel") { const v = C.collectBarrel(b); if (v) { sfx("coin"); flyCoin(scr.x, scr.y, "💧", 4); toast("+" + v + " water", "💧") } return hud() }
  if (b.k === "arena") return U.arena();
  openBuilding(b);
}
IS.onPick = onPick; IS.onBubble = onBubble;
IS.onSight = id => { const r = C.tapSighting(id); IS.removeSighting(id); if (!r) return; sfx("coin"); const n = C.spName(r.s.sp); rewardModal("Wild sighting!", r.got, `A wild ${esc(n)} wandered onto your island. You logged it and found:`) };
function hideCtx() { }
function openBuilding(b) {
  if (b.k === "habitat") return habSheet(b);
  if (NI.BLD[b.k] && NI.BLD[b.k].farm) return farmSheet(b);
  const map = { hatchery: hatchSheet, breeding: breedSheet, nursery: nurserySheet, training: trainSheet, arena: () => U.arena(), weather: () => U.weatherCard(), station: stationSheet, barrel: barrelSheet, vault: vaultSheet, deco: decoSheet };
  (map[b.k] || (() => { }))(b);
}
U.openBuilding = openBuilding;
function bldFoot(b, extra) {
  const up = C.upCost(b), lock = up && C.upLock(b);
  const canSell = !(NI.BLD[b.k] && ["station", "hatchery", "arena"].includes(b.k));
  return `<div class="bfoot">${extra || ""}
    ${up ? `<button class="btn up" data-up ${lock ? "disabled" : ""}>⬆️ Upgrade to level ${b.lv + 1}<small>${lock || costHtml(up)}</small></button>` : b.k !== "deco" ? `<span class="maxed">Max level</span>` : ""}
    <button class="btn" data-move>✥ Move</button>${canSell ? `<button class="btn danger" data-sell>Sell</button>` : ""}</div>`;
}
function wireFoot(r, b) {
  const u = $("[data-up]", r); if (u) u.onclick = () => { if (C.upgrade(b)) { sfx("build"); toast(bName(b) + " upgraded to level " + b.lv + "!", "⬆️"); refreshSheet(); hud() } else toast("Not enough coins.", "🪙") };
  const m = $("[data-move]", r); if (m) m.onclick = () => { closeSheet(); U.place({ move: b }) };
  const s = $("[data-sell]", r); if (s) s.onclick = () => { modal(`<h2>Sell ${bName(b)}?</h2><p class="sub">${b.k === "deco" && NI.DECO[b.d].ev ? "Event decorations go back to your storage." : "You get back 30% of its price."}</p><div class="row"><button class="btn" data-mclose>Keep it</button><button class="btn danger" data-ok>Sell</button></div>`, m => { $("[data-ok]", m).onclick = () => { closeModal(); if (C.sellBuild(b)) { closeSheet(); hud() } else toast(b.k === "habitat" ? "Move the bugs out first." : "Finish its current task first.", "⚠️") } }) };
}
const bName = b => b.k === "habitat" ? EL[b.el].hab : b.k === "deco" ? NI.DECO[b.d].n : NI.BLD[b.k].n;
U.bName = bName;
/* ---------- habitat ---------- */
function habSheet(h) {
  sheet(() => `${EL[h.el].ic} ${EL[h.el].hab} <small>Lv ${h.lv}</small>`, s => {
    const bugs = C.habBugs(h), cap = C.habCap(h), rate = C.habRate(h), amt = C.habAmount(h), store = C.habStore(h); const cb = C.colonyBonus(bugs);
    const wb = C.wxCoin(h.el), db = C.decoBonus(h.el);
    return { html: `<div class="habhead" style="--c:${EL[h.el].c}"><div><p>${EL[h.el].blurb}</p>
      <div class="stats3"><span><small>Earning</small><b>🪙 ${fmt(rate * 60)}/hr</b></span><span><small>Stored</small><b>🪙 ${fmt(amt)} / ${fmt(store)}</b></span><span><small>Bugs</small><b>${bugs.length} / ${cap}</b></span></div>
      ${cb.pct ? `<p class="bonus">🤝 Colony bonus +${cb.pct}%: ${cb.why.join(", ")}</p>` : `<p class="hint">Tip: bugs from the same family earn a colony bonus when they share a habitat.</p>`}
      ${wb ? `<p class="bonus">${C.curWx().ic} ${C.curWx().n}: +${Math.round(wb)}% coins here</p>` : ""}${db ? `<p class="bonus">🪴 Decorations: +${db}%</p>` : ""}
      <button class="cta sm" data-collect ${amt < 1 ? "disabled" : ""}>Collect 🪙 ${fmt(amt)}</button></div></div>
      <div class="grid">${bugs.map(b => bugCard(b, `<span class="rate">🪙 ${fmt(C.bugRate(b, h) * 60)}/hr</span>`)).join("")}${Array.from({ length: cap - bugs.length }, () => `<button class="bcard empty" data-add>＋<b>Add a bug</b><small>${EL[h.el].n} type</small></button>`).join("")}</div>
      ${bldFoot(h)}`, wire(r) { $("[data-collect]", r) && ($("[data-collect]", r).onclick = () => { const v = C.collectHab(h); if (v) { sfx("coin"); toast("+" + fmt(v) + " coins", "🪙") } refreshSheet(); hud() }); $$("[data-add]", r).forEach(x => x.onclick = () => pickBugFor(h)); wireFoot(r, h) } };
  });
}
U.habSheet = habSheet;
function pickBugFor(h) {
  const ok = ST().bugs.filter(b => C.sp(b.sp).types.includes(h.el) && b.hab !== h.uid).sort((a, b) => (a.hab ? 1 : 0) - (b.hab ? 1 : 0) || C.power(b) - C.power(a));
  sheet(`Move a bug into ${EL[h.el].hab}`, () => ({ html: ok.length ? `<p class="hint">Bugs with the ${EL[h.el].ic} ${EL[h.el].n} type can live here. Homeless bugs are listed first.</p><div class="grid">${ok.map(b => bugCard(b, b.hab ? `<span class="where">in ${EL[C.bld(b.hab).el].hab}</span>` : `<span class="where new">No home</span>`).replace('data-bug=', 'data-pick=')).join("")}</div>` : `<div class="empty">No ${EL[h.el].n} bugs yet. Buy an egg in the Shop or breed one.</div><button class="cta" data-shop>Open the Shop</button>`, wire(r) { $$("[data-pick]", r).forEach(x => x.onclick = () => { const b = C.bugBy(x.dataset.pick); if (C.placeBug(b, h)) { sfx("tap"); toast(C.spName(b.sp) + " moved in!", "🏡"); backSheet() } else toast("This habitat is full.", "⚠️") }); const sh = $("[data-shop]", r); if (sh) sh.onclick = () => U.shop(4) } }), { push: true });
}
/* ---------- farms ---------- */
function farmSheet(b) {
  const F = NI.FOOD[b.food];
  sheet(() => `${F.ic} ${NI.BLD[b.k].n} <small>Lv ${b.lv}</small>`, () => {
    const t = C.now();
    if (b.job) { const left = (b.job.end - t) / 1000, ready = left <= 0; return { html: `<div class="jobcard"><div class="big">${F.ic}</div><h3>${NI.CROPS[b.food][b.job.i][0]}</h3><p>Yields ${F.ic} ${fmt(b.job.y)} ${F.n}</p><div class="pbar"><i style="width:${Math.min(100, (t - b.job.start) / (b.job.end - b.job.start) * 100)}%"></i></div>${ready ? `<button class="cta" data-h>Harvest</button>` : `<p class="timer">${fmtT(left)} left</p><button class="btn amber" data-sp>Finish now for 🟠 ${C.speedCost(left)}</button>`}</div>${bldFoot(b)}`, wire(r) { $("[data-h]", r) && ($("[data-h]", r).onclick = () => { const y = C.harvest(b); sfx("coin"); toast("+" + fmt(y) + " " + F.n, F.ic); refreshSheet(); hud() }); $("[data-sp]", r) && ($("[data-sp]", r).onclick = () => { if (C.speedUp(b, b.job)) refreshSheet(); else toast("Not enough Amber.", "🟠") }); wireFoot(r, b) } } }
    return { html: `<p class="hint">${F.n} feeds ${F.d.toLowerCase()}. Pick a crop:</p><div class="crops">${C.cropList(b).map(c => `<button class="crop" data-c="${c.i}" ${c.lock ? "disabled" : ""}><b>${c.n}</b><span>${F.ic} ${fmt(c.y)}</span><small>⏱ ${fmtT(c.t)}</small><em>${c.lock ? "Level " + c.lock : cur("coins", c.cost)}</em></button>`).join("")}</div>${C.wxFx("food") ? `<p class="bonus">${C.curWx().ic} ${C.curWx().n}: crops grow faster right now.</p>` : ""}${bldFoot(b)}`, wire(r) { $$("[data-c]", r).forEach(x => x.onclick = () => { if (C.startCrop(b, +x.dataset.c)) { sfx("tap"); if (ST().tut >= 0) { b.job.end = Math.min(b.job.end, C.now() + 5000) } refreshSheet(); hud() } else toast("Not enough coins.", "🪙") }); wireFoot(r, b) } };
  });
}
/* ---------- hatchery ---------- */
function hatchSheet(h) {
  h = h || C.hatchery();
  sheet(() => `🥚 Hatchery <small>Lv ${h.lv}</small>`, () => {
    const t = C.now(), slots = C.nestSlots();
    const nests = Array.from({ length: slots }, (_, i) => { const j = h.jobs[i]; if (!j) return `<div class="nest empty"><span>Empty nest</span></div>`; const left = (j.end - t) / 1000; return `<div class="nest ${left <= 0 ? "ready" : ""}">${S.img("egg", j.sp, 72)}<b>${left <= 0 ? "Ready to hatch!" : fmtT(left)}</b>${left <= 0 ? `<button class="cta sm" data-hatch="${i}">Hatch</button>` : `<div class="pbar"><i style="width:${Math.min(100, (t - j.start) / (j.end - j.start) * 100)}%"></i></div><button class="btn amber sm" data-sp="${i}">🟠 ${C.speedCost(left)}</button>`}</div>` }).join("");
    const eggs = ST().eggs;
    return { html: `${C.wxFx("hatch") ? `<p class="bonus">${C.curWx().ic} ${C.curWx().n}: eggs hatch ${Math.round(C.wxFx("hatch"))}% faster.</p>` : ""}<div class="nests">${nests}</div>
      <h3 class="sec">Your eggs (${eggs.length})</h3>${eggs.length ? `<div class="grid">${eggs.map(e => { const s = C.sp(e.sp); return `<button class="bcard r${s.r} egg" data-egg="${e.uid}">${S.img("egg", e.sp, 72)}<b>${ST().owned[e.sp] ? esc(C.spName(e.sp)) : "Mystery egg"}</b><span class="bt">${typesHtml(s)}</span>${rarTag(s.r)}<small>⏱ ${fmtT(C.hatchSecs(e.sp))}</small></button>` }).join("")}</div>` : `<div class="empty">No eggs waiting. Breed bugs, buy eggs in the Shop, or win them in battles and events.</div>`}${bldFoot(h)}`,
      wire(r) { $$("[data-egg]", r).forEach(x => x.onclick = () => { const e = ST().eggs.find(q => q.uid === x.dataset.egg); if (C.incubate(e)) { sfx("tap"); refreshSheet(); hud() } else toast("All nests are full. Upgrade the Hatchery for more.", "🥚") }); $$("[data-hatch]", r).forEach(x => x.onclick = () => doHatch(h.jobs[+x.dataset.hatch])); $$("[data-sp]", r).forEach(x => x.onclick = () => { if (C.speedUp(h, h.jobs[+x.dataset.sp])) refreshSheet(); else toast("Not enough Amber.", "🟠") }); wireFoot(r, h) } };
  });
}
U.hatchSheet = hatchSheet;
function doHatch(j) {
  const isNew = !ST().owned[j.sp]; const b = C.hatchJob(j); if (!b) return; sfx("hatch"); const s = C.sp(b.sp);
  modal(`<div class="hatchfx r${s.r}"><div class="rays"></div><div class="hv" id="hv"></div></div><h2>${isNew ? "New species!" : "It hatched!"}</h2><h3>${esc(C.spName(b.sp))}</h3><p class="sci">${esc(s.s)}</p><div class="center">${typesHtml(s)} ${rarTag(s.r)}</div>
    <div class="row"><button class="btn" data-later>Keep in storage</button><button class="cta" data-place>Place in a habitat</button></div>`, m => {
    viewer($("#hv", m), "bug", b.sp);
    $("[data-later]", m).onclick = () => { closeModal(); viewerStop(); refreshSheet(); hud() };
    $("[data-place]", m).onclick = () => { closeModal(); viewerStop(); closeSheet(); placeNewBug(b) };
  }, "hatch");
  refreshSheet(); hud();
}
U.doHatch = doHatch;
function placeNewBug(b) {
  const s = C.sp(b.sp); const homes = C.habsOf().filter(h => s.types.includes(h.el) && C.habBugs(h).length < C.habCap(h));
  if (homes.length === 1) { C.placeBug(b, homes[0]); toast(C.spName(b.sp) + " moved into " + EL[homes[0].el].hab + "!", "🏡"); IS.focus(homes[0].uid); return }
  if (homes.length > 1) { sheet("Choose a home for " + esc(C.spName(b.sp)), () => ({ html: `<div class="list">${homes.map(h => `<button class="li" data-h="${h.uid}">${elChip(h.el, 1)}<span><b>${EL[h.el].hab}</b><small>Lv ${h.lv} · ${C.habBugs(h).length}/${C.habCap(h)} bugs</small></span></button>`).join("")}</div>`, wire(r) { $$("[data-h]", r).forEach(x => x.onclick = () => { const h = C.bld(x.dataset.h); C.placeBug(b, h); closeSheet(); IS.focus(h.uid); toast(C.spName(b.sp) + " moved in!", "🏡") }) } })); return }
  const els = s.types.filter(t => ST().lv >= EL[t].lv);
  modal(`<h2>No room for ${esc(C.spName(b.sp))}</h2><p class="sub">It needs a ${s.types.map(t => EL[t].hab).join(" or ")} with space. Build a new habitat or upgrade one. It will wait in storage until then.</p><div class="row">${els.map(t => `<button class="btn" data-b="${t}">${EL[t].ic} Build ${EL[t].hab}</button>`).join("")}<button class="btn" data-mclose>Later</button></div>`, m => $$("[data-b]", m).forEach(x => x.onclick = () => { closeModal(); U.place({ k: "habitat", el: x.dataset.b }) }));
}
U.placeNewBug = placeNewBug;
/* ---------- breeding ---------- */
let breedPick = [null, null];
function breedSheet() {
  const br = C.breeder(); if (!br) { if (ST().lv < 4) return toast("Breeding unlocks at level 4.", "🔒"); return modal(`<h2>💞 Breeding Grove</h2><p class="sub">Build a Breeding Grove to pair your bugs. Pair two bugs of level ${C.BREED_LV}+ and their types decide what can hatch.</p><button class="cta" data-b>Build for ${cur("coins", NI.BLD.breeding.cost)}</button>`, m => $("[data-b]", m).onclick = () => { closeModal(); U.place({ k: "breeding" }) }) }
  sheet(() => `💞 Breeding Grove <small>Lv ${br.lv}</small>`, () => {
    const t = C.now();
    const jobs = br.jobs.map((j, i) => { const left = (j.end - t) / 1000; const a = C.bugBy(j.a), b = C.bugBy(j.b); return `<div class="jobcard row2">${a ? S.img("bug", a.sp, 56) : ""}<span class="heart">💞</span>${b ? S.img("bug", b.sp, 56) : ""}<div><b>${left <= 0 ? "An egg is ready!" : "Breeding... " + fmtT(left)}</b><div class="pbar"><i style="width:${Math.min(100, (t - j.start) / (j.end - j.start) * 100)}%"></i></div>${left <= 0 ? `<button class="cta sm" data-col="${i}">Collect egg</button>` : `<button class="btn amber sm" data-sp="${i}">Finish for 🟠 ${C.speedCost(left)}</button>`}</div></div>` }).join("");
    const free = br.jobs.length < NI.BLD.breeding.slots[br.lv - 1];
    const [a, b] = breedPick.map(u => u && C.bugBy(u));
    let odds = ""; const err = a && b ? C.canBreed(a, b) : null;
    if (a && b && !err) { const o = C.breedOdds(a, b); odds = `<div class="odds">${o.byR.map((p, r) => p > 0 ? `<span style="--c:${RAR[r].c}"><b>${(p * 100).toFixed(p < .01 ? 1 : 0)}%</b>${RAR[r].n}</span>` : "").join("")}</div><h3 class="sec">Possible results</h3><div class="minis">${o.pool.slice(0, 24).map(x => { const own = ST().owned[x.s.id]; return `<span class="mini ${own ? "" : "unk"}" title="${own ? esc(N(x.s)) : "Undiscovered"}">${own ? S.img("bug", x.s.id, 48) : S.img("bug", x.s.id, 48, "sil")}<i>${x.s.types.map(t => EL[t].ic).join("")}</i></span>` }).join("")}${o.pool.length > 24 ? `<span class="more">+${o.pool.length - 24}</span>` : ""}</div>${C.wxFx("breedRare") || C.wxFx("breedLegend") ? `<p class="bonus">${C.curWx().ic} ${C.curWx().n} is boosting rare results right now!</p>` : ""}` }
    const slot = (x, i) => `<button class="pslot ${x ? "full" : ""}" data-slot="${i}">${x ? S.img("bug", x.sp, 80) + `<b>${esc(C.spName(x.sp))}</b><span>Lv ${x.lv} ${typesHtml(C.sp(x.sp))}</span>` : `<span class="plus">＋</span><b>Choose parent ${i + 1}</b>`}</button>`;
    return { html: `${jobs}${free ? `<div class="pair">${slot(a, 0)}<span class="heart big">💞</span>${slot(b, 1)}</div>${err ? `<p class="err">${err}</p>` : ""}${odds}<button class="cta" data-go ${!a || !b || err ? "disabled" : ""}>Breed${a && b && !err ? " · ⏱ about " + fmtT(C.hatchSecs(C.breedOdds(a, b).pool[0].s.id) * .6) + "+" : ""}</button><p class="hint">Bugs must be level ${C.BREED_LV}+. The egg can be any species whose types all come from the parents. Rarer parents make rarer bugs more likely, and 3- and 4-type bugs need two Rare or better parents.</p>` : `<p class="hint">The grove is busy. Upgrade it for a second breeding nest.</p>`}${bldFoot(br)}`,
      wire(r) { $$("[data-slot]", r).forEach(x => x.onclick = () => pickParent(+x.dataset.slot)); $("[data-go]", r) && ($("[data-go]", r).onclick = () => { if (C.startBreed(a, b)) { sfx("buff"); breedPick = [null, null]; toast("Your bugs are breeding!", "💞"); refreshSheet(); hud() } }); $$("[data-col]", r).forEach(x => x.onclick = () => { const e = C.collectBreed(br.jobs[+x.dataset.col]); if (e) { sfx("hatch"); const ok = C.incubate(e); modal(`<h2>New egg!</h2><div class="center">${S.img("egg", e.sp, 120)}</div><p class="sub">${ST().owned[e.sp] ? esc(C.spName(e.sp)) : "A mystery egg"} · ${rarTag(C.sp(e.sp).r)}</p><p class="sub">${ok ? "It's warming in the Hatchery." : "The Hatchery is full, so it's waiting in your eggs."}</p><div class="row"><button class="btn" data-mclose>OK</button><button class="cta" data-h>Open Hatchery</button></div>`, m => $("[data-h]", m).onclick = () => { closeModal(); hatchSheet() }); refreshSheet(); hud() } }); $$("[data-sp]", r).forEach(x => x.onclick = () => { if (C.speedUp(br, br.jobs[+x.dataset.sp])) refreshSheet(); else toast("Not enough Amber.", "🟠") }); wireFoot(r, br) } };
  });
}
const N = s => NI.displayName(s);
U.breedSheet = breedSheet;
function pickParent(i) {
  const br = C.breeder(); const busy = new Set(br.jobs.flatMap(j => [j.a, j.b]));
  const list = ST().bugs.filter(b => !busy.has(b.uid) && b.uid !== breedPick[1 - i]).sort((a, b) => b.lv - a.lv);
  sheet("Choose parent " + (i + 1), () => ({ html: `<div class="grid">${list.map(b => bugCard(b, b.lv < C.BREED_LV ? `<span class="lock">🔒 Lv ${C.BREED_LV}</span>` : "").replace("data-bug=", "data-p=")).join("")}</div>`, wire(r) { $$("[data-p]", r).forEach(x => x.onclick = () => { const b = C.bugBy(x.dataset.p); if (b.lv < C.BREED_LV) return toast("Feed it to level " + C.BREED_LV + " first.", "🔒"); breedPick[i] = b.uid; backSheet() }) } }), { push: true });
}
/* ---------- nursery and plants ---------- */
function nurserySheet() {
  const n = C.nursery(); if (!n) { if (ST().lv < 3) return toast("The Seed Nursery unlocks at level 3.", "🔒"); return modal(`<h2>🌱 Seed Nursery</h2><p class="sub">Grow native plants from seeds. Each battle team brings one plant as support.</p><button class="cta" data-b>Build for ${cur("coins", NI.BLD.nursery.cost)}</button>`, m => $("[data-b]", m).onclick = () => { closeModal(); U.place({ k: "nursery" }) }) }
  sheet(() => `🌱 Seed Nursery <small>Lv ${n.lv}</small>`, s => {
    const t = C.now();
    const plots = Array.from({ length: C.plotSlots() }, (_, i) => { const j = n.jobs[i]; if (!j) return `<div class="nest empty"><span>Empty plot</span></div>`; const p = C.plantSpec(j.id); const left = (j.end - t) / 1000; return `<div class="nest ${left <= 0 ? "ready" : ""}">${S.img("plant", p.id, 72)}<b>${esc(p.n)}</b>${left <= 0 ? `<button class="cta sm" data-hv="${i}">Harvest</button>` : `<small>${fmtT(left)}</small><div class="pbar"><i style="width:${Math.min(100, (t - j.start) / (j.end - j.start) * 100)}%"></i></div><button class="btn amber sm" data-sp="${i}">🟠 ${C.speedCost(left)}</button>`}</div>` }).join("");
    const seeds = Object.entries(ST().seeds).filter(([k, v]) => v > 0);
    return { html: `${tabs(s, ["Grow", "My plants (" + ST().plants.length + ")"])}${s.tab === 0 ? `<div class="nests">${plots}</div><h3 class="sec">Seeds (${seeds.reduce((a, [, v]) => a + v, 0)})</h3>${seeds.length ? `<div class="grid">${seeds.map(([id, v]) => { const p = C.plantSpec(id); return `<button class="bcard pl r${p.r}" data-seed="${id}">${S.img("plant", p.id, 72)}<b>${esc(p.n)}</b>${prarTag(p.r)}<small>×${v} · ⏱ ${fmtT(NI.PRAR[p.r].grow)}</small></button>` }).join("")}</div>` : `<div class="empty">No seeds. Seedlings sprout in your habitats, you capture seeds by winning battles, and the Shop sells them too.</div>`}` : plantList()}${bldFoot(n)}`,
      wire(r) { $$("[data-seed]", r).forEach(x => x.onclick = () => { if (C.plantSeed(x.dataset.seed)) { sfx("tap"); refreshSheet(); hud() } else toast("All plots are busy.", "🌱") }); $$("[data-hv]", r).forEach(x => x.onclick = () => { const j = n.jobs[+x.dataset.hv]; const res = C.harvestPlant(j); if (!res) return; sfx("hatch"); if (res.p) { const p = C.plantSpec(res.p.id); modal(`<div class="hatchfx"><div class="rays"></div><div class="hv" id="hv"></div></div><h2>${esc(p.n)} grew!</h2><p class="sci">${esc(p.s)}</p><div class="center">${prarTag(p.r)}</div><p class="sub"><b>${NI.plantFx(p).n}:</b> ${NI.plantFx(p).d.replace("{a}", NI.plantPower(p, 1))}</p><button class="cta" data-mclose>Nice!</button>`, m => viewer($("#hv", m), "plant", res.p.id)) } else toast("Duplicate! " + C.plantSpec(j.id).n + " gained a level.", "🌿"); refreshSheet(); hud() }); $$("[data-sp]", r).forEach(x => x.onclick = () => { if (C.speedUp(n, n.jobs[+x.dataset.sp])) refreshSheet(); else toast("Not enough Amber.", "🟠") }); $$("[data-plant]", r).forEach(x => x.onclick = () => plantSheet(x.dataset.plant)); wireFoot(r, n) } };
  });
}
U.nurserySheet = nurserySheet;
function plantList() { const ps = ST().plants.slice().sort((a, b) => C.plantSpec(b.id).r - C.plantSpec(a.id).r || b.lv - a.lv); return ps.length ? `<div class="grid">${ps.map(p => { const s = C.plantSpec(p.id); return `<button class="bcard pl r${s.r} ${ST().teamPlant === p.uid ? "team" : ""}" data-plant="${p.uid}">${S.img("plant", s.id, 80)}<b>${esc(s.n)}</b><span class="bl">Lv ${p.lv}</span>${prarTag(s.r)}${ST().teamPlant === p.uid ? `<i class="tbadge">Team</i>` : ""}</button>` }).join("")}</div>` : `<div class="empty">No plants yet. Grow one from a seed.</div>` }
U.plantList = plantList;
function plantSheet(u) {
  const p = ST().plants.find(x => x.uid === u); if (!p) return; const s = C.plantSpec(p.id); const fx = NI.plantFx(s);
  sheet(() => esc(s.n), () => { const cost = C.plantUpCost(p), max = C.plantMax(p); const pw = NI.plantPower(s, p.lv); return { html: `<div class="hero"><div class="hv3" id="pv"></div><div class="herotx"><p class="sci">${esc(s.s)} · ${esc(s.fc || s.f)}</p>${prarTag(s.r)}${s.holiday ? `<span class="rtag" style="--c:#e0262e">Holiday</span>` : ""}<h3>Level ${p.lv} / ${max}</h3><div class="pbar"><i style="width:${p.lv / max * 100}%"></i></div></div></div>
    <div class="card"><h3>🌿 ${fx.n} <small>passive</small></h3><p>${fx.d.replace("{a}", pw)}</p><h3>✨ ${fx.sk.n} <small>skill, charges every 4 turns</small></h3><p>${fx.sk.d}${s.holiday ? " Holiday bonus: +50% strength." : ""}</p></div>
    ${p.lv < max ? `<button class="cta" data-up>Level up · ${costHtml(cost)}</button>` : `<p class="maxed">Max level</p>`}
    <button class="btn ${ST().teamPlant === p.uid ? "on" : ""}" data-team>${ST().teamPlant === p.uid ? "✓ Battle plant" : "Use in battle"}</button>
    <div class="card"><h3>About</h3><p>${esc(s.d || "A native plant of Southern California.")}</p><p class="hint">Grows in: ${({ R: "riparian and wetland", S: "coastal sage scrub and chaparral", W: "oak woodland and shade", O: "open ground and grassland" })[s.hab] || "many habitats"}. Hosts ${s.bugs} of the bugs in this game.</p></div>`, wire(r) { viewer($("#pv", r), "plant", p.id); const b = $("[data-up]", r); if (b) b.onclick = () => { if (C.upgradePlant(p)) { sfx("buff"); toast(s.n + " reached level " + p.lv + "!", "🌿"); refreshSheet(); hud() } else toast("Not enough water or coins.", "💧") }; $("[data-team]", r).onclick = () => { ST().teamPlant = p.uid; C.save(); refreshSheet() } } } }, { push: true });
}
U.plantSheet = plantSheet;
/* ---------- training ---------- */
function trainSheet() {
  const tr = C.trainer(); if (!tr) { if (ST().lv < 6) return toast("Training Grounds unlock at level 6.", "🔒"); return modal(`<h2>🎯 Training Grounds</h2><p class="sub">Train bugs to gain levels without food, and molt them into stronger forms.</p><button class="cta" data-b>Build for ${cur("coins", NI.BLD.training.cost)}</button>`, m => $("[data-b]", m).onclick = () => { closeModal(); U.place({ k: "training" }) }) }
  sheet(() => `🎯 Training Grounds <small>Lv ${tr.lv}</small>`, () => {
    const t = C.now(); const jobs = tr.jobs.map((j, i) => { const b = C.bugBy(j.bug); const left = (j.end - t) / 1000; return `<div class="jobcard row2">${b ? S.img("bug", b.sp, 64) : ""}<div><b>${b ? esc(C.spName(b.sp)) : ""} · ${j.kind === "molt" ? "Molting" : "Training"}</b><div class="pbar"><i style="width:${Math.min(100, (t - j.start) / (j.end - j.start) * 100)}%"></i></div>${left <= 0 ? `<button class="cta sm" data-fin="${i}">Finish</button>` : `<small>${fmtT(left)}</small> <button class="btn amber sm" data-sp="${i}">🟠 ${C.speedCost(left)}</button>`}</div></div>` }).join("");
    const free = tr.jobs.length < NI.BLD.training.slots[tr.lv - 1];
    const cands = ST().bugs.filter(b => !C.training(b.uid)).sort((a, b) => b.lv - a.lv);
    return { html: `${jobs}${free ? `<p class="hint">Train a bug for one free level, or molt a bug at its level cap (10, 20, 30, 40) to raise the cap, boost its stats and power up its ultimate. Molting uses Molt Shells 🐚 from Titans, events and the Trail.</p><div class="grid">${cands.map(b => { const max = C.maxLevel(b); const molt = C.canMolt(b); return bugCard(b, `<span class="tr">${molt ? "✦ Ready to molt" : b.lv >= max ? "Level cap" : "⏱ " + fmtT(C.trainSecs(b))}</span>`).replace("data-bug=", "data-t=") }).join("")}</div>` : `<p class="hint">All training spots are busy. Upgrade for more.</p>`}${bldFoot(tr)}`,
      wire(r) { $$("[data-t]", r).forEach(x => x.onclick = () => trainPick(C.bugBy(x.dataset.t))); $$("[data-fin]", r).forEach(x => x.onclick = () => { const b = C.finishTrain(tr.jobs[+x.dataset.fin]); if (b) { sfx("level"); toast(C.spName(b.sp) + (b.molt && tr ? " is now level " + b.lv + (b.molt ? " · Molt " + "✦".repeat(b.molt) : "") : ""), "⭐") } refreshSheet(); hud() }); $$("[data-sp]", r).forEach(x => x.onclick = () => { if (C.speedUp(tr, tr.jobs[+x.dataset.sp])) refreshSheet(); else toast("Not enough Amber.", "🟠") }); wireFoot(r, tr) } };
  });
}
U.trainSheet = trainSheet;
function trainPick(b) {
  const max = C.maxLevel(b); const molt = C.canMolt(b);
  modal(`<h2>${esc(C.spName(b.sp))}</h2><div class="center">${S.img("bug", b.sp, 110)}</div><p class="sub">Level ${b.lv} / ${max} · Molt ${b.molt}</p>
    <div class="row col"><button class="btn" data-l ${b.lv >= max ? "disabled" : ""}>Train one level · ${costHtml(C.trainCost(b))} · ⏱ ${fmtT(C.trainSecs(b))}</button>
    <button class="btn gold" data-m ${molt ? "" : "disabled"}>✦ Molt · ${costHtml(C.moltCost(b))} · ⏱ ${b.molt + 1}h<small>${molt ? "Raises the level cap to " + [20, 30, 40, 50][b.molt] + ", +12% stats, stronger ultimate" : "Reach the level cap (" + max + ") first"}</small></button>
    <button class="btn" data-mclose>Cancel</button></div>`, m => { $("[data-l]", m).onclick = () => { if (C.startTrain(b, "level")) { closeModal(); refreshSheet() } else toast("Not enough coins.", "🪙") }; $("[data-m]", m).onclick = () => { if (C.startTrain(b, "molt")) { closeModal(); refreshSheet() } else toast("You need more Molt Shells or coins.", "🐚") } });
}
/* ---------- other buildings ---------- */
function stationSheet(b) { sheet(() => `🏕️ Ranger Station <small>Lv ${b.lv}</small>`, () => ({ html: `<div class="card"><p>${NI.BLD.station.d}</p><p class="bonus">Habitat storage +${(b.lv - 1) * 10}%</p></div><div class="card"><h3>${esc(ST().name)}</h3><div class="stats3"><span><small>Species</small><b>${C.speciesOwned()} / ${NI.BUGS.length}</b></span><span><small>Bugs</small><b>${ST().bugs.length}</b></span><span><small>Plants</small><b>${ST().plants.length}</b></span></div><div class="stats3"><span><small>Trophies</small><b>🏆 ${fmt(ST().trophies)}</b></span><span><small>Arena wins</small><b>${fmt(ST().stats.arenaWin || 0)}</b></span><span><small>Sets done</small><b>${Object.keys(ST().sets).length}</b></span></div></div><button class="btn" data-land>🗺️ Expand your island</button>${bldFoot(b)}`, wire(r) { $("[data-land]", r).onclick = () => U.shop(6); wireFoot(r, b) } })) }
function barrelSheet(b) { sheet(() => `🛢️ Rain Barrel <small>Lv ${b.lv}</small>`, () => { const a = C.barrelAmt(b); return { html: `<div class="card"><p>${NI.BLD.barrel.d}</p><div class="stats3"><span><small>Fills</small><b>💧 ${NI.BLD.barrel.prod[b.lv - 1]}/hr</b></span><span><small>Holding</small><b>💧 ${Math.floor(a)} / ${NI.BLD.barrel.cap[b.lv - 1]}</b></span></div>${C.curWx().rain ? `<p class="bonus">🌧️ It's raining: filling twice as fast!</p>` : ""}<button class="cta sm" data-c ${a < 1 ? "disabled" : ""}>Collect</button></div>${bldFoot(b)}`, wire(r) { $("[data-c]", r).onclick = () => { const v = C.collectBarrel(b); if (v) toast("+" + v + " water", "💧"); refreshSheet(); hud() }; wireFoot(r, b) } } }) }
function vaultSheet(b) { sheet("🏦 Coin Vault", () => { const tot = C.habsOf().reduce((a, h) => a + Math.floor(C.habAmount(h)), 0); return { html: `<div class="card"><p>${NI.BLD.vault.d}</p><h3>🪙 ${fmt(tot)} ready</h3><button class="cta" data-c ${tot < 1 ? "disabled" : ""}>Collect everything</button></div>${bldFoot(b)}`, wire(r) { $("[data-c]", r).onclick = () => { let v = 0; for (const h of C.habsOf()) v += C.collectHab(h); sfx("coin"); toast("+" + fmt(v) + " coins", "🪙"); refreshSheet(); hud() }; wireFoot(r, b) } } }) }
function decoSheet(b) { const d = NI.DECO[b.d]; sheet(`${d.ic} ${d.n}`, () => ({ html: `<div class="card"><p>${d.ev ? "A limited event decoration." : "A decoration for your island."}</p>${d.bonus ? `<p class="bonus">+${d.bonus.pct}% coins in ${d.bonus.el === "all" ? "every habitat" : EL[d.bonus.el].hab + " habitats"}</p>` : ""}</div>${bldFoot(b)}`, wire(r) { wireFoot(r, b) } })) }
/* ---------- bug detail ---------- */
function moveDesc(m) {
  const parts = []; const hits = (m.fx.find(f => f[0] === "multi") || [0, 1])[1];
  if (!m.self) parts.push(`${hits > 1 ? hits + " hits of " : ""}${Math.round((m.p || 1) * 100)}% power`);
  for (const f of m.fx) { let [k, v, t] = f; if (k === "foe") [, k, v, t] = f; const self = k.endsWith("Self"); k = k.replace("Self", "");
    const map = { stun: `${v}% chance to stun`, poison: `poison ${v}%/turn for ${t} turns`, shield: `${v}% shield for ${t} turn${t > 1 ? "s" : ""}`, dodge: `${v}% dodge for ${t} turn${t > 1 ? "s" : ""}`, distract: `cut the foe's attack ${v}% for ${t} turn${t > 1 ? "s" : ""}`, heal: `heal ${v}%`, cleanse: "remove harmful effects", rend: `tear off ${v}% of the foe's max HP`, pierce: "ignores shields", precise: "can't be dodged", crit: `+${v}% critical chance`, spdUp: `+${v}% speed`, spdDown: `slow the foe ${v}%`, atkUp: `+${v}% attack for ${t} turns`, vuln: `foe takes +${v}% damage`, regen: `regenerate ${v}%/turn`, counter: `reflect ${v}% of damage`, snare: `snare for ${v} turn${v > 1 ? "s" : ""} (no swapping)`, nullify: "wipe the foe's boosts", lifesteal: `heal ${v}% of damage dealt`, multi: "" };
    if (map[k]) parts.push((self ? "self: " : "") + map[k]) }
  if (m.pr) parts.push("strikes first");
  if (m.adaptive) parts.push("uses its strongest type");
  return parts.filter(Boolean).join(", ");
}
U.moveDesc = moveDesc;
function bugSheet(u) {
  const b = C.bugBy(u); if (!b) return; const s = C.sp(b.sp);
  sheet(() => `${esc(C.spName(b.sp))}`, () => {
    const st = C.bugStats(b), moves = NI.moveSet(s), pas = NI.passives(s), max = C.maxLevel(b); const f = C.feedFood(b), fc = C.feedCost(b), F = NI.FOOD[f];
    const home = b.hab && C.bld(b.hab); const tr = C.training(b.uid); const g = NI.D.groups.find(x => x.k === s.gk);
    const inTeam = ST().team.includes(b.uid);
    return { html: `<div class="hero r${s.r}"><div class="hv3" id="bv"></div><div class="herotx"><p class="sci"><i>${esc(s.s)}</i></p><p class="fam">${esc(s.fc || s.f)} · ${esc(s.o)}</p><div>${typesHtml(s)} ${rarTag(s.r)}${s.form ? `<span class="rtag" style="--c:#5fb8e6">Event form</span>` : ""}</div>
      <h3>Level ${b.lv} <small>/ ${max}</small>${b.molt ? ` <em class="molt">${"✦".repeat(b.molt)}</em>` : ""}</h3><div class="pips">${[0, 1, 2, 3].map(i => `<i class="${i < b.fp ? "on" : ""}"></i>`).join("")}</div>
      ${tr ? `<p class="hint">In training: ${fmtT((tr.end - C.now()) / 1000)}</p>` : b.lv < max ? `<button class="cta feed" data-feed>Feed ${F.ic} ${fmt(fc)} <small>${NI.DIET_N[s.diet]}</small></button>` : C.canMolt(b) ? `<button class="btn gold" data-molt>✦ Ready to molt at the Training Grounds</button>` : `<p class="maxed">Max level</p>`}</div></div>
      <div class="stats3"><span><small>❤️ HP</small><b>${fmt(st.hp)}</b></span><span><small>⚔️ Attack</small><b>${fmt(st.atk)}</b></span><span><small>💨 Speed</small><b>${fmt(st.spd)}</b></span><span><small>🪙 Earns</small><b>${fmt(C.bugRate(b) * 60)}/hr</b></span></div>
      <div class="card"><h3>Moves</h3>${moves.map((m, i) => `<div class="move ${m.unlock > b.lv ? "locked" : ""}" style="--c:${m.el && !m.self ? EL[m.el].c : "#7a8a9a"}"><b>${m.el && !m.self ? EL[m.el].ic : "✨"} ${m.n}${m.tag === "ult" ? " <small>Ultimate</small>" : ""}</b><span>${moveDesc(m)}${m.cd ? ` · cooldown ${m.cd}` : ""}</span>${m.unlock > b.lv ? `<em>🔒 Level ${m.unlock}</em>` : ""}</div>`).join("")}</div>
      ${pas.length ? `<div class="card"><h3>Traits</h3>${pas.map(p => { const P = p === "adaptive" ? NI.PAS2[3] : p === "legend" ? NI.PAS2[4] : NI.PAS[p]; return `<p><b>${P.n}:</b> ${P.d}</p>` }).join("")}</div>` : `<p class="hint">Rare and rarer bugs have traits. Multi-type and Legendary bugs get extra ones.</p>`}
      <div class="card"><h3>Field notes</h3><p>${esc(s.d || "")}</p>${s.where ? `<p><b>Where to look:</b> ${esc(s.where)}</p>` : ""}${s.tip ? `<p class="hint">${esc(s.tip)}</p>` : ""}${s.hosts && s.hosts.length ? `<p><b>Host plants:</b> ${s.hosts.map(h => esc(NI.PI[h] ? NI.PI[h].n : "")).filter(Boolean).join(", ")}</p>` : ""}${g ? `<p><b>Set:</b> ${esc(g.n)} · ${g.ids.filter(id => ST().owned[id]).length}/${g.ids.length} found${ST().sets[g.k] ? " ✓" : ""}</p>` : ""}<p class="hint">Eats ${F.n.toLowerCase()} (${NI.DIET_N[s.diet].toLowerCase()}). Breeds at level ${C.BREED_LV}+.</p></div>
      <div class="row wrap"><button class="btn ${inTeam ? "on" : ""}" data-team>${inTeam ? "✓ On battle team" : "Add to battle team"}</button><button class="btn" data-home>${home ? "🏡 " + EL[home.el].hab : "🏡 Find a home"}</button><button class="btn danger" data-sell>Release · ${cur("coins", C.sellPrice(b))}</button></div>`,
      wire(r) { viewer($("#bv", r), "bug", b.sp); const fd = $("[data-feed]", r); if (fd) fd.onclick = () => { const res = C.feed(b); if (res === "food") { toast("Not enough " + F.n + ". Harvest more at a " + F.b + ".", F.ic); return } sfx(b.fp === 0 ? "level" : "tap"); if (b.fp === 0) toast(C.spName(b.sp) + " reached level " + b.lv + "!", "⬆️"); const pips = $$(".pips i", r); refreshSheet(); hud() };
        const mo = $("[data-molt]", r); if (mo) mo.onclick = () => trainSheet();
        $("[data-team]", r).onclick = () => { const t = ST().team; if (t.includes(b.uid)) ST().team = t.filter(x => x !== b.uid); else { if (t.length >= 3) t.shift(); t.push(b.uid) } C.save(); refreshSheet() };
        $("[data-home]", r).onclick = () => { if (home) { closeSheet(); IS.focus(home.uid) } else placeNewBug(b) };
        $("[data-sell]", r).onclick = () => modal(`<h2>Release ${esc(C.spName(b.sp))}?</h2><p class="sub">It returns to the wild and you get ${cur("coins", C.sellPrice(b))}. This can't be undone.</p><div class="row"><button class="btn" data-mclose>Keep</button><button class="btn danger" data-ok>Release</button></div>`, m => $("[data-ok]", m).onclick = () => { closeModal(); if (C.sellBug(b)) { closeSheet(); hud() } else toast("You need to keep at least one bug.", "⚠️") }) } };
  }, { push: !$("#sheet").classList.contains("hidden") });
}
U.bugSheet = bugSheet;
/* ---------- my bugs and team ---------- */
let bugFilter = { el: "", sort: "power" };
function bugsSheet(tab) {
  sheet("🐞 My Bugs", s => {
    if (s.tab === 1) return teamTab();
    let list = ST().bugs.slice(); if (bugFilter.el) list = list.filter(b => C.sp(b.sp).types.includes(bugFilter.el));
    const sorts = { power: (a, b) => C.power(b) - C.power(a), level: (a, b) => b.lv - a.lv, rarity: (a, b) => C.sp(b.sp).r - C.sp(a.sp).r, name: (a, b) => C.spName(a.sp).localeCompare(C.spName(b.sp)), new: (a, b) => b.born - a.born };
    list.sort(sorts[bugFilter.sort]); const hl = C.homeless();
    return { html: `${tabs(s, ["Bugs (" + ST().bugs.length + ")", "Battle team"])}${hl.length ? `<p class="warnbox">🏡 ${hl.length} bug${hl.length > 1 ? "s need" : " needs"} a home. Tap ${hl.length > 1 ? "one" : "it"} and choose “Find a home”.</p>` : ""}
      <div class="filters"><select data-f="el"><option value="">All types</option>${NI.ELS.map(e => `<option value="${e}" ${bugFilter.el === e ? "selected" : ""}>${EL[e].ic} ${EL[e].n}</option>`).join("")}</select><select data-f="sort">${Object.keys(sorts).map(k => `<option value="${k}" ${bugFilter.sort === k ? "selected" : ""}>Sort: ${k[0].toUpperCase() + k.slice(1)}</option>`).join("")}</select></div>
      <div class="grid">${list.map(b => bugCard(b, (b.hab ? "" : `<span class="where new">No home</span>`) + (ST().team.includes(b.uid) ? `<i class="tbadge">Team</i>` : "") + `<span class="pw">⚡${fmt(C.power(b))}</span>`)).join("")}</div>`, wire(r) { $$("[data-f]", r).forEach(x => x.onchange = () => { bugFilter[x.dataset.f] = x.value; refreshSheet() }) } };
  }, { tab: tab || 0 });
}
U.bugsSheet = bugsSheet;
function teamTab() {
  const team = C.teamBugs(); const syn = C.teamSynergy(team); const pl = C.teamPlant();
  const slots = [0, 1, 2].map(i => { const b = team[i]; return b ? `<button class="tslot" data-ts="${i}">${S.img("bug", b.sp, 80)}<b>${esc(C.spName(b.sp))}</b><span>Lv ${b.lv} ${typesHtml(C.sp(b.sp))}</span><small>⚡${fmt(C.power(b))}</small></button>` : `<button class="tslot empty" data-ts="${i}"><span class="plus">＋</span><b>Add a bug</b></button>` }).join("");
  const ps = pl ? C.plantSpec(pl.id) : null;
  return { html: `${tabs(sheetStack[sheetStack.length - 1], ["Bugs (" + ST().bugs.length + ")", "Battle team"])}<p class="hint">Pick up to 3 bugs and 1 native plant. The plant stands behind your team and boosts it.</p><div class="team">${slots}</div>
    <button class="pslot wide ${pl ? "full" : ""}" data-tp>${pl ? S.img("plant", ps.id, 72) + `<span><b>${esc(ps.n)}</b><small>Lv ${pl.lv} · ${NI.plantFx(ps).n}: ${NI.plantFx(ps).d.replace("{a}", NI.plantPower(ps, pl.lv))}</small></span>` : `<span class="plus">＋</span><b>Choose a support plant</b>`}</button>
    ${syn.out.length ? `<div class="card"><h3>Team synergy</h3>${syn.out.map(x => `<p class="bonus">🤝 ${x}</p>`).join("")}</div>` : `<p class="hint">Team synergy: bugs from the same family (+attack) or order (+HP) work better together.</p>`}
    <div class="row"><button class="btn" data-auto>Auto-pick strongest</button></div><p class="center">Team power ⚡ ${fmt(C.teamPower())}</p>`,
    wire(r) { $$("[data-ts]", r).forEach(x => x.onclick = () => teamPick(+x.dataset.ts)); $("[data-tp]", r).onclick = () => { if (!ST().plants.length) return toast("Grow a plant in the Seed Nursery first.", "🌱"); sheet("Choose a support plant", () => ({ html: plantList(), wire(rr) { $$("[data-plant]", rr).forEach(y => y.onclick = () => { ST().teamPlant = y.dataset.plant; C.save(); backSheet() }) } }), { push: true }) }; $("[data-auto]", r).onclick = () => { C.autoTeam(); refreshSheet() } } };
}
function teamPick(i) {
  const team = ST().team; const list = ST().bugs.filter(b => !team.includes(b.uid) || team[i] === b.uid).sort((a, b) => C.power(b) - C.power(a));
  sheet("Choose a bug", () => ({ html: `<div class="grid">${list.map(b => bugCard(b, `<span class="pw">⚡${fmt(C.power(b))}</span>`).replace("data-bug=", "data-p=")).join("")}</div>${team[i] ? `<button class="btn danger" data-rm>Remove from team</button>` : ""}`, wire(r) { $$("[data-p]", r).forEach(x => x.onclick = () => { ST().team[i] = x.dataset.p; ST().team = ST().team.filter(Boolean); C.save(); backSheet() }); const rm = $("[data-rm]", r); if (rm) rm.onclick = () => { ST().team.splice(i, 1); C.save(); backSheet() } } }), { push: true });
}
U.teamSheet = () => bugsSheet(1);
/* ---------- collection book ---------- */
let dexEl = "";
function dexSheet() {
  sheet("📖 Field Guide", s => {
    const gs = NI.D.groups.slice().sort((a, b) => a.o.localeCompare(b.o) || a.n.localeCompare(b.n));
    if (s.tab === 1) { const forms = Object.entries(NI.FORMS); return { html: `${tabs(s, ["Bug sets", "Event bugs", "Plants"])}<p class="hint">Limited bugs from seasonal events. Each one comes back only when its event returns.</p><div class="grid">${forms.map(([k, f]) => { const own = ST().owned[k]; const ev = NI.EVENTS.find(e => e.k === f.ev); return `<div class="bcard r${f.r} ${own ? "" : "unk"}">${S.img("bug", k, 80, own ? "" : "sil")}<b>${own ? esc(f.n) : "???"}</b><span class="bt">${f.types.map(t => elChip(t)).join("")}</span><small>${ev ? ev.ic + " " + ev.n : ""}</small></div>` }).join("")}</div>` } }
    if (s.tab === 2) { const ps = NI.PLANTS.slice().sort((a, b) => a.r - b.r || a.n.localeCompare(b.n)); const got = new Set(ST().plants.map(p => String(C.plantSpec(p.id).id))); return { html: `${tabs(s, ["Bug sets", "Event bugs", "Plants"])}<p class="center">${got.size} / ${ps.length} plants grown</p><div class="grid">${ps.map(p => `<div class="bcard pl r${p.r} ${got.has(String(p.id)) ? "" : "unk"}">${S.img("plant", p.id, 72, got.has(String(p.id)) ? "" : "sil")}<b>${got.has(String(p.id)) ? esc(p.n) : "???"}</b>${prarTag(p.r)}</div>`).join("")}</div>` } }
    const owned = C.speciesOwned(); const done = Object.keys(ST().sets).length;
    return { html: `${tabs(s, ["Bug sets", "Event bugs", "Plants"])}<div class="dexhead"><div><b>${owned}</b> / ${NI.BUGS.length} species</div><div><b>${done}</b> / ${gs.length} sets</div></div><p class="hint">Find every species in a family or genus set to earn a permanent bonus for those bugs: +10% coins and +5% stats.</p>
      <div class="filters"><select data-dx>${["", ...NI.ELS].map(e => `<option value="${e}" ${dexEl === e ? "selected" : ""}>${e ? EL[e].ic + " " + EL[e].n : "All types"}</option>`).join("")}</select></div>
      ${gs.map(g => { const ids = g.ids.filter(id => !dexEl || NI.BI[id].types.includes(dexEl)); if (!ids.length) return ""; const n = g.ids.filter(id => ST().owned[id]).length; return `<div class="set ${ST().sets[g.k] ? "done" : ""}"><h4>${esc(g.n)} <small>${esc(g.o)} · ${n}/${g.ids.length}${ST().sets[g.k] ? " · ✓ Set bonus" : ""}</small></h4><div class="minis">${ids.map(id => { const o = ST().owned[id], seen = ST().seen[id]; const b = NI.BI[id]; return `<button class="mini r${b.r} ${o ? "" : "unk"}" data-sp="${id}">${S.img("bug", id, 56, o ? "" : seen ? "seen" : "sil")}<i>${b.types.map(t => EL[t].ic).join("")}</i></button>` }).join("")}</div></div>` }).join("")}`,
      wire(r) { $("[data-dx]", r).onchange = e => { dexEl = e.target.value; refreshSheet() }; $$("[data-sp]", r).forEach(x => x.onclick = () => speciesInfo(x.dataset.sp)) } };
  });
}
U.dexSheet = dexSheet;
function speciesInfo(id) {
  const s = C.sp(id); const o = ST().owned[id], seen = ST().seen[id];
  if (!o && !seen) return modal(`<h2>Undiscovered</h2><div class="center">${S.img("bug", id, 120, "sil")}</div><p class="sub">${s.types.map(t => EL[t].ic + " " + EL[t].n).join(" + ")} · ${RAR[s.r].n}</p><p class="hint">Breed bugs with these types, or find its egg in the Shop or as a reward.</p><button class="cta" data-mclose>OK</button>`);
  const mine = ST().bugs.filter(b => String(b.sp) === String(id));
  modal(`<div class="hatchfx r${s.r} sm"><div class="hv" id="hv"></div></div><h2>${esc(N(s))}</h2><p class="sci"><i>${esc(s.s)}</i> · ${esc(s.fc || s.f)}</p><div class="center">${typesHtml(s)} ${rarTag(s.r)}</div><p class="sub">${esc((s.d || "").slice(0, 260))}${(s.d || "").length > 260 ? "…" : ""}</p><p class="hint">${o ? "You have " + mine.length + "." : "Seen but not yet hatched."} Unlocks at player level ${NI.bugLevelReq(s)}.</p><div class="row">${mine[0] ? `<button class="btn" data-open>Open</button>` : ""}<button class="cta" data-mclose>Close</button></div>`, m => { viewer($("#hv", m), "bug", id); const op = $("[data-open]", m); if (op) op.onclick = () => { closeModal(); bugSheet(mine[0].uid) } });
}
U.speciesInfo = speciesInfo;
/* ---------- shop ---------- */
function shop(tab) {
  sheet("🛒 Shop", s => {
    const lv = ST().lv; const t = ["Habitats", "Farms", "Buildings", "Decor", "Eggs", "Seeds", "Land"];
    let body = "";
    if (s.tab === 0) body = `<div class="shopgrid">${NI.ELS.map(e => { const lock = C.buildLock("habitat", e); const c = C.buildCost("habitat", e); return `<button class="shopi" data-hab="${e}" ${lock ? "disabled" : ""} style="--c:${EL[e].c}">${S.img("bld", "habitat:" + e, 96)}<b>${EL[e].hab}</b><small>${EL[e].n} type · holds ${NI.HAB.cap[0]}+ bugs</small><em>${lock ? "🔒 " + lock : costHtml(c)}</em></button>` }).join("")}</div><p class="hint">You have ${C.countB("habitat")} of ${C.buildLimit("habitat")} habitats.</p>`;
    if (s.tab === 1) body = `<div class="shopgrid">${["farm_nectar", "farm_greens", "farm_prey", "farm_compost"].map(k => { const B = NI.BLD[k]; const lock = C.buildLock(k); return `<button class="shopi" data-b="${k}" ${lock ? "disabled" : ""}>${S.img("bld", k, 96)}<b>${B.n}</b><small>${B.d} ${C.countB(k)}/${C.buildLimit(k)}</small><em>${lock ? "🔒 " + lock : costHtml(C.buildCost(k))}</em></button>` }).join("")}</div>`;
    if (s.tab === 2) body = `<div class="shopgrid">${["nursery", "breeding", "barrel", "weather", "training", "vault"].map(k => { const B = NI.BLD[k]; const lock = C.buildLock(k); return `<button class="shopi" data-b="${k}" ${lock ? "disabled" : ""}>${S.img("bld", k, 96)}<b>${B.n}</b><small>${B.d}</small><em>${lock ? "🔒 " + lock : costHtml(C.buildCost(k))}</em></button>` }).join("")}</div>`;
    if (s.tab === 3) body = `<div class="shopgrid">${Object.entries(NI.DECO).filter(([k, d]) => !d.ev || (ST().deco[k] || 0) > 0).map(([k, d]) => { const lock = C.buildLock("deco", null, k); return `<button class="shopi" data-d="${k}" ${lock ? "disabled" : ""}>${S.img("bld", "deco:" + k, 96)}<b>${d.n}</b><small>${d.bonus ? "+" + d.bonus.pct + "% " + (d.bonus.el === "all" ? "all habitats" : EL[d.bonus.el].n) : "Decoration"}${d.ev ? " · ×" + (ST().deco[k] || 0) + " owned" : ""}</small><em>${lock ? "🔒 " + lock : d.ev ? "Place" : costHtml({ coins: d.cost })}</em></button>` }).join("")}</div>`;
    if (s.tab === 4) { const day = C.dayNum(); const r = C.rng(day * 17 + 5); const pool = NI.BUGS.filter(b => NI.bugLevelReq(b) <= lv && b.r <= 3); const feat = []; for (let i = 0; i < 9 && pool.length; i++) { const w = C.wpick(pool, b => [10, 7, 4, 2][b.r], r); if (!feat.includes(w)) feat.push(w) } feat.sort((a, b) => a.r - b.r);
      const st0 = U.starterEggs ? U.starterEggs() : []; const homeOk = b => C.habsOf().some(h => b.types.includes(h.el));
      body = `${st0.length ? `<div class="starterhd">${U.GUIDE || ""}<p>Pick a starter egg. It hatches into a bug that lives in your ${EL[st0[0].types[0]].hab}.</p></div><div class="shopgrid">${st0.map(b => eggCard(b, { coins: 100 }, "data-starter")).join("")}</div><h3 class="sec">Today's eggs</h3>` : `<p class="hint">Today's eggs. The selection changes every day. Bugs unlock as you level up and open new habitats.</p>`}<div class="shopgrid">${feat.map(b => eggCard(b, eggPrice(b), "data-egg", !homeOk(b))).join("")}</div>
        <h3 class="sec">Mystery eggs</h3><div class="shopgrid">${[[0, { coins: 400 }], [1, { coins: 2500 }], [2, { amber: 30 }], [3, { amber: 90 }]].filter(([r]) => lv >= RAR[r].lv).map(([r, c]) => `<button class="shopi" data-myst="${r}"><span class="sic">🥚</span><b>Up to ${RAR[r].n}</b><small>A random egg you can house</small><em>${costHtml(c)}</em></button>`).join("")}</div>` }
    if (s.tab === 5) { const day = C.dayNum(); const r = C.rng(day * 29 + 1); const feat = []; for (let i = 0; i < 8; i++) { const p = C.randomSeed(Math.min(3, 1 + Math.floor(lv / 10))); if (!feat.includes(p)) feat.push(p) }
      body = `<p class="hint">Native seed packets. The selection changes daily.</p><div class="shopgrid">${feat.map(p => { const c = seedPrice(p); return `<button class="shopi pl r${p.r}" data-seed="${p.id}">${S.img("plant", p.id, 64)}<b>${esc(p.n)}</b><small>${prarTag(p.r)} ${NI.plantFx(p).n}</small><em>${costHtml(c)}</em></button>` }).join("")}</div>` }
    if (s.tab === 6) { const c = C.landCost(); body = `<div class="card center"><h3>🗺️ Island size: ${C.landSize()} × ${C.landSize()}</h3>${c ? `<p>Clear the next ring of land to make room for more habitats and buildings.</p><button class="cta" data-land ${lv < c.lv ? "disabled" : ""}>${lv < c.lv ? "🔒 Level " + c.lv : "Expand for " + costHtml({ coins: c.coins })}</button>` : `<p>Your island is fully expanded!</p>`}</div>` }
    return { html: `${tabs(s, t)}${body}`, wire(r) {
      $$("[data-hab]", r).forEach(x => x.onclick = () => { closeSheet(); U.place({ k: "habitat", el: x.dataset.hab }) });
      $$("[data-b]", r).forEach(x => x.onclick = () => { closeSheet(); U.place({ k: x.dataset.b }) });
      $$("[data-d]", r).forEach(x => x.onclick = () => { closeSheet(); U.place({ k: "deco", d: x.dataset.d }) });
      $$("[data-starter]", r).forEach(x => x.onclick = () => { const b = NI.BI[x.dataset.starter]; if (!C.can({ coins: 100 })) return toast("Not enough coins.", "🪙"); const e = C.giveEgg(b.id, "shop"); if (!C.incubate(e)) { ST().eggs = ST().eggs.filter(q => q !== e); toast("Your Hatchery nests are full.", "🥚"); return } C.spend({ coins: 100 }); sfx("coin"); toast("Egg bought! It's warming up in the Hatchery.", "🥚"); closeSheet(); hud(); C.save(); const h = C.hatchery(); if (h) IS.focus(h.uid, 26); U.tutTick && U.tutTick() });
      $$("[data-egg]", r).forEach(x => x.onclick = () => { const b = NI.BI[x.dataset.egg]; if (C.spend(eggPrice(b))) { const e = C.giveEgg(b.id, "shop"); C.incubate(e); sfx("coin"); toast("Egg bought! It's in the Hatchery.", "🥚"); hud(); C.save() } else toast("Not enough coins or Amber.", "🪙") });
      $$("[data-myst]", r).forEach(x => x.onclick = () => { const rr = +x.dataset.myst; const c = [{ coins: 400 }, { coins: 2500 }, { amber: 30 }, { amber: 90 }][rr]; if (C.spend(c)) { const e = C.giveEgg(C.randomEggKey(rr), "shop"); C.incubate(e); sfx("coin"); toast("Mystery egg bought! It's in the Hatchery.", "🥚"); hud(); C.save() } else toast("Not enough coins or Amber.", "🪙") });
      $$("[data-seed]", r).forEach(x => x.onclick = () => { const p = NI.PI[x.dataset.seed]; if (C.spend(seedPrice(p))) { ST().seeds[p.id] = (ST().seeds[p.id] || 0) + 1; sfx("coin"); toast(p.n + " seed bought!", "🌰"); hud(); C.save() } else toast("Not enough coins or Amber.", "🪙") });
      const l = $("[data-land]", r); if (l) l.onclick = () => { if (C.buyLand()) { sfx("build"); toast("Your island grew!", "🗺️"); refreshSheet(); hud() } else toast("Not enough coins.", "🪙") };
    } };
  }, { tab: tab || 0 });
}
function eggCard(b, c, attr, nohome) { return `<button class="shopi egg r${b.r}" ${attr}="${b.id}"><span class="rbadge" style="--c:${RAR[b.r].c}">${RAR[b.r].n}</span>${S.img("egg", b.id, 64)}<b>${esc(N(b))}</b><span>${typesHtml(b)}</span><small class="ern">🪙 ${fmt(C.bugRate({ sp: b.id, lv: 1, molt: 0 }) * 60)}/hr · ⏱ ${fmtT(C.hatchSecs(b.id))}</small>${nohome ? `<small class="nohome">Needs a ${b.types.map(t => EL[t].hab).join(" or ")}</small>` : ""}<em>${costHtml(c)}</em></button>` }
function eggPrice(b) { return b.r >= 2 ? { amber: [0, 0, 25, 80, 200][b.r] } : { coins: Math.round(RAR[b.r].price * (1 + NI.bugLevelReq(b) * .08)) } }
function seedPrice(p) { return p.r >= 3 ? { amber: 15 } : { coins: [150, 900, 4500][p.r] } }
U.shop = shop;
/* ---------- placement ---------- */
let placing = null;
U.place = function (o) {
  if (o.move) { const b = o.move; placing = { move: b }; IS.startPlace({ fp: C.fpOf(b), proto: Object.assign({}, b), x: b.x, z: b.z, ignore: b }) }
  else { const lock = C.buildLock(o.k, o.el, o.d); if (lock) return toast(lock, "🔒"); const c = C.buildCost(o.k, o.el, o.d); if (!C.can(c)) return toast("You need " + fmt(c.coins) + " coins.", "🪙"); const fp = o.k === "habitat" ? 3 : o.k === "deco" ? NI.DECO[o.d].fp : NI.BLD[o.k].fp; placing = o; const proto = { k: o.k, el: o.el, d: o.d, food: NI.BLD[o.k] && NI.BLD[o.k].food }; IS.startPlace({ fp, proto }) }
  $("#placebar").classList.remove("hidden"); document.body.classList.add("placing"); $("#placeName").textContent = o.move ? "Move " + bName(o.move) : (o.k === "habitat" ? EL[o.el].hab : o.k === "deco" ? NI.DECO[o.d].n : NI.BLD[o.k].n) + (o.move ? "" : " · " + fmt((C.buildCost(o.k, o.el, o.d).coins || 0)) + " 🪙");
  U.tutTick && U.tutTick();
};
IS.onGhost = ok => { $("#placeOk").disabled = !ok };
function endPlace() { IS.cancelPlace(); placing = null; $("#placebar").classList.add("hidden"); document.body.classList.remove("placing"); U.tutTick && U.tutTick() }
function confirmPlace() {
  const g = IS.ghostPos(); if (!g || !g.ok || !placing) return;
  if (placing.move) { C.moveBuild(placing.move, g.x, g.z); endPlace(); return }
  const b = C.buy(placing.k, g.x, g.z, { el: placing.el, d: placing.d }); const o = placing; endPlace();
  if (!b) return toast("Can't build that right now.", "⚠️"); sfx("build"); toast(bName(b) + " built!", "🔨"); hud();
  if (b.k === "habitat") { const hl = C.homeless().filter(x => C.sp(x.sp).types.includes(b.el)); for (const x of hl) if (!C.placeBug(x, b)) break; if (hl.length) toast("Homeless bugs moved into your new habitat.", "🏡") }
}
U.isPlacing = () => !!placing;
document.addEventListener("DOMContentLoaded", () => { $("#placeOk").onclick = confirmPlace; $("#placeNo").onclick = endPlace; $("#sheetClose").onclick = closeSheet; $("#sheetBack").onclick = backSheet });
})();
