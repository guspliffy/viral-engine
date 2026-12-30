// Stills of the board: node tools/strip.mjs out.jpg "1.2,3.4,.." [w = 300] [cols = 6] [nocap]
import { snap } from "./snap.mjs"; import * as B from "../board.mjs";
const [out, ts, w = 300, cols = 6, nc] = process.argv.slice(2); if (nc) B.SUBS.on = false;
const L = []; for (const q of ts.split(",").map(Number)) { let svg; try { svg = B.draw(q); } catch (e) { console.log(q, e.stack.split("\n").slice(0, 4).join("\n")); continue; } if (/NaN|undefined/.test(svg.replace(/base64,[^)]*/g, ""))) console.log(q, "NaN in", (svg.match(/.{60}(NaN|undefined).{40}/) ?? [])[0]); L.push({ svg, label: `${q} ${B.kitAt(q).shot}${B.kitAt(q).framing ?? ""}` }); }
await snap(L, out, { w: +w, cols: +cols });
