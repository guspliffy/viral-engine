// The Lusca, slice p3b: shot 27 (A F-FOOT: "It's got my foot." / B F-ANKLE: the hand on the ankle, hero), 28 (F-PULL: the boy pulls Papa's arm),
// 32 (F-ALONE: the boy alone before the hole), 33 (A F-RUNROPE: the rope runs away / B F-DIVE: he throws himself on its end).
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as LP from "../../../../tools/svg2d/lib/legend-lusca-plan.mjs";
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene, spray } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
import { rope as ropeSvg, layRope, wristLoop } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { limbsOf } from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import * as BM from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { clamp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, TAU = 2 * Math.PI;
const BOY = preset("boy-fisher", { owner: "boy" }), PAPA = preset("papa-fisher", { owner: "papa" });
const aB = (d) => actor(BOY, { dir: d }), aP = (d) => actor(PAPA, { dir: d });
const who = (person, f) => ({ person, state: f });
const put = (clip, t, x, y, k, o = {}) => { const s = play(t, clip), expr = o.expr ?? s.pose.expr; return { ...s, pose: { ...s.pose, expr }, at: { x, y, k, yaw: o.yaw ?? s.yaw } }; };
let CUR = null, KIT = null;   // ctx + kit of the frame being drawn (the live() wrappers are built once outside draw)

// ================================================================================================ shot 27 (61.90-65.10)
// Papa's rope: from his LEFT wrist loop, hanging, out of the frame to the left (the boy is off screen)
const papaRope = (k, drop) => (c, B, P) => {
  const lp = wristLoop(P.person, P.pose, P.at, "L"), a = lp.start;
  const line = ropeSvg([a, [a[0] - 0.5 * k, a[1] + drop * k], [a[0] - 1.6 * k, a[1] + (drop + 0.15) * k], [-80, a[1] + (drop + 0.1) * k]], "slack", KIT.t0 + KIT.u, { k, sag: 0.25 * k, sway: 1 });
  return { back: lp.back + line, front: lp.front };
};
// 27A: Papa close at k 228, calm, very quiet; eyes go down at 62.85, the head follows at 63.0
const K27A = { k: 228, x: 485, y: 735 + 6.2 * 228 };
const papa27A = live(PAPA, (u) => {
  const t = 61.9 + u, s = put(aP(-1).stand(), 1.3, K27A.x, K27A.y, K27A.k, { yaw: -35, expr: "calm" });
  const eyes = sm((t - 62.85) / 0.15), head = sm((t - 63.0) / 0.3);
  s.pose.expr = { state: "calm", talk: KIT.talk("L14", t), look: -0.6 * (1 - eyes) * 0 + 0.9 * eyes };   // look moves before the head
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 6 + 12 * head, yaw: (s.pose.head?.yaw ?? 0) - 4 * (1 - head) };
  return s;
}, { seed: 3, amount: 0.7, pin: ["L", "R"] });
function shot27A(t, x) {
  const u = t - x.t0; KIT = x;
  return scene(x, t, { papa: who(PAPA, () => papa27A(u)), rope: papaRope(K27A.k, 0.5) });
}
// 27B (hero): CLEAR, camera pushed 1.53x, knees to feet of Papa, NO fade; the hand closed already at 63.10, tightens once at 63.35 (fingers one after the other)
const K27 = 440;
const papa27B = live(PAPA, (u) => {
  const s = put(aP(-1).stand(), 1.3, 0, 1740, K27, { yaw: -35, expr: "calm" }), lb = limbsOf(PAPA, s.pose, s.at);
  s.at.x = 770 - Math.min(lb.legL.ankle[0], lb.legR.ankle[0]);
  return s;
}, { seed: 3, amount: 0.5, pin: ["L", "R"] });
function shot27B(t, x) {
  const u = t - x.t0; KIT = x;
  const ov = { ...x.view.o.over, F: x.view.o.over.F * 1.53 };
  return scene(x, t, {
    papa: who(PAPA, () => papa27B(u)), sea: { over: ov }, rope: papaRope(K27, 0.7),
    lusca: (c) => {
      const seg = c.ankle("papa", [770, 1700], { frac: [1.0, 0.25] });
      const g = K.ankleGrip(u, { seg, path: c.armPath(seg.a, { k: 1.1 * K27 }), k: 1.1 * K27, shadow: true, seed: 5, t0: -2, pull: sm((u - 1.45) / 0.5), owner: "lusca.ankle", trace: "none" });
      return c.ankleLayers(g, seg.a, 1.3 * K27);
    },
  });
}
function shot27(t, x) { return x.fr === "B" ? shot27B(t, x) : shot27A(t, x); }

