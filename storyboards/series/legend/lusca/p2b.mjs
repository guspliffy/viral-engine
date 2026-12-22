// The Lusca, slice p2b: shots 17 (A F-FEEL, B F-PAPAFACE), 18 (F-ROPEWALK), 19 (F-WRIST). The blind hands feel the boat, Papa's hair and brow, walk along the rope and close on it.
// Built from proof/scene-boat.mjs (17B, 18, 19) + SHOT-SPEC-P2.md + briefs/C1-slice-notes.md (p2b line). All times are board seconds; u = t - x.t0.
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene, persons } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { rope as ropeSvg } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { stiffSit } from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

const P = persons(), Ab = actor(P.boy, { dir: 1 }), Ap = actor(P.papa, { dir: 1 });
let CUR = null;   // ctx of the frame being drawn (the live() closures read the seat from it)
const cc = () => CUR;
const expr = (st, e) => { st.pose.expr = { ...(typeof st.pose.expr === "object" ? st.pose.expr : { state: st.pose.expr }), ...(typeof e === "string" ? { state: e } : e) }; return st; };
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const plen = (P2) => P2.reduce((s, p, i) => s + (i ? len(p, P2[i - 1]) : 0), 0);

// ---- the blind hand's steps (fix pass): ways[i] = the places finger i stands on, steps = [finger, start s] in order; a step takes `dur` s, the tip is drawn back toward the knuckle (the finger bends) and set down again
const f1 = (v) => Math.round(v * 10) / 10, mixP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function stepping(T, ways, steps, dur) {
  const at = ways.map(() => 0), out = ways.map((w) => ({ p: w[0], lift: 0 }));
  for (const [i, t0] of steps) { const v = clamp((T - t0) / dur), a = ways[i][at[i]], b = ways[i][Math.min(ways[i].length - 1, ++at[i])]; if (v <= 0) continue; out[i] = { p: typeof a === "number" ? lerp(a, b, sm(v)) : mixP(a, b, sm(v)), lift: Math.sin(Math.PI * v) }; }
  return out;
}
// a point s px along a line of points + its direction and its upper side
function along(P2, s) {
  let i = 1, a = 0; while (i < P2.length - 1 && a + len(P2[i], P2[i - 1]) < s) { a += len(P2[i], P2[i - 1]); i++; }
  const l = len(P2[i], P2[i - 1]) || 1, d = [(P2[i][0] - P2[i - 1][0]) / l, (P2[i][1] - P2[i - 1][1]) / l], n = d[0] >= 0 ? [d[1], -d[0]] : [-d[1], d[0]]; return { p: [P2[i - 1][0] + d[0] * (s - a), P2[i - 1][1] + d[1] * (s - a)], d, n };
}
// the hand ON the line, from above: four pads on it, the thumb under it. st = stepping() in px along `line`; grip 0..1 = the fingers go over the rope and their ends turn back BEHIND it, the thumb closes from below.
// cord(id) = the same rope again, so that finger ends and thumb can lie behind it (a window round the hand only)
function handOnRope(line, st, o) {
  const k = o.k, g = clamp(o.grip ?? 0), S = o.s ?? st.reduce((a, q) => a + q.p, 0) / 4, q = along(line, S), up = (p, n, h) => [p[0] + n[0] * h, p[1] + n[1] * h];
  const tips = st.map((e) => { const a = along(line, e.p); return up(a.p, a.n, 0.02 * k + 0.13 * k * e.lift); }); { const a = along(line, S + 0.1 * k); tips.push(up(a.p, a.n, -0.19 * k)); }
  const bend = st.reduce((a, e) => a + e.lift, 0) / 4, wrist = up(q.p, q.n, k * lerp(0.82 + 0.05 * bend, 0.69, g)), dir = Math.atan2(-q.n[1], -q.n[0]) * 180 / Math.PI, w = sm((g - 0.2) / 0.6);
  const PADS = { ...K.STATES.pads, tl: 2 };   // a longer thumb: its end has to show under the rope
  const h = K.lusca({ root: o.root, rootDir: o.rootDir, via: o.via, k, t: o.t, seed: o.seed, owner: o.owner, touch: { id: "rope" }, target: q.p, wrist, dir, side: -1, state: g > 0 ? [PADS, "ankle", g] : PADS, tips, tipsW: 1, thumbW: 1, tipsBow: 0.8, curl: null, life: 0, lag: [0, 0], wristBend: 12,
    ...(w > 0 ? { wrap: { edge: up(q.p, q.n, -0.05 * k), f: [-q.n[0], -q.n[1]], w } } : {}) });
  const id = LU.uid("rw");
  return h.back + `<clipPath id="${id}"><circle cx="${f1(q.p[0])}" cy="${f1(q.p[1])}" r="${f1(0.44 * k)}"/></clipPath><g clip-path="url(#${id})">${o.cord}</g>` + h.front;
}

