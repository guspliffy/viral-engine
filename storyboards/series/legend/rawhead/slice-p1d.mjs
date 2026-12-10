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

// ---------------------------------------------------------------- shot 7
function frame7(t, x) {
  const u = t - x.t0, p = cl(u / (x.t1 - x.t0));
  RS.resetIds(); RF.resetIds(); RF2.resetIds(); RA.resetIds(); stockReset();
  LK.mood(-0.2);
  const c = RS.cam("slitOut", p, RS.SHOTS[7]);
  const winE = lerp(1, 0.75, p);
  const r = RS.room(LK, c, t, { crack: 0.2, lip: 0.5, winEve: winE, yard: 1, granDoor: 0.6 });
  // world -> screen
  const fl = (px, py) => c.project([px, py, 0]);
  const a0 = fl(80, 410), a1 = fl(90, 372);
  // Granny: stock clip, drawn at the mean screen foot spot; the walk's own travel shows as the pose's root
  const kG = a1.s * CM.elder, sG = play(u, grannyClip);
  const gx = a0.x + (a1.x - a0.x) * 0.5, gy = a0.y + (a1.y - a0.y) * 0.5;
  // expression: warm talk, "Tom"@23.5 eyes to Tom (screen centre / right), stern from "where's"@24.58, eyes on the bare mat (screen right)
  const stern = t >= x.word("L07", "where's") - 0.0;
  const tk = x.talk("L07", t);
  const look = stern ? 0.9 : 0.5;
  sG.pose.expr = stern ? { state: "stern", talk: tk, look } : { state: "talk", talk: tk, look };
  sG.pose.head = { ...sG.pose.head, yaw: (sG.pose.head?.yaw ?? 0) + (stern ? 6 : 0) * sm((t - 24.58) / 0.3) };
  logSurface({ id: "floor", a: [0, gy], b: [1080, gy] });
  const gran = drawPerson(G, sG.pose, { x: gx + sG.x * kG, y: gy, k: kG, yaw: sG.yaw, on: "floor" });
  x.face(gx - 0.35 * kG, gy - 5.0 * kG, 0.5 * kG);
  // bare mat on the dresser
  const jp = c.project(RF.JUG_AT);
  const mat = jug({ id: "jugbare", state: "bare", x: jp.x, y: jp.y, k: jp.s, pitch: 0.2 });
  const furn = RF.dresser(c, { t });
  // the nail (arm beat "nail", camera inside the cupboard): lifts on "jug"
  const a = RA.arm(LK, c, u, "nail", { crack: 0.2, jug: x.word("L07", "jug") - x.t0, light: "E" });
  const lights = pools(LK, c, t, [{ light: "fire", plan: RF.FIRE_AT }, { light: "windowEve", plan: [215, 395, 115], k: winE }]);
  return `${LK.defs()}${r.back}${furn}${mat}${gran}${r.inside}${r.leaf}${a.front}${r.front}${lights}${LK.grade()}${LK.vignette()}${LK.grain(7)}`;
}

// ---------------------------------------------------------------- shot 8
function frame8(t, x) {
  const u = t - x.t0, p = cl(u / (x.t1 - x.t0));
  RS.resetIds(); RF.resetIds(); RF2.resetIds(); RA.resetIds(); stockReset();
  LK.mood(0.15);
  const c = RS.cam("catLie", p, { yaw: -78, push: [900, 960] });
  const crack = lerp(0.2, 0.3, sm((t - 27.08) / 0.3));
  const r = RS.room(LK, c, t, { crack, lip: 0.5, winEve: 0.75, yard: 0 });
  const tp = c.project([265, 165, 0]), kT = tp.s * CM.child;
  const sT = play(u + 0.25, tomClip);
  const tk = x.talk("L08", t);
  sT.pose.expr = { state: "talk", talk: tk, look: 0.8 };
  sT.pose.head = { ...sT.pose.head, yaw: 0, nod: (sT.pose.head?.nod ?? 0) + 3 * sm((t - 27.4) / 0.1) * (1 - sm((t - 27.55) / 0.15)) };
  logSurface({ id: "floor", a: [0, tp.y], b: [1080, tp.y] });
  const tomSvg = drawPerson(T, sT.pose, { x: tp.x + sT.x * kT, y: tp.y, k: kT, yaw: sT.yaw, on: "floor" });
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
