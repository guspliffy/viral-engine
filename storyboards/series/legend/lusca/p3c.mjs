// The Lusca, slice p3c: shot 29 (A F-KNEEL / B F-EYES: Papa kneels to him, "Then it's holding you, too.", the knife comes out), 30 (F-CUT: the water runs, the rope is cut, the boy clings),
// 31 (F-FINGERS3: the boy's fist round Papa's fingers, opened one finger at a time, then Papa is gone).
// All three: the boy LEFT, Papa RIGHT at HOLD, the Lusca's arm holds Papa's ankle all the time (ankleGrip, one continuous clock t - 62.1 from shot 28). The knife is Papa's RIGHT hand's (holdProp), drawn in extra.front.
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as LP from "../../../../tools/svg2d/lib/legend-lusca-plan.mjs";
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
import { knife } from "../../../../tools/svg2d/lib/legend-lusca-boat.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import * as BM from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
import { solve, mv, Ry } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { rope as ropeSvg, wristLoop } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
const { clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, TAU = 2 * Math.PI;
const BOY = preset("boy-fisher", { owner: "boy" }), PAPA = preset("papa-fisher", { owner: "papa" });
const aB = (d) => actor(BOY, { dir: d }), aP = (d) => actor(PAPA, { dir: d });
const who = (person, f) => ({ person, state: f });
const H = LP.PLACES.HOLD;
const toHH = (at, p) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
let CUR = null, KIT = null;   // ctx + kit of the frame being drawn (the live() wrappers are built once outside draw)
const T29 = 67.1, T30 = 70.8, T31 = 73.1;
const KNIFE_OUT = 70.15, KNIFE_FREE = 70.4, KNIFE_DROP = 72.2, CUT = 71.45;   // fingers on the handle at the belt | the blade clears the sheath | it falls | the line parts

// ---- the pieces both shots share
// geometry of the frame: feet, k, and where Papa and the boy stand (x offsets in k, from the HOLD point); the boy stands braced, Papa kneels on the near knee
const GEO = { A: { pa: -0.4, boy: -1.9, hy: 2.35 }, B: { pa: -0.5, boy: -2.55, hy: 2.55 }, C: { pa: -0.6, boy: -2.95, hy: 1.8 } };
const geo = (c, key) => { const [px, py] = c.feet(H), k = c.k([...H, 0]), g = GEO[key]; return { px, py, k, x: px + g.pa * k, bx: px + g.boy * k, hand: (tt) => [px + (g.pa - 1.0) * k, py - g.hy * k] }; };
const rawKnee = (c, u, key, tPapa, o = {}) => {   // Papa's raw state at shot-local u (kneelTo; the left hand is held by the boy)
  const g = geo(c, key), s = BM.kneelTo(aP(-1), Math.max(0, u), { k: g.k, x: g.x, y: g.py, yaw: -35, hand: () => g.hand(u), expr: "calm", dur: 1.4, t0: o.t0 ?? 0 });
  return s;
};
// the ankle arm: the same clock in all three shots (continues shot 28's u + 3 at 65.1)
function ankleArm(c, t, pull) {
  const [px, py] = c.feet(H), k = c.k([...H, 0]), seg = c.ankle("papa", [px, py]);
  const g = K.ankleGrip(t - 62.1, { seg, path: c.armPath(seg.a, { k: 1.12 * k }), k: 1.12 * k, shadow: true, seed: 5, t0: -2, pull, owner: "lusca.ankle", trace: "none" });
  const L = c.ankleLayers(g, seg.a, 1.3 * k); return { mid: L.mid, over: L.over };
}
// THE KNIFE, one clock over 29 + 30. 70.15-70.40 it slides out of the sheath (the figure's own beltKnife layer, pose.knife 1 -> 0, the fist rides on the handle); from 70.40 it is drawn from the right hand's own grip
// and the closed fist is drawn over the handle, in front of everything. World angle (0 = blade up, clockwise): 180 blade down out of the sheath, 220 held up by the rope, 262 -> 333 laid on the line from below, 190 hanging.
const outU = (t) => sm((t - KNIFE_OUT) / (KNIFE_FREE - KNIFE_OUT));
const hilt = (at, pl) => [at.x + 0.487 * at.k, at.y - (1.991 + pl) * at.k];   // px: the middle of the handle, pl hh out of the sheath (beltKnife's own numbers, kneeling)
const knifeRot = (t) => (t < T30 ? 180 + 40 * sm((t - KNIFE_FREE) / 0.25) : 262 + 71 * sm((t - 71.07) / 0.17) - 143 * sm((t - 71.5) / 0.4));
function knifeSvg(c, t, pa) {
  if (t < KNIFE_FREE || !pa) return "";
  const k = pa.at.k, hp = holdProp(PAPA, { ...pa.pose, wet: 0 }, pa.at, "R", { ...knife(k / 25.5), rot0: KROT }), g = (x, y, r) => knife(k / 25.5).draw(x, y, r), rot = knifeRot(t);
  if (t < KNIFE_DROP) return g(hp.x, hp.y, rot) + BM.fists(PAPA, pa, ["R"]);
  const d = t - KNIFE_DROP, fall = 2400 * d * d, spin = 70 * d;
  return d > 0.9 ? "" : g(hp.x + 30 * d, hp.y + fall, rot + spin);
}
// Papa's right hand at px `goal` with the elbow kept on ONE side of the shoulder-wrist line (side +1 = to the right of it on the screen, -1 = to the left): reachTo picks the side anew every frame and the arm snapped over. Change the side only while the arm hangs straight (the arcs below pass that point)
const via = (a, m, b, u) => [0, 1].map((i) => { const c = 2 * m[i] - 0.5 * (a[i] + b[i]); return lerp(lerp(a[i], c, u), lerp(c, b[i], u), u); });   // the arc a -> b that passes m at u 0.5
function rightAt(s, goal, side) {
  const P = PAPA.fig.P, at = s.at, Y = at.yaw, h0 = s.pose.hands.R, sh = mv(Ry(Y), solve(s.pose, P).J.shoulderR); let w = mv(Ry(Y), h0.at), out = s;
  const log = globalThis.__PROPLOG; globalThis.__PROPLOG = undefined;
  for (let i = 0; i < 9; i++) {
    const dx = w[0] - sh[0], dy = w[1] - sh[1], l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (nx < 0) { nx = -nx; ny = -ny; }
    out = { ...s, pose: { ...s.pose, hands: { ...s.pose.hands, R: { ...h0, at: mv(Ry(-Y), w), elbow: mv(Ry(-Y), [(w[0] + sh[0]) / 2 + nx * 0.5 * side, (w[1] + sh[1]) / 2 + ny * 0.5 * side, (w[2] + sh[2]) / 2]) } } } };
    const g = holdProp(PAPA, { ...out.pose, wet: 0 }, at, "R", { id: "probe", grip: [0, 0] }), e = [(goal[0] - g.x) / at.k, (g.y - goal[1]) / at.k];
    if (Math.hypot(e[0], e[1]) < 0.003 || i === 8) break;
    w = [w[0] + 0.7 * e[0], w[1] + 0.7 * e[1], w[2]]; const d = w.map((v, j) => v - sh[j]), L = Math.hypot(...d), cap = 0.992 * (P.ua + P.fa); if (L > cap) w = d.map((v, j) => sh[j] + v * cap / L);
  }
  globalThis.__PROPLOG = log; return out;
}
const KROT = 240;   // (the log's angle: turn: true, the grip turns with the hand)

// ================================================================================================ shot 29 (67.10-70.80)
// kneel 67.10-68.50 (arm held all the way); 68.50 eyes on the small hands; 68.70 "Then it's holding you, too." ("you" 69.6 to his eyes); 69.75 the boy shakes his head once; 70.15 eyes to the rope;
// 70.20-70.60 the right hand comes up with the knife; 70.60 the boy sees it
const papa29raw = (c, u, key) => {
  const t = T29 + u, s = rawKnee(c, u, key);
  const g = geo(c, key), at = s.at, grab = t > 69.6;
  const look = sm((t - 68.5) / 0.15) * (1 - sm((t - 69.5) / 0.2)) * 0.6 + sm((t - 70.1) / 0.1) * 0.6;
  const talk = Math.min(1, 1.6 * KIT.talk("L16", t)), grief = t < 68.5 ? "fear" : "tearful";   // Jonny, 22 Dec: the line is desperate, so is the face
  s.pose = { ...s.pose, expr: { state: grief, cry: true, talk, look: -look }, knife: 1 - outU(t), ...(t > 69.86 ? { farArm: "front" } : {}) };
  const nod = -3 * sm((t - 69.5) / 0.25);   // (the kneel's own tilt is already at the head/neck limit: only eyes go down, the head lifts a little to his eyes at 'you')
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + nod };
  s.pose.breath = clamp(0.4 + 0.4 * Math.sin(TAU * t / 2.1));
  // the right hand: off the thigh, down to a straight arm and up to the handle at the belt (69.60-70.12), straight up with the knife until the blade is out and over the water (70.40), then held up by the rope (70.65)
  const nn = sm((t - 69.6) / 0.52), goal = (T) => { const h = hilt(at, outU(T)), m = sm((T - KNIFE_FREE) / 0.25), g = via([at.x - 0.329 * at.k, at.y - 1.895 * at.k], [at.x + 0.12 * at.k, at.y - 1.03 * at.k], h, nn); return [lerp(g[0], 880, m), lerp(g[1], 1222, m)]; }, tgt = (tt) => toHH(at, goal(T29 + tt));
  const r = grab ? { ...s, ...reachTo(aP(-1), { ...s, Y: s.Y ?? s.yaw }, "R", tgt, { t: u, t0: 69.6 - T29, ramp: 0.01, step: false, lean: 0, pose: "hold", reach: 0.97 }) } : s;
  return grab ? rightAt(r, goal(t), nn < 0.5 ? 1 : -1) : r;
};
let KEY29 = "A";
const papa29 = live(PAPA, (u) => papa29raw(CUR, u, KEY29), { seed: 3, amount: 0.5, pin: ["L", "R"] });
const boy29 = live(BOY, (u) => {
  const c = CUR, g = geo(c, KEY29), t = T29 + u, pa = rawKnee(c, u, KEY29);
  const lean = 0.3 + 0.7 * (1 - sm((u - 0.15) / 0.9));   // he stops pulling and stands braced
  const s = BM.pullArm(aB(1), Math.max(0, u) + 0.05, { k: g.k * 1.01, x: g.bx, y: g.py + 0.05 * g.k, yaw: 60, grab: () => pa.forearm.at(0.72), grab2: () => pa.forearm.at(0.98), lean, slip: 0, slipAt: 99, from: 0.05, step: false });
  const see = sm((t - 70.55) / 0.15), shake = Math.sin(TAU * (t - 69.75) / 0.5) * (t > 69.75 && t < 70.25 ? 1 : 0);
  s.pose = { ...s.pose, expr: { state: see > 0.5 ? "fear" : "tearful", look: -0.5 * (1 - see) + 0.5 * see }, breath: clamp(0.5 + 0.5 * Math.sin(TAU * t / 0.8)) };
  s.pose.head = { ...(s.pose.head ?? {}), yaw: (s.pose.head?.yaw ?? 0) + 14 * shake + 10 * see, nod: (s.pose.head?.nod ?? 0) + 6 * see };
  return s;
}, { seed: 7, amount: 0.5, pin: ["L", "R"], listen: [{ at: 68.65 - T29, to: 70.13 - T29, toward: 60, beats: [69.6 - T29] }] });
function shot29(t, x) {
  const u = t - x.t0; KIT = x; KEY29 = x.fr === "B" ? "B" : "A";
  return scene(x, t, {
    boy: who(BOY, (c) => { CUR = c; return boy29(u); }),
    papa: who(PAPA, (c) => { CUR = c; return papa29(u); }),
    lusca: (c) => ankleArm(c, t, 0.3),
    extra: (c) => ({ front: knifeSvg(c, t, c.pic.papa) }),
  });
}

