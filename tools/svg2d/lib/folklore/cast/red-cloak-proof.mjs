// RED CLOAK: contact sheets.   node red-cloak-proof.mjs parts | big | frame0 | pour | tent | hands | coat | all     (JPG into the project's sheets/; --out dir)
import * as AM from "../../legend-am-look.mjs";
import * as AP from "../../legend-am-plan.mjs";
import * as AR from "../../legend-am-room.mjs";
import { readFileSync } from "node:fs";
import { snap } from "../../../../../storyboards/series/legend/aka-manto/tools/snap.mjs";
import * as RC from "./red-cloak.mjs";
const ROOT = new URL("../../../../../", import.meta.url).pathname, a = process.argv.slice(2), oi = a.indexOf("--out"), OUT = oi < 0 ? ROOT + "out/am-cloak/" : a.splice(oi, 2)[1] + "/";
const key = (n) => ({ label: n, svg: `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(ROOT + "storyboards/series/legend/aka-manto/design/ref/" + n).toString("base64")}" width="1080" height="1920" preserveAspectRatio="none"/></svg>` });
const frame = (label, mood, fn) => { AM.resetIds(); AM.mood(...[mood].flat()); const s = fn(); return { label, svg: `<svg viewBox="0 0 1080 1920">${AM.defs()}${s}${AM.grade()}${AM.vignette()}${AM.grain(1)}</svg>` }; };
const room = (v, o, mid) => { const R = AR.room(v, { t: 1.3, ...o }); return R.back + (R.partition ?? "") + mid + (R.front ?? "") + (R.light ?? ""); }, kb = (n, s) => (console.log(n, Math.round(s.length / 1024) + " KB"), s);
const SHEETS = {
  big: async () => snap([key("red-cloak-v4.jpg"), frame("big", "bulb", () => room("ROOM", {}, kb("big", RC.cloak("big", { t: 1.2 }).svg)))], OUT + "cloak-vs-v4.jpg", { w: +(process.env.W ?? 590), cols: 2 }),
};
for (const n of a[0] === "all" || !a[0] ? Object.keys(SHEETS) : a) { await SHEETS[n](); console.log("sheet", n); }
