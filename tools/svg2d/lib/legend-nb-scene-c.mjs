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
import { sleeveMarks } from "./folklore/cast/nb-people-close.mjs";
import { act, shadowOf } from "./folklore/base/people/noppera.mjs";
const { M, E, clamp, lerp, mix } = NB, V = NP.VIEWS;
const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (a, b, t) => ss((t - a) / (b - a)), out3 = (u) => 1 - (1 - clamp(u)) ** 3, bump = (a, b, t) => Math.sin(clamp((t - a) / (b - a)) * Math.PI);
const rimWarm = (side, a = 0.9) => ({ side, col: E.lampRim, a }), rimMoon = (side, a = 0.8) => ({ side, col: E.moonRim, a });
const cam = (c, s) => `<g transform="${NP.cam(c?.z ?? 1, c?.at ?? [540, 960], c?.d ?? [0, 0], c?.rot ?? 0)}">${s}</g>`;
const head = (h) => h.back + h.front + h.feat;

// ---------------------------------------------------------------- outside
function door(s) {   // { door, wife: act state, shiro: act state, knock }
  const S = house("DOOR", s.t, { door: s.door ?? 0, knock: s.knock ?? 0, wind: s.wind ?? 0.5 }), w = s.wife ? act("wife", "DOOR", s.wt ?? s.t, { rim: rimWarm(-1), ...s.wife }) : null, m = act("shiro", "DOOR", s.mt ?? s.t, { rim: rimWarm(1), ...s.shiro });
  return cam(s.cam, S.back + (w ? w.back + w.front : "") + S.mid + m.back + m.front + S.front + S.light);
}
function doorfar(s) {
  const S = house("DOORFAR", s.t, { door: 0, warm: s.warm ?? 0.8, fog: 1, wind: 0.6 }), m = act("shiro", "DOOR", s.t, { do: "alone", x: 545, y: 834, k: 118, rim: rimWarm(1, 0.7), ...s.shiro });
  return cam(s.cam, S.back + S.mid + m.back + m.front + S.front + S.light);
}
function shadows(s) {   // { talk, back 0..1, lift 0..1, chime: hits }
  const sh = `<g fill="${mix(M.frameD, "#0c0608", 0.55)}"><path d="${shadowOf("shiro", s.t, s.talk ?? 0)}"/><path d="${shadowOf("wife", s.t, 0)}"/></g>`, S = house("SHADOWS", s.t, { shadows: sh, dim: 0.7 * (s.back ?? 0), fog: 0.8 });
  let g = ""; if (s.back > 0) { const G = NG.ghost("back", { t: s.t, u: s.back, lift: s.lift ?? 1 }), c = TH.chime({ x: G.at.grip[0], y: G.at.grip[1], r: V.SHADOWS.chime.r, t: s.t, lit: 0.5, ...TH.ringing(s.bt ?? s.t, s.hits ?? [], 0.3) }); g = G.back + G.front + c.svg + G.hand + (c.light ?? ""); }
  return cam(s.cam, S.back + S.mid + g + S.front + S.light);
}
function pushout(s) {
  const S = house("PUSHOUT", s.t, { door: s.door ?? 1, warm: s.warm ?? 1, fog: 1 }), m = act("shiro", "PUSHOUT", s.t, { rim: rimWarm(1, 0.9 * (s.door ?? 1)), ...s.shiro });
  return cam(s.cam, S.back + S.mid + (s.hands ?? "") + m.back + m.front + S.front + S.light);
}
function clothlane(s) {
  const S = house("CLOTHLANE", s.t, { wind: 1 }), g = act("guard", "CLOTHLANE", s.t, { rim: rimWarm(-1, 0.6), ...s.guard });
  return cam(s.cam, S.back + g.back + g.front + S.mid + S.front + S.light);
}
// the thing with his face: a head of P, flat on the skin, crooked; brow 0..1 = the first eyebrow is wiped (32)
function husbandOf(view, s) {
  const v = { ...V[view].heads.husband, ...(s.at ?? {}) }, h = shiroHead({ ...v, quiet: true, t: s.t, expr: s.expr ?? "kind", talk: s.talk ?? 0, blink: s.blink ?? 0, look: s.look, seed: 9, rim: s.rim, under: s.under });
  let hd = h, w = null; if (s.brow > 0) { w = SK.wipeFace({ front: h.front, feat: NG.borrowed({ ...h, front: "" }, { k: v.k, crooked: s.crooked ?? 0.7, t: s.t }), at: h.at, k: v.k, u: s.brow, only: "brow", side: "L", pal: "skin", yaw: v.yaw }); hd = { ...h, front: w.face }; }
  const g = NG.ghost("husband", { head: hd, k: v.k, view, t: s.t, crooked: s.crooked ?? 0.7, hands: s.hands, noFace: !!w, neck: s.neck, size: s.size, under: s.under });
  return { ...g, h, wipe: w };
}
function couple(s) {
  const S = house("COUPLE", s.t, { wind: 0.4 }), H = husbandOf("COUPLE", { t: s.t, rim: rimWarm(1, 0.6), ...s.husband }), w = act("wife", "COUPLE", s.t, { rim: rimWarm(1, 0.7), ...s.wife }), m = act("guard", "COUPLE", s.t, { rim: rimWarm(1), ...s.guard });
  return cam(s.cam, S.back + H.back + H.front + w.back + S.mid + m.back + m.front + H.hand + w.front + S.front + S.light);
}
function last(s) {
  const S = house("LAST", s.t, { wind: 0.3 }), H = husbandOf("LAST", { t: s.t, rim: rimWarm(1, 0.6), ...s.husband }), w = act("wife", "LAST", s.t, { rim: rimWarm(1, 0.7), ...s.wife }), m = act("guard", "LAST", s.t, { rim: rimWarm(1), ...s.guard }), c = TH.chime({ ...V.LAST.chime, t: s.t, lit: 0.8, ...TH.ringing(s.t, s.hits ?? [], 0.35) });
  return cam(s.cam, S.back + w.back + w.front + H.back + H.front + S.mid + c.svg + H.hand + m.back + m.front + S.front + S.light + (c.light ?? ""));
}
const prints = (s) => { const S = house("PRINTS", s.t, { wind: 0.5 }); return cam(s.cam, S.back + S.mid + S.front + S.light); };

