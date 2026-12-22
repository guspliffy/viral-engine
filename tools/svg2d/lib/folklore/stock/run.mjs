// Folklore stock: running that looks right from every side (21 Dec 2026, Jonny: "check running from the back perspective and running in general").
// The old A.run was a side-view shuffle: steps 0.45 of a leg, and from the front or back both arms crossed the chest. Here the legs follow the joint angles
// of filmed runners (thigh 50 deg up to 22 behind, knee folding to 100 in the swing, the whole body off the floor between steps) and the arms are drawn in depth.
//
//   const R = runTo(A, from, 14, { style: "sprint" });          // a clip: starts from a stand (or any state), runs to lane spot x 14 (hh), brakes, stands
//   const R = runPast(person, { x0: -9, x1: 9, style: "run" }); // a clip that is already running when it starts and still runs when it ends (enter / leave the frame)
//   const R = runDeep(person, { from: 0, to: 14, away: true }); // away from the camera (seen from behind) or away: false toward it; the state has z (hh, + = nearer)
//     const s = R.at(t), at = road(s, { x: 540, y: 1500, k: 120, horizon: 760, cam: 20 });
//     drawLayered(person, s.pose, { ...at, yaw: s.yaw, on: "floor" })     // road() gives x, y, k and the floor tilt for that depth
//   heading (deg, runDeep / runPast): 90 screen right, -90 left, 0 to the camera, 180 away, 150 away + right ...
// o = { style: "jog" | "run" | "sprint" (default run; sprint = running for your life), expr (default "fear", jog "calm"),
//       lookBack: (t) -> 0..1 (the head turns over the shoulder), side "L" | "R", hands: "pump" | "skirt" (both hands hold the skirt up) | "reach" (arms out ahead) }
// clip.steps = [{ t, foot, x }] = the footfalls: put the step sounds and the dust there. Persons: child, woman, man, tall; the elder hurries (short steps, no flight).
// Planted feet never slide. Wrap in live() as every clip.
import { Ry, mv, torso, solve, add, sub, mul, unit, len, lerp, clamp, smooth, D2R } from "../../kit/skeleton.mjs";
import { blend } from "./poses.mjs";

const TAU = Math.PI * 2, ease = smooth, sdOf = (S) => (S === "L" ? 1 : -1), OTHER = { L: "R", R: "L" };
// i = how much of the full run (knee lift, hop, arms); v = leg lengths a second; T = cycle (s); st = part of the cycle a foot is down; lean deg; el elbow deg
const STYLE = {
  hurry:  { i: 0.3, v: 1.7, T: 0.76, st: 0.52, lean: 8, arm: [-6, 17], el: 72, reach: 0.4 },
  jog:    { i: 0.72, v: 3.0, T: 0.76, st: 0.4, lean: 7, arm: [-10, 27], el: 88, reach: 0.38 },
  run:    { i: 1, v: 3.9, T: 0.7, st: 0.34, lean: 10, arm: [-12, 36], el: 92, reach: 0.36 },
  sprint: { i: 1.22, v: 4.9, T: 0.6, st: 0.29, lean: 14, arm: [-10, 46], el: 90, reach: 0.34 },
};
const KIDS = { child: { T: 0.92, out: 1.35 }, woman: { T: 1, out: 1.1 }, man: { T: 1.04, out: 1 }, tall: { T: 1.1, out: 1 }, elder: { T: 1, out: 1 } };
// the swing between toe-off and the next strike: part of the swing, thigh (+ = forward), knee flexion; full run | low (first and last steps).
// The last two keys are measured from the strike's own angles, so the foot always comes down onto its spot and never reaches past it.
const SWING = [[0.2, -13, 64, -10, 40], [0.42, 15, 101, 6, 56], [0.63, 43, 97, 18, 48], [0.8, 19, 46, 6, 26], [0.93, 8, 11, 3, 8]];
// pelvis height over a half cycle (leg lengths over the ankle): lowest just after the strike, highest in the air
const HOP = [[0, 0.94], [0.12, 0.915], [0.34, 0.962], [0.425, 0.984], [0.5, 0.94]];

