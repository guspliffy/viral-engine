// The Lusca, slice p3d: shot 34 (F-FISTS: he holds the end, nothing gives), 35 (F-TUGS: three soft tugs, fists insert),
// 36 (F-SMILE: "Papa? Is that you?"), 37 (SPLIT: the water sinks, black from 90.20).
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import { scene } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
import { rope as ropeSvg, wristLoop, lineToHole } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import * as BM from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { clamp, E } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const BOY = preset("boy-fisher", { owner: "boy" }), aB = (d) => actor(BOY, { dir: d });
const who = (person, f) => ({ person, state: f });
let KIT = null;   // the kit of the frame being drawn (live() wrappers are built once, outside draw)

// a boy facing left, both fists shut round the rope at hand targets H = { L: [x, y], R: [x, y] }, feet at (x, y), size k; ex(pose) edits the pose after the reach
function fistState(u, o) {
  const A = aB(-1); let s = A.rest(1);
  for (const S of ["L", "R"]) s = reachTo(A, s, S, () => [(o.H[S][0] - o.x) / o.k, (o.y - o.H[S][1]) / o.k], { t: 1, t0: 0, ramp: 0.01, pose: "hold", step: false });
  const pose = { ...s.pose, expr: o.expr ?? "fear" };
  if (o.pitch) pose.pitch = (pose.pitch ?? 0) + o.pitch;
  return { pose, yaw: s.Y ?? -35, x: 0, at: { x: o.x, y: o.y, k: o.k, yaw: o.yaw ?? s.Y ?? -35 } };
}
const withFists = (s) => ({ ...s, after: BM.fists(BOY, s, ["L", "R"]) });
const bump = (t, a, b) => Math.exp(-(((t - a) / b) ** 2));

// ================================================================================================ shot 34 (80.20-82.10)
// F-FISTS: (the stock boy kneel loses both hands to reachTo: NaN; he stands lower, feet y 1814, the water cuts him at the waist: reads as kneeling in waist-deep water)
//  facing left, fists at (400, 1170), the rope down left out of the frame (0, 1420).
// 80.2-80.6 one pull, nothing gives; panting slower and slower; 81.2 the rope sags 14 px; 81.5 he stops breathing, listens (fear -> look).
const boy34 = live(BOY, (u) => {
  const t = 80.2 + u, pull = bump(t, 80.38, 0.14), lean = 4 * pull;
  const H = { L: [412 - 16 * pull, 1176 + 5 * pull], R: [388 - 16 * pull, 1166 + 5 * pull] };
  const listen = sm((t - 81.5) / 0.25);
  const s = fistState(u, { x: 540, y: 1814, k: 222, H, pitch: 6 + 5 * pull, expr: "fear" });
  // panting: chest rises with each breath, the breaths get slower (period 0.35 -> 0.7 s) and stop at 81.5
  const ph = 0.5 * (t - 80.6) * (1 + 0.5 * (t - 80.6) / 0.9), br = t < 80.6 ? 0.7 * pull : (1 - listen) * (0.5 + 0.5 * Math.sin(2 * Math.PI * ph / 0.35 - 1.6)) ** 2;
  s.pose.breath = clamp(br);
  s.pose.expr = listen > 0.5 ? { state: "look", look: -0.5 } : { state: "fear", look: -0.4 * (1 - sm((t - 80.2) / 0.3)) };
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 4 * pull - 3 * listen };
  void lean; return withFists(s);
}, { seed: 7, amount: 0.7, pin: ["L", "R"] });
function shot34(t, x) {
  const u = t - x.t0; KIT = x;
  const sag = 14 * sm((t - 81.0) / 0.4) * (1 - 0.35 * sm((t - 81.6) / 0.3)), pull = bump(t, 80.38, 0.14);
  const a = [400 - 16 * pull, 1170 + 5 * pull], tip = [-40, 1430];
  return scene(x, t, {
    boy: who(BOY, () => boy34(u)),
    rope: (c, A) => {
      const lp = wristLoop(A.person, A.pose, A.at, "R");
      const line = sag > 0.5 ? ropeSvg([a, [a[0] - 200, a[1] + 125], tip], "slack", t, { k: 222, sag, sway: 0.4 }) : ropeSvg([a, tip], "taut", t, { k: 222 });
      return { back: lp.back + line, front: lp.front };
    },
  });
}