// ---------------------------------------------------------------- inside
function entry(s) {   // { door, bolt, watch, shiro, wife }
  const S = room("ENTRY", s.t, { door: s.door ?? 1, bolt: s.bolt ?? 0, watch: s.watch }), a = act("shiro", "ENTRY", s.t, { rim: rimWarm(1, 0.7), ...s.shiro }), b = act("wife", "ENTRY", s.t, { rim: rimWarm(1, 0.8), ...s.wife });
  return cam(s.cam, S.back + a.back + b.back + a.front + b.front + S.mid + S.front + S.light);
}
function tea(s) {   // { pour 0..2, level, tilt, shiro, wife }
  const S = room("TEA", s.t, { steam: 1, cup: s.level ?? 0, pot: false }); let P = null;
  const w = act("wife", "TEA", s.t, { rim: rimWarm(-1, 0.7), hold: { R: ([x, y]) => { P = CL.teapot({ x: x - 30, y: y + 130, s: 250, tilt: s.tilt ?? 20, dir: -1 }); return P.svg; } }, ...s.wife }), m = act("shiro", "TEA", s.t, { rim: rimWarm(1, 0.7), ...s.shiro });
  const pr = P && s.pour > 0 && s.pour < 2 ? CL.pour(P.at.spout, [S.at.cup[0], S.at.cup[1] + 8], s.pour, s.t) : "";
  return cam(s.cam, S.back + w.back + m.back + S.mid + pr + w.front + m.front + S.front + S.light);
}
function her(s) { const S = room("HER", s.t, {}), w = act("wife", "HER", s.t, { rim: rimWarm(-1, 0.7), ...s.wife }); return cam(s.cam, S.back + w.back + w.front + S.mid + S.front + S.light); }
function cloth(s) {   // { c: [x, y, ang] the cloth on his face, shiro, wife }
  const S = room("CLOTH", s.t, { steam: 1 }), [x, y, ang] = s.c, m = act("shiro", "CLOTH", s.t, { rim: rimWarm(-1, 0.8), ...s.shiro }), w = act("wife", "CLOTH", s.t, { rim: rimWarm(-1, 0.6), grips: { R: [x + 40, y] }, ...s.wife }), c = CL.wetCloth({ form: "pad", x, y, w: 230, ang, t: s.t, drip: 0.5 });
  return cam(s.cam, S.back + m.back + m.front + w.back + c.svg + w.front + S.mid + S.front + S.light);
}
function yes(s) {   // { shiro, gone 0..1 (his mouth on the cloth), c: wetCloth state, hand: whiteHand state, ink: { talk, a } }
  const S = room("YES", s.t, { low: 1, big: 1 }), v = V.YES.heads.shiro, m = act("shiro", "YES", s.t, { rim: rimWarm(-1, 0.8), under: 0.5, ...s.shiro }), c = CL.wetCloth({ t: s.t, under: 0.5, ...s.c });
  return cam(s.cam, S.back + m.back + m.front + S.mid + c.svg + (s.hand ? NG.whiteHand({ ...s.hand(c.at), t: s.t }).svg : "") + S.front + S.light + (v ? "" : ""));
}
function hands(s) {
  const S = room("HANDS", s.t, {}), [a, b] = S.at.hands, c = CL.wetCloth({ form: "lay", x: S.at.cloth[0], y: S.at.cloth[1], w: 300, t: s.t }), h = (p, sd) => NG.whiteHand({ x: p[0], y: p[1], size: 380, ang: sd * 24, side: sd, pose: "lap", rim: false, t: s.t }).svg;
  return cam(s.cam, S.back + S.mid + c.svg + h(a, 1) + h(b, -1) + S.front + S.light);
}
function overus(s) {   // { wife | husband, over 0..2, blot }
  const S = room("OVERUS", s.t, { low: 1 }); let p = "";
  if (s.wife) { const w = act("wife", "OVERUS", s.t, { rim: rimWarm(-1, 0.7), under: 0.4, ...s.wife }); p = w.back + w.front; }
  if (s.husband) { const H = husbandOf("OVERUS", { t: s.t, under: 0.4, rim: rimWarm(-1, 0.7), ...s.husband }), c = s.chime ? TH.chime({ x: H.at.grip[0], y: H.at.grip[1], r: V.OVERUS.chime.r, t: s.t, lit: 0.8, ...s.chime }) : null; p = H.back + H.front + (c?.svg ?? "") + H.hand + (c?.light ?? ""); }
  return cam(s.cam, S.back + p + S.mid + S.front + S.light) + (s.over > 0 && s.over < 2 ? CL.clothOver(s.over, { t: s.ct ?? s.t, blot: s.blot }) : "");
}
const marksOf = (s) => cam(s.cam, `<rect x="-130" y="-130" width="1340" height="2180" fill="${M.wallID}"/>` + sleeveMarks(s.m).svg);

