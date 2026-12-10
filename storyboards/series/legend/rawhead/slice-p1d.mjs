// Rawhead slice P1-D: shots 7 and 8 (board 23.5-27.96 s). Spec: SHOT-SPEC-P1.md shots 7, 8. Board time t everywhere.
//   Shot 7 (23.50-26.28) slitOut: Granny in the yard door asks "Tom? Where's Grandad's jug?" (L07), the hooked nail on the door edge lifts on "jug"
//     (arm beat "nail"), slides 2 cm, scratch stays.
//   Shot 8 (26.28-27.96) catLie: Tom lies "The cat knocked it over." (L08) and points at the cat; the cat hisses at the cupboard; crack 0.2 -> 0.3.
// MOUTHS: Granny = x.talk("L07", t) through L07 (23.5-25.98); Tom = x.talk("L08", t) through L08 (26.28-27.36). Both are on screen, facing the camera in 3/4.
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RF from "../../../../tools/svg2d/lib/legend-rawhead-furniture.mjs";
import * as RF2 from "../../../../tools/svg2d/lib/legend-rawhead-furniture2.mjs";
import * as RA from "../../../../tools/svg2d/lib/legend-rawhead-arm.mjs";
import { LK, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { tom, granny, drawPerson, cat } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { jug } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play, bridge } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { walk as kwalk } from "../../../../tools/svg2d/lib/kit/moves.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); }, seg = (t, a, d) => sm((t - a) / d);
const CM = { child: 24, elder: 25.5 };

const T = tom(), G = granny();
const AT = actor(T, { dir: 1 }), AG = actor(G, { dir: 1 });

// ---- Granny: a 3/4 entrance (yaw 25 toward the camera, 2 quiet elder steps = the stock walk's own gait numbers, view 25 instead of 90),
// then the stock rest stand. Built from the stock pieces (kit walk + bridge); unproven view: see NOTES.
const KW = { T: 36 / 30, step: 0.25, bob: 0.01, stance: 18 / 30 + 0.15, lean: 3 };
const WY = 25, WA = 0.4, tw = (t) => (t < WA ? (t * t) / (2 * WA) : t - WA / 2);
const tn = 2 * KW.T / 2, tEnd = tn + 0.9;
const wst = (t) => ({ pose: { ...kwalk(tw(t), { gait: "quiet", steps: 2, tune: KW, view: WY }, AG.P), cloth: { run: 0, kneel: 0, sit: 0 }, expr: "calm", sway: 0.06 * Math.sin((2 * Math.PI * t) / KW.T) }, Y: WY, x: 0 });
const DUR_IN = tEnd + WA / 2, DUR_SETTLE = 1.5;
const grannyClip = {
  name: "walkIn", dur: DUR_IN + DUR_SETTLE,
  at(t) { return t < DUR_IN ? wst(Math.min(t, tEnd + WA / 2)) : bridge(wst(tEnd), AG.rest(t + 3), cl((t - DUR_IN) / DUR_SETTLE), { first: "R" }); },
};

// ---- Tom's point (stock A.point): clip time = u + 0.25, so the 0.75 s ramp runs from the shot start; ends never (dur 6)
const tomClip = AT.point(6);

// ---------------------------------------------------------------- shot 7 (fix 1: 7a Granny medium in the room, 7b the nail insert)
const CUT7 = 25.45;   // hard cut inside shot 7 (board SUBCUTS needs 7: [25.45]); the nail lifts on "jug" (25.69) inside the insert
const GP = [88, 362];   // Granny's floor spot, just inside the yard door (plan cm)
function frame7(t, x) {
  const insert = t >= CUT7, s0 = insert ? CUT7 : x.t0, s1 = insert ? x.t1 : CUT7;
  const u = t - x.t0, us = t - s0, p = cl(us / (s1 - s0));
  RS.resetIds(); RF.resetIds(); RF2.resetIds(); RA.resetIds(); stockReset();
  LK.mood(-0.2);
  const winE = lerp(1, 0.75, cl(u / (x.t1 - x.t0)));
  const lights = (c, extra = []) => pools(LK, c, t, [{ light: "fire", plan: RF.FIRE_AT }, { light: "windowEve", plan: [215, 395, 115], k: winE }, ...extra]);
  if (insert) {
    // 7b: ONE nail tip at the cupboard door's free edge (camera inside the cupboard), small, low in the frame; a soft round mask hides the other two
    const c = RS.cam({ ...RS.VIEWS.slitOut, cy: 1180 }, p, { ...RS.SHOTS[7], push: [1500, 1620] });
    const r = RS.room(LK, c, t, { crack: 0.2, lip: 0.5, winEve: winE, yard: 1, granDoor: 0.6 });
    const a = RA.arm(LK, c, us, "nail", { crack: 0.2, jug: x.word("L07", "jug") - s0, light: "E" });
    const n = a.nails[2], mid = "nailMask7";
    const hand = `<defs><radialGradient id="${mid}g"><stop offset="0" stop-color="#fff"/><stop offset="0.4" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><circle cx="${n[0] + 20}" cy="${n[1] - 15}" r="105" fill="url(#${mid}g)"/></mask></defs><g mask="url(#${mid})">${a.front}</g>`;
    return `${LK.defs()}${r.back}${r.inside}${r.leaf}${hand}${r.front}${lights(c)}${LK.grade()}${LK.vignette()}${LK.grain(7)}`;
  }
  // 7a: Granny medium, face ~170 px, feet on the floor in the fire's pool, candle-gold pool on her, looking at Tom (the camera) then the bare mat
  const c = RS.cam({ C: [300, 190, 100], yaw: 141.5, pitch: 4, F: 1850, cx: 540, cy: 1000, push: [1850, 1980], drift: null, crack: 0.2, shots: [] }, p);
  const r = RS.room(LK, c, t, { crack: 0.2, lip: 0.5, winEve: winE, yard: 1, granDoor: 0.6 });
  const g0 = c.project([GP[0], GP[1], 0]), kG = g0.s * CM.elder, sG = play(u, grannyClip);
  const stern = t >= x.word("L07", "where's"), tk = x.talk("L07", t);
  const look = stern ? 0.9 : 0.5;
  sG.pose.expr = stern ? { state: "stern", talk: tk, look } : { state: "talk", talk: tk, look };
  sG.pose.head = { ...sG.pose.head, yaw: 20 - sG.yaw + 8 * sm((t - 24.58) / 0.3) };   // screen head yaw 20 -> 28
  logSurface({ id: "floor", a: [0, g0.y], b: [1080, g0.y] });
  const gran = drawPerson(G, sG.pose, { x: g0.x + sG.x * kG, y: g0.y, k: kG, yaw: sG.yaw, on: "floor" });
  x.face(g0.x - 0.35 * kG, g0.y - 5.0 * kG, 0.5 * kG);
  const jp = c.project(RF.JUG_AT);
  const mat = jug({ id: "jugbare", state: "bare", x: jp.x, y: jp.y, k: jp.s, pitch: 0.2 });
  const furn = RF.dresser(c, { t });
  const lt = lights(c, [{ light: "fire", plan: [GP[0] + 30, GP[1] - 30, 70], r: 130, core: 40, k: 1.4, seed: 5 }]);
  return `${LK.defs()}${r.back}${furn}${mat}${r.inside}${r.leaf}${gran}${r.front}${lt}${LK.grade()}${LK.vignette()}${LK.grain(7)}`;
}

