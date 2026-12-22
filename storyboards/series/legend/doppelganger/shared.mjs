// The Doppelgaenger: SHARED helpers of the slices s1..s12 (shot spec, 22 Dec 2026). One owner: the spec. Builders import, never edit, never copy.
//   import * as SH from "./shared.mjs";       (paths from the repo root: node runs in /home/user/viral-engine)
// ============================== USAGE ==============================
// TIME (t = board seconds, F = frames at 30 fps; all pure functions of t)
//   lin(t, t0, F) -> 0..1 linear      seg(t, t0, F) -> 0..1 eased       pulse(t, t0, F) -> 0..1..0
//   track(t, v0, [t1, v1, F], [t2, v2, F] ...) -> value: v0, then from t1 on it moves to v1 in F frames, and so on. Numbers or arrays ([x, y], [lx, ly]). Settles with a small overshoot when the step has a 4th entry (share, .06).
//   exprs(t, "calm", [t1, "fear", F], ...) -> an expr blend for the heads.
//   head(t, { yaw, pitch, roll, look, expr, talk }) -> head options; every key is a value or a function (t) => value. Functions of yaw / roll / x are also given to the head as `past`, so plaits and loose hair follow late.
//   hits(t, [t1, t2, t3], rest 0 | 1) -> { hit 0..1, on, shake -1..1, n }   blows that LAND on the cue times. rest 0 = the fist rests off the glass (5: strikes in 3 f, stays 3 f, falls back in 7 f); rest 1 = the palms lie on it (28: 6 f back, 3 f strike).
//   breath(t, s = 3.6, seed) -> -1..1   a slow weight shift: feed sway, lean (x 0.6).
// VIEWS
//   VW.<name>            the extra views of the spec (WREATH, CANDLES, GLASS-IN, BASKET ...): VW is merged with DW.VIEWS by view(name, over).
//   view(name, over)     a named view of VW or DW.
//   punch(v, z, [px, py], [qx, qy])   the same camera, z times closer (lens only, no perspective change), the screen point p of v lands on q.
//   cam(v, t, x, { z: 1.04, at: [px, py], drift: 5, ease: "io" | "lin", from: 0, to: 1 })   the camera that never rests: a slow push z about `at` over the shot (or the part from .. to of it, in seconds) + a drift of a few px.
//   lens(V, v0) -> (x, y, k) => { x, y, k }     a point typed on the still view v0 as it stands on the pushed view V: everything placed by hand in px must go through it, or it slides against the set.
// ACTORS (for SC.scene's cast)
//   G(spot, pose, o) Ma(spot, pose, o) Pa(spot, pose, o)     o = SC.girl / mama / papa options, or (p, V, inGlass) => options. The double is set from the spot's name / who "dg". Extra 4th argument: actor keys { layer, z, mirror, shadow, foot }.
//   at(who, x, y, yaw, h)      a spot of your own.
//   mamaCol(where) klaraCol(where) dgCol(where) papaCol(where)     whole colour maps (head + body) for hug28, holdHands, handOnShoulder and other direct calls. MAMA_COL of dg-parents alone has no hair: the head turns NaN.
//   tab(actor)                 behind the table top.
// PEOPLE WHO MUST STAND THE SAME WAY EVERYWHERE
//   nearTable(b, o) -> svg             the table's near edge, runner and Klara's bowl for paneSit; use as `mid` (1, 2, 4).
//   paneCast(t, x, o) -> cast          1 and 4: the double and Klara nose to nose, the parents at the far end. o { dg, klara, mama, papa: options over the defaults (head: ...) ; far: false = without the parents }
//   palmActor(V, o) -> actor           3, 22, 23, 24: the two girls palm on palm (palmMeet). o { p: [x, y], k, t, left, right, press, order, mid: svg (frost behind the hands), lit: { u, w, h } (23: the warm light runs over them) }
//   guardPair(t, o) -> cast            9, 10: Mama with her arm across Klara, Klara behind her skirt. o { step, peek 0..1, mama, klara }
//   doorFar(t, o) -> cast              9b, 16b, 19a (view CANDLES): Mama, Klara, the double, small, in profile behind the wreath. o { mama, klara, dg }
//   familyPair(t, o) -> cast           15 (and any new shot with the two from behind): Mama and Klara side by side, hand on the shoulder. o { mama, klara, pin: { klara, mama: { x, y, k } } = px in the ROOM only (15; the glass keeps the true places), klaraGlass, mamaGlass: their options in the glass (heads: expr, look) }
//   matchArm([x, y], { k, u, t }) -> svg     25c: Papa's hand with the match, for `over`; [x, y] = the match head
//   twins(V, t, x, o) -> cast          12: both girls in one picture on one clock.
//   letGoPair(V, t, o) -> cast         19, 21: Mama holds Klara's hand and pulls at the shawl. o { pull, open, up, mama, klara }
// ===================================================================
import * as DW from "../../../../tools/svg2d/lib/legend-dg-world.mjs";
import * as LD from "../../../../tools/svg2d/lib/legend-dg-look.mjs";
import * as SC from "../../../../tools/svg2d/lib/legend-dg-scene.mjs";
import * as MI from "../../../../tools/svg2d/lib/legend-dg-mirror.mjs";
import * as WR from "../../../../tools/svg2d/lib/legend-dg-wreath.mjs";
import * as DP from "../../../../tools/svg2d/lib/legend-dg-props.mjs";
import { limb } from "../../../../tools/svg2d/lib/folklore/cast/dg-hands.mjs";
import { girlCol, palmMeet } from "../../../../tools/svg2d/lib/folklore/cast/dg-girl.mjs";
import { MAMA_COL as MB, PAPA_COL as PB } from "../../../../tools/svg2d/lib/folklore/cast/dg-parents.mjs";
import { MAMA_COL as MH, PAPA_COL as PH } from "../../../../tools/svg2d/lib/folklore/cast/dg-heads.mjs";
export { DW, LD, SC, MI, WR, DP };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), f1 = (v) => Math.round(v * 10) / 10;
const mixv = (a, b, u) => (Array.isArray(a) ? a.map((q, i) => q + (b[i] - q) * u) : a + (b - a) * u);

