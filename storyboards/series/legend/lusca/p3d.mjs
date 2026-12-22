// The Lusca, slice p3d: shot 34 (F-FISTS: he holds the end, nothing gives), 35 (F-TUGS: three soft tugs, fists insert),
// 36 (F-SMILE: "Papa? Is that you?"), 37 (SPLIT: the water sinks, black from 90.20).
import { readFileSync } from "node:fs";
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import { scene } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
import { rope as ropeSvg, wristLoop, lineToHole } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import * as BM from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const TIM = JSON.parse(readFileSync(new URL("./timing.json", import.meta.url), "utf8"));
const { clamp, E } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const BOY = preset("boy-fisher", { owner: "boy" }), aB = (d) => actor(BOY, { dir: d });
const who = (person, f) => ({ person, state: f });
let KIT = null;   // the kit of the frame being drawn (live() wrappers are built once, outside draw)

// a boy facing left, both fists shut round the rope at hand targets H = { L: [x, y], R: [x, y] }, feet at (x, y), size k; o.trunk = the trunk's lean in deg (- = back, set BEFORE the reach), o.back = hh the pelvis stands behind the feet
function fistState(u, o) {
  const A = aB(-1); let s = A.rest(1);
  if (o.trunk != null) { const r = s.pose.root ?? [0, 0, 0]; s = { ...s, pose: { ...s.pose, pitch: o.trunk, root: [r[0], r[1], r[2] - (o.back ?? 0)] } }; }
  if (o.yaw != null) s = { ...s, Y: o.yaw, yaw: o.yaw };
  for (const S of ["L", "R"]) s = reachTo(A, s, S, () => [(o.H[S][0] - o.x) / o.k, (o.y - o.H[S][1]) / o.k], { t: 1, t0: 0, ramp: 0.01, pose: "hold", step: false, ...(o.trunk != null ? { lean: 0 } : {}) });
  const pose = { ...s.pose, expr: o.expr ?? "fear" };
  if (o.pitch) pose.pitch = (pose.pitch ?? 0) + o.pitch;
  return { pose, yaw: s.Y ?? -35, x: 0, at: { x: o.x, y: o.y, k: o.k, yaw: o.yaw ?? s.Y ?? -35 } };
}
const withFists = (s, sides = ["L", "R"]) => ({ ...s, after: BM.fists(BOY, s, sides) });
// knuckles that go pale while the rope pulls (a 0..1): four light spots on the row where the fingers bend, in BM.fists' own hand frame
function tight(s, a) {
  if (a < 0.05) return s;
  const names = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"], keep = names.map((l) => globalThis[l]); names.forEach((l) => { globalThis[l] = []; });
  let P; try { P = BOY.fig.solve(BOY.def.pose ? BOY.def.pose(s.pose, s.at) : s.pose, s.at).P; } finally { names.forEach((l, i) => { globalThis[l] = keep[i]; }); }
  const H = BOY.fig.P.hand * s.at.k; let svg = "";
  for (const S of ["L", "R"]) {
    const e = P["elbow" + S], w = P["wrist" + S], g = Math.atan2(w[1] - e[1], w[0] - e[0]), ca = Math.cos(g), sa = Math.sin(g), v = -sa * (-(S === "L" ? 1 : -1) * 0.6 * Math.cos(s.at.yaw * Math.PI / 180)) + ca * 0.8 >= 0 ? 1 : -1;
    for (const y of [-0.24, -0.1, 0.03, 0.16]) svg += `<ellipse transform="translate(${(w[0] + (ca * 0.37 - sa * y * v) * H).toFixed(1)} ${(w[1] + (sa * 0.37 + ca * y * v) * H).toFixed(1)}) rotate(${(g * 180 / Math.PI).toFixed(1)})" rx="${(0.055 * H).toFixed(1)}" ry="${(0.042 * H).toFixed(1)}" fill="#d9a27c" opacity="${(0.75 * a).toFixed(2)}"/>`;
  }
  return { ...s, after: s.after + svg };
}
// the tug (34 -> 37, one shape): pulled in 3 f, held 3 f, let go in 8 f -> { d 0..1 the pull, r 0..1 the way through the release }
const F3 = 3 / 30, F4 = 4 / 30, F8 = 8 / 30;
const tug = (t, T) => { const a = clamp((t - T) / F3), r = clamp((t - T - 2 * F3) / F8); return { d: r > 0 ? 1 - sm(r) : 1 - (1 - a) ** 2, r }; };
const tugs = (t, list) => list.map((T) => tug(t, T)).reduce((m, q) => (q.d > m.d ? q : m), { d: 0, r: 0 });
const bump = (t, a, b) => Math.exp(-(((t - a) / b) ** 2));

