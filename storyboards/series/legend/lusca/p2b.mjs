// The Lusca, slice p2b: shots 17 (A F-FEEL, B F-PAPAFACE), 18 (F-ROPEWALK), 19 (F-WRIST). The blind hands feel the boat, Papa's hair and brow, walk along the rope and close on it.
// Built from proof/scene-boat.mjs (17B, 18, 19) + SHOT-SPEC-P2.md + briefs/C1-slice-notes.md (p2b line). All times are board seconds; u = t - x.t0.
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene, persons } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { stiffSit } from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

const P = persons(), Ab = actor(P.boy, { dir: 1 }), Ap = actor(P.papa, { dir: 1 });
let CUR = null;   // ctx of the frame being drawn (the live() closures read the seat from it)
const cc = () => CUR;
const expr = (st, e) => { st.pose.expr = { ...(typeof st.pose.expr === "object" ? st.pose.expr : { state: st.pose.expr }), ...(typeof e === "string" ? { state: e } : e) }; return st; };
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const plen = (P2) => P2.reduce((s, p, i) => s + (i ? len(p, P2[i - 1]) : 0), 0);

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
const papa17 = (face) => live(P.papa, sit("papa", 35, { face, shake: 0.25, look: (u) => (u < 1.45 ? 0 : 0), fx: (st, u, c) => {
  const T = c.t, talking = T >= 39.8 && T < 40.5;
  expr(st, talking ? { state: "talk", talk: 0.35 * c.x.talk("L11", T) } : { state: "held" });
  if (c.x.fr === "B") eyes(st, 0.9 * sm((T - 41.25) / 0.3));   // both eyes stay open and look up at the hand
} }), 3, { amount: 0.15, idle: 0 });
const boy17 = (face) => live(P.boy, sit("boy", -35, { face, shake: 0.25, look: (u) => { const T = 39.6 + u; return T < 40.3 ? lerp(0, 0.35, sm((T - 39.9) / 0.25)) : T < 40.7 ? lerp(0.35, 0.05, sm((T - 40.3) / 0.25)) : lerp(0.05, 0.3, sm((T - 40.7) / 0.25)); }, fx: (st, u, c) => {
  const T = c.t; eyes(st, c.x.fr === "B" ? 0.2 : -0.7 * sm((T - 39.85) / 0.25)); expr(st, { state: "held" });
} }), 7, { amount: 0.15, idle: 0, listen: [{ at: 0.25, to: 0.9, toward: -90, tilt: 2, beats: [] }] });
const papa17A = papa17(null), boy17A = boy17(null), papa17B = papa17([350, 830]), boy17B = boy17(null);
function shot17(t, x) {
  const u = Math.max(0, t - x.t0), B = x.fr === "B";
  return scene(x, t, { bubbles: B ? false : undefined,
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
      // B: hair -> hairline -> forehead -> brow, all ABOVE the eyes; the last point is the brow's end, the hand never covers an eye
      const f = c.faces.find((q) => q.owner === "papa") ?? { x: 349, y: 859, rx: 90, ry: 120 };
      const pts = [[f.x - 0.35 * f.rx, f.y - 1.05 * f.ry], [f.x - 0.1 * f.rx, f.y - 0.9 * f.ry], [f.x + 0.12 * f.rx, f.y - 0.75 * f.ry], [f.x + 0.3 * f.rx, f.y - 0.55 * f.ry]];
      const h = K.feelPath(u, { points: pts, root: [-180, 300], rootDir: 15, k: 185, t0: 1.55, speed: 0.75, up: [f.x - 320, f.y - 480], seed: 9, touch: { id: "papa" }, owner: "lusca.feel" });
      return { over: h.svg ?? h.back + h.front };
    },
  });
}

