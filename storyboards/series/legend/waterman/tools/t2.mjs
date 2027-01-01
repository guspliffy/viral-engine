import * as I from "../../../../../tools/svg2d/lib/legend-wm-ink.mjs"; import * as P from "../../../../../tools/svg2d/lib/legend-wm-people.mjs"; import { snap } from "./snap.mjs";
const L = [], ad = (label, f) => { I.resetIds(); I.mood("room"); L.push({ label, svg: `<rect width="1080" height="1920" fill="#5c7a70"/>` + I.defs() + f() }); };
ad("anna", () => P.anna({ x: 300, y: 260, k: 260, t: 1, dir: .1, head: { expr: "quiet" } }).all + P.tomas({ x: 800, y: 620, k: 260, t: 1, dir: -.1, head: { expr: "dazed" } }).all);
ad("back+kneel", () => P.anna({ x: 300, y: 260, k: 200, t: 1, back: true }).all + P.anna({ x: 700, y: 1000, k: 220, t: 1, dir: .6, pose: "kneel", head: { expr: "joyA" } }).all);
ad("close", () => P.anna({ x: 540, y: 760, k: 640, t: 1.3, dir: -.3, pose: false, head: { expr: "sideFear", look: [.6, 0], yaw: -12 } }).all);
ad("float", () => `<g transform="rotate(62 540 900)">` + P.tomas({ x: 540, y: 620, k: 260, t: 1, pose: "float", dir: -.2, legs: [[-.3, .2, .6], [.15, 0, .6]], head: { expr: "sleepT" }, armR: { x: 860, y: 760, pose: "rest" } }).all + "</g>");
ad("tkneel", () => P.tomas({ x: 540, y: 500, k: 330, t: 1, dir: .6, pose: "kneel", head: { expr: "hearsNo" } }).all);
await snap(L, "/tmp/w/t2.jpg", { w: 400, cols: 5 });