// ================================================================================================ shot 34 (80.20-82.10)
// F-FISTS: (the stock boy kneel loses both hands to reachTo: NaN; he stands lower, feet y 1814, the water cuts him at the waist: reads as kneeling in waist-deep water)
//  facing left, fists at (400, 1170), the rope down left out of the frame (0, 1420).
// He leans back 14 deg against it, the rope stays tight and trembles (2 px, 9 Hz); 80.2-80.6 one pull, nothing gives; panting slower and slower, mouth open, eyes along the rope; 81.5 he listens.
const F34 = [386, 1179], B34 = [470, 1129], TIP34 = [-40, 1431];   // front fist, back fist, where the rope leaves the frame (one straight line)
const shiver = (t) => 2 * Math.sin(2 * Math.PI * 9 * t + 0.6);
const boy34 = live(BOY, (u) => {
  const t = 80.2 + u, pull = bump(t, 80.38, 0.14), q = shiver(t), dx = 14 * pull + 0.5 * q, dy = -8 * pull + 0.86 * q;
  const H = { L: [F34[0] + dx, F34[1] + dy], R: [B34[0] + dx, B34[1] + dy] };
  const listen = sm((t - 81.5) / 0.25);
  const s = fistState(u, { x: 590, y: 1814, k: 222, H, trunk: -18 - 4 * pull, back: 0.3, yaw: -65 });
  // panting: chest rises with each breath, the breaths get slower (period 0.35 -> 0.7 s) and are nearly still from 81.5
  const ph = 0.5 * (t - 80.6) * (1 + 0.5 * (t - 80.6) / 0.9), br = t < 80.6 ? 0.7 * pull : (1 - 0.75 * listen) * (0.5 + 0.5 * Math.sin(2 * Math.PI * ph / 0.35 - 1.6)) ** 2;
  s.pose.breath = clamp(br);
  s.pose.expr = { state: listen > 0.5 ? "wonder" : "fear", look: -0.6 };
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 14 + 3 * br - 3 * listen };
  return s;
}, { seed: 7, amount: 0.7, pin: ["L", "R"] });
function shot34(t, x) {
  const u = t - x.t0; KIT = x;
  const pull = bump(t, 80.38, 0.14), q = shiver(t), dx = 14 * pull + 0.5 * q, dy = -8 * pull + 0.86 * q;
  const a = [F34[0] + dx, F34[1] + dy], b = [B34[0] + dx, B34[1] + dy], e = [b[0] + 78, b[1] - 46];
  return scene(x, t, {
    boy: who(BOY, () => withFists(boy34(u))),
    rope: (c, A) => {
      const lp = wristLoop(A.person, A.pose, A.at, "R");
      return { back: lp.back + ropeSvg([a, TIP34], "slack", t, { k: 222, sag: 1.5 * q, sway: 0 }) + ropeSvg([a, e], "cutEnd", t, { k: 222, seed: 7 }), front: lp.front };
    },
  });
}

