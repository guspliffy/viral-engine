// The bride without a ring finger (Bologna 1468): THE LOOK. Director, 27 Dec 2026. Truth = CLIP/design/DESIGN.md, then CLIP/design/ref/*.jpg.
// It stands ON the look of the bowl of rings (legend-br-look.mjs, untouched): bride, friar, bowl and monster read their colours from BR.M, so BN.mood() sets BR's mood too and puts this film's own colours into the SAME object M.
// WARM IS THE TRAP. The bride brings candle gold, honey and wine red into a blue, cold house. When her face tears, every candle goes out: ice violet. Fifty years later the room is just as warm, and that is the horror.
// ============================== USAGE ==============================
//   import * as BN from "./legend-bn-look.mjs";   per frame: BN.resetIds(); BN.mood("feast") FIRST; set back, people, set front, light; one <svg viewBox="0 0 1080 1920"> with BN.defs(); then BN.grade() + BN.vignette() + BN.grain(seed)   (libs that import BR directly just work)
//   mood(a, b = a, u = 0)  "feast" (1, 2, 4-7: candle gold, honey, blue rain in the window) | "chamber" (3: a brown dark room, one candle at the mirror) | "night" (8: the feast is over, cold moon, embers) | "rain" (9) | "chapel" (10, 11: violet-blue stone, one candle) |
//                          "church" (12-18A: many candles, late blue light) | "violet" (18B-22A, 23: every candle out, ice violet) | "dusk" (24: cold daylight in the big door) | "feast50" (25-27: as warm as at the beginning).   u 0..1 = the way from a to b
//   M  every colour, always the same object. From BR (header there): stone.. slab.. curt.. wood.. iron.. wax.. bowl.. gold.. skin.. oldskin.. grey.. hoar.. bride.. veil.. flower habit.. rope.. hide.. rag.. throat.. and so on.  OWN colours (each with S or D = shadow, L = light):
//      people: teal (Pia's wool dress) tealK (old Pia's, darker) apron ribbon (red) plait (Pia's brown hair) moss (Luca's doublet) scarf (LUCA'S RED SCARF) curl (Luca's + the grandson's dark curls) navy navyE (the grandson's doublet, pale embroidery) glove (cream) waxf (THE WAX FINGER: paler, colder, shinier than skin) stump (healed, a little rosier than skin)
//      kitchen: lime (plaster) beam (timber) hearth (stone round the fire) floor (terracotta) leaf (garlands) cover coverG (wine red table cloth, gold pattern) bread cheese grape lemon napkin napR (the ONE small red spot) napE (embroidered corner)
//      church: ash ashJ (pale stone, its joints) frA frB frC frD frH (faded fresco: blue, ochre, rose, green, halo) pew door glass
//   E  constants: BR.E (ink, flame, pool, year, yearL, smoke, tear, rim ...) + hot, hotL (the ring glowing on her thumb), cough (the red on Pia's hand)
//   all painter's marks of BR: ink lightBlobs wob patches dabs blades smoothPath taperPts taper paint compact hash mix mul lerp clamp n uid(prefix)
// LINE RULE + COLOUR RULES: as in legend-br-look.mjs. GOLD LIGHT = rings and stolen years only. RED: scarf, ribbon, cloth; the only blood of the film = napR and E.cough, one small spot.
import * as BR from "./legend-br-look.mjs";
const { mix, mul, lerp, clamp } = BR;
const MAP = { feast: "room", chamber: "home", night: "moon", rain: "out", chapel: "porch", church: "gold", violet: "violet", dusk: "out", feast50: "room" };
export const MOODS = Object.keys(MAP);
const tri = (k, a, s, l, S = "S") => ({ [k]: a, [k + S]: s, [k + "L"]: l });
const FOLK = { ...tri("teal", "#2f6f78", "#1b4452", "#4f9a9c"), ...tri("tealK", "#24525c", "#14323f", "#3f7a80"), ...tri("apron", "#efe2cb", "#b8a097", "#fff8e8"), ...tri("ribbon", "#c8322f", "#7e1c2c", "#ec5e4c"), ...tri("plait", "#6e4430", "#452a28", "#a06a44"), ...tri("moss", "#6d7a34", "#434d28", "#98a24c"), ...tri("scarf", "#c02c30", "#741a2c", "#e4584a"), ...tri("curl", "#33232c", "#1c131e", "#644a54"),
  ...tri("navy", "#2f4a98", "#1c2c62", "#5470c0"), navyE: "#dcd6cc", ...tri("glove", "#f3e6cc", "#bda294", "#fffaec"), ...tri("waxf", "#f4e4b4", "#c8a878", "#fffbe4"), ...tri("stump", "#e89a86", "#b06060", "#ffc4b0"), ...tri("napkin", "#f4ecdc", "#b8aaae", "#fffcf2"), napR: "#a81c28", napE: "#2c5c9c" };
