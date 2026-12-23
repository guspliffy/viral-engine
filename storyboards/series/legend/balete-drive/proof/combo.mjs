// Only in the mirror: THE FRAMES PUT TOGETHER (design check, 23 Dec 2026): set + people + creature + light, one function per framing. The scene writers start from this file.
// ============================== USAGE ==============================
//   import * as CB from "./combo.mjs";     const svg = CB.wrap(CB.frontIn({ t, ... }), seed)
//   Every framing: f(s) -> inner svg (1080 x 1920), s = a plain state object: t (seconds of the shot) + the fields in its first line. It starts the frame itself (ids, mood). Pure in s.
//   open(mood) = resets every id counter + mood: once per frame, FIRST.     wrap(inner, seed) = <svg> with defs, grade, vignette, grain.
//   s.cam = [zoom, [px, py], [dx, dy], roll] (BP.cam): wraps ALL layers together.     s.drive 0..1 = the taxi shakes: people and glass get it by R.wrap (plan numbers), never twice.
//   s.him / s.her / s.girl / s.woman = fields handed on to driver() / ladyGlass(...).head / girlBody() / womanBody().
//   node combo.mjs <a|b|c|name,name> [tag] [--keys]     -> sheets (a, b = the 16 frames, c = more) in the project's sheets folder; prints KB and mean luminance
// ===================================================================
import { createRequire } from "node:module"; import { fileURLToPath } from "node:url"; import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import * as BD from "../../../../../tools/svg2d/lib/legend-bd-look.mjs";
import * as BP from "../../../../../tools/svg2d/lib/legend-bd-plan.mjs";
import * as BT from "../../../../../tools/svg2d/lib/legend-bd-taxi.mjs";
import * as SX from "../../../../../tools/svg2d/lib/legend-bd-props.mjs";
import * as OUT from "../../../../../tools/svg2d/lib/legend-bd-out.mjs";
import * as PH from "../../../../../tools/svg2d/lib/legend-bd-phone.mjs";
import * as DR from "../../../../../tools/svg2d/lib/folklore/cast/bd-driver.mjs";
import * as LD from "../../../../../tools/svg2d/lib/folklore/cast/bd-lady.mjs";
import { ladyGlass, roundRect } from "../../../../../tools/svg2d/lib/folklore/cast/bd-lady-glass.mjs";
import { womanBody } from "../../../../../tools/svg2d/lib/folklore/cast/bd-women.mjs";
import { resetIds as resetStock } from "../../../../../tools/svg2d/lib/folklore/stock/draw.mjs";
const { M, E } = BD, V = BP.VIEWS, G = (tr, s) => `<g transform="${tr}">${s}</g>`;
export function open(mood) { BD.resetIds(); DR.resetIds(); resetStock(); BD.mood(mood); }
export const wrap = (inner, seed = 1) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1080 1920" width="1080" height="1920">${BD.defs()}<rect width="1080" height="1920" fill="${BD.INK}"/>${inner}${BD.grade()}${BD.vignette()}${BD.grain(seed)}</svg>`;
const shot = (s, inner) => (s.cam ? G(BP.cam(...s.cam), inner) : inner);
// the glass of a taxi view without its shake (R.wrap puts it back together with whoever is in it)
const calm = (pts, s) => { const r = BP.road(s.t, s.drive ?? 0); return pts.map(([x, y]) => [x - r.x, y - r.y]); };
const inGlass = (R, pts, s, o) => R.wrap(ladyGlass("mirror", { outline: calm(pts, s), clear: true, t: s.t, light: s.light ?? 1, ...o }).svg);
const clipTo = (pts, svg) => { const id = BD.uid("cb"); return `<clipPath id="${id}"><path d="${SX.po(pts)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
const man = (d) => d.back + d.body + d.front;

// ================================================================= INSIDE
// FRONT_IN (1, 11, 12, 20, 31).  mirror "open" | "towel" | "empty", light 0..1 (her eye), who "lady" | "both" (31), driver false (31: he and she in the mirror, the beam starts at her eye there), pressed 0..1 (12), taxi: more fields of inside() (towelU, towelSince, towelOff, warm, lamp ...)
export function frontIn(s) {
  open(s.mood ?? "night"); const light = s.light ?? 1, open_ = (s.mirror ?? "open") === "open", here = s.driver !== false;
  const two = s.who === "both", lady = two ? { x: 398, y: 482, k: 384, ...s.her } : { ...V.FRONT_IN.heads.lady, ...s.her };
  const R = BT.inside("FRONT_IN", s.t, { eye: two ? [lady.x - 0.283 * lady.k, lady.y - 0.075 * lady.k] : undefined, drive: s.drive ?? 1, mirror: s.mirror, driver: s.driver, beam: open_ ? light : 0, steer: s.steer, ...s.taxi });
  let her = "";
  if (open_) {
    const o = { head: lady };
    if (two) { const at = { x: 742, y: 486, k: 262 }, g = DR.driver("bust", { ...at, yaw: -4, t: s.t, expr: "grey", grey: 1, towel: "none", ride: 0, belt: 0 }); Object.assign(o, { pose: "beside", him: { at, back: man(g), front: "" } }); }
    her = inGlass(R, R.glass.mirror, s, o);
  }
  const d = here ? DR.driver("wheel", { t: s.t, expr: "eyesUp", sweat: 0.8, pressed: s.pressed, steer: s.steer, towel: s.mirror === "towel" || s.mirror === "empty" ? "none" : "neck", ...s.him }) : null;
  return shot(s, R.back + her + R.mid + (d ? R.wrap(man(d)) : "") + R.front + (d ? R.wrap(d.hands) : "") + R.light);
}
// FACE (2).  her.yaw = the mask turns to the back of his head
export function face(s) {
  open(s.mood ?? "night"); const R = BT.inside("FACE", s.t, { drive: s.drive ?? 1, beam: s.light ?? 1, ...s.taxi });
  const d = DR.driver("bust", { ...V.FACE.heads.driver, t: s.t, expr: "forced", sweat: 1, belt: 1, ...s.him });
  return shot(s, R.back + inGlass(R, R.glass.mirror, s, { head: { ...V.FACE.heads.lady, ...s.her } }) + R.mid + R.wrap(man(d)) + R.front + R.wrap(d.hands) + R.light);
}
// OUT (4, 7, 18).  street "OUT_FLOOD" | "OUT_TURN" | "OUT_ROAD" | "OUT_TREE", world = fields of outside() (turn, flash, near ...), steer, mirror "open" | "towel"
export function out(s) {
  const view = s.street ?? "OUT_ROAD"; open(s.mood ?? OUT.MOOD[view]); const W = OUT.outside(view, s.t, { ...s.world });
  const R = BT.inside("OUT", s.t, { drive: s.drive ?? 1, mirror: s.mirror, steer: s.steer, flash: s.world?.flash, ...s.taxi }), towel = s.mirror === "towel";
  const w = V.OUT.wheel, d = DR.driver("handsPast", { t: s.t, grip: 1, hands: [R0(R, s, "handL"), R0(R, s, "handR")], ...s.him });
  return shot(s, W.back + W.mid + W.light + R.back + (towel ? "" : inGlass(R, R.glass.mirror, s, { head: { ...V.OUT.heads.lady, ...s.her } })) + R.mid + R.front + R.wrap(d.back + d.body + d.front + d.hands) + R.light);
}
const R0 = (R, s, name) => { const p = R.at(name), r = BP.road(s.t, s.drive ?? 1); return [p.x - r.x, p.y - r.y]; };
// SEAT (5): the cake; she is upside down in the lid.  taxi { crown false }
export function seat(s) {
  open(s.mood ?? "hope"); const R = BT.inside("SEAT", s.t, { drive: s.drive ?? 1, ...s.taxi }), q = ladyGlass("lid", { outline: calm(R.glass.lid, s), clear: true, t: s.t, light: s.light ?? 1, head: { ...V.SEAT.heads.lady, ...s.her } });
  return shot(s, R.back + R.wrap(q.svg) + R.mid + R.front + R.light);
}
// PROFILE (6, 16).  mic 0..1 (6), headYaw (16: 0 -> -42), look, press 0..1 = the plastic behind him sinks
export function profile(s) {
  open(s.mood ?? "night"); const R = BT.inside("PROFILE", s.t, { drive: s.drive ?? 1, pressSeat: s.press ?? 0, ...s.taxi });
  const d = DR.driver("profile", { t: s.t, mic: s.mic ?? 0, expr: s.mic ? "whisper" : "dread", look: s.look, headYaw: s.headYaw, sweat: 0.8, ...s.him }), c = R.at("micCord");
  return shot(s, R.back + R.mid + R.wrap(man(d)) + R.front + R.wrap((s.mic ? SX.mic(d.at.grip[0], d.at.grip[1], d.at.gripAng + 90, { lit: 1, k: 1.7, t: s.t, cordTo: [c.x, c.y] }) : "") + d.hands) + R.light);
}
// MIRROR (9, 10, 24).  what "seat" (she sits in the middle) | "behind" (behind his headrest) | "eye" (10) | "past" (24: away 0..1, u 0..1 = the small figure lifts her hand)
const REST = { x0: 250, x1: 830, y: 985 };
export function mirror(s) {
  const past = s.what === "past"; open(s.mood ?? (past ? "past" : "night"));
  const W = OUT.outside(past ? "RACE_BEAM" : "OUT_ROAD", s.t, { ...s.world }), R = BT.inside("MIRROR", s.t, { drive: s.drive ?? 1, reflect: past ? false : undefined, old: past, ...s.taxi }), g = R.glass.mirror; let her;
  if (past) { const B = OUT.outside("PAST_BEHIND", s.t, { away: s.away ?? 0 }), f = B.at("figure"); her = clipTo(g, B.back + womanBody("road", { x: f.x, y: f.y - 1.1 * f.k, k: f.k, t: s.t, u: s.u ?? 1, expr: "sad", ...s.woman }).svg + B.mid + B.front + B.light); }
  else if (s.what === "eye") her = clipTo(g, `<rect width="1080" height="1920" fill="${M.gap}"/>` + LD.ladyEye({ x: 540, y: 872, r: 430, light: s.light ?? 1, t: s.t, near: 1, k: 1500 }));
  else if (s.what === "behind") { const o = { x: 540, y: 800, k: 600, t: s.t, ...s.her }, h = LD.ladyHead({ ...o, light: s.light ?? 1, near: 1 }), b = LD.ladyBody("behind", { ...o, rest: REST }); her = clipTo(g, R.wrap(h.back + b.back + b.front + h.front + headrest(REST) + b.hands + h.light)); }
  else her = inGlass(R, g, s, { head: { ...V.MIRROR.heads.lady, ...s.her } });
  const d = past ? DR.driver("handsPast", { t: s.t, grip: 1, hands: V.MIRROR.handsPast.map((p) => [p.x, p.y]) }) : null;
  return shot(s, W.back + W.mid + W.light + R.back + her + R.mid + R.front + (d ? R.wrap(man(d) + d.hands) : "") + R.light);
}
// his own headrest, as the mirror shows it: teal vinyl under plastic, the top edge at r.y
export function headrest(r) { const b = [r.x0, r.y - 14, r.x1, r.y + 330], p = SX.rp(SX.box(...b), 70); return SX.T(p, M.seat, 8) + SX.vinyl(p, b, { seed: 7, extra: "" }) + SX.film(b, { seed: 3 }); }
// PHONE (13-17, 30).  phone = fields of phone() (state, lit, girl, small ...); small null = no small picture
export function phone(s) {
  open(s.mood ?? "hope"); const W = OUT.outside("OUT_ROAD", s.t, { ...s.world }), R = BT.inside("PHONE", s.t, { drive: s.drive ?? 1, mirror: "towel", warm: s.phone?.lit ?? 1, ...s.taxi });
  const p = PH.phone(s.t, { state: "call", ...s.phone, small: s.phone?.small === null ? null : { driver: himSmall(s, s.phone?.small?.him), ...s.phone?.small } });
  return shot(s, W.back + W.mid + W.light + R.back + R.mid + R.wrap(p.back + p.front) + R.front + R.wrap(p.spill) + R.light);
}
const himSmall = (s, o) => (p) => { const d = DR.driver("bust", { ...p, t: s.t, towel: "none", expr: "smileDies", ...o }); return man(d) + d.hands; };
// SMALL (14b, 15b, 17b): the small picture alone.  true 0 = the young woman, 1 = the mask (glassSwap), woman = womanBody fields (u = her hand comes up, expr), him
export function small(s) {
  open(s.mood ?? "wrong"); const lady = (p) => { const o = { ...p, t: s.t, light: s.light ?? 1, near: 1, ...s.her }, b = LD.ladyBody("seat", { ...o, edge: 1700 }), h = LD.ladyHead(o); return h.back + b.back + b.front + h.front + h.light; };
  return shot(s, PH.smallPicture(s.t, { frame: "full", driver: himSmall(s, { expr: "afraid", ...s.him }), lady, true: s.true ?? 0, womanOpts: s.woman, drive: s.drive ?? 1 }).svg);
}
// REAR (19).  door 0..1, press 1 -> 0; he is only ear, jaw and neck at the right edge
export function rear(s) {
  open(s.mood ?? "night"); const R = BT.inside("REAR", s.t, { drive: 0, mirror: "towel", door: s.door ?? 0, pressSeat: s.press ?? 0, ...s.taxi });
  const d = DR.driver("rear", { t: s.t, expr: "dread", dark: 0.55, towel: "none", ...s.him });
  return shot(s, R.back + R.mid + man(d) + R.front + d.hands + R.light);
}
// ================================================================= OUTSIDE
// NOSE (3, 21).  world = { way, rain, car: { dent, right, lightR ... } }, light = her eye in the small mirror; mirror "open" | "towel" | "empty"; driver false
export function nose(s) {
  open(s.mood ?? OUT.MOOD.NOSE); const W = OUT.outside("NOSE", s.t, { ...s.world }), h = W.at("head"), m = W.at("mirror"), w = m.w / 2, e = w * 0.34;
  const d = s.driver === false ? null : DR.driver("bust", { x: h.x, y: h.y, k: h.k, t: s.t, expr: "forced", ride: 0, ...s.him });
  const q = ladyGlass("mirror", { rect: { x0: m.x - w, x1: m.x + w, y0: m.y - e, y1: m.y + e }, r: 12, t: s.t, light: s.light ?? 1, rain: false, sheen: 0.1 });
  const mir = `<path d="${SX.po(roundRect({ x0: m.x - w - 7, x1: m.x + w + 7, y0: m.y - e - 7, y1: m.y + e + 7 }, 16))}" fill="${M.dash}" stroke="${E.ink}" stroke-width="4"/>` + ((s.mirror ?? "open") === "open" ? q.svg : "");
  return shot(s, W.back + W.clip((d ? man(d) : "") + mir) + W.mid + W.front + W.light);
}
// SHOE (22).  world { beam }, him { expr, look }
export function shoe(s) {
  open(s.mood ?? OUT.MOOD.SHOE); const W = OUT.outside("SHOE", s.t, { beam: 1, ...s.world }), h = W.at("head"), c = W.at("dentHand");
  const d = DR.driver("stand", { x: h.x, y: h.y, k: h.k, dent: [c.x, c.y], yaw: -30, headPitch: 24, t: s.t, expr: "knows", wet: 0.6, ...s.him });
  return shot(s, W.back + man(d) + d.hands + W.mid + W.front + W.light);
}
// REVEAL (25).  part 0..1 the roots open, light 0..1 her eye comes on
export function reveal(s) {
  open(s.mood ?? OUT.MOOD.REVEAL); const li = s.light ?? 1, W = OUT.outside("REVEAL", s.t, { part: s.part ?? 1, glow: li, ...s.world }), e = V.REVEAL.eye;
  const h = LD.rootHand("reveal", { x: e.x, y: e.y, k: V.REVEAL.heads.lady.k, light: li, u: s.part ?? 1, t: s.t, beam: { to: [430, 1080], w: 330, a: 0.34 }, ...s.her });
  const d = DR.driver("bust", { ...V.REVEAL.heads.driver, t: s.t, expr: "guilt", wet: 1, towel: "none", ride: 0, lit: "right", rim: E.rimWarm, ...s.him });
  return shot(s, W.back + h.svg + W.mid + man(d) + d.hands + W.front + (h.light ?? "") + W.light);
}
// POV (26).  u 0..1 = root fingers creep in from the left edge
export function pov(s) {
  open(s.mood ?? OUT.MOOD.POV); const W = OUT.outside("POV", s.t, { ...s.world }), c = W.at("cake"), f = W.at("phone"), p = PH.phone(s.t, { state: "frozen", frozenAt: 0, girl: { pose: "wave", u: 1, expr: "sad" }, small: null });
  return shot(s, W.back + SX.cakeSmall(c.x, c.y, c.w, { warm: 1 }) + G(`translate(${f.x} ${f.y}) scale(${f.s}) translate(-541 -1154)`, p.back + p.front) + W.mid + W.front + LD.rootHand("creepIn", { ...V.POV.fingers, k: 420, u: s.u ?? 1, t: s.t }).svg + W.light);
}
// HAND (28).  u 0..1 she lifts her root hand, give 0..1 he lays his hand in it, close 0..1 the root fingers close round it, step 0..1
export function hand(s) {
  open(s.mood ?? OUT.MOOD.HAND); const W = OUT.outside("HAND", s.t, { ...s.world }), H = V.HAND, r = H.reach;
  const w = womanBody("stand", { ...H.heads.woman, t: s.t, u: s.u ?? 1, expr: "pleads", ...s.woman }), a = w.at.sleeve;
  const d = DR.driver("behind", { ...H.heads.driver, t: s.t, expr: "sorry", give: s.give ?? 1, step: s.step ?? 1, wet: 0.7, reach: [r.x, r.y], ...s.him });
  const g = LD.rootHand("give", { from: a.p, to: [r.x, r.y], k: 210, u: s.close ?? 1, t: s.t });
  return shot(s, W.back + g.arm + w.svg + W.mid + man(d) + d.hands + g.hand + W.front + W.light);
}
// DOOR (29).  world { car: { backDoor 1 -> 0 } }: nobody
export function door(s) { open(s.mood ?? OUT.MOOD.DOOR); const W = OUT.outside("DOOR", s.t, { ...s.world }); return shot(s, W.back + W.mid + W.front + W.light); }

// ================================================================= THE SHEETS
export const FRAMES = {
  F01: ["1 FRONT_IN", () => frontIn({ t: 1 })], F02: ["2 FACE", () => face({ t: 1.4, him: { look: [0, 0.1] }, her: { yaw: 14 } })], F03: ["3 NOSE", () => nose({ t: 1 })], F04: ["4 OUT", () => out({ t: 1.2, mood: "night", street: "OUT_ROAD" })],
  F05: ["5 SEAT", () => seat({ t: 1 })], F06: ["6 PROFILE", () => profile({ t: 1, mic: 1, him: { talk: 0.5 } })], F09: ["9 MIRROR behind", () => mirror({ t: 1, what: "behind" })], F10: ["10 MIRROR eye", () => mirror({ t: 1, what: "eye" })],
  F12: ["12 FRONT_IN towel", () => frontIn({ t: 1, mirror: "towel", pressed: 1, him: { expr: "relief" } })], F14: ["14 PHONE", () => phone({ t: 2.1, mood: "wrong", phone: { girl: { pose: "bed", expr: "curious" }, small: { womanOpts: { expr: "sad" } } } })],
  F15: ["15 SMALL mask", () => small({ t: 1, true: 1 })], F19: ["19 REAR", () => rear({ t: 1, door: 0.8, press: 0.5 })], F22: ["22 SHOE", () => shoe({ t: 1.3 })], F25: ["25 REVEAL", () => reveal({ t: 1 })], F28: ["28 HAND", () => hand({ t: 1.1 })],
  F31: ["31 FRONT_IN", () => frontIn({ t: 1, drive: 0, driver: false, who: "both" })],
  F29: ["29 DOOR", () => door({ t: 1, world: { car: { backDoor: 0.8 } } })],
  H0: ["28 give 0", () => hand({ t: 1, give: 0, close: 0, step: 0 })], H5: ["28 give .55", () => hand({ t: 1, give: 0.55, close: 0, step: 0.5 })], H8: ["28 give .8", () => hand({ t: 1, give: 0.8, close: 0, step: 1 })],
  F09a: ["9 MIRROR seat", () => mirror({ t: 0.6, what: "seat" })], F14b: ["14b SMALL", () => small({ t: 1, woman: { expr: "sad" } })], F15b: ["15b wave", () => small({ t: 1.2, woman: { u: 1, expr: "waveKind" } })], F15c: ["15 PHONE wave", () => phone({ t: 1.2, mood: "wrong", phone: { girl: { pose: "wave", u: 1, expr: "delighted" }, small: { womanOpts: { u: 1, expr: "waveKind" } } } })], F16: ["16 PROFILE", () => profile({ t: 1, press: 1, headYaw: -14, look: [-1, 0] })],
  F18: ["18 OUT_TREE", () => out({ t: 1, street: "OUT_TREE", world: { near: 0.9, flash: 0.6 }, mirror: "towel" })], F21: ["21 NOSE dent", () => nose({ t: 3, mirror: "empty", him: { expr: "puzzled", towel: "none" }, world: { way: 0, rain: 0.32, car: { right: "dead", lightR: 0, dent: 1 } } })],
  F24: ["24 PAST", () => mirror({ t: 1, what: "past", away: 0.12 })], F26: ["26 POV", () => pov({ t: 1 })],
};
const SETS = { a: ["F01", "F02", "F03", "F04", "F05", "F06", "F09", "F10"], b: ["F12", "F14", "F15", "F19", "F22", "F25", "F28", "F31"], c: ["F09a", "F14b", "F15b", "F16", "F18", "F21", "F24", "F26"], keys: ["F01", "key-I1-v2", "F14", "key-I5-v1", "F22", "key-I7-v1", "F28", "key-I10-v1", "F31", "key-I9-v2"] };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [which = "a", tag = "v1", cwArg] = process.argv.slice(2), list = SETS[which] ?? which.split(","), ROOT = fileURLToPath(new URL("../../../../../", import.meta.url)), DIR = ROOT + "out/bd-combo/", MNT = "/mnt/project-files/videos/folklore-legend/balete-drive/sheets/"; mkdirSync(DIR, { recursive: true });
  const cols = list.length > 8 ? 5 : Math.min(4, list.length), cw = +(cwArg ?? (list.length > 4 ? (cols === 5 ? 232 : 290) : Math.min(640, Math.floor(1194 / cols) - 6))), ch = Math.round(cw * 16 / 9), { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: cw, height: ch } }), cells = [];
  for (const n of list) {
    if (n.startsWith("key")) { cells.push([n, "jpeg", readFileSync(new URL(`../design/ref/${n}.jpg`, import.meta.url)).toString("base64")]); continue; }
    const [label, f] = FRAMES[n], svg = wrap(f()); writeFileSync(DIR + n + ".svg", svg); await p.setViewportSize({ width: cw, height: ch }); await p.setContent(`<body style="margin:0"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" style="width:${cw}px;height:${ch}px;display:block"></body>`); await p.waitForTimeout(150);
    const png = (await p.screenshot()).toString("base64"), l = await p.evaluate(async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement("canvas"); c.width = 54; c.height = 96; const x = c.getContext("2d"); x.drawImage(i, 0, 0, 54, 96); const d = x.getImageData(0, 0, 54, 96).data; let s = 0; for (let j = 0; j < d.length; j += 4) s += d[j] * 0.299 + d[j + 1] * 0.587 + d[j + 2] * 0.114; return Math.round(s / (54 * 96) / 2.55); }, "data:image/png;base64," + png);
    cells.push([`${label}  L${l}`, "png", png]); console.log(label, Math.round(svg.length / 1024) + " KB", "L" + l, /NaN|undefined/.test(svg) ? "NaN/undefined IN SVG" : "");
  }
  const rows = Math.ceil(cells.length / cols), W = cols * (cw + 6), H = rows * (ch + 24); await p.setViewportSize({ width: W, height: H });
  await p.setContent(`<body style="margin:0;background:#222;color:#eee;font:13px sans-serif;display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:0 6px">${cells.map(([l, m, d]) => `<div style="height:${ch + 24}px"><img src="data:image/${m};base64,${d}" style="width:${cw}px;height:${ch}px;display:block">${l}</div>`).join("")}</body>`);
  const jpg = await p.screenshot({ type: "jpeg", quality: 87 }), file = `combo-${which.replace(/,/g, "-")}-${tag}.jpg`; writeFileSync(DIR + file, jpg); try { writeFileSync(MNT + file, jpg); } catch (e) { console.log("no sheets mount", e.message); } console.log(file, W, H); await b.close();
}
