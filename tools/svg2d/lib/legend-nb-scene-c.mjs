// Was it like this? (Noppera-bo): THE SCENES, part C: the house, 15-24, 26-28, 30b-32 (SC, 24 Dec 2026). Sets = legend-nb-house / -room, cloths and tea things = -cloth, people = base/people/noppera, the creature = cast/nb-ghost, wiped skin = cast/nb-skin.
// ============================== USAGE ==============================
//   import * as C from "./legend-nb-scene-c.mjs";      C.draw(shot, t, x) -> the frame body (the board has done resetIds + NB.mood and adds grade, vignette, grain)
//   Framings, each a plain state -> whole frame body, right layer order inside:
//     door 15 16 | doorfar 28b | entry 17 | shadows 18 | tea 19 | her 20a | cloth 21 | yes 22 23 (one take) | hands 24b | prints 24c | overus 26 27 (one take under the cloth) | pushout 28a | clothlane 30b | couple 31 | last 32;   20b, 24a = the marks (SB's marks, else the piece itself)
//   Every state has { t (seconds of the shot), cam: { z, at, d, rot } }. Pure functions: no state, no random, no clock. Times come from the kit x (cues, words, LINE), never bare.
// ===================================================================
import * as NB from "./legend-nb-look.mjs";
import * as NP from "./legend-nb-plan.mjs";
import * as CL from "./legend-nb-cloth.mjs";
import * as TH from "./legend-nb-things.mjs";
import { house } from "./legend-nb-house.mjs";
import { room } from "./legend-nb-room.mjs";
import * as NG from "./folklore/cast/nb-ghost.mjs";
import * as SK from "./folklore/cast/nb-skin.mjs";
import { shiroHead } from "./folklore/cast/nb-heads.mjs";
import { marks } from "./legend-nb-scene-b.mjs";
import { logArm, logHand } from "./limbs.mjs";
import { act, shadowOf } from "./folklore/base/people/noppera.mjs";
const { M, E, clamp, lerp, mix } = NB, V = NP.VIEWS;
const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (a, b, t) => ss((t - a) / (b - a)), out3 = (u) => 1 - (1 - clamp(u)) ** 3, bump = (a, b, t) => Math.sin(clamp((t - a) / (b - a)) * Math.PI);
const rimWarm = (side, a = 0.9) => ({ side, col: E.lampRim, a });
const cam = (c, s) => `<rect x="-20" y="-20" width="1120" height="1960" fill="${M.beamD}"/><g transform="${NP.cam(c?.z ?? 1, c?.at ?? [540, 960], c?.d ?? [0, 0], c?.rot ?? 0)}">${s}</g>`;

// a long sleeve round a white wrist, from the edge of the picture: W wrist px, F where it leaves the picture, w0 / w1 half widths; kind "kim" (hers, indigo + waves) | "coat" (the seller's, torn, striped). Only inserts: the hand itself is NG.whiteHand
function sleeve(W, F, w0, w1, t, o = {}) {
  const l = Math.hypot(F[0] - W[0], F[1] - W[1]) || 1, f = [(F[0] - W[0]) / l, (F[1] - W[1]) / l], sd = o.side ?? 1, nn = [-f[1] * sd, f[0] * sd], A = (u, v, h = 0) => [W[0] + f[0] * u * l + nn[0] * v * lerp(w0, w1, clamp(u)), W[1] + f[1] * u * l + nn[1] * v * lerp(w0, w1, clamp(u)) + h * w0 + 0.03 * w0 * Math.sin(t * 1.9 + u * 4)], kim = o.kind !== "coat", c = kim ? M.kim : M.coatG, dk = kim ? M.kimD : M.coatGD, li = kim ? M.kimL : M.coatGL;
  const cuff = kim ? [A(0, -1), A(-0.012, -0.4), A(0.0, 0.4), A(0.01, 1.05)] : Array.from({ length: 9 }, (_, i) => A(i % 2 ? 0.05 : -0.02 - 0.03 * NB.hash(i + 3), -1.05 + 2.1 * i / 8)), O = [...cuff, ...(kim ? [A(0.05, 1.5, 0.5), A(0.2, 1.55, 0.8), A(0.4, 1.25, 0.5)] : [A(0.3, 1.05)]), A(0.7, 1.02), A(1.1, 1), A(1.1, -1), A(0.6, -1.02), A(0.25, -1.06)], d = kim ? NB.smoothPath(O, true, 0.6) : CL.poly(O); let g = CL.fil(NB.smoothPath([A(-0.1, 0.15), A(0.3, 0.3), A(0.7, 0.15), A(1.2, 0.3), A(1.2, 1.4), A(0.5, 2, 1), A(-0.1, 2, 0.6)]), dk, 0.8);
  if (kim) { let w = ""; for (let i = 0; i < 8; i++) { const [x, y] = A(0.14 + 0.13 * i, i % 2 ? 0.42 : -0.38), z = 0.36 * w0; for (const k of [1, 0.64, 0.3]) w += NB.taper([0, 0.25, 0.5, 0.75, 1].map((u) => [x - z * k * Math.cos(u * Math.PI), y - z * 0.7 * k * Math.sin(u * Math.PI)]), 2, 2, 0.05 * w0, i); } g += CL.fil(w, M.kimP, 0.75); }
  else for (let i = 0; i < 6; i++) g += CL.brush([A(-0.05, -0.85 + i * 0.34), A(0.5, -0.8 + i * 0.32), A(1.1, -0.85 + i * 0.34)], 4, 5, M.stripe, 0.6);
  g += CL.brush([A(0.02, -0.7), A(0.22, -0.4), A(0.5, -0.5)], 3, 0.06 * w0, dk, 0.95, 0.06 * w0) + CL.brush([A(0.04, 0.1), A(0.3, 0.2), A(0.62, 0.0)], 3, 0.05 * w0, dk, 0.95, 0.08 * w0) + CL.brush([A(0.1, -0.9), A(0.5, -0.88), A(1.05, -0.86)], 4, 5, li, 0.9, 6) + (kim ? CL.brush(cuff.map(([x, y]) => [x + f[0] * 0.07 * w0, y + f[1] * 0.07 * w0]), 0.13 * w0, 0.13 * w0, M.collar, 1) : "");
  return CL.fil(d, c) + CL.clipTo(d, g) + CL.line(d, clamp(w0 * 0.065, 4.5, 8.5), 3);
}
// a white hand of the two, with its sleeve: { x, y, ang, size, pose, side, from: [x, y], w1, kind, .. }
function handIn(t, h) { const H = NG.whiteHand({ rim: false, ...h, t }); return { hand: H.svg, sleeve: sleeve(H.wrist, h.from, h.w0 ?? H.w * 0.95, h.w1 ?? H.w * 1.7, t, { kind: h.kind, side: h.hang ?? 1 }), at: H }; }

