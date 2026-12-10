// Rawhead slice P2-E (shots 19-20, board 58.28-62.26 s). SHOT-SPEC-P2 shots 19, 20; contract = SLICE-BRIEF.md. Exports shots = [{ shot, draw(t, x) }].
// Shot 19 (58.28-61.06): frame0 camera, Tom RUNS tread 2 -> 5 (stairs N1 run, 14 f/step, look down, candle by armTo + heldProp), the crack is EMPTY (no creature,
//   no fog, no glint). He freezes on tread 5 looking down at 60.75: that end pose is shot 1's start pose (same placement, same camera, same candle lean).
// Shot 20 (61.06-62.26): ankle camera RS.SHOTS[20]; Rawhead's arm "strike" from window 4 grips Tom's L shin; Tom's body tilts about the held ankle and falls
//   out of the top; the stub leaves his hand at 61.93 and falls (stubFall: tread 4 62.10, tread 2 62.30, floor 62.53). Silent, 36 f.
// Mouths: nobody speaks on screen (L18 narrator, L19 starts after the cut; Tom's mouth stays "fear").
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import { LK, threatOf, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { tom, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { stairs, armTo, logStairFeet, STAIR, CM } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { candleStub, flameLean, LAST } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { project, solve } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import * as RC from "../../../../tools/svg2d/lib/legend-rawhead-creature.mjs";
import * as RA from "../../../../tools/svg2d/lib/legend-rawhead-arm.mjs";

const W = 1080, H = 1920, FPS = 30;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => sm((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;
const clone = (o) => JSON.parse(JSON.stringify(o));

const TOMP = tom(), A = actor(TOMP, { dir: 1 });
const dimTom = (svg, id) =>
  `<filter id="${id}" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="0.70"/><feFuncG type="linear" slope="0.60"/><feFuncB type="linear" slope="0.50"/></feComponentTransfer></filter><g filter="url(#${id})">${svg}</g>`;

// ================================================================== shot 19: the run
const RUN = stairs(A, { dir: "up", from: 0, steps: 5, tempo: "run", frames: 14, look: "down", close: true, rail: null });
const T19 = 58.28, T_FREEZE = 60.75, SHIFT = RUN.dur - T_FREEZE;   // clip time = t + SHIFT: the look-down nod ends at 60.75, then the pose is frozen
const CAND = (t, c) => c.add(c.sh, c.dirW([c.d * 0.62, -0.72, 0.12]));   // shot 1's candle target (hand held out toward the crack)
const sCl = (tc) => seg(tc, RUN.dur - 1.3, RUN.dur - 0.25);                 // carry (chest) -> shot 1's pose over the last ~1 s of the clip
const CARRY19 = (t, c) => { const a = c.add(c.sh, c.dirW([c.d * 0.5, -0.95, 0.1])), b = CAND(t, c), s = sCl(t); return a.map((v, i) => lerp(v, b[i], s)); };
const CLIP19 = armTo(A, RUN, "R", CARRY19, { pose: "pinch", holds: "stub", ramp: 0 });
const CAND_PLAN = [240, 50, 187];
const blink19 = (t) => (t >= 59.2 && t < 59.2 + 4 / FPS ? 1 : 0);

function tomRun(c, t) {
  const tc = clamp(t + SHIFT, 0, RUN.dur), st = CLIP19.at(tc), I = RUN.info, R = STAIR.rise / CM.child;
  const rz = st.pose.root[2], zEnd = CLIP19.at(RUN.dur).pose.root[2];
  const jc = 5 + (rz - zEnd) / I.run;                                    // continuous tread number from the pelvis' progress along the flight
  const ft = c.project([218 + 20 * (jc - 5), 40, 23.6 * jc]);             // the point of the flight under him (jc 5 = shot 1's TOM_FEET)
  const u1 = t - 61.06, kk = ft.s * CM.child * (1 + 0.0035 * Math.sin(2 * Math.PI * 0.3 * u1));
  const pose = clone(st.pose);
  const hr = pose.hands?.R;
  if (hr && tc >= RUN.dur) { const tr = 0.4 / CM.child * Math.sin(2 * Math.PI * 6 * u1); pose.hands = { ...pose.hands, R: { ...hr, at: [hr.at[0], hr.at[1] + tr, hr.at[2]] } }; }
  const look = lerp(-0.25, 0.7, seg(t, 60.2, 60.75));
  pose.expr = { state: "fear", look, blink: blink19(t) };
  const P0 = project([0, I.h(jc), I.c(jc)], { x: 0, y: 0, k: kk }, st.Y, pose.root);
  const at = { x: ft.x - P0[0], y: ft.y - P0[1], k: kk, yaw: st.Y };
  stockReset();
  const log = (globalThis.__HANDLOG ??= []), n0 = log.length;
  const svg = drawPerson(TOMP, pose, at);
  logStairFeet(TOMP, pose, at, st.Y, CLIP19);
  const hand = log.slice(n0).reverse().find((h) => h.owner === "tom.R") ?? null;
  return { svg, hand, ft, k: kk };
}

function shot19(t, x) {
  const u = t - x.t0, p = clamp((t - T19) / (60.15 - T19));
  const c = RS.cam("frame0", p, { ...RS.SHOTS[1], push: [930, 1020], cy: 1290 });   // ends on shot 1's frame 0 (F 1020, cy 1290); 4 f of hold = 0.3 s clear
  RS.resetIds(); RC.resetIds(); LK.mood(threatOf(19, t));
  const cand = LT.level("candleTom", t), fire = LT.level("fire", t);
  const dr = RC.faceDoor("eye", 0);
  const r = RS.room(LK, c, t, { crack: dr.crack, swing: dr.swing, lip: Math.min(1, cand + fire * 0.5), glint: false });
  const tm = tomRun(c, t), tm2 = t < T_FREEZE ? tomRun(c, t - 0.04) : tm;   // the second draw only gives the hand's velocity for the flame
  let candle = "", poolPt = c.project(CAND_PLAN);
  if (tm.hand) {
    const vx = tm2.hand ? (tm.hand.grip[0] - tm2.hand.grip[0]) / 0.04 : 0;
    const lean = clamp(flameLean(vx) * 0.5 + 8 * seg(t, 60.0, 60.75) + flameLean(2.2 * Math.sin(2 * Math.PI * 0.8 * (t - 61.06))) * 0.15, -30, 30);
    candle = candleStub({ id: "s19stub", k: tm.ft.s * 1.35, t, hand: { grip: tm.hand.grip, ang: 0 }, by: "tom.R", turn: false, leanDeg: lean });
    if (LAST.stub?.flame) poolPt = { x: LAST.stub.flame[0], y: LAST.stub.flame[1], s: tm.ft.s };
  }
  const pool = pools(LK, { project: () => poolPt }, t, [{ light: "candleTom", plan: CAND_PLAN, r: 85, core: 28, k: 1 }]);
  const spill = pools(LK, c, t, [{ light: "candleTom", plan: [293, 84, 66], r: 24, core: 10, k: 1.4, seed: 31 }]);
  const empty = RS.slitMask(c, dr.crack, dr.swing).wrap(`<rect x="-200" y="-200" width="1500" height="2400" fill="#0a0809"/>`);   // the crack: dark and empty (no face, no fog, no glint)
  const head = c.project([218, 40, 118 + 82]);   // his head ~ 1.5 x the standing height above tread 5: the caption check wants faces at y >= 650
  x.face(head.x, Math.max(700, head.y), 60);
  return `${LK.defs()}<rect width="${W}" height="${H}" fill="#0c0a0c"/>${r.back}${r.inside}${r.leaf}${spill}${pool}${r.front}${empty}${dimTom(tm.svg, "tomdim19")}${candle}${LK.grade()}${LK.vignette()}${LK.grain(1 + Math.round(t * FPS))}`;
}

// ================================================================== shot 20: the strike
const T20 = 61.06, REL = 61.93;   // f26 = the candle leaves his hand
const A0 = RA.ANKLE0;
const SOLE6 = 23.6 * 6, ANK_X = 227;   // his L foot on tread 6 (the arm lib's grip is 9 cm over that tread); heel 3 cm over the nosing
const tiltOf = (u) => { const f = u * FPS; return 0.04 * seg(f, 13, 20) + 0.1 * seg(f, 24, 28) + 0.85 * seg(f, 27, 34); };   // rad about the held ankle
const END = RUN.at(RUN.dur);

function pose20(u) {
  const s = clone(END), P = A.P, J0 = solve(END.pose, P).J, f = u * FPS, th = tiltOf(u);
  const ank = J0.ankleL, L = 2.0, p = s.pose;
  p.root = [p.root[0], ank[1] + L * Math.cos(th) - 0.05, ank[2] + L * Math.sin(th)];
  p.pitch = (p.pitch ?? 0) + 52 * th;   // the torso tips with the fall
  p.head = { ...p.head, nod: 0 };
  const lift = 0.25 * seg(f, 13, 20) * (1 - seg(f, 27, 33)), fr = p.feet.R;   // R foot starts the next step (6 cm), then trails
  p.feet = { ...p.feet, R: { ...fr, ball: [fr.ball[0], fr.ball[1] + lift, fr.ball[2] + 0.2 * seg(f, 13, 20)], planted: false } };
  p.expr = { state: "fear", look: 0.7, blink: 0 };
  return s;
}
const HOST20 = { name: "stairs.up.fall", dur: 1.2, info: RUN.info, at: (u) => pose20(clamp(u, 0, 1.2)) };
const CLIP20 = armTo(A, HOST20, "R", PRESET_CARRY(), { pose: "pinch", holds: "stub", ramp: 0, fast: true });
function PRESET_CARRY() { return (t, c) => c.add(c.sh, c.dirW([c.d * 0.5, -0.95, 0.1])); }
let FROM = null;   // screen origin of the stub at the release (cached: the release is one frame)

function tomShin(c, u) {
  const tug = RA.tugOffset("strike", u), anchor = [ANK_X + tug[0], A0[1], SOLE6 + 5.3 + 1.4 + tug[2]];
  const s = c.project(anchor), k = s.s * CM.child, st = CLIP20.at(u), pose = clone(st.pose);
  const J = solve(st.pose, A.P).J, P0 = project(J.ankleL, { x: 0, y: 0, k }, st.Y, pose.root);
  const at = { x: s.x - P0[0], y: s.y - P0[1], k, yaw: st.Y };
  stockReset();
  const log = (globalThis.__HANDLOG ??= []), n0 = log.length;
  const svg = drawPerson(TOMP, pose, at);
  const hand = log.slice(n0).reverse().find((h) => h.owner === "tom.R") ?? null;
  return { svg, hand, k, s };
}

function shot20(t, x) {
  const u = t - T20, p = clamp(u / (x.t1 - x.t0));
  // fix1 p2e: closer (F 1700-1800, arm 13 % thicker on screen) , cx 330 (grip off the post) and cy 1155 so the grip sits mid-frame (ankle y ~800, was 646 = top third) with the window-4 gap in the lower frame
  const c0 = RS.cam("ankle", p, RS.SHOTS[20]), c = RS.cam("ankle", p, { ...RS.SHOTS[20], push: [1700, 1800], cx: 330, cy: 1155 }), kz = c.F / c0.F;
  const tr = ([x, y]) => [330 + (x - 540) * kz, 1155 + (y - 960) * kz];   // old screen point -> the new camera (F scale about cx, cy shift)
  RS.resetIds(); RA.resetIds(); RC.resetIds(); LK.mood(threatOf(20, t));
  const cand = LT.level("candleTom", t), fire = LT.level("fire", t);
  const r = RS.room(LK, c, t, { crack: 0.55, lip: Math.min(1, cand + fire * 0.5), glint: false });
  const a = RA.arm(LK, c, u, "strike", { crack: 0.55, rim: cand });
  const tm = tomShin(c, u);
  // the stub: held in his hand until f26, then stubFall (tread 4 62.10, tread 2 62.30, floor 62.53)
  const S = RS.surfaces(c), ck = c.project([198, 40, 94.4]).s * 1.35;
  let candle = "", poolPt = null;
  if (t < REL) {
    if (tm.hand) {
      candle = candleStub({ id: "s20stub", k: ck, t, hand: { grip: tm.hand.grip, ang: 0 }, by: "tom.R", turn: false, leanDeg: 8 });
      if (tm.hand) FROM = tm.hand.grip;
    }
  } else {
    if (!FROM) { const t0 = tomShin(c, REL - T20 - 0.001); FROM = t0.hand ? t0.hand.grip : [W * 0.55, -80]; }
    const hit = (xw, h) => c.project([xw, 40, h]).x;
    candle = candleStub({ id: "s20stub", k: ck, t, state: "falling", fall: { from: FROM, surfaces: [S.tread4, S.tread2, S.floor], xs: [hit(198, 94.4), hit(158, 47.2), hit(120, 0)], t0: REL, ts: [62.10, 62.30, 62.53], tRest: 62.70, tOut: 62.75, hop: [7, 6, 1.6] } });
  }
  if (LAST.stub?.flame) poolPt = { x: LAST.stub.flame[0], y: LAST.stub.flame[1], s: tm.s.s };
  const lvl = LT.level("candleTom", t);
  const pool = poolPt && lvl > 0.02 ? pools(LK, { project: () => poolPt }, t, [{ light: "candleTom", plan: [200, 40, 100], r: 70, core: 22, k: 1 }]) : "";
  // the arm comes from BEHIND the dark stringer (lower right): until the strike (u 0.48-0.54) everything right of its left edge is hidden, which covers the
  // loose forearm piece at strike 0.15-0.25 s (OPEN, Fable arm); then the edge wipes away as the forearm swings out (no pop: it is the fast strike)
  const dW = 1300 * seg(u, 0.48, 0.54), ex = (y) => 505 + (1917 - y) * 0.6045 + dW;
  const clipId = "s20armclip", armClip = dW >= 1299 ? "" : `<clipPath id="${clipId}"><polygon points="${[[-60, -60], [ex(-60), -60], [ex(1980), 1980], [-60, 1980]].map((q) => tr(q).map((v) => v.toFixed(1)).join(",")).join(" ")}"/></clipPath>`;
  const arm = (s) => (dW >= 1299 ? s : `<g clip-path="url(#${clipId})">${s}</g>`);
  const sh = (t0) => { const d = t - t0; return d >= 0 && d < 0.15 ? 4 * (1 - d / 0.15) : 0; };
  const sk = sh(61.66) + sh(62.06), dx = sk * Math.sin(t * 190), dy = sk * Math.cos(t * 230);
  return `${LK.defs()}<rect width="${W}" height="${H}" fill="#0c0a0c"/><g transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)})">${r.back}${r.inside}${armClip}${r.leaf}${arm(a.back)}${dimTom(tm.svg, "tomdim20")}${arm(a.front)}${pool}${r.front}${candle}</g>${LK.grade()}${LK.vignette()}${LK.grain(1 + Math.round(t * FPS))}`;
}

export const shots = [{ shot: 19, draw: shot19 }, { shot: 20, draw: shot20 }];