const ROOM = { ...tri("lime", "#c89a70", "#8a5c54", "#ecc894", "D"), ...tri("beam", "#7c4a30", "#48292a", "#b0744a", "D"), ...tri("hearth", "#a07c74", "#5c4454", "#ccaa94", "D"), ...tri("floor", "#a8603e", "#683848", "#d08c5c", "D"), ...tri("leaf", "#5c7434", "#34482c", "#8ca450", "D"), ...tri("cover", "#a02c34", "#5c1a2e", "#cc5444", "D"), coverG: "#d8a040", ...tri("bread", "#cc8440", "#8a4c30", "#f0ba70", "D"), ...tri("cheese", "#f0d48c", "#c09858", "#fff0bc", "D"), ...tri("grape", "#6c2c58", "#3c1a3c", "#a85c84", "D"), ...tri("lemon", "#ecc044", "#b08030", "#fff09c", "D") };
const CHURCH = { ...tri("ash", "#c4ac9c", "#806c7c", "#e8d4bc", "D"), ashJ: "#6c586c", frA: "#5c80a4", frB: "#cc9850", frC: "#bc7060", frD: "#7c9070", frH: "#e4bc60", ...tri("pew", "#7c4c34", "#44282c", "#ac7850", "D"), ...tri("door", "#6c4430", "#3a242a", "#9c6c48", "D"), ...tri("glass", "#7ca8c8", "#3c5c8c", "#d0ecf4", "D") };
//                feast                    chamber                  night                    rain                     chapel                   church                   violet                   dusk                     feast50
const T_PEO = [["#fff8ec", "#c07038", .03], ["#fff0e0", "#6c3838", .04], ["#c4cce8", "#28346c", .14], ["#c4d0ec", "#1c3068", .14], ["#f0e8f0", "#343064", .06], ["#fff4e6", "#7c3c38", .03], ["#e0d6f0", "#30285c", .1], ["#e8ecfa", "#34488c", .05], ["#fff8ec", "#c07038", .03]];
const T_ROOM = [["#ffeed8", "#a05034", .05], ["#c8a494", "#3c2444", .22], ["#7c88c0", "#1c2458", .32], ["#7888b8", "#182c5c", .3], ["#a49cc4", "#282858", .22], ["#ffe8d4", "#7c3c38", .06], ["#8484c8", "#241c54", .36], ["#b4c0e4", "#2c3c74", .16], ["#fff0dc", "#a05034", .04]];
const T_CHU = [["#ffeed8", "#a05034", .05], ["#c8a494", "#3c2444", .22], ["#7c88c0", "#1c2458", .32], ["#7888b8", "#182c5c", .3], ["#a49cc4", "#282858", .24], ["#fce8d8", "#6c3c54", .08], ["#7c78c4", "#1c164c", .42], ["#b8c4e8", "#34447c", .14], ["#ffeed8", "#a05034", .05]];
const OWN = []; for (const [G, T] of [[FOLK, T_PEO], [ROOM, T_ROOM], [CHURCH, T_CHU]]) for (const [k, v] of Object.entries(G)) OWN.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
export const M = BR.M;
export const E = { ...BR.E, hot: "#ff6a28", hotL: "#ffd890", cough: "#b01c2c" };
let NOW = { a: "feast", b: "feast", u: 0 };
export const moodNow = () => NOW;
export function mood(a = "feast", b = a, u = 0) {
  const i = MOODS.indexOf(a), j = MOODS.indexOf(b); if (i < 0 || j < 0) throw new Error(`bn look: no mood "${i < 0 ? a : b}" (have ${MOODS.join(", ")})`);
  u = clamp(u); BR.mood(MAP[a], MAP[b], u); for (const [k, ...v] of OWN) M[k] = mix(v[i], v[j], u); NOW = { a, b, u }; return M;
}
mood();
export const { defs, vignette, grain, grade, resetIds, INK, W, H, ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, n, hash, uid } = BR;
export { mix, mul, lerp, clamp };