// ---------------------------------------------------------------- time
export const lin = (t, t0, F = 12) => clamp((t - t0) * 30 / F);
export const seg = (t, t0, F = 12) => { const u = lin(t, t0, F); return u * u * (3 - 2 * u); };
export const pulse = (t, t0, F = 12) => Math.sin(Math.PI * lin(t, t0, F)) ** 2;
export function track(t, v0, ...steps) {
  let v = v0;
  for (const [t1, v1, F = 12, ov = 0] of steps) { if (t <= t1) break; const u = lin(t, t1, F), s = seg(t, t1, F); v = mixv(v, v1, s + ov * Math.sin(Math.PI * u) * (u > 0.5 ? 1 : 0) * 2); }
  return v;
}
export function exprs(t, e0, ...steps) { let e = e0; for (const [t1, e1, F = 8] of steps) { if (t <= t1) break; const u = seg(t, t1, F); e = u >= 1 ? e1 : { from: e, to: e1, u }; } return e; }
export function head(t, o = {}) {
  const val = (v, q) => (typeof v === "function" ? v(q) : v), out = {};
  for (const k in o) out[k] = val(o[k], t);
  const mv = ["yaw", "roll"].filter((k) => typeof o[k] === "function");
  if (mv.length) out.past = (q) => Object.fromEntries(mv.map((k) => [k, o[k](q)]));
  return out;
}
export function hits(t, times, rest = 0) {
  let m = 0, shake = 0, n = 0, on = false;
  times.forEach((c, i) => { const f = (t - c) * 30, e = (u) => u * u * (3 - 2 * u); if (f >= 0) { n = i + 1; if (f < 3) { on = true; shake = f < 1.5 ? 1 : -0.5; } }
    const h = rest ? (f < -9 ? 0 : f < -3 ? e((f + 9) / 6) : f < 0 ? 1 - ((f + 3) / 3) ** 2 : 0) : (f < -3 ? 0 : f < 0 ? ((f + 3) / 3) ** 2 : f < 3 ? 1 : f < 10 ? 1 - e((f - 3) / 7) : 0); m = Math.max(m, h); });
  return { hit: rest ? 1 - m : m, on, shake, n };
}
export const breath = (t, s = 3.6, seed = 0) => 0.7 * Math.sin(2 * Math.PI * (t / s + seed * 0.37)) + 0.3 * Math.sin(2 * Math.PI * (t / (s * 1.7) + seed * 0.21));