// ---------------------------------------------------------------- the shots
const D = {
  15(t, x) { const L = t - x.t0; return door({ t: t, cam: doorCam(t, x), mt: L, knock: Math.max(...x.cues.knocks.map((k) => (t >= k ? 1 - clamp((t - k) / 0.16) : 0))), shiro: { T: { knocks: x.cues.knocks.map((k) => k - x.t0) }, talk: x.talk("L16", t) } }); },
  16(t, x) { const L = t - x.t0; return door({ t: t, cam: doorCam(t, x), mt: L, wt: L, door: seg(x.cues.doorOpen, x.cues.doorOpen + 0.4, t), wife: { talk: x.talk("L17", t) }, shiro: { do: "relief", T: { at: 0.5 } } }); },
  17(t, x) { const L = t - x.t0, c = x.cues, r = (k) => k - x.t0; return entry({ t: L, cam: { z: 1.02 + 0.04 * x.u, at: [540, 960] }, door: 1 - seg(c.doorShut - 0.35, c.doorShut + 0.02, t), bolt: clamp((t - c.bolt + 0.18) / 0.3), watch: t > c.watch[0] && t < c.watch[1] ? (t - c.watch[0]) / (c.watch[1] - c.watch[0]) : undefined, shiro: { T: { out: r(c.reach), caught: r(c.catch), free: r(c.doorShut) - 0.5 } }, wife: { T: { catch: r(c.catch), push: r(c.doorShut) - 0.4, bolt: r(c.bolt) } } }); },
  18(t, x) { const c = x.cues, u = clamp((t - c.back) / (x.t1 - c.back)); return shadows({ t: t, talk: x.talk("L19", t), back: u, lift: seg(c.chime18 - 0.5, c.chime18, t), hits: [[c.chime18, 0.8]], cam: { z: lerp(1.45, 1, seg(c.back - 1.2, c.back + 0.7, t)), at: [640, 900] } }); },
  19(t, x) { const c = x.cues, r = (k) => k - x.t0; return tea({ t: t - x.t0, cam: { z: 1 + 0.05 * x.u, at: [560, 1100] }, pour: seg(c.pour, c.pour + 0.2, t) + seg(c.pour + 0.95, c.pour + 1.15, t), level: 0.8 * clamp((t - c.pour - 0.1) / 0.9), tilt: 24 - 20 * seg(c.pour + 0.9, c.pour + 1.2, t), wife: { T: { out: r(c.seesHand) - 0.4 } }, shiro: { T: { see: r(c.seesHand), ask: r(x.word("L20", 1)) }, talk: x.talk("L20", t) } }); },
  "20a"(t, x) { return her({ t: t - x.t0, cam: { z: 1 + 0.05 * x.u, at: [540, 900] }, wife: { talk: x.talk("L21", t), expr: { from: "blank", to: "smile", u: NG.smileLate(t, x.cues.smileLate, 0) }, blink: 0 } }); },
  "20b"(t, x) { return marksOf({ cam: { z: 1 + 0.03 * x.u }, m: { t: t - x.t0, wet: 0.15, rub: t - x.cues.rub[0] > 0 ? t - x.cues.rub[0] : undefined, stop: x.cues.rub[1] - x.cues.rub[0] } }); },
  21(t, x) { const v = V.CLOTH.heads.shiro, u = seg(x.cues.clothOn, x.cues.clothStops, t); return cloth({ t: t - x.t0, cam: { z: 1 + 0.05 * x.u, at: [520, 900] }, c: [v.x + lerp(20, 90, u), v.y + lerp(-130, 90, u), lerp(-6, 14, u)], wife: { talk: x.talk("L22", t) } }); },
  22(t, x) { const v = V.YES.heads.shiro; return yes({ t: t - x.t0, c: { form: "lay", x: v.x, y: v.y - 210, w: 440, ang: -4 }, shiro: { talk: x.talk("L23", t) } }); },
  23(t, x) { const v = V.YES.heads.shiro; return yes({ t: t - x.t0, c: { form: "hang", x: 830, y: 1330, w: 420, hold: [860, 1010] }, shiro: { expr: "shock", face: "noMouth" } }); },
  "24a"(t, x) { return marksOf({ cam: { z: 1 + 0.03 * x.u }, m: { t: t - x.t0 } }); },
  "24b"(t, x) { return hands({ t: t - x.t0, cam: { z: 1 + 0.03 * x.u, at: [540, 980] } }); },
  "24c"(t, x) { return prints({ t: t, cam: { z: 1 + 0.03 * x.u, at: [540, 900] } }); },
  26(t, x) { return overus({ t: t - x.t0, cam: { z: 1 }, wife: { talk: x.talk("L26", t) }, over: clamp((t - x.cues.clothDown) / (x.t1 - x.cues.clothDown)) }); },
  27(t, x) { return overus({ t: t - x.t0, cam: { z: 1 }, husband: {}, over: 1 + clamp((t - x.cues.clothOff) / 0.7) }); },
  "28a"(t, x) { return pushout({ t: t - x.t0, door: 1 - seg(x.cues.doorShut28 - 0.35, x.cues.doorShut28, t) }); },
  "28b"(t, x) { return doorfar({ t: t - x.t0, cam: { z: 1.04 - 0.04 * x.u, at: [545, 900] } }); },
  "30b"(t, x) { return clothlane({ t: t - x.t0, cam: { z: 1 + 0.05 * x.u, at: [560, 900] } }); },
  31(t, x) { return couple({ t: t - x.t0, guard: { talk: x.talk("L29", t) } }); },
  32(t, x) { return last({ t: t - x.t0, husband: { talk: x.talk("L30", t), brow: seg(x.cues.lastWipe, x.cues.black, t) } }); },
};
const doorCam = (t, x) => ({ z: 1.02 + 0.05 * clamp((t - x.T["15"]) / (x.T["17"] - x.T["15"])), at: [430, 960] });
export const SHOTS = ["15", "16", "17", "18", "19", "20a", "20b", "21", "22", "23", "24a", "24b", "24c", "26", "27", "28a", "28b", "30b", "31", "32"];
export const draw = (shot, t, x) => D[shot](t, x);
void head; void rimMoon; void out3; void bump;
