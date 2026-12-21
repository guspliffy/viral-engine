// The Black-Eyed Children: THE MOVES (Opus, 21 Dec 2026). Usage header: black-eyed.mjs (import from there).
// They hold dead still, then do ONE thing at ONE speed and stop dead: no settle, no overshoot, no breath, no idle. Every function is pure: (t s, o) -> { st, yaw, x, dur }.
import { BOY, GIRL, STAND, whoOf, handShape, clamp, lerp, D2R, P2 } from "./black-eyed-rig.mjs";
const F = 1 / 30, soft = (u) => { u = clamp(u); return lerp(u, u * u * (3 - 2 * u), 0.3); };      // one speed, only the first and last frame rounded
const go = (t, t0, f) => soft((t - t0) / (f * F));
const PW = (o, d) => whoOf(o.who ?? d), idle = { curl: 0.34 };
const sideOf = (yaw, partner) => ((Math.cos((yaw ?? 0) * D2R) >= 0 ? partner : -partner) > 0 ? "L" : "R");   // the hand on the partner's side of the picture (partner +1 = at screen right)
const other = (S) => (S === "L" ? "R" : "L"), sd = (S) => (S === "L" ? 1 : -1);
const out = (o, st, dur, x = {}) => ({ st: { frost: o.frost, snow: o.snow ?? 1, rim: o.rim, dim: o.dim ?? 0, only: o.only, ...st }, yaw: o.yaw ?? 0, x: 0, dur: o.dur ?? dur, ...x });
const mixPt = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
// where two standing children's joined hands hang, from their two `at`s (screen px): halfway, at her wrist height
export function pairGrip(atB, atG) { const [L, R] = atB.x <= atG.x ? [atB, atG] : [atG, atB], x = lerp(L.x + 0.62 * L.k, R.x - 0.62 * R.k, 0.5), y = (atG.y - 1.72 * atG.k) * 0.6 + (atB.y - 1.6 * atB.k) * 0.4; return [x, y]; }
const gripArm = (o, S, h = {}) => (o.grip ? { [S]: { grip: o.grip, curl: 0.86, ...h } } : {});
const partnerOf = (o, w) => o.partner ?? (w === BOY ? 1 : -1);

