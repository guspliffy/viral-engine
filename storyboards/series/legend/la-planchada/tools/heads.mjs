import * as LP from "../../../../../tools/svg2d/lib/legend-lp-look.mjs"; import { head } from "../../../../../tools/svg2d/lib/folklore/cast/lp-heads.mjs"; import { snap } from "./snap.mjs";
const L = [], W = ["lucia", "old", "proud", "oldwoman", "young", "five"], P = [[0, 0, "tired"], [-32, 0, "dread"], [60, 0, "calm"], [150, 0, "calm"]];
for (const [yaw, pitch, expr] of P) for (const who of W) { LP.resetIds(); LP.mood(expr === "calm" ? "lamp" : "ward"); const h = head({ who, x: 540, y: 960, k: 700, yaw, pitch, expr, t: 1, print: 1 }); L.push({ label: `${who} ${yaw}`, svg: `<svg>${LP.defs()}<rect x="-100" width="1400" height="1920" fill="${LP.R.plas}"/>${h.back}${h.front}${h.at.over ?? ""}</svg>` }); }
await snap(L, "/tmp/lp/heads.jpg", { w: 300, cols: 6, crop: [0, 380, 1080, 1240] });
