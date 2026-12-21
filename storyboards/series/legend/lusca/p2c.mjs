// The Lusca, slice p2c: shot 20 (A: the rip on the sinking stern, B: the leap off the stood-up boat) and shot 21 (the claw on the rim). Spec: SHOT-SPEC-P2.md; composers: scene-boat (20A), scene-flat (20B, 21).
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene as sceneBoat, persons } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { scene as sceneFlat, spray } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
import { rope as ropeSvg, wristLoop } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import * as BM from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { E, M, clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ramp = (u, a, b) => clamp((u - a) / (b - a));
const P = persons(), Ap = actor(P.papa, { dir: 1 }), Ab = actor(P.boy, { dir: 1 });
let CUR = null;
const expr = (st, e) => { st.pose.expr = { ...(typeof st.pose.expr === "object" ? st.pose.expr : { state: st.pose.expr }), ...(typeof e === "string" ? { state: e } : e) }; return st; };
const twoK = { papa: [10, -27], boy: [10, 27] };
const seat2 = (c, who) => c.seatAt(P[who], [...twoK[who], 24], {});

// ============================================================ SHOT 20A  46.90-47.80 F-RIP (BOAT-A): the pale hand rips out at u 0.15; Papa's fists 200 px apart on the rope, "Jump!" (L12)
const RIP = 0.15;
const papa20 = live(P.papa, (u) => { const c = CUR, s = seat2(c, "papa"), st = BM.ripRope(Ap, u, { k: s.k, yaw: 25, seat: s.seat, floor: s.floor, jerks: [0.45, 0.95], gap: 200 * s.k / 200, expr: "scream", look: 0 });
  expr(st, { state: "talk", talk: c.x.talk("L12", c.t) }); return { ...st, seat: "mid" }; }, { seed: 3, amount: 0.4 });
const boy20 = live(P.boy, (u) => { const c = CUR, s = seat2(c, "boy"), st = BM.stiffSit(Ab, u, { k: s.k, yaw: -35, seat: s.seat, floor: s.floor, shake: 0.4, hands: "lap", expr: "held", look: 0 }); return { ...st, seat: "mid" }; }, { seed: 7, amount: 0.4 });
const HANDS = [["L", 40], ["R", 70], ["L", 150], ["R", 150], ["L", 195], ["R", 205], ["R", 20], ["L", 100]];   // the chain's eight rim hands (same as 16), already on the wood
function foam(t, u) {   // black water with foam coming in over the transom: y 1900 -> 1450 over the framing
  const y = lerp(1900, 1450, sm(u / 0.9)), w = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `L${i * 135},${(y + 14 * Math.sin(5 * t + i * 1.7)).toFixed(1)}`).join("");
  return `<path d="M0,${(y + 8).toFixed(1)}${w}L1080,1960L0,1960Z" fill="${M.deep ?? "#06121c"}" opacity=".92"/><path d="M0,${(y + 8).toFixed(1)}${w}" fill="none" stroke="${M.foam}" stroke-width="9" stroke-linejoin="round" opacity=".85"/>`;
}
function shot20A(t, x) {
  const u = t - x.t0;
  return sceneBoat(x, t, { lean: 1, shake: 12, rope: false, boy: (c) => { CUR = c; return boy20(u); }, papa: (c) => { CUR = c; return papa20(u); },
    extra: { front: foam(t, u) },
    lusca: (c) => { const R = c.rim(HANDS.map(([side, X], i) => ({ side, X, t0: -9, seed: 3 + i })));
      const g = c.info.papa.grips ?? c.info.papa.st?.grips, gs = (g ?? [[560, 1380], [760, 1300]]).slice().sort((a, b) => a[0] - b[0]), g1 = gs[1], g2 = gs[0], d = [g2[0] - g1[0], g2[1] - g1[1]], l = Math.hypot(...d) || 1, e = (m) => [g2[0] + d[0] / l * m, g2[1] + d[1] / l * m];
      const r = K.rippedOff(u, { points: [e(60), e(140), e(230)], root: [-60, 1500], rootDir: 0, wide: 420, gap: 60, t0: -0.5, close: -0.2, rip: RIP, away: [1, -0.4], up: [g2[0] - 60, g2[1] + 380], seed: 6, owner: "lusca.rip" });
      const line = u < RIP ? ropeSvg([e(300), g2, g1], "taut", t, { k: 200 }) : ropeSvg([g2, [g2[0] + 30, g2[1] + 150], [g2[0] - 40, g2[1] + 260]], "slack", t, { k: 200, sag: 20, sway: 0 });
      return { mid: R.mid, front: R.front, over: line + (r.svg ?? r.back + r.front) }; } });
}