// ---------------------------------------------------------------- views
const V3 = (C, yaw, pitch, F, cy = 960, cut = [], cx = 540) => ({ C, yaw, pitch, F, cx, cy, cut });
export const VW = {
  WREATH: V3([72, 190, 112], -90, 5, 1300, 900, ["south"]),                       // 4b, 4d: over the wreath to the parents at the far end of the table
  CANDLES: V3([102, 22, 108], 102, 3, 1700, 900, []),                       // 9b, 16b, 19a: the wreath big in front, behind it Mama + Klara (left) and the double in the doorway (right)
  KNOCK: V3([-92, 250, 134], -47, 1, 1250, 900, []),                              // 5: along the house wall over her shoulder, through the window to the parents
  "WIN-WHOLE": V3([-172, 143, 146], 0, 2, 1560, 900, []),                          // 1b: the whole window from the snow, the girl outside before it, the same girl inside
  "GLASS-IN": V3([10, 128, 128], 36, 2, 1150, 930, []),                           // 6b: from the window pane: Klara points at us
  "GLASS-NEAR": V3([-66, 121, 149], 0, 0, 1750, 900, []),                         // 7: through one pane, Mama's face
  "RUN-NEAR": V3([-330, 240, 92], 0, 0, 1900, 1120, []),                          // 8a: closer than YARD-RUN, her feet are under the frame
  BASKET: V3([-96, 500, 116], -88, 5, 1700, 900, []),                             // 10b: along the house wall: she on the step's left, the basket under the window behind her
  "PAPA-FACE": V3([12, 338, 132], -16, 0, 1450, 1080, []),                        // 11, 13a, 21b: from the threshold at Papa
  TWINS: V3([236, 345, 112], 180, 0, 3300, 900, []),                              // 12b: both girls face Mama (= us)
  "WALL-OFF": V3([210, 300, 128], -97, 0, 1650, 900, ["south"]),                  // 13b: Papa tears the mirror off
  SKIRT: V3([206, 296, 104], 150, 2, 1900, 900, []),                              // 13c: Klara hides her face
  BOOTS: V3([40, 352, 14], 180, 0, 2500, 900, ["front", "leaf"]),                  // 17c: hem and boots over the snow
  SHIELD: V3([-190, 352, 112], 0, 0, 1500, 960, []),                              // 18a: over her shoulder at Papa and the mirror
  "FREE-HAND": V3([12, 338, 92], 0, 9, 2000, 900, []),                           // 19c: Klara's hanging hand
  "FAR-DOOR": V3([-330, 372, 92], -4, 0, 1500, 1000, []),                         // 20b: small before the warm door
  LETGO: V3([-26, 346, 106], 0, 1, 1250, 900, []),                                // 21a, 21c: from the doorstep at Mama and Klara, hand in hand
  "PAST-ELBOW": V3([236, 352, 124], 180, 2, 1900, 930, []),                       // 22a: past Mama's elbow to the smile in the doorway
  "CANDLE-ON": V3([172, 330, 122], -90, 0, 2000, 960, ["south"]),                 // 27a: Papa lights the candle
  "SWAP-ROOM": V3([0, 296, 118], -90, 0, 1330, 760, ["front"], 540),              // 22b, 23, 24: the picture of shot 1 without its pane
  "MATCH-DOOR": V3([250, 330, 118], 178, 2, 1250, 950, []),                       // 25b: the empty doorstep
  "ONE-GIRL": V3([196, 336, 112], 180, 0, 1900, 900, []),                         // 25c: the one girl in the room
};
export const view = (name, over = {}) => (VW[name] ? { ...VW[name], C: [...VW[name].C], name, ...over } : DW.view(name, over));
export const punch = (v0, z, p, q = p) => { const v = typeof v0 === "string" ? view(v0) : v0; return { ...v, F: v.F * z, cx: q[0] - z * (p[0] - v.cx), cy: q[1] - z * (p[1] - v.cy) }; };
export function cam(v0, t, x, o = {}) {
  const v = typeof v0 === "string" ? view(v0) : v0, a = o.from ?? x.t0, b = o.to ?? x.t1, u = clamp((t - a) / (b - a)), e = o.ease === "lin" ? u : 0.35 * u + 0.65 * u * u * (3 - 2 * u), z = 1 + ((o.z ?? 1.04) - 1) * e, d = o.drift ?? 5, at = o.at ?? [540, 960];
  return punch(v, z, at, [at[0] + d * Math.sin(2 * Math.PI * t / 7.3), at[1] + d * 0.7 * Math.sin(2 * Math.PI * t / 5.9 + 1)]);
}

