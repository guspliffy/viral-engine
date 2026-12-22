// The Lusca, slice p3b: shot 27 (A F-FOOT: "It's got my foot." / B F-ANKLE: the hand on the ankle, hero), 28 (F-PULL: the boy pulls Papa's arm),
// 32 (F-ALONE: the boy alone before the hole), 33 (A F-RUNROPE: the rope runs away / B F-DIVE: he throws himself on its end).
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as LP from "../../../../tools/svg2d/lib/legend-lusca-plan.mjs";
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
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
// 27A: Papa close at k 228: the hand jerks his leg at 62.0 (hips drop, trunk thrown to the boy's side, a second pull at 62.55), he cries out in fear; eyes go down at 62.85, the head follows at 63.0 (Jonny, 22 Dec: more drama)
const tug = (v) => (v <= 0 ? 0 : v < 0.1 ? sm(v / 0.1) : 1 - 0.65 * sm((v - 0.1) / 0.35));   // a pull from below: fast in, comes back by two thirds
const K27A = { k: 228, x: 485, y: 735 + 6.2 * 228 };
const papa27A = live(PAPA, (u) => {
  const t = 61.9 + u, s = put(aP(-1).stand(), 1.3, K27A.x, K27A.y, K27A.k, { yaw: -35, expr: "fear" });
  const jerk = 0.8 * tug(t - 62.0) + 0.6 * tug(t - 62.55); s.at.y += 0.16 * K27A.k * jerk; s.at.x += 0.05 * K27A.k * jerk; s.pose.lean = (s.pose.lean ?? 0) + 7 * jerk;
  const eyes = sm((t - 62.85) / 0.15), head = sm((t - 63.0) / 0.3);
  s.pose.expr = { state: "fear", cry: true, talk: Math.min(1, 1.9 * KIT.talk("L14", t)), look: -0.6 * (1 - eyes) * 0 + 0.9 * eyes };   // look moves before the head
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 6 + 12 * head, yaw: (s.pose.head?.yaw ?? 0) - 4 * (1 - head) };
  return s;
}, { seed: 3, amount: 0.7, pin: ["L", "R"] });
// fix 1: no breath bubbles at his mouth; only a few dim foam strokes low on the near rim, drifting along it
const rimFoam = (c, t) => { let d = ""; for (let i = 0; i < 9; i++) { const a = -0.17 + 0.042 * i + 0.006 * Math.sin(t * 0.9 + i * 2.1), w = 0.012 + 0.006 * LU.hash(i + 11), r = 706 + 5 * LU.hash(i + 31), P = (q, dr) => c.pt([(r + dr) * Math.cos(q), (r + dr) * Math.sin(q), 0]).map((v) => v.toFixed(1)).join(","); d += `M${P(a - w, 0)}Q${P(a, 4)} ${P(a + w, 0)}`; } return `<path d="${d}" fill="none" stroke="${LU.M.foam}" stroke-width="5" stroke-linecap="round" opacity=".3"/>`; };
function shot27A(t, x) {
  const u = t - x.t0; KIT = x;
  return scene(x, t, { sea: { bubbles: false }, extra: (c) => ({ back: rimFoam(c, t) }), papa: who(PAPA, () => papa27A(u)), rope: papaRope(K27A.k, 0.5) });
}
// 27B (hero): CLEAR, camera pushed 1.53x, knees to feet of Papa, NO fade; the hand closed already at 63.10, tightens once at 63.35 (fingers one after the other)
const K27 = 440;
const papa27B = live(PAPA, (u) => {
  const s = put(aP(-1).stand(), 1.3, 0, 1740, K27, { yaw: -35, expr: "calm" }), lb = limbsOf(PAPA, s.pose, s.at);
  s.at.x = 520 - Math.min(lb.legL.ankle[0], lb.legR.ankle[0]);
  return s;
}, { seed: 3, amount: 0.5, pin: ["L", "R"] });
// fix 8: the water cut-out reaches below the toes (h) and past the far hand (w): no straight cut at the sole or the wrist
function shot27B(t, x) {
  const u = t - x.t0; KIT = x;
  const ov = { ...x.view.o.over, F: x.view.o.over.F * 1.53 };
  return scene(x, t, {
    papa: { ...who(PAPA, () => papa27B(u)), w: 1.15 * K27, cut: { h: 1500 } }, sea: { over: ov }, rope: papaRope(K27, 0.7),
    lusca: (c) => {
      const seg = c.ankle("papa", [520, 1700], { frac: [1.0, 0.25] });
      const g = K.ankleGrip(u, { seg, path: c.armPath(seg.a, { k: 1.1 * K27 }), k: 1.1 * K27, shadow: true, seed: 5, t0: -2, pull: sm((u - 1.45) / 0.5), owner: "lusca.ankle", trace: "none" });
      return c.ankleLayers(g, seg.a, 1.3 * K27);
    },
  });
}
function shot27(t, x) { return x.fr === "B" ? shot27B(t, x) : shot27A(t, x); }