export function stillPair(t, o = {}) {
  const w = PW(o, "boy"), S = sideOf(o.yaw, partnerOf(o, w));
  return out(o, { face: o.face ?? "still", glint: o.glint ?? 0, talk: o.talk, headYaw: o.headYaw ?? 0, tilt: o.tilt ?? 0, pose: { hands: gripArm(o, S, { front: w === GIRL, curl: w === GIRL ? 0.9 : 0.6 }) } }, 1);
}
export function tiltPair(t, o = {}) { const u = go(t, o.t0 ?? 0, o.f ?? 10), s = stillPair(t, o); s.st.tilt = lerp(o.from ?? 0, (o.dir ?? 1) * (o.deg ?? 14), u); s.dur = o.dur ?? (o.t0 ?? 0) + 10 * F; return s; }
export function faceLift(t, o = {}) {
  const u = go(t, o.t0 ?? 0, o.f ?? 12), s = stillPair(t, { who: "girl", ...o }); s.st.nod = lerp(o.down ?? 46, o.up ?? -6, u); s.st.headYaw = lerp(o.headFrom ?? 0, o.headYaw ?? 0, u); s.dur = o.dur ?? (o.t0 ?? 0) + 12 * F; return s;
}
export function eyesTo(t, o = {}) {
  const u = go(t, o.t0 ?? 0, o.f ?? 14), a = o.from ?? 0, b = o.to ?? 1, s = stillPair(t, o), v = lerp(a, b, u); s.st.headYaw = (o.headYaw ?? 0) + (o.deg ?? 6) * v; s.st.glint = v; s.dur = o.dur ?? (o.t0 ?? 0) + 14 * F; return s;
}
export function palmAir(t, o = {}) {   // profile: the flat hand stands on nothing
  const w = PW(o, "girl"), yaw = o.yaw ?? -78, u = go(t, o.t0 ?? 0, o.f ?? 16), S = o.hand ?? (Math.sin(yaw * D2R) >= 0 ? "R" : "L"), P = w.fig.P, sh = P.shoulder;
  const from = [sd(S) * (P.sw + 0.2), sh - 1.8, 0.16], to = [sd(S) * (P.sw - 0.06), sh + (o.high ?? 0.02), 1.72], m = [sd(S) * (P.sw + 0.12), sh - 1.05, 1.15], at = mixPt(mixPt(from, m, u), mixPt(m, to, u), u);   // the hand goes on an arc, never through the coat
  return out({ ...o, yaw }, { face: o.face ?? "still", glint: o.glint ?? 0, headYaw: o.headYaw ?? 0, talk: o.talk, smile: o.smile, pose: { hands: { [S]: { at, over: true, near: true, turn: (Math.sin(yaw * D2R) >= 0 ? -1 : 1) * 78 * clamp((u - 0.45) / 0.55), curl: lerp(0.34, 0, u), spread: 0.35 * u, edge: 0.75 * u, thumb: 1, reach: "air" }, ...(o.grip ? gripArm(o, other(S)) : {}) } } }, (o.t0 ?? 0) + 16 * F, { hand: S });
}
export function lateSmile(t, o = {}) {
  const w = PW(o, "boy"), t0 = (o.end ?? 0) + (o.wait ?? 8) * F, u = go(t, t0, o.f ?? 14), s = stillPair(t, { ...o, who: w }); s.st.face = u > 0 ? "smile" : t < (o.end ?? 0) ? "talk" : "still"; s.st.talk = t < (o.end ?? 0) ? o.talk ?? 0 : 0; s.st.smile = u * (o.amt ?? 1); s.dur = o.dur ?? t0 + 14 * F; return s;
}
export function scream(t, o = {}) {
  const w = PW(o, "boy"), u = go(t, o.t0 ?? 0, o.f ?? 8), s = stillPair(t, { ...o, who: w }); s.st.scream = u; s.st.face = u > 0 ? "scream" : "still"; s.st.nod = -5 * u; s.dur = o.dur ?? (o.t0 ?? 0) + 8 * F;
  if (o.hands) s.st.pose = { hands: Object.fromEntries(Object.entries(o.hands).map(([S, p]) => [S, { grip: p, curl: 0, spread: 1, over: true, reach: "glass" }])) }; return s;   // o.hands { L: [x, y], R: ... } = palms on the glass (his prints go there)
}
export function curled(t, o = {}) {   // she lies on her side, knees drawn up, back to the wind; head at screen left (dir 1) or right (-1). No move at all.
  const dir = o.dir ?? 1, P = GIRL.fig.P, S = (a) => a;
  return out({ ...o, yaw: o.yaw ?? -56 * dir }, { face: o.face ?? "still", nod: 24, lids: o.lids ?? 0, rot: -90 * dir, lift: 0.5, hairLen: 0.62, hairFlow: [-0.72 * dir, 0.1], pose: { root: [0, P.hip, 0], bend: 40, pitch: 0, legs: { L: { hip: 100, knee: 112, foot: 34 }, R: { hip: 92, knee: 104, foot: 34 } }, hands: { L: { at: [0.16, 2.36, 1.02], curl: 0.6, over: true, near: true }, R: { at: [-0.1, 2.18, 1.12], curl: 0.6, over: true, near: true } } } }, 1);
}
// sitting on an edge o.seat hh above the floor point `at`, feet down in front; one arm lies in the lap, the other hand is free
const sitPose = (P, seat, hands) => ({ root: [0, seat + 0.24, -0.3], bend: 7, feet: { L: { ball: [0.2, 0, 1.12], planted: true, yaw: 6 }, R: { ball: [-0.2, 0, 1.12], planted: true, yaw: -6 } }, hands });
export function sitStep(t, o = {}) {   // 19: the hand comes out (o.t0, 20 f), then closes round the point o.grip (10 f)
  const P = GIRL.fig.P, seat = o.seat ?? 0.95, u = go(t, o.t0 ?? 0, 20), v = go(t, (o.t0 ?? 0) + 22 * F, 10), S = o.hand ?? "R", rest = [sd(S) * 0.3, seat + 0.62, 0.62], lap = (Q) => ({ at: [sd(Q) * 0.24, seat + 0.6, 0.66], curl: 0.45, over: true, near: true });
  const h = o.grip ? { grip: u >= 1 ? o.grip : null, from: rest, u, to: o.grip } : null;
  const hand = o.grip ? { reachTo: o.grip, reachU: u, at: rest, curl: lerp(0.1, 0.92, v), spread: 0.4 * u * (1 - v), over: true, near: true, front: true, wrap: o.wrap, frostHand: v } : { at: mixPt(rest, [sd(S) * 0.5, seat + 1.05, 1.35], u), curl: lerp(0.1, 0.92, v), spread: 0.4 * u * (1 - v), over: true, near: true, front: true };
  return out({ ...o, yaw: o.yaw ?? -14 }, { face: o.face ?? "still", smile: o.smile, talk: o.talk, nod: o.nod ?? 4, headYaw: o.headYaw ?? 0, tilt: o.tilt ?? 0, glint: o.glint ?? 0, pose: sitPose(P, seat, { [S]: hand, [other(S)]: lap(other(S)) }) }, (o.t0 ?? 0) + 32 * F, { hand: S, closed: v });
}
export function letGo(t, o = {}) {   // 20: the fingers open one after the other (16 f), the hand stays in the air; then she smiles
  const t0 = o.t0 ?? 0, s = sitStep(99, o), S = s.hand, h = s.st.pose.hands[S], fing = [3, 2, 1, 0].map((n0, i) => lerp(0.92, 0, go(t, t0 + n0 * 3 * F, 7))); Object.assign(h, { curl: lerp(0.92, 0, go(t, t0, 16)), fingers: fing, spread: 0.5 * go(t, t0 + 6 * F, 10) }); s.st.smile = go(t, t0 + (o.smileAt ?? 20) * F, 14) * (o.amt ?? 0.8); s.st.face = s.st.smile > 0 ? "smile" : "still"; s.dur = o.dur ?? t0 + 34 * F; return s;
}
// walking along a perspective path: from / to = two `at`s ({ x, y, k } of BW.place at both ends). Each foot stays on its spot while it carries. n = number of steps.
function pathWalk(t, o, w, n, stepF) {
  const A = o.from, B = o.to, P = w.fig.P, T = stepF * F, tt = clamp((t - (o.t0 ?? 0)) / T, 0, n), at = (p) => { const ik = lerp(1 / A.k, 1 / B.k, p), k = 1 / ik, q = Math.abs(B.k - A.k) < 1e-6 ? p : (k - A.k) / (B.k - A.k); return { k, x: lerp(A.x, B.x, q), y: lerp(A.y, B.y, q) }; };
  const i = Math.min(n - 1, Math.floor(tt)), f = tt >= n ? 1 : tt - i, lead = o.lead ?? "L", mv = i % 2 === 0 ? lead : other(lead), st = other(mv), spot = (j) => clamp((j) / n);   // step i carries the moving foot from spot i-1 to spot i+1 (the last one closes up beside the other)
  const pMove0 = i === 0 ? 0 : spot(i - 0.5), pMove1 = i === n - 1 ? 1 : spot(i + 1.5 - 0.0) , pStand = i === 0 ? 0 : spot(i + 0.5);
  const pm = lerp(pMove0, Math.min(1, pMove1), clamp((f - 0.12) / 0.76)), body = clamp((i === 0 ? lerp(0, 0.75, f) : i === n - 1 ? lerp(i - 0.25 + 0.0, n, f) : i - 0.25 + f) / n), b = at(body), lift = Math.sin(Math.PI * clamp((f - 0.12) / 0.76)) * (tt >= n ? 0 : 1);
  const back = B.k < A.k, foot = (p, S, up) => { const q = at(p), dy = (b.y - q.y) / b.k; return { ball: [sd(S) * 0.2, up * 0.16 + dy, 0.27], planted: up < 0.02, pitch: up * (back ? 34 : 14), yaw: sd(S) * 6 }; };
  const sw = Math.sin(Math.PI * tt) ;
  return { at: b, feet: { [mv]: foot(pm, mv, lift), [st]: foot(pStand, st, 0) }, u: body, bob: -0.02 * Math.abs(Math.sin(Math.PI * f)), swing: sw, step: i, done: tt >= n };
}
export function bootsStep(t, o = {}) {   // 20: out of the dark up to the line, three steps, then nothing moves any more
  const w = PW(o, "boy"), n = o.steps ?? 3, q = pathWalk(t, { from: { x: 540, y: 1500, k: 150 }, to: { x: 540, y: 1640, k: 300 }, ...o }, w, n, o.stepF ?? 13), P = w.fig.P;
  return out(o, { face: "still", sway: 0, pose: { root: [0, P.hip - 0.03 + q.bob, 0], feet: q.feet, hands: {} } }, (o.t0 ?? 0) + n * (o.stepF ?? 13) * F, { at: { ...(o.from ?? {}), ...q.at, yaw: o.yaw ?? 0 }, u: q.u, step: q.step, done: q.done });
}
export function leadAway(t, o = {}) {   // 35: back view, hand in hand with Sam (the partner's side of the picture: +1 right). pts.hand[hand] = where Sam's hand goes
  const w = PW(o, "boy"), n = o.steps ?? 8, yaw = o.yaw ?? 172, S = sideOf(yaw, o.partner ?? 1), q = pathWalk(t, { from: { x: 500, y: 1200, k: 150 }, to: { x: 470, y: 1130, k: 110 }, ...o }, w, n, o.stepF ?? 15), P = w.fig.P, sh = P.shoulder;
  const swing = 0.16 * q.swing * (q.done ? 0 : 1), a = o.grip ? { grip: typeof o.grip === "function" ? o.grip(q.at) : o.grip } : { at: [sd(S) * (P.sw + 0.42), sh - 1.72, 0.1 + 0.4 * swing] };
  return out({ ...o, yaw }, { face: "still", sway: 0.05 * q.swing, headYaw: o.headYaw ?? 0, pose: { root: [0, P.hip - 0.03 + q.bob, 0], feet: q.feet, hands: { [S]: { ...a, curl: 0.88 }, [other(S)]: { at: [sd(other(S)) * (P.sw + 0.22), sh - 1.82, 0.08 - 1.2 * swing], ...idle } } } }, (o.t0 ?? 0) + n * (o.stepF ?? 15) * F, { at: { ...(o.from ?? {}), ...q.at, yaw }, u: q.u, hand: S, done: q.done });
}
export function phoneMime(t, o = {}) {   // 24: his hand at his ear like a receiver; only the lips move
  const w = PW(o, "boy"), S = o.hand ?? (Math.cos((o.yaw ?? 0) * D2R) >= 0 ? "R" : "L"), u = o.t0 == null ? 1 : go(t, o.t0, 14);
  return out(o, { face: (o.talk ?? 0) > 0.02 ? "talk" : "still", talk: o.talk ?? 0, smile: o.smile ?? 0, headYaw: o.headYaw ?? 0, tilt: (o.tilt ?? 6) * u, glint: o.glint ?? 0, pose: { hands: { [S]: { flat: { el: [0.5, -0.56], wr: [0.17, 0.3], w: u }, curl: lerp(0.34, 0.82, u), over: u > 0.02, turn: 0, touch: { id: w.owner } } } } }, (o.t0 ?? 0) + 14 * F, { hand: S });
}
export function blackHand(t, o = {}) {   // 33: only a hand: it comes from o.from, closes over the small fingers at o.grip (at), draws them back out (o.pull px [dx, dy])
  const t0 = o.t0 ?? 0, u = go(t, t0, 12), v = go(t, t0 + 12 * F, 9), p = go(t, t0 + (o.pullAt ?? 36) * F, 14), g = o.grip ?? [540, 960], f = o.from ?? [g[0] + 40, g[1] + 260], pull = o.pull ?? [0, 0], w = PW(o, "boy"), pos = [lerp(f[0], g[0], u) + pull[0] * p, lerp(f[1], g[1], u) + pull[1] * p];
  const fing = [0, 1, 2, 3].map((i) => lerp(0.02, 0.8, clamp(v * 1.5 - i * 0.16)));
  return out(o, { only: "hand", hand: { ang: o.ang ?? -90, curl: lerp(0.02, 0.8, v), fingers: fing, spread: 0.35 * (1 - v), side: o.side ?? 1, arm: o.arm ?? 1.1, touch: o.touch } }, t0 + 50 * F, { who: w.id, at: { x: pos[0], y: pos[1], k: o.k ?? 300 }, closed: v, pulled: p });
}
export function takeHand(t, o = {}) {   // 28: out of the black a small hand slips into the waiting hand at o.grip: 12 f there, 6 f closing. (o.only "arm" idea: pass dim 1, only her pale hand reads)
  const t0 = o.t0 ?? 0, u = go(t, t0, 12), v = go(t, t0 + 12 * F, 6), S = o.hand ?? sideOf(o.yaw, o.partner ?? 1), g = o.grip ?? [540, 1000], P = GIRL.fig.P;
  return out(o, { face: "still", nod: o.nod ?? 0, headYaw: o.headYaw ?? 0, tilt: o.tilt ?? 0, pose: { hands: { [S]: { reachTo: g, reachU: u, at: [sd(S) * (P.sw + 0.2), P.shoulder - 1.78, 0.2], curl: lerp(0.2, 0.92, v), front: true, wrap: o.wrap } } } }, t0 + 18 * F, { hand: S, closed: v });
}
export function holdHand(t, o = {}) {   // 29-36: it holds; o.squeeze = [s, ...] times at which it squeezes back (5 f in, 7 f out)
  const s = takeHand(99, o); let q = 0; for (const a of [].concat(o.squeeze ?? [])) q = Math.max(q, Math.min(go(t, a, 5), 1 - go(t, a + 8 * F, 7))); const h = s.st.pose.hands[s.hand]; h.curl = 0.9 + 0.1 * q; h.size = 1 - 0.045 * q; s.squeezed = q; s.dur = o.dur ?? 1; return s;
}
export function closetStand(t, o = {}) { const s = holdHand(t, { yaw: 18, ...o }); s.st.nod = o.nod ?? 30; s.st.dim = o.dim ?? lerp(o.dimFrom ?? 1, o.dimTo ?? 1, go(t, o.t0 ?? 0, o.f ?? 30)); return s; }   // beside June in the dark, face down
export function lookUp36(t, o = {}) {   // 36: the face comes up (24 f, one speed), the black eyes meet June's; one slow blink, the first and only one
  const t0 = o.t0 ?? 0, f = o.f ?? 24, u = go(t, t0, f), b = t0 + (f + (o.blinkAt ?? 20)) * F, s = closetStand(t, { ...o, t0: null, dim: lerp(o.dimFrom ?? 0.75, o.dimTo ?? 0, u) }); s.st.nod = lerp(30, o.up ?? -16, u); s.st.headYaw = lerp(0, o.headYaw ?? 0, u); s.st.lids = Math.min(go(t, b, 5), 1 - go(t, b + 8 * F, 6)); s.dur = o.dur ?? b + 14 * F + 0.4; return s;
}