// smooth curve through [t, v] keys; m0 / m1 = the end slopes (default from the neighbours)
function curve(keys, t, m0, m1) {
  const N = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[N - 1][0]) return keys[N - 1][1];
  const sl = (i) => (i === 0 ? m0 ?? (keys[1][1] - keys[0][1]) / (keys[1][0] - keys[0][0]) : i === N - 1 ? m1 ?? (keys[N - 1][1] - keys[N - 2][1]) / (keys[N - 1][0] - keys[N - 2][0]) : (keys[i + 1][1] - keys[i - 1][1]) / (keys[i + 1][0] - keys[i - 1][0]));
  let i = 0; while (t > keys[i + 1][0]) i++;
  const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, a = u * u * (3 - 2 * u);
  return keys[i][1] * (1 - a) + keys[i + 1][1] * a + h * (sl(i) * u * (1 - u) ** 2 - sl(i + 1) * u * u * (1 - u));
}
const hopAt = (ph) => { const p = ((ph % 0.5) + 0.5) % 0.5, m = (HOP[1][1] - HOP[3][1]) / (HOP[1][0] + 0.5 - HOP[3][0]); return curve(HOP, p, m, m); };
// ankle from the ball of a foot pitched p deg (heel up): the inverse of footFrame's offsets, [forward, up]
const offs = (P, p) => { const c = Math.cos(p * D2R), s = Math.sin(p * D2R), a = -0.47 * P.foot; return [a * c + P.ankle * s, -a * s + P.ankle * c]; };
// thigh + knee (deg) of a leg whose ankle sits (z, y) from the hip
function legAngles(P, z, y) {
  const D = clamp(Math.hypot(z, y), 0.2, 0.9995 * (P.thigh + P.shin)), kn = Math.acos(clamp((P.thigh ** 2 + P.shin ** 2 - D * D) / (2 * P.thigh * P.shin), -1, 1)), a = Math.acos(clamp((P.thigh ** 2 + D * D - P.shin ** 2) / (2 * P.thigh * D), -1, 1));
  return [(Math.atan2(z, -y) + a) / D2R, 180 - kn / D2R];
}

// ---- the plan of a run along a line: s(t) = distance (hh), its footfalls and phases. v0 / v1: speed at the ends as a part of full speed (0 = from / to a stand)
function plan(person, D, o) {
  const P = person.fig.P, kind = person.kind, name = kind === "elder" ? "hurry" : o.style ?? "run", G = STYLE[name], K = KIDS[kind] ?? KIDS.woman, L = P.thigh + P.shin, V = G.v * L * (o.speed ?? 1), T = G.T * K.T;
  const v0 = o.v0 ?? 1, v1 = o.v1 ?? 1, up = v0 < 1 ? 0.75 : 0, dn = v1 < 1 ? 0.8 : 0, tL = 0.24;   // tL: the last strike of a stop, before the end
  // speed: ease up from v0, cruise, ease down to v1; a short distance never reaches full speed
  const area = (m, a, b, c) => m * V * (a * (v0 + 1) / 2 + b + c * (v1 + 1) / 2);
  let top = 1, cruise = D / V - up * (v0 + 1) / 2 - dn * (v1 + 1) / 2;
  if (cruise < 0) { top = D / area(1, up, 0, dn); cruise = 0; }
  const dur = up + cruise + dn, Vt = V * top;
  const part = (t, a) => { const u = clamp(t / a); return a * (u ** 3 - u ** 4 / 2); };   // integral of smoothstep
  const dist = (t) => { t = clamp(t, 0, dur); let s = 0; if (up) s += Vt * (v0 * Math.min(t, up) + (1 - v0) * part(t, up)); s += Vt * clamp(t - up, 0, cruise); if (dn && t > up + cruise) { const q = t - up - cruise; s += Vt * (q - (1 - v1) * part(q, dn)); } return s; };
  const speed = (t) => { if (up && t < up) return top * lerp(v0, 1, ease(t / up)); if (dn && t > up + cruise) return top * lerp(1, v1, ease((t - up - cruise) / dn)); return top; };
  // the phase; for a stop it is fitted so the last strike falls tL before the end
  const rate = () => 1 / T, NN = Math.max(1, Math.ceil(dur * 120)), cum = [0]; for (let i = 1; i <= NN; i++) cum.push(cum[i - 1] + rate((i - 0.5) * dur / NN) * dur / NN);
  const ph0 = o.phase ?? 0.36, total = cum[NN], tot2 = total * (1 - tL / dur), fit = v1 < 1 ? (Math.max(1, Math.round((ph0 + tot2) * 2)) / 2 - ph0) / tot2 : 1;
  const phase = (t) => { const q = clamp(t / dur) * NN, i = Math.min(NN - 1, Math.floor(q)); return ph0 + fit * lerp(cum[i], cum[i + 1], q - i); };
  return { P, G, K, L, T, V, name, dur, dist, speed, phase, ph0, v0, v1, top, tL };
}

