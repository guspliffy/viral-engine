// Proof sheets of task D (house, room, cloth things).  USAGE: node tools/svg2d/lib/legend-nb-hr-proof.mjs <grey | shadows | views | things | motion | one:VIEW@{json with ; for ,},VIEW#w>   (NODE_PATH=/opt/node-tools/node_modules) [out dir]
import * as NB from "./legend-nb-look.mjs"; import * as NP from "./legend-nb-plan.mjs"; import * as CL from "./legend-nb-cloth.mjs"; import { house } from "./legend-nb-house.mjs"; import { snap } from "../../../storyboards/series/legend/noppera/tools/snap.mjs";
import { readFileSync, existsSync } from "node:fs";
let room = null; if (existsSync(new URL("./legend-nb-room.mjs", import.meta.url))) room = (await import("./legend-nb-room.mjs")).room;
const { M, E } = NB, [what = "views", dir = "/mnt/project-files/videos/folklore-legend/noppera-bo/sheets"] = process.argv.slice(2), REF = new URL("../../../storyboards/series/legend/noppera/design/ref/key-i4-v2.jpg", import.meta.url);
const COL = { shiro: "#c08a3e", haru: "#e9e4d8", wife: "#22386e", husband: "#5d5046", guard: "#3d4a4c", ghost: "#cfc6b4", shiroShadow: "#201010", wifeShadow: "#201010" };
const oval = (n, h) => { const w = h.k * 0.36, g = /Shadow/.test(n); return `<g fill="${COL[n]}" stroke="#14121c" stroke-width="${g ? 0 : 5}"><path d="M${h.x - h.k * 0.9},${h.y + h.k * 5.4} Q${h.x - h.k * 1.05},${h.y + h.k * 0.9} ${h.x - h.k * 0.25},${h.y + h.k * 0.62} H${h.x + h.k * 0.25} Q${h.x + h.k * 1.05},${h.y + h.k * 0.9} ${h.x + h.k * 0.9},${h.y + h.k * 5.4} Z"/><ellipse cx="${h.x}" cy="${h.y}" rx="${w}" ry="${h.k / 2}" fill="${g ? COL[n] : "#e2ae80"}"/>${Math.abs(h.yaw) < 100 && !g ? `<path d="M${h.x + w * 0.9 * Math.sin(h.yaw * Math.PI / 180)},${h.y - h.k * 0.05} l${8 * Math.sign(h.yaw || 1)},${h.k * 0.14}" stroke-width="7"/>` : ""}</g>`; };
const IN = { DOOR: ["wife"], COUPLE: ["wife", "husband"], LAST: ["wife", "husband"], DOORFAR: [] };
export function frame(view, t = 0.4, o = {}, p = {}) {
  NB.resetIds(); NB.mood(...[].concat(p.mood ?? (room && ["ENTRY", "TEA", "HER", "CLOTH", "YES", "HANDS", "OVERUS"].includes(view) ? "home" : "door")));
  const V = NP.VIEWS[view] ?? { heads: { shiro: { x: 545, y: 830, k: 118, yaw: 150 } } }, who = Object.entries(V.heads).filter(([k]) => p.who !== 0 && (!p.who || p.who.includes(k))), dr = (L) => L.map(([k, h]) => oval(k, h)).join(""), inn = IN[view] ?? [];
  if (view === "SHADOWS" && p.who !== 0) o = { ...o, shadows: dr(who.filter(([k]) => /Shadow/.test(k))) };
  const S = (V.set === "room" ? room : house)(view, t, o), rest = who.filter(([k]) => !/Shadow/.test(k) && !inn.includes(k));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${NB.defs()}${S.back}${dr(who.filter(([k]) => inn.includes(k)))}${V.set === "room" ? dr(rest) : ""}${S.mid}${V.set === "room" ? "" : dr(rest)}${p.over ? p.over(S) : ""}${S.front}${S.light}${p.last ? p.last(S) : ""}${NB.grade()}${NB.vignette()}</svg>`;
  return { svg, S, kb: Math.round((S.back + S.mid + S.front + S.light).length / 1024) };
}
const L = (label, view, t, o, p) => { const f = frame(view, t, o, p); return { svg: f.svg, label: `${label} set ${f.kb}` }; };
const out = (n) => `${dir}/${n}.jpg`, key = () => ({ svg: `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(REF).toString("base64")}" width="1080" height="1920"/></svg>`, label: "key-i4-v2" });
if (what === "grey") await snap([key(), L("SHADOWS", "SHADOWS"), L("DOOR 15", "DOOR", 0.4, {}, { who: ["shiro"] }), L("DOOR 16", "DOOR", 0.4, { door: 1 }), L("COUPLE", "COUPLE"), L("DOORFAR 28b", "DOORFAR"), ...(room ? [L("ENTRY", "ENTRY"), L("CLOTH", "CLOTH", 0.4, {}, { mood: "pale" })] : [])], out("hr-grey"), { w: 290, cols: 4 });
if (what === "shadows") await snap([key(), L("SHADOWS", "SHADOWS", 0.4, {}, { who: ["shiroShadow", "wifeShadow"] })], out("hr-shadows"), { w: 594, cols: 2 });
if (what.startsWith("one:")) { const [v, w] = what.slice(4).split("#"); await snap(v.split(",").map((q) => { const [a, ...r] = q.split("@"), o = r[0] ? JSON.parse(r[0].replace(/'/g, '"').replace(/;/g, ",")) : {}; return L(a, a, 0.4, o, o); }), `${dir}/one.jpg`, { w: +(w ?? 540), cols: 4 }); }
const OUTS = () => [L("SHADOWS", "SHADOWS"), L("DOOR 15", "DOOR", 0.4, {}, { who: ["shiro"] }), L("DOOR 16", "DOOR", 0.4, { door: 1 }), L("COUPLE", "COUPLE"), L("DOORFAR", "DOORFAR"), L("PUSHOUT", "PUSHOUT", 0.4, { door: 1 }), L("CLOTHLANE", "CLOTHLANE"), L("LAST", "LAST"), L("PRINTS", "PRINTS")];
const INS = () => [L("ENTRY", "ENTRY", 0.4, { watch: 0.5 }), L("ENTRY shut", "ENTRY", 0.4, { door: 0, bolt: 1 }, { who: 0 }), L("TEA", "TEA", 0.4, { steam: 1 }), L("HER", "HER", 0.4, {}, { mood: "pale" }), L("CLOTH", "CLOTH", 0.4, { steam: 1 }, { mood: "pale" }), L("YES", "YES", 0.4, {}, { mood: "low" }), L("HANDS", "HANDS", 0.4, {}, { mood: "low" }), L("OVERUS", "OVERUS", 0.4, {}, { mood: "low" })];
// things on a plain ground, 1080 x 1920 each
const T = (label, fn, mood = "home", bg = "#5a4030") => { NB.resetIds(); NB.mood(mood); const b = fn(); return { svg: `<svg viewBox="0 0 1080 1920">${NB.defs()}<rect x="-200" y="-200" width="1480" height="2320" fill="${bg}"/>${b}</svg>`, label }; };
const face = (x, y, k) => oval("shiro", { x, y, k, yaw: 4 });
const THINGS = () => [
  T("hang (YES) + patch, hold", () => { const c = CL.wetCloth({ form: "hang", x: 830, y: 1330, w: 420, hold: [860, 1010], drip: 1, t: 0.6, under: 0.5 }), p = c.at.patch; return face(400, 880, 620) + c.svg + `<rect x="${p.x - p.w / 2}" y="${p.y - p.h / 2}" width="${p.w}" height="${p.h}" fill="none" stroke="#c22" stroke-width="4" transform="rotate(${p.ang ?? 0} ${p.x} ${p.y})"/><circle cx="${c.at.hold[0]}" cy="${c.at.hold[1]}" r="14" fill="#c22"/>`; }, "low"),
  T("lay on the brow", () => face(540, 980, 620) + CL.wetCloth({ form: "lay", x: 540, y: 770, w: 440, ang: -4, t: 0.4, drip: 1 }).svg, "pale", "#6a6250"),
  T("pad on the mouth", () => face(540, 880, 620) + CL.wetCloth({ form: "pad", x: 540, y: 1080, w: 380, ang: 8, t: 0.4 }).svg, "low"),
  T("morph .5 (pad > hang)", () => face(400, 880, 620) + CL.wetCloth({ form: ["pad", "hang", 0.5], x: 740, y: 1200, w: 420, hold: [760, 1000], t: 0.4 }).svg, "low"),
  T("clothOver .5", () => NB.defs() + face(540, 860, 540) + CL.clothOver(0.5, { t: 0.4 }), "low"),
  T("clothOver 1 + blot", () => face(540, 860, 540) + CL.clothOver(1, { t: 0.4, blot: { x: 540, y: 860, k: 540, a: 1 } }), "low"),
  T("clothOver 1.5", () => face(540, 860, 540) + CL.clothOver(1.5, { t: 0.6 }), "low"),
  T("tea things", () => { const p = CL.teapot({ x: 700, y: 640, s: 330, tilt: 28, dir: -1 }), c = CL.cup({ x: 400, y: 1080, s: 190, level: 0.6, steam: 1, t: 0.5 }); return CL.tray(470, 1200, 760) + c.svg + p.svg + CL.pour(p.at.spout, [c.at.rim[0], c.at.rim[1] + 12], 0.95, 0.4) + CL.basin(540, 1600, 620, { t: 0.4, cloth: true }) + CL.steam(540, 1540, 260, 0.4, 1, 3); }),
  T("clappers, bolt, prints", () => CL.clappers({ x: 300, y: 320, s: 300, u: 0, t: 0.4 }).svg + CL.clappers({ x: 760, y: 320, s: 300, u: 1, t: 1, ground: 860 }).svg + CL.bolt({ x: 540, y: 1080, w: 620, h: 60, u: 1 }) + CL.handprint(250, 1500, 260, { seed: 3, side: 1, run: 0 }) + CL.handprint(560, 1500, 260, { seed: 8, side: -1, run: 150, rot: 10 }) + CL.handprint(850, 1500, 260, { seed: 12, side: 1, dry: 1, rot: -14 })),
];
if (what === "things") await snap(THINGS(), out("hr-things"), { w: 236, cols: 5 });
if (what === "outs") await snap([key(), ...OUTS()], out("w-outs"), { w: 236, cols: 5 });
if (what === "ins") await snap(INS(), out("w-ins"), { w: 290, cols: 4 });
