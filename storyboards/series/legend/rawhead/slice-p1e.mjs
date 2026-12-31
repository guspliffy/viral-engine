// Rawhead slice P1-E: shots 9 + 10 (SHOT-SPEC-P1 lines 227-270). Board 27.96-36.25 s.
//   9  27.96-31.09  granLook push 1100 -> 1250: Granny steps in, looks at the cupboard, then back at Tom (L09 narration: mouths shut).
//   10 31.09-36.25  10a granLook push 1250 -> 1400 (Granny's hand on Tom's shoulder, Tom turns his back to the door);
//                   10b from "never" slitOut over { yaw 130, pitch -8 } push 1150 -> 1350 (shot FROM the crack, Granny looks into us).
// People are stock 2D rigs placed on the 3D camera: floor point = cam.project([x, y, 0]), k = cm per head height x px per cm,
// stock yaw = 180 - (world heading - bearing camera->person). Spec beats are moved by (x.t0 - spec start); word beats use x.word.
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RF from "../../../../tools/svg2d/lib/legend-rawhead-furniture.mjs";
import * as RF2 from "../../../../tools/svg2d/lib/legend-rawhead-furniture2.mjs";
import { LK, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play, bridge } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { tom, granny, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { armTo, CM } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { torso, project, unproject, smooth, D2R } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";

// ---------------------------------------------------------------- helpers (local 3-arg clamp, easing)
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => smooth(cl(u));
const seg = (t, a, b) => ease((t - a) / (b - a));           // 0 before a, 1 after b, eased
const lerp = (a, b, u) => a + (b - a) * u;
const wrap = (a) => ((((a % 360) + 540) % 360) - 180);
const blink = (t, times, dur = 0.14) => { let m = 0; for (const b of times) { const u = (t - b) / dur; if (u > 0 && u < 1) m = Math.max(m, 1 - Math.abs(2 * u - 1)); } return m; };
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- the staging (plan cm)
const GRAN_END = [208, 218], TOM_AT = [248, 165], WALK_CM = 14;   // 2 elder steps = 0.56 hh = 14 cm (the stock gait; the spec's 61 cm needs ~9 steps)
const HEAD_G = Math.atan2(TOM_AT[1] - GRAN_END[1], TOM_AT[0] - GRAN_END[0]) / D2R;       // Granny faces Tom: heading -43 (NE)
const HEAD_T0 = HEAD_G + 180;                                                           // Tom faces Granny: 137 (SW)
const HEAD_T1 = 90;                                                                      // Tom after the turn: faces S, back to the door
const GRAN_START = [GRAN_END[0] - WALK_CM * Math.cos(HEAD_G * D2R), GRAN_END[1] - WALK_CM * Math.sin(HEAD_G * D2R)];
const S9 = 27.96, S10 = 31.09, E10 = 36.25, SPEC9 = 27.66, SPEC10 = 30.89;   // board starts / spec starts
const D9 = S9 - SPEC9, D10 = S10 - SPEC10;                                    // 0.30, 0.20: spec beats move by these

const FIRE_PLAN = RF.FIRE_AT;
const TOMP = tom(), GRP = granny();
const AT = actor(TOMP, { dir: 1 }), AG = actor(GRP, { dir: 1 });
const TSTAND = AT.stand(14), GWALK = AG.walk(2), GSTAND = AG.stand(14);
const WALK0 = 1.1, WALK1 = 2.5;        // stock walk(2) clip seconds: first step .. last landing (root travel 0.56 hh)

// world -> screen
const bearing = (c, X, Y) => Math.atan2(Y - c.C[1], X - c.C[0]) / D2R;
const stockYaw = (c, X, Y, theta) => wrap(180 - wrap(theta - bearing(c, X, Y)));
const placeAt = (c, X, Y, cmHH) => { const p = c.project([X, Y, 0]); return { x: p.x, y: p.y, k: cmHH * p.s }; };

// ---------------------------------------------------------------- camera per sub-shot
// 9: granLook push 1100 -> 1250; 10a: granLook push 1250 -> 1400; 10b: slitOut over { yaw 130, pitch -8 } push 1150 -> 1350
export function camAt(t, x) {
  const never = x.word("L10", "never");
  if (t < S10) return { sub: "9", c: RS.cam("granLook", cl((t - S9) / (S10 - S9)), { push: [1100, 1250] }), crack: 0.3 };
  if (t < never) return { sub: "10a", c: RS.cam("granLook", cl((t - S10) / (never - S10)), { push: [1250, 1400] }), crack: 0.3 };
  return { sub: "10b", c: RS.cam("slitOut", cl((t - never) / (E10 - never)), { yaw: 130, pitch: -8, push: [1150, 1350] }), crack: 0.3 };
}

// ---------------------------------------------------------------- the two people (screen yaw per sub-shot, stock bridge for the turns)
// Director: Granny stands at her end mark from frame 1; body 3/4 back in 9 (physical yaw), turns to the camera side (-25 soft 3/4 facing Tom)
// during the end of 9 (bridge), then holds -25 in 10a; 10b physical (about -10: she faces the crack). Tom's face stays <= 35 deg in 10a.
let XK = null;                                           // the kit x of the draw that builds the armTo table (word times are the same in every draw)
const GTURN0 = 30.03, GTURN1 = 30.95, G_FRONT = -25;     // body turn back to the camera: from "back"@30.03 to just before the cut
const TURN0 = 31.5 + D10, TURN1 = TURN0 + 0.8, T_TURN = 28;     // Tom turn 31.70-32.50 (spec 31.50, A.turn's profile stage), degrees of screen turn in 10a
const TOM_10B = [265, 165];                              // 10b keeps the spec's mark (Tom left of Granny, not overlapping); 9/10a shifted 17 cm west so Granny does not hide his face
const tomAt = (t, x) => (t >= x.word("L10", "never") ? TOM_10B : TOM_AT);
const stateOf = (st) => ({ pose: JSON.parse(JSON.stringify(st.pose)), Y: st.Y ?? st.yaw, x: st.x ?? 0 });

function granState(t, c, x) {
  const base = play(t - S9, GSTAND), sub = t < S10 ? "9" : t < x.word("L10", "never") ? "10a" : "10b";
  const phys = stockYaw(c, GRAN_END[0], GRAN_END[1], HEAD_G);
  let Y;
  if (sub === "9") {
    const A = { pose: base.pose, Y: phys, x: 0 }, B = { pose: base.pose, Y: G_FRONT, x: 0 }, u = cl((t - GTURN0) / (GTURN1 - GTURN0));
    const st = u <= 0 ? A : u >= 1 ? B : bridge(A, B, u); var s = stateOf(st);
  } else s = stateOf({ pose: base.pose, Y: sub === "10a" ? G_FRONT : phys, x: 0 });
  Y = s.Y;
  const cup = x.word("L09", "cupboard"), back = x.word("L09", "back"), never = x.word("L10", "never");
  // head: relative to the body. 9: toward the crack (+25) on "cupboard" for 0.4 s, back on "back"; 10: straight, pitch up 5 on "never"
  const toCrack = seg(t, cup, cup + 0.4) * (1 - seg(t, back, back + 0.4));
  const lift = seg(t, never, never + 0.3);
  const leanU = seg(t, 31.15, 31.7);
  s.pose.head = { ...(s.pose.head ?? {}), yaw: 25 * toCrack + (sub === "9" ? 0 : 0), nod: (s.pose.head?.nod ?? 0) - 5 * lift + 3 * leanU };
  s.pose.bend = (s.pose.bend ?? 0) + 4 * leanU;
  // eyes: 9 on Tom (screen left of her back), to the crack with the head, back to Tom; 10a on Tom; 10b on the crack = us (look 0)
  const toTom = -0.6 * (1 - lift);
  const bl = blink(t, [S9 + 1.2, back + 0.55, 32.6 + 0.0, 35.6 - 0.0]);
  if (sub === "9") s.pose.expr = { state: "stern", talk: 0, look: toCrack > 0.5 ? -0.9 : toTom, blink: bl };
  else s.pose.expr = { state: "stern", talk: x.talk("L10", t), look: sub === "10a" ? toTom : -0.6 * (1 - lift), blink: bl };
  return s;
}

function tomState(t, c, x) {
  const TA = tomAt(t, x);
  const base = play(t - S9, TSTAND), sub = t < S10 ? "9" : t < x.word("L10", "never") ? "10a" : "10b";
  let s;
  if (sub === "10b") s = stateOf({ pose: base.pose, Y: stockYaw(c, TA[0], TA[1], HEAD_T1), x: 0 });
  else {
    const S0 = stockYaw(c, TA[0], TA[1], HEAD_T0), A = { pose: base.pose, Y: S0, x: 0 }, B = { pose: base.pose, Y: S0 + T_TURN, x: 0 }, u = cl((t - TURN0) / (TURN1 - TURN0));
    s = stateOf(u <= 0 ? A : u >= 1 ? B : bridge(A, B, u));
  }
  // eyes: on Granny (screen right, up); "cupboard"+0.16 follows her look to the crack (0.5 s), +0.66 drops to the floor, "back"+0.07 up to her
  const cup = x.word("L09", "cupboard"), back = x.word("L09", "back");
  const toCrack = seg(t, cup + 0.16, cup + 0.66) * (1 - seg(t, cup + 0.66, cup + 0.9)), floor = seg(t, cup + 0.66, cup + 1.0) * (1 - seg(t, back + 0.07, back + 0.4));
  const bl = blink(t, [S9 + 1.4, back + 0.37, S10 + 1.9, 33.3, 35.0]);
  const headY = Math.max(-35, Math.min(35, s.Y)) - s.Y;   // keep the face at yaw <= 35 on screen (a turned body, a head that stays toward us)
  s.pose.head = { ...(s.pose.head ?? {}), yaw: sub === "10b" ? 0 : headY, nod: (s.pose.head?.nod ?? 0) + 8 * floor };
  const look = 0.5 * (1 - toCrack) - 0.7 * toCrack - 0.3 * floor;
  s.pose.expr = sub === "9" ? { state: "talk", talk: 0.1, look, up: 0.4 * (1 - floor) - 0.5 * floor, blink: bl } : { state: "fear", look: 0.5, up: 0.6, blink: bl };
  if (t > TURN1) s.pose.breath = 0.5 - 0.5 * Math.cos(TAU * 0.33 * (t - TURN1));
  return s;
}

// ---------------------------------------------------------------- Granny's right hand on Tom's left shoulder (armTo, from 31.15, hold from 31.70)
const H0 = GTURN0;                                           // the host clip's t = board t - H0
const camTick = (ab) => camAt(ab, XK).c;
const tomShoulderPx = (ab) => {                              // Tom's left shoulder on screen at board time ab
  const c = camTick(ab), s = tomState(ab, c, XK), TA = tomAt(ab, XK), at = placeAt(c, TA[0], TA[1], CM.child), P = TOMP.fig.P;
  const sh = torso(s.pose, P).sL;
  return project(sh, { x: at.x + s.x * at.k, y: at.y, k: at.k }, s.Y, s.pose.root);
};
let GARM = null;
function granClip() {
  if (GARM) return GARM;
  const host = { name: "granHost", dur: E10 - H0 + 0.1, at: (tt) => { const ab = H0 + tt, c = camTick(ab); return granState(ab, c, XK); } };
  const w = (tt) => seg(H0 + tt, 31.15, 31.7);
  const tgt = (tt, cx) => { const ab = H0 + tt, c = camTick(ab), g = placeAt(c, GRAN_END[0], GRAN_END[1], CM.elder), sp = tomShoulderPx(ab); return unproject([sp[0], sp[1]], { x: g.x + cx.s.x * g.k, y: g.y, k: g.k }, cx.s.Y, cx.sh[2]); };
  const place = (tt, s) => { const g = placeAt(camTick(H0 + tt), GRAN_END[0], GRAN_END[1], CM.elder); return { x: g.x + s.x * g.k, y: g.y, k: g.k }; };
  GARM = { host, clip: armTo(AG, host, "R", tgt, { pose: "hold", ramp: 0, fast: true, place, w }) };
  return GARM;
}

// ---------------------------------------------------------------- the frame
const furniture = (c, t) => RF.hearth(c, t, {}) + RF.rug(c, {}) + RF.stool(c, {}) + RF2.chair(c, t, {});
function frame(t, x) {
  XK = XK ?? x;
  RS.resetIds(); RF.resetIds(); RF2.resetIds(); stockReset();
  const { sub, c, crack } = camAt(t, x);
  LK.mood(t < S10 ? 0.1 : 0.2);
  const win = lerp(0.75, 0.4, cl((t - S9) / (35.2 - S9)));
  const r = RS.room(LK, c, t, { crack, lip: sub === "10b" ? 0.5 : 0.3, winEve: win });
  // Tom
  const sT = tomState(t, c, x), aT = placeAt(c, tomAt(t, x)[0], tomAt(t, x)[1], CM.child);
  const tomSvg = drawPerson(TOMP, sT.pose, { x: aT.x + sT.x * aT.k, y: aT.y, k: aT.k, yaw: sT.Y, on: "floor" });
  // Granny: arm clip from the hand-on-shoulder host (the table is built once)
  const G = granClip(), tk = Math.max(0, t - H0), st = play(tk, G.clip);
  const gs = granState(t, c, x);
  st.pose.head = gs.pose.head; st.pose.expr = gs.pose.expr; st.pose.bend = gs.pose.bend;
  const aG = placeAt(c, GRAN_END[0], GRAN_END[1], CM.elder);
  const granSvg = drawPerson(GRP, st.pose, { x: aG.x + st.x * aG.k, y: aG.y, k: aG.k, yaw: st.yaw, on: "floor" });
  x.face(aG.x + st.x * aG.k, aG.y - 5.0 * aG.k, 0.5 * aG.k);
  if (sub !== "10b") x.face(aT.x + sT.x * aT.k, aT.y - 4.6 * aT.k, 0.5 * aT.k);
  const lights = pools(LK, c, t, [{ light: "fire", plan: FIRE_PLAN, k: 0.7 }, { light: "windowEve", plan: [215, 395, 115], k: win }]);
  const people = tomSvg + granSvg, furn = furniture(c, t);
  const mid = sub === "10b" ? `${people}${r.leaf}` : `${r.leaf}${people}`;
  return `${LK.defs()}${r.back}${furn}${r.inside}${mid}${r.front}${lights}${LK.grade()}${LK.vignette()}${LK.grain(Math.floor(t * 30))}`;
}

export const shots = [{ shot: 9, draw: frame }, { shot: 10, draw: frame }];