// ================================================================================================ shot 35 (82.10-84.90)
// F-TUGS: both fists round the rope at (640, 1010) and (500, 1090), k 430, no face; three soft tugs at 82.70, 83.50, 84.30: fists 26 px down left in 4 f, back in 8 f;
// the light (a glint on the rope) comes last. After the third the fingers shut tighter (84.6).
const TUGS = [82.7, 83.5, 84.3], F4 = 4 / 30, F8 = 8 / 30;
const tugAt = (t, T) => (t < T ? 0 : t < T + F4 ? sm((t - T) / F4) : Math.max(0, 1 - sm((t - T - F4) / F8)));
const tugAll = (t) => Math.max(...TUGS.map((T) => tugAt(t, T)));
const boy35 = live(BOY, (u) => {
  const t = 82.1 + u, d = tugAll(t), tight = sm((t - 84.6) / 0.15);
  const H = { L: [500 - 26 * d * 0.7 - 2 * tight, 1090 + 18 * d * 0.7 + 3 * tight], R: [640 - 26 * d * 0.7 - 2 * tight, 1010 + 18 * d * 0.7 + 3 * tight] };
  return withFists({ ...fistState(u, { x: 1480, y: 2640, k: 430, H, expr: "fear" }) });
}, { seed: 7, amount: 0.5, pin: ["L", "R"] });
function shot35(t, x) {
  const u = t - x.t0; KIT = x;
  const d = tugAll(t), sh = -26 * d * 0.7, sv = 18 * d * 0.7;
  const kinkU = Math.max(...TUGS.map((T) => (t >= T && t < T + 5 / 30 ? (t - T) / (5 / 30) : 0)));
  const water = [170, 1330], front = [500 + sh, 1090 + sv];
  const ring = (T) => { const r = clamp((t - T - 0.05) / 0.6); return r > 0 && r < 1 ? `<ellipse cx="${water[0]}" cy="${water[1]}" rx="${22 + 70 * r}" ry="${7 + 20 * r}" fill="none" stroke="${E.glint}" stroke-width="${3 * (1 - r)}" opacity="${0.7 * (1 - r)}"/>` : ""; };
  const glint = TUGS.reduce((m, T) => Math.max(m, bump(t, T + 0.22, 0.12)), 0);   // the light: last, after hands and arms
  return scene(x, t, {
    boy: who(BOY, () => boy35(u)),
    rope: (c, A) => {
      const lp = wristLoop(A.person, A.pose, A.at, "R");
      const main = ropeSvg([[front[0] + 70, front[1] - 35], [330 + sh * 0.4, 1210 + sv * 0.3], water], kinkU > 0 ? "tug" : "taut", t, { k: 430, w: 34, u: kinkU, seed: 3 });
      const stub = ropeSvg([[640 + sh, 1010 + sv], [748 + sh, 950 + sv]], "cutEnd", t, { k: 430, w: 34, seed: 7 });
      const drip = t < 82.65 ? (() => { const r = clamp((t - 82.1) / 0.55); return `<ellipse cx="${(560 - 360 * r).toFixed(1)}" cy="${(1055 + 240 * r).toFixed(1)}" rx="5" ry="8" fill="${E.glint}" opacity=".7"/>`; })() : "";
      const sub = c.under(ropeSvg([water, [-60, 1470]], "taut", t, { k: 430, w: 30 }), { still: true });
      return { back: lp.back + main + sub + stub, front: lp.front + ropeSvg([lp.start, [lp.start[0] - 30, lp.start[1] + 150]], "cutEnd", t, { k: 430, seed: 5 }) + drip + TUGS.map(ring).join("") + (glint > 0.02 ? `<path d="M${front[0] - 60},${front[1] + 30}L${water[0] + 60},${water[1] - 20}" stroke="${E.glint}" stroke-width="5" opacity="${(0.55 * glint).toFixed(2)}" fill="none" stroke-linecap="round"/>` : "") };
    },
  });
}

