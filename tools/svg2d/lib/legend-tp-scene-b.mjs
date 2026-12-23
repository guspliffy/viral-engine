// Tailypo: THE SCENES, part B: shots 9a-18b (SB, 23 Dec 2026). Sets = legend-tp-cabin, props = legend-tp-props, IT / people / dogs = CAST, times = the kit x of CLIP/board.mjs.
// ============================== USAGE ==============================
//   import * as B from "./legend-tp-scene-b.mjs";      B.draw(shot, t, x) -> the frame body (the board has done TP.resetIds + TP.mood and adds grade, vignette, grain)
//   FRAMINGS, each (t, S) -> svg; S = plain numbers with defaults (cam { z, at, d, rot }, set = more options for CB.set, + what stands in the framing's own first line):
//     deal 9a  point 9b  paMouth 10a 10c  lap 10b  pour 11a  rope 11b  trunkShove 12a  wool 12b  elbows 13a  fingers 13b  bowl2 13c  lick 14a  rim 14b  collar 15a  teeth 15b  wont 15c  crack 16a  down 16b  hugDog 17  pull 18a  lookBack 18b
//   time tools: eio mv dead (its own way to move: fast, then stone) keys kick bump
// Pure functions of their numbers: no state, no random, no clock.
// ===================================================================
import * as TP from "./legend-tp-look.mjs";
import * as PL from "./legend-tp-plan.mjs";
import * as CB from "./legend-tp-cabin.mjs";
import * as PR from "./legend-tp-props.mjs";
import * as IT from "./folklore/cast/tailypo.mjs";
import * as TB from "./folklore/cast/tailypo-body.mjs";
import * as TT from "./folklore/cast/tailypo-tail.mjs";
import * as F from "./folklore/cast/tailypo-fur.mjs";
import * as PP from "./folklore/cast/tp-people.mjs";
import * as DG from "./folklore/cast/tp-dogs.mjs";
import { embers, castShadow } from "./folklore/finish.mjs";
const { M, E, lerp, clamp } = TP, V = PL.VIEWS, PI = Math.PI;

// ---------------------------------------------------------------- time tools (seconds)
export const eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const mv = (t, at, dur) => eio((t - at) / dur);
export const dead = (t, at, dur) => clamp((t - at) / dur) ** 1.7;                       // IT: it speeds up and stops against nothing
export const over = (t, at, dur, o = 0.06) => { const u = clamp((t - at) / dur); return u < 0.72 ? eio(u / 0.72) * (1 + o) : 1 + o * (1 - eio((u - 0.72) / 0.28)); };
export const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, va] = K[i - 1], [b, vb, e] = K[i], u0 = (t - a) / (b - a), u = e === "lin" ? u0 : e === "in" ? u0 * u0 : e === "out" ? 1 - (1 - u0) ** 2 : eio(u0); return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], u)) : lerp(va, vb, u); } return K.at(-1)[1]; };
export const kick = (t, at, a, dur = 0.3, hz = 13) => (t < at || t > at + dur ? 0 : a * (1 - (t - at) / dur) ** 2 * Math.cos((t - at) * 2 * PI * hz));
export const bump = (s, at, dur) => { const u = (s - at) / dur; return u <= 0 || u >= 1 ? 0 : Math.sin(PI * u) ** 1.3; };
const L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

// ---------------------------------------------------------------- the frame
const frame = (c, R, body) => `<g transform="${PL.cam(c?.z ?? 1, c?.at ?? [540, 960], c?.d ?? [0, 0], c?.rot ?? 0)}">${body}${R.vig}</g>`;
const fp = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${a.toFixed(2)}"` : ""}/>`;
const uid = () => TP.uid("b");
// breath in the cold: three hand-cut wisps that leave a mouth and thin out. at = the mouth, dir = deg, q = seconds since it was let go
const breath = (at, dir, q, k = 1, a = 0.5) => { if (q <= 0 || q > 1.1) return ""; const c = Math.cos(dir * PI / 180), s = Math.sin(dir * PI / 180); let o = ""; for (let i = 0; i < 3; i++) { const u = clamp(q / 1.1 - i * 0.07), r = (18 + 62 * u - i * 8) * k, d = (30 + 210 * u * (1 - 0.25 * i)) * k, x = at[0] + c * d - s * (i - 1) * 34 * k * u, y = at[1] + s * d + c * (i - 1) * 34 * k * u - 60 * u * u * k; const P = [...Array(9)].map((_, j) => { const w = j / 9 * 2 * PI, rr = r * (0.8 + 0.28 * TP.hash(j, i + 3) + 0.08 * Math.sin(q * 5 + j)); return [x + Math.cos(w) * rr * 1.35, y + Math.sin(w) * rr * 0.8]; }); o += fp(F.curve(P, true), E.steam, a * (1 - u) * (0.55 - 0.1 * i)); } return o; };
const shade = (d, a = 0.35) => fp(d, "#120f2a", a);
const flat = (x, y, rx, ry, a = 0.34) => shade(`M${x - rx} ${y}Q${x - rx * 0.7} ${y - ry} ${x} ${y - ry}T${x + rx} ${y}Q${x + rx * 0.6} ${y + ry} ${x} ${y + ry}T${x - rx} ${y}Z`, a);