// ================================================================================================ shot 28 (65.10-67.10)
// the boy grabs Papa's forearm with both hands (65.10-65.35), pulls with his whole weight, the feet slip (66.0), he sets them again and pulls (66.3-67.0).
// Papa gives with the arm, trunk 5 deg to him, looks at the boy, then over his shoulder at the hole (66.7).
let PA28 = null;
const papa28 = (c, u) => {
  u = Math.max(0, u);
  const H = LP.PLACES.HOLD, [px, py] = c.feet(H), k = c.k([...H, 0]);
  const s = BM.giveArm(aP(-1), u, { k, x: px, y: py, yaw: -35, lean: 5, hand: () => [px - 1.21 * k, py - 2.86 * k] });
  const back = sm((u - 1.55) / 0.25);
  s.pose = { ...s.pose, expr: u < 1.0 ? "calm" : "fear" };
  s.pose.head = { ...(s.pose.head ?? {}), yaw: (s.pose.head?.yaw ?? 0) + 40 * back };
  PA28 = s; return s;
};
const papaL28 = live(PAPA, (u) => papa28(CUR, u), { seed: 3, amount: 0.4, pin: ["L", "R"] });
const boyL28 = live(BOY, (u) => {
  u = Math.max(0, u);
  const c = CUR, H = LP.PLACES.HOLD, [px, py] = c.feet(H), k = c.k([...H, 0]); papa28(c, u);
  const pa = PA28, lean = 0.2 + 0.8 * sm(u / 0.8);
  const s = BM.pullArm(aB(1), u, { k: k * 1.02, x: px - 2.77 * k, y: py + 0.1 * k, yaw: 60, grab: () => pa.forearm.at(0.72), grab2: () => pa.forearm.at(0.98), lean, slipAt: 0.9, from: 0.25 });
  const up = sm((u - 1.0) / 0.2) * (1 - sm((u - 1.5) / 0.3));
  s.pose = { ...s.pose, expr: "tearful" };
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) - 5 * up };
  return s;
}, { seed: 7, amount: 0.4, pin: ["L", "R"] });
function shot28(t, x) {
  const u = t - x.t0; KIT = x; const H = LP.PLACES.HOLD;
  return scene(x, t, {
    boy: who(BOY, (c) => { CUR = c; return boyL28(u); }),
    papa: who(PAPA, (c) => { CUR = c; return papaL28(u); }),
    lusca: (c) => { const [px, py] = c.feet(H), k = c.k([...H, 0]), seg = c.ankle("papa", [px, py]), g = K.ankleGrip(u + 3, { seg, path: c.armPath(seg.a, { k: 1.12 * k }), k: 1.12 * k, shadow: true, seed: 5, t0: -2, pull: 0.3 + 0.2 * Math.sin(TAU * u / 0.9) ** 2, owner: "lusca.ankle", trace: "none" }); const L = c.ankleLayers(g, seg.a, 1.3 * k); return { mid: L.mid, over: L.over }; },
  });
}

// ================================================================================================ shot 32 (75.70-77.80)
// the boy from behind, k 64 at (1085, 5): two hard breaths (shoulders), at 77.0 one step toward the hole; the loose rope runs over the sand into the hole
const boy32 = live(BOY, (u) => {
  const c = CUR, t = 75.7 + u, step = sm((t - 77.0) / 0.5), [px, py] = c.feet([1085 - 28 * step, 5]), k = c.k([1085, 5, LP.sandH(1085, 5)]);
  const s = put(aB(1).stand(), 1.3, px, py - 6 * Math.sin(Math.PI * step), k, { yaw: 180, expr: "calm" });
  const br = (a, b) => Math.exp(-(((t - a) / b) ** 2));
  s.pose.breath = clamp(br(76.35, 0.22) + br(76.95, 0.22));
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 3 * br(76.4, 0.3) };
  return s;
}, { seed: 7, amount: 0.7, pin: [] });
function shot32(t, x) {
  const u = t - x.t0; KIT = x;
  return scene(x, t, {
    boy: who(BOY, (c) => { CUR = c; return boy32(u); }),
    extra: (c) => { const h = c.S.at.hole, [px, py] = c.feet([1085, 5]); return { mid: layRope([[1110, 1930], [px + 170, py + 330], [px + 60, py + 60], [px - 10, py - 160], [h.x + 90, h.y + 90], [h.x + 50, h.y + 10], [h.x + 30, h.y - 30]], { k: 64, w: 6, fray: false, t, run: 40 * (t - 75.7) }) }; },
  });
}

