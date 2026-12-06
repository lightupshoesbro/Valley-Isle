/* Native Isle: mini-games for island events and the winter festival. Moth Light Survey, Lantern Count, Pollinator Path and Seed Bank Match. */
(function () {
"use strict";
const NI = window.NI, C = window.NIC, S = window.NIS;
const M = {}; window.NIMini = M;
const $ = s => document.querySelector(s);
const imgCache = {};
function bugImg(key) { if (imgCache[key]) return imgCache[key]; const im = new Image(); const u = S.now("bug", key, 64); im.src = u; return imgCache[key] = im }
function plantImg(id) { const k = "p" + id; if (imgCache[k]) return imgCache[k]; const im = new Image(); im.src = S.now("plant", id, 64); return imgCache[k] = im }
let run = null;
function open(kind, done) {
  if (run && run.raf) cancelAnimationFrame(run.raf);
  const el = $("#mini"); el.classList.remove("hidden");
  const title = { moth: "Moth Light Survey", lantern: "Lantern Count", path: "Pollinator Path", match: "Seed Bank Match" }[kind];
  const help = { moth: "Tap moths as they land on the lit sheet. Golden ones are rare and worth more. Don't tap the wasps!", lantern: "Tap the floating lanterns to light the festival path. Gold lanterns are worth triple. Avoid the snowballs!", path: "The bee wants nectar from one flower color at a time. Tap only flowers of that color to build a combo.", match: "Flip seed packets to find matching pairs. Faster matches score more." }[kind];
  el.innerHTML = `<div class="mhead"><b>${title}</b><span id="mScore">0</span><span id="mTime"></span><button class="x" id="mClose">✕</button></div><canvas id="mCan"></canvas><div class="mstart" id="mStart"><h2>${title}</h2><p>${help}</p><button class="cta" id="mGo">Start</button></div>`;
  $("#mClose").onclick = () => finish(true);
  $("#mGo").onclick = () => { $("#mStart").remove(); begin(kind) };
  run = { kind, done, score: 0, over: false };
  if (kind === "match") { const ps = NI.PLANTS.filter(p => p.r <= 2).slice(0, 40); run.deck = []; const r = C.rng(Date.now() % 100000); const pick = []; while (pick.length < 8) { const p = ps[Math.floor(r() * ps.length)]; if (!pick.includes(p)) pick.push(p) } pick.forEach(p => plantImg(p.id)); run.pick = pick }
  if (kind === "moth") { run.moths = NI.BUGS.filter(b => ["moth", "sphinx"].includes(b.ty)).slice(0, 14); run.moths.forEach(b => bugImg(b.id)); bugImg(NI.BUGS.find(b => b.ty === "wasp").id) }
  if (kind === "path") bugImg(NI.BUGS.find(b => b.ty === "bumble" || b.ty === "bee").id);
}
function begin(kind) {
  const c = $("#mCan"); const W = c.clientWidth, H = c.clientHeight; const dpr = Math.min(2, devicePixelRatio || 1); c.width = W * dpr; c.height = H * dpr; const x = c.getContext("2d"); x.scale(dpr, dpr);
  Object.assign(run, { c, x, W, H, t0: performance.now(), dur: kind === "match" ? 60 : kind === "path" ? 40 : 30, items: [], fx: [], combo: 0, next: 0 });
  if (kind === "match") setupMatch();
  if (kind === "path") { run.want = 0; run.wantT = 0 }
  c.onpointerdown = e => { const r = c.getBoundingClientRect(); tap(e.clientX - r.left, e.clientY - r.top) };
  run.raf = requestAnimationFrame(loop);
}
const COLS = [["#f39a1c", "orange poppies"], ["#9a6ad6", "purple sage"], ["#f3d13a", "yellow goldfields"], ["#f6f2f8", "white buckwheat"], ["#e64a8a", "pink clarkia"]];
function loop(ts) {
  if (!run || run.over || !run.x) return; run.raf = requestAnimationFrame(loop); run.dt = Math.min(.05, (ts - (run.lt || ts)) / 1000) || 1 / 60; run.lt = ts;
  const { x, W, H } = run; const t = (ts - run.t0) / 1000; const left = Math.max(0, run.dur - t); $("#mTime").textContent = "⏱ " + Math.ceil(left); $("#mScore").textContent = run.score;
  if (left <= 0) return finish(false);
  const k = run.kind;
  // background
  if (k === "moth") { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0a1024"); g.addColorStop(1, "#1d2a3a"); x.fillStyle = g; x.fillRect(0, 0, W, H); const sx = W * .12, sy = H * .14, sw = W * .76, sh = H * .66; const gl = x.createRadialGradient(W / 2, sy, 10, W / 2, sy + sh / 2, sh); gl.addColorStop(0, "rgba(255,250,220,.35)"); gl.addColorStop(1, "rgba(255,250,220,0)"); x.fillStyle = gl; x.fillRect(0, 0, W, H); x.fillStyle = "#f4f0e2"; x.fillRect(sx, sy, sw, sh); x.fillStyle = "#ffe9a0"; x.beginPath(); x.arc(W / 2, sy - 12, 12, 0, 7); x.fill(); run.sheet = [sx, sy, sw, sh] }
  else if (k === "lantern") { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0b1a33"); g.addColorStop(1, "#2a4a6a"); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 60; i++) { const px = (i * 97 + t * 20 * (1 + i % 3)) % W, py = (i * 53 + t * 40 * (1 + i % 2)) % H; x.beginPath(); x.arc(px, py, 1.5 + i % 2, 0, 7); x.fill() } x.fillStyle = "#e8f2fa"; x.fillRect(0, H * .88, W, H * .12) }
  else if (k === "path") { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#9ad06a"); g.addColorStop(1, "#5a9a3a"); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(255,255,255,.9)"; x.fillRect(W / 2 - 120, 8, 240, 44); x.fillStyle = COLS[run.want][0]; x.beginPath(); x.arc(W / 2 - 92, 30, 13, 0, 7); x.fill(); x.strokeStyle = "#333"; x.lineWidth = 1; x.stroke(); x.fillStyle = "#223"; x.font = "bold 15px system-ui"; x.fillText("Nectar from " + COLS[run.want][1], W / 2 - 72, 35); if (run.combo > 1) { x.fillStyle = "#fff"; x.font = "bold 18px system-ui"; x.fillText("Combo ×" + run.combo, 14, H - 18) } }
  else if (k === "match") { x.fillStyle = "#f3ead6"; x.fillRect(0, 0, W, H) }
  // spawn
  if (k !== "match" && t > run.next) {
    if (k === "moth") { const [sx, sy, sw, sh] = run.sheet; const wasp = Math.random() < .14; const rare = !wasp && Math.random() < .12; const b = wasp ? NI.BUGS.find(q => q.ty === "wasp") : run.moths[Math.floor(Math.random() * run.moths.length)]; run.items.push({ x: sx + 30 + Math.random() * (sw - 60), y: sy + 30 + Math.random() * (sh - 60), born: t, life: 1.1 + Math.random() * 1.1 - t / 60, key: b.id, wasp, rare, s: 56 }); run.next = t + .35 + Math.random() * .45 - t / 120 }
    if (k === "lantern") { const snow = Math.random() < .18; const gold = !snow && Math.random() < .15; run.items.push({ x: 30 + Math.random() * (W - 60), y: H + 30, vy: -(50 + Math.random() * 60 + t * 2.5), born: t, snow, gold, s: snow ? 22 : 26, sway: Math.random() * 6 }); run.next = t + .3 + Math.random() * .35 }
    if (k === "path") { const ci = Math.random() < .45 ? run.want : Math.floor(Math.random() * COLS.length); run.items.push({ x: 30 + Math.random() * (W - 60), y: 80 + Math.random() * (H - 140), born: t, life: 1.8 + Math.random(), ci, s: 26 }); run.next = t + .28 + Math.random() * .3; if (t > run.wantT + 6) { run.wantT = t; run.want = Math.floor(Math.random() * COLS.length) } }
  }
  // draw items
  run.items = run.items.filter(it => {
    if (k === "moth") { const a = t - it.born; if (a > it.life) return false; const sc = Math.min(1, a * 5) * (a > it.life - .2 ? (it.life - a) * 5 : 1); x.save(); x.translate(it.x, it.y); x.scale(sc, sc); if (it.rare) { x.shadowColor = "#ffd23f"; x.shadowBlur = 20 } const im = bugImg(it.key); if (im.complete) x.drawImage(im, -it.s / 2, -it.s / 2, it.s, it.s); x.restore(); return true }
    if (k === "lantern") { it.y += it.vy * run.dt; const px = it.x + Math.sin(t * 2 + it.sway) * 10; it.px = px; if (it.y < -40) return false; if (it.snow) { x.fillStyle = "#ffffff"; x.beginPath(); x.arc(px, it.y, it.s, 0, 7); x.fill(); x.strokeStyle = "#cfe0f0"; x.stroke() } else { x.fillStyle = it.gold ? "#ffd23f" : "#e8463a"; x.shadowColor = it.gold ? "#ffe9a0" : "#ff9a5a"; x.shadowBlur = 18; x.beginPath(); x.ellipse(px, it.y, it.s * .8, it.s, 0, 0, 7); x.fill(); x.shadowBlur = 0; x.fillStyle = "#3a2a1a"; x.fillRect(px - 8, it.y - it.s - 4, 16, 5); x.fillRect(px - 6, it.y + it.s - 1, 12, 4); x.fillStyle = "rgba(255,240,180,.8)"; x.beginPath(); x.ellipse(px, it.y, it.s * .35, it.s * .55, 0, 0, 7); x.fill() } return true }
    if (k === "path") { const a = t - it.born; if (a > it.life) return false; const sc = Math.min(1, a * 4) * (a > it.life - .25 ? (it.life - a) * 4 : 1); x.save(); x.translate(it.x, it.y); x.scale(sc, sc); x.fillStyle = COLS[it.ci][0]; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(Math.cos(i * 1.257) * 12, Math.sin(i * 1.257) * 12, 11, 7, i * 1.257, 0, 7); x.fill() } x.fillStyle = "#f3c623"; x.beginPath(); x.arc(0, 0, 6, 0, 7); x.fill(); x.restore(); return true }
    return true;
  });
  if (k === "path" && run.bee) { const im = bugImg(NI.BUGS.find(b => b.ty === "bumble" || b.ty === "bee").id); run.bee.x += (run.bee.tx - run.bee.x) * .2; run.bee.y += (run.bee.ty - run.bee.y) * .2; if (im.complete) x.drawImage(im, run.bee.x - 26, run.bee.y - 26, 52, 52) }
  if (k === "match") drawMatch(t);
  // floating text
  run.fx = run.fx.filter(f => { f.y -= 1; f.l--; x.globalAlpha = Math.max(0, f.l / 40); x.fillStyle = f.c; x.font = "bold 20px system-ui"; x.fillText(f.s, f.x - 14, f.y); x.globalAlpha = 1; return f.l > 0 });
}
function pop(px, py, s, c) { run.fx.push({ x: px, y: py, s, c: c || "#fff", l: 40 }) }
function tap(px, py) {
  if (!run || run.over) return; const k = run.kind; const t = (performance.now() - run.t0) / 1000;
  if (k === "match") return tapMatch(px, py, t);
  for (let i = run.items.length - 1; i >= 0; i--) {
    const it = run.items[i]; const ix = it.px != null ? it.px : it.x; if (Math.hypot(px - ix, py - it.y) > (it.s || 28) * .9 + 8) continue;
    run.items.splice(i, 1);
    if (k === "moth") { if (it.wasp) { run.score = Math.max(0, run.score - 15); pop(px, py, "-15", "#ff6a5a") } else { const v = it.rare ? 40 : 10; run.score += v; pop(px, py, "+" + v, it.rare ? "#ffd23f" : "#fff") } }
    if (k === "lantern") { if (it.snow) { run.score = Math.max(0, run.score - 10); pop(px, py, "-10", "#9ad8ff") } else { const v = it.gold ? 30 : 10; run.score += v; pop(px, py, "+" + v, it.gold ? "#ffd23f" : "#ffb08a") } }
    if (k === "path") { run.bee = run.bee || { x: px, y: py }; run.bee.tx = px; run.bee.ty = py; if (it.ci === run.want) { run.combo++; const v = 5 + Math.min(10, run.combo) * 2; run.score += v; pop(px, py, "+" + v, "#fff") } else { run.combo = 0; run.t0 -= 2000; pop(px, py, "-2s", "#ff6a5a") } }
    U && U.sfx && U.sfx("tap"); return;
  }
}
const U = window.NIU;
/* ---- match ---- */
function setupMatch() {
  const cards = run.pick.concat(run.pick).map((p, i) => ({ p, i, open: false, done: false })); for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[cards[i], cards[j]] = [cards[j], cards[i]] }
  run.cards = cards; run.sel = []; run.lock = 0;
}
function cardRect(i) { const { W, H } = run; const cols = 4, rows = 4; const gw = Math.min(W - 24, (H - 40) * .9), cw = gw / cols - 10, ch = Math.min(cw * 1.25, (H - 60) / rows - 10); const ox = (W - (cw + 10) * cols) / 2 + 5, oy = (H - (ch + 10) * rows) / 2 + 5; return [ox + (i % cols) * (cw + 10), oy + Math.floor(i / cols) * (ch + 10), cw, ch] }
function drawMatch(t) {
  const { x } = run; run.cards.forEach((c, i) => { const [cx, cy, cw, ch] = cardRect(i); x.fillStyle = c.done ? "#cfe8c0" : c.open ? "#fffaf0" : "#7aa04a"; x.strokeStyle = "#4a6a2a"; x.lineWidth = 2; x.beginPath(); x.roundRect(cx, cy, cw, ch, 10); x.fill(); x.stroke();
    if (c.open || c.done) { const im = plantImg(c.p.id); if (im.complete) x.drawImage(im, cx + cw * .1, cy + 4, cw * .8, cw * .8); x.fillStyle = "#333"; x.font = "bold 10px system-ui"; x.textAlign = "center"; x.fillText(c.p.n.slice(0, 16), cx + cw / 2, cy + ch - 8); x.textAlign = "left" } else { x.fillStyle = "#f3ead6"; x.font = "26px system-ui"; x.textAlign = "center"; x.fillText("🌰", cx + cw / 2, cy + ch / 2 + 9); x.textAlign = "left" } });
  if (run.lock && performance.now() > run.lock) { run.sel.forEach(c => c.open = false); run.sel = []; run.lock = 0 }
}
function tapMatch(px, py, t) {
  if (run.lock) return; const i = run.cards.findIndex((c, j) => { const [cx, cy, cw, ch] = cardRect(j); return px >= cx && px <= cx + cw && py >= cy && py <= cy + ch }); if (i < 0) return; const c = run.cards[i]; if (c.open || c.done) return;
  c.open = true; run.sel.push(c);
  if (run.sel.length === 2) { const [a, b] = run.sel; if (a.p === b.p) { a.done = b.done = true; run.sel = []; const v = 20 + Math.max(0, Math.round(30 - t / 2)); run.score += v; const [cx, cy] = cardRect(i); pop(cx + 20, cy, "+" + v, "#3a7a2a"); if (run.cards.every(q => q.done)) { run.score += Math.round((run.dur - t) * 4); setTimeout(() => finish(false), 400) } } else run.lock = performance.now() + 700 }
}
function finish(quit) {
  if (!run || run.over) return; run.over = true; cancelAnimationFrame(run.raf); const sc = run.score; const cb = run.done; const el = $("#mini");
  if (quit && sc === 0) { el.classList.add("hidden"); el.innerHTML = ""; run = null; return }
  el.insertAdjacentHTML("beforeend", `<div class="mstart"><h2>${quit ? "Stopped" : "Time's up!"}</h2><p class="big">Score: <b>${sc}</b></p><button class="cta" id="mDone">Collect</button></div>`);
  $("#mDone").onclick = () => { el.classList.add("hidden"); el.innerHTML = ""; run = null; cb && cb(sc) };
}
M.open = open;
})();