// ================================================================================================ shot 30 (70.80-73.10)
// 70.90 breath in (the kit's water sinks and runs); 71.10 Papa pulled back 6 deg; 71.30-71.42 one pull of the knife, the rope parts at 71.40 (the board's rope: the stub on his loop, the long end on Papa's wrist);
// 71.60 "No!"; 71.75-72.10 both hands round Papa's left hand; 72.20 the knife is dropped; 72.33 "Don't let go!"
const BLADE = [0.454, 0.891], NICK = [432, 1160], HELD = [690, 1320], FIST = [NICK[0] + 145 * BLADE[0], NICK[1] + 145 * BLADE[1]];   // px: the blade's direction (toward the fist), the spot on the line, the fist before / at the line
const stroke = (t) => { const K = [[71.30, 0], [71.367, 40], [71.40, 6], [CUT, 46]]; if (t <= K[0][0]) return 0; for (let i = 1; i < 4; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return 46; };
// a rope that lies on the water and runs away from us: tapered from w0 to w1, broken by foam, the last part fades into the black of the hole. pts = screen px, f = how much of it is out already
function farRope(pts, f, w0, w1, t, fadeY) {
  const P = [], g = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))], n = (v) => v.toFixed(1);
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 14; j++) { const u = j / 14, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); P.push([0, 1].map((m) => b[m] + 0.5 * u * (c[m] - a[m] + u * (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m] + u * (3 * (b[m] - c[m]) + d[m] - a[m]))))); }
  const N = Math.max(3, Math.round((P.length - 1) * f)), Q = P.slice(0, N + 1).map((q, i) => { const e = i / P.length; return [q[0] + 5 * (1 - e) * Math.min(1, i / 14) * Math.sin(3.1 * t + i * 0.35), q[1] + 2.5 * (1 - e) * Math.min(1, i / 14) * Math.sin(4.3 * t + i * 0.5)]; });
  const wid = (i) => lerp(w0, w1, i / P.length), nor = Q.map((q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
  const strip = (x, dy, fill, op = 1) => `<path d="M${[...Q.map((q, i) => [q[0] + nor[i][0] * (wid(i) / 2 + x), q[1] + nor[i][1] * (wid(i) / 2 + x) + dy * wid(i)]), ...Q.map((q, i) => [q[0] - nor[i][0] * (wid(i) / 2 + x), q[1] - nor[i][1] * (wid(i) / 2 + x) + dy * wid(i)]).reverse()].map((q) => n(q[0]) + "," + n(q[1])).join("L")}Z" fill="${fill}" opacity="${op}"/>`;
  let s = strip(1, 0.7, "#0c1440", 0.45) + strip(1.4, 0, LU.mix(LU.E.ropeD, LU.INK, 0.45)) + strip(0, 0, LU.E.rope);
  for (let i = 1; i < Q.length; i++) { const h = wid(i) * 0.45, v = nor[i]; s += `<path d="M${n(Q[i][0] + v[0] * h - v[1] * h * 0.5)},${n(Q[i][1] + v[1] * h + v[0] * h * 0.5)}L${n(Q[i][0] - v[0] * h + v[1] * h * 0.5)},${n(Q[i][1] - v[1] * h - v[0] * h * 0.5)}" stroke="${LU.E.ropeD}" stroke-width="${n(Math.max(0.8, wid(i) * 0.17))}"/>`; }
  for (let i = 6; i < Q.length - 4; i += 7) { const w = wid(i) * 3, y = Q[i][1] + wid(i) * 0.55, x = Q[i][0] + 4 * Math.sin(2 * t + i); s += `<path d="M${n(x - w)},${n(y)}q${n(w)},${n(-wid(i) * 0.5)} ${n(2 * w)},0" stroke="${LU.M.foam}" stroke-width="${n(Math.max(1.4, wid(i) * 0.28))}" fill="none" stroke-linecap="round" opacity=".85"/>`; }   // the water washes over it
  const id = LU.uid("fr");
  return `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${n(fadeY + 10)}" x2="0" y2="${n(fadeY - 75)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="2400"><rect x="-200" y="-200" width="1500" height="2400" fill="url(#${id}g)"/></mask></defs><g mask="url(#${id})">${s}</g>`;
}
// the rope of shot 30: slack, stretched over the blade by 71.30, parted AT the blade (CUT): the short end stays on the boy's wrist, the long end jumps back to Papa's wrist, falls on the water and is drawn away into the hole
// -> { back (the end on the water), loops (on both wrists), line (over the hands: it goes to extra.front, under the knife) }
function rope30(c, t, A, P) {
  const a = wristLoop(BOY, A.pose, A.at, "R"), b = wristLoop(PAPA, P.pose, P.at, "L"), k = P.at.k, w = 0.075 * k, st = stroke(t), q = [NICK[0] + 0.25 * st * BLADE[0], NICK[1] + 0.25 * st * BLADE[1]];
  let back = a.back + b.back, front = "";
  if (t < CUT) {
    const tight = sm((t - 71.1) / 0.16), L1 = Math.hypot(q[0] - a.start[0], q[1] - a.start[1]), L2 = Math.hypot(b.start[0] - q[0], b.start[1] - q[1]), sag = 0.22 * Math.hypot(b.start[0] - a.start[0], b.start[1] - a.start[1]);
    const pts = Array.from({ length: 25 }, (_, i) => { const u = i / 24, d = u * (L1 + L2), v = d < L1 ? [lerp(a.start[0], q[0], d / L1), lerp(a.start[1], q[1], d / L1)] : [lerp(q[0], b.start[0], (d - L1) / L2), lerp(q[1], b.start[1], (d - L1) / L2)]; return [lerp(lerp(a.start[0], b.start[0], u), v[0], tight), lerp(lerp(a.start[1], b.start[1], u) + sag * 4 * u * (1 - u), v[1], tight)]; });
    front += ropeSvg(pts, "slack", t, { k, w, sway: 0 });
  } else {
    const d = t - CUT, sw = 0.32 - 0.9 * Math.exp(-5 * d) * Math.sin(16 * d), len = 0.33 * k;
    front += ropeSvg([a.start, [a.start[0] + Math.sin(sw) * len, a.start[1] + Math.cos(sw) * len]], "cutEnd", t, { k, w, seed: 5 });
    const jump = 1 - (1 - clamp(d / 0.15)) ** 2, B = b.start;
    if (d < 0.17) { const e = [lerp(q[0], B[0] - 50, jump), lerp(q[1], B[1] + 92, jump) - 40 * Math.sin(Math.PI * jump)], m = [lerp(e[0], B[0], 0.5) - 10 * jump, lerp(e[1], B[1], 0.5) + 60 * Math.sin(Math.PI * jump)]; front += ropeSvg([B, m, e], "slack", t, { k, w, sway: 0 }); }
    else {   // the end drops on the water beside his knee (a ring) and the current draws it away over the surface, thinner and thinner, toward the hole: the last bit passes behind his sleeve, so no end stands in the open
      const ey = c.pt([LP.HOLE.r + 20, 0, 0])[1] + 45, dn = sm((d - 0.17) / 0.13), W = [528, c.S.wl(528) - 22], e = [lerp(B[0] - 50, W[0], dn), lerp(B[1] + 92, W[1], dn)], run = sm((d - 0.28) / 0.45), F = LU.M.foam;
      front += ropeSvg([B, [lerp(B[0], e[0], 0.42) - 4, lerp(B[1], e[1], 0.62)], e], "slack", t, { k, w, sway: 0 });
      if (dn > 0.95) front += [1, 1.7].map((r, i) => `<ellipse cx="${W[0]}" cy="${(W[1] + 3).toFixed(1)}" rx="${(26 * r * (1 + 0.06 * Math.sin(5 * t + i))).toFixed(1)}" ry="${(7 * r).toFixed(1)}" fill="none" stroke="${F}" stroke-width="${3 - i}" opacity="${0.9 - 0.35 * i}"/>`).join("");
      if (run > 0) back += `<g opacity="${(0.42 * run).toFixed(2)}">${ropeSvg([W, [W[0] + 14 + 6 * Math.sin(2.1 * t), W[1] + 70], [W[0] + 52 + 14 * Math.sin(1.7 * t), W[1] + 150]], "slack", t, { k, w: w * 0.9, sway: 0 })}</g>`;   // the rest of it hangs under water, dim
    }
  }
  return { back, line: front, loops: a.front + b.front };
}
const papa30raw = (c, u) => {
  const t = T30 + u, s = rawKnee(c, 9, "C"), g = geo(c, "C"), at = s.at;
  s.pose = { ...s.pose, knife: 0, farArm: "front" };
  const back = sm((t - 71.1) / 0.25);
  s.pose.pitch = (s.pose.pitch ?? 0) - 6 * back;
  const toBoy = sm((t - 71.55) / 0.3);
  s.pose.expr = { state: "tender", look: -0.6 * toBoy };
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) };
  s.pose.breath = clamp(0.4 + 0.4 * Math.sin(TAU * t / 1.4));
  // the right fist: held up at HELD; 71.07-71.24 (5 f) in an arc under the wrists to the line; two short strokes along the blade 71.30 / 71.40; the line parts at 71.45; then it hangs at his knee and opens at 72.2
  const lay = sm((t - 71.07) / 0.17), away = sm((t - 71.5) / 0.4), st = stroke(t);
  const p1 = via(HELD, [592, 1412], FIST, lay).map((v, i) => v + BLADE[i] * st), p2 = via([FIST[0] + 46 * BLADE[0], FIST[1] + 46 * BLADE[1]], [650, 1414], [760, 1300], away);
  const goal = t < 71.5 ? p1 : p2, tgt = () => toHH(at, goal);   // (both arcs go through the straight arm: the elbow changes its side there)
  return rightAt({ ...s, ...reachTo(aP(-1), { ...s, Y: s.Y ?? s.yaw }, "R", tgt, { t: u, t0: -5, t1: 1e9, ramp: 0.05, step: false, lean: 0, pose: t < KNIFE_DROP ? "hold" : "open", reach: 0.97 }) }, goal, lay < 0.5 || away > 0.5 ? -1 : 1);
};
const papa30 = live(PAPA, (u) => papa30raw(CUR, u), { seed: 3, amount: 0.4, pin: ["L", "R"] });
const boy30 = live(BOY, (u) => {
  const c = CUR, g = geo(c, "C"), t = T30 + u, pa = rawKnee(c, 9, "C");
  const hug = sm((t - 71.75) / 0.35);
  const s = BM.pullArm(aB(1), 9, { k: g.k * 1.01, x: g.bx, y: g.py + 0.05 * g.k, yaw: 60, grab: () => pa.forearm.at(lerp(0.72, 0.93, hug)), grab2: () => pa.forearm.at(lerp(0.98, 1.0, hug)), lean: 0.8 + 0.2 * hug, slip: 0, slipAt: 99, from: 0.05, step: false });
  const no = clamp(KIT.talk("L17", t)), toPapa = sm((t - 72.3) / 0.2);
  s.pose = { ...s.pose, expr: { state: t > 71.5 ? "scream" : "fear", talk: no, look: 0.4 }, breath: clamp(0.6 + 0.4 * Math.sin(TAU * t / 0.6)) };
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 8 * toPapa - 6 * sm((t - 71.5) / 0.1) * (1 - toPapa), yaw: (s.pose.head?.yaw ?? 0) + 6 * toPapa };
  return s;
}, { seed: 7, amount: 0.5, pin: ["L", "R"], listen: [{ at: 71.4 - T30, to: 71.55 - T30, toward: 60, beats: [] }] });
function shot30(t, x) {
  const u = t - x.t0; KIT = x;
  return scene(x, t, {
    shake: 3 + 4 * sm(u / 2.3),
    boy: who(BOY, (c) => { CUR = c; return boy30(u); }),
    papa: who(PAPA, (c) => { CUR = c; return papa30(u); }),
    rope: (c, A, P) => { const r = rope30(c, t, A, P); return { back: r.back, front: r.loops }; },
    lusca: (c) => ankleArm(c, t, 0.3),
    extra: (c) => ({ front: rope30(c, t, c.pic.boy, c.pic.papa).line + knifeSvg(c, t, c.pic.papa) }),
  });
}