// both on the middle thwart, facing the stern: Papa (10, -27, 24) left, the boy (10, 27, 24) right (the same call as the proof)
const twoK = { papa: [10, -27], boy: [10, 27] };
// sit(who, yaw, o): o.face = the spec's face px (the composer moves the seat there), o.fx(u) = per-time extras on the state (expression, eyes)
const sit = (who, yaw, o = {}) => (u) => {
  const c = cc(), s = c.seatAt(P[who], [...twoK[who], 24], o.face ? { face: o.face, yaw, k: o.k } : {}), A = who === "papa" ? Ap : Ab;
  const st = stiffSit(A, u, { k: s.k, yaw, seat: s.seat, floor: s.floor, shake: o.shake ?? 0.25, hands: o.hands ?? "knees", expr: o.expr ?? "held", look: o.look ?? 0 });
  if (o.fx) o.fx(st, u, c);
  return { ...st, seat: "mid" };
};
// the eyes: look = left / right (-1 = screen left), up = + up / - down (expr.up)
const eyes = (st, up) => expr(st, { up });

// ---------------------------------------------------------------- shot 17: A bucket / net / fish (rim hands stay on the wood), B the hand over Papa's hair and brow
// Papa says "Don't move." 39.80-40.47 (u 0.20-0.87) barely voiced (talk x .35); the boy listens, then only his eyes follow bucket (39.9), net (40.3), fish (40.7).
const papa17 = (face) => live(P.papa, sit("papa", 35, { face, shake: face ? 0 : 0.25, look: (u) => 0.12 * sm((u - 2.3) / 0.5), fx: (st, u, c) => {
  const T = c.t, talking = T >= 39.8 && T < 40.5;
  expr(st, talking ? { state: "talk", talk: 0.35 * c.x.talk("L11", T) } : { state: "held" });
  if (c.x.fr === "B") eyes(st, 0.95 - 0.55 * sm((T - 42.1) / 0.5));   // he holds still; only his eyes go with the hand: up at the hairline, down to the bridge of his nose
} }), 3, { amount: face ? 0 : 0.15, idle: 0 });
const boy17 = (face) => live(P.boy, sit("boy", -35, { face, shake: 0.25, look: (u) => { const T = 39.6 + u; return T < 40.3 ? lerp(0, 0.35, sm((T - 39.9) / 0.25)) : T < 40.7 ? lerp(0.35, 0.05, sm((T - 40.3) / 0.25)) : lerp(0.05, 0.3, sm((T - 40.7) / 0.25)); }, fx: (st, u, c) => {
  const T = c.t; eyes(st, c.x.fr === "B" ? 0.2 : -0.7 * sm((T - 39.85) / 0.25)); expr(st, { state: "held" });
} }), 7, { amount: 0.15, idle: 0, listen: [{ at: 0.25, to: 0.9, toward: -90, tilt: 2, beats: [] }] });
const papa17A = papa17(null), boy17A = boy17(null), papa17B = papa17([350, 830]), boy17B = boy17(null);
function shot17(t, x) {
  const u = Math.max(0, t - x.t0), B = x.fr === "B";
  return scene(x, t, { bubbles: false,
    boy: (c) => { CUR = c; return (B ? boy17B : boy17A)(u); }, papa: (c) => { CUR = c; return (B ? papa17B : papa17A)(u); },
    lusca: (c) => {
      if (!B) {   // A: S1 lets go of the edge (u 0.10) and feels the bucket's rim, N2 the net's corks, N1 the fish; two more hands rest on the wood
        const R = c.rim([{ side: "R", X: 70, t0: -9, leave: 0.1 }, { side: "L", X: 40, t0: -9 }, { side: "L", X: 150, t0: -9 }, { side: "R", X: 175, t0: -9 }]);
        const bk = [[640, 1690], [700, 1672], [770, 1676], [830, 1700]], nt = [[400, 1500], [470, 1486], [550, 1484], [630, 1500]], fs = [[600, 1560], [660, 1580], [720, 1585]];
        const h1 = K.feelPath(u, { points: bk, root: [1130, 1850], rootDir: 200, k: 200, t0: -0.6, speed: 0.75, up: [760, 1300], seed: 5, touch: { id: "bucket" }, owner: "lusca.bucket" });
        const h2 = K.feelPath(u, { points: nt, root: [-100, 1780], rootDir: -20, k: 190, t0: 0.2, speed: 0.75, up: [520, 1150], seed: 8, touch: { id: "net" }, owner: "lusca.net" });
        const h3 = K.feelPath(u, { points: fs, root: [-100, 1850], rootDir: -30, k: 180, t0: 0.7, speed: 0.75, up: [650, 1300], seed: 12, touch: { id: "fish" }, owner: "lusca.fish" });
        return { mid: R.mid, front: R.front, over: (h1.svg ?? h1.back + h1.front) + (h2.svg ?? h2.back + h2.front) + (u > 0.75 ? (h3.svg ?? h3.back + h3.front) : "") };
      }
      // B: from the hairline over the forehead to the bridge of the nose, one finger every 7 f from 41.2: index, middle, ring, little on the forehead, then ring between the brows, middle on the bridge. No finger covers an eye
      const f = c.faces.find((q) => q.owner === "papa") ?? { x: 349, y: 822 }, kk = 185, T = t - 41.2, D7 = 7 / 30, W = (dx, dy) => [f.x + dx, f.y + dy];
      const st = stepping(T, [[W(-28, -84), W(-26, -50)], [W(8, -92), W(18, -56), W(38, -4)], [W(44, -92), W(52, -58), W(56, -34)], [W(78, -84), W(82, -52)]], [0, 1, 2, 3, 2, 1].map((i, j) => [i, j * D7]), 8 / 30);
      const m = st.reduce((a, q) => [a[0] + q.p[0] / 4, a[1] + q.p[1] / 4], [0, 0]), down = 1 - sm((t - 41.0) / 0.2), wr = [m[0] - 4, m[1] - 0.93 * kk - 0.5 * kk * down];
      const tips = st.map((q) => [q.p[0], q.p[1] - kk * (0.17 * q.lift + 0.5 * down)]);
      return { over: K.lusca({ root: [-180, 300], rootDir: 15, k: kk, t: u, seed: 9, owner: "lusca.feel", touch: { id: "papa" }, target: m, wrist: wr, dir: 90, side: 1, state: "feel", tips, tipsW: 1, curl: null, life: 0, lag: [0, 0], wristBend: 12 }).svg };
    },
  });
}