// ---------------------------------------------------------------- actors
export const mamaCol = (where = "in") => LD.person({ ...MH, ...MB }, where), klaraCol = (where = "in") => LD.person(girlCol(0), where), dgCol = (where = "out") => LD.person(girlCol(1), where), papaCol = (where = "in") => LD.person({ ...PH, ...PB }, where);
export const lens = (V, v0) => { const b = typeof v0 === "string" ? view(v0) : v0, z = V.F / b.F; return (x, y, k = 1) => ({ x: V.cx + (x - b.cx) * z, y: V.cy + (y - b.cy) * z, k: k * z }); };
const isDg = (spot) => (typeof spot === "string" ? spot.startsWith("dg") : spot.who === "dg");
const actor = (fn) => (spot, pose, o = {}, x = {}) => ({ spot, draw: (p, V, gl) => { const q = typeof o === "function" ? o(p, V, gl) : o; return fn(p, pose, isDg(spot) ? { double: 1, ...q } : q); }, ...x });
export const G = actor(SC.girl), Ma = actor(SC.mama), Pa = actor(SC.papa);
export const at = (who, x, y, yaw = 0, h) => ({ who, at: [x, y], h: h ?? (x < 0 ? (x > -60 && y > 285 && y < 407 ? -8 : -20) : 0), yaw });
export const tab = (a) => ({ ...a, layer: "table" });

// the table's near edge under Klara's forearms (paneSit); she faces screen LEFT there
export function nearTable(b, o = {}) {
  const M = LD.M, k = o.k, h = b.at.hands.near?.wrist ?? b.at.lap, y = h[1] + 0.2 * k, x0 = b.at.waist[0] - 0.62 * k, x1 = Math.max(1100, x0 + 4 * k), w = Math.max(3, 0.012 * k), d = 0.17 * k, P = (a) => a.map((q) => `${f1(q[0])} ${f1(q[1])}`).join("L");
  const top = [[x0 + 0.1 * k, y - d], [x1, y - d * 1.6], [x1, y + 0.02 * k], [x0, y]], edge = [[x0, y], [x1, y + 0.02 * k], [x1, y + 0.2 * k], [x0 + 0.02 * k, y + 0.17 * k]], rx = x0 + 0.42 * k, run = [[rx, y - d * 1.05], [rx + 0.75 * k, y - d * 1.15], [rx + 0.78 * k, y + 0.62 * k], [rx + 0.36 * k, y + 0.7 * k], [rx - 0.03 * k, y + 0.6 * k]];
  const st = Array.from({ length: 9 }, (_, i) => { const u = (i + 0.5) / 9; return `M${f1(rx + u * 0.74 * k - 7)} ${f1(y + 0.4 * k)}l7 9l7 -9`; }).join("");
  const bowl = o.bowl === false ? "" : DP.bowl({ x: x0 + 0.5 * k, y: y - d * 0.45, k: k / 28.5 * 1.05, fill: 0.7 }).svg;
  return `<path d="M${P([[x0 + 0.1 * k, y + 0.1 * k], [x1, y + 0.1 * k], [x1, y + 6 * k], [x0 + 0.1 * k, y + 6 * k]])}Z" fill="${M.tableST}"/><path d="M${P(top)}Z" fill="${M.table}" stroke="${M.ink ?? LD.INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/><path d="M${P(edge)}Z" fill="${M.tableS}" stroke="${M.ink ?? LD.INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>` +
    `<path d="M${P(run)}Z" fill="${M.runner}" stroke="${M.ink ?? LD.INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/><path d="${st}" fill="none" stroke="${M.red}" stroke-width="${f1(w)}" stroke-linecap="round"/>` + bowl;
}
const over = (a = {}, b = {}) => ({ ...a, ...b, st: { ...(a.st ?? {}), ...(b.st ?? {}) }, head: { ...(a.head ?? {}), ...(b.head ?? {}) } });

