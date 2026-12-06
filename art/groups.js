/* Native Isle art: recipes. Each group (genus or family) gets a body plan and a palette true to its real
   members; species-level overrides (matched by name) refine colors and markings. */
(function () {
"use strict";
const A = window.NIA3;
A.GROUPS = {
  /* ---- Orthoptera ---- */
  Acrididae: { plan: "orth", c: "#9e8f62", wing: "#988a5e", abd: "#a29466", belly: "#c4b68c", pro: "#978858", head: "#a2936a", femur: "#a6986a", tibia: "#9c8460", leg: "#998b60", eye: "#5a4228", knee: "#5e5038" },
  Melanoplus: { plan: "orth", c: "#8f8a5a", wing: "#8a8052", abd: "#a39a62", belly: "#d2c47c", pro: "#857e50", head: "#958e5e", femur: "#9c9462", tibia: "#b0563a", leg: "#8f875a", eye: "#4a3a28", knee: "#3e3828", femBands: "rgba(50,40,28,.45)", faceStripe: "rgba(40,34,24,.35)" },
  Trimerotropis: { plan: "orth", c: "#a8a08c", wing: "#a69c86", abd: "#aea692", belly: "#cfc8b4", pro: "#9e9682", head: "#aaa28e", femur: "#b2aa96", tibia: "#c4b898", leg: "#a49c88", eye: "#4a4034", knee: "#4e463a", wingBand: "rgba(70,62,50,.45)", femBands: "rgba(60,54,44,.45)" },
  Tettigoniidae: { plan: "orth", kind: "katydid", c: "#7da352", wing: "#86ad5a", abd: "#8fb562", belly: "#c4d898", pro: "#78a04e", head: "#8ab25c", femur: "#86ac58", tibia: "#7a9e50", leg: "#80a654", eye: "#8a6a3a", knee: "#5f7f3a", mottle: false },
  Oecanthidae: { plan: "orth", kind: "tree", c: "#c8dca0", wing: "#e0ecc8", abd: "#c0d696", belly: "#dfeac0", pro: "#bcd292", head: "#c6daa0", femur: "#c6daa0", tibia: "#bcd096", leg: "#bed494", eye: "#7a8a4a", knee: "#9ab070", ovi: false },
  Rhaphidophoridae: { plan: "orth", kind: "camel", c: "#a07a52", abd: "#a88258", belly: "#d4b890", pro: "#9a744c", head: "#a88258", femur: "#b08a5e", tibia: "#9a744c", leg: "#a07a52", eye: "#2a2018", knee: "#6a4a30", band: "rgba(80,52,30,.5)" },
  /* ---- Beetles ---- */
  Buprestidae: { plan: "beetle", shape: "bullet", c: "#2f4a3a", pat: "metal", metal: "#7ad0a0", metal2: "#30204a", gloss: .8, eyeR: 10, eye: "#3a3a2a", ant: "short" },
  Cantharidae: { plan: "beetle", shape: "soft", c: "#6a4a32", pro: "#d8a050", head: "#3a2a20", gloss: .15, leg: "#3a2a20", proPat: "spots", pc: "#3a2a20" },
  Carabidae: { plan: "beetle", shape: "ground", c: "#1c1a1e", gloss: .75, pat: "ribs", jaws: 1, legK: 1.25 },
  Cerambycidae: { plan: "beetle", shape: "long", c: "#2a2420", ant: "long", gloss: .4, pat: "bands", pc: "#e8c84a", bands: [.2, .55], bw: 14 },
  Chrysomelidae: { plan: "beetle", shape: "dome", c: "#d8c048", pro: "#d8c048", head: "#2a2420", leg: "#2a2420", gloss: .55, pat: "stripes", pc: "#1e1c1a", stripes: [.4, .78], el: [232, 410, 232, 62, 18] },
  Coccinellidae: { plan: "beetle", shape: "dome", c: "#d8361e", pro: "#1c1a1c", head: "#1c1a1c", leg: "#1c1a1c", gloss: .8, pat: "spots", pc: "#161416", ns: 5, sr: 10, proPat: "rim", proC2: "#f2ece0" },
  Curculionidae: { plan: "beetle", shape: "weevil", c: "#5a4a3a", gloss: .2, pat: "speck", snout: 46, ant: "elbow", legW: 8 },
  Elateridae: { plan: "beetle", shape: "long", c: "#3a2a20", gloss: .4, pat: "ribs", ant: "std", legK: .8 },
  Lampyridae: { plan: "beetle", shape: "flat", c: "#1e1c20", pro: "#e88a70", proPat: "shield", proC2: "#1e1c20", gloss: .3, glow: "#f6e27a", head: "#1e1c20" },
  Meloidae: { plan: "beetle", shape: "soft", c: "#1c1a20", head: "#c83a2a", pro: "#1c1a20", gloss: .35, legK: 1.2 },
  Pleocomidae: { plan: "beetle", shape: "stout", c: "#3a2416", gloss: .45, ant: "lamellate", pat: "hair", hairC: "#c89a6a", legHair: "rgba(200,160,110,.8)", digger: 1 },
  Scarabaeidae: { plan: "beetle", shape: "stout", c: "#5a8a3a", gloss: .7, ant: "lamellate", digger: 1 },
  Staphylinidae: { plan: "beetle", shape: "rove", c: "#1c1a1c", gloss: .5, jaws: 1 },
  Tenebrionidae: { plan: "beetle", shape: "ground", c: "#1a181a", gloss: .45, legK: 1.3, headstand: 1, el: [262, 470, 222, 56, 26] },
  Zopheridae: { plan: "beetle", shape: "stout", c: "#2a2a2c", gloss: .1, pat: "bumps", legK: .9 },
};
A.SPEC = [
  /* grasshoppers */
  [/painted meadow/i, { c: "#6a9a3a", abd: "#7aa040", belly: "#d8c84a", pro: "#e0a83a", head: "#6a9a3a", femur: "#7aa048", tibia: "#e0682a", leg: "#6a9a3a", wing: "#5e8a38", knee: "#2a2a20", femBands: "rgba(30,30,20,.4)" }],
  [/gray bird/i, { c: "#8c8068", wing: "#8a7c62", femur: "#958a70", tibia: "#b06a4a", pro: "#857a62", head: "#91866c", proStripe: "#d8c8a0" }],
  [/blue-winged/i, { c: "#98907a", wing: "#9a927c", tibia: "#7a8aa8", femBands: "rgba(50,50,50,.4)", wingBand: "rgba(60,56,48,.4)" }],
  [/graceful/i, { c: "#a8a06a", wing: "#b0a46c", pro: "#a09660", stripe: "rgba(255,240,200,.35)" }],
  [/trailside/i, { c: "#7e7a60", wing: "#7a745a", pro: "#76705a", head: "#827c62", femur: "#8a846a", proStripe: "#c8bd94" }],
  [/devastating/i, { c: "#8a7e5a" }], [/migratory/i, { c: "#867e58", tibia: "#a8603a" }], [/sagebrush/i, { gk: "Melanoplus", c: "#8a8a7a", wing: "#8a8a78", femur: "#969686", tibia: "#8a8a7a" }],
  [/pallid-winged/i, { c: "#b0a890" }], [/fontana/i, { c: "#9c9480" }], [/caerulean/i, { c: "#a29a88", tibia: "#a8b0b8" }],
  [/anglewing/i, { c: "#74a048", wing: "#7eac50", el: null }], [/conehead/i, { c: "#8aa85a", head: "#8aa85a" }], [/chaparral katydid/i, { c: "#8a7a5a", wing: "#8e7e5c", abd: "#9a8a66", pro: "#86764e", head: "#92825e", femur: "#958560", tibia: "#86764e", leg: "#8a7a56", belly: "#c4b490", ovi: true }],
  [/camel cricket|gammarotettix|pristoceuthophilus/i, {}],
  /* beetles */
  [/acmaeodera/i, { c: "#2a2a30", pat: "metal spots", pc: "#e8c84a", ns: 6, sr: 6 }], [/agrilus/i, { c: "#2a3a5a", metal: "#5a8ae0", pat: "metal spots", pc: "#f2ece0", ns: 4, sr: 5 }],
  [/dicerca/i, { c: "#3a3a30", metal: "#c0a060", pat: "metal ribs" }], [/polycesta/i, { c: "#2a2a2a", pat: "metal ribs speck", pc: "rgba(220,190,90,.7)" }],
  [/brown leather wing/i, { c: "#7a5232" }], [/chaparral leatherwing/i, { c: "#3a3a3a", pro: "#e0a040" }],
  [/calosoma|caterpillar hunter/i, { c: "#1c2a22", metal: "#4aa070", pat: "metal ribs" }], [/tule beetle/i, { c: "#3a2a1a", pat: "ribs" }], [/notiobia/i, { c: "#2a1e3a", metal: "#8a5ac8", pat: "metal" }], [/bembidion/i, { c: "#3a4a3a", pat: "metal spots", pc: "#d8c890", ns: 3, sr: 5 }],
  [/elderberry borer/i, { c: "#2a3a4a", pat: "bands", pc: "#e8802a", bands: [.0], bw: 60, edge: null }], [/xylotrechus/i, { c: "#3a3030", pat: "bands", pc: "#e8d86a", bands: [.18, .42, .66], bw: 8 }], [/strophiona/i, { c: "#1e1c1a", pat: "bands", pc: "#e8c84a", bands: [.15, .4, .65], bw: 12 }], [/neandra/i, { c: "#6a3a22", pat: "" }], [/paranoplium/i, { c: "#7a5a3a", pat: "hair", hairC: "#d8c0a0" }], [/triodoclytus/i, { c: "#2a2420", pat: "bands", pc: "#f2ead2", bands: [.3, .6], bw: 8 }],
  [/striped cucumber/i, { c: "#e8c83a", pro: "#e8c83a", pat: "stripes", pc: "#1a1818", stripes: [.38, .74] }], [/banded cucumber/i, { c: "#7ab04a", pro: "#e8c83a", head: "#c83a2a", pat: "bands", pc: "#e8d84a", bands: [.0, .45, .85], bw: 18 }], [/spotted cucumber/i, { c: "#c8c040", pro: "#2a2a22", pat: "spots", pc: "#1a1a18", ns: 6, sr: 7 }],
  [/three-lined potato/i, { c: "#d8a040", pro: "#c8603a", pat: "stripes", pc: "#1a1818", stripes: [.3, .7] }], [/bronze leaf/i, { c: "#5a4a2a", pat: "metal", metal: "#c09a50", pro: "#5a4a2a" }], [/cryptocephalus/i, { c: "#8a3a1e", pro: "#8a3a1e", pat: "", gloss: .7 }],
  [/spotless lady/i, { c: "#d0402a", pat: "" }], [/ashy gray lady/i, { c: "#cfc6b6", pat: "spots", pc: "#2a2220", ns: 6, sr: 5, pro: "#cfc6b6", proPat: "spots" }], [/twenty-spotted/i, { c: "#e8e0d0", pat: "spots", pc: "#2a2220", ns: 8, sr: 6, pro: "#e8e0d0" }], [/nine-spotted/i, { c: "#e8a030", ns: 5, sr: 7 }], [/spotted pink/i, { c: "#e88a8a", ns: 6, sr: 7 }], [/painted lady beetle/i, { c: "#d8402a", pat: "stripes", pc: "#2a1a14", stripes: [.5], pw: 10 }],
  [/datura weevil/i, { c: "#3a3a3a", pat: "speck", pc: "rgba(230,220,200,.6)" }], [/acorn weevil/i, { c: "#8a6a4a", snout: 80, pat: "hair speck", hairC: "#d8c09a" }], [/tobacco stalk/i, { c: "#6a6a62", pat: "speck" }], [/lixus/i, { c: "#5a4a3a", el: [258, 486, 226, 44, 24], pat: "hair", hairC: "#e0a060" }], [/sitona/i, { c: "#8a8070", snout: 18, pat: "stripes", pc: "rgba(220,210,190,.6)", stripes: [.5] }],
  [/melanactes/i, { c: "#141214", gloss: .8 }], [/aeolus/i, { c: "#c8742a", pro: "#c8742a", pat: "bands", pc: "#1e1a18", bands: [.5], bw: 40 }], [/pasture wireworm/i, { c: "#5a4a3a" }],
  [/red-eared blister/i, { c: "#1e1e22", head: "#1e1e22", headPat: "#d8402a" }], [/nemognatha/i, { c: "#1c1c1e", pro: "#d86a2a", head: "#d86a2a" }],
  [/figeater/i, { c: "#4a8a3a", metal: "#b8e070", metal2: "#3a5a20", pat: "metal", edge: "#d8a03a", horn: 1 }], [/masked chafer/i, { c: "#c89a4a", head: "#2a1e14", gloss: .5, pat: "hair", hairC: "#f0d8a0" }], [/dusty june/i, { c: "#7a5a3a", pat: "hair", hairC: "#d8c8a8", gloss: .2 }], [/carrot beetle/i, { c: "#2a1e18", gloss: .55, pat: "ribs" }], [/ten-lined june/i, { c: "#6a4a2a", pat: "stripes", pc: "#f2ece0", stripes: [.2, .42, .64, .86], pw: 5 }],
  [/burying beetle/i, { shape: "std", el: [256, 420, 222, 48, 24], c: "#1a1a1a", pat: "", ant: "club", antC: "#e8702a", gloss: .5 }], [/platydracus/i, { c: "#3a2e28", abdBand: "rgba(230,200,120,.6)" }],
  [/woolly darkling/i, { c: "#3a3028", pat: "hair", hairC: "#d0c0a0", headstand: 0, shape: "stout" }], [/eleodes acuticauda/i, { tilt: .3 }], [/dentate stink/i, { pat: "ribs" }], [/coelocnemis/i, { headstand: 0, gloss: .3 }],
  [/diabolical ironclad/i, { c: "#1a1a1c", pat: "bumps", el: [250, 470, 222, 62, 24] }], [/wrinkled ironclad/i, { c: "#3a3030", pat: "bumps ribs" }],
];
})();