// ================================================================================================ shot 35 (82.10-84.90)
// F-TUGS: both fists round the rope, no face; the second shuts behind the first in 4 f (82.20); three tugs on the drum taps (timing.json cues TUG_TAPS): rope and fists 60 px toward the hole in 3 f, held 3 f
// (rope dead straight, knuckles pale), let go in 8 f with the rope sagging; stillness between them. After the third the fingers shut tighter (84.78).
const TUGS = TIM.cues.sfx.TUG_TAPS.at.map((q) => q[0]).filter((q) => q > 82);
const WATER = [170, 1330], DIR = [0.815, -0.579], along = (d) => [WATER[0] + DIR[0] * d, WATER[1] + DIR[1] * d], FRONT = 430, BACK = 640;   // px along the rope from where it enters the water
const closing = (t) => sm((t - 82.2) / F4);
const boy35 = live(BOY, (u) => {
  const t = 82.1 + u, d = 60 * tugs(t, TUGS).d + 4 * sm((t - 84.78) / 0.1), a = closing(t), f = along(FRONT - d), b = along(BACK - d);
  return fistState(u, { x: 1316, y: 2995, k: 430, yaw: -75, trunk: 0, H: { L: f, R: [b[0] + 120 * (1 - a), b[1] + 90 * (1 - a)] }, expr: "fear" });
}, { seed: 7, amount: 0.5, pin: ["L", "R"] });
function shot35(t, x) {
  const u = t - x.t0; KIT = x;
  const q = tugs(t, TUGS), d = 60 * q.d + 4 * sm((t - 84.78) / 0.1), front = along(FRONT - d), end = along(BACK + 125 - d);
  const sag = 16 * (1 - q.d) + 46 * Math.sin(Math.PI * q.r) * (q.d > 0 ? 1 : 0);
  const ring = (T) => { const r = clamp((t - T - 0.05) / 0.6); return r > 0 && r < 1 ? `<ellipse cx="${WATER[0]}" cy="${WATER[1]}" rx="${22 + 90 * r}" ry="${7 + 25 * r}" fill="none" stroke="${E.glint}" stroke-width="${4 * (1 - r)}" opacity="${0.8 * (1 - r)}"/>` : ""; };
  return scene(x, t, {
    boy: who(BOY, () => tight(withFists(boy35(u), closing(t) > 0.7 ? ["L", "R"] : ["L"]), tugs(t, TUGS).d)),
    rope: (c, A) => {
      const lp = wristLoop(A.person, A.pose, A.at, "R");
      const main = ropeSvg([front, WATER], "slack", t, { k: 430, w: 34, sag, sway: 0 }), stub = ropeSvg([front, end], "cutEnd", t, { k: 430, w: 34, seed: 7 });
      const r = clamp((t - 82.1) / 0.55), drip = t < 82.65 ? `<ellipse cx="${(front[0] - 30 - 280 * r).toFixed(1)}" cy="${(front[1] + 40 + 200 * r).toFixed(1)}" rx="5" ry="8" fill="${E.glint}" opacity=".7"/>` : "";
      const sub = c.under(ropeSvg([WATER, [-60, 1493]], "taut", t, { k: 430, w: 30 }), { still: true });
      const m = along(130), n = along(FRONT - 150 - d), glint = q.d > 0.02 && q.r === 0 ? `<path d="M${m[0]},${m[1] - 9}L${n[0]},${n[1] - 9}" stroke="${E.glint}" stroke-width="5" opacity="${(0.7 * q.d).toFixed(2)}" fill="none" stroke-linecap="round"/>` : "";   // the light runs along the tight rope
      return { back: lp.back + main + sub + stub, front: lp.front + drip + TUGS.map(ring).join("") + glint };
    },
  });
}