// ================================================================================================ shot 36 (84.90-87.80)
// F-SMILE: k 264, f (589, 909), facing left toward us; eyes on the place the rope goes in (down left); "Papa?" barely at 85.10; 85.4-86.8 he waits, brows up, mouth begins to smile;
// 86.87 "Is that you?" leaning 6 deg toward the hole; 87.55-87.80 the smile stays, eyes flick once to the water.
const boy36 = live(BOY, (u) => {
  const t = 84.9 + u, lean = sm((t - 86.87) / 0.3), flick = bump(t, 87.67, 0.05);
  const H = { L: [545, 1270], R: [600, 1285] };
  const s = fistState(u, { x: 589, y: 2097, k: 264, H, pitch: 6 * lean });
  const wait = sm((t - 85.4) / 1.4);   // smile 0 -> .6: look -> tender (small closed smile) -> smile
  const state = t < 85.5 ? "look" : wait < 0.55 ? "tender" : "smile";
  s.pose.expr = { state, talk: KIT.talk("L18", t), look: -0.5 * (1 - sm((t - 85.3) / 0.3)) - 0.5 * flick, up: 0.15 * wait };
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 3 * (1 - wait) + 3 * lean };
  return withFists(s);
}, { seed: 7, amount: 0.6, pin: ["L", "R"] });
function shot36(t, x) {
  const u = t - x.t0; KIT = x;
  return scene(x, t, {
    boy: who(BOY, () => boy36(u)),
    rope: () => ({ back: "", front: lineToHole([572, 1278], [575, 1580], [560, 2150], { k: 150, w: 24, t, fade: 1 }) }),
  });
}

// ================================================================================================ shot 37 (87.80-90.60)
// SPLIT: the boy on the sand shelf (735, 1290), k 143, fists (590, 880) leaning back 8 deg; the line taut through (545, 980) to the hole (505, 1660); 88.6 the line trembles 3 px;
// 89.10 the water drops (x.breath), his smile stops, fists shut at 89.4, feet slide 10 px; 90.20 black.
const boy37 = live(BOY, (u) => {
  const t = 87.8 + u, drop = sm((t - 89.1) / 0.33), shut = sm((t - 89.4) / 0.15), slide = 10 * sm((t - 89.3) / 0.5);
  const H = { L: [584 - 4 * shut, 884], R: [596 - 4 * shut, 878] };
  const s = fistState(u, { x: 735 + slide, y: 1290, k: 143, H, pitch: -8 - 2 * shut, yaw: -50, expr: "tender" });
  s.pose.expr = { state: t < 89.1 ? "smile" : "held", look: -0.6 };
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 5 - 4 * drop };
  return withFists(s);
}, { seed: 7, amount: 0.5, pin: ["L", "R"] });
function shot37(t, x) {
  const u = t - x.t0; KIT = x;
  const trem = t > 88.6 ? 3 * Math.sin(2 * Math.PI * 7 * t) * sm((t - 88.6) / 0.3) : 0, slide = 10 * sm((t - 89.3) / 0.5);
  const fist = [590 - 4 * sm((t - 89.4) / 0.15), 881], ln = () => lineToHole(fist, [545 + trem, 980], [505, 1660], { k: 143, w: 18, t, fade: 250 });
  void slide;
  return scene(x, t, {
    boy: { ...who(BOY, () => boy37(u)), mode: "split" },
    rope: false,
    split: { above: ln, below: ln },
  });
}

export const shots = [{ shot: 34, draw: shot34 }, { shot: 35, draw: shot35 }, { shot: 36, draw: shot36 }, { shot: 37, draw: shot37 }];
