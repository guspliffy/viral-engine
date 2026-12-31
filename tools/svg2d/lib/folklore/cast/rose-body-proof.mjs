// Proof of rose-body.mjs. USAGE: node rose-body-proof.mjs <what> <outdir> [st json] [head json]   (what: a pose name = one full frame at the plan's anchor; or a sheet, sheet:bodies | low | pull | kiss | turn | coat | reach). Writes .svg files; shoot them with out/ug/shot.cjs.
import fs from "node:fs";
import * as UG from "../../legend-ug-look.mjs";
import * as UP from "../../legend-ug-plan.mjs";
import { hair } from "./rose-hair.mjs";
import { roseBody } from "./rose-body.mjs";
const MOOD = { grave: "tender", kiss: "tender", inEarth: "tender", asleep: "cold", garden: "lamp", bedBack: "bed", bedTurn: "bed", bedReach: "bed", bend: "bed", bedTop: "lantern" };
let HEAD = null; try { HEAD = (await import("./rose-head.mjs")).roseHead; } catch { /* R1 not there yet */ }
export function person(pose, st, h = {}) {
  const b = roseBody(pose, st), a = b.at.headAt; let H = { back: "", front: `<ellipse cx="${a.x}" cy="${a.y}" rx="${a.k * 0.36}" ry="${a.k * 0.5}" fill="#888" stroke="#111" stroke-width="4" transform="rotate(${a.roll ?? 0} ${a.x} ${a.y})"/>` };
  if (!HEAD && h.hair !== 0) { const q = hair(h.mode ?? "hang", { stage: st.stage ?? 2, yaw: 0, roll: 0, t: 0, ...a, ...h }); H = { back: q.back, front: q.cap + H.front + q.front + q.strand }; }
  if (HEAD) H = HEAD({ stage: st.stage ?? 2, yaw: 0, t: st.t ?? 0, ...a, ...h });
  return { svg: H.back + b.back + b.front + H.front + b.hands, body: b, bytes: (b.back + b.front + b.hands).length };
}
export const frame = (inner, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.box ?? "0 0 1080 1920"}">${UG.defs()}<rect x="-500" y="-500" width="3000" height="4000" fill="${o.bg ?? "#16244a"}"/>${inner}</svg>`;
let TOM = null; try { TOM = (await import("./ug-heads.mjs")).tomHead; } catch { /* a grey stand-in */ }
const tom = (V, o = {}) => { if (TOM) try { const h = TOM({ ...V, t: 0, ...o }); return h.back + h.front; } catch { /* stand-in */ } return `<g transform="translate(${V.x} ${V.y}) rotate(${V.roll ?? 0}) scale(${V.k})"><path d="M-.36 -.1C-.36 -.42 -.1 -.5 .06 -.5C.24 -.48 .3 -.3 .3 -.14L.4 .1L.32 .14L.35 .26L.31 .33L.2 .5L-.02 .42L-.1 .9L-.5 .9L-.34 .3Z" fill="#8d8f9c" stroke="#14101f" stroke-width=".02"/></g>`; };
// cells: [pose, st, head, { mood, bg, under: svg }] -> one svg of small frames
function sheet(name, cells, cols, w, h, out) {
  UG.resetIds(); let s = "", mx = 0; const rows = Math.ceil(cells.length / cols);
  cells.forEach(([pose, st, hd, o = {}], i) => { UG.mood(o.mood ?? MOOD[pose] ?? "cold"); const p = person(pose, st, hd ?? {}); mx = Math.max(mx, p.bytes); s += `<svg x="${(i % cols) * w}" y="${Math.floor(i / cols) * h}" width="${w - 4}" height="${h - 4}" viewBox="${o.box ?? "0 0 1080 1920"}">${i ? "" : UG.defs()}<rect x="-600" y="-600" width="3000" height="4000" fill="${o.bg ?? "#1b2a55"}"/>${o.under ?? ""}${p.svg}${o.over ?? ""}</svg>`; });
  fs.writeFileSync(`${out}/s-${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * w} ${rows * h}">${s}</svg>`); console.log(name, cols * w, rows * h, "max body bytes", mx);
}
const U = (n) => Array.from({ length: n }, (_, i) => i / (n - 1)), V = UP.VIEWS, S3 = { stage: 3 }, moon = (n) => { const m = V[n].at.moon; return `<circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="#dfe6cf"/>`; }, cur = { hair: { mode: "curtains" }, expr: "monster" }, quilt = (y) => `<path d="M-90 ${y + 60}Q300 ${y - 20} 640 ${y + 20}T1200 ${y + 40}V2000H-90Z" fill="#4a2f58" stroke="#14101f" stroke-width="9"/>`;
const SHEETS = {
  bodies: () => [[["grave", { stage: 1, reach: 1 }, { ...V.SIDE.at.r, x: 761, y: 1150, expr: "hurtSmile", hair: { mode: "lie" } }, { under: moon("SIDE") }], ["kiss", { stage: 2, out: 1, hand: 0.3 }, { expr: "hungry" }], ["inEarth", { stage: 1 }, { expr: "calm" }, { bg: "#3a2030" }], ["asleep", { stage: 2 }, { shut: 1, expr: "asleepSmile", hair: { mode: "sun" } }, { bg: "#3a2030" }], ["coatBust", { coat: 1, swallow: 0.5 }, { expr: "hungry", strand: 1 }], ["backBust", {}, {}], ["beamStand", { lit: 1 }, { expr: "hungry" }], ["small", {}, {}],
    ["low", { ...S3, v: 0.6 }, cur, { under: moon("LOW") }], ["hook", { ...S3 }, { expr: "monster" }, { under: moon("CRAWL") }], ["garden", { ...S3, k: 95, x: 540, y: 790 }, { expr: "monster" }, { box: "340 500 420 747" }], ["bedBack", { ...S3, lit: 1 }, {}, { over: quilt(1290) }], ["bedTurn", { ...S3, u: 1 }, { expr: "sad" }, { over: quilt(1290) }], ["bedReach", S3, { expr: "tender" }, { over: quilt(1290) }], ["bend", { ...S3, v: 0.7 }, { expr: "tender" }, { over: quilt(1560) }], ["bedTop", S3, { expr: "calm", hair: { mode: "pillow" } }, { under: quilt(1010) }]], 8, 150, 267],
  bodies1: () => [SHEETS.bodies()[0].slice(0, 8), 4, 300, 533], bodies2: () => [SHEETS.bodies()[0].slice(8), 4, 300, 533],
  low: () => [U(8).map((v) => ["low", { ...S3, v, t: v * 1.6 }, cur, { under: moon("LOW") }]), 4, 300, 533],
  pull: () => [U(12).map((v) => ["hook", { ...S3, pull: v, t: v * 1.2 }, { expr: "monster" }, { under: moon("CRAWL"), box: "440 480 640 1140" }]), 6, 200, 356],
  kiss: () => [[[1, 0, 0], [1, 0, 0.5], [1, 0, 1], [2, 0.5, 0.35], [2, 0.5, 0.7], [2, 0.5, 1], [2, 1, 0], [2, 1, 0.6], [2, 1, 1]].map(([stage, out, hand]) => ["kiss", { stage, out, hand }, { expr: stage === 1 ? "serious" : "hungry", strand: 1, ...(out ? {} : { hair: { mode: "lie" } }) }, { mood: stage === 1 ? "tender" : "cold", under: tom(V.KISS.at.t) }]), 9, 133, 237],
  turn: () => [U(12).map((u) => ["bedTurn", { ...S3, u, lit: 1 - u, t: u * 1.1 }, { expr: "sad" }, { over: quilt(1290) }]), 6, 200, 356],
  coat: () => [[...U(6).map((coat) => ["coatBust", { coat }, { expr: "hungry" }]), ...U(6).map((swallow) => ["coatBust", { swallow }, { expr: "hungry" }])], 6, 200, 356],
  reach: () => [[...U(6).map((reach) => ["grave", { stage: 1, reach }, { ...V.SIDE.at.r, x: 761, y: 1150, expr: "hurtSmile", hair: { mode: "lie" } }, { under: tom(V.SIDE.at.t) }]), ...U(6).map((v) => ["bend", { ...S3, v }, { expr: "tender" }, { over: quilt(1560) }])], 6, 200, 356],
};
// a board for the gate: every pose moves for 2 s.  node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/rose-body-proof.mjs
const cl = UG.clamp, ACTS = [["R1", "grave", (t) => ({ stage: 1, reach: 0.55 + 0.45 * cl(t / 0.3) })], ["R4", "grave", () => ({ stage: 1, reach: 1 })], ["R6", "kiss", (t) => ({ stage: 1, out: 0, hand: cl((t - 0.45) / 0.3) })], ["R9A", "kiss", (t) => ({ out: 0.5, hand: cl((t - 0.8) / 0.6) })], ["R9B", "kiss", (t) => ({ out: 1, hand: cl((t - 0.7) / 1.2) })], ["R5", "inEarth", () => ({ stage: 1 })], ["R15", "asleep", () => ({})],
  ["R10", "coatBust", (t) => ({ coat: cl(t / 0.6), swallow: cl((t - 1.2) / 0.6) })], ["R11", "backBust", () => ({})], ["R12", "beamStand", (t) => ({ lit: cl(t) })], ["R13", "small", () => ({})], ["R18A", "low", (t) => ({ ...S3, v: cl(t / 1.8) })], ["R18B", "hook", (t) => ({ ...S3, pull: cl(t / 1.8) })], ["R20", "garden", () => ({ ...S3, k: 95, x: 540, y: 790 })],
  ["R22", "bedBack", () => S3], ["R23", "bedTurn", (t) => ({ ...S3, u: cl((t - 0.1) / 1.1) })], ["R24A", "bedReach", (t) => ({ ...S3, hand: cl(t / 0.8) })], ["R24C", "bend", (t) => ({ ...S3, v: cl(t / 0.8) })], ["R25", "bedTop", () => S3]];
