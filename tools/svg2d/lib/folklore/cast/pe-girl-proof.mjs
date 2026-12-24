// Proof sheets of the girl (P1).   node tools/svg2d/lib/folklore/cast/pe-girl-proof.mjs <heads | poses | motion | zoom | all> [--out dir]      zoom: ZOOM="VIEW~pose~u: 1, ..~x,y,w,h|..."
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as PE from "../../legend-pe-look.mjs";
import * as PL from "../../legend-pe-plan.mjs";
import { girlHead, GIRL_EXPR, blinkAt, jerk } from "./pe-girl-head.mjs";
const PG = await import("./pe-girl.mjs").catch((e) => { console.log("no pe-girl.mjs:", e.message); return {}; });
import * as TL from "./pesta-tools.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/pesta/design/ref/cast-sheet-v1.jpg";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/pesta/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = PE.M.wall) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${PE.defs()}<rect width="${W}" height="${H}" fill="#1c1524"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/pg-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const refHead = (x, y, k, i) => { const C = [[121.7, 189.7, 104.7], [325, 186, 105], [523.5, 180, 104.3]][i], z = k / C[2]; return `<image href="file://${REF}" x="${x - C[0] * z}" y="${y - C[1] * z}" width="${647 * z}"/>`; };   // the heads of the painted sheet, at our size
const neck = (h, k) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .13 * k},${y - .05 * k}L${x - .14 * k},${y + .5 * k}H${x + .14 * k}L${x + .13 * k},${y - .05 * k}Z" fill="${PE.M.skinS}" stroke="${PE.E.ink}" stroke-width="${.02 * k}"/>`; };
const bust = (o) => { const h = girlHead({ t: 1, ...o }); return h.back + neck(h, o.k) + h.front; };
// ---------- a pose in its view, with a stand-in ground and the real broom or bundle
const V = PL.VIEWS, bgOf = (view) => { const m = V[view].mood ?? "hearth", M = PE.M; return m === "day" ? M.snowD : m === "night" ? M.night2 : m === "valley" ? M.snowD : m === "home" || m === "eve" || m === "dread" ? M.pineD : M.wallD; };
const thing = (g, t) => (g.at.broom ? TL.broom(g.at.broom, { t }).svg : g.at.bundle ? TL.bundle(g.at.bundle, { t }).svg : "");
const withThing = (view, pose, st) => {
  const g = PG.girl(pose, st), t = st.t ?? 1, M = PE.M, R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  if (pose === "crouchHush") { const b = TL.broom(TL.turnBroom(st.turn ?? 2, V.DOOR_A.broom).pose, { t }); return b.svg + g.all; }
  if (pose === "flatAbove") return R(0, 0, 1080, 1920, M.ash) + thing(g, t) + g.all;
  if (pose === "bedSide") return R(330, 1080, 760, 420, M.pelt) + g.all;
  if (pose === "throwFire") return g.back + (st.u < 0.35 || !st.u ? thing(g, t) : "") + g.hands + R(160, 1330, 760, 160, M.stone);
  if (pose === "sweepOut") return g.back + thing(g, t) + g.front + g.hands + (st.sweep ? "" : R(210, 960, 480, 245, M.snow));
  if (pose === "eyesTwigs") return g.all; if (pose === "bigScream" && st.loosen > 0.6) return g.all;
  if (pose === "asleep") return g.back + thing(g, t) + R(0, V.KNOT.foldY, 1080, 600, M.pelt) + g.hands; if (pose === "wakeEmpty") return g.back + R(0, 1130, 1080, 900, M.bed) + g.hands;
  return g.back + thing(g, t) + g.front + g.hands;
};
const POSES = () => [["1 crouchHush", "DOOR_A", "crouchHush", { look: [0.6, 0.6] }], ["2 peek", "TEETH", "peek"], ["6 underTable hand 0", "BOOK", "underTable"], ["6 hand 1", "BOOK", "underTable", { hand: 1 }], ["9 steal u 0", "THEFT", "steal", { u: 0 }], ["9 u .6", "THEFT", "steal", { u: 0.6 }], ["9 u 1 catch 1", "THEFT", "steal", { u: 1, catch: 1 }], ["12 uncovered u 0", "DRAG", "uncovered", { u: 0 }],
  ["12 u 1", "DRAG", "uncovered", { u: 1 }], ["13 flatAbove", "ABOVE", "flatAbove"], ["14 cheekFloor EYE", "EYE", "cheekFloor"], ["15 SHADOW", "SHADOW", "cheekFloor", { view: "SHADOW", tear: 1 }], ["5 feetTable", "FALL", "feetTable"], ["17 bedSide", "DAWN", "bedSide", { u: 0.5 }], ["18 throwFire u 0", "FIRE", "throwFire", { u: 0 }], ["18 u .45", "FIRE", "throwFire", { u: 0.45 }],
  ["18 u 1", "FIRE", "throwFire", { u: 1 }], ["19 trudge", "BIRCH", "trudge", { u: 0.12 }], ["19 u 1 stop", "BIRCH", "trudge", { u: 1, stop: 1, headTurn: 70 }], ["20 sitBirds u 0", "ROCK", "sitBirds", { u: 0 }], ["20 u 1", "ROCK", "sitBirds", { u: 1 }], ["21 profileCluck", "MOON", "profileCluck", { cluck: 1 }], ["22 sweepOut turn 0", "SWEEP", "sweepOut", { turn: -0.2 }], ["22 turn .5", "SWEEP", "sweepOut", { turn: 0.5 }],
  ["22 turn 2", "SWEEP", "sweepOut", { turn: 2 }], ["22 sweep .45", "SWEEP", "sweepOut", { turn: 2, sweep: 0.45 }], ["22 sweep .8", "SWEEP", "sweepOut", { turn: 2, sweep: 0.8 }], ["23 stepWait", "STILL", "stepWait", { u: 0.5 }], ["24 eyesTwigs", "TWIGS", "eyesTwigs"], ["25a dig u 0", "BURY", "dig", { u: 0 }], ["25a u 1", "BURY", "dig", { u: 1 }], ["25b lifted", "BURY", "lifted"],
  ["26 getBundle u 0", "GIVE", "getBundle", { u: 0 }], ["26 u 1", "GIVE", "getBundle", { u: 1 }], ["28 tableSit", "FULL", "tableSit"], ["28 pull 1", "FULL", "tableSit", { pull: 1 }], ["29 asleep", "KNOT", "asleep"], ["30 wakeEmpty", "EMPTY", "wakeEmpty"], ["32 bigScream", "SCREAM", "bigScream"], ["32 loosen .5", "SCREAM", "bigScream", { loosen: 0.5 }],
  ["32 loosen 1", "SCREAM", "bigScream", { loosen: 1 }], ["33 crouchHush", "DOOR_B", "crouchHush", { view: "DOOR_B" }]];
