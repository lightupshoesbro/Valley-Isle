/* Native Isle: interface part 2. Arena and leagues, Trail, Titans, events, island mini-games, challenges, gifts, weather card, settings, level-ups, tutorial and start-up. */
(function () {
"use strict";
const NI = window.NI, C = window.NIC, S = window.NIS, IS = window.NIIsland, BT = window.NIBattle, U = window.NIU, MG = window.NIMini;
const { $, $$, esc, sheet, refreshSheet, closeSheet, modal, closeModal, toast, sfx, tabs, rewardModal, rewardsHtml, rarTag, elChip, costHtml, cur } = U;
const fmt = C.fmt, fmtT = C.fmtT, EL = NI.EL, RAR = NI.RAR;
const ST = () => C.ST;
const typesHtml = s => `<span class="tpills">${s.types.map(t => `<span class="tpill" style="--c:${EL[t].c}"><i>${EL[t].ic}</i>${EL[t].n}</span>`).join("")}</span>`;
/* ================= battle hub ================= */
function avgLv() { const t = C.teamBugs(); return t.length ? t.reduce((a, b) => a + b.lv, 0) / t.length : 1 }
function maxRFor(lv) { return lv < 4 ? 0 : lv < 9 ? 1 : lv < 16 ? 2 : lv < 26 ? 3 : 4 }
function arenaOpps() {
  const s = ST(); const a = s.arena; const lg = C.leagueOf(s.trophies);
  if (!a.opp || C.now() - a.oppAt > 30 * 60000 || a.oppLg !== lg) {
    const seed = Math.floor(Math.random() * 1e9); const r = C.rng(seed); const base = avgLv(); const maxR = Math.min(4, Math.max(maxRFor(base), NI.LEAGUES[lg].egg));
    const used = new Set(); a.opp = [0, 1, 2].map(d => { const lv = Math.max(1, base + [-1.2, .2, 1.8][d] + lg * .3); const t = BT.genTeam(seed + d * 101, { lv, maxR: Math.min(4, maxR + (d === 2 ? 1 : 0)), minR: d === 2 ? Math.max(0, maxR - 1) : null }); let nm; do { nm = C.pick(NI.RANGER_FIRST, r) + " " + C.pick(NI.RANGER_LAST, r) } while (used.has(nm.split(" ")[0])); used.add(nm.split(" ")[0]); return { name: nm, d, team: t.team, plant: t.plant, tr: Math.max(0, s.trophies + Math.round((r() - .4) * 120)), bd: C.pick(NI.BACKDROPS, r) } });
    a.oppAt = C.now(); a.oppLg = lg; C.save();
  }
  return a.opp;
}
function oppPower(o) { return o.team.reduce((a, t) => a + C.power(t), 0) }
U.arena = function (tab) {
  if (!C.teamBugs().length) C.autoTeam();
  sheet("⚔️ Battle", s => {
    const st = ST(); const lg = C.leagueOf(st.trophies); const L = NI.LEAGUES[lg], NL = NI.LEAGUES[lg + 1];
    if (s.tab === 1) return trailTab(s);
    if (s.tab === 2) return titanTab(s);
    const opps = st.tut >= 0 ? [tutOpp()] : arenaOpps();
    const team = C.teamBugs(); const pl = C.teamPlant();
    return { html: `${tabs(s, ["Arena", "Trail", "Titans"])}
      <div class="league" style="--c:${L.c}"><span class="lic">${L.ic}</span><div><b>${L.n} League</b><small>🏆 ${fmt(st.trophies)}${NL ? " · next: " + NL.n + " at " + fmt(NL.t) : " · top league!"}</small><div class="pbar"><i style="width:${NL ? Math.min(100, (st.trophies - L.t) / (NL.t - L.t) * 100) : 100}%"></i></div></div></div>
      <div class="chest"><span>🎁 Field chest</span><div class="pips">${[0, 1, 2].map(i => `<i class="${i < st.arena.chest ? "on" : ""}"></i>`).join("")}</div><small>Win 3 battles for an egg</small></div>
      <div class="myteam" data-teamedit>${team.map(b => S.img("bug", b.sp, 56)).join("")}${pl ? S.img("plant", C.plantSpec(pl.id).id, 52) : ""}<span><b>Your team</b><small>⚡ ${fmt(C.teamPower())} · tap to edit</small></span></div>
      <h3 class="sec">Choose an opponent</h3>
      ${opps.map((o, i) => `<button class="opp d${o.d}" data-opp="${i}"><div class="oh"><b>${esc(o.name)}</b><span class="dif">${["Easy", "Fair", "Hard"][o.d]}</span></div><div class="ot">${o.team.map(t => S.img("bug", t.sp, 52)).join("")}${S.img("plant", o.plant.id, 46)}</div><div class="of"><small>Lv ${Math.round(o.team.reduce((a, t) => a + t.lv, 0) / o.team.length)} · ⚡ ${fmt(oppPower(o))}</small><small>🏆 +${[18, 25, 34][o.d]} · 🪙 ${fmt(winCoins(o.d))}</small></div></button>`).join("")}
      ${st.tut >= 0 ? "" : `<button class="btn" data-refresh>🔄 New opponents ${fmtT((st.arena.oppAt + 30 * 60000 - C.now()) / 1000)}</button>`}`,
      wire(r) { $$("[data-opp]", r).forEach(x => x.onclick = () => fightArena(opps[+x.dataset.opp])); $("[data-teamedit]", r).onclick = () => U.teamSheet(); const rf = $("[data-refresh]", r); if (rf) rf.onclick = () => { if (C.spend({ amber: 1 })) { st.arena.opp = null; refreshSheet(); hud() } else toast("Refreshing early costs 1 Amber.", "🟠") } } };
  }, { tab: tab || 0 });
};
function winCoins(d) { return Math.round((120 + ST().lv * 45) * [1, 1.35, 1.8][d]) }
function tutOpp() { const pool = NI.BUGS.filter(b => b.r === 0 && b.types.length === 1 && ["grass", "leaf"].includes(b.types[0])); return { name: "Trainee Wren", d: 0, team: [{ sp: pool[0].id, lv: 1 }], plant: { id: NI.PLANTS[0].id, lv: 1 }, tr: 0, bd: "grass" } }
function needTeam() { if (!C.teamBugs().length) { toast("Add bugs to your battle team first.", "⚔️"); U.teamSheet(); return true } return false }
function startFight(cfg) { closeSheet(); IS.pause(true); BT.onClose = () => { IS.pause(false); hud(); U.tutTick && U.tutTick() }; BT.start(cfg) }
function fightArena(o) {
  if (needTeam()) return; const tut = ST().tut >= 0;
  startFight({ mode: tut ? "tutorial" : "arena", title: (tut ? "Practice vs " : "Arena vs ") + o.name, teamA: C.teamBugs(), plantA: C.teamPlant(), foes: o.team, foePlant: o.plant, bd: o.bd, skill: 1 + o.d,
    onEnd(res, show) {
      const st = ST(); const rew = {}; let html;
      if (res.win) {
        const tr = [18, 25, 34][o.d]; const before = C.leagueOf(st.trophies); st.trophies += tut ? 0 : tr; st.arena.wins++; st.arena.streak++; C.inc("arenaWin"); C.inc("battle");
        rew.coins = winCoins(o.d); rew.food = 60 + st.lv * 12; C.addXP(25 + st.lv * 3 + o.d * 10);
        const got = C.grant(rew, "arena"); let extra = "";
        if (res.capturedPlant && Math.random() < .35) { st.seeds[res.capturedPlant] = (st.seeds[res.capturedPlant] || 0) + 1; got.push(["seed", res.capturedPlant]); extra += `<p class="bonus">🌱 You captured a seed from their ${esc(C.plantSpec(res.capturedPlant).n)}!</p>` }
        if (!tut) { st.arena.chest++; if (st.arena.chest >= 3) { st.arena.chest = 0; const lg = C.leagueOf(st.trophies); const e = C.giveEgg(C.randomEggKey(Math.min(4, NI.LEAGUES[lg].egg + 1)), "chest"); got.push(["egg", e.sp]); extra += `<p class="bonus">🎁 Field chest opened!</p>` } }
        const after = C.leagueOf(st.trophies); if (after > before && after > st.bestLeague) { st.bestLeague = after; const L = NI.LEAGUES[after]; const e = C.giveEgg(C.randomEggKey(L.egg), "league"); got.push(["egg", e.sp]); C.add("amber", 5 * after); got.push(["amber", 5 * after]); extra += `<p class="bonus">${L.ic} Promoted to the ${L.n} League!</p>` }
        if (C.activeEvent()) { const v = C.evTokens(8 + o.d * 4); got.push(["tokens", v]) }
        C.inc("superEff", res.stats.superEff); C.inc("stun", res.stats.stun); C.inc("plantSkill", res.stats.plantSkill);
        html = `<h1 class="win">Victory!</h1><p class="sub">${tut ? "" : "🏆 +" + tr + " trophies"}</p>${extra}${rewardsHtml(got)}`;
      } else { const lose = tut ? 0 : [8, 12, 15][o.d]; st.trophies = Math.max(0, st.trophies - lose); st.arena.streak = 0; st.arena.losses++; C.addXP(8); C.grant({ coins: Math.round(winCoins(o.d) * .15) }); html = `<h1 class="lose">${res.fled ? "You retreated" : "Defeat"}</h1><p class="sub">${lose ? "🏆 -" + lose + " trophies. " : ""}Level up your bugs, try types that are strong against theirs, or pick an easier opponent.</p>` }
      st.arena.opp = null; C.save(); show(html + `<button class="cta" data-close="ok">Continue</button>`, () => { if (tut) U.tutAdvance && U.tutAdvance("battle") });
    } });
}
/* ----- trail ----- */
function stageCfg(ri, si) {
  const R = NI.REGIONS[ri]; const boss = si === NI.STAGES_PER - 1; const lv = Math.max(1, R.lv + si * .75 + (boss ? 2 : 0));
  const t = BT.genTeam(ri * 1000 + si * 37 + 11, { lv, maxR: Math.min(4, Math.floor(ri / 1.6) + (si >= 6 ? 1 : 0) + (boss ? 1 : 0)), els: R.els });
  return { R, boss, lv: Math.round(lv), team: t.team, plant: t.plant };
}
function trailTab(s) {
  const st = ST();
  return { html: `${tabs(s, ["Arena", "Trail", "Titans"])}<p class="hint">Hike across Native Isle's wild regions. Every 10th stage is a ranger boss. First clears give big rewards.</p>
    ${NI.REGIONS.map((R, ri) => { const lock = st.lv < R.lv; const cleared = Array.from({ length: NI.STAGES_PER }, (_, i) => st.trail[ri + "-" + i] || 0); const n = cleared.filter(Boolean).length;
      return `<div class="region ${lock ? "locked" : ""}" style="--bg:url()"><div class="rh"><b>${esc(R.n)}</b><small>${R.els.map(e => EL[e].ic).join("")} · ${lock ? "🔒 Level " + R.lv : n + "/" + NI.STAGES_PER + " cleared"}</small></div>${lock ? "" : `<div class="stages">${cleared.map((c, i) => { const prevOk = i === 0 ? (ri === 0 || st.trail[(ri - 1) + "-" + (NI.STAGES_PER - 1)]) : cleared[i - 1]; return `<button class="stage ${c ? "done" : ""} ${i === NI.STAGES_PER - 1 ? "boss" : ""}" data-st="${ri}-${i}" ${prevOk || c ? "" : "disabled"}>${i === NI.STAGES_PER - 1 ? "👑" : i + 1}<small>${c ? "★".repeat(c) : ""}</small></button>` }).join("")}</div>`}</div>` }).join("")}`,
    wire(r) { $$("[data-st]", r).forEach(x => x.onclick = () => { const [ri, si] = x.dataset.st.split("-").map(Number); stagePreview(ri, si) }) } };
}
function stagePreview(ri, si) {
  const c = stageCfg(ri, si); const first = !ST().trail[ri + "-" + si];
  const rew = trailRew(ri, si, first);
  modal(`<h2>${esc(c.R.n)} · ${c.boss ? "Boss" : "Stage " + (si + 1)}</h2><p class="sub">${NI.BD_N[c.R.bd]} · enemy level ${c.lv}</p><div class="ot center">${c.team.map(t => `<span class="mini">${S.img("bug", t.sp, 64)}<i>${C.sp(t.sp).types.map(e => EL[e].ic).join("")}</i></span>`).join("")}<span class="mini">${S.img("plant", c.plant.id, 56)}</span></div><p class="hint">${first ? "First clear rewards:" : "Replay rewards:"}</p>${rewardsHtml(Object.entries(rew).map(([k, v]) => [k, v]).filter(([k]) => k !== "egg" && k !== "seedR"))}${rew.egg ? `<p class="bonus">🥚 Plus a ${RAR[+rew.egg.slice(1)].n} or lower egg</p>` : ""}${rew.seedR ? `<p class="bonus">🌱 Plus a random seed</p>` : ""}<div class="row"><button class="btn" data-mclose>Back</button><button class="cta" data-go>Battle</button></div>`, m => $("[data-go]", m).onclick = () => { closeModal(); if (needTeam()) return; startFight({ mode: "trail", title: c.R.n + (c.boss ? " · Boss" : " · Stage " + (si + 1)), teamA: C.teamBugs(), plantA: C.teamPlant(), foes: c.team, foePlant: c.plant, bd: c.R.bd, skill: 1 + ri * .3 + (c.boss ? 1 : 0), onEnd(res, show) { let html; if (res.win) { const stars = res.hpLeft > .6 ? 3 : res.hpLeft > .3 ? 2 : 1; const key = ri + "-" + si; const was = ST().trail[key] || 0; ST().trail[key] = Math.max(was, stars); C.inc("trail"); C.addXP(20 + c.lv * 4); const got = C.grant(rew, "trail"); if (C.activeEvent()) got.push(["tokens", C.evTokens(6)]); if (res.capturedPlant && Math.random() < .25) { ST().seeds[res.capturedPlant] = (ST().seeds[res.capturedPlant] || 0) + 1; got.push(["seed", res.capturedPlant]) } html = `<h1 class="win">Stage cleared!</h1><p class="stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</p>${rewardsHtml(got)}` } else html = `<h1 class="lose">${res.fled ? "You retreated" : "Defeat"}</h1><p class="sub">Strengthen your team and try again.</p>`; C.save(); show(html + `<button class="cta" data-close="ok">Continue</button>`, () => U.arena(1)) } }) });
}
function trailRew(ri, si, first) { const boss = si === NI.STAGES_PER - 1; const base = 150 * (1 + ri * 1.6) * (1 + si * .15); if (!first) return { coins: Math.round(base * .35) }; const r = { coins: Math.round(base), food: Math.round(80 * (1 + ri)) }; if (si % 3 === 2) r.water = 20 + ri * 10; if (si === 4) r.seedR = 1; if (boss) { r.egg = "r" + Math.min(4, 1 + Math.floor(ri / 1.5)); r.shells = 2 + ri * 2; r.amber = 5 + ri * 2 } return r }
/* ----- titans ----- */
function titanTab(s) {
  const st = ST(); const tt = C.titanToday(); const b = C.sp(tt.base); const lock = st.lv < 7;
  return { html: `${tabs(s, ["Arena", "Trail", "Titans"])}<div class="titan" style="--c:${EL[tt.el].c}"><div class="tv" id="tv"></div><div><h2>${esc(tt.n)}</h2><p class="sub">${typesHtml({ types: tt.types })} · Changes in ${fmtT(tt.endsIn / 1000)}</p><p>A giant ${esc(NI.displayName(b))} has appeared on the island. Titans have huge HP, resist stuns, and get angrier as they weaken.</p><p class="hint">Attempts left today: <b>${st.titans.tries}</b> / 3</p>${C.curWx().fx.titan ? `<p class="bonus">${C.curWx().ic} ${C.curWx().n}: Titan rewards +50%!</p>` : ""}</div></div>
    ${lock ? `<div class="empty">🔒 Titans unlock at level 7.</div>` : NI.TITAN_DIFF.map((d, i) => { const beat = st.titans.beat[tt.idx + "-" + i]; const r = titanRew(i); return `<button class="opp" data-ti="${i}" ${st.titans.tries <= 0 || st.lv < d.lv - 4 ? "disabled" : ""}><div class="oh"><b>${d.n}</b><span class="dif">Lv ${d.lv}</span></div><div class="of"><small>🐚 ${r.shells} · 🟠 ${r.amber} · 🪙 ${fmt(r.coins)}${i >= 1 ? " · 🥚 chance" : ""}</small><small>${beat ? "✓ Beaten" : st.lv < d.lv - 4 ? "🔒 Level " + (d.lv - 4) : ""}</small></div></button>` }).join("")}`,
    wire(r) { const tv = $("#tv", r); if (tv) U.viewer(tv, "bug", tt.base); $$("[data-ti]", r).forEach(x => x.onclick = () => fightTitan(+x.dataset.ti)) } };
}
function titanRew(i) { const m = NI.TITAN_DIFF[i].mult * (C.curWx().fx.titan ? 1.5 : 1); return { shells: Math.round(2 * m), amber: Math.round(3 * m), coins: Math.round(800 * m * (1 + ST().lv * .05)) } }
function fightTitan(i) {
  if (needTeam()) return; const st = ST(); if (st.titans.tries <= 0) return; const tt = C.titanToday(); const d = NI.TITAN_DIFF[i];
  st.titans.tries--; C.save();
  startFight({ mode: "titan", title: tt.n + " · " + d.n, teamA: C.teamBugs(), plantA: C.teamPlant(), foes: [{ sp: tt.base, lv: d.lv, molt: Math.min(3, Math.floor(d.lv / 10)) }], foePlant: null, bd: { venom: "desert", frost: "alpine", stream: "creek", earth: "oak", silk: "sage", night: "night", ember: "desert" }[tt.el] || "sage", boss: { hp: d.hp * 1.5, n: tt.n, types: tt.types, skill: tt.skill, atk: 1.05 }, skill: 2,
    onEnd(res, show) { let html; if (res.win) { const rew = titanRew(i); if (i >= 1 && Math.random() < .3 + i * .1) rew.egg = "r" + Math.min(4, 2 + Math.floor(i / 2)); st.titans.beat[tt.idx + "-" + i] = 1; C.inc("titan"); C.addXP(80 * (i + 1)); const got = C.grant(rew, "titan"); if (C.activeEvent()) got.push(["tokens", C.evTokens(15 + i * 10)]); html = `<h1 class="win">Titan defeated!</h1>${rewardsHtml(got)}` } else html = `<h1 class="lose">The Titan wins</h1><p class="sub">Titans hit hard. Bring bugs with types strong against ${tt.types.map(t => EL[t].n).join(" and ")}, and use shields and heals.</p>`; C.save(); show(html + `<button class="cta" data-close="ok">Continue</button>`, () => U.arena(2)) } });
}
/* ================= events ================= */
function evTrackHtml(ev, es) {
  return `<div class="track">${ev.track.map(([pts, r], i) => { const got = i < es.claimed, ready = !got && es.pts >= pts; const k = Object.keys(r)[0], v = r[k]; let ic = "", nm = ""; if (k === "egg") { ic = S.img("bug", v, 56, ST().owned[v] ? "" : "seen"); nm = NI.FORMS[v] ? NI.FORMS[v].n : "Egg" } else if (k === "deco") { ic = `<span class="bigic">${NI.DECO[v].ic}</span>`; nm = NI.DECO[v].n } else if (k === "seed") { ic = S.img("plant", v, 52); nm = (r.holiday ? "Holiday " : "") + NI.PI[v].n } else { ic = `<span class="bigic">${{ amber: "🟠", coins: "🪙", shells: "🐚" }[k]}</span>`; nm = fmt(v) + " " + { amber: "Amber", coins: "coins", shells: "Molt Shells" }[k] } return `<div class="tm ${got ? "got" : ready ? "ready" : ""}"><span class="tp">${ev.token.ic} ${fmt(pts)}</span>${ic}<small>${esc(nm)}</small>${got ? "<b>✓</b>" : ""}</div>` }).join("")}</div>`;
}
U.events = function () {
  const ev = C.activeEvent();
  sheet(ev ? ev.ic + " " + ev.n : "📅 Events", s => {
    const up = C.upcomingEvents().filter(x => !ev || x.ev.k !== ev.k).slice(0, 6);
    const upHtml = `<h3 class="sec">Coming up</h3><div class="list">${up.map(x => `<div class="li"><span class="bigic">${x.ev.ic}</span><span><b>${x.ev.n}</b><small>${new Date(x.s).toLocaleDateString("en-US", { month: "short", day: "numeric" })} to ${new Date(x.e).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · ${esc(x.ev.blurb)}</small></span></div>`).join("")}</div>`;
    if (!ev) return { html: `<div class="empty">No festival is running right now.</div>${upHtml}` };
    C.rollEvTasks(); const es = C.evState(ev); const r = C.evRange(ev); const canClaim = es.claimed < ev.track.length && es.pts >= ev.track[es.claimed][0];
    const nextM = ev.track[es.claimed]; const dk = C.dayKey(); const bossDone = es.bossDay === dk; const playsLeft = es.playDay === dk ? 3 - (es.plays || 0) : 3;
    return { html: `<div class="evhead" style="--c:${ev.c};--c2:${ev.c2}"><div><h2>${ev.ic} ${ev.n}</h2><p>${esc(ev.blurb)}</p><small>Ends in ${fmtT((r.e - C.now()) / 1000)}</small></div><div class="tok"><b>${fmt(es.pts)}</b><small>${ev.token.n}</small></div></div>
      ${tabs(s, ["Rewards", "Tasks", "Boss & games"])}
      ${s.tab === 0 ? `${nextM ? `<div class="pbar big"><i style="width:${Math.min(100, es.pts / nextM[0] * 100)}%"></i><span>${fmt(es.pts)} / ${fmt(nextM[0])}</span></div>` : `<p class="bonus">You've unlocked every reward!</p>`}${canClaim ? `<button class="cta" data-claim>Claim rewards</button>` : ""}${evTrackHtml(ev, es)}<p class="hint">Earn ${ev.token.n.toLowerCase()} from daily tasks, Arena wins, Trail stages, Titans, the ${ev.boss ? esc(ev.boss.n) : "event boss"}, the Lantern Count and wild sightings. ${C.curWx().k === "snow" ? "❄️ Snowfall is active: +25% " + ev.token.n.toLowerCase() + "!" : "Snowfall weather gives +25%."}</p>` : ""}
      ${s.tab === 1 ? `<p class="hint">Tasks refresh every day.</p><div class="list">${ev.tasks.map((t, i) => { const p = es.tasks[i] || { p: 0, done: 0 }; const cl = es.taskClaim[i]; return `<div class="li task ${cl ? "claimed" : p.done ? "done" : ""}"><span><b>${esc(t[0])}</b><div class="pbar sm"><i style="width:${Math.min(100, p.p / t[2] * 100)}%"></i></div><small>${fmt(p.p)} / ${fmt(t[2])}</small></span>${cl ? "<em>✓</em>" : p.done ? `<button class="cta sm" data-task="${i}">+${t[3]} ${ev.token.ic}</button>` : `<em>${ev.token.ic} ${t[3]}</em>`}</div>` }).join("")}</div>` : ""}
      ${s.tab === 2 ? `${ev.boss ? `<div class="titan" style="--c:${ev.c}"><div class="tv" id="ebv"></div><div><h3>${esc(ev.boss.n)}</h3><p class="sub">${esc(ev.boss.sub)} · ${typesHtml(ev.boss)}</p><p class="hint">Once a day. Rewards ${ev.token.ic} 60 and Molt Shells.</p><button class="cta" data-boss ${bossDone ? "disabled" : ""}>${bossDone ? "Come back tomorrow" : "Battle"}</button></div></div>` : ""}
        <div class="card"><h3>🏮 Lantern Count</h3><p>Light the festival lanterns before they drift away. Plays today: ${playsLeft} / 3</p><button class="cta" data-mini ${playsLeft <= 0 ? "disabled" : ""}>Play</button></div>` : ""}
      ${upHtml}`,
      wire(rr) { const c = $("[data-claim]", rr); if (c) c.onclick = () => { const outs = C.claimEvTrack(ev); const got = outs.flat(); for (const [k, v] of got) if (k === "egg") C.incubate(ST().eggs.find(e => e.sp === v)); rewardModal("Festival rewards!", got); refreshSheet(); hud() };
        $$("[data-task]", rr).forEach(x => x.onclick = () => { const v = C.claimEvTask(ev, +x.dataset.task); if (v) { sfx("coin"); toast("+" + v + " " + ev.token.n, ev.token.ic) } refreshSheet(); hud() });
        const bv = $("#ebv", rr); if (bv) U.viewer(bv, "bug", "48662f");
        const bb = $("[data-boss]", rr); if (bb) bb.onclick = () => { if (needTeam()) return; const lv = Math.max(ev.boss.lv, Math.round(avgLv() + 2)); startFight({ mode: "event", title: ev.boss.n, teamA: C.teamBugs(), plantA: C.teamPlant(), foes: [{ sp: "48662f", lv, molt: Math.min(3, Math.floor(lv / 10)) }], foePlant: { id: 53405, lv: Math.round(lv / 2) }, bd: "alpine", boss: { hp: ev.boss.hp, n: ev.boss.n, types: ev.boss.types, skill: "Blizzard of Wings", atk: 1 }, skill: 2, onEnd(res, show) { let html; if (res.win) { es.bossDay = C.dayKey(); const got = C.grant({ shells: 4, coins: 2000 + ST().lv * 100 }, "event"); got.push(["tokens", C.evTokens(60)]); C.inc("titan"); html = `<h1 class="win">The grove settles!</h1>${rewardsHtml(got)}` } else html = `<h1 class="lose">Swept away</h1><p class="sub">Frost bugs resist it less. Try Ember, Stream and Silk attacks.</p>`; C.save(); show(html + `<button class="cta" data-close="ok">Continue</button>`, () => U.events()) } }) };
        const mb = $("[data-mini]", rr); if (mb) mb.onclick = () => { if (es.playDay !== C.dayKey()) { es.playDay = C.dayKey(); es.plays = 0 } if (es.plays >= 3) return; es.plays++; C.save(); closeSheet(); IS.pause(true); MG.open("lantern", sc => { IS.pause(false); const v = C.evTokens(Math.round(sc / 8)); C.inc("mini"); C.addXP(Math.round(sc / 5)); rewardModal("Lantern Count", [["tokens", v]], `You scored ${sc}!`); hud(); C.save() }) }
      } };
  });
};
/* ================= island event ================= */
U.isle = function () {
  const ie = C.isleEvent(); const plays = C.islePlays();
  sheet(ie.ic + " " + ie.n, () => { const s = ST().isle; const R = C.isleRewards(); const nxt = R[s.claimed]; const regen = s.plays < 3 ? fmtT((s.playAt + 2 * 3600000 - C.now()) / 1000) : "";
    const weekEnd = (Math.floor(C.dayNum() / 7) + 1) * 7 * C.DAY + new Date().getTimezoneOffset() * 60000 - C.now();
    return { html: `<div class="evhead" style="--c:#3f9b57;--c2:#eaf8e8"><div><h2>${ie.ic} ${ie.n}</h2><p>${esc(ie.d)}</p><small>This week's island event ends in ${fmtT(weekEnd / 1000)}</small></div><div class="tok"><b>${fmt(s.pts)}</b><small>points</small></div></div>
      ${nxt ? `<div class="pbar big"><i style="width:${Math.min(100, s.pts / nxt[0] * 100)}%"></i><span>${fmt(s.pts)} / ${fmt(nxt[0])}</span></div>` : `<p class="bonus">Every reward collected this week!</p>`}
      <div class="track">${R.map(([p, r], i) => { const k = Object.keys(r)[0], v = r[k]; const ic = k === "egg" ? S.img("bug", v, 56, ST().owned[v] ? "" : "seen") : k === "seed" ? S.img("plant", v, 52) : `<span class="bigic">${{ coins: "🪙", amber: "🟠", shells: "🐚" }[k]}</span>`; const nm = k === "egg" ? RAR[NI.BI[v].r].n + " bug" : k === "seed" ? NI.PI[v].n : fmt(v); return `<div class="tm ${i < s.claimed ? "got" : ""}"><span class="tp">${fmt(p)}</span>${ic}<small>${esc(nm)}</small>${i < s.claimed ? "<b>✓</b>" : ""}</div>` }).join("")}</div>
      <div class="card center"><p>Plays: <b>${plays}</b> / 3 ${regen ? `· next in ${regen}` : ""}</p><button class="cta" data-play ${plays <= 0 ? "disabled" : ""}>Play</button>${plays <= 0 ? `<button class="btn amber" data-buy>Extra play for 🟠 3</button>` : ""}<p class="hint">Best score: ${fmt(s.best || 0)}</p></div>`,
      wire(r) { const p = $("[data-play]", r); if (p) p.onclick = () => play(); const b = $("[data-buy]", r); if (b) b.onclick = () => { if (C.spend({ amber: 3 })) { ST().isle.plays++; play() } else toast("Not enough Amber.", "🟠") } } };
    function play() { if (ST().isle.plays <= 0) return; ST().isle.plays--; if (ST().isle.plays === 2) ST().isle.playAt = C.now(); C.save(); closeSheet(); IS.pause(true); MG.open(ie.mini, sc => { IS.pause(false); C.addXP(Math.round(sc / 4)); const outs = C.isleScore(sc); const got = outs.flat(); for (const [k, v] of got) if (k === "egg") C.incubate(ST().eggs.find(e => e.sp === v)); if (got.length) rewardModal(ie.n, got, `You scored ${sc} points and unlocked rewards!`); else toast("You scored " + sc + " points!", ie.ic); hud(); U.isle() }) }
  });
};
/* ================= challenges ================= */
function achVal(stat) { const s = ST(); if (stat === "species") return C.speciesOwned(); if (stat === "plants") return new Set(s.plants.map(p => String(C.plantSpec(p.id).id))).size; if (stat === "sets") return Object.keys(s.sets).length; if (stat === "habitats") return C.countB("habitat"); return s.stats[stat] || 0 }
U.challenges = function () {
  C.rollCh();
  sheet("📋 Challenges", s => {
    const st = ST(); const list = s.tab === 0 ? st.ch.daily : st.ch.weekly;
    const chHtml = list => `<div class="list">${list.map((c, i) => `<div class="li task ${c.claimed ? "claimed" : c.done ? "done" : ""}"><span><b>${esc(c.text)}</b><div class="pbar sm"><i style="width:${Math.min(100, c.p / c.target * 100)}%"></i></div><small>${fmt(c.p)} / ${fmt(c.target)}</small></span>${c.claimed ? "<em>✓</em>" : `<button class="cta sm" data-c="${i}" ${c.done ? "" : "disabled"}>${rewShort(c.rew)}</button>`}</div>`).join("")}</div>`;
    let body = "";
    if (s.tab === 0) body = `<p class="hint">New daily challenges in ${fmtT(((Math.floor((C.now() - new Date().getTimezoneOffset() * 60000) / C.DAY) + 1) * C.DAY + new Date().getTimezoneOffset() * 60000 - C.now()) / 1000)}.</p>` + chHtml(st.ch.daily);
    if (s.tab === 1) body = `<p class="hint">Weekly challenges reset on Monday.</p>` + chHtml(st.ch.weekly);
    if (s.tab === 2) body = `<div class="list">${NI.ACHIEVE.map(([n, stat, tiers]) => { const v = achVal(stat); const got = st.ach[stat] || 0; const t = tiers[Math.min(got, tiers.length - 1)]; const done = got >= tiers.length; const ready = !done && v >= tiers[got]; return `<div class="li task ${done ? "claimed" : ready ? "done" : ""}"><span><b>${n} ${"★".repeat(got)}${"☆".repeat(tiers.length - got)}</b><div class="pbar sm"><i style="width:${done ? 100 : Math.min(100, v / t * 100)}%"></i></div><small>${fmt(v)} / ${fmt(t)}</small></span>${done ? "<em>✓</em>" : `<button class="cta sm" data-a="${stat}" ${ready ? "" : "disabled"}>🟠 ${5 + got * 5}</button>`}</div>` }).join("")}</div>`;
    return { html: tabs(s, ["Daily", "Weekly", "Achievements"]) + body, wire(r) { $$("[data-c]", r).forEach(x => x.onclick = () => { const c = list[+x.dataset.c]; const rew = C.claimCh(c); if (rew) { const got = []; rewardModal("Challenge complete!", Object.entries(rew).map(([k, v]) => [k, k === "egg" ? (ST().eggs[ST().eggs.length - 1] || {}).sp : v]).filter(([k, v]) => v)) } refreshSheet(); hud() }); $$("[data-a]", r).forEach(x => x.onclick = () => { const stat = x.dataset.a; const got = st.ach[stat] || 0; st.ach[stat] = got + 1; C.add("amber", 5 + got * 5); C.add("coins", 1000 * (got + 1)); sfx("coin"); toast("Achievement reward collected!", "🏅"); C.save(); refreshSheet(); hud() }) } };
  });
};
function rewShort(r) { return Object.entries(r).map(([k, v]) => k === "egg" ? "🥚" : k === "seedR" ? "🌱×" + v : ({ coins: "🪙", amber: "🟠", water: "💧", shells: "🐚", food: "🍽️" })[k] + fmt(v)).join(" ") }
/* ================= daily gift ================= */
U.gift = function () {
  const ls = C.loginState();
  modal(`<h2>🎁 Daily Ranger Gift</h2><p class="sub">Log in each day for better gifts. Day ${ls.day} of 7.</p><div class="days">${C.LOGIN.map((r, i) => `<div class="day ${i + 1 < ls.day || (i + 1 === ls.day && ls.claimed) ? "got" : i + 1 === ls.day ? "today" : ""}"><small>Day ${i + 1}</small><b>${rewShort(r)}</b></div>`).join("")}</div><button class="cta" data-g ${ls.claimed ? "disabled" : ""}>${ls.claimed ? "Come back tomorrow" : "Claim"}</button>`, m => $("[data-g]", m).onclick = () => { const r = C.claimLogin(); if (r) { closeModal(); const got = Object.entries(r).map(([k, v]) => [k, k === "egg" ? ST().eggs[ST().eggs.length - 1].sp : v]); rewardModal("Daily gift", got); hud() } });
};
/* ================= weather card ================= */
function wxEffects(w) {
  const f = w.fx || {}; const out = []; const b = C.wsBoost();
  if (f.all) out.push(`🪙 +${Math.round(f.all * b)}% coins in every habitat`);
  for (const [e, v] of Object.entries(f.coin || {})) out.push(`${EL[e].ic} +${Math.round(v * b)}% coins in ${EL[e].hab} habitats`);
  for (const [e, v] of Object.entries(f.battle || {})) out.push(e === "all" ? `⚔️ All bugs deal +${Math.round(v * b)}% damage` : `⚔️ ${EL[e].n} attacks deal +${Math.round(v * b)}% damage`);
  if (f.xp) out.push(`⭐ +${Math.round(f.xp * b)}% XP`); if (f.hatch) out.push(`🥚 Eggs hatch ${Math.round(f.hatch * b)}% faster`); if (f.food) out.push(`🌾 Crops and plants grow faster`); if (f.breedRare) out.push(`💞 +${Math.round(f.breedRare * b)}% chance of Rare or better from breeding`); if (f.breedLegend) out.push(`🌟 Legendary breeding odds ×${1 + f.breedLegend / 100}`);
  if (f.dodge) out.push(`💨 Every bug dodges ${f.dodge}% more`); if (f.stun) out.push(`💫 +${f.stun}% stun chance`); if (f.spd) out.push(`⏩ Bugs are ${f.spd}% faster`); if (f.seed) out.push(`🌱 Seedlings sprout ${1 + f.seed / 100}× as often`); if (f.sightings) out.push(`👀 Wild sightings ×${1 + f.sightings / 100}`); if (f.amber) out.push(`🟠 Collecting coins can drop Amber`); if (f.titan) out.push(`👹 Titan rewards +${f.titan}%`); if (f.token) out.push(`❄️ +${f.token}% festival snowflakes`);
  if (w.rain) out.push("💧 Rain barrels fill twice as fast");
  return out;
}
U.weatherCard = function () {
  const w = C.curWx(); const ws = ST().builds.find(b => b.k === "weather"); const nx = ws && ws.lv >= 2 ? C.nextWx() : null;
  sheet("🌦️ Weather", () => ({ html: `<div class="wxcard wx-${w.k}" style="--a:${w.sky[0]};--b:${w.sky[1]}"><span class="wbig">${w.ic}</span><div><h2>${w.n}${w.rare ? ` <i class="rare">Rare weather</i>` : ""}${w.season ? ` <i class="rare">Seasonal</i>` : ""}</h2><p>${esc(w.d)}</p><p class="timer">Changes in ${fmtT((w.end - C.now()) / 1000)}</p></div></div>
    <div class="card"><h3>What it does</h3>${wxEffects(w).map(x => `<p>${x}</p>`).join("") || "<p>No special effects.</p>"}</div>
    <div class="card"><h3>Forecast</h3>${nx ? `<p>Next: ${nx.ic} <b>${nx.n}</b> for 8 minutes.</p>` : `<p class="hint">Build a Weather Station and upgrade it to level 2 to see the next weather. At level 3 every weather boost is 25% stronger.</p>`}</div>
    <h3 class="sec">Weather almanac</h3><div class="list">${Object.entries(NI.WX).filter(([k, x]) => !x.season || C.activeEvent() && C.activeEvent().k === x.season).map(([k, x]) => `<div class="li"><span class="bigic">${x.ic}</span><span><b>${x.n} ${x.rare ? `<i class="rare">Rare</i>` : ""}</b><small>${esc(x.d)}</small></span></div>`).join("")}</div>`, wire() { } }));
};
/* ================= settings ================= */
U.settings = function () {
  sheet("⚙️ Settings", () => ({ html: `<div class="card"><h3>Ranger name</h3><input id="setName" maxlength="18" value="${esc(ST().name)}"></div>
    <div class="card"><label class="tog"><input type="checkbox" id="setSound" ${ST().settings.sound ? "checked" : ""}> Sound effects</label><label class="tog"><input type="checkbox" id="setQ" ${ST().settings.quality ? "checked" : ""}> High-resolution graphics (reload to apply)</label></div>
    <div class="card"><h3>Help</h3><button class="btn" data-tut>Replay the tutorial tips</button><button class="btn" data-how>How to play</button></div>
    <div class="card"><h3>About</h3><p>Native Isle is a bug-keeping game about the native arthropods and plants of Southern California. Species, host plants and notes come from the same list as Native Catch and the Field Journal (iNaturalist community records). 3D bug and plant models are original stylized models.</p><p class="hint">Your progress is saved on this device.</p></div>
    <div class="card"><h3>Danger zone</h3><button class="btn danger" data-reset>Start over</button></div>`, wire(r) { $("#setName", r).onchange = e => { ST().name = e.target.value.trim() || "Ranger"; C.save() }; $("#setSound", r).onchange = e => { ST().settings.sound = e.target.checked ? 1 : 0; C.save() }; $("#setQ", r).onchange = e => { ST().settings.quality = e.target.checked ? 1 : 0; C.save() }; $("[data-reset]", r).onclick = () => modal(`<h2>Start over?</h2><p class="sub">This erases your island, bugs and plants on this device. It can't be undone.</p><div class="row"><button class="btn" data-mclose>Cancel</button><button class="btn danger" data-ok>Erase everything</button></div>`, m => $("[data-ok]", m).onclick = () => { C.reset(); location.reload() }); $("[data-how]", r).onclick = howTo; $("[data-tut]", r).onclick = () => { closeSheet(); howTo() } } }));
};
function howTo() {
  modal(`<h2>How to play</h2><div class="howto">
    <p>🏝️ <b>Build your reserve.</b> Each habitat is a real Southern California habitat. Bugs can only live in a habitat that matches one of their types.</p>
    <p>🪙 <b>Collect coins</b> from habitats. More bugs, higher levels and colony bonuses (same family or order together) earn more.</p>
    <p>🍯 <b>Grow food</b> at farms. Each bug eats its own diet: nectar, greens, prey or compost. Feed 4 times to level up.</p>
    <p>💞 <b>Breed</b> two level ${C.BREED_LV}+ bugs. The egg can be any species whose types come from the parents. Rare parents make rare babies more likely.</p>
    <p>⚔️ <b>Battle</b> with 3 bugs and a support plant. Use type matchups, stuns, poisons and shields. Win to capture the enemy's plant seed.</p>
    <p>🌦️ <b>Watch the weather.</b> It changes every 8 minutes and boosts different bugs. Rare weathers like Rainbow, Aurora and Meteor Shower are worth waiting for.</p>
    <p>✦ <b>Molt</b> bugs at their level cap with Molt Shells from Titans and events to unlock higher levels.</p>
    <p>📖 <b>Complete sets</b> of a family or genus for permanent bonuses.</p></div><button class="cta" data-mclose>Got it</button>`);
}
U.howTo = howTo;
/* ================= level up ================= */
C.on("levelup", lv => {
  sfx("level"); const un = [];
  for (const [k, e] of Object.entries(EL)) if (e.lv === lv) un.push(`${e.ic} ${e.hab} habitat and its bugs`);
  for (const [k, b] of Object.entries(NI.BLD)) if (b.lv === lv) un.push(`${b.ic} ${b.n}`);
  for (const [k, d] of Object.entries(NI.DECO)) if (d.lv === lv && !d.ev) un.push(`${d.ic} ${d.n}`);
  if (lv === 7) un.push("👹 Titan battles"); if (lv === C.BREED_LV) un.push("💞 Breeding"); if (C.LAND_LV.includes(lv)) un.push("🗺️ A new island expansion");
  NI.REGIONS.forEach(R => { if (R.lv === lv && lv > 1) un.push("🥾 Trail region: " + R.n) });
  setTimeout(() => modal(`<div class="lvup"><span>${lv}</span></div><h2>Level up!</h2><p class="sub">+2 🟠 Amber · +${fmt(200 * lv)} 🪙</p>${un.length ? `<div class="card"><h3>Unlocked</h3>${un.map(x => `<p>${x}</p>`).join("")}</div>` : ""}<button class="cta" data-mclose>Great!</button>`, null, "reward"), 300);
});
C.on("newSpecies", b => { });
C.on("weather", w => { if (w.rare) toast(`${w.ic} ${w.n} has arrived! Tap the weather icon to see what it does.`, w.ic); else toast(`The weather changed to ${w.n}.`, w.ic) });
/* ================= tutorial ================= */
const GUIDE = `<svg viewBox="0 0 64 64" class="guide"><circle cx="32" cy="36" r="22" fill="#f0c9a0"/><path d="M8 30 Q32 6 56 30 Z" fill="#6b5a3a"/><rect x="4" y="27" width="56" height="6" rx="3" fill="#5a4a2a"/><circle cx="24" cy="38" r="3" fill="#2a2a2a"/><circle cx="40" cy="38" r="3" fill="#2a2a2a"/><path d="M24 48 Q32 54 40 48" stroke="#a0502a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="32" cy="18" r="4" fill="#e8a33a"/></svg>`;
const sheetOpen = () => !$("#sheet").classList.contains("hidden");
const placingNow = () => document.body.classList.contains("placing");
const tutHab = () => C.habsOf()[0];
const TUT = [
  { say: "", target: null },
  { say: () => placingNow() ? "Drag the habitat to a clear spot, then tap the check mark to build it." : sheetOpen() ? `Buy the ${NI.EL.bloom.hab}. Bloom-type bugs live here.` : "Every bug needs a home. Tap Build to open the Market.", target: () => placingNow() ? $("#placeOk") : sheetOpen() ? ($("#sheet [data-hab='bloom']") || $("#sheet .tab")) : $("#dBuild"), done: () => C.habsOf().length >= 1 },
  { say: () => sheetOpen() ? "Pick a starter egg. Each one shows its types, rarity, earnings and hatch time." : "Now buy your first egg. Tap Build, then open the Eggs tab.", target: () => sheetOpen() ? ($("#sheet [data-starter]") || $$("#sheet .tab")[4]) : $("#dBuild"), done: () => { const h = C.hatchery(); return (h && h.jobs.length > 0) || ST().bugs.length >= 1 } },
  { say: () => $("#modal:not(.hidden) [data-place]") ? "It hatched! Move your new bug into its habitat." : "Your egg is warming up in the Hatchery. Tap the Hatchery when it's ready to hatch.", target: () => $("#modal:not(.hidden) [data-place]") || $("#sheet:not(.hidden) [data-hatch]") || bubble("hatchery") || buildingPt("hatchery"), done: () => ST().bugs.some(b => b.hab), leave: () => tutGiftStart() },
  { say: "Your bug is earning coins in its habitat. Tap the coin bubble to collect them.", target: () => bubble("habitat"), done: () => (ST().stats.collect || 0) >= 1 },
  { say: "Bugs need food to grow. Open the Nectar Garden and plant Fiddleneck Sprigs.", target: () => $(".crop[data-c='0']") || bubble("farm_nectar") || buildingPt("farm_nectar"), done: () => { const f = ST().builds.find(b => b.k === "farm_nectar"); return f && f.job } },
  { say: "Crops take time to grow. Harvest them when they're ready!", target: () => $("#sheet:not(.hidden) [data-h]") || bubble("farm_nectar") || buildingPt("farm_nectar"), done: () => (ST().stats.harvest || 0) >= 1, enter: () => closeSheet() },
  { say: "Now feed your bug. Tap its habitat, pick your bug, and feed it until it reaches level 2.", target: () => $("[data-feed]") || $("#sheet:not(.hidden) .bcard[data-bug]") || buildingPt("habitat"), done: () => ST().bugs.some(b => b.lv >= 2) },
  { say: "Time for your first battle! Tap Battle and choose an opponent. Pick a move each turn. Super-effective types hit 50% harder.", target: () => $("#sheet:not(.hidden) [data-opp='0']") || $("#dBattle"), done: () => (ST().stats.battle || 0) >= 1 || (ST().stats.arenaWin || 0) >= 1 || (ST().arena.losses || 0) >= 1 },
];
U.GUIDE = GUIDE;
function tutGiftStart() {
  const st = ST(); const b = st.bugs.find(x => x.hab); if (!b) return;
  if (!st.team.length) st.team = [b.uid];
  if (!st.plants.length) { const p = { uid: C.uid("p"), id: NI.PI[143799] ? 143799 : NI.PLANTS[0].id, lv: 1 }; st.plants.push(p); st.teamPlant = p.uid; C.inc("plants") }
  const h = C.bld(b.hab); if (h) { h.store = Math.max(h.store || 0, 60) }
  C.save(); IS.syncAll && IS.syncAll();
}
U.starterEggs = function () {
  const st = ST(); if (st.bugs.length || st.tut < 0 || st.tut > 2) return [];
  const h = C.hatchery(); if (h && h.jobs.length) return [];
  const habs = C.habsOf(); if (!habs.length) return [];
  const el = habs[0].el;
  const pool = NI.BUGS.filter(b => b.types.length === 1 && b.types[0] === el && b.r === 0).sort((a, b) => b.rec - a.rec);
  const out = []; const tys = new Set();
  for (const b of pool) { if (!tys.has(b.ty)) { tys.add(b.ty); out.push(b) } if (out.length >= 3) break }
  return out;
};
function bubble(k) { const b = ST().builds.find(x => x.k === k); if (!b) return null; return $(`.bub[data-uid="${b.uid}"]`) }
function buildingPt(k) { const b = ST().builds.find(x => x.k === k); if (!b) return null; const p = IS.screenOf(b.uid); return p ? { x: p.x, y: p.y } : null }
let tutRaf = 0;
U.tutTick = function () {
  const st = ST(); const g = $("#tut"), hand = $("#hand");
  if (!st || st.tut < 0) { g.classList.add("hidden"); hand.classList.add("hidden"); return }
  const step = TUT[st.tut]; if (!step) return tutDone();
  if (step.done && step.done()) { if (step.leave) step.leave(); st.tut++; C.save(); const nx = TUT[st.tut]; if (nx && nx.enter) nx.enter(); if (!nx) return tutDone(); return U.tutTick() }
  if (st.tut === 0) { g.classList.add("hidden"); hand.classList.add("hidden"); return }
  g.classList.remove("hidden"); $("#tutText").textContent = typeof step.say === "function" ? step.say() : step.say;
  const battleOpen = !$("#battle").classList.contains("hidden") || !$("#mini").classList.contains("hidden");
  if (battleOpen) { g.classList.add("hidden"); hand.classList.add("hidden"); return } g.classList.toggle("top", !battleOpen && (!$("#sheet").classList.contains("hidden") || placingNow())); if (battleOpen) { hand.classList.add("hidden"); return }
  const t = step.target && step.target(); if (!t || (t.nodeType && !t.offsetParent)) { hand.classList.add("hidden"); return }
  const r = t.nodeType ? t.getBoundingClientRect() : { left: t.x - 10, top: t.y - 10, width: 20, height: 20 };
  hand.classList.remove("hidden"); hand.style.left = (r.left + r.width / 2) + "px"; hand.style.top = (r.top + r.height / 2) + "px";
};
function tutDone() { const st = ST(); if (st.tut === -1) return; st.tut = -1; C.grant({ amber: 10, coins: 1500 }); C.save(); $("#tut").classList.add("hidden"); $("#hand").classList.add("hidden"); modal(`${GUIDE}<h2>You're a ranger now!</h2><p class="sub">Here's 1,500 🪙 and 10 🟠 to grow your reserve.</p><div class="card"><p>🌱 Build a <b>Seed Nursery</b> at level 3 to grow a battle plant.</p><p>💞 Breeding unlocks at level ${C.BREED_LV}.</p><p>📅 Check the buttons on the left for the ${C.activeEvent() ? C.activeEvent().n + ", " : ""}island mini-games, Titans and daily challenges.</p><p>🌦️ Tap the weather icon anytime to see what the weather is boosting.</p></div><button class="cta" data-mclose>Let's go!</button>`, null, "reward") }
U.tutAdvance = () => U.tutTick();
function welcome() {
  modal(`${GUIDE}<h2>Welcome to Native Isle!</h2><p class="sub">I'm Ranger Lupe. This island reserve protects the native bugs and plants of Southern California, and you're our newest keeper.</p><p class="sub">Let's start the way every ranger does: build a habitat, then buy your first bug egg from the Market.</p><button class="cta" data-go>Let's build!</button>`, m => $("[data-go]", m).onclick = () => { closeModal(); ST().tut = 1; C.save(); U.tutTick() }, "start");
}
/* ================= boot ================= */
function hud() { U.hud() }
function newGame() {
  const st = ST();
  C.build("station", -2, -7); C.build("hatchery", -7, -6); C.build("arena", 3, -7);
  const n = C.build("farm_nectar", -1, 1); const g = C.build("farm_greens", 2, 1);
  st.tut = 0; C.save();
}
function wire() {
  $("#hMe").onclick = U.settings; $("#wxBtn").onclick = U.weatherCard; $("#hFood").onclick = () => modal(`<h2>Food</h2>${Object.entries(NI.FOOD).map(([k, f]) => `<p>${f.ic} <b>${f.n}:</b> ${fmt(ST().food[k])} · grown at the ${f.b}. Feeds ${f.d.toLowerCase()}.</p>`).join("")}<button class="cta" data-mclose>OK</button>`);
  $("#hCoins").onclick = () => U.shop(0); $("#hAmber").onclick = () => modal(`<h2>🟠 Amber</h2><p class="sub">Amber is fossilized tree resin, and on Native Isle it's the rare currency. Earn it from level-ups, challenges, achievements, events, Titans, the Trail and Meteor Shower weather. Use it to finish timers, buy rare eggs and refresh opponents.</p><button class="cta" data-mclose>OK</button>`); $("#hWater").onclick = () => modal(`<h2>💧 Water</h2><p class="sub">Water levels up your plants. Collect it from Rain Barrels (twice as fast in rain), the Trail and challenges.</p><button class="cta" data-mclose>OK</button>`);
  $("#rEvent").onclick = U.events; $("#rIsle").onclick = U.isle; $("#rTitan").onclick = () => { if (ST().lv < 7) return toast("Titans unlock at level 7.", "🔒"); U.arena(2) }; $("#rCh").onclick = U.challenges; $("#rGift").onclick = U.gift; $("#rTrail").onclick = () => U.arena(1);
  $("#sShop").onclick = () => U.shop(); $("#sDex").onclick = U.dexSheet; $("#sPlants").onclick = U.nurserySheet; $("#sZoomIn").onclick = () => IS.zoom(.85); $("#sZoomOut").onclick = () => IS.zoom(1.18);
  $("#dBuild").onclick = () => U.shop(ST().tut === 2 ? 4 : 0); $("#dBugs").onclick = () => U.bugsSheet(); $("#dBattle").onclick = () => U.arena(); $("#dBreed").onclick = () => { if (ST().lv < C.BREED_LV) return toast("Breeding unlocks at level " + C.BREED_LV + ".", "🔒"); U.breedSheet() }; $("#dHatch").onclick = () => U.hatchSheet();
  $("#modal").addEventListener("click", e => { if (e.target.id === "modal" && !$("#modal").classList.contains("start")) closeModal() });
}
function boot() {
  const had = C.load(); if (!had) newGame();
  if (!C.ST.builds.some(b => b.k === "station")) newGame();
  C.settleAll(); C.tick();
  IS.init($("#island")); wire(); hud();
  $("#loading").classList.add("out"); setTimeout(() => $("#loading").remove(), 600);
  if (ST().tut === 0) setTimeout(welcome, 500);
  else { const ls = C.loginState(); if (!ls.claimed && ST().tut < 0) setTimeout(U.gift, 900); U.tutTick() }
  setInterval(() => { C.tick(); hud(); if (!$("#sheet").classList.contains("hidden")) { const s = $("#sheetBody"); if (s && s.querySelector(".pbar,.timer,.nest")) refreshSheet() } U.tutTick() }, 1000);
  setInterval(() => C.save(), 5000); addEventListener("visibilitychange", () => { if (document.hidden) C.save() }); addEventListener("pagehide", () => C.save());
  C.on("res", () => hud()); C.on("bugs", () => hud());
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => { });
}
window.addEventListener("DOMContentLoaded", () => { try { boot() } catch (e) { console.error(e); const l = $("#loading"); if (l) l.innerHTML = `<p style="color:#fff;padding:20px">Something went wrong while loading. ${esc(e.message)}</p>` } });
})();
