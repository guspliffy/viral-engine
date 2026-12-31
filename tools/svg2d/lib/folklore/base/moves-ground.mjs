// Movement base: MOVES ON THE GROUND (step 2, 23 Dec 2026): walk, run, kneel, crawl, stairs, fall. They work for every person of the base and from every side, like moves.mjs.
//   walk    { a, dist, steps, speed }            walks dist hh and stops; heel first, the foot rolls over the ball, the arms swing against the legs
//   run     { a, dist, style, lookBack }         runs through (jog | run | sprint), from a stand to a stand with stop: true
//   kneel   { a, one, up }                       goes down on one knee (one: true) or both, stays, gets up again
//   crawl   { a, steps }                         on hands and knees
//   stairs  { a, steps, down }                   climbs steps; the stairs are solid
//                                              locked(view) = true: from there the higher steps would hide the legs, choose another camera
//   fall    { a }                                topples forward, lands on knees and hands
//   crouch  { a, hands: "knees" | "head" }       crouches, looks left and right, gets up       sitFloor { a, support }  sits down on the floor, knees drawn up, gets up
//   bedEdge { a, rest: "thigh" | "bed", head }   sits down on the edge of a bed, gets up       (up: false = stays down, stay = seconds)
// The person moves along their own forward direction from o.x, o.z; every move also returns track = [x, y, z], the point a camera follows.
import { add, sub, mul, dot, unit, mv, Ry, lerp, clamp, D2R } from "../../kit/skeleton.mjs";
import { kneel as kitKneel, crawl as kitCrawl, climbStairs, fall as kitFall } from "../../kit/moves.mjs";
import { runPast } from "../stock/run.mjs";
import { solved, inLower, reach, within } from "./figure.mjs";
import { standing, hang } from "./stand.mjs";
import { stairs as stairSolid, bed as bedSolid } from "./solids.mjs";
import { blinkAt, ease, soft, hanging, blendReach } from "./moves.mjs";
const TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1);
const face = (t, seed, f = {}) => ({ blink: blinkAt(t, seed), look: [0, 0], ...f }), track = (st, y) => { const p = solved(st).J.pelvis; return [p[0], y ?? 0, p[2]]; };

// a pose of the character kit (kit/moves.mjs, stock/run.mjs) worn by a person of the base: same joints, but hands and arms of the base
export function fromKit(person, pose, o = {}) {
  const st = { P: person, pos: o.pos ?? [0, 0, 0], yaw: o.yaw ?? 0, t: o.t ?? 0, face: o.face, mood: o.mood, pose: { ...pose, hands: {} }, hands: {} }, W = (v) => mv(Ry(st.yaw), v), Wd = (p) => add(st.pos, W(p));
  for (const S of ["L", "R"]) {
    const h = pose.hands?.[S]; if (!h) { hang(st, S); continue; }
    const sd = sdOf(S), out = o.out?.[S] ?? o.out ?? 0, at = add(h.at, [sd * out, 0, 0]), el = add(h.elbow, [sd * out * 1.4, 0, 0]);
    st.pose.hands[S] = { at, elbow: el }; st._s = null;
    const s = solved(st), w = s.J["wrist" + S], f = unit(sub(w, s.J["elbow" + S])), flat = h.pose === "palm", aim = h.dir ? W(h.dir) : f, u = o.fist ?? 0;
    st.hands[S] = { pose: flat ? "palm" : "relax", ...(flat ? {} : { to: "fist", u: h.pose === "grip" ? 1 : u }), aim, thumb: flat ? W([-sd, 0, 0.2]) : W([-sd * 0.25, 0.5, 0.85]), target: Wd(st.pose.hands[S].at), touching: flat && !!pose.contacts?.["hand" + S]?.planted };
  }
  st.miss = {}; return st;
}

