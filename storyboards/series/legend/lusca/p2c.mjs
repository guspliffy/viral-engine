// The Lusca, slice p2c: shot 20 (A: the rip on the sinking stern, B: the leap off the stood-up boat) and shot 21 (the claw on the rim). Spec: SHOT-SPEC-P2.md; composers: scene-boat (20A), scene-flat (20B, 21).
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene as sceneBoat, persons } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { scene as sceneFlat, spray } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
import { rope as ropeSvg, wristLoop } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { boat as makeBoat } from "../../../../tools/svg2d/lib/legend-lusca-boat.mjs";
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
function foam(t, u) {   // dark sea water that swallows the boat (the sea lib's own water colours), 7 moving ripple lines, a pale foam edge of uneven height: y 1900 -> 1450 over the framing
  const y = lerp(1900, 1450, sm(u / 0.9)), N = 16, xs = Array.from({ length: N + 1 }, (_, i) => i * 1080 / N), wob = (i) => 16 * Math.sin(5 * t + i * 1.7) + 11 * Math.sin(9 * t + i * 3.1) + 9 * Math.sin(2.3 * t + i * 0.9);
  const edge = xs.map((X, i) => `${i ? "L" : "M"}${X.toFixed(1)},${(y + 8 + wob(i)).toFixed(1)}`).join(""), water = LU.mix(M.waterMid, M.waterFar, 0.55), lo = LU.mix(M.waterFar, "#06121c", 0.35);
  let rip = ""; for (let r = 0; r < 7; r++) { const yy = y + 40 + r * (1980 - y - 40) / 7, ph = t * (1.3 + 0.2 * r) + r * 2.1, d = Array.from({ length: 9 }, (_, i) => `${i ? "L" : "M"}${(i * 150 - 60 + 60 * Math.sin(ph) * (r % 2 ? 1 : -1)).toFixed(1)},${(yy + 7 * Math.sin(ph * 1.7 + i * 1.3)).toFixed(1)}`).join(""); rip += `<path d="${d}" fill="none" stroke="${M.waterPale}" stroke-width="${3 + (r % 3)}" stroke-linecap="round" stroke-linejoin="round" opacity="${(0.5 - 0.04 * r).toFixed(2)}"/>`; }
  const gid = LU.uid("w20");
  const bump = xs.map((X, i) => `${i ? "L" : "M"}${X.toFixed(1)},${(y + 8 + wob(i) - 4 - 6 * Math.abs(Math.sin(i * 2.3 + 3 * t))).toFixed(1)}`).join("");
  return `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${water}"/><stop offset="1" stop-color="${lo}"/></linearGradient><path d="${edge}L1080,2000L0,2000Z" fill="url(#${gid})" opacity=".97"/>${rip}`
    + `<path d="${edge}" fill="none" stroke="${M.foam}" stroke-width="10" stroke-linejoin="round" opacity=".9"/><path d="${bump}" fill="none" stroke="${M.foam}" stroke-width="5" stroke-linejoin="round" opacity=".7"/>`;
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

// 20B flight: Papa drives off with ONE leg (straight behind), the other knee bent; the boy trails ~5 f behind on the same arc (boyAt), both knees bent, feet after; the tilt grows 10 deg more (25 deg over the flight)
function bendLeg(st, S, f) { const p = st.pose, F = p.feet[S], r = p.root, b = F.ball; F.ball = [b[0], r[1] + (b[1] - r[1]) * f, r[2] + (b[2] - r[2]) * f]; }
function flightFix(TP, a) {
  const air = 1 - sm(clamp((a - 0.85) / 0.15)), d = 10 * sm(a) * air;
  for (const st of [TP.papa, TP.boy]) st.pose.pitch += d;
  const o = (S) => (S === "L" ? "R" : "L"); void o;
  bendLeg(TP.papa, TP.papa.far, 1 - 0.3 * air); for (const S of ["L", "R"]) bendLeg(TP.boy, S, 1 - 0.28 * air * (S === TP.boy.near ? 1 : 0.8));
}

// ============================================================ SHOT 20B  47.80-48.90 F-LEAP (RIM): the thrown pair in the air, landing splash from 48.70
function shot20B(t, x) {
  const u = x.u, s = clamp((t - 47.8) / 0.9), TP = BM.thrownPair(Ap, Ab, t - 47.8, { k: 96, from: [560, 700], to: [520, 1250], air: 0.9, hop: 1.1, face: 1, exprPapa: "scream", exprBoy: "fear", boyAt: [-0.7, 0.1] });
  flightFix(TP, ramp(t, 47.8, 48.7));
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
// the pull timeline of 21 (u = seconds in the shot): ph = the lyingPair clock. Landing 0-0.30 (the chest drops, hand 2 digs in at 0.12, hand 1 at 0.30: ~6 f apart), the weight settles 5 f, then the ring pulls: pull 2 (0.47), pull 3 (1.07), then the slide back once (1.87-2.2)
const LAND = [[0, 0.35], [0.12, 0.6], [0.17, 0.62], [0.2, 1.0], [0.3, 1.4]];
function claw21(u) {
  const k = 138, X0 = 498, Y0 = 1230, pk = 0.3 * k;
  let ph, n = 0, o = { slip: 0, slipAt: 9 };
  if (u < 0.3) { let i = 1; while (u > LAND[i][0]) i++; const [a, b] = [LAND[i - 1], LAND[i]]; ph = lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0])); }
  else if (u < 0.47) ph = 1.4;
  else if (u < 1.07) { n = 1; ph = 0.08 + (u - 0.47) / 0.6 * 1.32; }
  else if (u < 1.67) { n = 2; ph = 0.08 + (u - 1.07) / 0.6 * 1.32; }
  else { n = 2; ph = 1.4 + (u - 1.67); o = { slip: 30, slipAt: 1.6 }; }
  const drop = -30 * Math.exp(-u * 9) * (u < 0.3 ? 1 : 0.4), bob = u < 0.47 ? 0 : 0;   // the chest drops onto the sand and settles
  return BM.lyingPair(Ap, Ab, ph, { k, kBoy: k, x: X0 + n * pk, y: Y0 + drop + bob, face: 1, gap: 180, exprPapa: "fear", exprBoy: "fear", ...o });
}
function shot21(t, x) {
  const u = x.u, LY = claw21(u), SHIFT = -260, dy = 520 * sm(ramp(u, 0.5, 1.0)) + 140 * sm(ramp(u, 1.7, 2.4)), YW = 1640;
  let lampRef = null;
  const dig = (person, pose, at, st) => BM.drawClaw(person, st) + BM.digs(st);
  const wl = (X) => YW + 9 * Math.sin(5 * t + X * 0.02) + 6 * Math.sin(9 * t + X * 0.045);
  const light = { get lamp() { return lampRef; } };
  return sceneFlat(x, t, {
    shake: lerp(9, 3, clamp(u / 2.4)), order: ["papa", "boy"],
    // the boat is drawn BEFORE the bodies (lusca.back), 260 px further left, and sinks straight down behind a waterline of its own: bow and lantern last, at the end only the light going under
    lusca: (c) => {
      const B = makeBoat(c.cam, x.pose, t, { light: x.lantern }), q = B.at("lantern"), ly = q.y + dy, under = ramp(ly, YW - 70, YW + 40), id = LU.uid("sk21");
      lampRef = x.lantern > 0.05 ? { x: q.x + SHIFT, y: ly, strength: clamp(0.9 * x.lantern * (1 - under)) } : null;
      c.glow = B.glow; c.glowK = 1 - under;
      const pts = Array.from({ length: 29 }, (_, i) => `${i ? "L" : "M"}${(-100 + i * 50).toFixed(0)},${wl(-100 + i * 50).toFixed(1)}`).join("");
      const edge = Array.from({ length: 11 }, (_, i) => { const X = -100 + i * 60; return `${i ? "L" : "M"}${X},${(wl(X) - 3 - 8 * Math.abs(Math.sin(i * 2.7 + 4 * t))).toFixed(1)}`; }).join("");
      let rip = ""; for (let r = 0; r < 7; r++) { const yy = YW + 14 + r * 40, ph = t * (1.2 + 0.2 * r) + r * 2.3, d = Array.from({ length: 5 }, (_, i) => `${i ? "L" : "M"}${(i * 130 - 100 + 40 * Math.sin(ph)).toFixed(1)},${(yy + 6 * Math.sin(ph * 1.6 + i * 1.4)).toFixed(1)}`).join(""); rip += `<path d="${d}" fill="none" stroke="${M.waterPale}" stroke-width="3" stroke-linecap="round" opacity="${(0.5 - 0.05 * r).toFixed(2)}"/>`; }
      const hull = `<clipPath id="${id}"><path d="${pts}L1300,-100L-100,-100Z"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${SHIFT} ${dy.toFixed(1)})">${B.back}${B.inside}${B.front}</g></g>`;
      const pat = Array.from({ length: 11 }, (_, i) => `${i ? "L" : "M"}${-100 + i * 60},${wl(-100 + i * 60).toFixed(1)}`).join(""), sea = `<path d="${pat}Q560,${YW + 40} 520,2100L-100,2100Z" fill="${LU.mix(M.waterMid, M.waterFar, 0.55)}" opacity=".96"/>${rip}<path d="${edge}" fill="none" stroke="${M.foam}" stroke-width="8" stroke-linejoin="round" opacity=".85"/>`;
      return { back: hull + sea };
    },
    papa: { person: P.papa, state: () => LY.papa, drawn: dig, mode: "dry", light },
    boy: { person: P.boy, state: () => LY.boy, drawn: dig, mode: "dry", light },
    extra: (c) => ({ front: runoff(t), light: c.glow ? `<g transform="translate(${SHIFT} ${dy.toFixed(1)})" opacity="${c.glowK.toFixed(2)}">${c.glow}</g>` : "" }),
    rope: (c, A, Pp) => { const a = wristLoop(A.person, A.pose, A.at, "R"), b = wristLoop(Pp.person, Pp.pose, Pp.at, "L"); return { back: a.back + b.back, front: ropeSvg([a.start, [(a.start[0] + b.start[0]) / 2, Math.max(a.start[1], b.start[1]) + 14], b.start], "slack", t, { k: 120, sway: 0.5, sag: 0 }) + a.front + b.front }; },
  });
}

export const shots = [
  { shot: 20, draw: (t, x) => (x.fr === "B" ? shot20B(t, x) : shot20A(t, x)) },
  { shot: 21, draw: (t, x) => shot21(t, x) },
];