// ================================================================ FRAMINGS
// 9a: drop 0..1 its head comes down; back 0..1 he leans away; puffs [seconds since each breath]
export function deal(t, { cam, set, drop = 1, back = 1, talk = 0, paLook = [0.6, -0.4], expr = "dread", puffs = [], it = {}, blow = 0 } = {}) {
  const R = CB.set("DEAL", { t, ...set }), h = V.DEAL.heads, i = IT.it("bend", { t, drop }, { look: [-0.35, 0.3], talk, ...it }), p = PP.pa("faceBig", { t, view: "DEAL", expr, look: paLook, side: -8 * back, drag: [-0.06 * blow, 0], head: { x: h.pa.x - 34 * back, y: h.pa.y + 10 * back, roll: -9 * back } });
  return frame(cam, R, R.back + R.glow + R.mid + p.all + i.svg + puffs.map((q) => breath([i.at.mouth[0] - 10, i.at.mouth[1]], 172, q, 1.1)).join("") + R.front);
}
// 9b: pan 0 (hounds) .. 1000 (Calico) .. 2000 (Ada); tap 0..1; come 0..1 the claw comes into the picture
export function point(t, { cam, set, pan = 0, tap = 0, come = 1, s = t, adaLook = [0.6, -0.1], drift = 0 } = {}) {
  const R = CB.set("POINT", { t, pan, ...set }), c = V.POINT.claw, k = c.k * 1.4; let b = "";
  const dr = R.at.door; if (pan < 900) b += DG.noses({ x: 372 - pan, y: 1010, w: 108, h: 900, k: 8.6, t, scared: 1 });
  if (pan > 150 && pan < 1900) b += DG.calico({ act: "nose", scared: 1, t, x: 1400 - pan, y: 1500, k: 9.4, yaw: 28 }).svg;
  if (pan > 1050) { const h = V.POINT.heads.ada, a = PP.ada("stoolSmall", { t, head: { x: h.x - pan, y: h.y, k: h.k }, look: adaLook, bowl: { x: h.x - pan, y: h.y + 1.5 * h.k, w: 260 } }), B = PR.bowl({ ...a.at.bowl, tilt: 0.34, fill: 0, wet: true }); b += flat(h.x - pan + 30, 1690, 230, 34) + a.back + B.svg + a.front + a.hands; } void dr; void s;
  const i = IT.it("pointClaw", { t, tap, at: [c.x - 0.52 * k + (1 - come) * 620 + drift, c.y - 0.26 * k + (1 - come) * 420] });
  return frame(cam, R, R.back + R.glow + R.mid + b + R.front + i.front);
}
// 10a, 10c: pa = state of his face; it = its eye
export function paMouth(t, { cam, set, expr = "aboutToSpeak", look = [0.1, 0], pa = {}, it = {} } = {}) {
  const R = CB.set("PAMOUTH", { t, ...set }), i = IT.it("behindPa", { t }, { look: [-0.7, 0.35], ...it }), p = PP.pa("faceBig", { t, view: "PAMOUTH", expr, look, ...pa });
  return frame(cam, R, R.back + R.glow + R.mid + i.back + p.all + R.front);
}
// 10b: over his shoulder: up 0..1 she lifts her eyes to him
export function lap(t, { cam, set, up = 1, ada = {} } = {}) {
  const R = CB.set("LAP", { t, ...set }), a = PP.ada("lapBowl", { t, expr: "trust", look: [lerp(0, -0.3, up), lerp(0.9, -0.45, up)], head: { pitch: lerp(14, -6, up), yaw: lerp(2, -8, up) }, ...ada }), B = PR.bowl({ ...a.at.bowl, tilt: 0.34, fill: 0, wet: true }), c = a.at.chin, i = IT.it("flank", { t });
  const soup = c ? fp(`M${c[0] + 14} ${c[1] - 26}q12 -3 17 6q4 10 -4 16q-2 10 -8 10q-6 -1 -5 -12q-6 -10 0 -20Z`, M.stew) + fp(`M${c[0] + 21} ${c[1] - 21}q6 0 7 5q-4 1 -7 -5Z`, M.stewL) : "";
  const p = PP.pa("guard", { t, u: 0, view: "RISE", head: { x: 60, y: 1190, k: 620, yaw: 160 }, rim: { side: 1, col: M.rimW, a: 0.8 } });
  return frame(cam, R, R.back + R.glow + R.mid + flat(560, 1790, 260, 40) + a.back + B.svg + a.front + soup + a.hands + R.front + i.front + p.all);
}
// 11a: u 0..1 crouch -> floor -> gap
export function pour(t, { cam, set, u = 0, stump = 0 } = {}) {
  const R = CB.set("POUR", { t, ...set }), b = TB.body("pour", { t, u, from: V.POUR.from, gap: V.POUR.gap, hz: V.POUR.hz, stump }, {});
  return frame(cam, R, R.back + R.glow + R.mid + b.svg + R.front);
}
// 11b: s = seconds since the shot began, tightAt, slackAt
export function ropeOut(t, { cam, set, s = 0, tightAt = 1.7, slackAt = 2.3 } = {}) {
  const R = CB.set("ROPE", { t, ...set }), r = V.ROPE.rope, o = PR.ropeAct(s, { from: r.from, to: r.to, tightAt, slackAt, ground: 1420, postW: 78 });
  return frame(cam, R, R.back + R.glow + R.mid + o.svg + R.front);
}
// 12a: dx = how far the trunk still has to go, push 0..1 his effort, tip deg, puffs [[seconds since, x]]
export function trunkShove(t, { cam, set, dx = 0, push = 0, tip = 0, puffs = [] } = {}) {
  const T = V.TRUNK.trunk, R = CB.set("TRUNK", { t, ...set }), tr = PR.trunk({ x: T.x + dx, y: T.y + 96, w: T.w, h: T.h, tip, lit: 0 }), p = PP.pa("shove", { t, u: push, dx: dx + 30, dy: 96, light: 1 });
  const ds = puffs.map(([q, x, d]) => (q > 0 && q < 1.1 ? PR.dust(q, { x, y: T.y + 280, w: 260, kind: "floor", dir: d, n: 16, seed: 4 + d }) : "")).join("");
  return frame(cam, R, R.back + R.glow + R.mid + flat(T.x + dx + 10, T.y + 292, 350, 34, 0.42) + flat(860 + dx, T.y + 330, 260, 30, 0.3) + tr.svg + p.all + ds + R.front);
}
// 12b
export function wool(t, { cam, set, ada = {}, pa = {} } = {}) {
  const R = CB.set("WOOL", { t, bulge: [], ...set }), p = PP.pa("bedsideSmile", { t, ...pa }), a = PP.ada("wool", { t, ...ada });
  return frame(cam, R, R.back + R.glow + R.mid + p.back + a.all + p.hands + R.front);
}
// 13a: tx = trunk x, u 0..1 the arm, reach 0..1; hand = numbers for her sleeping hand
export function elbows(t, { cam, set, tx = 250, u = 1, reach = 0, hand = {}, scrape = 0, dq = [] } = {}) {
  const v = V.ELBOWS, R = CB.set("ELBOWS", { t, ...set }), tr = PR.trunk({ x: tx, y: v.trunk.y - 20, w: v.trunk.w, h: v.trunk.h, lit: -1, tip: 0.5 * scrape }), a = u > 0 ? IT.it("elbows", { t, u, reach }) : { front: "" };
  const h = PP.ada("handAlone", { t, x: v.hand.x, y: v.hand.y + 14, k: 300, ang: 98, side: 1, hand: "relax", to: "rest", u: 0.4, from: [900, 1040], ...hand });
  return frame(cam, R, R.back + R.glow + flat(tx + 10, v.trunk.y + 146, 300, 26, 0.5) + tr.svg + dq.map(([q, x]) => (q > 0 && q < 1.1 ? PR.dust(q, { x, y: v.trunk.y + 138, w: 240, kind: "floor", dir: -1, n: 14, seed: 9 }) : "")).join("") + R.mid + a.front + R.front + h.hands);
}
// 13b: u fingers down one by one, lift, away; her hand hangs from the quilt
export function fingers(t, { cam, set, u = 1, lift = 0, away = 0, hand = {} } = {}) {
  const v = V.FINGERS, R = CB.set("FINGERS", { t, ...set }), h = PP.ada("handAlone", { t, x: v.hand.x, y: v.hand.y, k: v.hand.k, ang: 92 - 3 * lift, side: 1, hand: "relax", to: "rest", u: 0.4, from: [600, 380], ...hand }), i = IT.it("fingers", { t, u, lift, away });
  return frame(cam, R, R.back + R.glow + R.mid + h.hands + i.hands + R.front);
}
// 13c: hx = its claw tips on the table, phase = steps, grab 0..1, rot = the bowl turns, down px
export function bowl2(t, { cam, set, hx = 700, phase = 0, grab = 0, bx = 0, rot = 0, down = 0, side = 0 } = {}) {
  const v = V.BOWL2, R = CB.set("BOWL2", { t, ...set }), T = PR.table({ x: 540, y: v.table.y + 120, w: 1180, d: 170, h: 560, thick: 46, lit: 1 }), b = { x: v.bowl.x + bx + side, y: v.bowl.y - 40 + down, w: v.bowl.w }, B = PR.bowl({ ...b, tilt: 0.3, rot, fill: 0, wet: true }), i = IT.it("walkHand", { t, x: hx + side, y: v.table.y + 40 + down - grab * 96, phase, grab });
  return frame(cam, R, R.back + R.glow + R.mid + T.svg + (down < 40 ? flat(b.x + 10, v.table.y + 66, 190, 26, 0.45) : "") + i.back + B.svg + i.front + R.front);
}
// 14a: u 0..1 once round the bowl
export function lick(t, { cam, set, u = 0, it = {}, bowl = {} } = {}) {
  const v = V.LICK, R = CB.set("LICK", { t, ...set }), b = { ...v.bowl, ...bowl }, i = IT.it("lick", { t, u, bowl: b }, it), B = PR.bowl({ ...b, tilt: 0.34, fill: 0, wet: true });
  return frame(cam, R, R.back + R.glow + R.mid + i.back + B.back + i.front + B.front + i.hands + R.front);
}
// 14b: look, sink px (the bowl goes down)
export function rim(t, { cam, set, look = [-0.8, 0], sink = 0, talk = 0, it = {} } = {}) {
  const v = V.RIM, R = CB.set("RIM", { t, ...set }), i = IT.it("face", { t, view: "RIM" }, { look, talk, ...it }), b = { x: v.bowl.x, y: v.bowl.y + sink, w: v.bowl.w }, B = PR.bowl({ ...b, tilt: 0.16, fill: 0, wet: true }), L = IT.LIGHT, hk = 620;
  const H = [-1, 1].map((s) => F.handAt({ at: s < 0 ? [b.x - 372, b.y + 70] : [b.x + 372, b.y + 70], k: hk, ang: s < 0 ? 40 : 140, side: s < 0 ? -1 : 1, pose: "hook", owner: s < 0 ? "it.L" : "it.R", spread: 0.9, rimC: 1, rimW: 0.85, dirC: L.c, dirW: L.w, seed: 5 + s, log: { cover: "the bowl" } }).svg).join("");
  return frame(cam, R, R.back + R.glow + R.mid + i.back + B.svg + H + R.front);
}
// 15a: s = seconds of the roll
export function collar(t, { cam, set, s = 0 } = {}) {
  const v = V.COLLAR, R = CB.set("COLLAR", { t, ...set }), c = v.collar, C = PR.rollOut({ from: [c.from[0], c.from[1] + 34], to: c.to, r: c.r, n: 2, t: s, dur: 1.4 });
  return frame(cam, R, R.back + R.glow + R.mid + C.svg + R.front);
}
// 15b: u the hair comes, look / yaw of hers, away = his eyes go
export function teeth(t, { cam, set, u = 1, ada = {}, away = 0, sway = 0 } = {}) {
  const R = CB.set("TEETH", { t, ...set }), p = PP.pa("away", { t, u: away }), k = V.TEETH.heads.ada.k, H = V.TEETH.heads.ada, a = PP.ada("teeth", { t, u, to: [H.x - 0.52 * k, H.y + 0.9 * k], ...ada }), [m, h] = a.at.hair;
  const end = [h[0] - 6, h[1] - 8], hr = u > 0.03 ? TT.hair({ x: m[0], y: m[1], to: end, sag: 10 + 30 * (1 - u), w: 5.5, shine: (t * 0.8) % 1, back: M.skinL }).svg ?? TT.hair({ x: m[0], y: m[1], to: end, sag: 14, w: 5.5, shine: 0.5, back: M.skinL }) : "";
  const tail = u > 0.4 ? TT.hair({ x: end[0] - 14, y: end[1] + 40, l: 260 * (u - 0.4) / 0.6, t, amp: 14 + sway, w: 5, shine: 0.4 }) : "";
  return frame(cam, R, R.back + R.glow + R.mid + p.all + a.back + (a.front ?? "") + hr + (tail.svg ?? tail) + a.hands + R.front);
}
// 15c: s = seconds, stepAt; pat 0..1 the hand is up
export function wont(t, { cam, set, s = 0, stepAt = 1, pat = 0, hand = {} } = {}) {
  const R = CB.set("WONT", { t, ...set }), d = V.WONT.dogs.calico, c = DG.calico({ act: "wont", t: s, stepAt, ...d }), v = V.WONT.pat, h = PP.ada("handAlone", { t, x: v.x, y: v.y + 24 - 62 * pat, k: 560, ang: -118 - 9 * pat, side: 1, hand: "relax", to: "palm", u: 0.35, from: [1010, 2080], ...hand });
  return frame(cam, R, R.back + R.glow + R.mid + c.svg + R.front + flat(v.x - 20, v.y + 40, 130 - 30 * pat, 26, 0.38 - 0.16 * pat) + h.hands);
}
// 16a: u 0 (one above the other) .. 1 upright, knock 0..1, jolt px
export function crack(t, { cam, set, u = 0, knock = 0, jolt = 0, it = {} } = {}) {
  const R = CB.set("CRACK", { t, ...set }), i = IT.it("crack", { t, u, knock }, it);
  return frame({ ...cam, d: [(cam?.d?.[0] ?? 0) + jolt, (cam?.d?.[1] ?? 0) + jolt * 0.4] }, R, R.back + R.glow + i.back + R.mid + i.front + R.front);
}
// 16b
export function down(t, { cam, set, u = 0, s = 0, wagAt = 0.7, pa = {} } = {}) {
  const R = CB.set("DOWN", { t, ...set }), p = PP.pa("lookDown", { t, u, ...pa }), d = V.DOWN.dogs.calico, c = DG.calico({ act: "lookUp", t: s, wagAt, ...d });
  return frame(cam, R, R.back + R.glow + R.mid + p.all + c.svg + R.front);
}
// 17: take 0..1 his hand closes on the collar
export function hug(t, { cam, set, s = 0, talk = 0, take = 0, shake = 0, ada = {}, dog = {} } = {}) {
  const v = V.HUGDOG, R = CB.set("HUGDOG", { t, ...set }), d = v.dogs.calico, D = DG.calico({ act: "hug", t: s, x: d.x, y: d.y, k: d.k, yaw: d.yaw, ...dog }), c = D.at.collar, a = PP.ada("hugDog", { t, talk, neck: { x: c[0] - 10, y: c[1] + 70, r: 150 }, ...ada }), h = take > 0 ? PP.pa("handCollar", { t, u: mv(take, 0.45, 0.55), x: lerp(1230, c[0] + 62, eio(take)), y: lerp(1010, c[1] + 12, eio(take)), shake }) : { hands: "" };
  return frame(cam, R, R.back + R.glow + R.mid + a.back + D.back + a.hands + D.front + h.hands + R.front);
}
// 18a: s = seconds (the tugs), x0 = where the dog starts, u 0..1 her arms, lean 0..1 his weight
export function pull(t, { cam, set, s = 0, tugs = [0.2, 0.8, 1.35], x0 = 440, step = 6, u = 0, lean = 0, talk = 0, tear = 0, pa = {}, ada = {} } = {}) {
  const R = CB.set("PULL", { t, ...set }), d = V.PULL.dogs.calico, D = DG.calico({ act: "pulled", t: s, tugs, step, x: x0, y: d.y, k: d.k, yaw: d.yaw }), c = D.at.collar, p = PP.pa("pullDog", { t, u: lean, talk, tear, collar: [c[0] + 6, c[1] - 10], ...pa }), a = PP.ada("slideOff", { t, u, hold: [[c[0] - 120, c[1] + 6], [c[0] - 130, c[1] + 96]], ...ada });
  return frame(cam, R, R.back + R.glow + R.mid + flat(860, 1716, 240, 30, 0.35) + flat(230, 1716, 230, 30, 0.35) + p.back + a.back + D.svg + p.hands + a.hands + R.front);
}
// 18b: door 1 open .. 0 shut; s = seconds of the dog
export function lookBack(t, { cam, set, s = 0, door = 1, lookAt = 0.4, hand = 1 } = {}) {
  const R = CB.set("LOOKBACK", { t, door, ...set }), d = V.LOOKBACK.dogs.calico, D = DG.calico({ act: "lookBack", t: s, lookAt, collar: false, ...d });
  return frame(cam, R, R.back + R.glow + (door > 0.02 ? D.svg : "") + R.mid + R.front);
}

