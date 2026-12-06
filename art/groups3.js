/* Native Isle art: recipes for spiders, harvestmen and scorpions. */
(function () {
"use strict";
const A = window.NIA3;
Object.assign(A.GROUPS, {
  Argiope: { plan: "spider", kind: "argiope", c: "#1c1a1a", ab: "#1c1a1a", ct: "#d8d0b8", leg: "#2a2420", pat: "argiope", pc: "#e8c030", pc2: "#f2ead0", legBand: "#c8642a", legBandW: .45 },
  Neoscona: { plan: "spider", kind: "orb", c: "#8a6a48", ab: "#a88458", ct: "#8a6a48", leg: "#9a7a56", pat: "folium", pc3: "rgba(240,226,190,.8)", legBand: "rgba(60,40,24,.8)", legBandW: .22 },
  Lycosidae: { plan: "spider", kind: "wolf", c: "#6a5238", ct: "#5a4430", ab: "#6a5238", leg: "#7a6046", ctStripe: "rgba(214,190,140,.85)", pat: "chevron stripe", pc: "rgba(210,186,140,.7)", legBand: "rgba(50,36,24,.6)", legBandW: .16 },
  Oxyopidae: { plan: "spider", kind: "lynx", c: "#b8a078", ct: "#b8a078", ab: "#b8a078", leg: "#c8b088", ctStripe: "rgba(90,62,40,.7)", pat: "stripe", pc: "rgba(90,62,40,.7)", pc2: "rgba(240,230,210,.8)", spineC: "#2a2018" },
  Theridiidae: { plan: "spider", kind: "widow", c: "#141214", leg: "#1c1a1c", pat: "hourglass", pc: "#d8201a", gloss: .9 },
  Thomisidae: { plan: "spider", kind: "crab", c: "#e8e0c0", ct: "#e8e0c0", ab: "#f0ead2", leg: "#e8dcb4", ctBand: "rgba(240,240,232,.9)", ctRim: "rgba(170,70,50,.55)", pat: "stripe", pc: "rgba(180,80,60,.45)" },
  Habronattus: { plan: "spider", kind: "jumper", c: "#5a4a3a", ct: "#4a3a2e", ab: "#6a5844", leg: "#7a6650", ctRim: "rgba(230,220,200,.6)", pat: "stripe chevron", pc: "rgba(230,220,200,.7)" },
  Phidippus: { plan: "spider", kind: "jumper", c: "#1c1a1c", ct: "#1c1a1c", ab: "#1c1a1c", leg: "#2a2626", pat: "spots", pc: "#f2ece0", chel: "#2a7a6a", chelGloss: 1, legBand: "rgba(220,220,210,.5)", legBandW: .12, gloss: .5 },
  Salticidae: { plan: "spider", kind: "jumper", c: "#6a5440", ct: "#5a4634", ab: "#7a644c", leg: "#8a7258", pat: "chevron", pc: "rgba(230,214,180,.75)" },
  Theraphosidae: { plan: "spider", kind: "tarantula", c: "#2a2220", ct: "#2e2622", ab: "#2a2220", leg: "#2e2622" },
  Halonoproctidae: { plan: "spider", kind: "trapdoor", c: "#4a2e20", ct: "#4a2a1a", ab: "#6a5a4a", leg: "#4a2e20", gloss: .7 },
  Sclerosomatidae: { plan: "harvestman", c: "#8a6a48", leg: "#5a4430", saddle: "rgba(60,40,26,.7)" },
  Vaejovidae: { plan: "scorpion", c: "#b89a62", ab: "#8a7048", tail: "#c0a46c", ct: "#a08452", bulb: "#d0b47a" },
});
A.SPEC.push(
  [/banded garden/i, { ab: "#e8e2d0", pat: "bands", pc: "#e8c030", pc2: "#1c1a1a", nb: 9, ct: "#e8e2d0", leg: "#c8b890", legBand: "#2a2420", legBandW: .3 }],
  [/silver garden/i, { ab: "#e8e8e4", pat: "bands", pc: "#d89a30", pc2: "#3a3430", nb: 5, ct: "#d8d8d0", leg: "#4a3e34", legBand: "rgba(210,200,180,.7)" }],
  [/western spotted orb/i, { ab: "#9a8a6a", pc3: "rgba(250,240,220,.9)" }], [/arabesque/i, { ab: "#8a6a44", pc: "rgba(60,36,20,.85)" }], [/spotted orbweaver/i, { ab: "#c08a4a", ct: "#9a6a3a", leg: "#c08a50" }],
  [/hogna/i, { c: "#4a3a2a", ct: "#3a2e22", ab: "#4a3a2a", belly: "rgba(20,16,12,.8)" }], [/allocosa/i, { c: "#c8b490", ct: "#b8a480", ab: "#c8b490", leg: "#d0bc98", ctStripe: "rgba(240,230,210,.8)", pat: "mottle" }], [/schizocosa/i, { ct: "#6a5238", ctStripe: "rgba(230,210,170,.85)" }],
  [/green lynx/i, { c: "#5ab04a", ct: "#5ab04a", ab: "#5ab04a", leg: "#c8d090", ctStripe: null, pat: "spots stripe", pc: "#c8302a", pc2: "rgba(240,240,200,.6)", spots: [[-.3, -.6, 4], [0, -.7, 4], [.3, -.6, 4], [-.1, -.1, 3]], spineC: "#1a1a1a", eyeC: "#2a1a10" }],
  [/striped lynx/i, { c: "#d8c8a0", ab: "#e0d0a8", ctStripe: "rgba(70,50,30,.75)", pc: "rgba(70,50,30,.75)" }], [/bark lynx/i, { c: "#8a7a62", ct: "#8a7a62", ab: "#8a7a62", leg: "#9a8a70", pat: "mottle" }],
  [/pyrrithrix/i, { ct: "#2a2420", chel: "#c83a22", ab: "#5a4a3a", palpC: "#e8d8b0" }], [/habronattus elegans/i, { ct: "#3a3430", ab: "#8a7a62", ctRim: "rgba(240,240,230,.8)" }], [/californicus/i, { ab: "#6a5a48", ctRim: "rgba(200,60,40,.5)" }],
  [/johnson/i, { ab: "#c8302a", pat: "stripe", pc: "#1c1a1c", pc2: null }], [/adumbratus/i, { c: "#5a4a3a", ct: "#4a3a2e", ab: "#6a5844", leg: "#6a5844", pat: "spots chevron", pc: "rgba(240,230,210,.8)" }],
  [/buttonhook/i, { c: "#3a3a30", ab: "#6a7a3a", pat: "", gloss: .7 }], [/ribbon/i, { pat: "stripe", pc: "rgba(240,236,224,.9)" }], [/salticus/i, { c: "#2a2420", ct: "#2a2420", ab: "#2a2420", pat: "bands", pc: "#f0ece0", pc2: "#2a2420", nb: 4 }], [/neon avalonus/i, { c: "#3a3028", ab: "#4a3e34" }],
  [/white-banded crab/i, {}], [/puritanus/i, { c: "#5a4430", ab: "#4a3626", tail: "#6a5038", ct: "#4a3626", bulb: "#8a6a44" }]
);
})();
