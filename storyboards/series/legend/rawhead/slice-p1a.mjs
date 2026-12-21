// Rawhead slice P1-A (shots 1-2, board 0.00-5.64 s). SHOT-SPEC-P1 shots 1, 2; contract = SLICE-BRIEF.md. Exports shots = [{ shot, draw(t, x) }].
// Shot 1: frame0 camera (RS.SHOTS[1]), face "eye" in the crack, Tom on tread 5 (stairs N1 final pose, look down, candle by armTo + heldProp).
// Shot 2: crackClose, face "slide", bones roll + glint. Mouths: nobody speaks on screen (L01/L02 are the narrator; Rawhead's mouth stays shut).
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import { LK, threatOf, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { tom, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { stairs, armTo, logStairFeet, STAIR, CM } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { candleStub, bones, GRIPS, flameLean, LAST } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { project } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { heldProp } from "../../../../tools/svg2d/lib/contacts.mjs";
import * as RC from "../../../../tools/svg2d/lib/legend-rawhead-creature.mjs";

const W = 1080, H = 1920, FPS = 30;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => sm((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;

// ------------------------------------------------------------------ Tom on tread 5 (N1 end pose, look down, candle in the R hand)
const TOMP = tom(), A = actor(TOMP, { dir: 1 });
const HOST = stairs(A, { dir: "up", steps: 5, look: "down" });
// figure-space target of the candle hand (hh from the shoulder): forward and low, held out toward the crack
const CAND = (t, c) => c.add(c.sh, c.dirW([c.d * 0.62, -0.72, 0.12]));
let CLIP = null;
const TOM_FEET = [218, 40, 118], CAND_PLAN = [240, 50, 187];

// Tom's face (spec: irises on the crack, both eyes the same way, one blink at 1.55 s of 4 f)
const blinkAt = (u) => (u >= 1.55 && u < 1.55 + 4 / FPS ? 1 : 0);

function tomFigure(c, u, T, o = {}) {
  const ft = c.project(TOM_FEET), k = ft.s * CM.child;
  CLIP ??= armTo(A, HOST, "R", CAND, { pose: "pinch", holds: "stub", ramp: 0 });
  const st = play(CLIP.dur, CLIP), R = STAIR.rise / CM.child;
  const pose = { ...st.pose };
  const hr = pose.hands?.R;
  if (hr) { const tr = 0.4 / CM.child * Math.sin(2 * Math.PI * 6 * u); pose.hands = { ...pose.hands, R: { ...hr, at: [hr.at[0], hr.at[1] + tr, hr.at[2]] } }; }
  pose.expr = { state: "fear", look: o.look ?? 0.7, blink: blinkAt(u) };
  const kk = k * (1 + 0.0035 * Math.sin(2 * Math.PI * 0.3 * u));
  const I = HOST.info, P0 = project([0, I.h(5), I.c(5)], { x: 0, y: 0, k: kk }, st.yaw, pose.root);   // where the tread-5 ball lands for at = origin
  const at = { x: ft.x - P0[0], y: ft.y - P0[1], k: kk, yaw: st.yaw }; void R;
  stockReset();
  const log = (globalThis.__HANDLOG ??= []), n0 = log.length;
  const hl = (globalThis.__HEADLOG ??= []), h0 = hl.length;
  const svg = drawPerson(TOMP, pose, at);
  const head = hl.slice(h0).find((h) => h.owner === "tom") ?? null;
  logStairFeet(TOMP, pose, at, st.yaw, CLIP);
  const hand = log.slice(n0).reverse().find((h) => h.owner === "tom.R") ?? null;
  return { svg, hand, ft, k: kk, head };
}

const dimTom = (svg, id) =>
  `<filter id="${id}" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="0.70"/><feFuncG type="linear" slope="0.60"/><feFuncB type="linear" slope="0.50"/></feComponentTransfer></filter><g filter="url(#${id})">${svg}</g>`;

// ------------------------------------------------------------------ shot 1
const CY1 = 1290;   // lens shift: frame0 as committed puts Tom's head at y ~390 (inside the caption band); +330 px drops it to ~720 and the face to the spec's lower centre
function shot1(t, x) {
  const u = t - x.t0, p = clamp(u / (x.t1 - x.t0));
  const c = RS.cam("frame0", p, { ...RS.SHOTS[1], cy: CY1 });
  RS.resetIds(); RC.resetIds(); LK.mood(threatOf(1, t));
  const cand = LT.level("candleTom", t), fire = LT.level("fire", t);
  const dr = { ...RC.faceDoor("eye", u) };
  const r = RS.room(LK, c, t, { crack: dr.crack, swing: dr.swing, lip: Math.min(1, cand + fire * 0.5) });
  const f = RC.rawhead(LK, c, u, "eye", dr);
  const tm = tomFigure(c, u, t);
  // candle from the hand's grip point (stock hand log), upright, flame leans 8 deg toward the crack during the in-breath 0-1.2
  let candle = "", pool = "", poolPt = c.project(CAND_PLAN);
  if (tm.hand) {
    const lean = 8 * (1 - seg(u, 0.0, 1.2)) + flameLean(2.2 * Math.sin(2 * Math.PI * 0.8 * u)) * 0.15;
    const ck = tm.ft.s * 1.35;
    candle = candleStub({ id: "s1stub", k: ck, t, hand: { grip: tm.hand.grip, ang: 0 }, by: "tom.R", turn: false, leanDeg: lean });
    if (LAST.stub?.flame) poolPt = { x: LAST.stub.flame[0], y: LAST.stub.flame[1], s: tm.ft.s };
  }
  const cam2 = { project: () => poolPt };
  pool = pools(LK, cam2, t, [{ light: "candleTom", plan: CAND_PLAN, r: 85, core: 28, k: 1 }]);
  const spill = pools(LK, c, t, [{ light: "candleTom", plan: [293, 84, 66], r: 24, core: 10, k: 1.4, seed: 31 }]);
  const bonesGlint = r.back; void bonesGlint;
  if (tm.head) x.face(tm.head.head[0], tm.head.head[1], tm.head.headH * 0.6);
  return `${LK.defs()}<rect width="${W}" height="${H}" fill="#0c0a0c"/>${r.back}${r.inside}${r.leaf}${spill}${pool}${f.fog}${r.front}${dimTom(tm.svg, "tomdim1")}${candle}${f.svg}${LK.grade()}${LK.vignette()}${LK.grain(1 + Math.round(t * FPS))}`;
}

// ------------------------------------------------------------------ shot 2
const S2_F = (u) => { const d = 2.95; return u < 1.8 ? lerp(1500, 1580, sm(u / 1.8)) : lerp(1580, 1600, sm((u - 1.8) / (d - 1.8))); };
const S2_PITCH = (u) => lerp(-2, 6, seg(u, 1.8, 2.4));
function shot2(t, x) {
  const u = t - x.t0;
  const c = RS.cam("crackClose", 0, { push: null, F: S2_F(u), pitch: S2_PITCH(u) });
  RS.resetIds(); RC.resetIds(); LK.mood(threatOf(2, t));
  const cand = LT.level("candleTom", t), fire = LT.level("fire", t);
  const dr = { ...RC.faceDoor("slide", u) };
  const glintT = x.word("L02", "Bones");
  const r = RS.room(LK, c, t, { crack: dr.crack, swing: dr.swing, lip: Math.min(1, cand + fire * 0.5), glint: t >= glintT });
  const f = RC.rawhead(LK, c, u, "slide", dr);
  const hp = c.project([330, 40, 0]);
  const roll = seg(u, 2.05, 2.38), vis = seg(u, 1.6, 2.0);
  const bn = RS.slitMask(c, dr.crack, dr.swing).wrap(`<g opacity="${vis.toFixed(3)}">${bones({ id: "s2bones", k: hp.s, x: hp.x, y: hp.y, roll })}</g>`);
  const poolPt = c.project([240, 50, 175]);
  const pool = pools(LK, c, t, [{ light: "candleTom", plan: [240, 50, 175] }]);
  void poolPt;
  x.face(540, 1094, 100);
  return `${LK.defs()}<rect width="${W}" height="${H}" fill="#0c0a0c"/>${r.back}${r.inside}${r.leaf}${pool}${f.fog}${r.front}${f.svg}${bn}${LK.grade()}${LK.vignette()}${LK.grain(1 + Math.round(t * FPS))}`;
}

export const shots = [{ shot: 1, draw: shot1 }, { shot: 2, draw: shot2 }];