// ================================================================================================ shot 33 (77.80-80.20)
// 33A: bare feet and shins at the left, the rope runs past them up into the black lip; 78.1 the near foot turns, 78.5 knees bend, 78.8 a kink, the frayed end comes in at the bottom, passes his feet at 79.05
const run33 = (t) => 260 * (t - 77.8) - 40 * (t - 77.8) ** 2;
const boy33A = live(BOY, (u) => {
  const c = CUR, t = 77.8 + u, turn = sm((t - 78.1) / 0.4), bend = sm((t - 78.5) / 0.4);
  const s = put(aB(1).stand(), 1.3, 413, 1660, 420, { yaw: 15 + 25 * turn, expr: "fear" });
  s.pose.pitch = (s.pose.pitch ?? 0) + 14 * bend;
  return s;
}, { seed: 7, amount: 0.7, pin: [] });
function shot33A(t, x) {
  const u = t - x.t0; KIT = x;
  return scene(x, t, {
    boy: who(BOY, (c) => { CUR = c; return boy33A(u); }), rope: false,
    extra: (c) => {
      const endY = 1900 - 960 * (t - 78.8), kink = 40 * Math.exp(-(((t - 78.8) / 0.12) ** 2)), pts = [[668, 372], [604, 862], [758 + kink, 1369], [672, 1900], [672, 2300]].filter((p, i, a) => i < 2 || a[i - 1][1] < endY).slice(0, 5);
      const last = pts[pts.length - 1], tail = endY < 2300 ? [672 + 0.0, endY] : null;
      const path = tail && last[1] < endY ? [...pts, tail] : [...pts.slice(0, -1), tail ?? last];
      return { mid: c.under(layRope(path.filter((p) => p[1] <= 2300), { k: 376, w: 28, t, run: run33(t), shadow: false }), { still: true }) };
    },
  });
}
// 33B: the frayed end slides LEFT along the sand (820 -> 560, 1230); the boy flies in from the right (79.10), lands 79.35 (splash), both hands shut on the last 20 cm at 79.50; slip 25 cm left, stops 79.55; 79.6-80.2 water falls, the head comes up
const boy33B = live(BOY, (u) => {
  const t = 77.8 + u, s = BM.clawSand(aB(-1), t - 79.1 - 0.3 + 0.0, { k: 136, x: 760, y: 1250, face: -1, reach: 0.1, slip: 25, slipAt: 0.45, expr: "fear" });
  return s;
}, { seed: 7, amount: 0.3, pin: ["L", "R"] });
function shot33B(t, x) {
  const u = t - x.t0; KIT = x;
  const fly = sm((t - 79.1) / 0.25), dropY = 260 * (1 - fly);
  return scene(x, t, {
    boy: { ...who(BOY, () => { const s = boy33B(u); return { ...s, at: { ...s.at, x: s.at.x + 130 * (1 - fly), y: s.at.y - 260 * Math.sin(Math.PI * fly) * 0.6 - 0 * dropY } }; }), drawn: (person, pose, at, st) => BM.drawClaw(person, st) + BM.fists(person, st), mode: "under", under: { still: true, tint: 0.14 } },
    extra: (c) => {
      const st = c.pic.boy.st, w = [st.wrist.L, st.wrist.R].sort((p, q) => p[0] - q[0]), [a, b] = w;
      const sp = t > 79.3 && t < 80.2 ? spray(a[0], a[1], 200, t - 79.35, { amt: 1, h: 220, n: 18, seed: 4 }) : "";
      return { mid: c.under(ropeSvg([[-60, a[1] + 14], [a[0] - 140, a[1] + 10], [a[0], a[1] + 6], [b[0] + 64, b[1] + 8]], "cutEnd", t, { k: 136, seed: 5 }), { still: true }), front: sp };
    },
  });
}
function shot33(t, x) { return x.fr === "B" ? shot33B(t, x) : shot33A(t, x); }

export const shots = [{ shot: 27, draw: shot27 }, { shot: 28, draw: shot28 }, { shot: 32, draw: shot32 }, { shot: 33, draw: shot33 }];