// ---------------------------------------------------------------- outside
function door(s) {   // { door, wife: act state, shiro: act state, knock }
  const S = house("DOOR", s.t, { door: s.door ?? 0, knock: s.knock ?? 0, wind: s.wind ?? 0.5 }), w = s.wife ? act("wife", "DOOR", s.wt ?? s.t, { rim: rimWarm(-1), ...s.wife }) : null, m = act("shiro", "DOOR", s.mt ?? s.t, { rim: rimWarm(1), ...s.shiro });
  return cam(s.cam, S.back + (w ? w.back + w.front : "") + S.mid + m.back + m.front + S.front + S.light);
}
function doorfar(s) {
  const S = house("DOORFAR", s.t, { door: 0, warm: s.warm ?? 0.8, fog: 1, wind: 0.6 }), m = act("shiro", "DOOR", s.t, { do: "alone", x: 545, y: 834, k: 118, rim: rimWarm(1, 0.7), ...s.shiro });
  return cam(s.cam, S.back + S.mid + CL.fogBand(-160, 1240, 1560, 130, s.t, 3, 0.4) + m.back + m.front + S.front + CL.fogBand(-160, 1240, 1790, 170, s.t, 9, 0.6, M.fogL) + S.light);
}
function shadows(s) {   // { talk, back 0..1, lift 0..1, chime: hits }
  const sh = `<g fill="${mix(M.frameD, "#0c0608", 0.55)}"><path d="${shadowOf("shiro", s.t, s.talk ?? 0)}"/><path d="${shadowOf("wife", s.t, 0)}"/></g>`, S = house("SHADOWS", s.t, { shadows: sh, dim: 0.7 * (s.back ?? 0), fog: 0.8 });
  let g = ""; if (s.back > 0) { const G = NG.ghost("back", { t: s.t, u: s.back, lift: s.lift ?? 1 }), c = TH.chime({ x: G.at.grip[0], y: G.at.grip[1], r: V.SHADOWS.chime.r, t: s.t, lit: 0.5, ...TH.ringing(s.bt ?? s.t, s.hits ?? [], 0.3) }); g = G.back + G.front + c.svg + G.hand + (c.light ?? ""); }
  return cam(s.cam, S.back + S.mid + g + S.front + S.light);
}
function pushout(s) {   // s.hands: (at of the man) -> { under: sleeves + hands behind him, inside the doorway, over: hands that lie on his shoulders }
  const S = house("PUSHOUT", s.t, { door: s.door ?? 1, warm: s.warm ?? 1, fog: 1 }), m = act("shiro", "PUSHOUT", s.t, { rim: rimWarm(1, 0.9 * (s.door ?? 1)), ...s.shiro }), h = s.hands ? s.hands(m.at) : { under: "", over: "" };
  return cam(s.cam, S.back + h.under + S.mid + m.back + h.over + m.front + S.front + S.light);
}
function clothlane(s) {
  const S = house("CLOTHLANE", s.t, { wind: 1 }), g = act("guard", "CLOTHLANE", s.t, { rim: rimWarm(-1, 0.6), ...s.guard });
  return cam(s.cam, S.back + g.back + g.front + S.mid + S.front + S.light);
}
// one half of the borrowed face is wiped away (32): line = how far down (0 crown .. 1 chin). The half at the screen's left goes brow, eye, cheek, mouth corner; the other half goes on looking
function halfWiped(h, k, yaw, line, t, run) {
  const c = h.at.crown, d = h.at.chin, cx = (c[0] + d[0]) / 2, H = d[1] - c[1], feat = NG.borrowed({ ...h, front: "" }, { k, crooked: 0.7, t }), inv = (v) => 0.5 - Math.sin(Math.asin(1 - 2 * clamp(v, 0.003, 0.997)) / 3), W = SK.wipeFace({ front: "", feat: "", at: h.at, k, u: inv((line - 0.16) / 0.86), pal: "skin", yaw, t, seed: 11, ink: 1.15, run });
  const E1 = Array.from({ length: 12 }, (_, i) => { const v = -0.1 + 1.25 * i / 11; return [cx - 0.035 * k + (0.02 * Math.sin(i * 2.1) + 0.012 * Math.sin(i * 4.7)) * k, c[1] + v * H]; }), e = E1.map((p) => p.map((n) => Math.round(n)).join(" ")).join("L"), a = NB.uid("hl"), b = NB.uid("hr");
  return { face: `${h.front}<clipPath id="${a}"><path d="M-300 -300L${e}L-300 2300Z"/></clipPath><clipPath id="${b}"><path d="M1500 -300L${e}L1500 2300Z"/></clipPath><g clip-path="url(#${b})">${feat}</g><g clip-path="url(#${a})"><clipPath id="${a}n"><rect x="-300" y="${Math.round(c[1] + (line + 0.02) * H)}" width="1800" height="2300"/></clipPath><g clip-path="url(#${a}n)">${feat}</g>${W.face}</g>`, y: c[1] + line * H, cx };
}
// the thing with his face: a head of P, flat on the skin, crooked; half 0..1 = how far down the hand has wiped one half of it (32)
function husbandOf(view, s) {
  const v = { ...V[view].heads.husband, ...(s.at ?? {}) }, h = shiroHead({ ...v, quiet: true, t: s.t, expr: s.expr ?? "kind", talk: s.talk ?? 0, blink: s.blink ?? 0, look: s.look, seed: 9, rim: s.rim, under: s.under });
  let hd = h, w = null; if (s.half > 0) { w = halfWiped(h, v.k, v.yaw, s.half, s.t, s.run); hd = { ...h, front: w.face }; }
  const g = NG.ghost("husband", { head: hd, k: v.k, view, t: s.t, crooked: s.crooked ?? 0.7, hands: s.hands, noFace: !!w, neck: s.neck ?? (view === "OVERUS" ? undefined : "man"), size: s.size, under: s.under });
  return { ...g, h, wipe: w };
}
// her right arm (COUPLE): from her own shoulder S in the long indigo sleeve to the wrist W, over his shoulder; the bag of the sleeve hangs behind him. The hand is a white one of the two, laid flat, lobes toward us
function wifeArm(S, W, k, t, ang) {
  const l = Math.hypot(W[0] - S[0], W[1] - S[1]) || 1, f = [(W[0] - S[0]) / l, (W[1] - S[1]) / l], n = [-f[1], f[0]], A = (u, v, d = 0) => [S[0] + f[0] * u * l + n[0] * (v + 0.05 * Math.sin(u * Math.PI)) * k + 0.012 * k * Math.sin(t * 2 + u * 3) * d, S[1] + f[1] * u * l + n[1] * v * k + d * k];
  const L = [A(-0.12, 0.2), A(0.1, 0.275), A(0.4, 0.275), A(0.75, 0.3), A(0.97, 0.33)], R = [A(0.97, -0.26), A(0.7, -0.25), A(0.4, -0.24), A(0.12, -0.235), A(-0.12, -0.16)], bag = [A(0.55, 0.2), A(0.62, 0.4, 0.25), A(0.8, 0.42, 0.6), A(1.0, 0.3, 0.66), A(1.0, -0.2, 0.62), A(0.97, -0.24)], c = mix(M.kim, M.kimL, 0.22), D = NB.smoothPath([...L, ...R], true, 0.5), lw = Math.max(3.6, 0.0175 * k), B = NB.smoothPath(bag, true, 0.6), top = NB.smoothPath([A(-0.4, 0.02), A(-0.2, 0.2), A(0.1, 0.2), A(0.1, -0.2), A(-0.2, -0.16)], true, 0.5);
  let w = ""; for (const [u, v] of [[0.2, -0.05], [0.46, 0.1], [0.72, -0.08]]) { const [x, y] = A(u, v), z = 0.11 * k; for (const q of [1, 0.64, 0.3]) w += NB.taper([0, 0.25, 0.5, 0.75, 1].map((e) => [x - z * q * Math.cos(e * Math.PI), y - z * 0.75 * q * Math.sin(e * Math.PI)]), 2, 2, 0.017 * k, u * 9); }
  const size = 0.92 * k, r = ang * Math.PI / 180, H = NG.whiteHand({ x: W[0] + Math.sin(r) * 0.3 * size, y: W[1] - Math.cos(r) * 0.3 * size, size, ang, side: -1, pose: "shoulder", rim: false, t });
  logArm({ owner: "wife.R", shoulder: S, elbow: null, wrist: W, k: 1, headH: k, headW: 0.8 * k, handLen: 0.5 * k, sleeveW: 0.55 * k, cuff: W, glove: W, side: true, fore: 0.9 }); logHand({ owner: "wife.R", wrist: W, tip: H.tip, grip: H.grip, pose: "rest", k: 1, headH: k, big: true });
  return { sleeve: CL.fil(B, mix(c, M.kimD, 0.55)) + CL.line(B, lw, 3) + CL.fil(D, c) + CL.clipTo(D, CL.fil(NB.smoothPath([A(-0.2, -0.1), A(0.3, -0.12), A(0.8, -0.1), A(1.1, -0.12), A(1.1, -0.5), A(-0.2, -0.5)], true, 0.5), M.kimD, 0.55) + CL.fil(w, M.kimP, 0.9) + CL.brush([A(0.9, 0.1), A(0.68, 0.16), A(0.5, 0.08)], 3, 0.05 * k, M.kimD, 0.9, 0.05 * k)) + CL.brush(L, lw, lw, E.ink, 1) + CL.brush(R, lw, lw, E.ink, 1) + ((d) => CL.fil(d, mix(M.kimD, E.ink, 0.35)) + CL.line(d, lw, 3))(NB.smoothPath([A(0.975, 0.33), A(0.93, 0.05), A(0.965, -0.26), A(1.05, -0.12), A(1.07, 0.1)], true, 0.7)), hand: H.svg };
}
function couple(s) {   // s.lay: (her at) -> { W, ang, over } or undefined: her arm is on its way to his shoulder / lies on it
  const S = house("COUPLE", s.t, { wind: 0.4, tub: null }), H = husbandOf("COUPLE", { t: s.t, rim: rimWarm(1, 0.6), ...s.husband }), w = act("wife", "COUPLE", s.t, { rim: rimWarm(1, 0.7), ...(s.lay ? { hideArm: "R" } : {}), ...s.wife }), m = act("guard", "COUPLE", s.t, { rim: rimWarm(1), ...s.guard }), y = s.lay?.(w.at), a = y ? wifeArm(w.at.shoulders.R, y.W, w.at.k, s.t, y.ang) : null;
  const c = TH.chime({ x: S.at.chimeHook[0], y: S.at.chimeHook[1], r: 24, t: s.t, lit: 0.8, ...TH.ringing(s.t, [], 0.4) });   // his hand comes up from behind the watchman's shoulder (s.behind), then lies on it
  return cam(s.cam, S.back + H.back + H.front + w.back + w.front + S.mid + (a ? a.sleeve + (y.over ? "" : a.hand) : "") + c.svg + (s.behind ? H.hand : "") + m.back + m.front + (s.behind ? "" : H.hand) + (a && y.over ? a.hand : "") + S.front + S.light);
}
function last(s) {
  const S = house("LAST", s.t, { wind: 0.3 }), H = husbandOf("LAST", { t: s.t, rim: rimWarm(1, 0.6), ...s.husband }), w = act("wife", "LAST", s.t, { rim: rimWarm(1, 0.7), ...s.wife }), m = act("guard", "LAST", s.t, { rim: rimWarm(1), ...s.guard }), c = TH.chime({ ...V.LAST.chime, t: s.t, lit: 0.8, ...TH.ringing(s.t, s.hits ?? [], 0.35) });
  return cam(s.cam, S.back + H.back + H.front + w.back + w.front + S.mid + c.svg + H.hand + m.back + m.front + S.front + S.light + (c.light ?? ""));
}
const prints = (s) => { const S = house("PRINTS", s.t, { wind: 0.5 }); return cam(s.cam, S.back + S.mid + S.front + S.light); };