// a hand that lies on its own thigh, or on the skirt over it: v = how far down the thigh (0 hip .. 1 knee)
export function onThigh(st, S, v = 0.62, o = {}) {
  const { J } = solved(st), sd = sdOf(S), hp = J["hip" + S], d = sub(J["knee" + S], hp), ax = unit(d), up = mv(Ry(st.yaw), [sd * (o.side ?? 0.25), 0.7, 0.75]), n = unit(sub(up, mul(ax, dot(up, ax)))), base = add(hp, mul(d, v)), hl = st.P.handLen;
  const deep = (m) => Math.max(...[-0.5, 0, 0.4].map((q) => inLower(st, add(add(base, mul(n, m)), mul(ax, q * hl))))); let b = o.lift ?? 0.1; if (o.lift === undefined) { while (b < 1 && deep(b) > 0.02) b += 0.1; let a = b - 0.1; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (deep(m) > 0.02) a = m; else b = m; } }   // the first place from the thigh outward that is free: with folded legs there can be a second one, and the hand must not jump to it
  return { lift: b, p: add(base, mul(n, b + 0.02)), aim: ax, palm: mul(n, -1), pose: "relax", swing: o.swing ?? 30 };
}
// on the way down and up again a hand must not dip into a wide skirt or a long coat: it moves outward and forward until it is free
const outward = (st, S) => mv(Ry(st.yaw), unit([sdOf(S) * 0.75, 0.15, 0.65]));
// how far each hand has to move out of the cloth right now
const pushOf = (st) => { const J = solved(st).J, hl = st.P.handLen; return Object.fromEntries(["L", "R"].map((S) => { const h = st.hands?.[S]; if (!h?.aim || h.pose === "palm") return [S, 0];
  const w = J["wrist" + S], e = sub(J["elbow" + S], w), out = outward(st, S), pts = [...[0.05, 0.5, 0.95].map((v) => add(w, mul(h.aim, v * hl))), add(w, mul(e, 0.3)), add(w, mul(e, 0.6))], deep = (k) => Math.max(...pts.map((v) => inLower(st, add(v, mul(out, k))))), d0 = deep(0); if (d0 <= 0.05) return [S, 0];
  let b = 0.08; while (b < 0.6 && deep(b) > 0.03) b += 0.08; let a = b - 0.08; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (deep(m) > 0.03) a = m; else b = m; } return [S, b * clamp((d0 - 0.05) / 0.05)]; })); };
