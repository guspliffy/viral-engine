import * as LP from "../../../../../tools/svg2d/lib/legend-lp-look.mjs"; import * as NU from "../../../../../tools/svg2d/lib/folklore/cast/lp-nurse.mjs"; import { snap } from "./snap.mjs";
const L = [], q = (label, f) => { LP.resetIds(); LP.mood("ward"); try { L.push({ label, svg: `<svg>${LP.defs()}<rect x="-100" width="1400" height="1920" fill="#141c38"/>${f()}${LP.grain(1)}</svg>` }); } catch (e) { console.log(label, e.stack.split("\n").slice(0, 4).join("\n")); } };
q("face", () => NU.face({ x: 540, y: 1000, k: 760, under: .8 })); q("open", () => NU.face({ x: 540, y: 1000, k: 760, open: 1, talk: 1, look: [0, .6] }));
q("figure", () => NU.figure({ x: 540, y: 340, k: 170, t: 1 })); q("back", () => NU.figure({ x: 540, y: 340, k: 170, turn: -1 })); q("turn", () => NU.figure({ x: 300, y: 340, k: 170, turn: .4 }) + NU.figure({ x: 760, y: 340, k: 170, turn: 0 }));
q("lean", () => { const n = NU.leaning({ x: 470, y: 760, k: 480, hip: [420, 60], arms: { L: { E: [-20, 1000], W: [180, 1330], glow: 1, S: .9, a: 60 }, R: { E: [1020, 900], W: [850, 1300], glow: 1, S: .9, a: 110 } } }); return n.back + n.front + n.armL + n.armR; });
await snap(L, "/tmp/lp/nurse.jpg", { w: 330, cols: 6 });