// ---------------------------------------------------------------- inside
function entry(s) {   // { door, bolt, watch, shiro, wife }
  const S = room("ENTRY", s.t, { door: s.door ?? 1, bolt: s.bolt ?? 0, watch: s.watch }), a = act("shiro", "ENTRY", s.t, { rim: rimWarm(1, 0.7), ...s.shiro }), b = act("wife", "ENTRY", s.t, { rim: rimWarm(1, 0.8), ...s.wife });
  return cam(s.cam, S.back + a.back + b.back + a.front + b.front + S.mid + S.front + S.light);
}
function tea(s) {   // { pour 0..2, level, tilt, shiro, wife }: the pot and both hands lie over the table, her white hand right beside his marks
  const S = room("TEA", s.t, { steam: 1, cup: s.level ?? 0, pot: false }), g = [s.pot?.[0] ?? 742, s.pot?.[1] ?? 1062], w = act("wife", "TEA", s.t, { rim: rimWarm(-1, 0.7), grips: { R: [880, 1480] }, ...s.wife }), m = act("shiro", "TEA", s.t, { rim: rimWarm(1, 0.7), front: ["L"], grips: { L: [600, V.TEA.table - 12] }, ...s.shiro }), G = [g[0] + 2 * Math.sin(s.t * 2), g[1]], o = s.out ?? 1;   // her pouring hand is an insert: the long sleeve slides back and there it is, white
  let P = CL.teapot({ x: 0, y: 0, s: 270, tilt: s.tilt ?? 20, dir: -1 }); P = CL.teapot({ x: G[0] - P.at.grip[0], y: G[1] - P.at.grip[1], s: 270, tilt: s.tilt ?? 20, dir: -1 });
  const pr = s.pour > 0 && s.pour < 2 ? CL.pour(P.at.spout, [S.at.cup[0], S.at.cup[1] + 8], s.pour, s.t) : "", H = NG.whiteHand({ x: G[0], y: G[1] + 4, size: 285, ang: s.ang ?? -62, side: s.side ?? 1, pose: s.pose ?? "pour", rim: false, t: s.t }), F = [1230, 1190], q = Math.hypot(F[0] - H.wrist[0], F[1] - H.wrist[1]), d = [(F[0] - H.wrist[0]) / q, (F[1] - H.wrist[1]) / q], wr = [H.wrist[0] + d[0] * lerp(-190, 6, o), H.wrist[1] + d[1] * lerp(-190, 6, o)];
  return cam(s.cam, S.back + w.back + m.back + S.mid + m.front + pr + P.svg + H.svg + sleeve(wr, F, 74, 128, s.t) + S.front + S.light);
}
function her(s) { const S = room("HER", s.t, {}), w = act("wife", "HER", s.t, { rim: rimWarm(-1, 0.7), ...s.wife }); return cam(s.cam, S.back + w.back + w.front + S.mid + S.front + S.light); }
function cloth(s) {   // { c: [x, y, ang] the cloth on his face, on 0..1, shiro, wife }: she strokes, the cloth between her hand and his face
  const S = room("CLOTH", s.t, { steam: 1 }), [x, y, ang] = s.c, m = act("shiro", "CLOTH", s.t, { rim: rimWarm(-1, 0.8), ...s.shiro }), w = act("wife", "CLOTH", s.t, { rim: rimWarm(-1, 0.6), grips: { R: [x + 46, y - 6] }, ...s.wife }), c = CL.wetCloth({ form: "pad", x, y: y + 12, w: 285, ang, t: s.t, drip: 0.7 });
  return cam(s.cam, S.back + m.back + m.front + w.back + c.svg + w.front + CL.steam(x - 60, y - 60, 230, s.t, 0.7, 7) + S.mid + S.front + S.light);
}
function yes(s) {   // 22, 23 = one take. { shiro, take 0..1 (0 his mouth is there, 1 it is on the cloth), c: wetCloth state, hand: (cloth.at) -> handIn state, ink: { talk, a } }
  const S = room("YES", s.t, { low: 1, big: 0, dark: s.dark ?? 0.6 }), c = CL.wetCloth({ t: s.t, under: 0.5, drip: 0.7, ...s.c }), H = s.hand ? handIn(s.t, { kind: "kim", ...s.hand(c.at) }) : null, u = s.take ?? 0; let T = null;
  const take = (h) => { T = SK.takeMouth({ front: "", feat: h.feat, at: h.at, k: V.YES.heads.shiro.k, u, pull: [1, 0.2], pal: "skin" }); return u > 0.001 ? T.face : h.feat; }, m = act("shiro", "YES", s.t, { rim: rimWarm(-1, 1), under: 0.5, feat: take, ...s.shiro }), p = c.at.patch;
  const ink = T && s.ink?.a > 0 ? T.onCloth(p.x + (s.ink.dx ?? 0), p.y + (s.ink.dy ?? 0), s.ink.k ?? 620, s.t, { talk: s.ink.talk, ang: s.ink.ang ?? -4, fade: s.ink.a }) : "";
  const st = s.steam ? CL.steam(p.x, p.y - 60, 330, s.t, s.steam, 4) : "";
  return cam(s.cam, S.back + m.back + m.front + S.mid + (H?.sleeve ?? "") + c.svg + ink + (H?.hand ?? "") + st + S.front + S.light);
}
function hands(s) {   // her two white hands on her lap, still; the wet cloth under them
  const S = room("HANDS", s.t, {}), br = 3 * Math.sin(s.t * 1.7), c = CL.wetCloth({ form: "lay", x: 540, y: 1120, w: 760, ang: 3, t: s.t, drip: 0 }), a = handIn(s.t, { x: 408, y: 985 + br, size: 430, ang: 146, side: -1, pose: "lap", from: [-60, 420], w1: 210, hang: -1 }), b = handIn(s.t, { x: 672, y: 1000 + br, size: 430, ang: 214, side: 1, pose: "lap", from: [1140, 420], w1: 210 });
  return cam(s.cam, S.back + S.mid + c.svg + a.sleeve + a.hand + b.sleeve + b.hand + S.front + S.light);
}
function overus(s) {   // { wife | husband, over 0..2, blot }
  const S = room("OVERUS", s.t, { low: 1 }); let p = "";
  if (s.wife) { const w = act("wife", "OVERUS", s.t, { rim: rimWarm(-1, 0.7), under: 0.4, ...s.wife }); p = w.back + w.front; }
  if (s.husband) { const H = husbandOf("OVERUS", { t: s.t, under: 0.4, rim: rimWarm(-1, 0.7), ...s.husband }), c = s.chime ? TH.chime({ x: H.at.grip[0] + 6, y: H.at.grip[1] + 52, r: V.OVERUS.chime.r, t: s.t, lit: 0.8, ...s.chime }) : null; p = H.back + H.front + H.hand + (c?.svg ?? "") + (c?.light ?? ""); }
  return cam(s.cam, S.back + p + S.mid + S.front + S.light) + (s.over > 0 && s.over < 2 ? CL.clothOver(s.over, { t: s.ct ?? s.t, blot: s.blot }) : "");
}