// the strikes of each foot: L at whole phases, R at the halves; { t0, t1 (lift), z (world), n }. first / last: planted feet of the stands at both ends
function strikes(pl, ends) {
  const { P, L, G, dur, dist, speed, phase, T } = pl, at = (ph) => { let lo = -1, hi = dur + 1; const f = (t) => (t < 0 ? phase(0) + t / T : t > dur ? phase(dur) + (t - dur) / T : phase(t)); for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) < ph) lo = m; else hi = m; } return (lo + hi) / 2; };
  const D = (t) => (t < 0 ? t * pl.V * pl.top * pl.v0 : t > dur ? dist(dur) + (t - dur) * pl.V * pl.top * pl.v1 : dist(t)), out = { L: [], R: [] };
  const a = Math.floor(phase(0) * 2) - 3, b = Math.ceil(phase(dur) * 2) + 3;
  for (let j = a; j <= b; j++) {
    const S = ((j % 2) + 2) % 2 ? "R" : "L", t0 = at(j / 2), v = clamp(speed(clamp(t0, 0, dur))), st = lerp(0.6, G.st, v), t1 = at(j / 2 + st);
    if (ends.start && t0 < 0.02) continue;
    if (ends.stop && t0 > dur - pl.tL + 0.05) continue;
    const reach = D(t1) - D(t0);
    out[S].push({ t0, t1, z: D(t0) + G.reach * reach + lerp(0.12, 0.47, v) * P.foot, v });
  }
  for (const S of ["L", "R"]) {
    if (ends.start) { const f = out[S][0], lift = S === ends.first ? 0 : Math.max(0.05, (out[OTHER[S]][0]?.t0 ?? 0.2) + 0.02); out[S].unshift({ t0: -9, t1: Math.min(lift, (f?.t0 ?? 9) - 0.14), z: ends.start[S], v: 0 }); }
  }
  if (ends.stop) {   // the last foot stays where it lands, the other one steps up beside it
    const X = out.L.at(-1).t0 > out.R.at(-1).t0 ? "L" : "R", Y = OTHER[X], x = out[X].at(-1), y = out[Y].at(-1);
    x.t1 = 99; x.z = dist(dur) + 0.13 * L; x.v = 0.3; y.t1 = Math.min(y.t1, x.t0 + 0.06);
    out[Y].push({ t0: Math.max(x.t0, y.t1) + 0.36, t1: 99, z: dist(dur) - 0.13 * L, v: 0 }); out.end = out[Y].at(-1).t0 + 0.06;
  }
  return { ST: out, D };
}