export function paneCast(t, x, o = {}) {
  const br = breath(t, 3.8), far = o.far === false ? [] : [tab(Ma("mama1", "tableSmall", over({ st: { u: 0.5 - 0.5 * Math.cos(t * 1.5) }, head: { expr: "loving" } }, o.mama))), tab(Pa("papa1", "tableSmall", over({ st: { u: 0.5 - 0.5 * Math.cos(t * 1.3 + 2) }, head: { expr: "calm" } }, o.papa)))];
  return [...far, G("dg1", "paneStand", over({ st: { lean: 0.5 * br, sway: 1.5 * breath(t, 4.4, 1) }, head: { expr: "wonder" } }, o.dg)),
    G("klara1", "paneSit", (p) => ({ ...over({ st: { lean: 0.5 * breath(t, 3.4, 2), stir: 0 }, head: { expr: "wonder" } }, o.klara), mid: ({ body }) => nearTable(body, { k: p.k }) }))];
}
export function palmActor(V, o) {
  const col = (d, w) => LD.person(girlCol(d), w), side = (s, d, w) => ({ double: d, colours: s?.colours ?? col(d, w), ...s });
  const mk = (l, r) => palmMeet({ p: o.p, k: o.k, t: o.t, press: o.press, left: { ...side(o.left, 1, "out"), ...(l ? { colours: l } : {}) }, right: { ...side(o.right, 0, "in"), ...(r ? { colours: r } : {}) } });
  const put = (m) => m.parts.left.noHand + m.parts.right.noHand + (typeof o.mid === "function" ? o.mid(m) : o.mid ?? "") + m.parts.left.hand + m.parts.right.hand;
  const cold = (d) => LD.person(girlCol(d), "out"), warm = (d) => MI.emberLit(girlCol(d), 0.14);
  let s; if (!o.lit) s = put(mk()); else { const u = o.lit.u, S = MI.swapLight({ x: o.p[0], y: o.p[1], w: o.lit.w ?? 460, h: o.lit.h ?? 1900 }, u); s = u <= 0.001 ? put(mk(cold(1), warm(0))) : u >= 0.999 ? put(mk(warm(1), cold(0))) : S.cut(put(mk(cold(1), cold(0))), put(mk(warm(1), warm(0)))); }
  return { spot: { who: "klara", at: [1, V.C[1] - 84], h: V.C[2], yaw: 180 }, svg: s, shadow: false, mirror: false, z: 60 };
}
export function guardPair(t, o = {}) {
  return [Ma(o.at?.mama ?? "mama9", "guard", (p) => over({ st: { step: o.step ?? 1, sway: 0.4 * breath(t, 4.1), lean: 0.5 * breath(t, 3.7, 1) }, head: { expr: "guard" } }, o.mama)),
    G(o.at?.klara ?? at("klara", 64, 335, 180), "peek", (p) => over({ flip: true, st: { x: p.x + (1 - (o.peek ?? 1)) * 0.75 * p.k, lean: 0.6 * breath(t, 3.3, 2) }, head: { expr: "fear" } }, o.klara), { z: o.z })];
}
// Papa's arm with the burning match from the frame edge (25c). g = the match HEAD on screen, k = px per hh of his hand
export function matchArm(g, o = {}) {
  const k = o.k ?? 330, C = papaCol(), h = [g[0] + 0.05 * k, g[1] + 0.42 * k], L = limb({ from: o.from ?? [1180, g[1] + 1.55 * k], to: h, bend: 1, k, size: "man", skin: { f: C.skin, s: C.skinS }, l: [0.95, 1.25], sleeve: { f: C.shirt, s: C.shirtS, up: [0.24, 0.24, 0.23], fore: [0.23, 0.22, 0.2], end: 0.35 }, owner: "papa.R", hand: { pose: "pinch", side: -1, grip: h } });
  return L.arm + L.under + WR.matchFlame(g[0], g[1], 0.5 * k, o.u ?? 0.3, o.t ?? 0, { ang: 84 }) + L.over;
}
// everybody from the far side of the table (view CANDLES): Mama and Klara by the open leaf, the double in the doorway
export function doorFar(t, o = {}) {
  return [Ma(at("mama", 104, 376, 170), "stand", (p) => over({ st: { sway: 0.4 * breath(t, 4.1) }, head: { yaw: 62 } }, o.mama)), G(at("klara", 78, 352, 178), "stand", (p) => over({ st: { lean: 0.5 * breath(t, 3.3, 2) }, head: { yaw: 82 } }, o.klara)),
    G(at("dg", 4, 366, 0, -4), "stand", (p) => over({ flip: true, where: "out", st: { lean: 0.4 * breath(t, 3.9) }, head: { yaw: -80 } }, o.dg))];
}
export function familyPair(t, o = {}) {
  const m = o.at?.mama ?? "mama15", k = o.at?.klara ?? "klara15";
  const pin = (p, V, gl, w) => (o.pin?.[w] && !gl ? { ...p, ...o.pin[w] } : p);
  // in the glass: the same two from the front, the flip is undone by dgMirror. Mama's body, then Klara, then the hand that comes round her far shoulder
  const glass = (p, V) => { const q = DW.place(V, k), fl = q.x > p.x, B = fl ? 1 : -1, girl = SC.girl(q, "stand", over({ flip: false, st: { turn: 0.25 * -B, lean: 0.4 * breath(t, 3.3, 2) }, head: { yaw: -B * 10, expr: "fear" } }, o.klaraGlass)), M = SC.mama(p, "frontHand", over({ parts: true, st: { flip: fl, point: [q.x + B * 0.42 * q.k, q.y - 3.3 * q.k], sway: 0.4 * breath(t, 4.1) }, head: { expr: "guard" } }, o.mamaGlass)); return M.under + girl + M.hands; };
  const room = (p, q) => { const B = q.x < p.x ? -1 : 1; return SC.girl(q, "back", over({ st: { lean: 0.4 * breath(t, 3.3, 2), sway: breath(t, 4.7, 1) } }, o.klara)) + SC.mama(p, "back", over({ st: { flip: B > 0, sway: 0.4 * breath(t, 4.1), point: [q.x + B * 0.36 * q.k, q.y - 3.2 * q.k] } }, o.mama)); };
  return [{ spot: k, draw: () => "" }, { spot: m, draw: (p, V, gl) => (gl ? glass(p, V) : room(pin(p, V, gl, "mama"), pin({ ...DW.place(V, k), t }, V, gl, "klara"))) }];      // one actor draws both (the order never depends on their depth); the empty one keeps Klara's shadow
}
export function twins(V, t, x, o = {}) {
  const k = o.k ?? 400, y = o.y ?? 1500, one = (spot, X, d) => ({ spot, svg: SC.girl({ ...DW.place(V, spot), x: X, y, k, at: spot.at, t }, "bustFront", { double: d, seed: 11, blinks: true, where: d ? "out" : "in", ...o.both, st: { ...(o.both?.st ?? {}) } }) });
  return [one(at("dg", -30, 366), o.xs?.[0] ?? 290, 1), one(at("klara", 8, 324), o.xs?.[1] ?? 790, 0)];
}
export function letGoPair(V, t, o = {}) {
  const m = o.at?.mama ?? "mama18", kl = o.at?.klara ?? "klara18", pm = DW.place(V, m), pk = DW.place(V, kl), P = o.p ?? [pm.x - 1.06 * pm.k, pm.y - 2.86 * pm.k];
  return [Ma(m, "letGo", () => over({ st: { near: { grip: P }, pull: o.pull ?? 0, open: o.open ?? 0, sway: 0.4 * breath(t, 4.1) }, head: { expr: "guard" } }, o.mama)),
    G(kl, "handUp", (p) => over({ flip: true, st: { near: { grip: P, elbow: [p.x + 0.5 * p.k, p.y - 3.0 * p.k] }, up: o.up ?? 0, lean: 0.5 * breath(t, 3.3, 2) }, head: { expr: "fear" } }, o.klara), { z: pm.z + 1 })];
}
