// Proofs and gate board of K1 (Mio, Yui, Yui afterwards).
//   node legend-ko-people-proof.mjs <heads | frame0 | yui | poses | dead | strips | all | shot ids..>   -> /mnt/project-files/videos/folklore-legend/kokkuri/sheets/k1-<name>.jpg (heads.jpg, dead.jpg)
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/legend-ko-people-proof.mjs      node tools/svg2d/headcheck.mjs tools/svg2d/lib/legend-ko-people-proof.mjs
// MOVES = every shot's people at their KP place, in the real room: the shot writer may copy the calls.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import * as KC from "./legend-ko-coin.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as KH from "./folklore/cast/ko-hands.mjs";
import { HEADS, KO_EXPR } from "./folklore/cast/ko-heads.mjs";
import * as KD from "./folklore/cast/ko-dead.mjs";
import * as PP from "./legend-ko-people.mjs";
const { clamp, lerp } = KL, S = KP.SPOT, ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const at = (view, who) => { const [x, y, k] = KP.VIEWS[view].people[who]; return { x, y, k }; };
// a = [coin units], the point of the coin a fingertip lies on
const on = (view, uv, a) => KC.coinPt(view, uv, a);
function scene(view, o) {   // o: { t, candle, coin: uv, wax, people: [..], over: svg (other girl's arm), z }
  const R = KR.room(view, { t: o.t, candle: o.candle ?? 1, ...(o.room ?? {}) }), P = o.people ?? [], V = KP.VIEWS[view];
  const s = R.back + (o.behind ?? "") + P.map((p) => p.back + p.front).join("") + R.table + (V.paper && o.coin ? KC.paper(view, { t: o.t }).svg : "") + (o.coin ? KC.coin(view, o.coin, { wax: o.wax ?? 0, cool: 1, t: o.t }).svg : "") + (o.over ?? "") + P.map((p) => p.hands).join("") + (o.top ?? "") + R.front + R.light;
  return o.z ? `<g transform="${o.z}">${s}</g>` : s;
}
const other = (view, who, uv, a, ang, from, o = {}) => KH.armTo({ who, tip: on(view, uv, a), ang, k: o.k ?? 170, ky: o.ky ?? 150, from, light: o.light ?? [-0.7, 0.5], h0: 0.4, ...o }).svg;
const P = PP.person;
export const MOVES = [
  { id: "S01", dur: 1, mood: "gold", draw: (t) => scene("MIO", { t, coin: S.no, over: other("MIO", "yui", S.no, [0.45, 0.25], -140, [900, 1960]), people: [P("mio", { ...at("MIO", "mio"), t, expr: "ask", talk: 0.4, hands: { L: { at: on("MIO", S.no, [-0.35, -0.2]) } } })] }) },
  { id: "S02", dur: 1, mood: "gold", draw: (t) => scene("YUI", { t, coin: S.no, over: other("YUI", "mio", S.no, [0.4, 0.25], -140, [960, 1960]), top: P("mio", { x: 40, y: 1330, k: 400, t, yaw: 118, raise: 0.02, expr: "calm", noArms: true }).svg, people: [P("yui", { ...at("YUI", "yui"), t, expr: "fakeSmile", hands: { L: { at: on("YUI", S.no, [-0.4, -0.2]) }, R: { at: [806, 1420], pose: "rest", aim: [-1, 0.2], el: [1062, 1392] } } })] }) },
  { id: "S04", dur: 1, mood: "gold", draw: (t) => scene("MIONEAR", { t, coin: S.yes, people: [P("mio", { ...at("MIONEAR", "mio"), t, expr: "hurt", hands: { L: { at: on("MIONEAR", S.yes, [-0.35, -0.2]) } } })] }) },
  { id: "S05", dur: 1, mood: "gold", draw: (t) => scene("COIN", { t, coin: S.yes, people: [P("yui", { ...at("COIN", "yui"), t, expr: "clench", noArms: "L" })], top: KH.fingers5({ black: 1, t }).svg }) },
  { id: "S06B", dur: 1, mood: "gold", draw: (t) => scene("SIDE", { t, coin: S.yes, people: [P("mio", { ...at("SIDE", "mio"), t, yaw: 48, expr: "ask", hands: { L: { at: on("SIDE", S.yes, [-0.4, 0]) } } }), P("yui", { ...at("SIDE", "yui"), t, yaw: -42, roll: -14, expr: "jerked", braid: { mode: "pull", to: [590, 900], u: 1 }, hands: { L: { at: on("SIDE", S.yes, [0.45, 0]) } } })] }) },
  { id: "S07", dur: 1, mood: "gold", draw: (t) => scene("SIDENEAR", { t, people: [P("mio", { ...at("SIDENEAR", "mio"), t, yaw: 12, expr: "frozen" }), P("yui", { ...at("SIDENEAR", "yui"), t, yaw: -20, expr: "caught", look: [-0.8, 0] })] }) },
  { id: "S08", dur: 1, mood: "gold", draw: (t) => scene("YUI", { t, coin: S.gate, people: [P("yui", { ...at("YUI", "yui"), t, expr: "calm", hands: { L: { at: on("YUI", S.gate, [-0.4, -0.2]) } } })] }) },
  { id: "S09", dur: 1, mood: "gold", draw: (t) => { const a = at("SIDENEAR", "mio"); return scene("SIDENEAR", { t, z: KP.push(1.35, [0, 1300]), people: [P("mio", { ...a, t, yaw: 24, expr: "sniff", look: [0.6, -0.2], hands: { R: { at: [a.x - 0.2 * a.k, a.y + 0.27 * a.k], pose: "fist", aim: [-1, -0.22], el: [a.x + 0.72 * a.k, a.y + 0.62 * a.k] } } })] }); } },
  { id: "S10", dur: 1, mood: "gold", draw: (t) => scene("SIDE", { t, coin: S.yes, people: [P("mio", { ...at("SIDE", "mio"), t, yaw: 40, expr: "laugh", hands: { L: { at: on("SIDE", S.yes, [-0.4, 0]) } } }), P("yui", { ...at("SIDE", "yui"), t, yaw: -40, roll: -8, expr: "laugh", hands: { L: { at: on("SIDE", S.yes, [0.45, 0]) } } })] }) },
  { id: "S11A", dur: 0.7, mood: "cold", draw: (t) => { const u = ss(0, 0.4, t); return scene("SIDE", { t, coin: S.yes, people: [P("mio", { ...at("SIDE", "mio"), t, yaw: 48, pose: "flat", u, table: 1310, expr: "shock", hands: { L: { at: on("SIDE", S.yes, [-0.4, 0]) } } }), P("yui", { ...at("SIDE", "yui"), t, yaw: -46, pose: "flat", u, table: 1310, expr: "shock", hands: { L: { at: on("SIDE", S.yes, [0.45, 0]) } } })] }); } },
  { id: "S11B", dur: 1, mood: "cold", draw: (t) => { const [mx, my, mk] = KP.VIEWS.TOPWIDE.people.mioTop, [yx, yy, yk] = KP.VIEWS.TOPWIDE.people.yuiTop, m = P("mio", { pose: "top", x: mx, y: my, k: mk, t }), y = P("yui", { pose: "top", x: yx, y: yy, k: yk, t }); return scene("TOPWIDE", { t, coin: KC.RAM, over: m.front + y.front + KH.topArms("TOPWIDE", { coin: KC.RAM, pull: 1, t }).svg + m.hands + y.hands }); } },
  { id: "S21", dur: 1.5, mood: "cold", draw: (t) => scene("MIOFACE", { t, people: [P("mio", { ...at("MIOFACE", "mio"), t, expr: { name: "smileGoes", step: 3 * ss(0.2, 1.4, t) } })] }) },
  { id: "S16", dur: 1, mood: "cold", draw: (t) => scene("YUIFACE", { t, people: [P("yui", { ...at("YUIFACE", "yui"), t, expr: "oh" })] }) },
  { id: "S23", dur: 1, mood: "cold", draw: (t) => { const y = P("yui", { ...at("YUIGRAB", "yui"), t, expr: "seen", lean: 10, noArms: "R", hands: { L: { at: on("YUIGRAB", S.yes, [-0.4, -0.2]) } } }); return scene("YUIGRAB", { t, coin: S.yes, people: [y], top: KH.handAtUs({ u: clamp((t - 0.15) / 0.65), shoulder: y.at.shoulderR, t }).svg }); } },
  { id: "S24", dur: 1, mood: "cold", draw: (t) => { const u = ss(0, 0.16, t), f = ss(0.13, 0.62, t), y = P("yui", { ...at("SIDE", "yui"), t, yaw: -46, pose: "fallBack", u: f, expr: "shock", hands: { L: { at: on("SIDE", S.yes, [0.45, 0]) } } }), ch = L2(y.at.shoulderL, y.at.chest, 0.3); return scene("SIDE", { t, coin: S.yes, people: [y, P("mio", { ...at("SIDE", "mio"), t, yaw: 50, pose: "shove", u, expr: "shock", hands: { L: { at: on("SIDE", S.yes, [-0.4, 0]) }, R: { at: L2([430, 1330], f < 0.25 ? ch : [690, 1190], u), pose: "palm", aim: [1, -0.25] } } })] }); } },
  { id: "S25B", dur: 1, mood: "cold", draw: (t) => scene("YUIFLOOR", { t, people: [P("yui", { ...at("YUIFLOOR", "yui"), t, pose: "floor", expr: "soft" })] }) },
  { id: "S26", dur: 1.5, mood: "cold", draw: (t) => { const d = ss(0.4, 1.5, t), y = P("yui", { ...at("YUIFLOOR", "yui"), t, pose: "floor", drag: d, reach: ss(0.4, 0.62, t), expr: "beg", talk: 0.6 }), [x, yy, r, a] = y.at.sleeve; return scene("YUIFLOOR", { t, room: { k: 1 - d }, people: [y], top: KH.sleeveGrip({ at: [x, yy], r, ang: a, u: clamp(t / 0.5), side: -1, t }).svg }); } },
  { id: "S27", dur: 1, mood: "cold", draw: (t) => scene("SKULL", { t, coin: S.yes, people: [P("mio", { ...at("SKULL", "mio"), t, expr: "frozen" })] }) },
  { id: "S29", dur: 1.2, mood: "moon", draw: (t) => { const p = P("mio", { ...at("MIOWIDE", "mio"), t, expr: "side", idle: 0, hands: { L: { at: on("MIOWIDE", S.yes, [-0.4, -0.2]) } } }), q = L2(p.at.shoulderR, p.at.neck, 0.1); return scene("MIOWIDE", { t, coin: S.yes, people: [p], z: KP.push(1.5, [620, 1180]), top: KD.hand({ x: q[0], y: q[1] + 6, k: 190, u: clamp(t / 0.8), t }).svg }); } },
  { id: "S30", dur: 0.8, mood: "moon", draw: (t) => { const d = KD.deadYui({ view: "MIO", u: clamp(t / 0.45), t }); return scene("MIO", { t, coin: S.yes, behind: d.back + d.hands, people: [P("mio", { ...at("MIO", "mio"), t, expr: "alone", hands: { L: { at: on("MIO", S.yes, [-0.35, -0.2]) } } }), { back: "", front: d.front, hands: "" }] }); } },
  { id: "S31", dur: 1, mood: "moon", draw: (t) => { const d = KD.deadYui({ view: "NEAR", x: 178, y: 700, k: 560, talk: 0.5 * ss(0.3, 0.4, t) * (1 - ss(0.6, 0.8, t)), t }), p = P("mio", { x: 640, y: 1010, k: 640, t, expr: "alone", look: [0.4, 0] }); return scene("MIOFACE", { t, people: [p], top: KD.hand({ x: 836, y: 1480, k: 490, from: [1085, -300], el: [1062, 1150], t }).svg + d.back + d.front }); } },
];
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const W = 1080, H = 1920, FPS = 30, TIMELINE = []; { let T = 0; for (const m of MOVES) { TIMELINE.push({ id: m.id, at: T, t0: T, t1: T + m.dur, start: T, end: T + m.dur }); T += m.dur; } }
export const DUR = TIMELINE[TIMELINE.length - 1].t1, CUTS = [];
export function frame(m, t) { KL.resetIds(); PP.resetIds(); KL.mood(...[m.mood].flat()); return KL.defs() + m.draw(t) + KL.grade() + KL.vignette(); }
export function draw(t) { let i = TIMELINE.findIndex((s) => t < s.t1); if (i < 0) i = TIMELINE.length - 1; return frame(MOVES[i], t - TIMELINE[i].t0); }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const CLIP = "../../../storyboards/series/legend/kokkuri/", { snap } = await import(CLIP + "tools/snap.mjs"), OUT = process.env.OUT ?? "/mnt/project-files/videos/folklore-legend/kokkuri/sheets/";
  const key = (n) => ({ svg: `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(new URL(`${CLIP}design/ref/${n}.jpg`, import.meta.url)).toString("base64")}" width="1080" height="1920" preserveAspectRatio="xMidYMid slice"/></svg>`, label: "key " + n }), get = (id, t = 0.4) => { const m = MOVES.find((q) => q.id === id); return { svg: frame(m, t), label: `${id} ${t.toFixed(2)}` }; };
  const JOB = { frame0: () => [[key("n1"), get("S01", 0)], { w: 560, cols: 2 }], heads: () => { const L = [], add = (w, o, label) => { KL.resetIds(); PP.resetIds(); KL.mood("gold"); const h = HEADS[w]({ x: 540, y: 960, k: 640, t: 0.4, light: w === "mio" ? -1 : 1, ...o }); L.push({ svg: `<rect width="1080" height="1920" fill="#22303e"/>` + h.back + h.front, label }); }; for (const w of ["mio", "yui"]) for (const y of [0, 40, 85, 180]) add(w, { yaw: y, expr: w === "mio" ? "ask" : "scared" }, `${w} ${y}`); for (const [w, X] of Object.entries(KO_EXPR)) for (const e of Object.keys(X)) add(w, { expr: e }, `${w} ${e}`); return [L, { w: 144, cols: 8, crop: [80, 380, 920, 1060] }]; },
    dead: () => [[key("p9"), get("S30", 0.7), get("S29", 1.1), get("S31", 0.4)], { w: 290, cols: 4 }],
    yui: () => [[key("n2"), get("S02", 0)], { w: 560, cols: 2 }], poses: () => [MOVES.map((m) => get(m.id, m.dur * 0.6)), { w: 228, cols: 5 }] };
  for (const [id, n] of [["S24", 12], ["S26", 18], ["S30", 10], ["S11A", 8]]) JOB["strip-" + id] = () => [Array.from({ length: n }, (_, i) => get(id, i / 12)), { w: 190, cols: 6 }];
  const a = process.argv.slice(2); if (!a.length) a.push("all"); const ids = a.filter((q) => MOVES.some((m) => m.id === q.split("@")[0]));
  if (ids.length) { const L = ids.map((q) => { const [i, t] = q.split("@"); return get(i, t ? +t : 0.4); }); await snap(L, "out/k1/p.jpg", { w: L.length > 2 ? Math.floor(1190 / Math.min(4, L.length)) - 4 : 560, cols: Math.min(4, L.length) }); console.log(L.map((q) => `${q.label} ${Math.round(q.svg.length / 1024)}`).join(" | ")); }
  else for (const k of Object.keys(JOB)) if (a.includes("all") || a.includes(k) || (a.includes("strips") && k.startsWith("strip"))) { const [L, o] = JOB[k](); await snap(L, OUT + (k === "heads" || k === "dead" ? k : `k1-${k}`) + ".jpg", o); console.log(k, L.map((q) => q.label + " " + Math.round(q.svg.length / 1024)).join(" | ")); }
}
