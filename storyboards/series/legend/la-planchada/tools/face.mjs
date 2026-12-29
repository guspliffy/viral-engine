import * as LP from "../../../../../tools/svg2d/lib/legend-lp-look.mjs"; import * as NU from "../../../../../tools/svg2d/lib/folklore/cast/lp-nurse.mjs"; import { snap } from "./snap.mjs";
const L = []; for (const open of [0, 1]) { LP.resetIds(); LP.mood("ward"); L.push({ label: "", svg: `<svg>${LP.defs()}<rect x="-100" width="1400" height="1920" fill="#141c38"/>${NU.face({ x: 540, y: 1000, k: 600, under: .8, open, look: [0, .7] })}${LP.grain(1)}</svg>` }); }
await snap(L, "/tmp/lp/face.jpg", { w: 950, cols: 2, crop: [0, 300, 1080, 1080] });