const SHEETS = {
  async heads() {
    PE.mood("home"); let s = ""; const w = 300, H = 330, ST = ["home", "wild", "new"], BG = "#e2c08e";
    ST.forEach((st, i) => { s += cell(i * 600, 0, 300, 390, refHead(148, 170, 240, i), "sheet", null, BG) + cell(i * 600 + 300, 0, 300, 390, bust({ x: 148, y: 170, k: 240, state: st, expr: ["worry", "walk", "smile"][i], look: i === 1 ? [.55, 0] : [0, 0] }), "ours", null, BG); });
    const Y = [0, 22, 45, 65, 85, 110, 135, 160, 180, -30], w2 = 180;
    ST.forEach((st, r) => Y.forEach((y, i) => { s += cell(i * w2, 390 + r * 225, w2, 225, bust({ x: 88, y: 92, k: 135 * (st === "wild" ? .92 : 1), state: st, yaw: y, expr: ["calm", "walk", "smile"][r], pitch: i === 9 ? 14 : 0 }), "yaw " + y); }));
    const y0 = 390 + 675, Ex = Object.keys(GIRL_EXPR), at = (e) => { const i = Ex.indexOf(e); return i < Ex.indexOf("walk") ? "home" : i < Ex.indexOf("shy") ? "wild" : "new"; };
    Ex.forEach((e, i) => { s += cell((i % 6) * w, y0 + Math.floor(i / 6) * H, w, H, bust({ x: 146, y: 150, k: 215, state: at(e), yaw: [14, -12, 22][i % 3], expr: e, dust: ["exposed", "playDead", "mama", "empty", "hollow"].includes(e) ? .8 : 0, roll: e === "playDead" ? -70 : 0, cluck: e === "cluck" ? .9 : undefined }), e); });
    s += cell(((Ex.length) % 6) * w, y0 + Math.floor(Ex.length / 6) * H, w, H, bust({ x: 146, y: 150, k: 215, state: "wild", yaw: 78, cluck: 0 }), "beak shut"); s += cell(((Ex.length + 1) % 6) * w, y0 + Math.floor((Ex.length + 1) / 6) * H, w, H, bust({ x: 146, y: 150, k: 215, state: "wild", yaw: 78, cluck: 1 }), "beak open");
    await sheet("girl-heads", 1800, y0 + Math.ceil((Ex.length + 2) / 6) * H, s, 1500);
  },
  // the figure on the base from eight sides, beside the painted one
  async turn() {
    const { makeRypa } = await import("../base/people/pesta-girl.mjs"); await import("../base/moves.mjs"); const { camera, scene, resetIds } = await import("../base/figure.mjs"), { MOVES } = await import("../base/moves.mjs");
    PE.mood("home"); let s = ""; const w = 250, H = 560, k = 95, BG = "#e2c08e";
    ["home", "wild", "new"].forEach((st, r) => { const p = makeRypa({ state: st, id: "g" + r }), m = MOVES.stand({ a: p, face: { expr: ["worry", "walk", "smile"][r] } }); s += cell(0, r * H, w, H, `<g transform="translate(${125 - [121.7, 325, 523.5][r] * .9},${530 - 555 * .9}) scale(.9)"><image href="file://${REF}" width="647"/></g>`, "sheet", null, BG);
      [0, 30, 60, 90, 135, 180, 225, 315].forEach((y, i) => { const svg = scene(m.at(1).people, [], camera({ x: 122, y: 520, k, yaw: y })).svg.replace(/(id="|#)mb/g, `$1r${r}i${i}`); resetIds(); s += cell((i + 1) * w, r * H, w, H, svg, "yaw " + y + " " + Math.round(svg.length / 1024) + "k", null, BG); }); });
    await sheet("girl-turn", w * 9, H * 3, s, 1500);
  },
  // every pose in its view's numbers, with the broom / bundle it holds
  async poses() {
    const L = POSES(), W = 270, H = 480, N = 8; let s = ""; L.forEach(([name, view, pose, st, vb], i) => { PE.mood((V[view].mood ?? "hearth").split(" ")[0]); s += cell((i % N) * W, Math.floor(i / N) * H, W, H, withThing(view, pose, { t: 1, blink: 0, ...st }), name, vb ?? [0, 0, 1080, 1920], bgOf(view)); });
    await sheet("girl-poses", N * W, Math.ceil(L.length / N) * H, s, +(process.env.MAX ?? 1600));
  },
  // 12 pictures a second
  async motion() {
    const e = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }, c = (u) => Math.min(1, Math.max(0, u)), N = 14, w = 171, h = 240, rows = [
      ["steal: hands come, it sinks, the arm catches", "THEFT", "steal", (t) => ({ reach: c(t / 0.3), u: e((t - 0.3) / 0.6), catch: c((t - 0.84) / 0.12) }), 1.1, [0, 400, 1080, 1516]],
      ["trudge, stops, turns her head", "BIRCH", "trudge", (t) => ({ u: 0.5 * Math.min(t, 1.3) / 2, steps: 5, stop: e((t - 1.2) / 0.2), headTurn: 75 * e((t - 1.4) / 0.12), head: { k: 200 } }), 1.7, [60, 200, 860, 1207]],
      ["jerk + cluck", "MOON", "profileCluck", (t) => ({ cluck: Math.max(0, Math.sin((t - 0.35) / 0.12 * Math.PI)) * (t > 0.35 && t < 0.47 ? 1 : 0) + (t > 0.75 && t < 0.87 ? Math.sin((t - 0.75) / 0.12 * Math.PI) : 0) }), 1.1, [0, 560, 804, 1129]],
      ["sweep: THE GESTURE, one stroke", "SWEEP", "sweepOut", (t) => ({ turn: (t - 0.05) / 0.75, sweep: c((t - 1.05) / 0.5) }), 1.55, [120, 280, 1000, 1404]],
      ["scream, fingers loosened", "SCREAM", "bigScream", (t) => ({ u: e(t / 0.2), loosen: c((t - 0.7) / 0.7) }), 1.4, [0, 480, 1026, 1440]],
      ["legs kick", "BURY", "lifted", () => ({}), 1.1, [0, 380, 1097, 1540]]];
    let s = ""; rows.forEach(([name, view, pose, f, dur, vb], r) => { PE.mood((V[view].mood ?? "hearth").split(" ")[0]); for (let i = 0; i < N; i++) { const t = i / 12 * dur / 1.1; s += cell(i * w, r * (h + 4), w, h, withThing(view, pose, { t, ...f(t) }), i ? "" : name, vb, bgOf(view)); } });
    await sheet("girl-motion", N * w, rows.length * (h + 4), s, 1500);
  },
  async zoom() { let s = "", i = 0; const L = process.env.ZOOM.split("|"), W = +(process.env.CW ?? 500), H = +(process.env.CH ?? 640); for (const q of L) { const [view, pose, st, vb] = q.split("~"); PE.mood((V[view].mood ?? "hearth").split(" ")[0]); s += cell(i++ * W, 0, W, H, withThing(view, pose, { t: 1, blink: 0, ...eval(`({${st || ""}})`) }), pose, vb ? vb.split(",").map(Number) : [0, 0, 1080, 1920], bgOf(view)); } await sheet("zoom", W * L.length, H, s, 1500); },
};
export { SHEETS, cell, sheet, bust };
// ---- the gate board: every pose over its whole range.   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/pe-girl-proof.mjs   (headcheck.mjs the same)
const Q0 = [], gate = (id, view, pose, f = () => ({}), du = 1.5) => { const at = Q0.length ? Q0[Q0.length - 1].end : 0; Q0.push({ id, at, end: at + du, view, f: (t) => { const u = Math.min(1, Math.max(0, t / du)); return withThing(view, pose, { t, ...f(u * u * (3 - 2 * u), u) }); } }); }, seg = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
gate("hush", "DOOR_A", "crouchHush", (u) => ({ u: 1 - 0.6 * u })); gate("peek", "TEETH", "peek"); gate("table", "BOOK", "underTable", (u) => ({ hand: u })); gate("steal", "THEFT", "steal", (e, u) => ({ reach: seg(u, 0, 0.25), u: seg(u, 0.25, 0.8), catch: seg(u, 0.75, 0.9) }), 3); gate("uncover", "DRAG", "uncovered", (u) => ({ u })); gate("above", "ABOVE", "flatAbove"); gate("eye", "EYE", "cheekFloor"); gate("shadow", "SHADOW", "cheekFloor", () => ({ view: "SHADOW" })); gate("feet", "FALL", "feetTable", (u) => ({ u }));
gate("bed", "DAWN", "bedSide", (u) => ({ u, wait: u })); gate("fire", "FIRE", "throwFire", (u) => ({ u }), 3); gate("trudge", "BIRCH", "trudge", (e, u) => ({ u: 0.8 * u }), 4); gate("stop", "BIRCH", "trudge", (u) => ({ u: 0.8, stop: 1, headTurn: 75 * u })); gate("birds", "ROCK", "sitBirds", (u) => ({ u }), 3); gate("cluck", "MOON", "profileCluck", (u) => ({ cluck: u })); gate("turn", "SWEEP", "sweepOut", (e, u) => ({ turn: u * 3 }), 2.4); gate("stroke", "SWEEP", "sweepOut", (e, u) => ({ turn: 3, sweep: u }), 1.2);
gate("step", "STILL", "stepWait", (u) => ({ u })); gate("eyes", "TWIGS", "eyesTwigs"); gate("dig", "BURY", "dig", (u) => ({ u: 1 - Math.abs(2 * u - 1) })); gate("lift", "BURY", "lifted"); gate("bundle", "GIVE", "getBundle", (u) => ({ u }), 2); gate("table2", "FULL", "tableSit", (u) => ({ pull: u })); gate("asleep", "KNOT", "asleep", (u) => ({ slip: u })); gate("wake", "EMPTY", "wakeEmpty", (u) => ({ u }), 3); gate("scream", "SCREAM", "bigScream", (u) => ({ u })); gate("loosen", "SCREAM", "bigScream", (u) => ({ loosen: u }), 2); gate("stand", "STILL", "stand", (u) => ({ hold: u })); gate("hush33", "DOOR_B", "crouchHush", () => ({ view: "DOOR_B" }));
export const TIMELINE = Q0.map(({ id, at, end }) => ({ id, at, end })), DUR = Q0[Q0.length - 1].end;
export function draw(t) { PE.resetIds(); const s = Q0.find((q) => t >= q.at && t < q.end) ?? Q0[Q0.length - 1]; PE.mood((V[s.view].mood ?? "hearth").split(" ")[0]); return `<svg viewBox="0 0 1080 1920">${PE.defs()}${s.f(t - s.at)}</svg>`; }
if (process.argv[1]?.endsWith("pe-girl-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();
