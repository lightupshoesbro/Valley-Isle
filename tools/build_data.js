// Builds data.js for Native Isle from the Native Catch data file (same species list as Native Catch and Field Journal).
// usage: node tools/build_data.js <path to native-catch/data.js> <out data.js>
const fs = require('fs');
global.window = {};
require(require('path').resolve(process.argv[2]));
const D = window.NC_DATA, S = D.S;

const h32 = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return (h >>> 0) / 4294967296 };
const recs = id => Object.values(S[id][13] || {}).reduce((a, b) => a + b, 0);

/* ---------------- plants ---------------- */
const SKIP_P = new Set(['Cucurbita moschata', 'Dodonaea viscosa', 'Nasturtium officinale', 'Populus deltoides', 'Amorpha canescens', 'Pinus radiata', 'Encelia farinosa × californica', 'Sambucus mexicana', 'Juglans hindsii', 'Diplacus × australis', 'Amaranthus powellii', 'Rumex transitorius', 'Pseudognaphalium beneolens', 'Hesperocyparis macrocarpa', 'Washingtonia filifera']);
const hostCount = {};
for (const l of Object.values(D.H)) for (const [p] of l) hostCount[p] = (hostCount[p] || 0) + 1;
let plants = Object.entries(S).filter(([i, s]) => s[2] === 'p' && !SKIP_P.has(s[1]))
  .map(([i, s]) => ({ id: +i, sc: hostCount[i] * 2 + recs(i) }));