// ---------------------------------------------------------------- shot 18: the hand comes down Papa's forearm (u 0-0.7), then its finger pads walk ON the rope from his loop to x 620, one finger every 5 f, the thumb under it
// Papa's eyes find the hand at 44.0 (u 1.1); the boy's eyes go down the rope, then to his own wrist (44.9, u 2.0); he presses back from it, chin in (u 0.9-1.7).
const papa18 = live(P.papa, sit("papa", 35, { face: [284, 754], shake: 0.25, hands: "lap", look: (u) => lerp(0, 0.45, sm((u - 1.1) / 0.3)), fx: (st, u) => eyes(st, -0.6 * sm((u - 1.1) / 0.3)) }), 3, { amount: 0.15, idle: 0 });
const boy18 = live(P.boy, sit("boy", -35, { face: [759, 914], shake: 0.25, hands: "lap", look: (u) => (u < 0.8 ? 0 : lerp(-0.2, -0.5, sm((u - 0.8) / 1.2))), fx: (st, u) => {
  eyes(st, -0.9 * sm((u - 0.7) / 0.4)); const b = sm((u - 0.9) / 0.8); st.pose.pitch -= 18 * b; st.pose.head = { ...st.pose.head, nod: (st.pose.head.nod ?? 0) + 26 * b };
} }), 7, { amount: 0.15, idle: 0 });
function shot18(t, x) {
  const u = Math.max(0, t - x.t0), sag = 45;
  return scene(x, t, { bubbles: false,
    boy: (c) => { CUR = c; return boy18(u); }, papa: (c) => { CUR = c; return papa18(u); }, rope: { mode: "between", sag },
    lusca: (c) => {
      let rp = c.ropePts ?? [[413, 1335], [545, 1470], [666, 1363]]; if (rp[0][0] > rp[rp.length - 1][0]) rp = rp.slice().reverse(); const k = 215;
      const sleeve = [[rp[0][0] - 190, rp[0][1] - 62], [rp[0][0] - 90, rp[0][1] - 30]], line = sleeve.concat(rp), L0 = plen(sleeve.concat([rp[0]]));
      let L1 = 0; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i]; if (b[0] >= 620) { L1 += len(a, b) * clamp((620 - a[0]) / (b[0] - a[0])); break; } L1 += len(a, b); }   // the leading pad ends at x 620
      const OFF = [0.27, 0.09, -0.09, -0.27].map((d) => d * k), end = L1 - OFF[0], from = 0.3 * k, on = Math.min(end - 24, L0 + 0.1 * k), mid = lerp(from, on, 0.55), n = 3;
      const ways = OFF.map((d) => [from + d, mid + d, on + d, ...Array.from({ length: n }, (_, j) => lerp(on, end, (j + 1) / n) + d)]), steps = Array.from({ length: 4 * (n + 2) }, (_, j) => [j % 4, j < 8 ? 0.02 + j * 0.085 : 0.7 + (j - 8) / 6]);
      return { over: handOnRope(line, stepping(u, ways, steps, 0.24), { k, t: u, root: [-180, 380], rootDir: -6, via: [[360, 480], [500, 730]], seed: 9, owner: "lusca.walk", cord: ropeSvg(rp, "taut", t, { k: c.info.boy.at.k }) }) };
    },
  });
}

