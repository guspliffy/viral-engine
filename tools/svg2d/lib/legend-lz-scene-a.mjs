// La Lechuza, new version: THE SCENES, part A: shots 1-7b, 20, 21a, 22a (SA, 22 Dec 2026). Sets = legend-lz-house / yard / lane, people + her = CAST/lz-*, owl2*, times = the kit x of CLIP/board.mjs.
// ============================== USAGE ==============================
//   import * as A from "./legend-lz-scene-a.mjs";      A.draw(shot, t, x) -> the frame body (the board has done LZ.resetIds + LZ.mood and adds grade, vignette, grain)
//   FRAMINGS, each (F, t): F = (q) => STATE at board time q (plain numbers; plait, ribbon, bun and tuft trail after F's earlier values) -> the whole frame body.
//     win(1, 3a) gdoor(2) gap(3b) tiles(3c) cradle(4a) lface(4b) bolt(5a) ear(5b) deep(5c) sheets(6) jump(7a) sock(7b) home(20) slit(21a) ours(22a)
//   STATE: cam { z, at [x, y], d [dx, dy], rot }, set = options of the set lib, luz / gma / nico { pose, x, y, k (over LP's), dx, dy, st (the puppet's own numbers), head } | null, owl { st, head } | null, + what a framing lists above itself.
//   time tools: eio mv back keys kick bump
// Pure functions of their numbers: no state, no random, no clock.
// ===================================================================
import * as LZ from "./legend-lz-look.mjs";
import * as LP from "./legend-lz-plan.mjs";
import * as SH from "./legend-lz-house.mjs";
import * as YD from "./legend-lz-yard.mjs";
import * as LN from "./legend-lz-lane.mjs";
import * as PR from "./legend-lz-props.mjs";
import { owl, owlHead } from "./folklore/cast/owl2.mjs";
import { gate } from "./folklore/cast/owl2-wings.mjs";
import { strayFeathers } from "./folklore/cast/owl2-flight.mjs";
import { luzAt } from "./folklore/cast/lz-luz.mjs";
import { nico, blinkAt as nBlink } from "./folklore/cast/lz-nico.mjs";
import { gma, blinkAt as gBlink } from "./folklore/cast/lz-gma.mjs";
import { limb } from "./folklore/cast/lz-hands.mjs";
const { M, E, lerp, clamp } = LZ, V = LP.VIEWS, PI = Math.PI;

// ---------------------------------------------------------------- time tools (seconds)
export const eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const mv = (t, at, dur) => eio((t - at) / dur);
export const back = (t, at, dur, over = 0.06) => { const u = clamp((t - at) / dur); return u < 0.72 ? eio(u / 0.72) * (1 + over) : 1 + over * (1 - eio((u - 0.72) / 0.28)); };   // one small overshoot
export const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, va] = K[i - 1], [b, vb, e] = K[i], u0 = (t - a) / (b - a), u = e === "lin" ? u0 : e === "in" ? u0 * u0 : e === "out" ? 1 - (1 - u0) ** 2 : eio(u0); return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], u)) : lerp(va, vb, u); } return K.at(-1)[1]; };
export const kick = (t, at, a, dur = 0.3, hz = 13) => (t < at || t > at + dur ? 0 : a * (1 - (t - at) / dur) ** 2 * Math.cos((t - at) * 2 * PI * hz));   // a hit that shakes out
export const bump = (s, at, dur) => { const u = (s - at) / dur; return u <= 0 || u >= 1 ? 0 : Math.sin(PI * u) ** 1.3; };
const idle = (t, a, sd = 0, hz = 0.22) => a * (0.65 * Math.sin(2 * PI * hz * t + sd) + 0.35 * Math.sin(2 * PI * hz * 2.3 * t + sd * 2.1));