// ---------------------------------------------------------------- the shots
const doorCam = (t, x) => ({ z: 1.2 + 0.07 * clamp((t - x.T["15"]) / (x.T["17"] - x.T["15"])), at: [420, 1000] });
const D = {
  15(t, x) { const L = t - x.t0, K = x.cues.knocks; const jolt = K.reduce((v, k, i) => v + (t >= k && t < k + 0.2 ? (i % 2 ? -1 : 1) * (1 - (t - k) / 0.2) * Math.sin((t - k) * 60) : 0), 0); return door({ t, cam: { ...doorCam(t, x), d: [5 * jolt, 4 * Math.abs(jolt)] }, mt: L, knock: Math.max(...K.map((k) => (t >= k + 0.02 ? (1 - clamp((t - k - 0.02) / 0.24)) * clamp((t - k) / 0.1) * 1.7 : 0))), shiro: { T: { knocks: K.map((k) => k - x.t0) }, talk: x.talk("L16", t) } }); },
  16(t, x) { const L = t - x.t0; return door({ t, cam: doorCam(t, x), mt: L, wt: L, door: seg(x.cues.doorOpen, x.cues.doorOpen + 0.38, t), wife: { talk: x.talk("L17", t), blink: 0 }, shiro: { do: "relief", T: { at: 0.12 } } }); },
  17(t, x) { const c = x.cues, r = (k) => k - x.t0; return entry({ t: t - x.t0, cam: { z: 1.04 + 0.05 * x.u, at: [540, 1000] }, door: 1 - seg(c.doorShut - 0.32, c.doorShut + 0.02, t), bolt: clamp((t - c.bolt + 0.18) / 0.3), watch: t > c.watch[0] && t < c.watch[1] ? (t - c.watch[0]) / (c.watch[1] - c.watch[0]) : undefined, shiro: { T: { out: r(c.reach), caught: r(c.catch), free: r(c.doorShut) - 0.55 } }, wife: { T: { catch: r(c.catch), push: r(c.doorShut) - 0.42, bolt: r(c.bolt) }, blink: 0 } }); },
  // starts near on the two shadows (nose against egg in one look), then the picture opens and the back is in it
  18(t, x) { const c = x.cues, e = ss((t - c.back + 0.15) / (x.t1 - 0.1 - c.back + 0.15)) * 0.75 + 0.25 * clamp((t - c.back + 0.15) / (x.t1 - 0.1 - c.back + 0.15)), u = 1 - (1 - e) ** (1 / 2.2); return shadows({ t, talk: x.talk("L19", t), back: u, lift: seg(c.chime18 - 0.55, c.chime18, t), hits: [[c.chime18, 1], [c.chime18 + 0.35, 0.5]], cam: { z: lerp(1.45, 1.0, seg(c.back - 1.5, c.back + 0.5, t)) + 0.05 * seg(x.t0, c.back - 1, t), at: [655, 880] } }); },
  19(t, x) { const c = x.cues, r = (k) => k - x.t0; return tea({ t: t - x.t0, cam: { z: lerp(1.06, 1.2, seg(c.seesHand - 0.3, c.seesHand + 0.9, t)), at: [540, 1080] }, pour: seg(c.pour, c.pour + 0.2, t) + seg(c.pour + 0.95, c.pour + 1.15, t), level: 0.8 * clamp((t - c.pour - 0.1) / 0.9), tilt: 22 - 20 * seg(c.pour + 0.9, c.pour + 1.25, t), out: seg(c.pour + 0.15, c.seesHand + 0.1, t), wife: { blink: 0 }, shiro: { T: { see: r(c.seesHand), ask: r(x.word("L20", 1)) }, talk: x.talk("L20", t) } }); },
  "20a"(t, x) { return her({ t: t - x.t0, cam: { z: 1.02 + 0.06 * x.u, at: [540, 900] }, wife: { talk: x.talk("L21", t), expr: { from: "blank", to: { name: "smile", mc: 0.95 }, u: seg(x.cues.smileLate, x.cues.smileLate + 0.3, t) }, look: [0, 0.05], blink: 0 } }); },
  "20b"(t, x) { return marks({ t: t - x.t0, wet: 0.15, rub: t - x.cues.rub[0], z: 1.12 + 0.04 * x.u, px: [520, 940] }); },
  21(t, x) {
    const v = V.CLOTH.heads.shiro, c = x.cues, on = seg(x.t0, c.clothOn, t), u = clamp((t - c.clothOn) / (c.clothStops - c.clothOn)), e = lerp(u, ss(u), 0.6), P = [[660, 1090, -20], [v.x + 6, v.y - 118, -8], [v.x + 40, v.y - 20, 4], [v.x + 92, v.y + 78, 16]], q = e * 2, i = Math.min(1, Math.floor(q)), at = P[1 + i].map((a, k) => lerp(a, P[2 + i][k], q - i)), C = at.map((a, k) => lerp(P[0][k], a, on)); C[0] += 7 * Math.sin(e * 9) * on; C[1] += 26 * seg(x.t0 + 0.4, x.t0 + 2.2, t);
    const over = t > x.LINE.L22.voEnd - 0.05 ? 0.55 * bump(x.LINE.L22.voEnd - 0.05, x.LINE.L22.voEnd + 0.22, t) + 0.35 * bump(x.LINE.L22.voEnd + 0.25, x.LINE.L22.voEnd + 0.48, t) : 0;   // her lips go on for a moment after the last word
    return cloth({ t: t - x.t0, cam: { z: 1.06 + 0.08 * x.u, at: [560, 860] }, c: C, wife: { talk: 0.62 * Math.max(x.talk("L22", t), over), blink: 0, expr: { from: "tender", to: "lookAt", u: seg(c.clothStops - 0.1, c.clothStops + 0.3, t) } } }); },
  22(t, x) { return yes(yesAt(t, x)); }, 23(t, x) { return yes(yesAt(t, x)); },
  "24a"(t, x) { return marks({ t: t - x.t0, z: 1.18 + 0.035 * x.u, px: [520, 940] }); },
  "24b"(t, x) { return hands({ t: t - x.t0, cam: { z: 1.02 + 0.035 * x.u, at: [540, 980] } }); },
  "24c"(t, x) { return prints({ t, cam: { z: 1.12 + 0.035 * x.u, at: [520, 900] } }); },
  26(t, x) { return overus(overAt(t, x)); }, 27(t, x) { return overus(overAt(t, x)); },
  "28a"(t, x) {   // four hands could push, two do: his from above (he is too tall), hers from the other door post. They lie over his shoulders from behind, shove, let go and draw back into the light
    const L = t - x.t0, c = x.cues, sh = c.doorShut28, on = L < 0.36, bk = seg(x.t0 + 0.36, x.t0 + 0.8, t), sq = 1 - 0.09 * bump(x.t0 + 0.02, x.t0 + 0.26, t);
    const hands = bk >= 1 ? undefined : (at) => { let under = "", over = ""; for (const [sd, S, kind] of [[-1, "R", "coat"], [1, "L", "kim"]]) {
      const a0 = on ? at : act("shiro", "PUSHOUT", 0.36, {}).at, k = a0.k, sp = a0.shoulders[S], W0 = [sp[0] + sd * 0.04 * k, sp[1] - 0.3 * k], F = [540 + sd * 400, W0[1] - (sd < 0 ? 330 : 190)], W = [lerp(W0[0], F[0], 0.9 * bk), lerp(W0[1], F[1], 0.9 * bk)];
      const size = 0.82 * k * sq, ang = sd < 0 ? 166 : 194, r = ang * Math.PI / 180, H = NG.whiteHand({ x: W[0] + Math.sin(r) * 0.32 * size, y: W[1] - Math.cos(r) * 0.32 * size, size, ang, side: sd, pose: "shoulder", rim: false, t: L }), q = Math.hypot(F[0] - W[0], F[1] - W[1]) || 1;
      under += sleeve([W[0] + (F[0] - W[0]) / q * 14, W[1] + (F[1] - W[1]) / q * 14], [F[0] + sd * 60, F[1] - 40], 62, 96, L, { kind, side: sd }); if (on) over += H.svg; else under = H.svg + under; } return { under, over }; };
    return pushout({ t: L, cam: { z: 1.03 + 0.04 * x.u, at: [540, 900] }, hands, door: 1 - seg(sh - 0.36, sh, t), warm: 1 - 0.55 * seg(sh, sh + 0.4, t) }); },
  "28b"(t, x) { const c = x.cues; return doorfar({ t: t - x.t0, warm: lerp(0.45, 0.25, x.u), cam: { z: 1.26 - 0.07 * x.u, at: [500, 1300] }, shiro: { x: 540, y: 925 - 4 * x.u, k: 132, yaw: lerp(12, -72, seg(c.sob28, c.sob28 + 0.35, t)) } }); },
  "30b"(t, x) { return clothlane({ t: t - x.t0, cam: { z: 1.02 + 0.06 * x.u, at: [560, 900] }, guard: { x: lerp(500, 548, x.u), y: lerp(880, 905, x.u), k: lerp(235, 150, out3(x.u * 0.8) / out3(0.8)) } }); },
  31(t, x) {
    const L = t - x.t0, c = x.cues, r = (k) => k - x.t0, h0 = c.hands31[0], u = seg(h0 - 0.3, h0 + 0.12, t), sm = seg(x.t0 + 0.25, x.t0 + 0.7, t), lo = seg(c.lookOther, c.lookOther + 0.2, t) * (1 - seg(c.lookOther + 0.55, c.lookOther + 0.8, t)), to = [402, 1374 + 5 * Math.sin(L * 6.5)], G = [lerp(452, to[0], ss(u * 1.6)), lerp(1470, to[1], u) - 190 * Math.sin(u * Math.PI)];
    const l1 = r(c.hands31[1]), up = seg(l1 - 0.42, l1 - 0.13, t - x.t0), dw = clamp((L - l1 + 0.13) / 0.13) ** 1.6, br = 3 * Math.sin(L * 6.5) * dw;   // her arm: up from her side behind him, over the edge, down on the cloth at the cue
    const lay = L < l1 - 0.42 ? undefined : (at) => ({ W: [lerp(lerp(at.wrists.R[0], 752, up), 762, dw), lerp(lerp(at.wrists.R[1], 1200, up), 1352 + br, dw)], ang: lerp(lerp(184, 176, up), 202, dw), over: up > 0.97 });
    return couple({ t: L, lay, behind: u < 0.4, cam: { z: 1.14 + 0.05 * x.u, at: [600, 1000] }, guard: { talk: x.talk("L29", t) }, husband: { expr: { from: "calm", to: { name: "kind", mc: 0.8 }, u: sm }, at: { yaw: 4 + 17 * lo }, look: [lerp(0.05, 0.9, lo), lerp(0.55, 0, lo)], hands: u > 0.01 ? [{ to: G, pose: "shoulder", ang: lerp(70, 128, u), side: -1, size: 190, arm: "L" }] : [] }, wife: { expr: { from: "soft", to: "smile", u: sm }, T: { lay: 99 }, yaw: -14 - 34 * lo, look: [lerp(-0.4, -0.9, lo), lerp(0.5, -0.1, lo)], blink: 0 } }); },
  32(t, x) {   // his left hand comes up at the outer side of his face during "this?", lies down on the forehead and wipes at once, slow and even: brow, eye, cheek, chin in 1.15 s like every wipe; then the smeared half stands there and the other eye still looks, until black
    const c = x.cues, L = t - x.t0, w0 = x.word("L30", 3) - 0.12, up = seg(w0, c.lastWipe - 0.1, t), b = clamp((t - c.lastWipe) / 1.15), aft = seg(c.lastWipe + 1.0, c.black - 0.12, t), v = V.LAST.heads.husband, e = b * (0.92 + 0.08 * b), top = v.y - 0.5 * v.k, line = 0.2 + 0.85 * e, hx = v.x - 96 - 12 * e, hy = top + (line + 0.03 * e) * v.k, q = 1 - up, B = (p, m, z) => q * q * p + 2 * q * up * m + up * up * z;
    return last({ t: L, cam: { z: 1.03 + 0.07 * x.u, at: [560, 860] }, hits: [[c.chime32 - x.t0, 1]], guard: { expr: { from: "gasp", to: { name: "breathIn", mo: 0.8, rd: 0.35 }, u: seg(c.breathIn, c.breathIn + 0.45, t) }, T: { breath: c.breathIn - x.t0 }, ...(t > c.lastWipe - 0.4 ? { blink: 0 } : {}) }, wife: { blink: 0, expr: { from: "tooCalm", to: "smile", u: seg(c.breathIn, c.breathIn + 0.4, t) } }, husband: { talk: x.talk("L30", t), expr: { name: "kind", mc: 0.55 }, look: [-0.75, 0.35], half: b > 0 ? line : 0, run: clamp((t - c.lastWipe - 0.9) / 1.6), hands: up > 0.01 ? [{ to: [lerp(B(330, 300, hx), 215, aft ** 0.8), lerp(B(1640, 760, hy), 1600, aft)], pose: "wipe", ang: lerp(lerp(lerp(-14, 58, up), 66, e), 24, clamp(aft * 1.6)), side: -1, size: 320, arm: "L", touch: { id: "husband" } }] : [] } }); },
};
// 22 + 23, one take: the cloth lies on his brow under her white hand; he smiles, yes; it comes down on his mouth, presses, is drawn away to the right, and his mouth is on it
function yesAt(t, x) {
  const c = x.cues, s0 = x.T["22"], v = V.YES.heads.shiro, L = t - s0, dn = seg(c.take - 0.1, c.take + 0.3, t), of = seg(c.off, c.off + 0.55, t), big = seg(c.off + 0.05, c.off + 0.75, t), pr = dn * (1 - of), rub = 6 * Math.sin((t - c.take) * 9) * pr;
  const cx = lerp(lerp(v.x + 6, v.x + 10 + rub, dn), 775, of), cy = lerp(lerp(v.y - 196, v.y + 206, dn), 1190, of) - 70 * Math.sin(of * Math.PI) * 0.6, hold = [lerp(v.x + 150, 806, of), lerp(v.y + 150, 812, of)], w = lerp(lerp(500, 440, dn), 600, of);
  const said = x.LINE.L23.voEnd, ex = t < c.take ? { from: { name: "sleepy", lid: 0.8 }, to: "yes", u: seg(s0 + 0.12, s0 + 0.5, t) } : { from: { from: "yes", to: "sleepy", u: seg(c.take - 0.05, c.take + 0.2, t) }, to: "shock", u: seg(c.eyesOpen - 0.03, c.eyesOpen + 0.12, t) };
  void said; const wk = seg(c.eyesOpen, c.eyesOpen + 0.2, t) * Math.sin((t - c.eyesOpen) * 11);   // his cheeks work, nothing comes
  return { t: L, dark: 0.62 * seg(s0, s0 + 0.9, t), cam: { z: 1.02 + 0.03 * clamp(L / 1.6) + 0.17 * big + 0.02 * seg(c.off + 0.8, x.T["24a"], t), at: [lerp(500, 760, big), lerp(880, 1120, big)] }, take: t < c.take ? 0 : of, steam: 0.8 * (1 - 0.5 * of),
    c: { form: dn <= 0 ? "lay" : dn < 1 ? ["lay", "pad", dn] : of <= 0 ? "pad" : ["pad", "hang", of], x: cx, y: cy, w, ang: lerp(-4, 6, dn) * (1 - of), hold, sag: 0.1 },
    hand: (at) => ({ x: lerp(lerp(v.x + 176, v.x + 170 + rub, dn), at.hold[0], of), y: lerp(lerp(v.y - 212, v.y + 196, dn), at.hold[1] + 14, of), ang: lerp(lerp(-82, -76, dn), -118, of), size: 330, side: 1, pose: of > 0.35 ? "hold" : "wipe", from: [1190, lerp(lerp(760, 1290, dn), 560, of)], w1: 150, hang: 1 }),
    ink: { a: seg(c.off + 0.02, c.off + 0.3, t), k: 760, talk: 0.5 + 0.5 * Math.sin(t * 10.5) * Math.sin(t * 3.7 + 1), ang: -4 }, shiro: { talk: x.talk("L23", t), expr: ex, blink: 0, dy: 5 * wk, roll: 1.5 * wk, look: t > c.eyesOpen ? [lerp(0, 0.75, seg(c.eyesOpen + 0.25, c.eyesOpen + 0.45, t)), lerp(-0.1, 0.6, seg(c.eyesOpen + 0.25, c.eyesOpen + 0.45, t))] : [0, 0.2] } };
}
// 26 + 27, one take: her face over us, the cloth falls over the picture, is drawn off to the other side, and it is he: he tries his smile in three steps, a stop after each
function overAt(t, x) {
  const c = x.cues, s0 = x.T["26"], L = t - s0, cut = x.T["27"], her_ = t < cut - 1e-6, ov = t < c.clothDown ? 0 : her_ ? clamp((t - c.clothDown) / (cut - c.clothDown - 0.02)) : 1 + clamp((t - cut - 0.03) / 0.72), a = c.tryOn, W = (p) => ({ name: "calm", lid: 0.02, er: 1.16, pu: 0.86, crook: 0, ...p }), K = [W({ mc: -0.1 }), W({ mc: 0.4, crook: 1.6, mw: 1.1 }), W({ mc: 0.85, crook: -0.7, mw: 1.15 }), W({ mc: 1.5, mw: 1.55, lo: 0.5, fold: 1 }), W({ mc: 0.65, lo: 0.3, fold: 0.4, bi: 0.2, lid: 0.12, er: 1.08 })], S = [a, a + 0.5, a + 1.0, c.chime27 - 0.35]; let i = 0; while (i < 3 && t >= S[i + 1]) i++;
  const li = seg(c.chime27 - 0.75, c.chime27 - 0.05, t), f = { t: L, ct: t, over: ov, blot: { x: 540, y: 880, k: 600, a: her_ ? seg(0.6, 1, ov) : 1 - seg(1, 1.25, ov) } };
  if (her_) return { ...f, cam: { z: 1.05 + 0.1 * L / (cut - s0), at: [540, 830] }, wife: { talk: x.talk("L26", t), blink: bump(s0 + 1.55, s0 + 1.75, t), expr: "tender", look: [0, 0.35] } };
  return { ...f, cam: { z: 1.03 + 0.06 * (t - cut) / (x.T["28a"] - cut), at: [530, 860] }, husband: { at: { roll: -3 }, crooked: 1, blink: bump(a + 0.72, a + 0.86, t), look: [0, 0.3], expr: { from: K[i], to: K[i + 1], u: t < S[0] ? 0 : seg(S[i], S[i] + 0.2, t) }, hands: [{ to: [lerp(800, 730, li), lerp(1420, 1190, li) + 4 * Math.sin(L * 1.4)], pose: "hold", ang: lerp(-110, -84, li), arm: "R", side: 1, size: 300 }] }, chime: TH.ringing(L, [[c.chime27 - s0, 1]], 0.25) };
}
export const SHOTS = ["15", "16", "17", "18", "19", "20a", "20b", "21", "22", "23", "24a", "24b", "24c", "26", "27", "28a", "28b", "30b", "31", "32"];
export const draw = (shot, t, x) => D[shot](t, x);