// now(k) = the push at k / 15 s: the hands follow the mean of the moments around, so they glide out and in and never jump
export function freeHands(st, now) {
  const x = st.t * 15; for (const S of ["L", "R"]) { let b = 0; for (let k = Math.ceil(x - 3); k <= x + 3; k++) b += (1 - Math.abs(k - x) / 3) / 3 * now(k)[S]; const q = st.pose.hands?.[S], h = st.hands?.[S]; if (b < 1e-3 || !q) continue;
    b = Math.min(0.6, b * 1.45); const d = mul(outward(st, S), b), f = mv(Ry(-st.yaw), d); st.pose = { ...st.pose, hands: { ...st.pose.hands, [S]: { ...q, at: add(q.at, f), elbow: add(q.elbow, mul(f, 1.5)) } } }; h.target = h.target && add(h.target, d); }
  st._s = null; return st;
}
freeHands.push = pushOf;
// the kit lets the pelvis drop the moment a leg would be too short, which gives a small kick: here its height is the mean of the frames around it
const lower = (q, d) => ({ ...q, root: add(q.root, d), hands: Object.fromEntries(Object.entries(q.hands).map(([S, h]) => [S, { ...h, at: add(h.at, d), elbow: add(h.elbow, d) }])) });   // the arms hang on the body: they go with it
const calm = (f, t, dip = 0.02) => { const q = f(t), n = 4; let y = 0, z = 0; for (let i = -n; i <= n; i++) { const r = f(t + i * 0.025).root; y += r[1]; z += r[2]; } return lower(q, [0, y / (2 * n + 1) - dip - q.root[1], z / (2 * n + 1) - q.root[2]]); };
// ---------- 6  walk
// one foot over the cycle: phase 0 = heel strike. Heel rocker, flat, heel off over the ball, swing. z relative to the standing spot of this foot
function footOf(P, ph, stride, L) {
  const F = P.foot, ST = 0.62, on = 0.09, off = 0.36, up0 = 20, push = 50;
  if (ph < ST) {
    if (ph < on) { const a = up0 * (1 - ease(ph / on)) * D2R; return { dz: 0.72 * F * (Math.cos(a) - 1), y: 0.72 * F * Math.sin(a), pitch: -a / D2R, planted: false }; }   // the heel stands, the sole comes down
    const h = clamp((ph - off) / (ST - off)); return { dz: 0, y: 0, pitch: push * h * h * (0.4 + 0.6 * h), planted: true };
  }
  const u = (ph - ST) / (1 - ST), a = up0 * D2R, e = u * u * u * (u * (6 * u - 15) + 10) * 0.55 + 0.45 * ease(u), pitch = u < 0.7 ? lerp(push + 8 * Math.sin(Math.PI * Math.min(1, u * 2.4)) * (u < 0.42 ? 1 : 0), 0, ease(u / 0.7)) : lerp(0, -up0, ease((u - 0.7) / 0.3));
  return { dz: lerp(0, stride + 0.72 * F * (Math.cos(a) - 1), e), y: 0.075 * L * Math.sin(Math.PI * Math.min(1, u * 1.12)) ** 1.2 * (u < 0.893 ? 1 : 0) + 0.72 * F * Math.sin(a) * ease((u - 0.6) / 0.4), pitch, planted: false, flat: pitch > 0 };
}
export function walkPose(a, ph, o = {}) {   // one instant of a steady walk; w 0..1 = how much of the full step. The figure's own floor runs backward: body z = distance
  const P = a.prop, L = P.hip - P.ankle, S = (o.stride ?? 1.32) * L, w = o.w ?? 1, feet = {}, tw = P.hw * (a.kind === "man" ? 0.72 : 0.62);
  for (const [Q, k] of [["L", 0], ["R", 0.5]]) { const q = ((ph + k) % 1 + 1) % 1, f = footOf(P, q, S, L), z0 = 0.33 * S - S * q + 0.0 * P.foot; feet[Q] = { ball: [sdOf(Q) * tw, f.y, z0 + f.dz + 0.2 * P.foot], pitch: f.pitch, planted: f.planted, flat: f.flat, yaw: sdOf(Q) * 6 }; }
  const bob = Math.cos(TAU * 2 * (ph - 0.03)), c = Math.cos(TAU * (ph - 0.02));   // lowest just after a heel strike
  return { S, feet, root: [-0.045 * L * Math.sin(TAU * (ph - 0.06)) * -1 * w * 0.6, P.ankle + L * 0.965 - 0.022 * L * bob * w, 0], roll: -3 * Math.sin(TAU * (ph - 0.02)) * w, pitch: 1.5 * w, bend: 1.5 * w, twist: -6 * c * w, c };
}
export function walk(o) {
  const a = o.a, P = a.prop, L = P.hip - P.ankle, S = (o.stride ?? 1.32) * L, T = o.T ?? (a.kind === "child" ? 0.92 : 1.08), dist = o.dist ?? S * 2.5, cyc = Math.max(1, Math.round((dist / S) * 2) / 2), D = cyc * S, dur = cyc * T, seed = o.seed ?? 0, ph0 = o.phase ?? 0;
  return { id: "walk", fast: true, dur, speed: S / T, at(t) {
    const ph = ph0 + t / T, d = S * t / T, yaw = o.yaw ?? 0, q = walkPose(a, ph, o), pos = add([o.x ?? 0, 0, o.z ?? 0], mv(Ry(yaw), [0, 0, d - D / 2]));
    const st = standing(a, { t, yaw, pos, face: face(t, 2 + seed, o.face), pose: { root: q.root, feet: q.feet, roll: q.roll, pitch: q.pitch, bend: q.bend, twist: q.twist, legPole: [0.1, -0.3, 1], head: { yaw: -q.twist * 0.8, nod: 1 + 1.2 * Math.cos(TAU * 2 * ph), tilt: 0 }, breath: Math.sin(t * 2.2), breathAmp: 0.02 } });
    for (const Q of ["L", "R"]) if (!o.keep?.includes(Q)) { const s = (Q === "L" ? -1 : 1) * Math.cos(TAU * (ph - 0.05)), l = P.ua + P.fa; hang(st, Q, { fwd: l * (0.09 + 0.25 * s), bend: 0.25 + 0.55 * clamp(s), out: 0.02 }); }
    st.sway = Math.cos(TAU * ph); return { people: [st], solids: [], track: track(st) };
  } };
}

