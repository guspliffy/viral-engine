// node storyboards/series/legend/rumpelstiltskin/tools/look.mjs out.jpg w cols time time ...   (time: seconds, or shot:u, or shotFRAMING:u such as 4B:.5)
import * as B from "../board.mjs"; import { readFileSync } from "node:fs"; import { snap } from "./snap.mjs";
const [out, w, cols, ...ts] = process.argv.slice(2), T = JSON.parse(readFileSync("storyboards/series/legend/rumpelstiltskin/" + (process.env.RS_TIMING ?? "timing.json"))), L = [];
for (const q of ts) { let t = +q; const m = /^(\d+)([A-Z]*):([\d.]+)$/.exec(q); if (m) { const s = T.shots.find((v) => v.shot === +m[1]), f = m[2] ? s.framings.find((v) => v[0] === m[2]) : [0, s.t0, s.t1]; t = f[1] + (f[2] - f[1]) * +m[3]; } try { L.push({ label: `${q} ${t.toFixed(2)}`, svg: B.draw(t), head: B.HEAD }); } catch (e) { console.log(q, e.stack.split("\n").slice(0, 3).join(" ")); } }
await snap(L, out, { w: +w, cols: +cols });
