// Movement base: FEELINGS WITH THE WHOLE BODY (step 3, 23 Dec 2026) and a quick turn. Face and body share one clock, so a sob goes through mouth, eyes and shoulders together.
//   feel   { a, mood: "fear" | "cry" | "scream" | "lie" | "relief", hands, hand }   from a calm stand into the feeling; stay: true = it does not go back to calm
//          fear: fists drawn up to the chest, shoulders high, trembling | cry: sobs, wipes the eyes | scream: hands on the cheeks (hands: "fists" = arms down, leaning into it) | lie: both hands behind the back, the eyes slip away, the smile comes too late | relief: a hand on the heart, a long breath out
//   turn   { a, deg, at, time }             looks over the shoulder and turns round (deg + = to their left)
import { add, sub, mul, unit, mv, Ry, lerp, clamp } from "../../kit/skeleton.mjs";
import { reach, solved, surf } from "./figure.mjs";
import { standing } from "./stand.mjs";
import { blinkAt, soft, hanging, blendReach } from "./moves.mjs";
import { faceAt } from "./faces.mjs";
const TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1), hump = (u) => Math.sin(Math.PI * clamp(u));
export function feel(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", mood = o.mood ?? "fear", S1 = o.hand ?? "R", dur = o.dur ?? { fear: 5, cry: 7, scream: 5, lie: 6.6, relief: 5.5 }[mood], hs = a.headSize ?? 1, hd = o.hands ?? (mood === "scream" ? (child ? "cheeks" : "fists") : "on");
  return { id: "feel", fast: true, dur, at(t) {
    const go = { fear: 0.55, cry: 1.1, scream: 0.4, lie: 0.9, relief: 0.9 }[mood], on = soft(0.3, 0.3 + go, t) * (o.stay ? 1 : 1 - soft(dur - 1.1, dur - 0.1, t)), f = faceAt(a, mood, t - 0.35, on), b = f.beat, yaw = o.yaw ?? 0, arms = soft(0.2, 0.2 + { fear: 0.75, cry: 1, scream: child ? 1.4 : 1.6, lie: child ? 1.75 : 2, relief: 1 }[mood], t) * (o.stay ? 1 : 1 - soft(dur - (mood === "lie" ? 2.5 : mood === "scream" ? 2.1 : 1.4), dur - 0.05, t));   // the hands need longer than the face
    const p = { root: [0, P.hip - 0.014, 0], head: {} }; let br = Math.sin(t * 1.8), amp = 0.022, sh = 0.022, shrug = 0;
    if (mood === "fear") { br = Math.sin(t * 5.2); shrug = 0.09; p.root = [0.007 * Math.sin(t * 31) * on, P.hip - 0.014 - 0.05 * on, -0.12 * on]; p.pitch = -3 * on; p.bend = 9 * on; p.head = { nod: -3 * on, yaw: 9 * f.look[0], tilt: 1.2 * Math.sin(t * 27) * on }; }
    if (mood === "cry") { shrug = 0.02 + 0.075 * b; p.bend = (7 + 4 * b) * on; p.pitch = 2 * on; p.head = { nod: (15 + 5 * b) * on, tilt: 3 * Math.sin(t * 1.1) * on }; }
    if (mood === "scream") { const q = hd === "fists"; shrug = 0.05; br = 0.3 * Math.sin(t * 40); p.root = [0, P.hip - 0.014 - 0.06 * on, (q ? -0.1 : -0.06) * on]; p.pitch = (q ? 7 : -3) * on; p.bend = (q ? 10 : 4) * on; p.head = { nod: (q ? -16 : -5) * on, tilt: 1.1 * Math.sin(t * 29) * on }; }
    if (mood === "lie") { shrug = 0.03; const w = Math.sin(t * 1.15) * on; p.root = [0.07 * w, P.hip - 0.02, 0]; p.side = -1.6 * w; p.head = { yaw: 13 * f.look[0], nod: 5 * on, tilt: -sdOf(S1) * 5 * on }; }
    if (mood === "relief") { const inh = hump((t - 0.35) / 1.2), out = soft(1.1, 2.4, t) * on; shrug = 0.09 * inh - 0.045 * out; br = 0; p.root = [0, P.hip - 0.014 - 0.02 * out, 0]; p.bend = -4 * inh + 5 * out; p.head = { nod: (-13 * inh + 3 * out) * on, tilt: sdOf(S1) * 4 * out }; }
    p.breath = 1; p.breathAmp = amp * br + 0.25 * shrug * (mood === "relief" ? 1 : on); sh = sh * br + shrug * (mood === "relief" ? 1 : on); p.breathSh = sh;
    const st = standing(a, { t, yaw, pos: [o.x ?? 0, 0, o.z ?? 0], stance: P.hw * 1.3, face: { blink: Math.max(f.blink, blinkAt(t, 5) * (1 - clamp(on * 2))), look: f.look, expr: f.expr, tears: f.tears, ...o.face }, pose: p }), s = solved(st), U = (v) => mv(s.Ru, v), H = (v) => mv(s.Rh, v), Hp = (v) => add(s.J.head, H(mul(v, hs)));
    const move = (S, r, u, via, aimVia) => { if (u < 1e-3) return; const h = hanging(st, S); if (mood === "lie") h.pole = [0.55, -0.15, -0.87];   /* the elbow goes round the back and never has to choose a side */ if (u < 1) blendReach(st, S, h, r, u, { arc: 0, via: mv(Ry(yaw), via), aimVia: aimVia && mv(Ry(yaw), aimVia) }); else reach(st, S, r.p, r); };
    for (const S of ["L", "R"]) { const sd = sdOf(S), one = S === S1;
      if (mood === "fear") { move(S, { p: add(s.J.neck, U([sd * (child ? 0.15 : 0.18), (child ? -0.12 : -0.16) + 0.012 * Math.sin(t * 29 + sd), child ? 0.42 : 0.5])), aim: U([-sd * 0.42, 0.9, 0.05]), palm: U([-sd * 0.5, 0, -0.85]), pose: "fist", pole: [0.5, -1, 0.1] }, arms, [sd * 0.2, 0, 0.3], [sd * 0.2, 0, 0.8]); }
      if (mood === "scream") move(S, hd === "fists" ? { p: add(s.J["shoulder" + S], mv(Ry(yaw), [sd * (child ? 0.42 : 0.6), -(P.ua + P.fa) * 0.86, -0.3])), aim: mv(Ry(yaw), [sd * 0.25, -1, -0.1]), palm: mv(Ry(yaw), [-sd, 0, 0.1]), pose: "fist", pole: [0.9, 0, -0.6] } : { p: Hp([sd * (child ? 0.41 : 0.35), -0.15, 0.17]), aim: H([sd * 0.06, 1, -0.12]), palm: H([-sd, 0, -0.1]), pose: "palm", pole: [1, -0.55, 0.25] }, arms, hd === "fists" ? [sd * 0.3, 0, 0] : child ? [sd * 0.4, 0, 0.32] : [sd * 0.75, 0, 0.5], hd === "fists" ? undefined : [sd * 0.6, 0, 0.9]);
      if (mood === "cry" && one) { const w = soft(1.0, 2.5, t) * (1 - soft(4.3, 5.8, t)), rub = Math.sin((t - 2.5) * 5.5) * soft(2.5, 3.0, t) * (1 - soft(4.0, 4.3, t)); move(S, { p: Hp([sd * (0.17 + 0.05 * rub), -0.03 + 0.02 * rub, child ? 0.5 : 0.46]), aim: H([-sd * 0.62, 0.75, 0.2]), palm: H([0, 0, -1]), pose: "fist", pole: [0.9, -0.8, 0.2] }, w, [sd * 0.35, 0, 0.35]); }
      if (mood === "lie") { const c = surf(st, P.hip + (child ? 0.54 : 0.5), sd * 180 - sd * (one ? 14 : 4), one ? 0.2 : 0.09); move(S, { p: c.p, aim: U([-sd * 0.9, -0.4, one ? -0.1 : 0]), palm: mul(c.n, one ? -1 : 1), pose: "relax", pole: [0.85, -0.45, -0.9] }, arms, [sd * 0.5, 0, -0.1]); }   // both hands behind the back, one in the other
      if (mood === "relief" && one) { const c = surf(st, P.shoulder - (child ? 0.1 : 0.34), -sd * 8, 0.055); move(S, { p: c.p, aim: U([-sd * 0.95, 0.35, 0]), palm: mul(c.n, -1), pose: "relax", pole: [0.8, -1, 0] }, arms, [sd * 0.25, 0, 0.35]); }
    }
    return { people: [st], solids: [] };
  } };
}
export function turn(o) {
  const a = o.a, P = a.prop, deg = o.deg ?? 180, T = o.time ?? 0.85, t0 = o.at ?? 0.7, dur = t0 + T + 1.6, sg = Math.sign(deg) || 1, near = sg > 0 ? "L" : "R", w = P.hw * 1.2;
  // each foot stands still in the room, then steps to its new place: the inner one half way, the outer one all the way, the inner one closes
  const place = (S, th) => mv(Ry(th), [sdOf(S) * w, 0, 0]), legs = { [near]: [[0, 0, 0], [0.12, 0.42, 0.55], [0.72, 1, 1]], [near === "L" ? "R" : "L"]: [[0, 0, 0], [0.4, 0.78, 1]] };
  const footOf = (S, u) => { let p = place(S, 0), th = 0, lift = 0; for (let i = 1; i < legs[S].length; i++) { const [a0, a1, to] = legs[S][i], v = soft(a0, a1, u), q = place(S, deg * to); if (u > a0) { const b = place(S, deg * legs[S][i - 1][2]), m = add(mul(b, 1 - v), mul(q, v)); p = m; th = lerp(deg * legs[S][i - 1][2], deg * to, v); lift = hump((u - a0) / (a1 - a0)); } } return { p, th, lift }; };
  return { id: "turn", fast: true, dur, at(t) {
    const u = clamp((t - t0) / T), y = deg * soft(0.05, 0.95, u), base = o.yaw ?? 0, lead = clamp((t - t0 + 0.45) / 0.5), hd = sg * 48 * soft(0, 1, lead) * (1 - soft(0.35, 1.0, u)), k = hump(u), feet = {};
    for (const S of ["L", "R"]) { const f = footOf(S, u), dir = f.th + sdOf(S) * 10, q = mv(Ry(-y), add(f.p, mv(Ry(dir), [0, 0, 0.47 * P.foot]))); feet[S] = { ball: [q[0], 0.2 * f.lift, q[2]], yaw: dir - y, planted: f.lift < 0.02, pitch: 14 * f.lift }; }
    const st = standing(a, { t, yaw: base + y, pos: [o.x ?? 0, 0, o.z ?? 0], face: { blink: Math.max(blinkAt(t, 4), hump((u - 0.1) / 0.3) * 0.9), look: [0, 0], ...o.face }, pose: { root: [0, P.hip - 0.02 - 0.05 * k, 0], feet, twist: sg * 13 * soft(0.2, 1, lead) * (1 - soft(0.4, 1, u)), bend: 3 * k, head: { yaw: hd }, breath: Math.sin(t * 1.9), breathAmp: 0.022 }, L: { out: 0.12 * k, fwd: 0.06 - sg * 0.12 * k }, R: { out: 0.12 * k, fwd: 0.06 + sg * 0.12 * k } });
    return { people: [st], solids: [] };
  } };
}
void TAU; void sub; void unit;
export const FEEL = { feel, turn };