// ---------------------------------------------------------------- shot 19: the boy close; the breath stops 45.95 (u .35), his eyes come up to Papa 46.05-46.20, the hand shuts round the rope 46.20-46.60 (u 0.60), nothing moves after
const boy19 = live(P.boy, sit("boy", -35, { face: [645, 846], shake: 0.4, hands: "lap", look: (u) => lerp(0.2, -0.7, sm((u - 0.45) / 0.15)), fx: (st, u) => eyes(st, 0.8 * sm((u - 0.45) / 0.15)) }), 7, { amount: 0.1, idle: 0 });
// the bench he sits on: the real thwart's back edge, its near edge brought under his shorts, a dark contact shadow where they meet the wood
function bench(c) {
  const wood = LU.mix("#5a3a4e", "#a8683a", 0.45), dk = LU.mix("#5a3a4e", LU.INK, 0.2), I = c.info.boy.at, a = c.bp([23, -40, 24]), b = c.bp([23, 40, 24]), sl = (b.y - a.y) / (b.x - a.x), k = I.k, y0 = (x) => a.y + (x - a.x) * sl, yF = I.y - 0.655 * k, y1 = (x) => yF + (x - 600) * 0.03, h = 0.15 * k, P4 = (l) => "M" + l.map((p) => f1(p[0]) + "," + f1(p[1])).join("L") + "Z", X0 = -40, X1 = 1120, cx = I.x + 0.30 * k;
  const top = P4([[X0, y0(X0)], [X1, y0(X1)], [X1, y1(X1)], [X0, y1(X0)]]), face = P4([[X0, y1(X0)], [X1, y1(X1)], [X1, y1(X1) + h], [X0, y1(X0) + h]]), id = LU.uid("bn");
  const grain = [0.3, 0.58, 0.82].map((v) => `M${X0},${f1(lerp(y0(X0), y1(X0), v))}L${X1},${f1(lerp(y0(X1), y1(X1), v))}`).join("");
  return `<path d="${P4([[X0, y1(X0) + h], [X1, y1(X1) + h], [X1, y1(X1) + 2.1 * h], [X0, y1(X0) + 2.1 * h]])}" fill="${LU.INK}" opacity=".32"/><path d="${top}" fill="${wood}" stroke="${LU.INK}" stroke-width="4"/><path d="${grain}" stroke="${dk}" stroke-width="2.5" fill="none" opacity=".7"/><path d="${face}" fill="${dk}" stroke="${LU.INK}" stroke-width="5"/><path d="M${X0},${f1(y1(X0) + 5)}L${X1},${f1(y1(X1) + 5)}" stroke="${LU.mix(wood, "#ffd9a0", 0.25)}" stroke-width="5"/>`
    + `<clipPath id="${id}"><path d="${top}"/></clipPath><g clip-path="url(#${id})" fill="${LU.INK}"><ellipse cx="${f1(cx)}" cy="${f1(I.y - 0.74 * k)}" rx="${f1(0.86 * k)}" ry="${f1(0.19 * k)}" opacity=".35"/><ellipse cx="${f1(cx)}" cy="${f1(I.y - 0.74 * k)}" rx="${f1(0.74 * k)}" ry="${f1(0.12 * k)}" opacity=".55"/></g>`;
}
function shot19(t, x) {
  const u = Math.max(0, t - x.t0), grip = sm((u - 0.6) / 0.4), pull = sm((u - 0.72) / 0.2), k = 300, far = [-110, 1470];
  // before the grip the line hangs 25 px low in the middle; the closing hand pulls it up those 25 px: dead straight
  const lineOf = (a) => Array.from({ length: 13 }, (_, i) => { const v = i / 12, p = mixP(far, a, v); return [p[0], p[1] + 25 * (1 - pull) * 4 * v * (1 - v)]; });
  let line = null; const cord = (c) => ropeSvg(line, "taut", t, { k: c.info.boy.at.k });
  return scene(x, t, { bubbles: false,
    boy: (c) => { CUR = c; return boy19(u); }, papa: null, rope: { mode: "slack", sag: 25 * (1 - pull), sway: 0, to: far },
    lusca: (c) => {
      const b = c.ropePts[0]; line = lineOf(b); const L = plen(line), OFF = [0.24, 0.08, -0.08, -0.24].map((d) => d * k), end = L - 40 - 0.60 * k, s0 = end - 190, n = 2;   // 40 px of rope between the closed hand and his loop
      const ways = OFF.map((d) => Array.from({ length: n + 1 }, (_, j) => lerp(s0, end, j / n) + d)), steps = Array.from({ length: 4 * n }, (_, j) => [j % 4, -0.08 + j * 0.075]);
      return { mid: bench(c), over: handOnRope(line, stepping(u, ways, steps, 0.2), { k, t: Math.min(u, 1), grip, root: [-200, 760], rootDir: 10, seed: 9, owner: "lusca.close", cord: cord(c) }) };
    },
  });
}

export const shots = [{ shot: 17, draw: shot17 }, { shot: 18, draw: shot18 }, { shot: 19, draw: shot19 }];
