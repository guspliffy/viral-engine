// USAGE: node tools/svg2d/lib/legend-yw-church-proof.mjs [cut|bench|views|all] [dir = SHEETS]: the proof sheets of legend-yw-church.mjs (stand-in people in grey: the real ones are D2's and K1's)
import * as YW from "./legend-yw-look.mjs";
import * as YP from "./legend-yw-plan.mjs";
import { church, CUT } from "./legend-yw-church.mjs";
import { readFileSync } from "node:fs";
import { snap } from "../../../storyboards/series/legend/year-walk/tools/snap.mjs";
const REF = "storyboards/series/legend/year-walk/design/ref/", SHEETS = "/mnt/project-files/videos/folklore-legend/year-walk/sheets/";
const key = (f) => ({ svg: `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}" width="1080" height="1920"/></svg>`, label: f });
const el = (x, y, rx, ry, c, s = 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="#14121e" stroke-width="${s}"/>`;
const PC = ["bake", "teach", "shawl", "bell"], WHO = ["baker", "teacher", "grandma", "ringer"];
// stand-ins: a head and a body on the seat, only to test places and light
const cutPeople = (day) => { let s = ""; const L = day ? YP.SEATS.day : YP.SEATS.night; for (let u = 0; u < 4; u++) for (let r = 0; r < 4; r++) { const who = WHO[u], uu = r ? u : L[who], [x0, y, k] = YP.seat("CUT", uu, who), x = x0 + r * 218, [, sy] = CUT.seat(r, uu), [, fy] = CUT.floor(r, uu), c = r ? YW.M["c" + (1 + (u + r) % 5)] : YW.M[PC[u]]; s += `<path d="M${x - k * 0.5} ${sy + 8}C${x - k * 0.75} ${y + k * 1.2} ${x - k * 0.5} ${y + k * 0.6} ${x} ${y + k * 0.5}C${x + k * 0.5} ${y + k * 0.6} ${x + k * 0.6} ${y + k * 1.4} ${x + k * 0.5} ${sy - k * 0.5}L${x + k * 1.0} ${sy - k * 0.35}L${x + k * 1.05} ${fy + 6}H${x + k * 0.5}L${x + k * 0.45} ${sy + 8}Z" fill="${c}" stroke="#14121e" stroke-width="5"/>` + el(x, y, k * 0.4, k * 0.5, day ? YW.M.old : YW.M.tal, 5) + el(x - k * 0.18, y, k * 0.07, k * 0.07, day ? "#333" : "#fff", 3) + el(x + k * 0.1, y, k * 0.07, k * 0.07, day ? "#333" : "#fff", 3); } return s; };
const elinCut = () => { const { M } = YW; return `<path d="M150 1470L160 1360L130 1340L160 1130Q170 1010 230 990Q290 1010 290 1130L300 1340L262 1360L262 1470Z" fill="${M.coat}" stroke="#14121e" stroke-width="5"/>` + el(215, 905, 72, 82, M.scarf, 5) + el(245, 915, 45, 56, M.skin, 4) + el(300, 1180, 26, 30, M.red, 4) + el(170, 1190, 26, 30, M.red, 4); };
export const frame = (mood, view, o, ppl = {}) => { YW.resetIds(); YW.mood(mood); const R = church(view, o), body = R.back + (ppl.a?.() ?? "") + R.mid + (ppl.b?.() ?? "") + R.front + (ppl.c?.() ?? "") + R.light, z = o.push ? `<g transform="${YP.push(...o.push)}">${body}</g>` : body; return { svg: YW.defs() + z + YW.grade() + YW.vignette() + YW.grain(3), label: `${view} ${mood} set ${Math.round((R.back.length + R.mid.length + R.front.length + R.light.length) / 1024)}`, R }; };
export const cutFrames = () => [frame("church", "CUT", { t: 1.2 }, { a: () => cutPeople(0), b: elinCut }), key("key-I1-v1.jpg"), frame("gold", "CUT", { t: 1.2, door: 1 }, { a: () => cutPeople(1), b: elinCut })];
const [what, dir = SHEETS] = process.argv.slice(2);
if (process.argv[1]?.endsWith("church-proof.mjs")) {
  if (!what || what === "cut" || what === "all") await snap(cutFrames(), `${dir}/church-cut.jpg`, { w: 396, cols: 3 });
}