export const TIMELINE = ACTS.map(([id], i) => ({ id, at: i * 2, t0: i * 2, t1: i * 2 + 2, start: i * 2, end: i * 2 + 2, dur: 2, scene: id })), DURATION = ACTS.length * 2;
export function draw(t) { UG.resetIds(); const i = Math.min(ACTS.length - 1, Math.floor(t / 2)), [, pose, f] = ACTS[i], u = t - i * 2; UG.mood(MOOD[pose] ?? "cold"); return frame(person(pose, { ...f(u), t: u }).svg); }
if (process.argv[1].endsWith("rose-body-proof.mjs")) {
  const [, , what, out = "."] = process.argv;
  if (what.startsWith("sheet:")) { const q = what.slice(6), [c, cols, w, h] = SHEETS[q](); sheet(q, c, cols, w, h, out); }
  else { const st = JSON.parse(process.argv[4] ?? "{}"), hd = JSON.parse(process.argv[5] ?? "{}"); UG.resetIds(); UG.mood(st.mood ?? MOOD[what] ?? "cold"); const p = person(what, st, hd); fs.writeFileSync(`${out}/${what}${st.tag ?? ""}.svg`, frame(p.svg, { box: st.box, bg: st.bg })); console.log(what, p.bytes, "holes", p.body.holes.length); }
}