// one frame of the run in the runner's own space (forward = +z, root z 0)
function frame(pl, S2, t, o) {
  const { P, L, G, K, phase, speed, dur, T } = pl, { ST, D } = S2, ph = phase(clamp(t, 0, dur)) + (t > dur ? (t - dur) / T : 0), tc = clamp(t, 0, dur), v = speed(tc), acc = (speed(Math.min(dur, tc + 0.08)) - speed(Math.max(0, tc - 0.08))) / 0.16;
  const w = clamp(v * 1.15), I = G.i * w, s0 = D(t), gx = lerp(0.62, 0.42, w) * P.hw + 0.02;
  const stand = 0.985 * L, hop = (pp, ww) => P.ankle + lerp(stand - 0.02 * L, (0.945 + (hopAt(pp) - 0.945) * Math.min(1.1, G.i)) * L, ease(ww));
  const y0 = hop(ph, w);
  const legOf = (S) => {
    const list = ST[S]; let i = 0; while (i < list.length - 1 && t >= list[i + 1].t0) i++;
    const c = list[i], nx = list[i + 1];
    const stance = (c, tt) => { const u = clamp((tt - c.t0) / Math.max(0.05, c.t1 - c.t0)), hu = c.t0 < -5 ? clamp((tt - (c.t1 - 0.14)) / 0.14) : c.t1 > 50 ? 0 : clamp((u - 0.42) / 0.58), pitch = lerp(34, 52, Math.min(1, c.v)) * ease(hu) * (0.35 + 0.65 * hu); return { z: c.z - D(tt), y: 0, pitch }; };
    if (t <= c.t1 || !nx) { const q = stance(c, Math.min(t, c.t1)); return { ball: [sdOf(S) * gx, 0, c.z - s0], pitch: q.pitch, planted: true, v: c.v }; }
    // the swing: joint angles from this foot's own toe-off to its next strike
    const yAt = (tt) => { const tq = clamp(tt, 0, dur), q = phase(tq) + (tt > dur ? (tt - dur) / T : tt < 0 ? tt / T : 0); return hop(q, clamp(speed(tq) * 1.15)); };
    const ang = (c, tt) => { const q = stance(c, tt), of = offs(P, q.pitch); return [...legAngles(P, q.z + of[0], P.ankle * 0 + of[1] - yAt(tt)), q.pitch]; };
    const dT = nx.t0 - c.t1, u = clamp((t - c.t1) / dT), h = 1 / 90, A0 = ang(c, c.t1), Am = ang(c, c.t1 - h), B0 = ang(nx, nx.t0), Bp = ang(nx, nx.t0 + h), full = clamp((c.v + nx.v) / 2 * 1.1) * G.i;
    const key = (j) => curve([[0, A0[j]], ...SWING.map((q, n) => [q[0], (n > 2 ? B0[j] : 0) + lerp(q[3 + j], q[1 + j], Math.min(full, 1.25))]), [1, B0[j]]], u, clamp((A0[j] - Am[j]) / h * dT, -160, 260), clamp((Bp[j] - B0[j]) / h * dT, -260, 160));
    const th = key(0) * D2R, kn = Math.max(4, key(1)) * D2R, sh = th - kn, pf = lerp(A0[2] + (A0[0] - A0[1]), lerp(14, B0[2] + (B0[0] - B0[1]), ease((u - 0.55) / 0.45)), ease(u / 0.4));
    const an = [P.thigh * Math.sin(th) + P.shin * Math.sin(sh), y0 - P.thigh * Math.cos(th) - P.shin * Math.cos(sh)], pitch = clamp(pf - sh / D2R, -25, 125), of = offs(P, pitch);
    const near = Math.sin(Math.PI * u), m = ease((full - 0.45) / 0.35);   // the swinging leg passes close to the other one
    // the first and last steps are plain steps: lift, carry, put down
    const e = ease(u), sz = lerp(c.z, nx.z, e) - s0, sy = (0.1 + 0.16 * full) * L * 0.5 * Math.sin(Math.PI * Math.pow(u, 0.8)), sp = lerp(A0[2], 0, ease(u / 0.8)) + 26 * full * near;
    return { ball: [sdOf(S) * lerp(gx, gx * 0.9, near), lerp(sy, Math.max(0, an[1] - of[1]), m), lerp(sz, an[0] - of[0], m)], pitch: lerp(sp, pitch, m), planted: false, flat: false };
  };
  const p = { root: [0, y0, 0], pitch: (G.lean * 0.7) * w + clamp(acc * 5, -11, 9), bend: G.lean * 0.45 * w, side: 0, roll: 4 * w * Math.sin(TAU * (ph + 0.02)) * -1, twist: 9 * w * Math.cos(TAU * (ph - 0.42)), breath: 0.5 - 0.5 * Math.cos(TAU * t / 1.1), breathAmp: 0.04, head: { yaw: 0, nod: -G.lean * 0.62 * w - clamp(acc * 4, -9, 7) + 3, tilt: 1.5 * w * Math.sin(TAU * ph), dy: 0 }, hands: {}, feet: {} };
  for (const S of ["L", "R"]) { const f = legOf(S); delete f.v; p.feet[S] = f; }
  // no leg is ever pulled straight past its length: the pelvis comes down to the planted foot
  for (const S of ["L", "R"]) if (p.feet[S].planted) { const of = offs(P, p.feet[S].pitch), dz = p.feet[S].ball[2] + of[0], dx = Math.abs(p.feet[S].ball[0] - sdOf(S) * P.hw), m = 0.988 * L, top = of[1] + Math.sqrt(Math.max(0.2, m * m - dz * dz - dx * dx)); if (p.root[1] > top) p.root[1] = top; }
  p.legPoles = { L: [0.1, -0.3, 1], R: [-0.1, -0.3, 1] };
  // glance over the shoulder
  const lb = clamp(typeof o.lookBack === "function" ? o.lookBack(t) : +(o.lookBack ?? 0)), ls = (o.side ?? "R") === "L" ? 1 : -1;
  if (lb) { const e = ease(lb); p.head.yaw = 78 * ls * e; p.twist += 16 * ls * e; p.head.nod += 4 * e; }
  // arms: against the legs, elbow about 90, a little out from the body, the fists come toward the middle in front
  const Tt = torso(p, P), mode = o.hands ?? "pump";
  for (const S of ["L", "R"]) {
    const sd = sdOf(S), sh = S === "L" ? Tt.sL : Tt.sR, c = Math.cos(TAU * (ph + (S === "L" ? 0 : 0.5) - 0.42)), fwd = clamp(c), back = clamp(-c);
    let a = w * (G.arm[0] + G.arm[1] * c * (c > 0 ? 0.9 : 1.08)), el = lerp(14, G.el + 12 * fwd - 6 * back, ease(w * 1.1)), out = (9 + 9 * back) * K.out * lerp(0.5, 1, w), inn = lerp(2, 16 + 16 * fwd, w);
    if (mode === "reach") { a = lerp(a, 74 + 5 * c, w); el = lerp(el, 14, w); inn = 2; out = lerp(out, 7, w); }
    const dir = (deg, o1) => unit([sd * Math.sin(o1 * D2R), -Math.cos(deg * D2R) * Math.cos(o1 * D2R), Math.sin(deg * D2R) * Math.cos(o1 * D2R)]);
    let E = add(sh, mul(dir(a, out), P.ua)), W = add(E, mul(dir(a + el, -inn), P.fa));
    if (mode === "skirt") { const hip = add(p.root, [sd * (P.hw + 0.34), -0.12 + 0.05 * c, 0.42 + 0.06 * c]); W = add(W, mul(sub(hip, W), ease(w))); }
    p.hands[S] = { at: W, elbow: mode === "skirt" ? add(sh, [sd * 1.2, -0.6, -0.7]) : E, pose: mode === "skirt" ? "grip" : w > 0.35 && mode !== "reach" ? "grip" : "open", deep: true };
  }
  p.expr = o.expr ?? (pl.name === "jog" ? "calm" : "fear");
  p.cloth = { run: w, kneel: 0, sit: 0, tent: 0 };
  p.sway = 0;
  return p;
}
const clipOf = (name, dur, at, extra = {}) => ({ name, dur, at: (t) => at(clamp(t, 0, dur)), ...extra });
const stepsOf = (ST, D, dur) => ["L", "R"].flatMap((S) => ST[S].filter((q) => q.t0 >= 0 && q.t0 <= dur).map((q) => ({ t: q.t0, foot: S, x: q.z }))).sort((a, b) => a.t - b.t);