// ================================================================================================ shot 36 (84.90-87.80)
// F-SMILE, the camera F x 1.35: k 356, face centre y 900, facing left toward us; eyes on the place the rope goes in (down left). Wide eyes first (wonder), 85.60 the brows go up and together,
// on "Is that you?" (x.word) he leans 6 deg toward the hole and the mouth goes into the beginning of a smile and stays there; the two changes of face sit under a blink.
const Z36 = 1.35, X36 = 589, C36 = 1.35 * 264;
const boy36 = live(BOY, (u) => {
  const t = 84.9 + u, is = KIT.word("L18", 1), lean = sm((t - is) / 0.3), flick = bump(t, 87.67, 0.05), up = sm((t - 85.6) / 0.35);
  const H = { L: [450, 1375], R: [452, 1465] };
  const s = fistState(u, { x: X36, y: 2504, k: C36, H, trunk: 6 * lean });
  const state = t < 85.6 ? "wonder" : t < is ? "tearful" : "tender";
  s.pose.expr = { state, talk: KIT.talk("L18", t) * (1 - sm((t - KIT.word("L18", 3) - 0.24) / 0.12)), look: -0.5 * (1 - sm((t - 85.3) / 0.3)) - 0.5 * flick, up: 0.35 * up, blink: Math.max(bump(t, 85.6, 0.045), bump(t, is - 0.02, 0.045)) };
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 3 * (1 - up) + 3 * lean };
  return s;
}, { seed: 7, amount: 0.6, pin: ["L", "R"] });
function shot36(t, x) {
  const u = t - x.t0; KIT = x;
  const over = x.view.o.over, sea = { over: { ...over, F: over.F * Z36, cx: over.cx - 56 } };
  return scene(x, t, {
    sea, boy: who(BOY, () => withFists(boy36(u))),
    rope: () => ({ back: "", front: lineToHole([450, 1375], [444, 1790], [420, 2580], { k: 200, w: 32, t, fade: 1 }) }),
  });
}

// ================================================================================================ shot 37 (87.80-90.60)
// SPLIT: the boy on the sand shelf (735, 1290), k 143, fists (590, 880) leaning back 8 deg; the line taut through (545, 980) to the hole (505, 1660); 88.6 the line trembles 3 px;
// 88.6 and 89.6 (the tug again) the rope draws his wrists down 14 px, the shoulders brace back 5 deg 2 f later, the feet stay; 89.10 the water drops (x.breath), his smile stops, fists shut at 89.4; 90.20 black.
const TUG37 = [88.6, 89.6];
const boy37 = live(BOY, (u) => {
  const t = 87.8 + u, drop = sm((t - 89.1) / 0.33), shut = sm((t - 89.4) / 0.15), w = 14 * tugs(t, TUG37).d, brace = 5 * tugs(t - 2 / 30, TUG37).d;
  const H = { L: [592 - 4 * shut, 874 + w], R: [589 - 4 * shut, 900 + w] };
  const s = fistState(u, { x: 735, y: 1290, k: 143, H, trunk: -8 - 2 * shut - brace, yaw: -50, expr: "tender" });
  s.pose.expr = { state: t < 89.1 ? "smile" : "held", look: -0.6 };
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 5 - 4 * drop + brace };
  return s;
}, { seed: 7, amount: 0.5, pin: ["L", "R"] });
function shot37(t, x) {
  const u = t - x.t0; KIT = x;
  const trem = t > 88.6 ? 3 * Math.sin(2 * Math.PI * 7 * t) * sm((t - 88.6) / 0.3) : 0;
  const fist = [590 - 4 * sm((t - 89.4) / 0.15), 881 + 14 * tugs(t, TUG37).d], ln = () => lineToHole(fist, [545 - 9 * sm((t - 89.1) / 0.33) + trem, 984 + 134 * sm((t - 89.1) / 0.33)], [505, 1660], { k: 143, w: 18, t, fade: 250 });
  return scene(x, t, {
    boy: { ...who(BOY, () => withFists(boy37(u))), mode: "split" },
    rope: false,
    split: { above: ln, below: ln },
  });
}

export const shots = [{ shot: 34, draw: shot34 }, { shot: 35, draw: shot35 }, { shot: 36, draw: shot36 }, { shot: 37, draw: shot37 }];