// ---------------------------------------------------------------- shot 18: the hand slides down Papa's sleeve (u 0.0-0.7), then walks on the rope toward the boy, 6 steps at 0.7 / 1.03 / 1.37 / 1.70 / 2.03 / 2.37
// Papa's eyes find the hand at 44.0 (u 1.1), his right fist closes at 44.6 (u 1.7: stiffSit fists are fixed, see report); the boy's eyes go down the rope, then to his own wrist (44.9, u 2.0).
const papa18 = live(P.papa, sit("papa", 35, { face: [284, 754], shake: 0.25, hands: "lap", look: (u) => lerp(0, 0.45, sm((u - 1.1) / 0.3)), fx: (st, u) => eyes(st, -0.6 * sm((u - 1.1) / 0.3)) }), 3, { amount: 0.15, idle: 0 });
const boy18 = live(P.boy, sit("boy", -35, { face: [759, 914], shake: 0.25, hands: "lap", look: (u) => (u < 0.8 ? 0 : lerp(-0.2, -0.5, sm((u - 0.8) / 1.2))), fx: (st, u) => eyes(st, -0.9 * sm((u - 0.7) / 0.4)) }), 7, { amount: 0.15, idle: 0 });
function shot18(t, x) {
  const u = Math.max(0, t - x.t0);
  return scene(x, t, { bubbles: false,
    boy: (c) => { CUR = c; return boy18(u); }, papa: (c) => { CUR = c; return papa18(u); }, rope: { mode: "between", sag: 45 },
    lusca: (c) => {
      let rp = c.ropePts ?? [[413, 1335], [545, 1470], [666, 1363]]; if (rp[0][0] > rp[rp.length - 1][0]) rp = rp.slice().reverse(); const k = 255;
      // the walk stops left of x 600 so the whole hand stays left of x 640 and never nears the boy
      const rope = []; for (const p of rp) { if (p[0] > 620) { const q = rope[rope.length - 1]; if (q && p[0] > q[0]) rope.push([620, lerp(q[1], p[1], (620 - q[0]) / (p[0] - q[0]))]); break; } rope.push(p); }
      const pf = c.faces.find((q) => q.owner === "papa") ?? { x: 284, y: 754 };
      const slide = [[pf.x - 100, pf.y + 1.6 * k], [pf.x - 70, pf.y + 1.9 * k], [rope[0][0] - 20, rope[0][1] - 90]];
      const pts = slide.concat(rope), L1 = plen(slide.concat([rope[0]])), S0 = 0.34 * k, sp = 0.75 * k;
      // time warp: the slide takes 0.7 s (sleeve to rope), then the pads walk at 0.75 hh/s
      const tw1 = Math.max(0, L1 - S0) / sp, tp = u < 0.7 ? tw1 * (u / 0.7) : tw1 + (u - 0.7);
      const h = K.feelPath(tp, { points: pts, root: [-120, 1050], rootDir: 20, k, t0: 0, speed: 0.75, endGap: 0.1, up: [rope[0][0] - 80, rope[0][1] + 330], seed: 4, touch: { id: "rope" }, owner: "lusca.walk" });
      return { over: h.svg ?? h.back + h.front };
    },
  });
}

// ---------------------------------------------------------------- shot 19: the boy close; the breath stops 45.95 (u .35), his eyes come up to Papa 46.05-46.20, the hand shuts on the rope 46.20-46.60 (u 0.60), nothing moves after
const boy19 = live(P.boy, sit("boy", -35, { face: [645, 846], shake: 0.4, hands: "lap", look: (u) => lerp(0.2, -0.7, sm((u - 0.45) / 0.15)), fx: (st, u) => eyes(st, 0.8 * sm((u - 0.45) / 0.15)) }), 7, { amount: 0.1, idle: 0 });
function shot19(t, x) {
  const u = Math.max(0, t - x.t0), tight = sm((u - 0.6) / 0.4);
  return scene(x, t, { bubbles: false,
    boy: (c) => { CUR = c; return boy19(u); }, papa: null, rope: { mode: "taut", to: [-100 - 10 * tight, 1470] },
    lusca: (c) => {
      let A = c.ropePts; if (A[0][0] < A[A.length - 1][0]) A = A.slice().reverse(); const a = A[A.length - 1], b = A[0], k = 330;   // b = his loop (right end), a = the far end to the left
      // the rope leaves his loop to the left: walk from the far left along it and stop 370 px before the loop: his knee is under the rope there and the pads + thumb (0.4 k) must stay clear of his skin
      const dir = [(a[0] - b[0]) / (len(a, b) || 1), (a[1] - b[1]) / (len(a, b) || 1)], tip = [b[0] + dir[0] * 370, b[1] + dir[1] * 370], start = [b[0] + dir[0] * 570, b[1] + dir[1] * 570];
      const pts = [start, [lerp(start[0], tip[0], 0.5), lerp(start[1], tip[1], 0.5)], tip], S0 = 0.34 * k, L = plen(pts), t0 = 0.0, close = 0.6, speed = Math.max(0.2, (L - S0) / (k * (close - t0)));
      const h = K.closeOnRope(u, { points: pts, root: [-160, tip[1] + 120], rootDir: -10, k, t0, close, speed, endGap: 0, up: [pts[1][0], pts[1][1] - 300], seed: 6, owner: "lusca.close" });
      return { over: h.svg ?? h.back + h.front };
    },
  });
}

export const shots = [{ shot: 17, draw: shot17 }, { shot: 18, draw: shot18 }, { shot: 19, draw: shot19 }];