plants.sort((a, b) => b.sc - a.sc);
// keep the top 135, and make sure the iconic winter / signature plants are in
const MUST_P = ['Heteromeles arbutifolia', 'Datura wrightii', 'Eschscholzia californica', 'Opuntia littoralis', 'Calocedrus decurrens', 'Pinus ponderosa', 'Juniperus californica', 'Arctostaphylos glauca', 'Aesculus californica', 'Diplacus longiflorus', 'Salvia apiana', 'Platanus racemosa', 'Lasthenia californica', 'Castilleja exserta', 'Penstemon centranthifolius', 'Pinus attenuata', 'Fremontodendron californicum', 'Frangula californica', 'Vitis californica', 'Alnus rhombifolia', 'Acer macrophyllum', 'Marah macrocarpa', 'Eriodictyon crassifolium', 'Rhus ovata', 'Yucca'];
let keepP = plants.slice(0, 120).map(p => p.id);
for (const p of plants) if (MUST_P.includes(S[p.id][1]) && !keepP.includes(p.id)) keepP.push(p.id);
for (const p of plants) { if (keepP.length >= 135) break; if (!keepP.includes(p.id)) keepP.push(p.id) }
const plantRank = keepP.slice().sort((a, b) => plants.find(p => p.id === b).sc - plants.find(p => p.id === a).sc);
const PRARE = { 'Heteromeles arbutifolia': 2, 'Datura wrightii': 3, 'Eschscholzia californica': 2, 'Quercus agrifolia': 2, 'Quercus lobata': 3, 'Platanus racemosa': 3, 'Juglans californica': 3, 'Aesculus californica': 3, 'Calocedrus decurrens': 3, 'Pinus ponderosa': 3, 'Fremontodendron californicum': 3, 'Salvia apiana': 2, 'Asclepias fascicularis': 2, 'Lupinus succulentus': 1, 'Opuntia littoralis': 2, 'Opuntia engelmannii': 2, 'Diplacus longiflorus': 2, 'Castilleja exserta': 2, 'Arctostaphylos glauca': 2, 'Arctostaphylos glandulosa': 2 };
const plantsOut = plantRank.map((id, i) => {
  const s = S[id]; const f = i / plantRank.length;
  let r = f < .4 ? 0 : f < .7 ? 1 : f < .9 ? 2 : 3;
  if (PRARE[s[1]] != null) r = Math.max(r, PRARE[s[1]]);
  return { id, n: s[0].replace(/\b(\w)/g, c => c.toUpperCase()).replace(/'S\b/, "'s"), s: s[1], f: s[4], fc: s[6], g: s[5], hab: s[11], r, d: s[9] || '', bugs: 0 }
});
const PSET = new Set(keepP);

/* ---------------- bugs ---------------- */
const G = D.G; const gOf = {}; for (const g of G) for (const id of g.ids) gOf[id] = g;
// trim the biggest groups so the roster lands near 400 species, keeping the best-recorded ones
let bugs = [];
for (const g of G) {
  const ids = g.ids.slice().sort((a, b) => recs(b) - recs(a));
  const cap = ids.length >= 12 ? Math.ceil(ids.length * .6) : ids.length >= 8 ? Math.ceil(ids.length * .72) : ids.length >= 5 ? Math.ceil(ids.length * .84) : ids.length;
  bugs.push(...ids.slice(0, cap));
}
const CAT_EL = { F: 'bloom', P: 'leaf', W: 'stream', G: 'earth', S: 'silk', A: 'venom', N: 'night', O: 'grass', H: 'earth' };
const PREY = new Set(['spider', 'orbweaver', 'jumper', 'tarantula', 'scorpion', 'centipede', 'mantis', 'lacewing', 'dragonfly', 'damselfly', 'wasp', 'velvet', 'waterbug', 'strider', 'ladybug', 'firefly']);
const NECTAR = new Set(['bee', 'bumble', 'butterfly', 'sphinx', 'beefly', 'hoverfly', 'moth']);
const DETR = new Set(['springtail', 'termite', 'isopod', 'harvestman', 'roach', 'cranefly', 'midge', 'ant', 'scarab', 'tiny']);
const FAM_DIET = { Carabidae: 'prey', Staphylinidae: 'prey', Cantharidae: 'prey', Tenebrionidae: 'detritus', Zopheridae: 'detritus', Dermestidae: 'detritus', Reduviidae: 'prey', Nabidae: 'prey', Asilidae: 'prey', Dolichopodidae: 'prey', Raphidiidae: 'prey', Myrmeleontidae: 'prey', Chrysopidae: 'prey', Rhaphidophoridae: 'detritus', Pleocomidae: 'detritus', Meloidae: 'nectar', Oecanthidae: 'greens', Gelastocoridae: 'prey', Crabronidae: 'prey', Sphecidae: 'prey', Mutillidae: 'prey', Scoliidae: 'prey', Pompilidae: 'prey', Vespidae: 'prey', Andricus: 'greens', Cynipidae: 'greens', Tenthredinidae: 'greens', Formicidae: 'detritus', Isoptera: 'detritus', Collembola: 'detritus', Tipuloidea: 'detritus', Sclerosomatidae: 'detritus', Trichoniscidae: 'detritus', Scarabaeidae: 'detritus' };
const DIET_EL = { nectar: 'bloom', greens: 'leaf', prey: 'venom', detritus: 'earth' };
const PRIMARY = { Buprestidae: 'ember', Trimerotropis: 'ember', Mutillidae: 'ember', Cicadidae: 'ember', Tenebrionidae: 'ember', Myrmeleontidae: 'ember', Diadasia: 'ember', Dactylopiidae: 'ember', Copestylum: 'ember', Collembola: 'frost', Pleocomidae: 'frost', Tipuloidea: 'frost', Rhaphidophoridae: 'frost' };
const SPECIAL = {
  night: ['Lampyridae', 'Saturniidae', 'Vaejovidae', 'Erebidae', 'Noctuidae', 'Sphingidae', 'Rhaphidophoridae', 'Oecanthidae', 'Tettigoniidae', 'Theraphosidae', 'Halonoproctidae', 'Neoscona', 'Lycosidae', 'Scolopendridae', 'Crambidae', 'Sesiidae', 'Pleocomidae', 'Isoptera', 'Sclerosomatidae'],
  stream: ['Libellulidae', 'Aeshnidae', 'Coenagrionidae', 'Belostomatidae', 'Gerridae', 'Gelastocoridae', 'Dolichopodidae', 'Tipuloidea', 'Tetragnathidae', 'Tenthredinidae'],
  ember: ['Pompilidae', 'Vaejovidae', 'Scoliidae', 'Tenebrionidae', 'Trimerotropis', 'Cicadidae', 'Mutillidae', 'Buprestidae', 'Asilidae', 'Theraphosidae', 'Halonoproctidae', 'Meloidae', 'Sphecidae', 'Acrididae', 'Melanoplus'],
  frost: ['Danaus', 'Coccinellidae', 'Pleocomidae', 'Collembola', 'Saturniidae', 'Tipuloidea', 'Rhaphidophoridae', 'Trichoniscidae', 'Vanessa', 'Isoptera'],
  prism: ['Buprestidae', 'Halictidae', 'Riodinidae', 'Lycaenidae', 'Chrysomelidae', 'Coenagrionidae', 'Papilionidae', 'Lampyridae', 'Bombyliidae', 'Saturniidae', 'Vanessa', 'Danaus', 'Sphingidae', 'Pompilidae', 'Aeshnidae', 'Libellulidae', 'Cicadidae', 'Pleocomidae', 'Belostomatidae'],
  silk: ['Saturniidae', 'Crambidae', 'Chrysopidae', 'Tetragnathidae'],
  bloom: ['Cantharidae', 'Meloidae', 'Syrphidae', 'Copestylum', 'Eupeodes', 'Scoliidae', 'Pompilidae', 'Mutillidae'],
};
const CHARISMA = new Set(['Pompilidae', 'Saturniidae', 'Pleocomidae', 'Belostomatidae', 'Riodinidae', 'Lampyridae', 'Theraphosidae', 'Halonoproctidae', 'Vaejovidae', 'Amelidae', 'Mantidae', 'Scoliidae', 'Mutillidae', 'Danaus', 'Papilionidae', 'Aeshnidae', 'Sphingidae', 'Cicadidae', 'Meloidae', 'Scolopendridae', 'Bombus', 'Xylocopa', 'Belostomatidae']);
const DULL = new Set(['Aceria', 'Collembola', 'Cynipidae', 'Cicadellidae', 'Halictidae', 'Syrphidae', 'Chrysomelidae', 'Crambidae', 'Erebidae', 'Noctuidae']);
const HOST_EL = { R: 'stream', S: 'bloom', W: 'leaf', O: 'grass' };

const out = [];
for (const id of bugs) {
  const s = S[id], g = gOf[id];
  const ids = g.ids.slice().sort((a, b) => recs(b) - recs(a)); const rank = ids.indexOf(id), n = ids.length;
  const charis = CHARISMA.has(g.k) || CHARISMA.has(s[4]);
  const score = g.t + (n > 1 ? rank / (n - 1) : .5) * 1.3 + (charis ? 1.6 : 0) - (DULL.has(g.k) ? 1 : 0) + (recs(id) <= 1 ? .4 : 0) + h32(id + 'r') * .5;
  const r = 0; // assigned below from the score ranking
  const diet = FAM_DIET[g.k] || FAM_DIET[s[4]] || (PREY.has(g.ty) ? 'prey' : NECTAR.has(g.ty) ? 'nectar' : DETR.has(g.ty) ? 'detritus' : 'greens');
  const dietEl = g.ty.match(/spider|orbweaver|jumper|tarantula/) ? 'silk' : DIET_EL[diet];
  const hosts = (D.H[id] || []).map(x => x[0]).filter(p => PSET.has(p));
  const hostCats = {}; for (const p of hosts) { const c = S[p][11]; hostCats[c] = (hostCats[c] || 0) + 1 }
  const cand = [];
  const add = e => { if (e && !cand.includes(e)) cand.push(e) };
  add(PRIMARY[g.k] || PRIMARY[s[4]] || CAT_EL[s[11]] || CAT_EL[g.c]);
  add(dietEl);
  for (const [el, list] of Object.entries(SPECIAL)) if (list.includes(g.k) || list.includes(s[4])) add(el);
  if (g.night) add('night');
  Object.entries(hostCats).sort((a, b) => b[1] - a[1]).forEach(([c]) => add(HOST_EL[c]));
  for (const p of hosts) plantsOut.find(x => x.id === p).bugs++;
  out.push({ id, n: s[0], s: s[1], o: s[3], f: s[4], fc: s[6], fd: s[7], g: s[5], gk: g.k, gn: g.n, ty: g.ty, cl: s[14], diet, cand, score, r, rec: recs(id), where: s[8] || '', tip: s[10] || '', d: (s[9] || '').slice(0, 420), hosts: hosts.slice(0, 6), night: g.night ? 1 : 0 });
}
// rarity quotas by score: about 29% Common, 29% Uncommon, 22% Rare, 13% Very Rare, 7% Legendary
const byScore = out.slice().sort((a, b) => a.score - b.score);
const Q = [.29, .58, .80, .93, 1];
byScore.forEach((b, i) => { const f = (i + .5) / byScore.length; b.r = Q.findIndex(q => f < q) });
for (const b of out) {
  const k = h32(b.id + 't'), r = b.r, cand = b.cand;
  const nt = [1, k < .4 ? 2 : 1, 2, k < .5 ? 3 : 2, k < .45 ? 4 : 3][r];
  let types = cand.filter(e => e !== 'prism' || r >= 3).slice(0, nt);
  if (r === 4 && cand.includes('prism') && !types.includes('prism')) types[types.length - 1] = 'prism';
  while (types.length < nt) { const extra = ['leaf', 'earth', 'bloom', 'grass', 'stream', 'night'].find(e => !types.includes(e) && h32(b.id + e) < .5) || ['leaf', 'earth', 'bloom', 'grass'].find(e => !types.includes(e)); types.push(extra) }
  b.types = types; delete b.cand; delete b.score;
}
// every element (but Prism) needs a few single-type bugs to breed from
for (const e of ['grass', 'bloom', 'leaf', 'stream', 'earth', 'silk', 'night', 'venom', 'ember', 'frost']) {
  const single = () => out.filter(b => b.types.length === 1 && b.types[0] === e).length;
  const pool = out.filter(b => b.types.includes(e) && b.types.length > 1 && b.r <= 2).sort((a, b) => (a.types[0] === e ? 0 : 1) - (b.types[0] === e ? 0 : 1) || a.r - b.r || b.rec - a.rec);
  for (const b of pool) { if (single() >= 6) break; b.types = [e]; b.r = Math.min(b.r, 1) }
}
const cnt = {}; for (const b of out) cnt[b.r] = (cnt[b.r] || 0) + 1;
const tc = {}; for (const b of out) tc[b.types.length] = (tc[b.types.length] || 0) + 1;
const ec = {}; for (const b of out) for (const t of b.types) ec[t] = (ec[t] || 0) + 1;
const e1 = {}; for (const b of out) if (b.types.length === 1) e1[b.types[0]] = (e1[b.types[0]] || 0) + 1;
console.error('bugs', out.length, 'rarity', cnt, 'typecount', tc, 'elements', ec, 'single-type', e1);
const pc = {}; for (const p of plantsOut) pc[p.r] = (pc[p.r] || 0) + 1; console.error('plants', plantsOut.length, pc);
// groups (sets) for the collection book
const groups = {}; for (const b of out) { const g = groups[b.gk] || (groups[b.gk] = { k: b.gk, n: b.gn, ty: b.ty, o: b.o, ids: [] }); g.ids.push(b.id) }
// minimal NC_DATA so the shared plant model code can read plant names and families
const NC = { S: {} }; for (const p of plantsOut) NC.S[p.id] = S[p.id];
fs.writeFileSync(process.argv[3], '/* Native Isle species data: built by tools/build_data.js from the Native Catch / Field Journal list (iNaturalist records). */\nwindow.NI_DATA=' + JSON.stringify({ bugs: out, plants: plantsOut, groups: Object.values(groups) }) + ';\nwindow.NC_DATA=' + JSON.stringify(NC) + ';\n');