// ================================================================ THE SHOTS
const DRAW = {
  "9a": (t, x, s) => deal(t, { cam: { z: 1 + 0.045 * x.u, at: [520, 860] }, drop: dead(s, 0, 0.4), back: over(s, 0.3, 0.42, 0.1), paLook: keys(s, [[0, [0.2, 0.1]], [0.14, [0.75, -0.7]], [0.4, [0.75, -0.45]]]), expr: { from: "tired", to: "dread", u: mv(s, 0.1, 0.18) }, talk: x.talk("L08", t), puffs: [s - 0.42, s - 1.15], blow: bump(s, 0.5, 0.5) + bump(s, 1.25, 0.5) }),
  "9b": (t, x, s) => { const [a, b, c] = x.cues.points, sp = [a, b, c].map((q) => bump(t, q + 0.02, 0.26)); return point(t, { s, pan: 1000 * (dead(t, b - 0.42, 0.35) + dead(t, c - 0.42, 0.35)), come: dead(s, 0.02, 0.32), tap: Math.max(...sp), cam: { z: 1 + 0.03 * x.u, at: [420, 960] }, adaLook: keys(t, [[c + 0.02, [0.1, 0.5]], [c + 0.2, [0.9, 0.1]], [c + 0.62, [0.1, -0.5]]]) }); },
  "10a": (t, x, s) => { const w = s < 0.7 ? 0 : keys(s, [[0.7, 0.036], [0.86, 0.085], [1.02, 0.03], [1.2, 0.07], [1.36, 0.022], [1.62, 0.05], [2.1, 0.028]]);
    return paMouth(t, { cam: { z: 1 + 0.05 * x.u, at: [500, 850] }, expr: s < 0.7 ? { from: "ashamed", to: "aboutToSpeak", u: mv(s, 0.12, 0.42) } : { name: "aboutToSpeak", mo: w, mw: 0.84 + 0.12 * Math.sin(s * 9) }, look: keys(s, [[0, [0.35, 0.3]], [0.16, [0.7, -0.2]], [1.3, [0.7, -0.2]], [1.44, [-0.25, 0.05]]]), pa: { breath: 1.6, dy: -12 * mv(s, 0.15, 0.6), head: { yaw: 14 + 5 * mv(s, 0.22, 0.4) - 9 * mv(s, 1.5, 0.5), pitch: -3 * mv(s, 0.2, 0.4) } } }); },
  "10b": (t, x, s) => lap(t, { cam: { z: 1 + 0.035 * x.u, at: [520, 900] }, up: over(s, 0.12, 0.34, 0.05) }),
  "10c": (t, x, s) => paMouth(t, { cam: { z: 1.05 + 0.02 * x.u, at: [500, 850] }, expr: { from: { name: "aboutToSpeak", mo: 0.028 }, to: "decide", u: mv(s, 0.12, 0.26) }, look: keys(s, [[0.34, [-0.25, 0.05]], [0.5, [-0.1, 0.95]]]), pa: { breath: 0.7, dy: -12 + 22 * mv(s, 0.3, 0.45), head: { yaw: 10 - 4 * mv(s, 0.42, 0.4), pitch: 13 * mv(s, 0.42, 0.4) } } }),
  "11a": (t, x, s) => pour(t, { u: keys(s, [[0, 0.02], [0.12, 0.05], [0.55, 0.42, "in"], [0.85, 0.64, "lin"], [1.38, 0.99, "lin"]]), cam: { z: 1 + 0.05 * x.u, at: [560, 1430] } }),
  "11b": (t, x, s) => { const tg = x.cues.ropeTight - x.t0; return ropeOut(t, { s, tightAt: tg, slackAt: tg + 0.6, cam: { z: 1.03 + 0.03 * mv(s, 0, tg), at: [500, 1150], d: [kick(s, tg, 7, 0.35), 0] } }); },
  "12a": (t, x, s) => trunkShove(t, { dx: keys(s, [[0.12, 330], [0.24, 322], [0.52, 160, "out"], [0.8, 160], [1.18, 0, "out"]]), push: Math.max(bump(s, 0.05, 0.62), bump(s, 0.76, 0.62)), tip: kick(s, 1.18, 1.1, 0.3, 9) - 1.2 * bump(s, 0.1, 0.4) - 1.2 * bump(s, 0.78, 0.4), puffs: [[s - 0.3, 190, -1], [s - 1.08, 60, -1], [s - 1.18, 600, 1]], cam: { z: 1 + 0.04 * x.u, at: [420, 1200], d: [kick(s, 1.18, 6), 0] } }),
  "12b": (t, x, s) => { const l2 = x.LINE.L12.at - x.t0, e2 = x.LINE.L12.voEnd - x.t0, off = e2 + 0.02; return wool(t, { cam: { z: 1 + 0.04 * x.u, at: [500, 950] },
    ada: { talk: x.talk("L11", t), scratch: 1 - 0.85 * mv(s, l2 + 0.1, 0.5), expr: { from: "cross", to: "awake", u: 0.7 * mv(s, l2 + 0.2, 0.4) }, look: keys(s, [[0, [-0.4, 0.5]], [0.18, [-0.4, 0.5]], [0.3, [0.8, -0.45]], [off - 0.1, [0.8, -0.45]], [off + 0.05, [-0.7, 0.25]]]), head: { yaw: 20 + 14 * mv(s, 0.24, 0.3) - 40 * mv(s, off, 0.32), pitch: 5 * mv(s, off, 0.32) } },
    pa: { talk: x.talk("L12", t), u: over(s, l2 - 0.45, 0.6, 0.04), hand: [560, 1330 - 26 * bump(s, l2 + 0.25, 0.6)], look: keys(s, [[0, [-0.8, 0.3]], [0.2, [-0.75, 0.55]], [off + 0.12, [-0.75, 0.55]], [off + 0.3, [-0.2, 0.95]]]), expr: { from: "warmTired", to: "ashamed", u: mv(s, off + 0.06, 0.34) } } }); },
  "13a": (t, x, s) => { const j = Math.floor(s / 0.1) * 0.1, u = clamp(s / 0.8), sl = u < 1 ? lerp(eio(u), eio(clamp(j / 0.8)), 0.35) : 1; return elbows(t, { tx: lerp(560, 250, sl), scrape: u > 0 && u < 1 ? Math.sin(s * 70) : 0, dq: [[s - 0.1, 330], [s - 0.5, 200]], u: keys(s, [[0.62, 0.0], [0.86, 0.13, "out"], [0.95, 0.14], [1.2, 0.36, "out"], [1.28, 0.37], [1.56, 0.6, "out"], [1.62, 0.61], [1.92, 0.84, "out"], [1.97, 0.85], [2.3, 1, "out"]]), reach: mv(s, 2.1, 0.25), cam: { z: 1 + 0.05 * x.u, at: [700, 1200], d: [u < 1 ? 2.5 * Math.sin(s * 58) : 0, 0] } }); },
  "13b": (t, x, s) => fingers(t, { u: keys(s, [[0, 0.12], [0.1, 0.25, "in"], [0.18, 0.26], [0.28, 0.5, "in"], [0.36, 0.51], [0.46, 0.75, "in"], [0.52, 0.76], [0.62, 1, "in"]]), lift: keys(s, [[0.68, 0], [0.82, 1], [0.92, 1], [1.02, 0]]), away: dead(s, 1.7, 0.42), cam: { z: 1.02 + 0.045 * mv(s, 0, 1.1), at: [560, 960] } }),
  "13c": (t, x, s) => bowl2(t, { hx: keys(s, [[0, 1010], [0.12, 930], [0.16, 930], [0.26, 850], [0.3, 850], [0.42, 740]]), phase: s < 0.42 ? s / 0.14 : 3, grab: mv(s, 0.4, 0.12), rot: keys(s, [[0.5, 0], [0.56, 7], [0.64, -5], [0.68, 3]]), side: 26 * bump(s, 0.5, 0.2), down: keys(s, [[0.66, 0], [0.71, -34], [0.95, 1050, "in"]]), cam: { z: 1.02 + 0.03 * x.u, at: [560, 1080] } }),
  "14a": (t, x, s) => lick(t, { u: 0.02 + 0.96 * keys(s, [[0, 0], [0.2, 0.06], [1.45, 1]]), it: { look: [0.1, 0.8] }, cam: { z: 1 + 0.05 * x.u, at: [540, 900] } }),
  "14b": (t, x, s) => rim(t, { look: keys(s, [[0.38, [-0.85, 0]], [0.45, [0.85, 0]], [0.86, [0.85, 0]], [0.93, [-0.85, 0]]]), sink: 40 + 300 * dead(s, 0.3, 0.2), talk: x.talk("L14", t), cam: { z: 1 + 0.05 * x.u, at: [540, 830] } }),
  "15a": (t, x, s) => collar(t, { s: s - 0.02, cam: { z: 1.02 + 0.05 * x.u, at: [540, 1250], d: [0, kick(s, 1.14, 6, 0.2)] } }),
  "15b": (t, x, s) => teeth(t, { u: keys(s, [[0.18, 0], [0.32, 0.1], [1.1, 1]]), away: mv(s, 1.72, 0.5), sway: 20 * bump(s, 1.0, 0.8), ada: { expr: s < 0.35 ? { from: "feel", to: "discover", u: mv(s, 0.12, 0.2) } : { name: "discover", mo: lerp(0.035, 0.02, mv(s, 1.0, 0.2)), teeth: 1 }, look: keys(s, [[0, [0.1, 0.6]], [0.2, [-0.35, 0.8]], [1.22, [-0.55, 0.75]], [1.32, [-1, 0.1]], [1.6, [-1, 0.1]], [1.72, [1, -0.45]]]), head: { yaw: -5 * mv(s, 0.3, 0.7) - 17 * mv(s, 1.3, 0.24) + 44 * mv(s, 1.68, 0.28), pitch: 5 * mv(s, 0.3, 0.6) - 8 * mv(s, 1.3, 0.24) } }, cam: { z: 1 + 0.045 * x.u, at: [430, 1000] } }),
  "15c": (t, x, s) => wont(t, { s, stepAt: 1.05, pat: bump(s, 0.02, 0.26) + bump(s, 0.32, 0.26) + bump(s, 0.62, 0.26) + 0.35 * mv(s, 1.2, 0.2), cam: { z: 1.02 + 0.03 * x.u, at: [560, 1200] } }),
  "16a": (t, x, s) => { const L = x.LINE.L16.at - x.t0, kn = [0.1, 0.5]; return crack(t, { u: dead(s, L - 0.34, 0.3), knock: Math.max(...kn.map((k) => bump(s, k - 0.12, 0.17))), jolt: kn.reduce((a, k) => a + kick(s, k, 9, 0.24, 12), 0), it: { talk: x.talk("L16", t) }, cam: { z: 1.02 + 0.05 * x.u, at: [560, 950] } }); },
  "16b": (t, x, s) => down(t, { s, u: mv(s, 0.08, 0.6), wagAt: 0.62, cam: { z: 1 + 0.035 * x.u, at: [540, 1000], d: [0, -24 * mv(s, 0.2, 0.8)] } }),
  "17": (t, x, s) => { const tk = x.word("L17", 2) - x.t0; return hug(t, { s, talk: x.talk("L17", t), take: clamp((s - tk + 0.25) / 0.6), shake: 3 * mv(s, tk + 0.35, 0.2), ada: { tear: mv(s, 0.2, 0.8), look: keys(s, [[tk - 0.2, [0.6, -0.8]], [tk - 0.05, [0.95, 0.1]], [tk + 0.5, [0.95, 0.1]], [tk + 0.65, [0.6, -0.85]]]), shake: 1.5, head: { yaw: 18 + 6 * Math.sin(s * 3), roll: -3 * bump(s, 0.15, 0.5) - 3 * bump(s, tk, 0.5) } }, cam: { z: 1 + 0.045 * x.u, at: [480, 1000] } }); },
  "18a": (t, x, s) => pull(t, { s, u: keys(s, [[0.2, 0], [0.5, 0.3], [0.8, 0.34], [1.05, 0.62], [1.35, 0.7], [1.62, 1]]), lean: keys(s, [[0.1, 0], [0.4, 0.5], [0.75, 0.42], [1.05, 0.85], [1.32, 0.75], [1.6, 1]]), talk: x.talk("L18", t), tear: mv(s, 0.5, 0.9), cam: { z: 1 + 0.03 * x.u, at: [520, 1200] } }),
  "18b": (t, x, s) => { const e = x.t1 - x.t0; return lookBack(t, { s, lookAt: 0.28, door: 1 - keys(s, [[0.85, 0], [1.1, 0.06], [e - 0.4, 1, "lin"]]), cam: { z: 1.01 + 0.035 * mv(s, 0, 1.6), at: [540, 1200], d: [kick(s, e - 0.4, 6, 0.22), 0] } }); },
};
export const shotIds = Object.keys(DRAW);
export function draw(shot, t, x) { return DRAW[shot](t, x, t - x.t0); }