const TP = [360, 215];   // Tom's floor spot (plan cm), in front of the hob
// ---------------------------------------------------------------- shot 8
function frame8(t, x) {
  const u = t - x.t0, p = cl(u / (x.t1 - x.t0));
  RS.resetIds(); RF.resetIds(); RF2.resetIds(); RA.resetIds(); stockReset();
  LK.mood(0.15);
  // fix 1: medium of Tom (face ~240 px) at the hearth rug, pointing right at the cat on the hob seat; camera SW of both
  const c = RS.cam({ C: [295, 345, 85], yaw: -47, pitch: 4, F: 1400, cx: 600, cy: 1000, push: [1400, 1440], drift: null, crack: 0.2, shots: [] }, p);
  const crack = lerp(0.2, 0.3, sm((t - 27.08) / 0.3));
  const r = RS.room(LK, c, t, { crack, lip: 0.5, winEve: 0.75, yard: 0 });
  const tp = c.project([TP[0], TP[1], 0]), kT = tp.s * CM.child;
  const sT = play(u + 0.25, tomClip), TY = 25;
  const tk = x.talk("L08", t);
  sT.pose.expr = { state: "talk", talk: tk, look: 0.85 };
  sT.pose.head = { ...sT.pose.head, yaw: 25 - TY, nod: (sT.pose.head?.nod ?? 0) + 3 * sm((t - 27.4) / 0.1) * (1 - sm((t - 27.55) / 0.15)) };
  logSurface({ id: "floor", a: [0, tp.y], b: [1080, tp.y] });
  const tomSvg = drawPerson(T, sT.pose, { x: tp.x + sT.x * kT, y: tp.y, k: kT, yaw: TY, on: "floor" });
  x.face(tp.x + 0.2 * kT, tp.y - 4.6 * kT, 0.5 * kT);
  // the cat on the hob seat (top h 42): head at the W end, facing W (screen left), head turned to the cupboard
  const cp = c.project([421, 272, 42]);
  const f = (a0, a1, d) => (t - a0) / d;
  const hissU = seg(t, 26.92, 0.1) * (1 - seg(t, 27.92, 0.04));
  const rock = 2 * seg(t, 26.92, 0.25);
  const lashT = (t - 26.92) / (8 / 30), lash = lashT >= 0 && lashT < 1 ? 12 * Math.sin(lashT * 2 * Math.PI) : 0;
  const step = seg(t, 27.5, 0.45);
  const catSvg = cat({ x: cp.x, y: cp.y, k: cp.s, dir: -1, arch: 1, hiss: hissU, rock, lash, step, alarm: 1, t: u, light: 1, look: 0.8 });
  const furn = RF.hearth(c, t, {}) + RF.rug(c, {}) + RF.stool(c, {}) + RF2.chair(c, t, {});
  const lights = pools(LK, c, t, [{ light: "fire", plan: RF.FIRE_AT }, { light: "windowEve", plan: [215, 395, 115], k: 0.75 }]);
  return `${LK.defs()}${r.back}${furn}${r.inside}${tomSvg}${r.leaf}${catSvg}${r.front}${lights}${LK.grade()}${LK.vignette()}${LK.grain(8)}`;
}

export const shots = [
  { shot: 7, draw: (t, x) => frame7(t, x) },
  { shot: 8, draw: (t, x) => frame8(t, x) },
];
