import * as LP from "../../../../../tools/svg2d/lib/legend-lp-look.mjs"; import * as S from "../../../../../tools/svg2d/lib/legend-lp-set.mjs"; import * as LU from "../../../../../tools/svg2d/lib/legend-lp-lucia.mjs"; import { snap } from "./snap.mjs";
const L = [], q = (label, mood, f) => { LP.resetIds(); LP.mood(mood); try { L.push({ label, svg: `<svg>${LP.defs()}${f()}${LP.vignette()}${LP.grain(1)}</svg>` }); } catch (e) { console.log(label, e.stack.split("\n").slice(0, 4).join("\n")); } };
for (const up of [0, .4, 1]) q("desk " + up, "lamp", () => S.deskEnd(1, { x: 560, y: 1100, k: 230, sleeper: (x, y, k) => LU.atDesk(1, x, y, k, { up, print: up }) }));
q("under", "low", () => S.under(1) + LU.lying(1, { x: 330, y: 1240, k: 480 }));
await snap(L, "/tmp/lp/luc.jpg", { w: 420, cols: 4 });
