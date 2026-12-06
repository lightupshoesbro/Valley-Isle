/* Native Isle: game tables. Elements, rarities, moves and traits, buildings, foods, weather, events, bosses, leagues, trail stages and challenges. */
(function () {
"use strict";
const D = window.NI_DATA;
const h32 = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return (h >>> 0) / 4294967296 };

/* ---------------- elements (each one is a Southern California habitat) ---------------- */
const EL = {
  grass:  { n: "Grassland", ic: "🌾", c: "#9cc94a", d: "#5f8a22", hab: "Native Grassland", lv: 1, food: "greens", blurb: "Purple needlegrass, wild rye and poppies. Home to grasshoppers, skippers and seed bugs." },
  bloom:  { n: "Bloom", ic: "🌸", c: "#ef74b5", d: "#a8336f", hab: "Wildflower Field", lv: 1, food: "nectar", blurb: "Buckwheat, sages and lupines in full flower. Bees, butterflies and flower flies live here." },
  leaf:   { n: "Woodland", ic: "🍃", c: "#46a85a", d: "#21683a", hab: "Oak Woodland", lv: 3, food: "greens", blurb: "Coast live oaks and black walnuts, full of gall wasps, leaf beetles and treehoppers." },
  stream: { n: "Stream", ic: "💧", c: "#3ea7e2", d: "#1b6aa0", hab: "Willow Pond", lv: 5, food: "prey", blurb: "A reed-ringed pond fed by a willow-lined creek. Home to dragonflies, damselflies, water striders, diving beetles and other aquatic bugs." },
  earth:  { n: "Earth", ic: "🪨", c: "#b07d4f", d: "#6e4826", hab: "Canyon Floor", lv: 7, food: "compost", blurb: "Boulders, fallen logs and leaf litter. Ground beetles, isopods, termites and ants." },
  silk:   { n: "Silk", ic: "🕸️", c: "#b7aed4", d: "#6d6394", hab: "Chaparral Thicket", lv: 9, food: "prey", blurb: "Dense chamise and ceanothus strung with webs. Orbweavers, jumpers and lynx spiders." },
  night:  { n: "Night", ic: "🌙", c: "#6c6ee0", d: "#34368f", hab: "Moonlit Arroyo", lv: 12, food: "nectar", blurb: "A dry wash under the stars, with sacred datura and evening primrose. Moths, crickets and scorpions." },
  venom:  { n: "Venom", ic: "☠️", c: "#9a52cc", d: "#5a2484", hab: "Desert Wash", lv: 15, food: "prey", blurb: "Hot sand, creosote and cholla. Tarantula hawks, velvet ants and cicada killers hunt here." },
  ember:  { n: "Ember", ic: "🔥", c: "#f26a2c", d: "#a33508", hab: "Burn Scar", lv: 18, food: "compost", blurb: "Chaparral regrowing after fire. Fire-following beetles and band-winged grasshoppers." },
  frost:  { n: "Frost", ic: "❄️", c: "#78d3ee", d: "#2f8eb0", hab: "Alpine Pines", lv: 22, food: "compost", blurb: "Snowy ponderosa and incense-cedar high in the San Gabriels. Rain beetles, snow fleas and overwintering butterflies." },
  prism:  { n: "Prism", ic: "🌈", c: "#ffcf4a", d: "#c0841a", hab: "Rainbow Springs", lv: 28, food: "nectar", blurb: "A misty spring where iridescent bugs shine. Only the rarest, most colorful bugs can live here." },
};
const ELS = Object.keys(EL);
/* type chart: each element is strong against the ones listed */
const STRONG = {
  grass: ["earth", "bloom"], bloom: ["venom", "night"], leaf: ["stream", "earth"], stream: ["ember", "earth"],
  earth: ["venom", "ember"], silk: ["bloom", "grass"], night: ["silk", "leaf"], venom: ["leaf", "silk"],
  ember: ["grass", "frost", "night"], frost: ["stream", "bloom", "grass"], prism: [],
};
function eff(atkEl, defTypes) {
  if (!atkEl) return 1;
  let m = 1;
  if (atkEl === "prism") return 1.25;
  for (const t of defTypes) { if (STRONG[atkEl].includes(t)) m *= 1.5; else if (STRONG[t] && STRONG[t].includes(atkEl)) m *= .8; if (t === "prism") m *= .9 }
  return Math.max(.5, Math.min(2.25, m));
}

/* ---------------- rarities ---------------- */
const RAR = [
  { n: "Common", c: "#7cc27f", st: 1, egg: 60, hatch: 1, price: 200, sell: 20, lv: 1 },
  { n: "Uncommon", c: "#3fa0df", st: 1.12, egg: 600, hatch: 12, price: 1500, sell: 120, lv: 3 },
  { n: "Rare", c: "#a05ce0", st: 1.27, egg: 3600, hatch: 50, price: 9000, sell: 600, lv: 8 },
  { n: "Very Rare", c: "#f29a1e", st: 1.45, egg: 4 * 3600, hatch: 180, price: 45000, sell: 3000, lv: 14 },
  { n: "Legendary", c: "#ffd23f", st: 1.68, egg: 9 * 3600, hatch: 480, price: 0, sell: 15000, lv: 20 },
];
const PRAR = [
  { n: "Common", c: "#7cc27f", grow: 300, st: 1 },
  { n: "Uncommon", c: "#3fa0df", grow: 1800, st: 1.3 },
  { n: "Rare", c: "#a05ce0", grow: 2 * 3600, st: 1.65 },
  { n: "Very Rare", c: "#f29a1e", grow: 6 * 3600, st: 2.1 },
];
const TYPE_MULT = [1, 1, 1.1, 1.22, 1.36];

/* ---------------- foods ---------------- */
const FOOD = {
  nectar: { n: "Nectar", ic: "🍯", c: "#f4b02c", b: "Nectar Garden", d: "Pollinators and night fliers" },
  greens: { n: "Greens", ic: "🌿", c: "#62b043", b: "Greens Patch", d: "Leaf, sap and seed eaters" },
  prey: { n: "Prey", ic: "🦗", c: "#d0643a", b: "Aphid Ranch", d: "Hunters and web spinners" },
  compost: { n: "Compost", ic: "🍂", c: "#8e6a44", b: "Compost Heap", d: "Recyclers and burrowers" },
};
const DIET_FOOD = { nectar: "nectar", greens: "greens", prey: "prey", detritus: "compost" };
const DIET_N = { nectar: "Nectar feeder", greens: "Plant eater", prey: "Hunter", detritus: "Recycler" };

/* ---------------- archetypes: real traits turned into moves ---------------- */
// role: stat profile. sig: signature move. ult: ultimate (unlocks at Molt I). pas: trait passive (Rare and up).
// effects: stun [chance,turns], poison [pct,turns], shield [pct,turns], dodge [pct,turns], distract [pct,turns], heal [pct], cleanse,
// rend [pct], pierce, precise, crit [bonus], spdUp/spdDown [pct,turns], atkUp [pct,turns], vuln [pct,turns], regen [pct,turns],
// counter [pct,turns], snare [turns], multi [hits], nullify, lifesteal [pct]
const ROLE = { tank: [1.28, .86, .88], striker: [.92, 1.2, 1.0], speedy: [.86, 1.02, 1.26], balanced: [1, 1, 1], support: [1.12, .9, 1.02], control: [1.02, .96, 1.06] };
const ARC = {
  orbweaver: { role: "control", sig: { n: "Orb Web Snare", el: "silk", p: .8, cd: 1, fx: [["snare", 2], ["spdDown", 30, 2]] }, ult: { n: "Silk Cocoon", el: "silk", p: 1.3, cd: 3, fx: [["stun", 100, 1]] }, pas: "webSense" },
  spider: { role: "striker", sig: { n: "Wolf Pounce", el: "venom", p: 1.0, cd: 1, pr: 1, fx: [["crit", 20]] }, ult: { n: "Fang Ambush", el: "venom", p: 1.6, cd: 3, fx: [["poison", 10, 3]] }, pas: "ambush" },
  jumper: { role: "speedy", sig: { n: "Leap Strike", el: "silk", p: 1.0, cd: 1, pr: 1, fx: [["precise"]] }, ult: { n: "Laser Focus", el: "silk", p: 1.9, cd: 3, fx: [["precise"], ["crit", 50]] }, pas: "keenEyes" },
  tarantula: { role: "tank", sig: { n: "Urticating Hairs", el: "earth", p: .7, cd: 2, fx: [["distract", 40, 2]] }, ult: { n: "Burrow Fortress", self: 1, cd: 4, fx: [["shield", 60, 2], ["heal", 20]] }, pas: "thickHide" },
  mite: { role: "support", sig: { n: "Gall Swarm", el: "leaf", p: .3, cd: 1, fx: [["multi", 4]] }, ult: { n: "Blister Bloom", el: "leaf", p: .9, cd: 3, fx: [["poison", 8, 3], ["regenSelf", 8, 3]] }, pas: "swarm" },
  scorpion: { role: "striker", sig: { n: "Pincer Grip", el: "earth", p: 1.0, cd: 1, fx: [["snare", 1]] }, ult: { n: "Tail Sting", el: "venom", p: 1.6, cd: 3, fx: [["stun", 60, 1], ["poison", 8, 2]] }, pas: "glowUV" },
  centipede: { role: "striker", sig: { n: "Forcipule Bite", el: "venom", p: 1.1, cd: 1, fx: [["poison", 7, 2]] }, ult: { n: "Hundred-Leg Rush", el: "earth", p: .42, cd: 3, fx: [["multi", 5], ["precise"]] }, pas: "lastStand" },
  springtail: { role: "speedy", sig: { n: "Furcula Spring", el: "frost", p: .7, cd: 1, fx: [["dodgeSelf", 60, 1]] }, ult: { n: "Snow Flea Swarm", el: "frost", p: .26, cd: 3, fx: [["multi", 6]] }, pas: "quick" },
  termite: { role: "tank", sig: { n: "Soldier Guard", self: 1, cd: 2, fx: [["shield", 50, 2]], p: .6, el: "earth" }, ult: { n: "Colony Rebuild", self: 1, cd: 4, fx: [["heal", 35], ["shield", 30, 1]] }, pas: "colony" },
  beetle: { role: "tank", sig: { n: "Bombardier Spray", el: "ember", p: 1.0, cd: 1, fx: [["distract", 40, 1]] }, ult: { n: "Mandible Crush", el: "earth", p: 2.0, cd: 3, fx: [["pierce"]] }, pas: "thickHide" },
  longhorn: { role: "balanced", sig: { n: "Antenna Sweep", el: "leaf", p: 1.0, cd: 1, fx: [["spdDown", 30, 2]] }, ult: { n: "Bark Bore", el: "leaf", p: 1.1, cd: 3, fx: [["rend", 25]] }, pas: "thickHide" },
  ladybug: { role: "support", sig: { n: "Reflex Bleeding", self: 1, cd: 2, fx: [["counter", 35, 2], ["shield", 20, 2]] }, ult: { n: "Aphid Feast", el: "venom", p: 1.5, cd: 3, fx: [["lifesteal", 50]] }, pas: "warning" },
  weevil: { role: "tank", sig: { n: "Snout Drill", el: "leaf", p: 1.1, cd: 1, fx: [["pierce"]] }, ult: { n: "Play Dead", self: 1, cd: 4, fx: [["dodge", 100, 1], ["heal", 25]] }, pas: "thickHide" },
  firefly: { role: "control", sig: { n: "Lantern Flash", el: "night", p: .6, cd: 2, fx: [["stun", 50, 1]] }, ult: { n: "Courtship Signal", self: 1, cd: 4, fx: [["atkUp", 45, 2], ["cleanse"]] }, pas: "glowUV" },
  scarab: { role: "tank", sig: { n: "Horn Charge", el: "earth", p: 1.3, cd: 1, fx: [] }, ult: { n: "Burrow Shell", self: 1, cd: 4, fx: [["shield", 50, 2], ["counter", 30, 2]] }, pas: "thickHide" },
  fly: { role: "speedy", sig: { n: "Aerial Snatch", el: "venom", p: 1.1, cd: 1, pr: 1, fx: [] }, ult: { n: "Proboscis Stab", el: "venom", p: 1.3, cd: 3, fx: [["pierce"], ["rend", 20]] }, pas: "quick" },
  beefly: { role: "speedy", sig: { n: "Hover Dart", el: "bloom", p: .8, cd: 1, fx: [["dodgeSelf", 40, 1]] }, ult: { n: "Sunbeam Dive", el: "bloom", p: 1.5, cd: 3, fx: [["spdUpSelf", 50, 2]] }, pas: "quick" },
  hoverfly: { role: "control", sig: { n: "Wasp Mimicry", el: "bloom", p: .6, cd: 2, fx: [["distract", 50, 1]] }, ult: { n: "Aphid Hunt", el: "venom", p: .6, cd: 3, fx: [["multi", 3], ["healSelf", 10]] }, pas: "mimic" },
  cranefly: { role: "speedy", sig: { n: "Long-Leg Flail", el: "stream", p: .6, cd: 1, fx: [["multi", 2]] }, ult: { n: "Mist Dance", self: 1, cd: 3, fx: [["dodge", 50, 2], ["cleanse"]] }, pas: "quick" },
  waterbug: { role: "striker", sig: { n: "Raptorial Grab", el: "stream", p: 1.2, cd: 1, fx: [["snare", 1]] }, ult: { n: "Giant Bite", el: "venom", p: 2.2, cd: 3, fx: [["poison", 8, 2]] }, pas: "lastStand" },
  strider: { role: "speedy", sig: { n: "Surface Skate", el: "stream", p: .8, cd: 1, pr: 1, fx: [["dodgeSelf", 30, 1]] }, ult: { n: "Ripple Strike", el: "stream", p: 1.5, cd: 3, fx: [["stun", 40, 1]] }, pas: "quick" },
  hopper: { role: "speedy", sig: { n: "Quick Hop", el: "grass", p: .8, cd: 1, pr: 1, fx: [["dodgeSelf", 25, 1]] }, ult: { n: "Sap Drain", el: "leaf", p: 1.3, cd: 3, fx: [["lifesteal", 60]] }, pas: "quick" },
  cicada: { role: "control", sig: { n: "Deafening Song", el: "ember", p: .5, cd: 2, fx: [["stun", 40, 1], ["distract", 25, 2]] }, ult: { n: "Summer Chorus", el: "ember", p: 1.2, cd: 3, fx: [["stun", 70, 1]] }, pas: "sunBask" },
  truebug: { role: "balanced", sig: { n: "Beak Pierce", el: "leaf", p: 1.0, cd: 1, fx: [["pierce"]] }, ult: { n: "Stink Gland", el: "venom", p: .8, cd: 3, fx: [["distract", 50, 2], ["poison", 6, 2]] }, pas: "warning" },
  aphid: { role: "support", sig: { n: "Honeydew", self: 1, cd: 2, fx: [["heal", 20], ["regen", 6, 2]] }, ult: { n: "Crimson Dye", el: "bloom", p: .7, cd: 3, fx: [["distract", 60, 2], ["vuln", 25, 2]] }, pas: "regrow" },
  shieldbug: { role: "tank", sig: { n: "Stink Shield", self: 1, cd: 2, fx: [["shield", 40, 2], ["counter", 20, 2]] }, ult: { n: "Shield Bash", el: "leaf", p: 1.8, cd: 3, fx: [["shieldSelf", 30, 1]] }, pas: "thickHide" },
  bee: { role: "support", sig: { n: "Pollen Load", self: 1, cd: 2, fx: [["heal", 15], ["atkUp", 25, 2]] }, ult: { n: "Buzz Sting", el: "venom", p: 1.6, cd: 3, fx: [["stun", 35, 1]] }, pas: "pollinator" },
  bumble: { role: "tank", sig: { n: "Buzz Pollination", el: "bloom", p: .9, cd: 1, fx: [["stun", 30, 1]] }, ult: { n: "Fuzzy Warmth", self: 1, cd: 4, fx: [["heal", 30], ["shield", 30, 2], ["cleanse"]] }, pas: "pollinator" },
  wasp: { role: "striker", sig: { n: "Paralyzing Sting", el: "venom", p: 1.0, cd: 2, fx: [["stun", 50, 1]] }, ult: { n: "Hunter's Strike", el: "venom", p: 2.0, cd: 3, fx: [["precise"]] }, pas: "venomGland" },
  gallwasp: { role: "tank", sig: { n: "Gall Bunker", self: 1, cd: 2, fx: [["shield", 60, 1]], p: .5, el: "leaf" }, ult: { n: "Oak Apple Burst", el: "leaf", p: .6, cd: 3, fx: [["multi", 3], ["poison", 6, 2]] }, pas: "regrow" },
  ant: { role: "balanced", sig: { n: "Swarm Bite", el: "earth", p: .4, cd: 1, fx: [["multi", 3]] }, ult: { n: "Formic Acid", el: "venom", p: .9, cd: 3, fx: [["poison", 10, 2], ["rend", 15]] }, pas: "colony" },
  velvet: { role: "tank", sig: { n: "Velvet Armor", self: 1, cd: 2, fx: [["shield", 50, 2], ["counter", 30, 2]] }, ult: { n: "Cow-Killer Sting", el: "venom", p: 2.0, cd: 3, fx: [["stun", 50, 1]] }, pas: "warning" },
  sawfly: { role: "balanced", sig: { n: "Saw Ovipositor", el: "leaf", p: .9, cd: 1, fx: [["pierce"]] }, ult: { n: "Larval Swarm", el: "leaf", p: .45, cd: 3, fx: [["multi", 4]] }, pas: "swarm" },
  moth: { role: "control", sig: { n: "Scale Dust", self: 1, cd: 2, fx: [["dodge", 40, 2]], p: .5, el: "night" }, ult: { n: "Eyespot Flash", el: "night", p: 1.0, cd: 3, fx: [["distract", 60, 2], ["stun", 30, 1]] }, pas: "nightOwl" },
  butterfly: { role: "speedy", sig: { n: "Wing Flutter", el: "bloom", p: .8, cd: 1, fx: [["dodgeSelf", 30, 1]] }, ult: { n: "Migration Gust", el: "bloom", p: 1.5, cd: 3, fx: [["spdUpSelf", 40, 2], ["cleanseSelf"]] }, pas: "toxicWings" },
  sphinx: { role: "speedy", sig: { n: "Hover Strike", el: "night", p: .9, cd: 1, pr: 1, fx: [["dodgeSelf", 30, 1]] }, ult: { n: "Nectar Rush", el: "bloom", p: .7, cd: 3, fx: [["multi", 3], ["healSelf", 10]] }, pas: "nightOwl" },
  mantis: { role: "striker", sig: { n: "Raptor Strike", el: "leaf", p: 1.2, cd: 1, pr: 1, fx: [["precise"]] }, ult: { n: "Mantis Grip", el: "venom", p: 1.8, cd: 3, fx: [["snare", 2], ["crit", 30]] }, pas: "ambush" },
  lacewing: { role: "support", sig: { n: "Aphid Lion Bite", el: "venom", p: 1.0, cd: 1, fx: [["lifesteal", 40]] }, ult: { n: "Sonar Dodge", self: 1, cd: 3, fx: [["dodge", 75, 2]], p: 1.0, el: "night" }, pas: "keenEyes" },
  dragonfly: { role: "speedy", sig: { n: "Aerial Swoop", el: "stream", p: 1.1, cd: 1, pr: 1, fx: [["crit", 20]] }, ult: { n: "Interceptor", el: "venom", p: 2.0, cd: 3, fx: [["precise"]] }, pas: "keenEyes" },
  damselfly: { role: "speedy", sig: { n: "Needle Dart", el: "stream", p: .9, cd: 1, pr: 1, fx: [] }, ult: { n: "Pond Dance", self: 1, cd: 3, fx: [["dodge", 50, 2], ["spdUp", 30, 2]] }, pas: "quick" },
  grasshopper: { role: "balanced", sig: { n: "Mighty Leap", el: "grass", p: .9, cd: 1, fx: [["dodgeSelf", 50, 1]] }, ult: { n: "Swarm Phase", el: "grass", p: .45, cd: 3, fx: [["multi", 4], ["atkUpSelf", 25, 2]] }, pas: "swarm" },
  cricket: { role: "support", sig: { n: "Rally Chirp", self: 1, cd: 2, fx: [["atkUp", 30, 2], ["spdUp", 20, 2]] }, ult: { n: "Night Song", el: "night", p: 1.4, cd: 3, fx: [["stun", 40, 1]] }, pas: "nightOwl" },
  isopod: { role: "tank", sig: { n: "Roll Up", self: 1, cd: 2, fx: [["shield", 70, 1], ["heal", 10]] }, ult: { n: "Armored Tumble", el: "earth", p: 1.6, cd: 3, fx: [["shieldSelf", 40, 1]] }, pas: "thickHide" },
  harvestman: { role: "speedy", sig: { n: "Leg Decoy", self: 1, cd: 2, fx: [["dodge", 60, 1]], p: .5, el: "earth" }, ult: { n: "Long-Leg Lash", el: "earth", p: .4, cd: 3, fx: [["multi", 4]] }, pas: "quick" },
  tiny: { role: "balanced", sig: { n: "Swarm Cloud", el: "earth", p: .35, cd: 1, fx: [["multi", 3]] }, ult: { n: "Pest Plague", el: "venom", p: .9, cd: 3, fx: [["poison", 8, 3]] }, pas: "swarm" },
};
for (const t of ["midge", "roach", "mayfly"]) ARC[t] = ARC[t === "mayfly" ? "damselfly" : "tiny"];
ARC.sphinx.role = "speedy";

/* element moves: a basic attack and a power move for each element */
const ELMOVE = {
  grass: [{ n: "Stem Whip" }, { n: "Seed Barrage", p: .55, cd: 2, fx: [["multi", 3]] }],
  bloom: [{ n: "Pollen Puff" }, { n: "Nectar Burst", p: 1.45, cd: 2, fx: [["healSelf", 15]] }],
  leaf: [{ n: "Leaf Slice" }, { n: "Canopy Crash", p: 1.55, cd: 2, fx: [["distract", 30, 1]] }],
  stream: [{ n: "Splash" }, { n: "Flash Flood", p: 1.5, cd: 2, fx: [["spdDown", 30, 2]] }],
  earth: [{ n: "Pebble Toss" }, { n: "Burrow Slam", p: 1.4, cd: 2, fx: [["shieldSelf", 30, 1]] }],
  silk: [{ n: "Silk Lash" }, { n: "Web Wrap", p: 1.2, cd: 2, fx: [["snare", 2]] }],
  night: [{ n: "Shadow Nip" }, { n: "Moonlit Ambush", p: 1.5, cd: 2, fx: [["precise"], ["crit", 25]] }],
  venom: [{ n: "Toxic Jab" }, { n: "Venom Surge", p: 1.15, cd: 2, fx: [["poison", 8, 3]] }],
  ember: [{ n: "Sun Scorch" }, { n: "Wildfire", p: 1.45, cd: 2, fx: [["poison", 6, 2], ["vuln", 20, 2]] }],
  frost: [{ n: "Frost Nip" }, { n: "Hailstorm", p: 1.35, cd: 2, fx: [["spdDown", 40, 2], ["stun", 20, 1]] }],
  prism: [{ n: "Shimmer Ray" }, { n: "Iridescent Flare", p: 1.6, cd: 2, fx: [["nullify"]] }],
};
/* passives */
const PAS = {
  thickHide: { n: "Thick Exoskeleton", d: "Takes 12% less damage." },
  quick: { n: "Quick Reflexes", d: "Has a 12% chance to dodge any attack." },
  keenEyes: { n: "Compound Eyes", d: "+15% critical hit chance." },
  ambush: { n: "Ambush Hunter", d: "Deals 30% more damage on its first attack after entering battle." },
  swarm: { n: "Swarm Instinct", d: "+8% attack for each ally still standing." },
  colony: { n: "Colony Bond", d: "Heals 5% of max HP at the end of each turn while an ally is standing." },
  warning: { n: "Warning Colors", d: "Attackers have a 20% chance to be distracted (-40% damage) for a turn." },
  regrow: { n: "Gall Shelter", d: "Heals 6% of max HP at the end of each turn." },
  venomGland: { n: "Venom Glands", d: "Attacks have a 25% chance to poison for 2 turns." },
  pollinator: { n: "Pollen Coat", d: "Heals 15% of the damage it deals." },
  nightOwl: { n: "Night Shift", d: "+20% attack in Night, Firefly Night, Aurora and Blood Moon weather." },
  sunBask: { n: "Sun Basker", d: "+20% attack in Sunny, Heat Wave, Santa Ana Winds and Golden Hour weather." },
  toxicWings: { n: "Toxic Taste", d: "Returns 15% of damage taken to the attacker." },
  mimic: { n: "Mimicry", d: "20% chance to make an attacker miss." },
  glowUV: { n: "Glow in the Dark", d: "First hit each battle is a guaranteed critical hit." },
  lastStand: { n: "Last Stand", d: "+35% attack while below 35% HP." },
  webSense: { n: "Web Sense", d: "Cannot be dodged against. Snared foes take 15% more damage." },
};
/* legendary and multi-type passive */
const PAS2 = {
  4: { n: "Legendary Presence", d: "+10% to all stats and immune to stun on its first turn." },
  3: { n: "Adaptive Instincts", d: "Its attacks always use whichever of its types hits hardest." },
};

/* ---------------- species-level helpers ---------------- */
const BUGS = D.bugs, BI = {}; for (const b of BUGS) BI[b.id] = b;
const PLANTS = D.plants, PI_ = {}; for (const p of PLANTS) PI_[p.id] = p;
function displayName(b) { return b.n && b.n !== b.s ? b.n : b.s }
function bugLevelReq(b) { return Math.max(RAR[b.r].lv, EL[b.types[0]].lv) }
function homeEls(b) { return b.types }
function baseStats(b) {
  const a = ARC[b.ty] || ARC.tiny, R = ROLE[a.role];
  const j = k => 1 + (h32(b.id + k) - .5) * .16;
  const m = RAR[b.r].st * TYPE_MULT[b.types.length];
  return { hp: Math.round(620 * R[0] * m * j("h")), atk: Math.round(118 * R[1] * m * j("a")), spd: Math.round(100 * R[2] * j("s") * (1 + (b.r * .02))) };
}
function moveSet(b) {
  const a = ARC[b.ty] || ARC.tiny, t = b.types;
  const mk = (o, el, lvl, tag) => Object.assign({ p: 1, cd: 0, fx: [] }, o, { el: o.self ? (o.el || null) : (o.el || el), unlock: lvl, tag });
  const list = [];
  list.push(mk(ELMOVE[t[0]][0], t[0], 1, "basic"));
  const sig = Object.assign({}, a.sig); if (!t.includes(sig.el) && t.length > 1 && !sig.self) sig.el = sig.el; list.push(mk(sig, t[0], 1, "sig"));
  if (t.length > 1) list.push(mk(ELMOVE[t[1]][1], t[1], 7, "power")); else list.push(mk(ELMOVE[t[0]][1], t[0], 7, "power"));
  const ult = Object.assign({}, a.ult);
  if (t.length >= 3) { ult.n = ult.n; ult.adaptive = 1 }
  if (b.r === 4) { ult.p = (ult.p || 1) * 1.15; ult.legend = 1 }
  list.push(mk(ult, t[t.length - 1], 10, "ult"));
  return list;
}
function passives(b) {
  const a = ARC[b.ty] || ARC.tiny, out = [];
  if (b.r >= 2) out.push(a.pas);
  if (b.types.length >= 3) out.push("adaptive");
  if (b.r === 4) out.push("legend");
  return out;
}

/* ---------------- plants as battle support ---------------- */
// passive: always on; skill: tap to use once its charge fills (every 4 turns)
const PFX = {
  oak: { n: "Oak Shelter", d: "Your bugs take {a}% less damage.", k: "dr", a: 8, sk: { n: "Acorn Shield", d: "Shield your active bug for 50% for 2 turns.", fx: [["shield", 50, 2]] } },
  heal: { n: "Healing Sap", d: "Your active bug heals {a}% of max HP each turn.", k: "regen", a: 3, sk: { n: "Sap Flow", d: "Heal your active bug for 30%.", fx: [["heal", 30]] } },
  bloom: { n: "Nectar Feast", d: "Bloom and Grassland bugs deal {a}% more damage.", k: "elAtk", els: ["bloom", "grass"], a: 10, sk: { n: "Pollen Rush", d: "+40% attack for 2 turns.", fx: [["atkUp", 40, 2]] } },
  stream: { n: "Cool Shade", d: "Stream and Woodland bugs deal {a}% more damage.", k: "elAtk", els: ["stream", "leaf"], a: 10, sk: { n: "Creek Mist", d: "Dodge 50% of attacks for 2 turns.", fx: [["dodge", 50, 2]] } },
  toxic: { n: "Toxic Leaves", d: "Your attacks have a {a}% chance to poison.", k: "poisonOnHit", a: 12, sk: { n: "Alkaloid Cloud", d: "Poison the enemy for 10% for 3 turns.", fx: [["foe", "poison", 10, 3]] } },
  cleanse: { n: "Aromatic Oils", d: "Your active bug sheds one harmful effect every turn. Enemies deal {a}% less damage.", k: "aroma", a: 5, sk: { n: "Sage Smoke", d: "Cleanse your bug and distract the enemy by 50% for 1 turn.", fx: [["cleanse"], ["foe", "distract", 50, 1]] } },
  thorns: { n: "Spines", d: "Attackers take {a}% of the damage they deal.", k: "thorns", a: 10, sk: { n: "Spine Wall", d: "Counter 50% of damage for 2 turns.", fx: [["counter", 50, 2]] } },
  speed: { n: "Pollinator Magnet", d: "Your bugs are {a}% faster.", k: "spd", a: 10, sk: { n: "Flower Flight", d: "+40% speed and first strike next turn.", fx: [["spdUp", 40, 2]] } },
  ember: { n: "Fire Follower", d: "Ember and Venom bugs deal {a}% more damage.", k: "elAtk", els: ["ember", "venom"], a: 10, sk: { n: "Ash Bloom", d: "Make the enemy take 30% more damage for 2 turns.", fx: [["foe", "vuln", 30, 2]] } },
  frost: { n: "Evergreen", d: "Frost and Earth bugs deal {a}% more damage.", k: "elAtk", els: ["frost", "earth"], a: 10, sk: { n: "Pine Pitch", d: "Snare the enemy and slow it by 40% for 2 turns.", fx: [["foe", "snare", 2], ["foe", "spdDown", 40, 2]] } },
  night: { n: "Moon Bloom", d: "Night and Silk bugs deal {a}% more damage.", k: "elAtk", els: ["night", "silk"], a: 10, sk: { n: "Moonlight Lure", d: "Stun the enemy (60% chance).", fx: [["foe", "stun", 60, 1]] } },
  vine: { n: "Tangling Vines", d: "Enemies are {a}% slower.", k: "slowFoe", a: 10, sk: { n: "Vine Snare", d: "Snare the enemy and cut its attack by 30% for 2 turns.", fx: [["foe", "snare", 2], ["foe", "distract", 30, 2]] } },
  irritant: { n: "Irritating Hairs", d: "Enemies deal {a}% less damage.", k: "weaken", a: 8, sk: { n: "Itch Bomb", d: "Distract the enemy by 60% for 1 turn.", fx: [["foe", "distract", 60, 1]] } },
  regrow: { n: "Nitrogen Fixer", d: "Your bugs heal {a}% of max HP each turn, even on the bench.", k: "teamRegen", a: 2, sk: { n: "Root Boost", d: "Heal all your bugs for 15%.", fx: [["teamHeal", 15]] } },
  giant: { n: "Old Growth", d: "Your bugs have {a}% more max HP.", k: "hp", a: 8, sk: { n: "Deep Roots", d: "Heal 20% and shield 30% for 1 turn.", fx: [["heal", 20], ["shield", 30, 1]] } },
  crit: { n: "Sun Tracker", d: "+{a}% critical hit chance.", k: "crit", a: 10, sk: { n: "Solar Focus", d: "Your next attack is a sure critical hit.", fx: [["critNext"]] } },
};
const FAM_PFX = { Fagaceae: "oak", Rosaceae: "heal", Adoxaceae: "heal", Viburnaceae: "heal", Saururaceae: "heal", Asteraceae: "bloom", Polygonaceae: "bloom", Malvaceae: "bloom", Salicaceae: "stream", Platanaceae: "giant", Betulaceae: "stream", Cyperaceae: "stream", Typhaceae: "stream", Juncaceae: "stream", Alismataceae: "stream", Araceae: "stream", Solanaceae: "toxic", Apocynaceae: "toxic", Lamiaceae: "cleanse", Cactaceae: "thorns", Poaceae: "speed", Rhamnaceae: "ember", Anacardiaceae: "ember", Pinaceae: "frost", Cupressaceae: "frost", Onagraceae: "night", Cucurbitaceae: "vine", Vitaceae: "vine", Convolvulaceae: "vine", Boraginaceae: "irritant", Hydrophyllaceae: "irritant", Namaceae: "irritant", Urticaceae: "thorns", Fabaceae: "regrow", Juglandaceae: "giant", Sapindaceae: "giant", Aceraceae: "giant", Oleaceae: "giant", Plantaginaceae: "speed", Phrymaceae: "speed", Polemoniaceae: "bloom", Papaveraceae: "night", Amaranthaceae: "oak", Chenopodiaceae: "oak", Brassicaceae: "regrow", Ericaceae: "ember", Grossulariaceae: "heal", Verbenaceae: "bloom", Orobanchaceae: "bloom", Apiaceae: "cleanse", Lauraceae: "cleanse", Euphorbiaceae: "toxic", Montiaceae: "heal" };
const GEN_PFX = { Helianthus: "crit", Encelia: "crit", Eschscholzia: "night", Datura: "toxic", Asclepias: "toxic", Salvia: "cleanse", Artemisia: "cleanse", Opuntia: "thorns", Heteromeles: "heal", Sambucus: "heal", Quercus: "oak", Baccharis: "speed", Eriogonum: "bloom", Lupinus: "regrow", Ceanothus: "ember", Arctostaphylos: "ember", Adenostoma: "ember", Malosma: "ember", Rhus: "ember", Pinus: "frost", Calocedrus: "frost", Juniperus: "frost", Eriodictyon: "irritant", Phacelia: "irritant", Marah: "vine", Oenothera: "night", Salix: "stream", Populus: "stream", Juglans: "giant", Platanus: "giant", Aesculus: "giant", Acer: "giant", Prunus: "heal", Ribes: "heal" };
function plantFx(p) { return PFX[GEN_PFX[p.g] || FAM_PFX[p.f] || (p.hab === "R" ? "stream" : p.hab === "W" ? "oak" : p.hab === "S" ? "bloom" : "speed")] }
function plantPower(p, lv) { const fx = plantFx(p); return Math.round(fx.a * PRAR[p.r].st * (1 + (lv - 1) * .06) * 10) / 10 }
const PLANT_HAB_EL = { R: ["stream", "leaf"], S: ["bloom", "silk", "ember", "venom"], W: ["leaf", "night", "frost"], O: ["grass", "earth", "bloom"] };

/* ---------------- buildings ---------------- */
// fp: footprint (tiles). lv: player level needed. max: how many you can build (by level: function)
const BLD = {
  station: { n: "Ranger Station", ic: "🏕️", fp: 4, cost: 0, cur: "coins", unique: 1, d: "Your headquarters. Upgrade it to raise the coin storage of every habitat by 10% per level and unlock more land.", up: [0, 5000, 40000, 250000, 1200000] },
  hatchery: { n: "Hatchery", ic: "🥚", fp: 3, cost: 0, unique: 1, d: "Keeps eggs warm until they hatch. Upgrade for more nest slots.", slots: [2, 3, 4, 5, 6], up: [0, 3000, 25000, 150000, 800000] },
  breeding: { n: "Breeding Grove", ic: "💞", fp: 3, cost: 2500, lv: 4, unique: 1, d: "Pair two bugs of level 4 or higher to produce an egg. Their types decide what can hatch.", up: [0, 30000, 300000], slots: [1, 1, 2] },
  nursery: { n: "Seed Nursery", ic: "🌱", fp: 3, cost: 1200, lv: 3, unique: 1, d: "Plant seeds here and grow native plants for your battle team.", slots: [2, 3, 4, 5, 6], up: [0, 6000, 40000, 200000, 900000] },
  training: { n: "Training Grounds", ic: "🎯", fp: 3, cost: 8000, lv: 6, unique: 1, d: "Train a bug to gain a level without food, and help it molt into a stronger form.", slots: [1, 1, 2, 2, 3], up: [0, 40000, 200000, 800000, 2500000] },
  arena: { n: "Battle Arena", ic: "⚔️", fp: 4, cost: 0, unique: 1, d: "Battle other rangers, climb the leagues and earn eggs." },
  weather: { n: "Weather Station", ic: "📡", fp: 2, cost: 3000, lv: 2, unique: 1, d: "Read the sky. Level 2 shows the next weather, level 3 adds 25% to every weather boost.", up: [0, 20000, 120000] },
  barrel: { n: "Rain Barrel", ic: "🛢️", fp: 2, cost: 800, lv: 2, max: [1, 1, 2, 2, 3, 3, 4], d: "Collects water drops over time. Plants use water to level up.", prod: [6, 10, 15, 22, 32], cap: [60, 150, 400, 900, 2000], up: [0, 4000, 20000, 90000, 350000] },
  vault: { n: "Coin Vault", ic: "🏦", fp: 2, cost: 15000, lv: 10, unique: 1, d: "Collects coins from every habitat in one tap.", },
  /* food farms */
  farm_nectar: { n: "Nectar Garden", ic: "🍯", fp: 2, cost: 300, food: "nectar", lv: 1, farm: 1, d: "Grows wildflowers for nectar." },
  farm_greens: { n: "Greens Patch", ic: "🌿", fp: 2, cost: 300, food: "greens", lv: 1, farm: 1, d: "Grows tender native greens." },
  farm_prey: { n: "Aphid Ranch", ic: "🦗", fp: 2, cost: 1200, food: "prey", lv: 3, farm: 1, d: "Raises aphids and crickets for hunters." },
  farm_compost: { n: "Compost Heap", ic: "🍂", fp: 2, cost: 2500, food: "compost", lv: 5, farm: 1, d: "Turns leaf litter into rich compost." },
};
const FARM_MAX = lv => Math.min(6, 1 + Math.floor(lv / 6));
const FARM_UP = [0, 2000, 12000, 60000, 300000];
const CROPS = {
  nectar: [["Fiddleneck Sprigs", 30, 40, 50], ["Buckwheat Clusters", 300, 160, 250], ["Sage Spikes", 1800, 520, 800], ["Lupine Rows", 7200, 1500, 2500], ["Poppy Field", 28800, 4400, 7000]],
  greens: [["Clover Sprouts", 30, 40, 50], ["Mugwort Leaves", 300, 160, 250], ["Wild Rye Shoots", 1800, 520, 800], ["Willow Tips", 7200, 1500, 2500], ["Oak Leaf Pile", 28800, 4400, 7000]],
  prey: [["Aphid Herd", 60, 40, 80], ["Leafhopper Pen", 420, 160, 350], ["Cricket Crate", 2400, 520, 1100], ["Mealworm Bin", 9000, 1500, 3200], ["Moth Light Sheet", 32400, 4400, 9000]],
  compost: [["Leaf Litter", 60, 40, 80], ["Grass Clippings", 420, 160, 350], ["Rotting Log", 2400, 520, 1100], ["Mushroom Bed", 9000, 1500, 3200], ["Oak Duff", 32400, 4400, 9000]],
};
/* habitats */
const HAB = { cap: [2, 3, 3, 4, 4, 5], store: [250, 900, 3200, 9000, 24000, 60000], upMul: [0, 1.5, 6, 25, 90, 300] };
const HAB_COST = { grass: 400, bloom: 400, leaf: 2500, stream: 6000, earth: 12000, silk: 20000, night: 35000, venom: 55000, ember: 80000, frost: 120000, prism: 250000 };
const HAB_MAX = lv => Math.min(20, 2 + Math.floor(lv * .55));
/* decorations */
const DECO = {
  bench: { n: "Trail Bench", ic: "🪑", cost: 150, fp: 1, lv: 1, bonus: 0 },
  boulder: { n: "Granite Boulder", ic: "🪨", cost: 300, fp: 1, lv: 1 },
  signpost: { n: "Trail Signpost", ic: "🪧", cost: 250, fp: 1, lv: 1 },
  lantern: { n: "Ranger Lantern", ic: "🏮", cost: 600, fp: 1, lv: 3 },
  birdbath: { n: "Stone Bird Bath", ic: "⛲", cost: 1500, fp: 1, lv: 4 },
  beehotel: { n: "Native Bee Hotel", ic: "🏠", cost: 3000, fp: 1, lv: 5, bonus: { el: "bloom", pct: 1 } },
  logpile: { n: "Habitat Log Pile", ic: "🪵", cost: 2500, fp: 1, lv: 6, bonus: { el: "earth", pct: 1 } },
  pond: { n: "Lily Pond", ic: "🪷", cost: 6000, fp: 2, lv: 8, bonus: { el: "stream", pct: 2 } },
  totem: { n: "Oak Gall Sculpture", ic: "🗿", cost: 9000, fp: 1, lv: 10, bonus: { el: "leaf", pct: 1 } },
  mothsheet: { n: "Moth Light Sheet", ic: "🔦", cost: 12000, fp: 1, lv: 12, bonus: { el: "night", pct: 2 } },
  yucca: { n: "Chaparral Yucca", ic: "🌵", cost: 18000, fp: 1, lv: 15, bonus: { el: "venom", pct: 2 } },
  fountain: { n: "Spring Fountain", ic: "⛲", cost: 40000, fp: 2, lv: 20, bonus: { el: "all", pct: 1 } },
  /* event cosmetics */
  wreath: { n: "Toyon Wreath Arch", ic: "🎄", cost: 0, fp: 2, ev: "frost", bonus: { el: "all", pct: 3 } },
  frostpine: { n: "Frosted Pine", ic: "🌲", cost: 0, fp: 1, ev: "frost", bonus: { el: "frost", pct: 3 } },
  snowlantern: { n: "Snow Lantern Path", ic: "🏮", cost: 0, fp: 1, ev: "frost", bonus: { el: "night", pct: 3 } },
  snowglobe: { n: "Ranger Snow Globe", ic: "🔮", cost: 0, fp: 2, ev: "frost", bonus: { el: "all", pct: 4 } },
  icerink: { n: "Frozen Pond Rink", ic: "⛸️", cost: 0, fp: 2, ev: "frost", bonus: { el: "stream", pct: 4 } },
  bloomarch: { n: "Super Bloom Arch", ic: "🌼", cost: 0, fp: 2, ev: "bloom", bonus: { el: "bloom", pct: 4 } },
  pumpkin: { n: "Jack-o'-Lantern Gourd", ic: "🎃", cost: 0, fp: 1, ev: "night", bonus: { el: "night", pct: 3 } },
};

/* ---------------- weather ---------------- */
// fx: coin {el:pct}, all: coin pct for all, xp, hatch (pct faster), breedRare (pct), food (pct faster), battle {el:pct}, dodge, seed, sightings, token
const WX = {
  sunny: { n: "Sunny", ic: "☀️", w: 20, sky: ["#8fd3ff", "#dff4ff"], light: 1.0, fx: { coin: { bloom: 20, ember: 20 }, battle: { bloom: 10, ember: 10 } }, d: "Clear blue Southern California sky. Pollinators and sun-lovers are busy." },
  clear: { n: "Clear Skies", ic: "🌤️", w: 16, sky: ["#9bd8f8", "#eaf7ff"], light: 1.0, fx: { xp: 10, coin: { grass: 15 }, battle: { grass: 10 } }, d: "Mild and bright. A good day for training." },
  cloudy: { n: "Cloudy", ic: "☁️", w: 13, sky: ["#a9b9c7", "#dde5ec"], light: .82, fx: { coin: { leaf: 20, night: 15 }, hatch: 5, battle: { leaf: 10 } }, d: "Soft gray skies keep the woodland cool and shady." },
  marine: { n: "Marine Layer", ic: "🌫️", w: 11, sky: ["#c4ccd2", "#e9edf0"], light: .8, fog: .55, fx: { coin: { stream: 20, silk: 20 }, food: 10, dodge: 10, battle: { silk: 10, stream: 10 } }, d: "May Gray rolls in off the ocean. Webs drip with dew and everything is harder to hit." },
  rain: { n: "Light Rain", ic: "🌧️", w: 10, sky: ["#7f95a8", "#c3cfd8"], light: .72, rain: 1, fx: { coin: { stream: 25, earth: 15, leaf: 10 }, food: 25, battle: { stream: 15 } }, d: "A rare SoCal shower. Farms grow faster and the creek runs high." },
  santaana: { n: "Santa Ana Winds", ic: "🌬️", w: 8, sky: ["#f3c27a", "#fce7c4"], light: 1.05, wind: 1, fx: { xp: 15, coin: { ember: 25 }, battle: { ember: 15 }, spd: 10 }, d: "Hot, dry wind pours down the canyons. Bugs move faster and Ember bugs thrive." },
  heat: { n: "Heat Wave", ic: "🥵", w: 6, sky: ["#ffb36b", "#ffe6b8"], light: 1.08, fx: { coin: { ember: 30, venom: 20 }, hatch: 10, battle: { ember: 20, venom: 20 } }, d: "A scorching day. Desert hunters are at their deadliest and eggs hatch faster in the warmth." },
  storm: { n: "Thunderstorm", ic: "⛈️", w: 5, sky: ["#4b5568", "#8e98aa"], light: .55, rain: 2, lightning: 1, fx: { coin: { stream: 20, night: 20 }, breedRare: 10, battle: { stream: 15, night: 15 }, stun: 10 }, d: "Thunder rolls over the island. Stuns land more often and breeding has a better chance at rare bugs." },
  /* fantastic weather */
  rainbow: { n: "Rainbow", ic: "🌈", w: 1.6, rare: 1, sky: ["#8fd6ff", "#fff3fb"], light: 1.05, rainbow: 1, fx: { all: 25, breedRare: 50, coin: { prism: 100 }, battle: { prism: 25 } }, d: "A rainbow arcs over the island! Rare bugs are 50% more likely from breeding and Prism bugs shine." },
  aurora: { n: "Aurora", ic: "🌌", w: 1, rare: 1, night: 1, sky: ["#0b1736", "#1e3a5c"], light: .5, aurora: 1, fx: { xp: 50, hatch: 30, coin: { night: 30, frost: 30 }, battle: { night: 25, frost: 25 } }, d: "Curtains of green light ripple across the sky. Huge XP, much faster hatching and Night and Frost power." },
  meteor: { n: "Meteor Shower", ic: "☄️", w: .9, rare: 1, night: 1, sky: ["#0d1330", "#2a2f5c"], light: .55, meteors: 1, fx: { breedLegend: 100, amber: 1, xp: 20 }, d: "Shooting stars streak overhead. Legendary breeding odds are doubled and collecting can drop Amber." },
  superbloom: { n: "Super Bloom", ic: "🌼", w: 1.3, rare: 1, sky: ["#a8e0ff", "#fff8e0"], light: 1.05, petals: 1, fx: { coin: { bloom: 100, grass: 40 }, seed: 200, food: 30, battle: { bloom: 20 } }, d: "Hillsides explode with poppies and goldfields. Bloom bugs produce double and seeds sprout three times as often." },
  golden: { n: "Golden Hour", ic: "🌅", w: 1.8, rare: 1, sky: ["#ff9f5a", "#ffe0a3"], light: .95, fx: { all: 40, xp: 10 }, d: "Warm evening light glows across the reserve. Every habitat earns 40% more coins." },
  firefly: { n: "Firefly Night", ic: "✨", w: 1.1, rare: 1, night: 1, sky: ["#101c33", "#243a4c"], light: .5, fireflies: 1, fx: { coin: { night: 50 }, hatch: 25, sightings: 100, battle: { night: 20 } }, d: "The island twinkles with fireflies. Eggs hatch faster and wild sightings appear twice as often." },
  bloodmoon: { n: "Blood Moon", ic: "🌕", w: .6, rare: 1, night: 1, sky: ["#2a0b12", "#5a1a22"], light: .45, redmoon: 1, fx: { battle: { all: 20, venom: 20, night: 20 }, titan: 50, xp: 25 }, d: "A huge red moon rises. All bugs hit 20% harder and Titan rewards are boosted by 50%." },
  snow: { n: "Snowfall", ic: "❄️", w: 0, season: "frost", sky: ["#b9cfe0", "#eef5fb"], light: .85, snow: 1, fx: { coin: { frost: 100, night: 20 }, token: 25, battle: { frost: 20 }, hatch: 10 }, d: "Snow drifts down over the reserve! Frost bugs earn double, and you get 25% more Frostlight Festival snowflakes." },
};
const WX_PERIOD = 8 * 60 * 1000;

/* ---------------- live and seasonal events ---------------- */
// forms: limited event versions of real species, with extra types and a cosmetic sheen
const FORMS = {
  "48662f": { base: 48662, n: "Frostlight Monarch", types: ["frost", "bloom", "prism"], r: 4, sheen: "frost", ev: "frost", d: "Every winter, monarchs gather by the thousands in coastal groves to wait out the cold. This one glitters with frost." },
  "56832f": { base: 56832, n: "Winter Mourning Cloak", types: ["frost", "night", "bloom"], r: 3, sheen: "frost", ev: "frost", d: "Mourning cloaks overwinter as adults, tucked under bark, and fly on warm winter days." },
  "306804f": { base: 306804, n: "Yuletide Rain Beetle", types: ["frost", "earth", "prism", "night"], r: 4, sheen: "gold", ev: "frost", d: "Rain beetle males fly only in the first winter storms. This festive one shines like a holiday ornament." },
  "48549f": { base: 48549, n: "Snowdrift American Lady", types: ["frost", "bloom"], r: 2, sheen: "frost", ev: "frost", d: "A frosted form of the American lady from the Frostlight Festival." },
  "48548b": { base: 48548, n: "Bloomshine Painted Lady", types: ["bloom", "grass", "prism"], r: 4, sheen: "gold", ev: "bloom", d: "Painted ladies stream north by the millions during super bloom springs." },
  "56810n": { base: 56810, n: "Ghostlight Scorpion", types: ["night", "venom", "earth", "prism"], r: 4, sheen: "uv", ev: "night", d: "Scorpions glow blue-green under ultraviolet light." },
};
const EVENTS = [
  { k: "frost", n: "Frostlight Festival", ic: "❄️", start: [12, 1], end: [1, 6], c: "#5fb8e6", c2: "#e9f7ff", token: { n: "Snowflakes", ic: "❄️" },
    blurb: "Winter comes to Native Isle! Earn snowflakes from tasks, battles and the Lantern Count to unlock frosty bugs, a festive plant and holiday decorations.",
    boss: { base: 48662, n: "The Overwintering Grove", sub: "A swirling cluster of thousands of monarchs", types: ["frost", "bloom", "prism"], lv: 18, hp: 6, el: "frost" },
    track: [[20, { amber: 10 }], [50, { deco: "snowlantern" }], [90, { egg: "48549f" }], [140, { coins: 15000 }], [200, { deco: "frostpine" }], [270, { seed: 53405, holiday: 1 }], [350, { egg: "56832f" }], [440, { shells: 10 }], [540, { deco: "wreath" }], [650, { egg: "306804f" }], [780, { deco: "icerink" }], [920, { deco: "snowglobe" }], [1100, { egg: "48662f" }]],
    tasks: [["Win 3 Arena battles", "arenaWin", 3, 25], ["Hatch 2 eggs", "hatch", 2, 20], ["Collect 1,500 coins from habitats", "coins", 1500, 15], ["Feed your bugs 6 times", "feed", 6, 15], ["Play the Lantern Count", "mini", 1, 20], ["Breed any 2 bugs", "breed", 1, 20], ["Defeat a Titan", "titan", 1, 30], ["Harvest 3 crops", "harvest", 3, 15], ["Grow a plant from seed", "grow", 1, 20], ["Clear 2 Trail stages", "trail", 2, 25]],
    mini: "lantern", plantForm: { id: 53405, n: "Holiday Toyon", d: "Toyon's red winter berries gave Hollywood its name. This festive one grants +50% to its skill." } },
  { k: "lunar", n: "Lunar New Year Lanterns", ic: "🏮", start: [1, 25], end: [2, 12], c: "#e8463a", c2: "#fff1e0", token: { n: "Lanterns", ic: "🏮" }, blurb: "Red lanterns light up the reserve. Earn lanterns to unlock lucky bugs." },
  { k: "love", n: "Love Bugs", ic: "💘", start: [2, 7], end: [2, 16], c: "#ef5b8f", c2: "#ffe8f1", token: { n: "Hearts", ic: "💗" }, blurb: "Breeding is twice as fast and pairs have better odds." },
  { k: "bloom", n: "Super Bloom Festival", ic: "🌼", start: [3, 10], end: [4, 15], c: "#f2b81d", c2: "#fff7d6", token: { n: "Petals", ic: "🌼" }, blurb: "The hills burst into color. Super Bloom weather is far more common, with the Bloomshine Painted Lady as the top prize." },
  { k: "earth", n: "Earth Day Restoration", ic: "🌎", start: [4, 18], end: [4, 26], c: "#3f9b57", c2: "#e9f8ea", token: { n: "Acorns", ic: "🌰" }, blurb: "Plant native seeds and restore habitats for double rewards." },
  { k: "pollinator", n: "Pollinator Week", ic: "🐝", start: [6, 16], end: [6, 26], c: "#f0a92a", c2: "#fff4da", token: { n: "Pollen", ic: "🟡" }, blurb: "Bees, butterflies and flies take the spotlight." },
  { k: "summer", n: "Summer Night Lights", ic: "🌠", start: [7, 10], end: [7, 31], c: "#4f5fd8", c2: "#e8ebff", token: { n: "Glimmers", ic: "✨" }, blurb: "Warm nights, moth sheets and Firefly Night weather." },
  { k: "monsoon", n: "Monsoon Season", ic: "⛈️", start: [8, 15], end: [9, 5], c: "#4a6d8c", c2: "#e6eef5", token: { n: "Raindrops", ic: "💧" }, blurb: "Summer storms over the desert. Thunderstorms are common and Stream bugs surge." },
  { k: "night", n: "Night Crawlers", ic: "🎃", start: [10, 15], end: [11, 2], c: "#e07a1f", c2: "#2b1a35", token: { n: "Candy Corn", ic: "🍬" }, blurb: "Spooky season! Scorpions glow, spiders spin and the Ghostlight Scorpion awaits." },
  { k: "harvest", n: "Harvest Moon", ic: "🌾", start: [11, 15], end: [11, 30], c: "#c7792b", c2: "#fff0dc", token: { n: "Acorns", ic: "🌰" }, blurb: "Farms grow twice as fast. Gather and feast." },
];
/* weekly island event (rotates): mini-game for a rare reward */
const ISLAND_EV = [
  { k: "mothlight", n: "Moth Light Survey", ic: "🔦", mini: "moth", d: "Hang a sheet under a lantern and tap the moths as they land before they flutter off." },
  { k: "seedmatch", n: "Seed Bank Match", ic: "🌰", mini: "match", d: "Match pairs of native seed packets before the timer runs out." },
  { k: "pollinate", n: "Pollinator Path", ic: "🐝", mini: "path", d: "Guide a bee from flower to flower without running out of nectar." },
];

/* ---------------- titans (bosses) ---------------- */
const TITANS = [
  { base: 54031, n: "Titan Tarantula Hawk", el: "venom", types: ["venom", "ember"], skill: "Paralyzing Sting" },
  { base: 306804, n: "Titan Rain Beetle", el: "frost", types: ["frost", "earth"], skill: "Storm Charge" },
  { base: 81573, n: "Titan Giant Water Bug", el: "stream", types: ["stream", "venom"], skill: "Raptorial Grab" },
  { base: 55421, n: "Titan Ebony Tarantula", el: "earth", types: ["earth", "silk", "night"], skill: "Urticating Hairs" },
  { base: 67707, n: "Titan Garden Orbweaver", el: "silk", types: ["silk", "bloom"], skill: "Silk Cocoon" },
  { base: 56810, n: "Titan Desert Scorpion", el: "night", types: ["night", "venom"], skill: "Tail Sting" },
  { base: 1497673, n: "Titan Van Duzee's Cicada", el: "ember", types: ["ember", "leaf"], skill: "Summer Chorus" },
];
const TITAN_DIFF = [{ n: "Normal", lv: 8, hp: 3, mult: 1 }, { n: "Hard", lv: 18, hp: 4, mult: 2.2 }, { n: "Heroic", lv: 28, hp: 5, mult: 4 }, { n: "Mythic", lv: 38, hp: 6, mult: 7 }];

/* ---------------- leagues ---------------- */
const LEAGUES = [
  { n: "Seedling", ic: "🌱", t: 0, c: "#8bbf63", egg: 0 }, { n: "Sprout", ic: "🌿", t: 150, c: "#5ea84a", egg: 1 }, { n: "Sapling", ic: "🪴", t: 400, c: "#3f8f6a", egg: 1 },
  { n: "Grove", ic: "🌳", t: 800, c: "#2f7a8f", egg: 2 }, { n: "Canyon", ic: "⛰️", t: 1300, c: "#8a5ec2", egg: 2 }, { n: "Summit", ic: "🏔️", t: 2000, c: "#c27a2f", egg: 3 },
  { n: "Wildland", ic: "🌄", t: 3000, c: "#d4a12a", egg: 3 }, { n: "Legend", ic: "👑", t: 4500, c: "#e0503a", egg: 4 },
];

/* ---------------- expedition trail ---------------- */
const BACKDROPS = ["sage", "oak", "creek", "desert", "grass", "night", "alpine"];
const BD_N = { sage: "Coastal Sage Scrub", oak: "Oak Woodland", creek: "Willow Creek", desert: "Desert Wash", grass: "Poppy Grassland", night: "Moonlit Canyon", alpine: "Snowy Pines" };
const REGIONS = [
  { n: "Poppy Meadows", bd: "grass", els: ["grass", "bloom"], lv: 1 },
  { n: "Sage Hills", bd: "sage", els: ["bloom", "leaf", "silk"], lv: 5 },
  { n: "Oak Canyon", bd: "oak", els: ["leaf", "earth", "stream"], lv: 10 },
  { n: "Willow Creek", bd: "creek", els: ["stream", "silk", "night"], lv: 15 },
  { n: "Desert Wash", bd: "desert", els: ["venom", "ember", "earth"], lv: 20 },
  { n: "Moonlit Arroyo", bd: "night", els: ["night", "venom", "silk"], lv: 26 },
  { n: "High Pines", bd: "alpine", els: ["frost", "earth", "night"], lv: 32 },
  { n: "Rainbow Springs", bd: "creek", els: ["prism", "frost", "ember", "night"], lv: 38 },
];
const STAGES_PER = 10;

/* ---------------- challenges ---------------- */
// [text, stat key, target, reward]
const DAILY = [
  ["Collect coins from habitats 5 times", "collect", 5, { coins: 600 }], ["Win 2 Arena battles", "arenaWin", 2, { amber: 3 }], ["Feed bugs 5 times", "feed", 5, { food: 200 }],
  ["Harvest 3 crops", "harvest", 3, { coins: 500 }], ["Hatch an egg", "hatch", 1, { food: 250 }], ["Breed 2 bugs", "breed", 1, { amber: 2 }],
  ["Clear a Trail stage", "trail", 1, { water: 30 }], ["Tap 3 wild sightings", "sighting", 3, { coins: 400 }], ["Play an island mini-game", "mini", 1, { amber: 2 }],
  ["Use a plant skill in battle", "plantSkill", 2, { water: 40 }], ["Land 5 super-effective hits", "superEff", 5, { food: 300 }], ["Stun an enemy 3 times", "stun", 3, { coins: 700 }],
  ["Upgrade a plant", "plantUp", 1, { water: 50 }], ["Train a bug", "train", 1, { coins: 800 }], ["Defeat a Titan", "titan", 1, { shells: 2 }],
];
const WEEKLY = [
  ["Win 15 Arena battles", "arenaWin", 15, { egg: "r2" }], ["Hatch 8 eggs", "hatch", 8, { amber: 15 }], ["Collect 25,000 coins", "coinsTotal", 25000, { shells: 5 }],
  ["Feed bugs 40 times", "feed", 40, { egg: "r2" }], ["Clear 10 Trail stages", "trail", 10, { amber: 20 }], ["Defeat 4 Titans", "titan", 4, { egg: "r3" }],
  ["Breed 6 times", "breed", 6, { seedR: 2 }], ["Grow 4 plants", "grow", 4, { amber: 12 }],
];
const ACHIEVE = [
  ["Bug Collector", "species", [5, 15, 40, 80, 150, 250, 397]], ["Master Breeder", "breed", [1, 10, 50, 150, 400]], ["Egg Whisperer", "hatch", [3, 20, 80, 250, 600]],
  ["Arena Champion", "arenaWin", [1, 10, 50, 200, 600]], ["Titan Slayer", "titan", [1, 5, 25, 80, 200]], ["Trailblazer", "trail", [5, 20, 40, 60, 80]],
  ["Green Thumb", "plants", [2, 10, 30, 60, 100, 135]], ["Set Finisher", "sets", [1, 5, 15, 35, 60, 98]], ["Weather Watcher", "rareWx", [1, 5, 15, 40]],
  ["Big Feeder", "feed", [10, 100, 500, 2000, 6000]], ["Molt Master", "molt", [1, 5, 20, 60]], ["Habitat Builder", "habitats", [2, 6, 12, 20]],
];

/* ---------------- ranger names for generated opponents ---------------- */
const RANGER_FIRST = ["Alma", "Beto", "Cora", "Dante", "Elena", "Farah", "Gabe", "Hana", "Iris", "Jules", "Kai", "Lena", "Marco", "Nia", "Omar", "Paz", "Quinn", "Rosa", "Sol", "Teo", "Uma", "Vic", "Wren", "Xochi", "Yara", "Zeke", "Ana", "Bodhi", "Cruz", "Dulce", "Emi", "Fern", "Gus", "Ines", "Joaquin", "Kira", "Luz", "Mika", "Noel", "Opal", "Pia", "Rafa", "Sage", "Tavi", "Val"];
const RANGER_LAST = ["of Topanga", "of Malibu Creek", "of Big Tujunga", "of Placerita", "of Eaton Canyon", "of Point Mugu", "of Torrey Pines", "of Anza-Borrego", "of Joshua Tree", "of the San Gabriels", "of Crystal Cove", "of Chino Hills", "of Palomar", "of Cuyamaca", "of Sepulveda", "of Griffith Park", "of Zuma", "of Laguna", "of Ojai", "of Santa Rosa Plateau"];

window.NI = {
  D, h32, EL, ELS, STRONG, eff, RAR, PRAR, TYPE_MULT, FOOD, DIET_FOOD, DIET_N, ARC, ROLE, ELMOVE, PAS, PAS2, BUGS, BI, PLANTS, PI: PI_, displayName, bugLevelReq, homeEls, baseStats, moveSet, passives,
  PFX, plantFx, plantPower, PLANT_HAB_EL, BLD, FARM_MAX, FARM_UP, CROPS, HAB, HAB_COST, HAB_MAX, DECO, WX, WX_PERIOD, FORMS, EVENTS, ISLAND_EV, TITANS, TITAN_DIFF, LEAGUES,
  BACKDROPS, BD_N, REGIONS, STAGES_PER, DAILY, WEEKLY, ACHIEVE, RANGER_FIRST, RANGER_LAST,
};
})();
