// Proof sheets of the glass eyes, the sack, the owl children and the nest (O1). USAGE: node tools/svg2d/lib/legend-sm-eyes-proof.mjs <marble | sack | inside | up | owl | nest | eyes-sack | owls | motion | sizes> [--out dir] [--w tile width]
import { createRequire } from "node:module"; import { mkdirSync, readFileSync, writeFileSync } from "node:fs"; import { execFileSync } from "node:child_process";
import * as SM from "./legend-sm-look.mjs"; import * as SK from "./legend-sm-sack.mjs"; import { owlChild, jerk } from "./folklore/cast/owl-children.mjs";
const ROOT = new URL("../../../", import.meta.url).pathname, REF = ROOT + "storyboards/series/legend/sandman-v2/design/ref/", argv = process.argv.slice(2), oi = argv.indexOf("--out"), wi = argv.indexOf("--w"), OUT = oi >= 0 ? argv[oi + 1] : ROOT + "out/O1/";
mkdirSync(OUT, { recursive: true }); const { chromium } = createRequire(ROOT + "x.js")("playwright");
export const frame = (mood, f, bare) => { SM.resetIds(); SM.mood(...[].concat(mood)); const b = f(); return { kb: Math.round(b.length / 1024), svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">${SM.defs()}${b}${bare ? "" : SM.grade() + SM.vignette() + SM.grain(3)}</svg>` }; };
export async function sheet(name, tiles, cols, tw) {
  tw = wi >= 0 ? +argv[wi + 1] : tw; const th = Math.round(tw * 16 / 9), L = 18, b = await chromium.launch(), cells = [];
  tiles.forEach((T, i) => { const x = (i % cols) * (tw + 4), y = Math.floor(i / cols) * (th + L + 4); let h, lab = T.label;
    if (T.key) h = `<img src="data:image/jpeg;base64,${readFileSync(REF + T.key + ".jpg").toString("base64")}" style="width:${tw}px;height:${th}px">`; else { const f = frame(T.mood, T.f, T.bare); lab += ` ${f.kb} KB`; h = f.svg.replaceAll(/(id="|url\(#|href="#)([^"')]+)/g, `$1t${i}_$2`).replace("<svg ", `<svg style="width:${tw}px;height:${th}px;display:block" `); }
    cells.push(`<div style="position:absolute;left:${x}px;top:${y}px;width:${tw}px;color:#fff;font:12px sans-serif">${lab}${h}</div>`); });
  const w = cols * (tw + 4), h = Math.ceil(tiles.length / cols) * (th + L + 4), p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<body style="margin:0;background:#111">${cells.join("")}</body>`); await p.screenshot({ path: OUT + name + ".jpg", type: "jpeg", quality: 86 }); await b.close(); console.log(OUT + name + ".jpg", w, h, tiles.map((T, i) => cells[i].match(/>([^<]*)</)[1]).join(" | "));
}
const bg = () => `<rect width="1080" height="1920" fill="${SM.M.quRD}"/>`;
const T = {};
T.marble = () => bg() + [["brown", 1], ["blue"], ["green"], ["grey"]].map(([c, f], i) => SK.marble({ x: 100 + i * 60, y: 90, r: 12, col: c, fleck: f, glow: 0.6 }) + SK.marble({ x: 420 + i * 170, y: 100, r: 40, col: c, fleck: f, look: [i * 0.5 - 0.7, -0.3], seed: i })).join("")
  + SK.marble({ x: 210, y: 390, r: 170, col: "brown", fleck: true, look: [0, 0] }) + SK.marble({ x: 700, y: 480, r: 300, col: "brown", fleck: true, look: [0.35, -0.5], glow: 0.7 }) + SK.marble({ x: 210, y: 850, r: 170, col: "blue", look: [0.6, -0.7] })
  + [0, 0.8, 1.5, 2.2, 2.9].map((q, i) => SK.marble({ x: 120 + i * 210, y: 1180, r: 90, col: "green", look: [q, 0.2] })).join("") + [0, 0.5, 1].map((q, i) => SK.marble({ x: 190 + i * 340, y: 1480, r: 140, col: ["grey", "blue", "brown"][i], wide: q, roll: -20 + i * 20 })).join("") + SK.flyLight({ from: [100, 1850], to: [1000, 1800], u: 0.7 }).svg;
T.sack = () => bg() + SK.sack({ x: 270, y: 330, k: 380, look: [0, 900], glows: 3 }).svg + SK.sack({ x: 790, y: 330, k: 380, ang: 14, string: 0.6, glows: 4, look: [1080, 0], t: 1 }).svg
  + SK.sack({ x: 270, y: 880, k: 380, open: 1, string: 1, glows: 3 }).svg + SK.sack({ x: 800, y: 900, k: 360, pull: [-0.34, -0.1], open: 0.5, string: 1, ang: 10, glows: 2 }).svg
  + SK.sack({ x: 150, y: 1640, k: 700, hole: { eye: "brown", u: 1, at: [0.1, 0], r: 0.186 }, glows: 0, rim: "left", swing: 4 }).svg + SK.sack({ x: 840, y: 1400, k: 260, hole: { u: 0.5 }, glows: 2 }).svg + SK.sack({ x: 840, y: 1740, k: 260, hole: { u: 1, blink: 0.7 }, glows: 2 }).svg;
T.in1 = () => SK.sackInside({ t: 0.5 }).svg; T.in2 = () => SK.sackInside({ t: 1, light: 0.8, look: [380, 700], hero: { gone: { R: 0.55, L: 1 }, blue: "L" }, hand: { on: "L", u: 0.95, grab: 0 } }).svg; T.in3 = () => SK.sackInside({ t: 1.3, light: 0.8, look: [380, 900], hero: { gone: { R: 0.85, L: 1 } }, hand: { on: "L", u: 1, grab: 1 } }).svg; T.in4 = () => SK.sackInside({ t: 0.5, zoom: 3.5 }).svg;
T.up = (o) => () => SK.lookUp({ t: 1, ...o }).svg;
const sky = () => `<rect width="1080" height="1920" fill="${SM.M.sky}"/>`;
T.near = (beak, o = {}) => () => sky() + owlChild({ who: 1, x: 560, y: 760, k: 640, yaw: 12, pitch: 10, tilt: 26, beak, root: [-0.75, 0.75], bodyAng: -8, look: [0.4, 0.3], t: 0.7, ...o }).svg;
T.kids = () => sky() + [[1, 270, 480, 0, 0.1], [2, 800, 480, 24, 0.7], [3, 270, 1150, -32, 1], [1, 800, 1150, 40, 0.4]].map(([who, x, y, tilt, beak], i) => owlChild({ who, x, y, k: 330, tilt, beak, yaw: [0, -20, 25, -30][i], t: 1 }).svg).join("") + [90, 140, 180].map((yaw, i) => owlChild({ who: 1 + i, x: 200 + i * 340, y: 1640, k: 230, yaw, t: 1, beak: 0.3, body: "nest" }).svg).join("");
const UPS = [["open .35", { open: 0.35, hand: { y: 300 } }], ["down", {}], ["wiggle", { t: 1.4, hand: { wiggle: 1 }, clinkers: 1 }], ["grab .6, dark .6", { dark: 0.6, hand: { grab: 0.6, x: 640 } }], ["half black", { dark: 1, hand: { grab: 1, x: 760, y: 640 } }]];
const what = argv[0] ?? "marble", JOBS = {
  owl: () => sheet("owl", [{ key: "key-I7", label: "key" }, { mood: "nest", label: "0", f: T.near(0) }, { mood: "nest", label: ".5", f: T.near(0.5) }, { mood: "nest", label: "1", f: T.near(1) }, { mood: "night", label: "kids", f: T.kids }], 3, 390),
  inside: () => sheet("inside", [T.in1, T.in2, T.in3, T.in4].map((f, i) => ({ mood: "sack", label: ["17A", "21A reach", "21A grab", "zoom 3"][i], f })), 4, 290),
  up: () => sheet("up", [{ key: "key-I5", label: "key-I5" }, ...UPS.map(([label, o]) => ({ mood: "sack", label, f: T.up(o) }))], 3, 390),
  sack: () => sheet("sack", [{ mood: "cold", label: "cold", f: T.sack }, { mood: "sack", label: "marble", f: T.marble }], 2, 560),
  marble: () => sheet("marble", [{ mood: "cold", label: "cold", f: T.marble }, { mood: "sack", label: "sack", f: T.marble }], 2, 540),
};
export { T, JOBS };
if (import.meta.url === `file://${process.argv[1]}`) await JOBS[what]();