// ---------- 7  run
export function run(o) {
  const a = o.a, P = a.prop, man = { kind: a.kind === "child" ? "child" : a.kind === "woman" || a.kind === "elder" ? "woman" : "man", fig: { P } }, L = P.thigh + P.shin, D = o.dist ?? L * 7, R = runPast(man, { x0: 0, x1: D, dist: D, heading: 0, style: o.style ?? "run", lookBack: o.lookBack, side: o.side });
  return { id: "run", fast: true, dur: R.dur, steps: R.steps, at(t) {
    const s = R.at(t), near = [-0.05, -0.025, 0, 0.025, 0.05].map((d) => R.at(clamp(t + d, 0, R.dur)).pose.root[1]), yaw = o.yaw ?? 0, pos = add([o.x ?? 0, 0, o.z ?? 0], mv(Ry(yaw), [0, 0, s.z - D / 2])), st = fromKit(a, lower(s.pose, [0, near.reduce((p, q) => p + q, 0) / 5 - 0.01 - s.pose.root[1], 0]), { t, yaw, pos, out: o.out ?? (a.kind === "man" ? 0.1 : 0.16), face: face(t, 3, { ...o.face }) });
    st.sway = Math.sin(TAU * t / 0.35); return { people: [st], solids: [], track: track(st) };
  } };
}