// already running from the first frame to the last, along the lane (or any heading)
export function runPast(person, o = {}) {
  const hd = o.heading ?? (o.x1 < o.x0 ? -90 : 90), sx = Math.sin(hd * D2R), D = o.dist ?? Math.abs(o.x1 - o.x0), pl = plan(person, D, o), S2 = strikes(pl, {}), c = Math.cos(hd * D2R), x0 = o.x0 ?? 0, z0 = o.z0 ?? 0;
  return clipOf("runPast", pl.dur, (t) => { const d = S2.D(t); return { pose: frame(pl, S2, t, o), Y: hd, yaw: hd, x: x0 + (Math.abs(sx) > 1e-6 ? sx * d : 0), z: z0 + (Math.abs(c) > 1e-6 ? c * d : 0) }; }, { steps: stepsOf(S2.ST, S2.D, pl.dur), speed: pl.V * pl.top });
}
// in depth: z from -> to (hh, + = nearer to the camera). away: seen from behind; drift = lane hh to screen right on the way
export function runDeep(person, o = {}) {
  const away = o.away ?? true, len2 = Math.abs((o.to ?? 12) - (o.from ?? 0)), dr = o.drift ?? 0, hd = Math.atan2(dr, away ? -len2 : len2) / D2R;
  return runPast(person, { ...o, heading: hd, dist: Math.hypot(len2, dr), x0: o.x ?? 0, z0: away ? -(o.from ?? 0) : -(o.to ?? 12) });
}
// where a state with depth z stands on the picture: k and the spot shrink toward the horizon; cam = camera distance to z 0 in hh (16-24 looks like a real lens; nearer stretches the legs)
export function road(s, { x = 540, y = 1500, k = 100, horizon = 760, cam = 20, vx = x } = {}) {
  const q = cam / Math.max(0.5, cam - (s.z ?? 0)), kk = k * q;
  return { x: vx + (x - vx) * q + (s.x ?? 0) * kk, y: horizon + (y - horizon) * q, k: kk, dz: Math.min(0.4, ((y - horizon) / cam) * q / k) };
}
// from a stand (or any state) to a stand at lane spot x1
export function runTo(A, from, x1, o = {}) {
  const { person, P } = A, st = from.pose.yaw ? { ...from, Y: (from.Y ?? from.yaw) + from.pose.yaw, pose: { ...from.pose, yaw: 0 } } : { ...from, Y: from.Y ?? from.yaw }, sd = Math.sign(x1 - st.x) || A.dir, hd = 90 * sd, tail = o.keep ? 0 : 0.55, tB = 0.38;
  // set: weight forward, one foot back
  const L = P.thigh + P.shin, back = "R", F0 = { L: 0.2 * L, R: -0.3 * L }, D = Math.max(0.4, Math.abs(x1 - st.x) - 0.1 * L);
  const pl = plan(person, D, { ...o, v0: 0, v1: o.keep ? 1 : 0, phase: 0.12 });
  const S2 = strikes(pl, { start: F0, first: back, stop: !o.keep }), run = (t) => ({ pose: frame(pl, S2, t, o), Y: hd, x: st.x + sd * S2.D(t) });
  const rest = (t) => ({ ...A.rest(t + 3), x: x1 }), t1 = tB + (o.keep ? pl.dur : Math.max(pl.dur, S2.ST.end)), dur = t1 + tail;
  return clipOf("runTo", dur, (t) => {
    if (t < tB) return blend(st, run(0), t / tB, { first: back, win: { R: [0.02, 0.55], L: [0.5, 0.98] }, P });
    if (t < t1 || o.keep) return run(t - tB);
    return blend(run(t1 - tB), rest(t), (t - t1) / tail, { P });
  }, { steps: stepsOf(S2.ST, S2.D, pl.dur).map((q) => ({ ...q, t: q.t + tB, x: st.x + sd * q.x })), speed: pl.V * pl.top });
}
export const RUN_STYLES = Object.keys(STYLE);