// ================================================================================================ shot 28 (65.10-67.10)
// the boy grabs Papa's forearm with both hands (65.10-65.35), then three heaves over the planted rear foot (65.40, 65.94, 66.48).
// Papa gives with the arm, trunk 5 deg to him, looks at the boy, then over his shoulder at the hole (66.7).
// fix 6: three heaves of 0.45 s (from 65.40): the hips drop back over the planted rear foot, fast in, slower out, each a little deeper; Papa's arm and shoulder give 4 deg with each (base lean 2: at 5 the neck passed the HEAD_TILT limit)
const HV28 = [[0.3, 0.8], [0.84, 0.9], [1.38, 1]], heave28 = (u) => { let h = 0; for (const [a, m] of HV28) { const v = (u - a) / 0.45; if (v > 0 && v < 1) h = Math.max(h, m * sm(v / 0.45) * (1 - sm((v - 0.6) / 0.4))); } return h; };
let PA28 = null;
const papa28 = (c, u) => {
  u = Math.max(0, u);
  const H = LP.PLACES.HOLD, [px, py] = c.feet(H), k = c.k([...H, 0]);
  const s = BM.giveArm(aP(-1), u, { k, x: px, y: py, yaw: -35, lean: 2 + 4 * heave28(u - 0.03), hand: () => { const h = heave28(u - 0.03); return [px - (1.21 + 0.15 * h) * k, py - (2.86 - 0.03 * h) * k]; } });
  const back = sm((u - 1.55) / 0.25);
  s.pose = { ...s.pose, expr: "fear" };
  s.pose.head = { ...(s.pose.head ?? {}), yaw: (s.pose.head?.yaw ?? 0) + 40 * back };
  PA28 = s; return s;
};
const papaL28 = live(PAPA, (u) => papa28(CUR, u), { seed: 3, amount: 0.4, pin: ["L", "R"] });
const boyL28 = live(BOY, (u) => {
  u = Math.max(0, u);
  const c = CUR, H = LP.PLACES.HOLD, [px, py] = c.feet(H), k = c.k([...H, 0]); papa28(c, u);
  const pa = PA28, lean = 0.3 + 0.12 * sm(u / 0.3) + 0.58 * heave28(u);
  const s = BM.pullArm(aB(1), u, { k: k * 1.02, x: px - 2.77 * k, y: py + 0.1 * k, yaw: 60, grab: () => pa.forearm.at(0.72), grab2: () => pa.forearm.at(0.98), lean, step: false, slip: 0, from: 0.25 });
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
// the boy from behind, k 64 at (1085, 5): two hard breaths (shoulders), at 77.0 one step toward the hole; the loose rope runs past his feet over the lip into the hole
const boy32 = live(BOY, (u) => {
  const c = CUR, t = 75.7 + u, step = sm((t - 77.0) / 0.5), [px, py] = c.feet([1085 - 28 * step, 5]), k = c.k([1085, 5, LP.sandH(1085, 5)]);
  const s = put(aB(1).stand(), 1.3, px, py - 6 * Math.sin(Math.PI * step), k, { yaw: 180, expr: "calm" });
  const br = (a, b) => Math.exp(-(((t - a) / b) ** 2));
  s.pose.breath = clamp(br(76.35, 0.22) + br(76.95, 0.22));
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 3 * br(76.4, 0.3) };
  return s;
}, { seed: 7, amount: 0.7, pin: [] });
// fix 5: the loose rope lies on the SAND at his right (plan cm): over the near lip (hidden by the rim), past his feet, its free end running toward him all the time.
// The end is where 33A needs it: 12 cm behind his feet at 78.8, ROPE_V cm/s; so in 32 it comes from 213 cm to 77 cm behind him.
const ROPE_V = 65, LINE32 = [[702, -52], [800, -56], [920, -46], [1030, -26], [1085, -19], [1150, -22], [1220, -36], [1300, -30], [1380, -44]];
const rope32 = (c, t) => {
  const xe = 1085 + 12 + ROPE_V * (78.8 - t), out = [], Y = (x) => { let i = 1; while (i < LINE32.length - 1 && LINE32[i][0] < x) i++; const [a, b] = [LINE32[i - 1], LINE32[i]]; return a[1] + (b[1] - a[1]) * sm((x - a[0]) / (b[0] - a[0])); };
  for (let i = 0; i <= 16; i++) { const x = 702 + (xe - 702) * i / 16; out.push(c.feet([x, Y(x)])); }
  return out;
};
function shot32(t, x) {
  const u = t - x.t0; KIT = x;
  return scene(x, t, {
    boy: who(BOY, (c) => { CUR = c; return boy32(u); }),
    extra: (c) => ({ mid: c.under(layRope(rope32(c, t), { k: 64, w: 7, seed: 5, t, run: -ROPE_V * (t - 75.7) }), { still: true, tint: 0.08 }) }),
  });
}

// ================================================================================================ shot 33 (77.80-80.20)
// 33A: the boy at the left, the rope runs past them up into the black lip; 78.1 the near foot turns, 78.5 knees bend, 78.8 a kink, the frayed end comes in at the bottom, passes his feet at 79.05
// fix 2: framed 0.68x, the picture 136 px lower: the whole boy (hair ~y 370, feet 1790). Eyes down to the rope at 78.0, the head after them, done in 8 f; he keeps looking at it
const Z33 = 0.68, DY33 = 136, z33 = (p) => [560 + (p[0] - 560) * Z33, 1640 + (p[1] - 1640) * Z33 + DY33];
const boy33A = live(BOY, (u) => {
  const c = CUR, t = 77.8 + u, turn = sm((t - 78.1) / 0.4), bend = sm((t - 78.5) / 0.4), [fx, fy] = z33([413, 1660]);
  const eyes = sm((t - 78.0) / 0.1), head = sm((t - 78.07) / 0.2);
  const s = put(aB(1).stand(), 1.3, fx, fy, 420 * Z33, { yaw: 15 + 25 * turn, expr: "fear" });
  s.pose.pitch = (s.pose.pitch ?? 0) + 14 * bend;
  s.pose.expr = { state: "fear", look: 0.6 * eyes, up: -1 * eyes };
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 24 * head, yaw: (s.pose.head?.yaw ?? 0) + 14 * head };
  return s;
}, { seed: 7, amount: 0.7, pin: [] });
function shot33A(t, x) {
  const u = t - x.t0; KIT = x; const O = x.view.o.over;
  return scene(x, t, {
    sea: { over: { ...O, F: O.F * Z33, cy: O.cy + DY33 } },
    boy: who(BOY, (c) => { CUR = c; return boy33A(u); }), rope: false,
    extra: (c) => {
      const endY = 1900 - 960 * (t - 78.8), kink = 40 * Math.exp(-(((t - 78.8) / 0.12) ** 2)), pts = [[668, 372], [604, 862], [758 + kink, 1369], [672, 1900], [672, 2300]].filter((p, i, a) => i < 2 || a[i - 1][1] < endY).slice(0, 5);
      const last = pts[pts.length - 1], tail = endY < 2300 ? [672, endY] : null, path = tail && last[1] < endY ? [...pts, tail] : [...pts.slice(0, -1), tail ?? last];
      return { mid: c.under(layRope(path.filter((p) => p[1] <= 2300).map(z33), { k: 376 * Z33, w: 28 * Z33, t, run: -ROPE_V * (t - 77.8), shadow: false }), { still: true }) };
    },
  });
}
// 33B (fix 4): the frayed end slides LEFT along the sand; the boy flies in from the right (79.10), open hands 60 px short of the end, only ever forward and down; at 79.35 he lands (splash) and both
// fists shut ONCE on the last 20 cm: from there rope and fists are one thing to the last frame. It drags him 25 cm left (stops 79.62); 79.6-80.0 the head comes up
const LAND33 = 79.35, SLIP33 = 25 / 25.5 * 136, END33 = 64;
const boy33B = live(BOY, (u) => {
  const t = 77.8 + u, s = BM.clawSand(aB(-1), 0, { k: 136, x: 760, y: 1250, face: -1, reach: 0.1, slip: 0, slipAt: 9, expr: "fear" });
  s.pose.head = { ...s.pose.head, nod: s.pose.head.nod + 20 * sm((t - 79.28) / 0.1) * (1 - sm((t - 79.6) / 0.4)) };
  return s;
}, { seed: 7, amount: 0.3, pin: ["L", "R"] });
// where he is against his landing place, and the rope's free end, px
const dive33 = (t, w) => {
  const [a, b] = [w.L, w.R].sort((p, q) => p[0] - q[0]), f = clamp((t - 79.1) / (LAND33 - 79.1)), v = clamp((t - LAND33) / 0.27), slip = -SLIP33 * (1 - (1 - v) ** 2), before = Math.max(0, LAND33 - t);
  const endX = b[0] + END33 + 300 * before, dx0 = b[0] + END33 + 300 * (LAND33 - 79.1) + 60 - a[0];
  return { a, b, dx: dx0 * (1 - f) + slip, dy: -150 * (1 - f * f) + (t > LAND33 ? 1.5 * Math.sin(TAU * 5.1 * t) * v : 0), endX: endX + slip, held: t >= LAND33 - 1e-6 };
};
// fix 3: 9 round drops + two foam arcs, 0.4 s, behind him (never over his face)
const splash33 = (x, y, u) => {
  if (u < 0 || u > 0.4) return ""; const q = u / 0.4, n = (v) => v.toFixed(1), op = 1 - sm((q - 0.6) / 0.4), R = 100 + 190 * (1 - (1 - q) ** 2); let s = "";
  for (const d of [-1, 1]) s += `<path d="M${n(x + d * R * 0.25)},${n(y - R * 0.42)}Q${n(x + d * R * 0.95)},${n(y - R * 0.5)} ${n(x + d * R * 1.15)},${n(y + R * 0.06)}" fill="none" stroke="${LU.M.foam}" stroke-width="${n(20 * (1 - 0.5 * q))}" stroke-linecap="round" opacity="${n(0.9 * op)}"/>`;
  for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2, vx = 520 * a + 60 * (LU.hash(i + 3) - 0.5), vy = 900 * (1 - 0.45 * Math.abs(a)) * (0.75 + 0.35 * LU.hash(i + 21)), r = 13 + 11 * LU.hash(i + 41); s += `<circle cx="${n(x + 40 * a + vx * u)}" cy="${n(y - 20 - vy * u + 2300 * u * u)}" r="${n(r * (1 - 0.35 * q))}" fill="${LU.M.foam}" stroke="${LU.INK}" stroke-width="2" stroke-opacity=".4" opacity="${n(op)}"/>`; }
  return s;
};
function shot33B(t, x) {
  const u = t - x.t0; KIT = x; let D = null;
  return scene(x, t, {
    boy: { ...who(BOY, () => { const s = boy33B(u); D = dive33(t, s.wrist); return { ...s, at: { ...s.at, x: s.at.x + D.dx, y: s.at.y + D.dy } }; }), drawn: (person, pose, at, st) => BM.drawClaw(person, st) + (D.held ? BM.fists(person, st) : ""), mode: "under", under: { still: true, tint: 0.14 } },
    extra: (c) => {
      const { a, b, dx, dy, endX, held } = D, ya = a[1] + 6 + (held ? dy : 0), yb = b[1] + 8 + (held ? dy : 0);
      const pts = held ? [[-60, a[1] + 14], [a[0] + dx - 140, a[1] + 10], [a[0] + dx, ya], [b[0] + dx, yb], [endX, yb]] : [[-60, a[1] + 14], [endX - 420, a[1] + 12], [endX - 180, a[1] + 8], [endX, b[1] + 8]];
      return { mid: c.under(ropeSvg(pts, "cutEnd", t, { k: 136, seed: 5 }), { still: true }) + splash33(a[0] - 10, a[1], t - LAND33) };
    },
  });
}
function shot33(t, x) { return x.fr === "B" ? shot33B(t, x) : shot33A(t, x); }

export const shots = [{ shot: 27, draw: shot27 }, { shot: 28, draw: shot28 }, { shot: 32, draw: shot32 }, { shot: 33, draw: shot33 }];