// ---------- 8  kneel down, stay, get up
export function kneel(o) {
  const a = o.a, P = a.prop, down = a.kind === "child" ? 1.45 : 1.75, stay = o.stay ?? 1.4, up = o.up === false ? 0 : down, dur = 0.3 + down + stay + up + (up ? 0.3 : 0), knees = o.one ? "one" : "both";
  const t1 = 0.3 + down + stay;
  const vOf = (t) => (t < t1 ? clamp((t - 0.3) / down) : 1 - clamp((t - t1) / down)), build = (t) => fromKit(a, { ...kitKneel(vOf(t) * down, { t0: 0, dur: down, knees, near: o.near }, P), hands: {} }, { t, yaw: o.yaw ?? 0, pos: [o.x ?? 0, 0, o.z ?? 0], face: face(t, 4, o.face) });
  // how high the hands lie over the thigh changes in steps where the cloth folds: they follow the mean of the moments around, so they never jump
  const on = (st, S, lift) => onThigh(st, S, o.one ? 0.7 : 0.62, { ...(o.one ? { swing: 45 } : {}), lift }), seen = new Map(), liftAt = (k, S) => { const id = `${k}${S}`; if (!seen.has(id)) seen.set(id, on(build(k / 15), S).lift); return seen.get(id); }, lift = (t, S) => { let m = 0, sq = 0; for (let k = Math.ceil(t * 15 - 3); k <= t * 15 + 3; k++) { const w = (1 - Math.abs(k - t * 15) / 3) / 3, l = liftAt(k, S); m += w * l; sq += w * l * l; } return m + 0.8 * Math.sqrt(Math.max(0, sq - m * m)); };   // + their spread: where the cloth changes quickly the hand stays a little higher
  return { id: "kneel", after: freeHands, fast: true, dur, at(t) {
    const v = vOf(t), st = build(t), u = soft(0.02, o.one ? 0.7 : 0.5, v);
    for (const S of ["L", "R"]) if (u > 0) { const h = hanging(st, S); if (o.one && S === (o.near ?? "R")) continue; const r = within(st, S, on(st, S, lift(t, S)));   // on one knee the hand of the kneeling leg just hangs
      if (u < 1) blendReach(st, S, h, r, u, { arc: 0, via: mv(Ry(st.yaw), [sdOf(S) * 0.16, 0, 0.05]) }); else reach(st, S, r.p, r); }
    return { people: [st], solids: [], track: track(st) };
  } };
}
const headOf = (q) => ({ ...q, head: { ...q.head, nod: (q.head.nod ?? 0) * 0.72, dy: (q.head.dy ?? 0) * 0.2 } });   // these people have bigger heads and shorter necks than the kit's
// ---------- 9  on hands and knees
export function crawl(o) {
  const a = o.a, P = a.prop, steps = o.steps ?? 3, stride = 0.42 * P.hip, speed = o.speed ?? stride / 1.15, dur = steps * stride / speed + 0.9;
  return { id: "crawl", fast: true, dur, at(t) { const st = fromKit(a, headOf(kitCrawl(t, { steps, stride, speed }, P)), { out: 0.07, t, yaw: o.yaw ?? 0, pos: [o.x ?? 0, 0, o.z ?? 0], face: face(t, 5, o.face) }); return { people: [st], solids: [], track: track(st) }; } };
}
// ---------- 10  stairs
export function stairs(o) {
  const a = o.a, P = a.prop, N = o.steps ?? 4, rise = o.rise ?? 0.42 * (P.hip / 3.3) ** 0.5, rn = o.run ?? 1.12 * P.foot + 0.06, T = 0.72, dur = 0.3 + N * T + 0.4, dir = o.down ? "down" : "up", yaw0 = o.yaw ?? 0;
  return { id: "stairs", fast: true, dur, locked: (view) => Math.abs((((view + yaw0 + (o.down ? 180 : 0)) % 360) + 540) % 360 - 180) < 80, at(t) { const yaw = o.yaw ?? 0, pos = [o.x ?? 0, o.down ? N * rise : 0, o.z ?? 0], st = fromKit(a, calm((q) => climbStairs(q, { t0: 0.3, steps: N, rise, run: rn, dir, T }, P), t), { t, yaw, pos, out: 0.12, face: face(t, 6, o.face) }); return { people: [st], solids: [stairSolid({ pos: [pos[0], 0, pos[2]], yaw, n: N, rise, run: rn, z0: 0.47 * P.foot, down: !!o.down })], track: [solved(st).J.pelvis[0], N * rise / 2, solved(st).J.pelvis[2]] }; } };
}
// ---------- 11  a fall forward onto knees and hands
export function fall(o) {
  const a = o.a, P = a.prop, dur = 3.2;
  return { id: "fall", after: freeHands, fast: true, dur, at(t) { const st = fromKit(a, headOf(kitFall(t, { t0: 0.4, dur: 2 }, P)), { out: 0.07, t, yaw: o.yaw ?? 0, pos: [o.x ?? 0, 0, o.z ?? 0], face: face(t, 7, o.face) }); return { people: [st], solids: [], track: track(st) }; } };
}
// ---------- 12  crouch down and hide: hands on the knees, or over the head
const feetFlat = (P, x, z, o = {}) => Object.fromEntries(["L", "R"].map((S) => [S, { ball: [sdOf(S) * x, 0, z + 0.47 * P.foot], planted: true, yaw: sdOf(S) * (o.yaw ?? 10), pitch: o.pitch ?? 0 }]));
export function crouch(o) {
  const a = o.a, P = a.prop, L = P.thigh + P.shin, child = a.kind === "child", down = o.down ?? 1.3, stay = o.stay ?? 2.4, up = o.up === false ? 0 : 1.4, dur = 0.3 + down + stay + up + (up ? 0.3 : 0), t1 = 0.3 + down + stay;
  return { id: "crouch", after: (o.hands ?? "knees") === "knees" ? freeHands : null, fast: true, dur, at(t) {
    const u = t < t1 ? soft(0.3, 0.3 + down, t) : 1 - soft(t1, t1 + (up || 1), t), look = Math.sin(clamp((t - 0.3 - down) / stay) * TAU) * (o.look ?? 1), br = Math.sin(t * 3), hd = o.hands ?? "knees", lean = (hd === "head" ? 52 : 38) * u;
    const root = [0, lerp(P.hip - 0.014, P.ankle + L * 0.36, u), -0.2 * L * Math.sin(Math.PI * u) * 0.4 - 0.13 * L * u];
    const st = standing(a, { t, yaw: o.yaw ?? 0, pos: [o.x ?? 0, 0, o.z ?? 0], face: face(t, 8, { look: [0.7 * look * u, 0], ...o.face }), pose: { root, feet: feetFlat(P, P.hw * 1.35, 0, { pitch: 26 * soft(0.45, 1, u), yaw: 12 }), pitch: lean * 0.55, bend: lean * 0.55, legPole: [0.35, 0, 1], head: { nod: (hd === "head" ? 8 : -26) * u, yaw: 26 * look * u }, breath: br, breathAmp: 0.02 + 0.015 * u } });
    const s0 = soft(0.05, 0.9, u); if (s0 > 0) for (const S of ["L", "R"]) { const h = hanging(st, S), sd = sdOf(S); let r;
      if (hd === "head") { const s = solved(st), X = (v) => mv(s.Rh, v); r = { p: add(s.J.head, X([sd * (child ? 0.375 : 0.27), (child ? 0.36 : 0.45) * (a.headSize ?? 1), child ? 0 : -0.08])), aim: X([-sd * 0.7, 0.05, -0.7]), palm: X([-sd * 0.3, -0.9, 0.1]), pose: "relax", swing: 70 }; r = { ...r, ...within(st, S, r) }; } else r = onThigh(st, S, P.shoulder < 3.2 ? 1 : 0.86, { side: 0.1, swing: child ? 30 : 26 });
      if (s0 < 1) blendReach(st, S, h, r, s0, { arc: 0, via: mv(Ry(st.yaw), [sd * (hd === "head" ? 0.62 : 0.22), 0, 0.12]) }); else reach(st, S, r.p, r); }
    return { people: [st], solids: [], track: track(st) };
  } };
}
// ---------- 13  sit down on the floor, knees drawn up, forearms on the knees
export function sitFloor(o) {
  const a = o.a, P = a.prop, L = P.thigh + P.shin, child = a.kind === "child", seat = child ? 0.36 : 0.4, zs = -(o.reach ?? 0.64) * L, down = 2, stay = o.stay ?? 2, up = o.up === false ? 0 : 2, dur = 0.3 + down + stay + up + (up ? 0.3 : 0), t1 = 0.3 + down + stay;
  return { id: "sitFloor", fast: true, dur, at(t) {
    const u = t < t1 ? clamp((t - 0.3) / down) : 1 - clamp((t - t1) / (up || 1)), c = soft(0, 0.62, u), b = soft(0.42, 1, u), lean = 40 * c * (1 - b) + 13 * b, pos = [o.x ?? 0, 0, o.z ?? 0], yaw = o.yaw ?? 0;
    const y = lerp(lerp(P.hip - 0.014, P.ankle + L * 0.4, c), seat, b), z = lerp(-0.2 * L * c, zs, b);
    const st = standing(a, { t, yaw, pos, face: face(t, 9, o.face), pose: { root: [0, y, z], feet: feetFlat(P, P.hw * 1.3, 0, { yaw: 8 }), pitch: lean * 0.5, bend: lean * 0.6, legPole: [0.12, 0.6, 1], head: { nod: -14 * c * (1 - b) + 4 * b, yaw: 0 }, breath: Math.sin(t * 1.9), breathAmp: 0.022 } });
    const s0 = soft(0.55, 1, u), g = soft(0.12, 0.42, u) * (1 - soft(0.62, 0.95, u));
    for (const S of ["L", "R"]) { const sd = sdOf(S), X = (v) => mv(Ry(yaw), v), h = hanging(st, S, { fwd: 0.06 + (child ? 0.5 * Math.min(1, (P.ua + P.fa) / 1.36) ** 3 : 0.5) * c * (1 - b), out: 0.03 }), r = onThigh(st, S, 0.93, { side: child ? 0.8 : 0.4, swing: 50 });
      let sup = !child && S === (o.support ?? "R") ? { p: add(pos, X([sd * (P.sw + 0.8), 0.09, zs - 0.08 * L])), aim: X([sd * 0.55, -0.35, -0.6]), palm: [0, -1, 0], pose: "palm", pole: [0.7, 0, -0.7] } : null; if (sup) { sup = within(st, S, sup, 0.93); r.pole = [0.85, -0.2, -0.5]; h.pole = [0.6, 0, -0.8]; }
      if (sup && (g > 0 || (u > 0.42 && u < 0.95))) { const k1 = soft(0.18, 0.6, u), k2 = soft(0.66, 1, u); if (k2 <= 0) blendReach(st, S, h, sup, k1, { arc: 0, p0: 0.2, via: X([sd * 0.15, 0, 0]) }); else blendReach(st, S, sup, r, k2, { arc: 0.1, via: X([sd * 0.4, 0.1, 0]) }); continue; }
      if (sup && u <= 0.42) continue; if (s0 <= 0) continue; if (s0 < 1) blendReach(st, S, h, r, s0, { arc: 0.05, via: X([sd * 0.18, 0, 0.1]) }); else reach(st, S, r.p, r); }
    return { people: [st], solids: [], track: track(st) };
  } };
}
// ---------- 14  sit down on the edge of a bed, hands on the thighs (rest: "thigh") or beside the hips on the mattress ("bed")
export function bedEdge(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", y = o.seat ?? P.knee * 0.98, hipY = y + (child ? 0.25 : 0.33), down = 1.5, stay = o.stay ?? 2, up = o.up === false ? 0 : 1.6, dur = 0.3 + down + stay + up + (up ? 0.3 : 0), t1 = 0.3 + down + stay, zs = -(P.thigh * 0.94);
  return { id: "bedEdge", fast: true, dur, at(t) {
    const u = t < t1 ? soft(0.3, 0.3 + down, t) : 1 - soft(t1, t1 + (up || 1), t), yaw = o.yaw ?? 0, pos = [o.x ?? 0, 0, o.z ?? 0], X = (v) => mv(Ry(yaw), v), lean = 34 * Math.sin(Math.PI * clamp(u * 1.02)) + (o.lean ?? 9) * u, sink = 0.05 * soft(0.8, 1, u);
    const B = bedSolid({ at: [add(pos, X([0, 0, zs + 0.62 * P.thigh]))[0], add(pos, X([0, 0, zs + 0.62 * P.thigh]))[2]], y, yaw, head: o.head, x: o.bedX ?? (o.head === "R" ? 1 : -1) * 0.6 });
    const st = standing(a, { t, yaw, pos, face: face(t, 10, o.face), pose: { root: [0, lerp(P.hip - 0.014, hipY - sink, u), zs * soft(0, 0.92, u)], feet: feetFlat(P, P.hw * 1.35, 0.0), pitch: lean * 0.55, bend: lean * 0.45, legPole: [0.15, 0.4, 1], head: { nod: -0.35 * lean + 5 * u, yaw: 0, tilt: 0 }, breath: Math.sin(t * 1.9), breathAmp: 0.022 } });
    const s0 = soft(0.3, 1, u); for (const S of ["L", "R"]) { const sd = sdOf(S), h = hanging(st, S, { fwd: 0.06 + 0.3 * Math.sin(Math.PI * u) }), r = o.rest === "bed" ? within(st, S, { p: add(pos, X([sd * (P.sw + (child ? 0.3 : 0.42)), y + 0.14, zs + 0.04])), aim: X([sd * 0.35, -0.15, 0.8]), palm: [0, -1, 0], pose: "palm", pole: [0.45, 0, -0.9] }) : onThigh(st, S, 0.66, { side: 0.1, swing: 24 });
      if (s0 > 0 && s0 < 1) blendReach(st, S, h, r, s0, { arc: 0.03, via: X([sd * 0.16, 0, 0.06]) }); else if (s0 >= 1) reach(st, S, r.p, r); }
    st.on = B.seat; return { people: [st], solids: B.parts, track: track(st) };
  } };
}
export const GROUND = { walk, run, kneel, crawl, stairs, fall, crouch, sitFloor, bedEdge };
