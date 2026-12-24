// RED CLOAK: contact sheets.   node red-cloak-proof.mjs parts | big | frame0 | pour | tent | hands | coat | all     (JPG into the project's sheets/; --out dir)
import * as AM from "../../legend-am-look.mjs";
import * as AP from "../../legend-am-plan.mjs";
import * as AR from "../../legend-am-room.mjs";
import { readFileSync } from "node:fs";
import { snap } from "../../../../../storyboards/series/legend/aka-manto/tools/snap.mjs";
import * as RC from "./red-cloak.mjs";
import * as PP from "../../legend-am-people.mjs";
const ROOT = new URL("../../../../../", import.meta.url).pathname, a = process.argv.slice(2), oi = a.indexOf("--out"), OUT = oi < 0 ? ROOT + "out/am-cloak/" : a.splice(oi, 2)[1] + "/";
const key = (n) => ({ label: n, svg: `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(ROOT + "storyboards/series/legend/aka-manto/design/ref/" + n).toString("base64")}" width="1080" height="1920" preserveAspectRatio="none"/></svg>` });
const frame = (label, mood, fn) => { AM.resetIds(); AM.mood(...[mood].flat()); const s = fn(); return { label, svg: `<svg viewBox="0 0 1080 1920">${AM.defs()}${s}${AM.grade()}${AM.vignette()}${AM.grain(1)}</svg>` }; };
const room = (v, o, mid) => { const R = AR.room(v, { t: 1.3, ...o }); return R.back + (R.partition ?? "") + mid + (R.front ?? "") + (R.light ?? ""); }, kb = (n, s) => (console.log(n, Math.round(s.length / 1024) + " KB"), s);
const SHEETS = {
  big: async () => snap([key("red-cloak-v4.jpg"), frame("big", "bulb", () => room("ROOM", {}, kb("big", RC.cloak("big", { t: 1.2 }).svg)))], OUT + "cloak-vs-v4.jpg", { w: +(process.env.W ?? 590), cols: 2 }),
  frame0: async () => { const f = (sl, t) => frame("slide " + sl, "bulb", () => { PP.resetIds(); const V = AP.VIEWS.WALL.people, R = RC.cloak("over", { t, slide: sl }); kb("over", R.svg); return room("WALL", {}, R.back + PP.person("kiyo", { x: V.kiyo[0], y: V.kiyo[1], k: V.kiyo[2], pose: "wall", expr: "afraid", look: [0, -1], brush: "L", t }).svg + RC.breath({ x: 545, y: 1215, k: 250, t: 1.1, dir: [-.9, -.3] }) + R.front); }); await snap([key("key-i1-v2.jpg"), f(0, .1), f(1, 1)], OUT + "frame0.jpg", { w: +(process.env.W ?? 394), cols: 3 }); },
  pour: async () => snap(Array.from({ length: 10 }, (_, i) => frame("u " + (i / 9).toFixed(2), "bulb", () => { PP.resetIds(); const R = RC.cloak("pour", { t: i * .27, u: i / 9 }); if (i % 3 === 0) kb("pour", R.svg); return room("ROOM", {}, R.back + R.front); })), OUT + "pour-strip.jpg", { w: +(process.env.W ?? 236), cols: 5 }),
  moods: async () => snap([frame("big hang (11B)", "dim", () => room("ROOM", {}, kb("hang", RC.cloak("big", { t: 1.2, arms: "hang" }).svg))), frame("big lean 1", "dim", () => room("ROOM", {}, RC.cloak("big", { t: 3.2, arms: "hang", lean: 1 }).svg)), frame("ceiling (9)", "dim", () => room("RIM", { freeze: .5 }, kb("ceiling", RC.cloak("big", { t: 1.2, fill: "ceiling" }).svg))),
    ...[0, 1].map((u) => frame("handle 7 open " + u, "bulb", () => room("DOOR", {}, kb("handle", RC.cloak("handle", { t: 1.2, open: u, watch: {} }).svg)))), frame("handle 8", "bulb", () => room("HANDLE", {}, RC.cloak("handle", { t: 1.2, open: 1, x: 640, y: 760, k: 2.1, floor: 2100, warm: .6 }).svg))], OUT + "big-handle.jpg", { w: +(process.env.W ?? 394), cols: 3 }),
};
for (const n of a[0] === "all" || !a[0] ? Object.keys(SHEETS) : a) { await SHEETS[n](); console.log("sheet", n); }