// ---------------------------------------------------------------- people on their places
const memo = (F) => { const m = new Map(); return (q) => { const k = Math.round(q * 1e4); if (!m.has(k)) m.set(k, F(q)); return m.get(k); }; };
const camera = (c, svg) => (c ? `<g transform="${LP.cam(c.z ?? 1, c.at ?? [540, 960], c.d ?? [0, 0], c.rot ?? 0)}">${svg}</g>` : svg);
const spot = (view, who, o) => { const h = V[view].heads[who] ?? { x: 540, y: 900, k: 300, yaw: 0 }; return { x: (o.x ?? h.x) + (o.dx ?? 0), y: (o.y ?? h.y) + (o.dy ?? 0), k: o.k ?? h.k, yaw: h.yaw }; };
const clipTo = (d, s) => { if (!s) return ""; const id = LZ.uid("sa"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const NONE = { back: "", front: "", hands: "", svg: "", at: {} };
function luzIn(view, F, t, rim) {
  const now = F(t).luz; if (!now) return NONE; const at = (q) => F(q).luz ?? now;
  return luzAt((q) => at(q).pose, t, (q) => { const o = at(q), s = spot(view, "luz", o); return { x: s.x, y: s.y, k: s.k, rim, ...(o.st ?? {}) }; }, (q) => { const o = at(q); return { yaw: spot(view, "luz", o).yaw, ...(o.head ?? {}) }; });
}
const wake = (F, who, view) => (q) => { const o = F(q)[who]; if (!o) return { x: 0, y: 0, roll: 0, yaw: 0 }; const s = spot(view, who, o); return { x: s.x, y: s.y, roll: (o.head?.roll ?? 0) + (o.st?.lean ?? 0), yaw: o.head?.yaw ?? s.yaw }; };
function gmaIn(view, F, t, rim) {
  const o = F(t).gma; if (!o) return NONE; const s = spot(view, "gma", o);
  return gma(o.pose, { x: s.x, y: s.y, k: s.k, t, rim, ...(o.st ?? {}) }, { yaw: s.yaw, blink: gBlink(t, 8), past: wake(F, "gma", view), ...(o.head ?? {}) });
}
function nicoIn(view, F, t, rim) {
  const o = F(t).nico; if (!o) return NONE; const s = spot(view, "nico", o);
  return nico(o.pose, { x: s.x, y: s.y, k: s.k, t, rim, ...(o.st ?? {}) }, { blink: nBlink(t, 5), past: wake(F, "nico", view), ...(o.head ?? {}) });
}
const rimOf = (v) => SH.rimFrom(v);
const feather = (t, o) => (o ? PR.goldFeather({ t, ...o }).svg : "");
const ell = ([x, y, a, b]) => `M${x - a} ${y}C${x - a} ${y - b * 1.3} ${x + a * 0.9} ${y - b * 1.35} ${x + a} ${y}C${x + a} ${y + b * 1.2} ${x - a * 0.9} ${y + b * 1.4} ${x - a} ${y}Z`;

const LOW = 34;   // Nico and the cradle in WIN, px under LP: her claws end well above his hands
// ================================================================= WIN (1, 3a)   owl { st, head }, cutHer px (3a: how far below the window she may still show; undefined = everywhere), flame 0..1.2, cradle { rock }, feather
export function win(F0, t) {
  const F = memo(F0), S = F(t), v = V.WIN, w = v.window, H = SH.room("WIN", t, { candle: [v.candle.x, v.candle.y - 20, S.flame ?? 1], ...(S.set ?? {}) }), o = S.owl;
  let her = o ? owl("sill", { ...v.heads.owl, t, feetY: 1048, candle: { side: -1, a: 0.9 }, rim2: { side: 1, col: E.rim, a: 1 }, ...(o.st ?? {}) }, o.head ?? {}).svg : "";
  if (S.cutHer !== undefined) her = clipTo(`M${w.x0} ${w.y0}H${w.x1}V${w.y1 + S.cutHer}H${w.x0}Z`, her);
  const L = luzIn("WIN", F, t, { side: 1, col: E.rim, a: 0.8 }), N = nicoIn("WIN", F, t, { side: -1, col: E.rim, a: 0.8 }), G = gmaIn("WIN", F, t, { side: -1, col: E.rim, a: 0.7 });
  const C = PR.cradle({ ...v.cradle, y: v.cradle.y + LOW, t, edge: true, ...(S.cradle ?? {}) });
  return camera(S.cam, H.out + H.back + her + H.mid + G.svg + feather(t, S.feather) + C.back + N.svg + C.front + L.svg + H.front + H.light);
}
// ================================================================= GDOOR (2)
export function gdoor(F0, t) {
  const F = memo(F0), S = F(t), H = SH.room("GDOOR", t, S.set ?? {}), G = gmaIn("GDOOR", F, t, { side: 1, col: E.rim, a: 0.8 }), h = G.at.handR;
  return camera(S.cam, H.out + H.back + H.mid + G.back + G.front + PR.candle({ x: h[0], y: h[1] + 6, h: 340, t, seed: 3 }).svg + G.hands + H.front + H.light);
}
// ================================================================= GAP (3b)   eye [x, y] = where her eye stands; owl = fields of owlHead; hand 0..1 = Grandma's fist comes to the bolt
export function gap(F0, t) {
  const F = memo(F0), S = F(t), H = SH.room("GAP", t, S.set ?? {}), k = S.k ?? 1150, o = { t, k, yaw: 0, candle: { side: -1, a: 0.55 }, ...(S.owl ?? {}) }, e = S.eye ?? [542, 850];
  const p = owlHead({ ...o, x: 0, y: 0 }).at.eyeL, h = owlHead({ ...o, x: e[0] - p[0], y: e[1] - p[1] }), kn = H.at("knob"), u = S.hand ?? 0;
  const r = u > 0.01 ? limb({ from: [lerp(1500, 1000, u), 2150], to: [lerp(1250, kn.x, u), lerp(kn.y + 420, kn.y, u)], k: 440, sleeve: "gdress", size: "woman", owner: "gma.R", side: -1, bend: 1, pose: "fist", aim: 215 }) : null;
  return camera(S.cam, H.out + H.back + clipTo(H.hole, h.back + h.front) + H.mid + H.front + H.light + (r ? r.arm + r.hand.svg : ""));
}
// the cradle he has just left: nothing in it but wood, the blanket pulled out over the front edge
const emptyCradle = (v, t, rock) => { const c = PR.cradle({ ...v, t, blanket: null, rock }), a = c.at.rimL, b = c.at.rimR; return { svg: c.svg + PR.blanket({ mode: "edge", x: lerp(a[0], b[0], 0.2), y: lerp(a[1], b[1], 0.2) - 4, w: v.w * 0.27, t, u: 0.5, rot: rock * 0.5 }).svg }; };
// ================================================================= TILES (3c)   feather { x, y, w, rot, lift }, nico x, y, k = his head; shade [x, y, a, b] under him; rock
export function tiles(F0, t) {
  const F = memo(F0), S = F(t), H = SH.room("TILES", t, S.set ?? {}), G = gmaIn("TILES", F, t, rimOf("TILES")), L = luzIn("TILES", F, t, rimOf("TILES")), N = nicoIn("TILES", F, t, { side: 1, col: E.rim, a: 0.8 });
  const c = emptyCradle(V.TILES.cradle, t, S.rock ?? 0);
  return camera(S.cam, H.out + H.back + H.mid + G.svg + L.svg + c.svg + (S.shade ? `<path d="${ell(S.shade)}" fill="${M.floorD}" opacity=".6"/>` : "") + N.svg + feather(t, S.feather && { shadow: true, ...S.feather }) + H.front + H.light);
}
// ================================================================= CRADLE (4a)   rock deg
export function cradle(F0, t) {
  const F = memo(F0), S = F(t), H = SH.room("CRADLE", t, S.set ?? {}), L = luzIn("CRADLE", F, t, rimOf("CRADLE")), c = emptyCradle(V.CRADLE.cradle, t, S.rock ?? 0);
  return camera(S.cam, H.out + H.back + H.mid + L.svg + c.svg + H.front + H.light);
}
// ================================================================= LFACE (4b), EAR (5b), SLIT (21a): faces
export function lface(F0, t) { const F = memo(F0), S = F(t), H = SH.room("LFACE", t, S.set ?? {}), L = luzIn("LFACE", F, t, rimOf("LFACE")); return camera(S.cam, H.out + H.back + H.mid + L.svg + H.front + H.light); }
export function ear(F0, t) {
  const F = memo(F0), S = F(t), H = SH.room("EAR", t, S.set ?? {}), rim = rimOf("EAR"), L = luzIn("EAR", F, t, null), G = gmaIn("EAR", F, t, rim);
  return camera(S.cam, H.out + H.back + H.mid + G.back + G.front + L.svg + G.hands + H.front + H.light);
}
export function slit(F0, t) {
  const F = memo(F0), S = F(t), L = luzIn("SLIT", F, t, null), H = SH.room("SLIT", t, { eye: L.at.eyeL, ...(S.set ?? {}) });
  return camera(S.cam, H.out + H.back + H.mid + L.svg + H.front + H.light);
}
// ================================================================= BOLT (5a)   feather: with Nico in the doorway behind them
export function bolt(F0, t) {
  const F = memo(F0), S = F(t), H = SH.room("BOLT", t, S.set ?? {}), rim = rimOf("BOLT"), N = nicoIn("BOLT", F, t, { side: -1, col: E.moonRim, a: 0.9 }), L = luzIn("BOLT", F, t, rim), G = gmaIn("BOLT", F, t, rim);
  return camera(S.cam, H.out + H.back + clipTo(H.hole, feather(t, S.feather && { shadow: true, ...S.feather }) + N.svg) + H.mid + G.back + G.front + L.svg + clipTo("M-200 0H560V1920H-200Z", G.at.armR ?? "") + G.hands + H.front + H.light);
}
// ================================================================= DEEP (5c)   the basket tips with Nico's own pose (tip = when he is gone); outside = he is over the sill (clipped to the doorway); dim = how dark the two in front are
export function deep(F0, t) {
  const F = memo(F0), S = F(t), H = SH.room("DEEP", t, S.set ?? {}), rim = { side: 1, col: E.moonRim, a: 0.9 }, N = nicoIn("DEEP", F, t, rim), L = luzIn("DEEP", F, t, rim), G = gmaIn("DEEP", F, t, rim);
  const b = PR.basket({ ...V.DEEP.basket, ...(S.basket ?? {}), flip: true, tip: S.nico ? N.at.tip ?? 0 : S.tip ?? 1 }), f = feather(t, S.feather && { shadow: true, ...S.feather });
  return camera(S.cam, H.out + H.back + H.mid + (S.featherOut ? clipTo(H.hole, f) : f) + (S.outside ? clipTo(H.hole, N.svg) + b.svg : b.svg + N.svg) + H.light + `<g style="filter:brightness(${S.dim ?? 0.62})">${G.back + G.front + L.svg + G.hands}</g>` + H.front);
}
// ================================================================= SHEETS (6)
export function sheets(F0, t) {
  const F = memo(F0), S = F(t), Y = YD.yard("SHEETS", t, S.set ?? {}), v = V.SHEETS.heads;
  const h = owl("hang", { ...v.owl, t, rim: { side: -1, col: E.moonRim, a: 1 }, rim2: { side: 1, col: E.rim, a: 0.9 }, ...(S.owl?.st ?? {}) }, S.owl?.head ?? {}), N = nicoIn("SHEETS", F, t, { side: -1, col: E.moonRim, a: 0.9 });
  return camera(S.cam, Y.back + YD.castShadow({ x: v.nico.x + 20, y: 1765, rx: 300, ry: 46 }, "SHEETS", { a: 0.5 }) + h.svg + Y.mid + N.svg + Y.front + Y.light);
}
// ================================================================= JUMP (7a)   gate { u, up }, stray [strayFeathers options], shadow (castShadow), behind = Luz is still behind the basket
export function jump(F0, t) {
  const F = memo(F0), S = F(t), Y = YD.yard("JUMP", t, S.set ?? {}), L = luzIn("JUMP", F, t, { side: 1, col: E.moonRim, a: 0.9 }), b = PR.basket({ ...V.JUMP.basket, tip: 1 }), g = S.gate;
  return camera(S.cam, Y.back + (S.shadow ? YD.castShadow(S.shadow, "JUMP", { a: S.shadow.a ?? 0.45 }) : "") + (S.behind ? L.svg + b.svg : b.svg + L.svg) + Y.mid + Y.front + Y.light) + (g && g.u > 0 && g.up < 1 ? gate(g.u, { up: g.up, t }) : "") + (S.stray ?? []).map((q) => strayFeathers(t, q)).join("");
}
// ================================================================= SOCK (7b)   sock { x, y, h, rot, flop } | null (between her front and her hands; sockOver = still in the air, before her)
export function sock(F0, t) {
  const F = memo(F0), S = F(t), Y = YD.yard("SOCK", t, S.set ?? {}), L = luzIn("SOCK", F, t, { side: -1, col: E.moonRim, a: 0.9 }), q = S.sock ? PR.sock({ t, ...S.sock }).svg : "";
  return camera(S.cam, Y.back + Y.mid + L.back + L.front + (S.sockOver ? L.hands + q : q + L.hands) + Y.front + Y.light) + (S.stray ?? []).map((z) => strayFeathers(t, z)).join("");
}
// ================================================================= HOME (20)
export function home(F0, t) {
  const F = memo(F0), S = F(t), H = SH.room("HOME", t, S.set ?? {}), rim = rimOf("HOME"), L = luzIn("HOME", F, t, rim), G = gmaIn("HOME", F, t, rim), N = nicoIn("HOME", F, t, null);
  return camera(S.cam, H.out + H.back + H.mid + L.svg + G.back + G.front + N.svg + G.hands + H.front + H.light);
}
// ================================================================= OURS (22a)   hand 0..1 = Grandma's hand comes onto her shoulder from behind
export function ours(F0, t) {
  const F = memo(F0), S = F(t), N = LN.lane("OURS", t, S.set ?? {}), L = luzIn("OURS", F, t, { side: -1, col: E.rim, a: 0.8 }), sh = L.at.shoulderR;
  const g = S.hand ? gma("handIn", { to: [sh[0] - 6, sh[1] + 20], from: [sh[0] + 420, sh[1] + 60], k: 500, u: S.hand }) : NONE;
  const o = N.at("opening"), her = clipTo(`M-200 -200H1300V${o.y1}H-200Z`, L.back + L.front) + L.hands;   // no hand of Grandma: her arm came from outside the wall   // until the leaf is past her she is inside the room
  return camera(S.cam, N.back + ((S.set?.leaf ?? 1) < 0.62 ? clipTo(`M${o.x0} ${o.y0}H${o.x1}V${o.y1}H${o.x0}Z`, her) : her) + N.front + N.light);
}

// ================================================================= THE SHOTS
const floorK = {}, kOf = (v) => (floorK[v] ??= SH.room(v, 0, {}).k);   // the set's own depth scale (numbers only)
const tips = (leafL, leafR) => { const H = SH.room("WIN", 0, { leafL, leafR }); return [H.at("tipL"), H.at("tipR")]; };
const SHOTS = {
  1(t, x) {
    const a = x.t0, F = (q) => { const s = q - a; return {
      cam: { z: 1 + 0.05 * eio(s / 2.45), at: [745, 240] },
      owl: { st: { open: 0.5 }, head: { smile: 1 + 0.12 * mv(q, x.cues.smile, 0.35), tip: 26 * mv(s, 0.4, 1.5), bristle: 0.14 * (1 - mv(s, 0.1, 0.35)) } },
      luz: { pose: "candle", st: { candle: [V.WIN.candle.x, V.WIN.candle.y] }, head: { expr: { from: "curious", to: "wary", u: mv(s, 1.7, 0.4) }, talk: x.talk("L19", q), yaw: 128 - 6 * mv(s, 0.05, 0.4) + 4 * mv(s, 1.5, 0.5), roll: -2 + idle(q, 1.2, 2), pitch: -8 } },
      nico: { pose: "reach", dy: LOW, head: { yaw: -24 + idle(q, 3, 1), pitch: -26, roll: -9 + idle(q, 2, 3), look: [-0.3, -1], expr: "happy", talk: 0.35 + 0.35 * Math.max(0, Math.sin(s * 9)) * mv(s, 0.3, 0.3), blink: 0 } },
      cradle: { rock: 1.6 * Math.sin(s * 2.6) } }; };
    return win(F, t);
  },
  2(t, x) {
    const a = x.t0, nt = x.word("L20", 1) ?? a + 0.6, F = (q) => { const s = q - a, n = mv(q, nt, 0.2); return {
      cam: { z: 1 + 0.06 * eio(s / 1.83), at: [540, 880] },
      gma: { pose: "door", st: { lean: idle(q, 0.6, 1) }, head: { yaw: 10, pitch: -2 + 4 * back(q, nt, 0.3, 0.15), roll: idle(q, 0.8, 3), expr: { from: "knowing", to: "narrowed", u: n }, look: [0.15, -0.12], under: 1, talk: x.talk("L20", q) } } }; };
    return gdoor(F, t);
  },
  "3a"(t, x) {
    const a = x.t0, slam = a + 0.6;
    const F = (q) => { const s = q - a, lL = 1 - keys(s, [[0.3, 0], [0.6, 1, "in"], [0.74, 1], [0.86, 0.62, "out"], [1.2, 0.72]]), lR = 1 - keys(s, [[0.15, 0], [0.45, 1, "in"], [0.74, 1], [0.86, 0.62, "out"], [1.2, 0.72]]), [tL, tR] = tips(lL, lR), d = back(s, 0.2, 0.35, 0.08); return {
      cam: { z: 1.05, at: [745, 240], d: [kick(q, slam, 4), kick(q, slam + 0.02, 6)] }, flame: 1 - 0.35 * mv(q, slam, 0.06) * (1 - mv(q, slam + 0.1, 0.4)),
      set: { leafL: lL, leafR: lR, bolt: 0, dust: clamp((q - slam) / 0.8) }, cutHer: 70 * eio((Math.min(lL, lR) - 0.2) / 0.6),
      owl: true ? { st: { open: 0.5 * (1 - mv(s, 0, 0.15)), x: 745 - 95 * mv(s, 0.62, 0.12) }, head: { smile: 1.12, tip: 26 + 9 * clamp(s / 0.6) - 25 * mv(s, 0.62, 0.12) } } : null,
      gma: { pose: "throw", x: 575 + keys(s, [[0, 760], [0.17, 0, "out"]]), y: 800, k: 300, st: { u: 1, lean: keys(s, [[0, -9], [0.25, 4], [0.6, -3, "in"], [0.85, 0]]), swing: keys(s, [[0, 1], [0.3, -1], [0.62, 0.8], [0.95, 0]]), armL: [lerp(tL.x + 18, 372, mv(s, 0.5, 0.14)), lerp(640, 770, mv(s, 0.4, 0.2))], armR: [lerp(tR.x - 18, 778, mv(s, 0.36, 0.12)), lerp(640, 770, mv(s, 0.3, 0.2))] }, head: { yaw: 178 + 14 * mv(s, 0.62, 0.25), pitch: 0 } },
      luz: { pose: "candle", st: { candle: [V.WIN.candle.x + 62 * d, V.WIN.candle.y + 70 * d], duck: d }, head: { expr: "wary", yaw: 128 - 8 * mv(s, 0.65, 0.25) } },
      nico: { pose: "lookDown", dy: LOW, st: { lean: 5 * mv(s, 0.4, 0.5) }, head: { yaw: 12 + 26 * mv(s, 0.1, 0.4), pitch: 6 + 12 * mv(s, 0.2, 0.6), look: [0.7, 0.8], expr: "curious" } },
      cradle: { rock: 1.2 * Math.sin(s * 2.6 + 1) },
      feather: s > 0.1 ? { x: 968 + 40 * Math.sin((s - 0.1) * 6.5), y: lerp(1150, 1760, clamp((s - 0.1) / 0.95)), w: 215, rot: 28 * Math.cos((s - 0.1) * 6.5), curl: 0.6 } : null }; };
    return win(F, t);
  },
  "3b"(t, x) {
    const a = x.t0, F = (q) => { const s = q - a; return {
      cam: { z: 1 + 0.035 * s / 1.57, at: [540, 860], d: [kick(q, a + 1.3, 5), kick(q, a + 1.1, 4)] },
      set: { gap: keys(s, [[0, 190], [0.9, 96, "lin"], [1.1, 0, "in"]]), bolt: keys(s, [[1.14, 0], [1.3, 1, "in"]]) }, eye: [530, 800],
      owl: { smile: 1.12, roll: 6, look: [keys(s, [[0.4, -0.75], [0.52, 0.1, "out"], [0.9, 0.45]]), 0.1] }, hand: mv(s, 0.66, 0.34) }; };
    return gap(F, t);
  },
  "3c"(t, x) {
    const a = x.t0, kf = kOf("TILES"), F = (q) => { const s = q - a, ph = s * 1.9;
      const fl = keys(s, [[0, 1330], [0.8, 1440, "lin"], [1.6, 1555, "lin"], [2.35, 1660, "lin"]]), k = 390 * kf(fl) / kf(1600), nx = keys(s, [[0, 560], [0.8, 590], [1.6, 540], [2.35, 575]]);
      const fy = keys(s, [[0, 1440], [0.28, 1530, "out"], [0.72, 1540], [1.0, 1640, "out"], [1.5, 1650], [1.76, 1775, "out"], [2.35, 1795]]), fx = keys(s, [[0, 500], [0.28, 560, "out"], [0.72, 562], [1.0, 480, "out"], [1.5, 484], [1.76, 590, "out"], [2.35, 600]]); return {
      cam: { z: 1 + 0.03 * s / 2.33, at: [540, 1300] }, rock: 5 * Math.cos(s * 4.2) * Math.exp(-s * 0.5),
      gma: { pose: "tiny", st: { view: "back" }, head: { yaw: 180 + idle(q, 4, 1) } }, luz: { pose: "tiny", head: { yaw: 172 + idle(q, 5, 2) } },
      nico: { pose: "crawlFront", x: nx, y: fl - 1.42 * k, k, st: { phase: ph, lean: 3 * Math.sin(ph * 2 * PI) }, head: { yaw: idle(q, 6, 0) + (fx - nx) * 0.06, pitch: 4, look: [clamp((fx - nx) / 160, -1, 1), 0.75], expr: { from: "happy", to: "laugh", u: bump(s, 1.0, 0.5) }, talk: 0.35 + 0.4 * Math.max(0, Math.sin(s * 11)) } }, shade: [nx, fl + 4, k * 0.9, k * 0.13],
      feather: { x: fx, y: fy, w: 520 * kf(fy) / kf(1700), rot: -8 + 16 * Math.sin(fy / 45), lift: 0.6 * Math.max(bump(s, 0, 0.3), bump(s, 0.74, 0.3), bump(s, 1.5, 0.3)), curl: 0.4 } }; };
    return tiles(F, t);
  },
  "4a"(t, x) {
    const a = x.t0, F = (q) => { const s = q - a; return {
      cam: { z: 1 + 0.035 * s / 1.13, at: [540, 1300] }, rock: 8.5 * Math.cos(s * 5.2) * Math.exp(-s * 0.55),
      luz: { pose: "turn", st: { u: clamp((s + 0.05) / 0.45), breath: s > 0.6 ? 0.2 : 1 }, head: { yaw: 96 - 88 * eio((s + 0.08) / 0.34), pitch: 4 + 8 * mv(s, 0.42, 0.25), look: [keys(s, [[0, -0.8], [0.2, 0]]), keys(s, [[0.3, 0.2], [0.48, 1]])], expr: { from: "relief", to: "dread", u: mv(s, 0.6, 0.2) }, talk: x.talk("L04", q), blink: 0 } } }; };
    return cradle(F, t);
  },
  "4b"(t, x) {
    const a = x.t0, sh = x.LINE.L22.at, F = (q) => { const s = q - a, w = mv(q, sh - 0.1, 0.2), end = mv(q, x.LINE.L22.voEnd + 0.05, 0.3), b = sh - a; return {
      cam: { z: 1 + 0.05 * s / 2.03, at: [540, 960] },
      luz: { pose: "bust", st: { arms: { from: "down", to: "both", u: mv(q, sh - 0.12, 0.35) }, breath: 1.4, leanAdd: -4 * w + 2 * end, drop: -0.05 * mv(s, 0.18, 0.2) }, head: { yaw: keys(s, [[0.13, 4], [0.32, 34], [b - 0.05, 34], [b + 0.16, -30], [1.4, -26], [1.75, -14]]), roll: 3 * w - 2 * end, pitch: -4 * w, look: [keys(s, [[0, 0], [0.09, 1], [b - 0.1, 1], [b, -0.8], [1.45, -0.7], [1.6, 0.7]]), 0], expr: { from: "dread", to: "panic", u: mv(s, 0.05, 0.25) }, talk: x.talk("L22", q), blink: 0 } } }; };
    return lface(F, t);
  },
  "5a"(t, x) {
    const a = x.t0, hit = x.LINE.L01.at + 0.05, br = (x.word("L01", 6) ?? 14.63) + 0.2, cr = x.LINE.L01.at + 0.75, b = V.BOLT.bolt, F = (q) => { const s = q - a, pull = keys(q, [[a, 0.2], [hit, 1, "in"], [hit + 0.12, 0.35, "out"], [hit + 0.4, 0.45]]), j = kick(q, hit, 5), u = eio((q - hit + 0.16) / 0.16), n = mv(q, br, 0.22), nx = 1060 - 58 * (q - cr); return {
      cam: { z: 1 + 0.045 * s / 3.83, at: [480, 1000], d: [j, -j] }, set: { doorOpen: 0.3 },
      luz: { pose: "bolt", st: { armL: [b.x - 44 + pull * 8, b.y + 4], armR: [b.x + 44 + pull * 8, b.y - 6], pull, leanAdd: 3 * n }, head: { yaw: keys(q, [[a, -58], [hit + 0.12, -58], [hit + 0.4, -30], [br, -32], [br + 0.28, 38]]), pitch: keys(q, [[hit, 6], [hit + 0.4, -6]]), look: [keys(q, [[a, -0.9], [hit + 0.04, -0.6], [hit + 0.16, 0.9]]), -0.45 * mv(q, hit + 0.04, 0.12)], expr: { from: "brave", to: "wide", u: mv(q, hit + 0.02, 0.15) * 1 }, talk: x.talk("L02", q) } },
      gma: { pose: "clamp", dx: -34 + 16 * (1 - u), dy: -14, k: 330, st: { armR: { to: [b.x + 52 + 190 * (1 - u) ** 2, b.y - 30 + 90 * (1 - u) ** 2], pose: "hold", aim: 178, side: -1, elbow: [560, 1372] }, armL: null, lean: -3 - 3 * u }, head: { yaw: keys(q, [[a, -52], [hit + 0.3, -42]]), pitch: 10, roll: idle(q, 0.8, 1), look: [-0.7, 0.45], expr: "command", talk: x.talk("L01", q) } },
      nico: q > cr - 0.2 ? { pose: "crawlSide", x: nx, y: 1432, k: 112, st: { flip: true, phase: (q - cr) * 0.87 }, head: { expr: "happy", look: [-1, 0.6], talk: 0.3 } } : null,
      feather: q > cr - 0.7 ? { x: nx - 185 - 30 * Math.sin(q * 5), y: 1650, w: 130, rot: 190 + 12 * Math.sin(q * 5) } : null }; };
    return bolt(F, t);
  },
  "5b"(t, x) {
    const a = x.t0, br = x.word("L05", 4) ?? 18.06, F = (q) => { const s = q - a, u = back(s, 0, 0.32, 0.05), h = mv(q, br, 0.3); return {
      cam: { z: 1 + 0.09 * eio(s / 3.77), at: [440, 940] },
      luz: { pose: "ear", dx: -120 - 34 * (1 - u), st: { breath: 1 - h, leanAdd: 3 * u }, head: { yaw: 14 - 12 * mv(s, 0.4, 0.5), roll: 4 * u + idle(q, 0.5, 2) * (1 - h), pitch: 1, look: [keys(q, [[a + 0.35, 0.5], [a + 0.5, -0.5], [br, -0.6], [br + 0.12, -1], [br + 1.0, -1], [br + 1.12, -0.3], [br + 1.42, -0.35], [br + 1.52, -1]]), keys(q, [[br + 1.0, 0], [br + 1.12, -0.5], [br + 1.5, 0]])], expr: { from: "listen", to: "wide", u: 0.55 * h }, blink: s > 0.6 && s < 0.76 ? 1 - Math.abs(s - 0.68) / 0.08 : 0 } },
      gma: { pose: "ear", dx: 70 * (1 - u), st: { armL: null, armR: { to: [672, 1050], pose: "open", aim: -104, side: 1, elbow: [1010, 1470] }, lean: -3 * u }, head: { yaw: -62, pitch: 3, roll: -2 + idle(q, 0.7, 1), expr: "whisper", look: [-0.5, 0.1], talk: x.talk("L05", q) } } }; };
    return ear(F, t);
  },
  "5c"(t, x) {
    const a = x.t0, b = { ...V.DEEP.basket, x: 822, w: 215 }, k0 = 135, nx0 = b.x - 115, kf = kOf("DEEP"), F = (q) => { const s = q - a, u = keys(s, [[0.75, 0.05], [1.0, 0.22, "lin"], [1.6, 0.5, "lin"], [2.0, 0.6, "lin"], [2.5, 0.8, "lin"], [3.0, 1, "lin"]]), gone = clamp((s - 3.0) / 1.4), g = eio(gone), pre = 1 - clamp(s / 0.95); return {
      cam: { z: 1.02 + 0.045 * eio(s / 4.7), at: [820, 1240], d: [-40, 0] }, set: { doorOpen: keys(s, [[2.3, 0.12], [3.0, 1]]) },
      feather: s < 0.95 ? { x: keys(s, [[0, 830], [0.85, 985, "in"]]), y: keys(s, [[0, 1470], [0.85, 1385, "in"]]), w: 130 - 40 * clamp(s / 0.85), rot: -24 + 14 * Math.sin(s * 8) } : null, featherOut: s > 0.6,
      nico: s < 4.45 ? { pose: "pullUp", x: nx0 - 96 * pre + keys(s, [[3.0, 0], [3.55, 60], [4.42, 375, "lin"]]), y: b.y - 1.05 * k0 + 62 * pre - 58 * g, k: k0 * lerp(1, kf(1470) / kf(1400), pre) * (1 - 0.2 * gone), st: { flip: true, u, phase: s < 1 ? s * 1.7 : s > 2.9 ? s * 2.3 : 0 } } : null, outside: gone > 0.35,
      basket: b, luz: { pose: "backPair", dx: -34, st: { breath: 0.8, plait: { mode: "down", wind: 22 * bump(s, 2.5, 1.4), swing: 10 * bump(s, 2.6, 1.2) } }, head: { yaw: 162 - 62 * mv(s, 4.33, 0.4), pitch: 2, expr: "listen", roll: idle(q, 0.8, 1) } },
      gma: { pose: "backPair", dx: -48, st: { lean: idle(q, 0.7, 2) }, head: { yaw: -150, pitch: 5, expr: "whisper", talk: x.talk("L05", q), roll: -3 + idle(q, 1, 1) } } }; };
    return deep(F, t);
  },
  6(t, x) {
    const a = x.t0, F = (q) => { const s = q - a, cl = Math.max(0, Math.sin(PI * clamp((s - 2.05) / 0.62))) ** 0.7; return {
      cam: { z: 1 + 0.035 * eio(s / 3.3), at: [510, 1130] }, set: { gust: 0.15 + 0.1 * Math.sin(s * 1.3) },
      owl: { st: { headScale: 1.15, drop: 0.14 * mv(s, 0.5, 0.8), swing: (z) => { const p = z - a; return 15 * Math.exp(-p * 0.55) * Math.cos(p * 5.2) + 5 * bump(p, 0.5, 0.8); } }, head: { roll: 162, yaw: 0, pitch: -15, rim: null, rim2: null, pale: 0.7, chin: 0.075, brow: 1, eye: { ry: 0.86, tilt: -10 }, smile: 1.2 * mv(s, 1.6, 0.4), look: [0, -1.9] } },
      nico: { pose: "sitLaugh", st: { up: 1 - 0.12 * Math.max(0, Math.sin(s * 6)) * (1 - cl), clap: cl, lean: idle(q, 1.6, 1) }, head: { pitch: -24, roll: 3 * Math.sin(s * 3.1) + 4 * cl, expr: { from: "happy", to: "laugh", u: keys(s, [[0, 0.1], [0.7, 0.85], [1.2, 0.3], [1.75, 0.1], [2.1, 1]]) }, look: [0, -1], talk: 0.45 + 0.35 * Math.max(0, Math.sin(s * 10.5)) + 0.2 * mv(s, 2, 0.3) } } }; };
    return sheets(F, t);
  },
  "7a"(t, x) {
    const a = x.t0, F = (q) => { const s = q - a, air = s < 0.55, u = clamp(s / 0.55), px = lerp(566, 520, u); return {
      cam: { z: 1 + 0.035 * s / 2.23, at: [540, 900], d: [0, kick(q, a + 0.55, 7) + kick(q, a + 1.32, 6)] }, behind: u < 0.45, set: { gust: Math.max(bump(s, 0.45, 0.5) * 0.6, bump(s, 1.25, 0.9)), dust: s < 1.28 ? 0 : clamp((s - 1.28) / 0.9) },
      luz: air ? { pose: "leap", x: px, y: lerp(830, 700, u) - 480 * u * (1 - u), k: lerp(175, 262, u), st: { u }, head: { yaw: 0, expr: "shout", talk: x.talk("L06", q), look: [0, 0.1] } }
        : { pose: "stand", x: 520, y: 700, k: 262, st: { u: clamp((s - 0.55) / 0.3), arms: "out", breath: 1.8, leanAdd: idle(q, 1.4, 1) }, head: { yaw: keys(s, [[1.45, 0], [1.68, -34], [1.9, -34], [2.15, 26]]), pitch: -8 * mv(s, 1.35, 0.25), look: [keys(s, [[1.4, 0], [1.5, -1], [1.82, -1], [1.94, 1]]), -0.4], expr: { from: "shout", to: "wide", u: mv(s, 0.62, 0.2) }, talk: x.talk("L06", q) } },
      shadow: air ? { x: px, y: lerp(1440, 1880, u), rx: 130, a: 0.3 } : null,
      gate: { u: clamp((s - 0.5) / 0.35), up: clamp((s - 1.3) / 0.2) }, stray: [{ at: a + 1.3, n: 9, from: [540, 900], power: 1500, size: 120, seed: 4 }, { at: a + 1.36, n: 5, box: [120, -160, 960, 260], size: 95, seed: 9 }] }; };
    return jump(F, t);
  },
  "7b"(t, x) {
    const a = x.t0, F = (q) => { const s = q - a, f = clamp((s - 0.25) / 0.35), dip = bump(s, 0.6, 0.35), calm = 1 - mv(s, 0.1, 0.9); return {
      cam: { z: 1 + 0.05 * s / 1.5, at: [540, 1180] }, set: { gust: 0.9 * calm }, sockOver: true,
      sock: s > 0.22 ? { flat: true, x: 172 + 372 * f ** 5, y: lerp(-150, 1404, f ** 1.25) + 26 * dip, h: 246, rot: lerp(-150, -14, f), flop: 0.8 * Math.sin(s * 14) * (1 - mv(s, 0.52, 0.2)) } : null,   // past the sheet, beside her cheek, into her hands
      luz: { pose: "bust", st: { arms: "open", breath: 1.2, drop: 0.03 * dip, plait: { mode: "over", wind: 20 * calm } }, head: { yaw: 3 + idle(q, 1.5, 1), pitch: keys(s, [[0.25, -16], [0.42, -14], [0.72, 15]]), roll: keys(s, [[0.6, 0], [1.1, -4]]), look: [0, keys(s, [[0.24, -1], [0.56, 0.9, "in"], [0.7, 1]])], expr: { from: "wide", to: "dread", u: mv(s, 0.85, 0.4) }, talk: 0.28 * mv(s, 0.9, 0.35), blink: 0 } },
      stray: [{ at: a - 0.3, n: 6, box: [60, -120, 1000, 700], size: 90, seed: 12 }] }; };
    return sock(F, t);
  },
  20(t, x) {
    const a = x.t0, hr = x.cues.learned[0] + 0.4, F = (q) => { const s = q - a, die = mv(q, hr + 0.04, 0.32), ge = mv(q, hr - 0.06, 0.12), lg = 1 - die; return {
      cam: { z: 1 + 0.045 * eio(s / 2.8), at: [540, 900], d: [0, kick(q, a + 0.2, 6)] }, set: { bar: keys(s, [[0, 0.25], [0.2, 1, "in"], [0.28, 0.94], [0.35, 1]]), fire: 0.85 - 0.3 * die },
      luz: { pose: "door", st: { laugh: lg * mv(s, 0.1, 0.35), breath: 2 * lg + 0.3 }, head: { yaw: keys(q, [[a, 25], [hr + 0.08, 20], [hr + 0.36, 4]]), expr: { from: "laugh", to: "cold", u: die }, talk: Math.max(x.talk("L16", q), lg * 0.3 * Math.max(0, Math.sin(q * 17)) * mv(q, x.LINE.L16.voEnd, 0.1)), look: [0.4 - 1.1 * mv(q, hr + 0.04, 0.1), 0], blink: 0 } },
      gma: { pose: "carry", st: { cord: false, lean: idle(q, 1.4, 1, 0.3) * lg }, head: { yaw: -20, pitch: 8 - 8 * ge, roll: -7 + 5 * ge, expr: { from: "thankful", to: "alarm", u: ge }, blink: 0, look: [-0.8 * ge, 0] } },
      nico: { pose: "arm", st: { armR: [862 + 6 * Math.sin(q * 5), 1085 + 8 * Math.sin(q * 4.1)], grab: 0.5 + 0.5 * Math.sin(q * 5) }, head: { expr: { from: "happy", to: "curious", u: mv(q, hr + 0.12, 0.25) }, look: [0.5 * lg, -0.6 * lg], talk: 0.35 * lg * (0.5 + 0.5 * Math.sin(q * 9)) } } }; };
    return home(F, t);
  },
  "21a"(t, x) {
    const a = x.t0, b0 = x.cues.breaths[0][0], F = (q) => { const s = q - a, w = mv(q, b0 + 0.06, 0.16); return {
      cam: { z: 1 + 0.06 * eio(s / 2.1), at: [520, 860] }, set: { slit: keys(s, [[0.2, 0.05], [0.6, 0.7], [2.1, 1]]) },
      luz: { pose: "slit", st: { breath: 1 - w, leanAdd: -2 * mv(s, 0.2, 0.5) }, head: { yaw: -35 - 4 * mv(s, 0.2, 0.5), pitch: 0, roll: idle(q, 0.6, 1) * (1 - w), look: [-0.9, 0.1 - 0.1 * w], expr: { from: "listen", to: "wide", u: w }, blink: s > 0.62 && s < 0.76 ? 1 - Math.abs(s - 0.69) / 0.07 : 0 } } }; };
    return slit(F, t);
  },
  "22a"(t, x) {
    const a = x.t0, by = x.word("L17", 6) ?? 95.7, F = (q) => { const s = q - a, u = back(s, 0, 0.24, 0.1), p = mv(q, by + 0.25, 0.35); return {
      cam: { z: 1 + 0.04 * eio(s / 2.7), at: [560, 900], d: [kick(q, a + 0.2, 7), 0] }, set: { leaf: u, wind: 0.5 },
      luz: { pose: "shoutOut", dy: -84 - 26 * u + 10 * p, dx: -30 * (1 - u) + 26 * p, st: { breath: 1.6, leanAdd: -5 * u + 9 * p }, head: { yaw: 15 - 8 * u, pitch: -3 + 5 * p, roll: 2 * Math.sin(q * 5) * x.talk("L17", q) + 3 * p, look: [-0.25, -0.05], expr: { from: "scream", to: "panic", u: 0.6 * p }, talk: x.talk("L17", q), tear: p * 0.6, blink: 0 } }, hand: mv(q, by - 0.05, 0.25) }; };
    return ours(F, t);
  },
};
export function draw(shot, t, x) { return SHOTS[shot](t, x); }
export const shotIds = ["1", "2", "3a", "3b", "3c", "4a", "4b", "5a", "5b", "5c", "6", "7a", "7b", "20", "21a", "22a"];