// ================================================================================================ shot 31 (73.10-75.70)
// ONE hand drawing for all three hands (hand31): the back of a hand, four fingers + thumb; Papa's = the boy's x 1.33. The boy's fist (LEFT) holds Papa's left fingers; Papa's right hand pinches his fingertips and lifts
// 73.70 the first, 74.15 the second, 74.60 the third with the little one (6 f each, half curled still). 75.00 Papa's hands slide out to the right in 5 f, loop and rope after them (75.05-75.25). The boy's hand keeps its place and
// its palm angle: the freed fingers uncurl in one slow move (75.05-75.45), then the empty hand trembles.
const SLIDE = 780, S31 = 1.08, P31 = S31 * 1.33;
const FG = [{ x: 222, y: -88, w: 60, L: 172 }, { x: 234, y: -29, w: 62, L: 190 }, { x: 230, y: 30, w: 59, L: 176 }, { x: 214, y: 85, w: 51, L: 138 }], TH = { x: 74, y: -66, w: 62, L: 176 };
const n1 = (v) => v.toFixed(1), fLen = (g, c) => g.L * (1 - 0.56 * c);   // a curled finger is seen shortened: only its first bone
const tipOf = (h, i, f = 1) => { const g = FG[i], a = h.fan[i] * Math.PI / 180, l = fLen(g, h.curl[i]) * f, x = (g.x + Math.cos(a) * l) * h.S, y = (g.y + Math.sin(a) * l) * h.S * h.m, r = h.ang * Math.PI / 180; return [h.at[0] + x * Math.cos(r) - y * Math.sin(r), h.at[1] + x * Math.sin(r) + y * Math.cos(r)]; };
// h = { at (the wrist px), ang (deg, 0 = the fingers point right), m +1 | -1 (thumb on the upper side before turning | mirrored), S, skin, shade, curl [4] 0..1, fan [4] deg, thumb { a deg, l 0..1 } }
function hand31(h) {
  const { S, m, skin, shade } = h, ink = LU.INK, p = (x, y) => `${n1(x * S)},${n1(y * S * m)}`;
  const digit = (g, a, len, crease, nail) => {
    const w = g.w, r = w / 2, e = len - r * 0.92, rt = `rotate(${n1(a * m)} ${p(g.x, g.y)})`, q = (x, y) => p(g.x + x, g.y + y);
    let s = `<g transform="${rt}"><path d="M${q(-26, -r)}L${q(e * 0.5, -r * 0.98)}L${q(e, -r * 0.88)}C${q(e + r * 1.12, -r * 0.84)} ${q(e + r * 1.12, r * 0.84)} ${q(e, r * 0.88)}L${q(e * 0.5, r * 0.98)}L${q(-26, r)}Z" fill="${skin}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<path d="M${q(4, r * 0.62)}L${q(e, r * 0.5)}" stroke="${shade}" stroke-width="${n1(w * 0.24 * S)}" stroke-linecap="round" opacity=".55"/>`;
    for (const u of crease) s += `<path d="M${q(len * u, -r * 0.55)}q${p(6, r * 0.5)} ${p(0, r)}M${q(len * u + 9, -r * 0.4)}q${p(5, r * 0.36)} ${p(0, r * 0.72)}" stroke="${shade}" stroke-width="3" stroke-linecap="round" fill="none" opacity=".85"/>`;
    if (nail > 0.02) s += `<path d="M${q(len - 34, -r * 0.42)}L${q(len - 15, -r * 0.4)}Q${q(len - 6, 0)} ${q(len - 15, r * 0.4)}L${q(len - 34, r * 0.42)}Q${q(len - 40, 0)} ${q(len - 34, -r * 0.42)}Z" fill="${LU.mix(skin, "#ffe6d8", 0.4)}" stroke="${shade}" stroke-width="2.5" opacity="${n1(nail)}"/>`;
    return s + "</g>";
  };
  const root = (g, a) => `<g transform="rotate(${n1(a * m)} ${p(g.x, g.y)})"><path d="M${p(g.x - 30, g.y)}L${p(g.x + 2, g.y)}" stroke="${skin}" stroke-width="${n1((g.w - 9) * S)}" stroke-linecap="butt"/></g>`;
  let s = `<g transform="translate(${n1(h.at[0])} ${n1(h.at[1])}) rotate(${n1(h.ang)})">`;
  for (const i of [3, 2, 1, 0]) s += digit(FG[i], h.fan[i], fLen(FG[i], h.curl[i]), h.curl[i] < 0.6 ? [0.42, 0.72] : [0.62], clamp(1.6 - 3 * h.curl[i]));
  s += `<path d="M${p(-70, -62)}L${p(0, -64)}C${p(70, -72)} ${p(110, -112)} ${p(170, -119)}C${p(215, -124)} ${p(238, -104)} ${p(242, -62)}C${p(254, -30)} ${p(254, 20)} ${p(246, 54)}C${p(242, 92)} ${p(226, 116)} ${p(188, 114)}C${p(120, 112)} ${p(70, 78)} ${p(0, 66)}L${p(-70, 62)}Z" fill="${skin}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`;
  s += `<path d="M${p(-60, 48)}L${p(4, 51)}C${p(70, 62)} ${p(120, 95)} ${p(186, 98)}" stroke="${shade}" stroke-width="${n1(17 * S)}" fill="none" stroke-linecap="round" opacity=".5"/>`;
  for (let i = 0; i < 4; i++) s += root(FG[i], h.fan[i]);
  for (let i = 0; i < 4; i++) s += `<path d="M${p(FG[i].x - 26, FG[i].y - 15)}q${p(17, 15)} ${p(0, 30)}" stroke="${shade}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".9"/>` + (i < 3 ? `<path d="M${p(FG[i].x + 4, (FG[i].y + FG[i + 1].y) / 2)}l${p(16, 0)}" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>` : "");
  s += digit(TH, h.thumb.a, TH.L * h.thumb.l, [0.62], 1) + `<g transform="rotate(${n1(h.thumb.a * m)} ${p(TH.x, TH.y)})"><path d="M${p(TH.x - 34, TH.y + 3)}L${p(TH.x + 12, TH.y + 3)}" stroke="${skin}" stroke-width="${n1((TH.w - 6) * S)}" stroke-linecap="round"/></g>`;
  return s + "</g>";
}
const cord31 = (d, w) => `<path d="${d}" stroke="${LU.INK}" stroke-width="${w + 7}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${LU.E.rope}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
function shot31(t, x) {
  const st = (a, b) => clamp((t - a) / (b - a)), M = LU.M, ink = LU.INK;
  const lift = [sm(st(73.70, 73.90)), sm(st(74.15, 74.35)), sm(st(74.60, 74.80)), sm(st(74.66, 74.86))], free = sm(st(75.05, 75.45)), shiver = sm(st(75.42, 75.5));
  const slide = SLIDE * sm(st(75.0, 75.17)), slLoop = SLIDE * 1.25 * sm(st(75.05, 75.25)), tr = (t < 73.55 ? 4 : t < 75.0 ? 1.6 : 0) * Math.sin(41 * t), shk = 5 * shiver * Math.sin(41 * t), sag = 6 * Math.sin(9 * t);
  const cB = BOY.colours, cP = PAPA.colours, skB = LU.mix(cB.skin, "#f0b890", 0.3), shB = LU.mix(cB.skinS, "#c98a60", 0.3), skP = LU.mix(cP.skin, "#241410", 0.2), shP = LU.mix(cP.skinS, "#241410", 0.2);
  const UP = [-40, -23, -7, 9], OPEN = [-25, -9, 5, 19];
  const boy = { at: [318 - tr + shk, 934], ang: -10, m: 1, S: S31, skin: skB, shade: shB, curl: lift.map((v) => lerp(1, 0.42, v) * (1 - free)), fan: lift.map((v, i) => lerp([-3, 0, 2, 4][i], lerp(UP[i], OPEN[i], free), v) + 2.2 * shiver * Math.sin(47 * t + i * 1.7)), thumb: { a: lerp(lerp(4, -30, lift[0]), -44, free) + 2 * shiver * Math.sin(43 * t), l: 1 } };
  const left = { at: [1004 + tr + slide, 892], ang: 180, m: -1, S: P31, skin: skP, shade: shP, curl: [0, 0, 0, 0], fan: [-2, 0, 1, 4], thumb: { a: -14, l: 0.95 } };
  // the right hand: its pinch (thumb + first finger) sits on the fingertip it lifts and travels to the next one in between
  const hop = [sm(st(73.92, 74.12)), sm(st(74.37, 74.57))], tp = [0, 1, 2].map((i) => tipOf(boy, i, 0.86)), pinch = [0, 1].map((a) => lerp(lerp(tp[0][a], tp[1][a], hop[0]), tp[2][a], hop[1]));
  const come = 1 - sm(st(73.57, 73.72)), off = 26 * (1 - sm(st(73.60, 73.73))) + 34 * (Math.sin(Math.PI * hop[0]) + Math.sin(Math.PI * hop[1])), ra = 170, rr = ra * Math.PI / 180, PN = [350 * P31, -108 * P31];
  const wr = [pinch[0] + off - (PN[0] * Math.cos(rr) - PN[1] * Math.sin(rr)) + slide + 320 * come, pinch[1] - off * 0.8 - (PN[0] * Math.sin(rr) + PN[1] * Math.cos(rr)) + 60 * come];
  const grip = clamp(1 - off / 26), right = { at: wr, ang: ra, m: 1, S: P31, skin: skP, shade: shP, curl: [0.18, 0.8, 0.95, 1], fan: [-3 + 6 * (1 - grip), 2, 4, 6], thumb: { a: -10 - 9 * (1 - grip), l: 1.5 } };
  const sleeve = (at, ang, S, col, colD) => `<g transform="translate(${n1(at[0])} ${n1(at[1])}) rotate(${n1(ang)})"><path d="M${n1(-60 * S)},${n1(-88 * S)}L${n1(-520 * S)},${n1(-120 * S)}L${n1(-520 * S)},${n1(120 * S)}L${n1(-60 * S)},${n1(88 * S)}Z" fill="${col}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><path d="M${n1(-62 * S)},${n1(-90 * S)}h${n1(20 * S)}v${n1(180 * S)}h${n1(-20 * S)}Z" fill="${colD}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/></g>`;
  const lx = 1004 + tr + slLoop, bx = 318 - tr + shk;
  let out = hand31(left) + sleeve(left.at, 180, P31, M.papaShirt, M.papaShirtD);
  out += [0, 1].map((i) => cord31(`M${n1(lx - 4 + i * 26)},${n1(794 + sag * 0.2)}q-28,98 0,196`, 15)).join("") + cord31(`M${n1(lx + 14)},986q30,110 50,${n1(220 + sag)}q14,120 70,260`, 16);
  out += hand31(boy) + sleeve(boy.at, -10, S31, M.boyShirt, M.boyShirtD);
  out += `<g transform="translate(${n1(bx)} 934) rotate(-10)">${[0, 1].map((i) => cord31(`M${-34 + i * 24},-70q24,70 0,142`, 15)).join("")}</g>` + cord31(`M${n1(bx - 10)},1010q-14,50 -22,${n1(96 + sag)}`, 15) + [0, 1, 2, 3].map((i) => `<path d="M${n1(bx - 37 + i * 4)},${n1(1108 + sag)}l${-12 + i * 8},28" stroke="${i % 2 ? LU.E.rope : LU.E.ropeD}" stroke-width="4" stroke-linecap="round"/>`).join("");
  out += sleeve(right.at, ra, P31, M.papaShirt, M.papaShirtD) + hand31(right);
  return scene(x, t, { rope: false, shake: t < 73.55 ? 4 : t < 75.0 ? 2 : 0, boy: null, papa: null, extra: { front: out } });
}

export const shots = [{ shot: 29, draw: shot29 }, { shot: 30, draw: shot30 }, { shot: 31, draw: shot31 }];