// ============================================================ SHOT 20B  47.80-48.90 F-LEAP (RIM): the thrown pair in the air, landing splash from 48.70
function shot20B(t, x) {
  const u = x.u, s = clamp((t - 47.8) / 0.9), TP = BM.thrownPair(Ap, Ab, t - 47.8, { k: 96, from: [560, 700], to: [770, 1250], air: 0.9, hop: 1.1, face: 1, exprPapa: "scream", exprBoy: "fear" });
  const line = (c, side) => [-180, -120, -60, 0, 60, 120, 180].map((X) => { const q = c.b.at(side, X); return [q.x, q.y]; });
  const claw = () => (person, pose, at, st) => BM.drawClaw(person, st);
  const land = ramp(t, 48.55, 48.85);   // weak spray: two big sheets + 12 drops where they land
  return sceneFlat(x, t, {
    boat: true, shake: 4, order: ["papa", "boy"],
    extra: (c) => ({ back: K.rim(line(c, "gunFar"), [-3, -3], u, { k: 88, view: "in", at: [0.3, 0.6], seed: 9, roots: [{ root: [-240, 1180], rootDir: 8 }, { root: [-260, 1230], rootDir: 4 }] }).svg }),
    lusca: (c) => { const r = K.rim(line(c, "gunNear"), [-3, -3], u, { k: 88, view: "out", at: [0.3, 0.6], seed: 4, roots: [{ root: [-240, 1300], rootDir: 6 }, { root: [-260, 1350], rootDir: 2 }] }); return { over: r.back, front: r.front }; },
    papa: { person: P.papa, state: () => TP.papa, drawn: claw(), mode: "dry" },
    boy: { person: P.boy, state: () => TP.boy, drawn: claw(), mode: "dry" },
    rope: (c, A, Pp) => { const a = wristLoop(A.person, A.pose, A.at, "R"), b = wristLoop(Pp.person, Pp.pose, Pp.at, "L"), m = [(a.start[0] + b.start[0]) / 2 - 70, (a.start[1] + b.start[1]) / 2 + 60 + 30 * Math.sin(14 * t)];
      return { back: a.back + b.back, front: ropeSvg([a.start, m, b.start], "slack", t, { k: 96, sway: 2.4, sag: 0 }) + a.front + b.front
        + spray(730, 1262, 240, t, { amt: 0.55 * sm(land), n: 6, seed: 3 }) + spray(840, 1250, 200, t, { amt: 0.5 * sm(land), n: 6, seed: 11 }) }; },
  });
}

// ============================================================ SHOT 21  48.90-51.30 F-CLAW (RIM): both prone on the bared lip, four hands in the sand, the boat sinks behind their heels
function runoff(t) {   // 10 cm of water over the lip, right to left: flat pale streaks that slide left
  let s = ""; for (let i = 0; i < 7; i++) { const y = 1080 + i * 46 + 6 * Math.sin(2 + i), xx = ((i * 331 - t * (220 + 30 * (i % 3))) % 1300 + 1300) % 1300 - 120; s += `<path d="M${(xx).toFixed(1)},${y.toFixed(1)}q70,-9 140,0t140,0" fill="none" stroke="${M.foam}" stroke-width="4" stroke-linecap="round" opacity=".38"/>`; }
  return s;
}
function shot21(t, x) {
  const u = x.u, LY = BM.lyingPair(Ap, Ab, u, { k: 138, kBoy: 138, x: 378, y: 1230, face: 1, gap: 180, exprPapa: "fear", exprBoy: "fear", slip: 30, slipAt: 1.0 });
  const dig = (person, pose, at, st) => BM.drawClaw(person, st) + BM.digs(st);
  return sceneFlat(x, t, {
    boat: true, shake: lerp(9, 3, clamp(u / 2.4)), order: ["papa", "boy"],
    papa: { person: P.papa, state: () => LY.papa, drawn: dig, mode: "dry" },
    boy: { person: P.boy, state: () => LY.boy, drawn: dig, mode: "dry" },
    extra: { front: runoff(t) },
    rope: (c, A, Pp) => { const a = wristLoop(A.person, A.pose, A.at, "R"), b = wristLoop(Pp.person, Pp.pose, Pp.at, "L"); return { back: a.back + b.back, front: ropeSvg([a.start, [(a.start[0] + b.start[0]) / 2, Math.max(a.start[1], b.start[1]) + 14], b.start], "slack", t, { k: 120, sway: 0.5, sag: 0 }) + a.front + b.front }; },
  });
}

export const shots = [
  { shot: 20, draw: (t, x) => (x.fr === "B" ? shot20B(t, x) : shot20A(t, x)) },
  { shot: 21, draw: (t, x) => shot21(t, x) },
];
