import * as I from "../../../../../tools/svg2d/lib/legend-wm-ink.mjs"; import * as M from "../../../../../tools/svg2d/lib/legend-wm-man.mjs"; import { snap } from "./snap.mjs";
const L = [], ad = (label, f) => { I.resetIds(); I.mood("room"); L.push({ label, svg: `<rect width="1080" height="1920" fill="#2c4a42"/>` + I.defs() + f() }); }, fc = (o) => { const f = M.face({ x: 540, y: 800, k: 800, t: 2, ...o }); return f.back + f.front; };
ad("man", () => M.man({ x: 540, y: 620, k: 400, t: 1, dir: 0, armL: { x: 250, y: 1500, pose: "spread", ang: 10 }, armR: { x: 830, y: 1500, pose: "spread", ang: -10 } }).all);
ad("yaw-34", () => fc({ yaw: -34, roll: -6, open: .8 })); ad("yaw55", () => fc({ yaw: 55, open: .3, pitch: 8 })); ad("polite", () => fc({ yaw: 15, open: .0 })); ad("jaw", () => fc({ yaw: -10, smile: 0, jaw: 1, open: 1 })); ad("purse", () => fc({ yaw: 30, purse: 1, open: .2 }));
await snap(L, "/tmp/w/t1.jpg", { w: 400, cols: 6 });
