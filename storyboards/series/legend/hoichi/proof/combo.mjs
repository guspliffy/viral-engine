// Hoichi: THE PARTS TOGETHER (C1, design check, 23 Dec 2026). Every view = one clean function of (t, o): real place + real people + light + grade. The composers start from here.
//   node CLIP/proof/combo.mjs [VIEW ...]            -> SHEETS/check-<view>.jpg (675 x 1200) and check-all.jpg (contact sheet of what was drawn); prints svg KB and mean luminance (0-100, sRGB) per view
//   VIEW may carry options: 'BOY.A@{"u":0}'         COMBO_OUT=dir (default SHEETS)    COLS=8 CELL=140 (contact sheet)    KEY=1 puts key-I1 / key-I7 beside SEEN / EAR
//   import { VIEW, frame } from "./combo.mjs";      frame("SEEN", t, o) -> the whole <svg>;   VIEW.SEEN.draw(t, o) -> what stands inside HP.cam()
// SIDES: HP's earL / earR are the PICTURE's left / right. at.earL / at.earR of hoichi() are HIS own: from the front at.earL is the picture's RIGHT ear.
import { createRequire } from "node:module"; import { readFileSync, writeFileSync, mkdirSync } from "node:fs"; import { fileURLToPath } from "node:url";
import * as HO from "../../../../../tools/svg2d/lib/legend-ho-look.mjs";
import * as HP from "../../../../../tools/svg2d/lib/legend-ho-plan.mjs";
import * as PO from "../../../../../tools/svg2d/lib/legend-ho-porch.mjs";
import * as RM from "../../../../../tools/svg2d/lib/legend-ho-room.mjs";
import * as HG from "../../../../../tools/svg2d/lib/legend-ho-graves.mjs";
import * as HW from "../../../../../tools/svg2d/lib/legend-ho-path.mjs";
import { resetIds } from "../../../../../tools/svg2d/lib/folklore/base/figure.mjs";
import { hoichi } from "../../../../../tools/svg2d/lib/folklore/cast/ho-hoichi.mjs";
import { lute } from "../../../../../tools/svg2d/lib/folklore/cast/ho-lute.mjs";
import { boy } from "../../../../../tools/svg2d/lib/folklore/cast/ho-boy.mjs";
import { priest, villager } from "../../../../../tools/svg2d/lib/folklore/cast/ho-priest.mjs";
import * as T from "../../../../../tools/svg2d/lib/folklore/cast/ho-together.mjs";
import { samurai, SAM_SEEN, samStep } from "../../../../../tools/svg2d/lib/folklore/cast/ho-samurai.mjs";
import { glove } from "../../../../../tools/svg2d/lib/folklore/cast/ho-glove.mjs";
import { crab, crabWalk } from "../../../../../tools/svg2d/lib/folklore/cast/ho-crab.mjs";
import * as D from "../../../../../tools/svg2d/lib/folklore/cast/ho-dead.mjs";
import { battle, sink } from "../../../../../tools/svg2d/lib/folklore/cast/ho-battle.mjs";
import { imagined } from "../../../../../tools/svg2d/lib/folklore/cast/ho-imagined.mjs";
import { earsOnSilk } from "../../../../../tools/svg2d/lib/folklore/cast/ho-ears.mjs";
const V = HP.VIEWS, { clamp, lerp } = HO, P3 = (a) => ({ x: a[0], y: a[1], k: a[2], ...(a[3] === undefined ? {} : { yaw: a[3] }) });
const GLASS = { wear: "loin", write: 1 }, RAIN = ["grave", "rain", 0.5], TEMPLE = { kind: "moon", from: [771, 886], a: 1 };
const both = (g) => (g.back ?? "") + (g.front ?? "");
// VEIL: how much the PLACE (never the people) is darkened, so that a night picture lands at 22-32 % mean luminance and the white glass line and the ears stand out. Measured, see design/DESIGN-CHECK.md
export const VEIL = HP.VEIL;
let NOW = 0; export const veil = (a = NOW) => (a ? `<rect x="-90" y="-90" width="1260" height="2100" fill="${HO.E.deep}" opacity="${a}"/>` : "");
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// the warm light of the ears on whoever stands round them (screen: no edge, no disc)
export const warm = ([x, y], r, a) => { const id = HO.uid("wm"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${HO.E.earGlow}" stop-opacity="${a}"/><stop offset=".45" stop-color="${HO.E.earGlow}" stop-opacity="${a * 0.36}"/><stop offset="1" stop-color="${HO.E.earGlow}" stop-opacity="0"/></radialGradient><rect x="-90" y="-90" width="1260" height="2100" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
const onPorch = (view, t, o, outside, people) => { const P = PO.porch(view, t, o ?? {}); return P.back + veil() + outside(P) + (P.mid ?? "") + people(P) + (P.front ?? "") + (P.air ?? ""); };
const none = () => "";
// the low table in front of him that carries the lamp (17B)
const table = (x, y) => { const { M, E } = HO; return `<path d="M${x} ${y - 26}L1200 ${y - 40}V${y + 34}L${x - 34} ${y + 30}Z" fill="${M.wood ?? M.floor}" stroke="${E.ink}" stroke-width="9" stroke-linejoin="round"/><path d="M${x - 34} ${y + 30}L1200 ${y + 34}V${y + 74}H${x - 26}Z" fill="${M.floorD}" stroke="${E.ink}" stroke-width="9" stroke-linejoin="round"/><path d="M${x + 30} ${y + 74}V2000H${x + 86}V${y + 74}Z" fill="${M.floorD}" stroke="${E.ink}" stroke-width="9"/><path d="M${x + 40} ${y + 4}L1200 ${y - 4}" stroke="${M.floorD}" stroke-width="4" opacity=".6"/>`; };
export const VIEW = {
  // ---------------------------------------------------------------- the porch at night
  SEEN: { mood: ["night"], at: [540, 985], draw(t, o = {}) {      // 1. back of the samurai, Hoichi, his glove. reach 0..1: the finger tips come to the ear, they never touch it
    const s = samurai("SEEN", { ...SAM_SEEN, t, armR: { to: [lerp(372, 402, o.reach ?? 0), lerp(972, 992, o.reach ?? 0)], ang: 34, size: 1.12, glow: 0.45, ...(o.arm ?? {}) }, light: { kind: "lamp", from: V.SEEN.lamp, a: 0.6 }, turn: o.turn ?? 0, floorY: V.SEEN.floorY, crabs: { off: [3, 4, 5, 6] }, ...(o.sam ?? {}) }), h = hoichi("kneel", { ...P3(V.SEEN.hoichi), t, tilt: 0.2, ...GLASS, ears: { glow: o.glow ?? 0.8 }, head: { expr: "held" }, ...(o.hoichi ?? {}) }), L = lute({ x: 830, y: V.SEEN.lute[1], len: 440, ang: -42, squash: 0.8, t, light: { from: V.SEEN.lamp } });
    return onPorch("SEEN", t, o.place, none, () => both(s) + L.svg + h.svg + s.hands); } },
  FACE: { mood: ["night"], at: [540, 960], draw(t, o = {}) {      // 27: under, his head, over. one / two 0..1 = the way of the first (picture right) and the second glove: 0 out of the picture, .3 there, .3-.55 it closes, .55-.65 holds, 1 gone with the ear
    const way = (u) => ({ here: u > 0 && u < 1, close: lerp(0.05, 0.45, sm(0.3, 0.55, u)) + 0.3 * sm(0.66, 0.9, u), out: 560 * (1 - sm(0, 0.3, u)) + 640 * sm(0.65, 1, u), dn: 60 * (1 - sm(0, 0.3, u)) + 150 * sm(0.65, 1, u), has: u >= 0.65, off: lerp(178, 112, sm(0.3, 0.55, u)) }), a = way(o.one ?? 0.6), b = way(o.two ?? 0), gone = { L: (o.one ?? 0.6) >= 0.65 ? 0 : 1, R: (o.two ?? 0) >= 0.65 ? 0 : 1 };
    const H = (ears) => hoichi("kneel", { ...P3(V.FACE.hoichi), t, ...GLASS, ears: { glow: 1, ...ears }, head: { expr: "shutTight", tear: 0.6, oneTear: true }, ...(o.hoichi ?? {}) }), h = H(gone);   // the ear that goes away is his own ear, moved: no jump
    const hand = (w, e, d) => { if (!w.here) return { under: "", over: "" }; const p = [e[0] + d * (w.off + w.out), e[1] + w.dn], g = glove("cup", { gripAt: p, ang: d > 0 ? 205 : -25, side: -d, k: 430, close: w.close, glow: 0.7, t, from: [p[0] + d * 400, p[1] + 260], owner: d > 0 ? "samurai.L" : "samurai.R" }), q = w.has ? `<g transform="translate(${d * w.out} ${w.dn})">${H(d > 0 ? { L: 1, R: 0 } : { L: 0, R: 1 }).ears}</g>` : null; return { under: g.under + (q ?? ""), over: g.over }; };
    const eL = h.at.earL, eR = h.at.earR, A = hand(a, eL, 1), B = hand(b, eR, -1); return onPorch("FACE", t, o.place, none, () => A.under + B.under + h.svg + A.over + B.over); } },
  EMPTY: { mood: ["night"], at: [540, 1004], draw(t, o = {}) {    // 3: what HE sees: everything swims, two warm ears hang in the air. ears 0..1
    const h = hoichi("kneel", { ...P3(V.SEEN.hoichi), t, tilt: 0.2, ...GLASS, ears: { glow: 1 }, head: { expr: "held" } }), L = lute({ x: 830, y: V.SEEN.lute[1], len: 440, ang: -42, squash: 0.8, t, light: { from: V.SEEN.lamp } }), P = PO.porch("EMPTY", t, o.place ?? {}), a = o.ears ?? 1;
    return PO.underWater(P.back + veil() + (P.mid ?? "") + L.svg + (a > 0 ? `<g opacity="${a}">${h.ears}</g>` : "") + (P.front ?? "") + (P.air ?? ""), t, { roll: o.roll ?? 0 }); } },
  BESIDE: { mood: ["night"], at: [470, 1090], draw(t, o = {}) {   // 4: the drowned face comes down beside the ear. down 0..1
    const q = V.BESIDE, d = o.down ?? 1, s = samurai("BEND", { x: q.sam[0] + 90 * (1 - d), y: q.sam[1] - 620 * (1 - d), k: q.sam[2], yaw: -52, deep: 1, t, floorY: 3200, armL: null, crabs: { off: [1, 2, 4, 5, 6, 7] }, light: { kind: "lamp", from: q.ear, a: 0.55 }, head: { yaw: q.sam[3], pitch: q.sam[4], roll: q.sam[5], expr: "search" }, ...(o.sam ?? {}) }), h = hoichi("kneel", { ...P3(q.hoichi), t, breath: 0, ...GLASS, ears: { glow: 1 }, swallow: o.swallow ?? 0, head: { expr: "held" } });
    return onPorch("BESIDE", t, o.place, none, () => both(s) + s.hands + h.svg); } },
  FAR: { mood: ["night"], at: [790, 900], draw(t, o = {}) {       // 23
    const s = samurai("STAND", { ...P3(V.FAR.sam), t, floorY: V.FAR.samFloor, ...(o.sam ?? {}) }), h = hoichi("kneel", { ...P3(V.FAR.hoichi), t, breath: 0, ...GLASS, head: { expr: "held", pitch: -3 } });
    return onPorch("FAR", t, { lean: -0.7, ...(o.place ?? {}) }, () => both(s) + s.hands, () => h.svg); } },
  "LOOM.A": { mood: ["night"], at: [540, 900], draw(t, o = {}) {  // 24A: he stands outside the door frame, the beam cuts the helmet
    const A = V.LOOM.A, s = samurai("STAND", { ...P3(A.sam), low: 1, t, floorY: 1500, legs: false, bubbles: false, crabs: { off: [1, 2, 4, 5, 6, 7] }, head: { pitch: 30, expr: "speak", talk: 1 }, ...(o.sam ?? {}) }), h = hoichi("kneel", { ...P3(A.hoichi), t, breath: 0, ...GLASS, head: { expr: "held" } });
    return onPorch("LOOM.A", t, { water: { u: o.water ?? 1, stop: A.waterStop } }, () => both(s) + s.hands, () => h.svg); } },
  "LOOM.B": { mood: ["night"], at: [540, 1080], draw(t, o = {}) {  // 24B: the crab with a man's face climbs over his see-through hand. over 0..1, mouth 0..1
    const B = V.LOOM.B, u = o.over ?? 0.5, h = hoichi("kneel", { x: B.hand[0], y: B.hand[1], anchor: "gripR", k: 760, yaw: 0, t, breath: 0, ...GLASS, head: { expr: "held" } }), c = crab({ x: lerp(-190, 1270, u), y: B.hand[1] - 60 - 60 * Math.sin(Math.PI * u), r: B.crabR, rot: lerp(-24, 24, u), t, seed: 3, walk: u * 9, mouth: o.mouth ?? 0.8, claws: 0.5 });
    return onPorch("LOOM.B", t, o.place, none, () => h.svg + c.svg); } },
  "SIDE.B": { mood: ["night"], at: [450, 1150], draw(t, o = {}) { // 26: no glove in the picture: only the head searches
    const B = V.SIDE.B, s = samurai("BEND", { ...P3(B.sam), yaw: -52, t, deep: o.deep ?? 1, floorY: 2080, armL: null, light: { kind: "lamp", from: B.ear, a: 0.5 }, head: { yaw: -48, pitch: 24, roll: 34, expr: "found" }, ...(o.sam ?? {}) }), h = hoichi("kneel", { ...P3(B.hoichi), t, breath: 0, ...GLASS, ears: { glow: 1 }, head: { expr: "held" } });
    return onPorch("SIDE.B", t, o.place, none, () => both(s) + h.svg + s.hands); } },
  "BOY.A": { mood: ["night"], at: [520, 950], draw(t, o = {}) {   // 25B: u 0 = about to shout, 1 = both hands over his mouth
    const u = o.u ?? 1, b = boy("hold", { ...P3(V.BOY.A.boy), t, u, breath: 2.2, head: { expr: u > 0.5 ? "holdIn" : "seeShout", u: 1 }, tears: 0.5 * u });
    return onPorch("BOY.A", t, o.place, none, () => b.svg); } },
  "BOY.B": { mood: ["night"], at: [540, 900], draw(t, o = {}) {   // 29
    const B = V.BOY.B, s = samurai("AWAY", { ...P3(B.sam), t, glow: 1, ...(o.sam ?? {}) }), b = boy("hold", { ...P3(B.boy), t, u: 1, shake: 1, head: { expr: "sob" }, tears: 1 });
    return onPorch("BOY.B", t, { footprints: 1 }, () => both(s) + s.hands, () => b.svg); } },
  LUTE: { mood: ["night"], at: [540, 1020], draw(t, o = {}) {      // 28 from above. tremble, snap 0..1
    const q = V.LUTE.lute, L = lute({ x: q[0], y: q[1], len: q[2], ang: q[3] - 32, t, shadow: 1, strings: { broken: (o.snap ?? 0) >= 1 ? 1 : 0, snap: o.snap ?? 0, tremble: o.tremble ?? 0 } });
    return onPorch("LUTE", t, { drop: o.drop ?? 0.5, ...(o.place ?? {}) }, none, () => L.svg); } },
  // ---------------------------------------------------------------- the warm porch
  "EVE.A": { mood: ["eve"], at: [540, 1000], draw(t, o = {}) {    // 5
    const A = V.EVE.A, s = samurai("STAND", { ...P3(A.sam), t, bubbles: false, crabs: { off: [2, 4, 6, 7] }, head: { pitch: 18 }, ...(o.sam ?? {}) }), h = hoichi("play", { ...P3(A.hoichi), t, strength: 0.6, head: { expr: "play" } });
    return onPorch("EVE.A", t, o.place, () => both(s) + s.hands, () => h.svg); } },
  PAINT: { mood: ["eve"], at: [540, 1000], draw(t, o = {}) {      // 18
    const q = V.PAINT, f = T.paintBoth({ ...P3(q.hoichi), t, hoichi: { write: o.write ?? 0.45 }, priestAt: q.priest, boyAt: q.boy });
    return onPorch("PAINT", t, { pass: { x: 540, y: 1080, u: 0.5 } }, none, () => f.svg); } },
  "TICKLE.A": { mood: ["eve"], at: [580, 940], draw(t, o = {}) {  // 19
    const A = V.TICKLE.A, f = T.tickle({ ...P3(A.hoichi), yaw: -14, t, u: o.u ?? 1, boyAt: A.boy }), p = priest("tie", { ...P3(A.priestFar), t });
    return onPorch("TICKLE.A", t, o.place, () => p.svg, () => f.svg); } },
  // ---------------------------------------------------------------- the room
  "WRIST.A": { mood: ["room"], at: [540, 1010], draw(t, o = {}) { // 17A
    const P = RM.room("WRIST.A", t, {}), f = T.wristWipe({ x: V.WRIST.A.wrist[0], y: V.WRIST.A.wrist[1], t, wipe: o.wipe ?? 1, back: o.back ?? 1 }); return P.back + f.svg + P.front + P.air; } },
  // ---------------------------------------------------------------- the rain porch
  "POUR.B": { mood: ["rain"], at: [540, 960], draw(t, o = {}) {   // 32B
    const h = hoichi("cheek", { ...P3(V.POUR.B.hoichi), x: 400, t, u: 1, bandage: 1, sleeve: "long", lute: { broken: 1, print: o.print ?? 1, place: { c: [0.94, 1.0, 0.05], ax: [0.2, 0.98, 0], n: [-0.5, 0.02, 0.85] } }, armR: { to: [420, 2060], z: 0.4 }, armL: { to: [880, 1380], z: 0.45, hand: "chest", aim: [-0.5, -0.85] }, head: { expr: "numb" } });
    return onPorch("POUR.B", t, o.place, none, () => h.svg); } },
  "BEG.B": { mood: ["rain"], at: [540, 960], draw(t, o = {}) {    // 37
    const B = V.BEG.B, f = T.beg({ ...P3(B.hoichi), t, stroke: o.stroke ?? 0.7, off: o.off ?? 0, boyAt: [760, 1150], hoichi: { sleeve: "long" } });
    return onPorch("BEG.B", t, o.place, none, () => f.svg); } },
  TAKEN: { mood: ["rain"], at: [600, 1100], draw(t, o = {}) {     // 38: glove under, he, glove over. laid 0..1 his hand goes out, close 0..1
    const q = V.TAKEN, c = o.close ?? 0.35, g = glove(c > 0 ? "close" : "open", { x: 945, y: 1245, ang: 186, side: -1, k: 540, close: c, t, from: [1375, 1065] }), h = hoichi("give", { ...P3(q.hoichi), t, u: o.laid ?? 1, bandage: 1, sleeve: "long", lute: { broken: 1, back: 1 }, head: { expr: "joy" }, armR: { to: [g.at.palm[0] - 20, g.at.palm[1] - 20], aim: [0.95, 0.15], u: o.laid ?? 1, via: [-0.3, 0.75, 0.05] } });
    return onPorch("TAKEN", t, o.place, none, () => g.under + h.svg + g.over); } },
  // ---------------------------------------------------------------- the fog and the graves
  FOG: { mood: ["grave"], at: [540, 960], draw(t, o = {}) {       // 7
    const q = V.FOG, tr = samStep(q.sam[2]) * t, P = HW.path("FOG", t, { travel: tr }), H = q.hands, s = samurai("WALK", { ...P3(q.sam), t, floorY: q.feetY, armL: { to: H, hand: "lead", close: 0.6 }, ...(o.sam ?? {}) }), h = hoichi("walk", { ...P3(q.hoichi), t, phase: t / 1.1, lead: "R", armR: { to: s.at.gripL ?? H }, head: { pitch: -10, expr: "run" } });
    const cr = [[120, 1690, 26, 3], [215, 1740, 20, 5], [60, 1610, 16, 8]].map(([x, y, r, sd]) => { const w = crabWalk(t, { seed: sd }); return crab({ x: x + (w.d * r) % 60, y, r, walk: w.walk, t, seed: sd }).svg; }).join("");
    return P.back + veil() + P.mid + s.back + s.front + s.handsUnder + h.svg + s.handsOver + cr + P.front + P.light; } },
  "HALL.A": { mood: ["grave"], at: [540, 960], draw(t, o = {}) {  // 8A: only gold lines on the dark
    const im = imagined(t, { draw: o.draw ?? 1 }), h = hoichi("play", { ...P3(V.HALL.hoichi), t, strength: 0.2 }); return im.svg + h.svg; } },
  "HALL.B": { mood: ["grave"], at: [540, 960], draw(t, o = {}) {  // 8
    const G = HG.graves("HALL", t, {}), im = imagined(t, { tear: o.tear ?? 0.6 }), c = D.court("rows", { t, u: o.sit ?? 0.7, open: im.open }), h = hoichi("play", { ...P3(V.HALL.hoichi), t, strength: 0.2 });
    return G.back + veil() + HG.sorted(G, [{ y: 1200, svg: c.back + c.front }]) + im.svg + h.svg + G.front + G.light; } },
  "TUNE.A": { mood: ["grave"], at: [540, 960], draw(t, o = {}) {  // 9
    const G = HG.graves("TUNE.A", t, {}), c = D.court("ring", { t, closer: o.closer ?? 0.4, turn: o.turn ?? 0 }), h = hoichi("tune", { ...P3(V.TUNE.A.hoichi), t, u: 1, head: { expr: "listen" } });
    return G.back + veil() + HG.sorted(G, [{ y: 1545, svg: c.back }, { y: 1600, svg: h.svg }]) + c.front + G.front + G.light; } },
  "TUNE.B": { mood: ["grave"], at: [540, 960], draw(t, o = {}) {  // 12
    const B = V.TUNE.B, G = HG.graves("TUNE.B", t, {}), c = D.court("bow", { t, u: o.u ?? 0.8, list: [[-20, 474, 84], [204, 466, 84], [652, 474, 84], [876, 466, 84], [1100, 474, 84], [-40, 594, 108], [250, 586, 108], [830, 594, 108], [1120, 586, 108], [40, 760, 142, 22], [225, 735, 132, 14], [800, 730, 134, -14], [990, 760, 144, -24], [40, 1090, 180, 40], [1050, 1060, 178, -42]] }), h = hoichi("press", { ...P3(B.hoichi), t, u: 1, head: { expr: "touched", tear: 0.8 } }), d = D.deadHand("lie", { x: B.hand[0] + 95, y: B.hand[1] + 105, k: 300, ang: 176, side: -1, close: o.close ?? 0.4, t, from: [1160, 1480] });
    return G.back + veil() + G.mid.map((m) => m.svg).join("") + c.back + h.svg + both(d) + c.front + G.front + G.light; } },
  SONG: { mood: ["grave"], at: [540, 1100], draw(t, o = {}) {     // 10: two of the dead look out of the waves, sea water runs from their eyes
    const q = V.SONG.hoichi, G = HG.graves("SONG", t, {}), b = battle(t, { rise: o.rise ?? 1, clear: [q[0], q[1], 420] }), h = hoichi("play", { ...P3(q), t, strength: 1, head: { expr: "play" } }), up = 260 * (1 - (o.rise ?? 1)), dd = V.SONG.dead.map(([x, y, k, yaw, kind], i) => D.deadHead(kind, { x, y: y + up + 9 * Math.sin(t * 1.2 + i * 2), k, yaw, pitch: -4, roll: (i ? -1 : 1) * 7, t, seed: 21 + i, cry: 1, open: 0.45, wide: 1.1, lookAt: [q[0], q[1]] }));
    return G.back + veil() + b.behind + h.svg + dd.map(both).join("") + b.over + G.light; } },
  DROWN: { mood: ["grave"], at: [540, 900], draw(t, o = {}) {     // 11: he goes under, he looks on: the same helmet, the same broken blade
    const q = V.DROWN, G = HG.graves("DROWN", t, {}), b = battle(t, { view: "drown" }), w = sink({ x: q.warrior[0], y: q.warrior[1], k: q.warrior[2], yaw: q.warrior[3], u: o.u ?? 0.2, t }), s = samurai("BUST_SIDE", { ...P3(q.sam), t, lower: o.lower ?? 0.5, head: { expr: "sad" }, crabs: { off: [1, 2, 5, 6, 7] } });
    return G.back + veil() + b.behind + w.back + w.front + both(s) + s.hands + b.over + G.light; } },
  SEEK: { mood: RAIN, at: [520, 1000], draw(t, o = {}) {           // 13
    const q = V.SEEK, l = { x: q.lantern[0], y: q.lantern[1], r: 560 }, b = boy("lantern", { ...P3(q.boy), t, move: "run", carry: "side", swing: 1.2, wet: 1, head: { expr: "scared", look: [0, 0.8] }, light: { kind: "lamp", from: q.lantern, a: 1 } }), f = b.at.light ?? q.lantern, G = HG.graves("SEEK", t, { rain: 0.7, lantern: { ...l, x: f[0], y: f[1] }, footprints: 1 });
    return G.back + veil() + HG.sorted(G, [{ y: q.boy[1] + 3.65 * q.boy[2], svg: b.svg }]) + G.front + G.light; } },
  "HUSH.B": { mood: RAIN, at: [470, 1080], draw(t, o = {}) {      // 15B
    const B = V.HUSH.B, l = { x: B.lantern[0], y: B.lantern[1] - 60, r: 560 }, G = HG.graves("HUSH.B", t, { rain: 0.7, lantern: l }), c = D.court("hush", { t, start: o.start ?? 0, every: 0.05, light: { kind: "lamp", from: B.lantern } }), b = boy("lantern", { ...P3(B.boy), t, move: "stand", wet: 1, head: { expr: "scared" }, light: { kind: "lamp", from: B.lantern, a: 1 } });
    return G.back + veil() + G.mid.map((m) => m.svg).join("") + both(c) + b.svg + G.front + G.light; } },
  DRAG: { mood: RAIN, at: [540, 1000], draw(t, o = {}) {          // 16
    const q = V.DRAG, G = HG.graves("DRAG", t, { rain: 0.7, travel: 600 * t, footprints: 1 }), f = T.drag({ ...P3(q.hoichi), t, lean: 12, boyAt: q.boy }), g = D.grasp({ t, points: [[930, 1130, 1130, 1010, 170], [900, 1330, 1120, 1420, 185], [560, 1560, 700, 1800, 175], [760, 1480, 900, 1720, 190], [300, 1600, 400, 1820, 160]], hem: o.hem ?? [760, 1330], gets: 3 });
    return G.back + veil() + HG.sorted(G, [{ y: 1500, svg: g.back }, { y: q.feetY, svg: f.svg }]) + g.front + G.front + G.light; } },
  STONE: { mood: ["grave"], at: [550, 1020], draw(t, o = {}) {    // 34
    const q = V.STONE, G = HG.graves("STONE", t, { glow: 1.2 }), c = D.court("stone", { t, light: { kind: "lamp", from: [552, 960] } }), e = earsOnSilk({ ears: q.ears, stoneTop: q.stoneTop, t, glow: o.glow ?? 1.1 });
    return G.back + veil() + both(c) + warm([552, 960], 760, 0.26) + G.mid.map((m) => m.svg).join("") + e.under + e.over + G.front + G.light; } },
  EAR: { mood: ["grave"], at: [735, 1100], draw(t, o = {}) {      // 35: his far glove comes from behind his chest and the stone (s.cuff), the hand stands BEHIND the ear, the fingers come round its far rim
    const q = V.EAR, G = HG.graves("EAR", t, {}), c = D.court("ear", { t, light: { kind: "lamp", from: q.ear } }), s = samurai("KNEEL", { ...P3(q.sam), t, sink: o.sink ?? 1, around: q.glove, curl: { close: 0.2, ang: -52, size: 1.3, spread: 18, from: [430, 1480], ...(o.curl ?? {}) }, light: { kind: "lamp", from: q.ear, a: 1 }, crabs: { off: [1, 2, 4, 5, 6, 7] }, head: { pitch: q.sam[4], roll: q.sam[5], expr: "speak", talk: o.talk ?? 0.8, jaw: 0.96, gape: 1.35 }, ...(o.sam ?? {}) }), e = earsOnSilk({ ears: [q.ear, q.ear2], stoneTop: q.stoneTop, t, tremble: o.talk ?? 0.5, glow: 1 });
    return G.back + veil() + both(c) + s.back + s.cuff + s.front + warm([q.ear[0], q.ear[1] - 40], 720, 0.26) + e.light + s.handsUnder + s.handsOver + G.mid.map((m) => m.svg).join("") + e.silk + e.over + G.front + G.light; } },
  // ---------------------------------------------------------------- FH: the views of the living that were not in the check
  "TICKLE.B": { mood: ["eve"], at: [600, 960], draw(t, o = {}) {  // 20: the brush goes down the cheek, the ear stays. v 0..1, wave 0..1 first
    const B = V.TICKLE.B, v = o.v ?? 0.55, f = T.tickle({ x: 440, y: B.hoichi[1], k: 540, yaw: -24, t, u: o.u ?? 1, on: "cheek", v, wave: o.wave ?? 0, boyAt: [905, 1090], boyK: 430, hoichi: { writeCheek: v } });
    return onPorch("TICKLE.B", t, o.place, none, () => f.svg); } },
  "CALLED.A": { mood: ["eve"], at: [620, 900], draw(t, o = {}) {  // 21A
    const A = V.CALLED.A, p = priest("call", { x: 350, y: 760, k: 230, yaw: 25, t, u: o.u ?? 1, bag: true }), w = villager("stand", { x: 870, y: 750, k: 200, yaw: -24, t }), b = boy("run", { x: 470, y: 1235, k: 190, yaw: 162, t, brush: true });
    return onPorch("CALLED.A", t, o.place, none, () => w.svg + p.svg + b.svg); } },
  "BACK.A": { mood: ["night"], at: [500, 1000], draw(t, o = {}) { // 22A: ear 0 = he trots, 1 = his hand at his ear, horror
    const G = HW.path("BACK.A", t, { run: o.run ?? t * 0.9 }), b = boy(o.ear === undefined ? "trot" : "ear", { ...P3(V.BACK.A.boy), t, u: o.ear ?? 1, ...(o.boy ?? {}) }); return G.back + veil() + G.mid + b.svg + G.front + G.light; } },
  "BACK.B": { mood: ["night"], at: [500, 1000], draw(t, o = {}) { // 22B
    const G = HW.path("BACK.B", t, { run: t * 2.2 }), b = boy("run", { ...P3(V.BACK.B.boy), t, brush: false, head: { expr: "horror" } }); return G.back + veil() + G.mid + b.svg + G.front + G.light; } },
  "MORN.A": { mood: ["morn"], at: [520, 1000], draw(t, o = {}) {  // 30
    const A = V.MORN.A, f = T.hugMorning({ ...P3(A.hoichi), t, u: o.u ?? 1, v: o.v ?? 1, boyAt: A.boy, priestAt: A.priest }); return onPorch("MORN.A", t, o.place, none, () => f.svg); } },
  "MORN.B": { mood: ["morn"], at: [540, 960], draw(t, o = {}) {   // 31: turn deg, eu 0..1 the smile gets smaller, hand 0..1 comes up to the bandage and stops before it
    const h = hoichi("sit", { ...P3(V.MORN.B.hoichi), t, bandage: 1, lute: false, head: { yaw: o.turn ?? 0, expr: { from: "wrong", to: "wrong", u: o.eu ?? 0.5 }, eu: o.eu ?? 0.5 }, ...(o.hand ? { armL: { to: [860, 1130], aim: [-0.12, -0.95], hand: "relax", z: 0.35, u: o.hand } } : {}) }); return onPorch("MORN.B", t, o.place, none, () => h.svg); } },
  "POUR.A": { mood: ["rain"], at: [540, 1000], draw(t, o = {}) {  // 32A: he strikes, the two behind him flinch
    const A = V.POUR.A, u = o.flinch ?? 1, h = hoichi("play", { ...P3(A.hoichi), t, strength: 1, bandage: 1, sleeve: "long", lute: { broken: 1 }, head: { expr: "numb" } }), p = priest("flinch", { x: 800, y: 830, k: 190, yaw: -40, t, u }), b = boy("flinch", { x: 975, y: 1130, k: 172, yaw: -45, t, u });
    return onPorch("POUR.A", t, o.place, none, () => p.svg + b.svg + h.svg); } },
  "WRIST.B": { mood: ["room"], at: [560, 960], draw(t, o = {}) {  // 17B: the smile goes, the priest looks at him
    const B = V.WRIST.B, P = RM.room("WRIST.B", t, {}), h = hoichi("sit", { ...P3(B.hoichi), t, lute: false, head: { expr: { from: "fade", to: "fade", u: o.fade ?? 0.6 }, eu: o.fade ?? 0.6 }, light: { from: B.lamp } }), p = priest("sit", { ...P3(B.priest), t, light: { kind: "lamp", from: B.lamp, a: 1 } }); return P.back + p.svg + h.svg + table(720, 1462) + P.front + P.air; } },
  AWAKE: { mood: ["rain"], at: [520, 960], draw(t, o = {}) {      // 33: u 0 sleepless .. 1 wonder, the head turns to the sound
    const u = o.u ?? 1, P = RM.room("AWAKE", t, {}), h = hoichi("lie", { x: V.AWAKE.hoichi[0], y: V.AWAKE.hoichi[1], k: V.AWAKE.hoichi[2], yaw: 0, tilt: 0, t, wear: "under", bandage: 1, lieRoll: -14, ears: { glow: 0.5 * u }, head: { yaw: 26 * u, expr: { from: "wait", to: "wonder", u } } }); return P.back + h.svg + P.front + P.air; } },
  "BEG.A": { mood: ["rain"], at: [520, 1000], draw(t, o = {}) {   // 36: tug 0..1, the marks run off
    const A = V.BEG.A, f = T.beg({ ...P3(A.hoichi), t, tug: o.tug ?? 0.8, boyAt: A.boy, hoichi: { washOff: o.wash ?? 0.4 } }); return onPorch("BEG.A", t, o.place, none, () => f.svg); } },
  "HUSH.A": { mood: RAIN, at: [540, 960], draw(t, o = {}) {       // 15A
    const G = HG.graves("HUSH.A", t, { rain: 0.7, lantern: { x: 180, y: 1300, r: 620 } }), h = hoichi("hush", { ...P3(V.HUSH.A.hoichi), t, u: o.u ?? 1, wet: 1, head: { expr: "proud" }, light: { from: [180, 1300] } }); return G.back + veil() + G.mid.map((m) => m.svg).join("") + h.svg + G.front + G.light; } },
  "ALONE.A": { mood: RAIN, at: [540, 1010], draw(t, o = {}) {     // 14
    const q = V.ALONE, l = q.lantern, G = HG.graves("ALONE.A", t, { rain: 0.7, lantern: { x: l[0], y: l[1], r: 620 } }), h = hoichi("play", { ...P3(q.hoichi), t, strength: 0.7, wet: 1, head: { expr: "play" }, light: { from: l } }), b = boy("lantern", { ...P3(q.boy), t, move: "stand", carry: "front", wet: 1, light: { kind: "lamp", from: l, a: 1 } });
    return G.back + veil() + HG.sorted(G, [{ y: q.hoichi[1] + 2.9 * q.hoichi[2], svg: h.svg }]) + b.svg + G.front + G.light; } },
};
export function frame(name, t = 1.2, o = {}, cam = {}) {
  const v = VIEW[name]; HO.resetIds(); resetIds(); HO.mood(...v.mood); NOW = o.veil ?? VEIL[name] ?? 0; const g = v.draw(t, o);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1080 1920" width="1080" height="1920"><defs>${HO.defs()}</defs><g transform="${HP.cam({ z: 1, at: v.at, ...cam })}">${g}</g>${HO.grade()}${HO.vignette()}${HO.grain(3)}</svg>`;
}
const LUM = async (page, sel) => page.evaluate(async (s) => { const im = document.querySelector(s); await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let a = 0, k = 0; for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; a += l; if (l < 26) k++; } const n = d.length / 4; return [a / n / 2.55, k / n * 100]; }, sel);
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const here = fileURLToPath(new URL(".", import.meta.url)), OUT = process.env.COMBO_OUT ?? "/mnt/project-files/videos/folklore-legend/hoichi/sheets", TMP = "/tmp/ho-C1/"; mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });
  const list = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(VIEW), { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 0.625 }), pics = [];
  for (const it of list) {
    const [name, js] = it.split("@"), o = js ? JSON.parse(js) : {}, { t = 1.2, ...rest } = o; let s; try { s = frame(name, t, rest); } catch (e) { console.log(name, "ERROR", e.stack.split("\n").slice(0, 4).join(" | ")); continue; }
    writeFileSync(TMP + "f.svg", s); await p.setContent(`<body style="margin:0"><img id="f" width="1080" height="1920" src="data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}">`); const [l, k] = await LUM(p, "#f"), f = await p.screenshot({ type: "jpeg", quality: 88 }), tag = name.replace(".", "") + (js ? "-" + js.replace(/[^\w.]+/g, "") : "");
    writeFileSync(`${OUT}/check-${tag}.jpg`, f); console.log(it.padEnd(14), Math.round(s.length / 1024) + " KB", "lum", l.toFixed(1), "near-black", k.toFixed(0) + " %"); pics.push([`${it} ${l.toFixed(0)}`, f]);
    if (process.env.KEY && /^(SEEN|EAR)$/.test(name)) pics.push(["key", readFileSync(`${here}../design/ref/${name === "SEEN" ? "key-I1" : "key-I7"}-google-v4.jpg`)]);
  }
  const cols = Math.min(pics.length, +(process.env.COLS ?? 8)), w = +(process.env.CELL ?? 140), h = Math.round(w * 16 / 9), q = await b.newPage({ viewport: { width: cols * (w + 4), height: Math.ceil(pics.length / cols) * (h + 4) } });
  await q.setContent(`<body style="margin:0;background:#111;font:12px sans-serif">` + pics.map(([l, f]) => `<div style="float:left;margin:2px;position:relative;width:${w}px;height:${h}px"><img src="data:image/jpeg;base64,${f.toString("base64")}" style="width:100%;height:100%"><b style="position:absolute;left:4px;top:2px;color:#fff;text-shadow:0 0 3px #000">${l}</b></div>`).join("")); await q.screenshot({ path: `${process.env.SHEET ?? OUT + "/check-all.jpg"}`, type: "jpeg", quality: 90 }); await b.close();
}
